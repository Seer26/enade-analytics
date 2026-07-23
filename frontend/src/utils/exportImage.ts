import html2canvas from "html2canvas";

export async function captureElementAsPng(
  element: HTMLElement,
  filename: string,
  backgroundColor = "#ffffff"
) {
  const canvas = await html2canvas(element, {
    backgroundColor,
    scale: 2,
    useCORS: true,
  });

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = filename;
  link.click();
}

export async function captureElementAsJpegData(
  element: HTMLElement,
  backgroundColor = "#ffffff"
) {
  const canvas = await html2canvas(element, {
    backgroundColor,
    scale: 2,
    useCORS: true,
  });

  return {
    dataUrl: canvas.toDataURL("image/jpeg", 0.92),
    width: canvas.width,
    height: canvas.height,
  };
}
