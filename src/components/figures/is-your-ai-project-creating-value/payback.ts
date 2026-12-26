/**
 * The made-up order desk of the article: when does the money spent come back?
 * An hour is worth 30 euros only if the company stops paying for it. Running the tool costs 900 euros a month.
 */
import type { Lang } from '@/lib/i18n';

export const MONTHS = 60;
const HOUR = 30;
const RUNNING = 900;
/** Vertical axis of the chart, in euros. */
export const TOP = 80000;
export const BOTTOM = -80000;

export interface Payback { monthly: number; month: number | null }

export function payback(hours: number, share: number, build: number): Payback {
  const monthly = Math.round(hours * share * HOUR) - RUNNING;
  return { monthly, month: monthly > 0 ? Math.ceil(build / monthly - 1e-9) : null };
}

const height = (euros: number) => ((TOP - euros) / (TOP - BOTTOM)) * 100;
export const zero = height(0);

/** Balance over time in a 0-100 by 0-100 box, cut where it leaves the chart. */
export function line(hours: number, share: number, build: number): string {
  const { monthly } = payback(hours, share, build);
  let last = MONTHS;
  if (monthly > 0) last = Math.min(MONTHS, (TOP + build) / monthly);
  if (monthly < 0) last = Math.min(MONTHS, (BOTTOM + build) / monthly);
  const y = (m: number) => height(-build + monthly * m).toFixed(2);
  return `M0 ${y(0)}L${((last / MONTHS) * 100).toFixed(2)} ${y(last)}`;
}

export const euros = (n: number, lang: Lang) =>
  lang === 'it'
    ? `${Math.abs(n).toLocaleString('it-IT', { useGrouping: true })} €`
    : `€${Math.abs(n).toLocaleString('en-GB')}`;

export function sentence(hours: number, share: number, build: number, lang: Lang): string {
  const { monthly, month } = payback(hours, share, build);
  const used = Math.round(hours * share);
  if (lang === 'it') return italian(hours, used, build, monthly, month);
  const money = (n: number) => euros(n, 'en');
  const start = `${used} of the ${hours} hours stop being paid for, which is worth ${money(used * HOUR)} a month.`;
  if (monthly < 0) return `${start} Running the tool costs ${money(RUNNING)}, so the company loses ${money(monthly)} every month and never gets back what it spent.`;
  if (monthly === 0) return `${start} That only covers the running cost, so the ${money(build)} never comes back.`;
  const left = `${start} After running costs ${money(monthly)} is left, and the ${money(build)} comes back in month ${month}`;
  return month! > MONTHS ? `${left}, which is more than five years away.` : `${left}.`;
}

/** The same sentence in Italian, where amounts in running text spell out "euro". */
function italian(hours: number, used: number, build: number, monthly: number, month: number | null): string {
  const money = (n: number) => euros(n, 'it').replace('€', 'euro');
  const start = `L'azienda smette di pagare ${used} delle ${hours} ore, che valgono ${money(used * HOUR)} al mese.`;
  if (monthly < 0) return `${start} Far girare lo strumento costa ${money(RUNNING)}, quindi ogni mese si perdono ${money(monthly)} e la spesa non rientra mai.`;
  if (monthly === 0) return `${start} Bastano solo per la gestione, quindi i ${money(build)} non rientrano mai.`;
  const left = `${start} Tolta la gestione restano ${money(monthly)}, e i ${money(build)} rientrano al mese ${month}`;
  return month! > MONTHS ? `${left}, cioè tra più di cinque anni.` : `${left}.`;
}
