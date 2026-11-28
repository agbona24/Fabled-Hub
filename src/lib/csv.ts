// Makes a spreadsheet file. Text starting with = + - @ is prefixed with a quote mark
// so that Excel and Sheets never run something a customer typed as a formula.
export function toCsv(rows: (string | number)[][]) {
  const cell = (value: string | number) => {
    let text = String(value);
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  // The first character tells Excel the file is UTF-8.
  return `﻿${rows.map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
}
