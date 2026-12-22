import { useState, useEffect } from "react";

const start = (lines: string[]) => ({ lines, line: 0, char: 0 });

export default function useTypewriter(lines: string[], speed = 40, delay = 500) {
  const [progress, setProgress] = useState(() => start(lines));

  // Reinicia durante o render quando o idioma (lines) muda
  if (progress.lines !== lines) setProgress(start(lines));

  const { line, char } = progress;

  useEffect(() => {
    if (line >= lines.length) return;
    const isTyping = char < lines[line].length;
    const timeout = setTimeout(
      () =>
        setProgress(
          isTyping ? { lines, line, char: char + 1 } : { lines, line: line + 1, char: 0 },
        ),
      isTyping ? speed : delay,
    );
    return () => clearTimeout(timeout);
  }, [lines, line, char, speed, delay]);

  const displayedLines = lines.map((text, i) => {
    if (i < line) return text;
    return i === line ? text.slice(0, char) : "";
  });

  return { displayedLines, currentLine: line };
}
