type PdfImage = {
  dataUrl: string;
  width: number;
  height: number;
};

type PdfReportInput = {
  filename: string;
  title: string;
  filtersLabel: string;
  summary: Array<{ label: string; value: string }>;
  tableHeaders: string[];
  tableRows: string[][];
  chartImage?: PdfImage;
};

const encoder = new TextEncoder();

function encodeText(value: string) {
  return encoder.encode(value);
}

function escapePdfText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrapText(value: string, maxChars = 84) {
  if (value.length <= maxChars) return [value];

  const words = value.split(" ");
  const lines: string[] = [];
  let current = "";

  words.forEach((word) => {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars) {
      if (current) lines.push(current);
      current = word;
      return;
    }
    current = next;
  });

  if (current) lines.push(current);
  return lines;
}

function dataUrlToBytes(dataUrl: string) {
  const base64 = dataUrl.split(",")[1] ?? "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

function getJpegDimensions(bytes: Uint8Array) {
  let offset = 2;

  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    const marker = bytes[offset + 1];
    const length = (bytes[offset + 2] << 8) + bytes[offset + 3];

    if (marker >= 0xc0 && marker <= 0xc3) {
      const height = (bytes[offset + 5] << 8) + bytes[offset + 6];
      const width = (bytes[offset + 7] << 8) + bytes[offset + 8];
      return { width, height };
    }

    offset += 2 + length;
  }

  return { width: 800, height: 450 };
}

function concatBytes(parts: Uint8Array[]) {
  const totalLength = parts.reduce((acc, part) => acc + part.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;

  parts.forEach((part) => {
    result.set(part, offset);
    offset += part.length;
  });

  return result;
}

function buildContentStream(input: PdfReportInput, imageDimensions?: { width: number; height: number }) {
  const lines: string[] = [];
  let cursorY = 800;

  const pushText = (text: string, size = 11) => {
    wrapText(text).forEach((line) => {
      lines.push("BT");
      lines.push(`/F1 ${size} Tf`);
      lines.push(`40 ${cursorY} Td`);
      lines.push(`(${escapePdfText(line)}) Tj`);
      lines.push("ET");
      cursorY -= size === 18 ? 24 : 16;
    });
  };

  pushText(input.title, 18);
  const dataHoje = new Date().toLocaleDateString("pt-BR");
  pushText(`Data de geração: ${dataHoje}`, 10);
  pushText(input.filtersLabel, 11);
  pushText("Fonte dos dados: Microdados do ENADE / INEP", 10);
  cursorY -= 6;
  pushText("Resumo dos indicadores:", 12);
  input.summary.forEach((item) => pushText(`${item.label}: ${item.value}`, 11));

  if (imageDimensions) {
    cursorY -= 10;
    pushText("Visualização dos gráficos:", 12);
    const availableWidth = 515;
    const scale = Math.min(availableWidth / imageDimensions.width, 220 / imageDimensions.height);
    const imageWidth = imageDimensions.width * scale;
    const imageHeight = imageDimensions.height * scale;
    const imageX = 40;
    const imageY = Math.max(300, cursorY - imageHeight);

    lines.push("q");
    lines.push(`${imageWidth} 0 0 ${imageHeight} ${imageX} ${imageY} cm`);
    lines.push("/Im1 Do");
    lines.push("Q");
    cursorY = imageY - 18;
  }

  pushText("Tabela de dados (amostra):", 12);
  pushText(input.tableHeaders.join(" | "), 10);
  input.tableRows.forEach((row) => pushText(row.join(" | "), 10));

  cursorY -= 8;
  pushText("Observação metodológica: Análise descritiva desenvolvida para apoio acadêmico em TCC.", 9);

  return lines.join("\n");
}

export function downloadPdfReport(input: PdfReportInput) {
  const objects: Uint8Array[] = [];

  const chartBytes = input.chartImage ? dataUrlToBytes(input.chartImage.dataUrl) : null;
  const chartDimensions = chartBytes ? getJpegDimensions(chartBytes) : undefined;
  const contentStream = buildContentStream(input, chartDimensions);

  objects.push(encodeText("1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n"));
  objects.push(encodeText("2 0 obj << /Type /Pages /Count 1 /Kids [3 0 R] >> endobj\n"));

  const resources = chartBytes
    ? "/Resources << /Font << /F1 5 0 R >> /XObject << /Im1 6 0 R >> >>"
    : "/Resources << /Font << /F1 5 0 R >> >>";
  objects.push(
    encodeText(
      `3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R ${resources} >> endobj\n`
    )
  );
  objects.push(
    encodeText(
      `4 0 obj << /Length ${encodeText(contentStream).length} >> stream\n${contentStream}\nendstream endobj\n`
    )
  );
  objects.push(
    encodeText("5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n")
  );

  if (chartBytes && chartDimensions) {
    objects.push(
      concatBytes([
        encodeText(
          `6 0 obj << /Type /XObject /Subtype /Image /Width ${chartDimensions.width} /Height ${chartDimensions.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${chartBytes.length} >> stream\n`
        ),
        chartBytes,
        encodeText("\nendstream endobj\n"),
      ])
    );
  }

  const header = encodeText("%PDF-1.4\n");
  const offsets = [0];
  let currentOffset = header.length;

  objects.forEach((object) => {
    offsets.push(currentOffset);
    currentOffset += object.length;
  });

  const xrefPosition = currentOffset;
  const xrefLines = [
    `xref`,
    `0 ${objects.length + 1}`,
    "0000000000 65535 f ",
    ...offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n `),
    `trailer << /Size ${objects.length + 1} /Root 1 0 R >>`,
    `startxref`,
    `${xrefPosition}`,
    "%%EOF",
  ].join("\n");

  const pdfBytes = concatBytes([header, ...objects, encodeText(xrefLines)]);
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = input.filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export type PdfPageImageInput = {
  dataUrl: string;
  width: number;
  height: number;
  orientation?: "portrait" | "landscape";
};

export type PdfDocumentInput = {
  filename: string;
  pages: PdfPageImageInput[];
};

export function downloadSelectedChartsPdf(input: PdfDocumentInput) {
  const objects: Uint8Array[] = [];
  const pageObjectIds: number[] = [];

  const totalPages = input.pages.length;
  let currentObjId = 3;

  const pageInfos: Array<{
    pageId: number;
    contentId: number;
    imageId: number;
    bytes: Uint8Array;
    dimensions: { width: number; height: number };
    orientation: "portrait" | "landscape";
  }> = [];

  input.pages.forEach((pageInput) => {
    const pageId = currentObjId;
    const contentId = currentObjId + 1;
    const imageId = currentObjId + 2;
    currentObjId += 3;

    pageObjectIds.push(pageId);

    const imageBytes = dataUrlToBytes(pageInput.dataUrl);
    const dimensions = getJpegDimensions(imageBytes);

    pageInfos.push({
      pageId,
      contentId,
      imageId,
      bytes: imageBytes,
      dimensions,
      orientation: pageInput.orientation ?? "portrait",
    });
  });

  // Obj 1: Catalog
  objects.push(encodeText("1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n"));

  // Obj 2: Pages Parent
  const kidsStr = pageObjectIds.map((id) => `${id} 0 R`).join(" ");
  objects.push(
    encodeText(`2 0 obj << /Type /Pages /Count ${totalPages} /Kids [ ${kidsStr} ] >> endobj\n`)
  );

  // Render each page (Cover + Charts)
  pageInfos.forEach((info) => {
    const isLandscape = info.orientation === "landscape";
    const boxW = isLandscape ? 842 : 595;
    const boxH = isLandscape ? 595 : 842;

    // Page Obj
    objects.push(
      encodeText(
        `${info.pageId} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${boxW} ${boxH}] /Contents ${info.contentId} 0 R /Resources << /XObject << /Im1 ${info.imageId} 0 R >> >> >> endobj\n`
      )
    );

    // Content Stream: Draw full-bleed A4 page image
    const contentStr = `q\n${boxW} 0 0 ${boxH} 0 0 cm\n/Im1 Do\nQ`;
    objects.push(
      encodeText(
        `${info.contentId} 0 obj << /Length ${encodeText(contentStr).length} >> stream\n${contentStr}\nendstream endobj\n`
      )
    );

    // Image Obj
    objects.push(
      concatBytes([
        encodeText(
          `${info.imageId} 0 obj << /Type /XObject /Subtype /Image /Width ${info.dimensions.width} /Height ${info.dimensions.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${info.bytes.length} >> stream\n`
        ),
        info.bytes,
        encodeText("\nendstream endobj\n"),
      ])
    );
  });

  const header = encodeText("%PDF-1.4\n");
  const offsets = [0];
  let currentOffset = header.length;

  objects.forEach((object) => {
    offsets.push(currentOffset);
    currentOffset += object.length;
  });

  const xrefPosition = currentOffset;
  const xrefLines = [
    `xref`,
    `0 ${objects.length + 1}`,
    "0000000000 65535 f ",
    ...offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n `),
    `trailer << /Size ${objects.length + 1} /Root 1 0 R >>`,
    `startxref`,
    `${xrefPosition}`,
    "%%EOF",
  ].join("\n");

  const pdfBytes = concatBytes([header, ...objects, encodeText(xrefLines)]);
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = input.filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
