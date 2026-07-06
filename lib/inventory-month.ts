export type ReferenceDateOption = {
  label: string;
  value: string;
};

export const FALLBACK_INVENTORY_REF_DATE = '20260228';

const INVENTORY_MONTH_PATTERN = /^\d{6}$/;
const REF_DATE_PATTERN = /^\d{8}$/;

export const isInventoryMonth = (value: string | undefined | null): value is string =>
  INVENTORY_MONTH_PATTERN.test(String(value || ''));

export const refDateToInventoryMonth = (refDate: string | undefined | null) => {
  const value = String(refDate || '');
  const month = value.substring(0, 6);
  return isInventoryMonth(month) ? month : null;
};

export const inventoryMonthToRefDate = (asOfMonth: string | undefined | null) => {
  if (!isInventoryMonth(asOfMonth)) return null;

  const year = Number(asOfMonth.substring(0, 4));
  const month = Number(asOfMonth.substring(4, 6));
  const lastDay = new Date(year, month, 0).getDate();
  return `${asOfMonth}${String(lastDay).padStart(2, '0')}`;
};

export const formatRefDateLabel = (refDate: string) => {
  if (!REF_DATE_PATTERN.test(refDate)) return refDate;
  return `${refDate.substring(0, 4)}/${refDate.substring(4, 6)}/${refDate.substring(6, 8)}`;
};

const addMonths = (asOfMonth: string, amount: number) => {
  const year = Number(asOfMonth.substring(0, 4));
  const monthIndex = Number(asOfMonth.substring(4, 6)) - 1 + amount;
  const next = new Date(year, monthIndex, 1);
  return `${next.getFullYear()}${String(next.getMonth() + 1).padStart(2, '0')}`;
};

export const buildReferenceDateOptions = (
  latestRefDate: string,
  baseOptions: ReferenceDateOption[]
) => {
  const optionsByValue = new Map(baseOptions.map(option => [option.value, option]));
  const latestMonth = refDateToInventoryMonth(latestRefDate);
  const lastBaseMonth = refDateToInventoryMonth(baseOptions[baseOptions.length - 1]?.value);

  if (latestMonth && lastBaseMonth && latestMonth > lastBaseMonth) {
    let cursor = addMonths(lastBaseMonth, 1);
    while (cursor <= latestMonth) {
      const refDate = inventoryMonthToRefDate(cursor);
      if (refDate) {
        optionsByValue.set(refDate, { label: formatRefDateLabel(refDate), value: refDate });
      }
      cursor = addMonths(cursor, 1);
    }
  } else if (REF_DATE_PATTERN.test(latestRefDate)) {
    optionsByValue.set(latestRefDate, {
      label: formatRefDateLabel(latestRefDate),
      value: latestRefDate,
    });
  }

  return Array.from(optionsByValue.values()).sort((a, b) => a.value.localeCompare(b.value));
};
