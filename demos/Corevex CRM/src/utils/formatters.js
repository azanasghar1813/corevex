import { format, parseISO, isValid } from 'date-fns';

const CURRENCY_SYMBOLS = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  CAD: 'CA$',
  AUD: 'A$',
  PKR: 'Rs '
};

export function formatCurrency(amount, currency = 'USD') {
  const num = typeof amount === 'number' ? amount : parseFloat(amount) || 0;
  const symbol = CURRENCY_SYMBOLS[currency] || '$';
  return `${symbol}${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function formatDate(dateInput, formatPattern = 'YYYY-MM-DD') {
  if (!dateInput) return '-';
  try {
    let dateObj;
    if (dateInput instanceof Date) {
      dateObj = dateInput;
    } else if (typeof dateInput === 'string') {
      dateObj = parseISO(dateInput);
      if (!isValid(dateObj)) {
        dateObj = new Date(dateInput);
      }
    } else {
      dateObj = new Date(dateInput);
    }

    if (!isValid(dateObj)) return String(dateInput);

    let pattern = 'yyyy-MM-dd';
    if (formatPattern === 'DD/MM/YYYY') pattern = 'dd/MM/yyyy';
    if (formatPattern === 'MM/DD/YYYY') pattern = 'MM/dd/yyyy';
    if (formatPattern === 'YYYY-MM-DD') pattern = 'yyyy-MM-dd';

    return format(dateObj, pattern);
  } catch (err) {
    return String(dateInput);
  }
}

export function formatDateTime(dateInput) {
  if (!dateInput) return '-';
  try {
    const d = new Date(dateInput);
    if (!isValid(d)) return String(dateInput);
    return format(d, 'MMM d, yyyy h:mm a');
  } catch (e) {
    return String(dateInput);
  }
}
