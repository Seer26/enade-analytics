interface ResponsiveAxisTickProps {
  x?: number;
  y?: number;
  payload?: { value?: string | number };
  maxLength?: number;
  maxLines?: number;
  fontSize?: number;
  fill?: string;
  orientation?: "category-y" | "category-x";
  textAnchor?: "end" | "middle" | "start";
}

export function ResponsiveAxisTick({
  x,
  y,
  payload,
  maxLength = 14,
  maxLines = 2,
  fontSize = 10,
  fill = "var(--chart-axis)",
  orientation = "category-y",
  textAnchor,
}: ResponsiveAxisTickProps) {
  if (x === undefined || y === undefined || payload?.value === undefined || payload?.value === null) {
    return null;
  }

  const rawValue = String(payload.value);
  const words = rawValue.split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (candidate.length > maxLength) {
      if (currentLine) {
        lines.push(currentLine);
        if (lines.length >= maxLines) {
          currentLine = "";
          break;
        }
        currentLine = word;
      } else {
        // Word itself is longer than maxLength
        lines.push(word.substring(0, maxLength - 1) + "…");
        currentLine = "";
        if (lines.length >= maxLines) break;
      }
    } else {
      currentLine = candidate;
    }
  }

  if (currentLine && lines.length < maxLines) {
    lines.push(currentLine);
  }

  // Check if truncated
  const joinedStr = lines.join(" ");
  if (joinedStr.length < rawValue.length && lines.length > 0) {
    const lastIdx = lines.length - 1;
    if (!lines[lastIdx].endsWith("…")) {
      lines[lastIdx] = lines[lastIdx].length > maxLength - 1
        ? lines[lastIdx].substring(0, maxLength - 1) + "…"
        : lines[lastIdx] + "…";
    }
  }

  if (orientation === "category-y") {
    const anchor = textAnchor ?? "end";
    const lineHeight = fontSize + 2.5;
    const totalHeight = (lines.length - 1) * lineHeight;
    const startY = -(totalHeight / 2);

    return (
      <g transform={`translate(${x},${y})`}>
        {lines.map((line, index) => (
          <text
            key={index}
            x={-4}
            y={startY + index * lineHeight}
            dy={3}
            textAnchor={anchor}
            fill={fill}
            fontSize={fontSize}
          >
            {line}
          </text>
        ))}
      </g>
    );
  }

  // category-x (X-axis ticks for vertical bars)
  const anchor = textAnchor ?? "middle";
  const lineHeight = fontSize + 2;

  return (
    <g transform={`translate(${x},${y})`}>
      {lines.map((line, index) => (
        <text
          key={index}
          x={0}
          y={index * lineHeight}
          dy={10}
          textAnchor={anchor}
          fill={fill}
          fontSize={fontSize}
        >
          {line}
        </text>
      ))}
    </g>
  );
}
