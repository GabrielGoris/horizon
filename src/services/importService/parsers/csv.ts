export function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const source = text.replace(/^\uFEFF/, "");

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];

    if (inQuotes) {
      if (char === "\"" && source[index + 1] === "\"") {
        field += "\"";
        index += 1;
      } else if (char === "\"") {
        inQuotes = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === "\"") inQuotes = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[index + 1] === "\n") index += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += char;
  }

  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }

  const [header = [], ...body] = rows.filter((cells) => cells.some((cell) => cell.trim()));
  const keys = header.map((cell) => cell.trim());

  return body.map((cells) => Object.fromEntries(keys.map((key, column) => [key, (cells[column] ?? "").trim()])) as Record<string, string>);
}

export function normalizeImportTitle(value: string) {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
}

export function toIsoDate(value: string | undefined) {
  const text = (value ?? "").trim();
  const match = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (!match || match[1] === "0000") return undefined;

  const [, year, month, day] = match;
  if (month === "0" || month === "00" || day === "0" || day === "00") return undefined;
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

export function toHalfStars(value: number, scale: number) {
  if (!Number.isFinite(value) || value <= 0) return undefined;

  const rating = Math.round((value / scale) * 5 * 2) / 2;
  return Math.min(5, Math.max(0.5, rating));
}
