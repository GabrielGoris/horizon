import { t } from "../../i18n/index.ts"
export function formatDateInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);

  if (digits.length <= 2) return digits;

  const monthCandidate = Number(digits.slice(2, 4));

  if (digits.length <= 4) {
    return monthCandidate >= 1 && monthCandidate <= 12
      ? `${digits.slice(0, 2)}/${digits.slice(2)}`
      : digits;
  }

  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function formatTicketDate(date: string) {
  const normalizedDate = date.trim();

  if (!normalizedDate) return t("app.semData");
  if (/^\d{4}$/.test(normalizedDate)) return normalizedDate;

  const brDateMatch = normalizedDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (brDateMatch) {
    const [, day, month, year] = brDateMatch;
    const ticketDate = new Date(`${year}-${month}-${day}T00:00:00`);

    if (Number.isNaN(ticketDate.getTime())) return normalizedDate;

    const formattedMonth = new Intl.DateTimeFormat("pt-BR", { month: "short" })
      .format(ticketDate)
      .replace(".", "");

    return `${day}/${formattedMonth}/${year}`;
  }

  const ticketDate = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(normalizedDate)
      ? `${normalizedDate}T00:00:00`
      : normalizedDate
  );

  if (Number.isNaN(ticketDate.getTime())) return normalizedDate;

  const isYearOnlyDate = ticketDate.getDate() === 1 && ticketDate.getMonth() === 0;

  if (isYearOnlyDate) return String(ticketDate.getFullYear());

  const day = String(ticketDate.getDate()).padStart(2, "0");
  const month = new Intl.DateTimeFormat("pt-BR", { month: "short" })
    .format(ticketDate)
    .replace(".", "");
  const year = ticketDate.getFullYear();

  return `${day}/${month}/${year}`;
}

export function getDateInputValue(storedDate?: string, fallback = new Date().toLocaleDateString("pt-BR")) {
  if (storedDate) {
    const normalizedDate = storedDate.slice(0, 10);
    const yearOnlyDateMatch = normalizedDate.match(/^(\d{4})-01-01$/);
    const isoDateMatch = normalizedDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (yearOnlyDateMatch) return yearOnlyDateMatch[1];
    if (isoDateMatch) return `${isoDateMatch[3]}/${isoDateMatch[2]}/${isoDateMatch[1]}`;

    return normalizedDate;
  }

  return fallback;
}

export function toSupabaseDate(value: string | undefined) {
  const trimmedValue = value?.trim();

  if (!trimmedValue) return null;
  if (/^\d{4}$/.test(trimmedValue)) return `${trimmedValue}-01-01`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmedValue)) {
    const parsedDate = new Date(`${trimmedValue}T00:00:00`);

    return Number.isNaN(parsedDate.getTime()) ? null : trimmedValue;
  }

  const brDateMatch = trimmedValue.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (!brDateMatch) return null;

  const [, day, month, year] = brDateMatch;
  const supabaseDate = `${year}-${month}-${day}`;
  const parsedDate = new Date(`${supabaseDate}T00:00:00`);

  return Number.isNaN(parsedDate.getTime()) ? null : supabaseDate;
}
