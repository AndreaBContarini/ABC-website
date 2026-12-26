/**
 * The made-up order desk of the article: when does the money spent come back?
 * An hour is worth 30 euros only if the company stops paying for it. Running the tool costs 900 euros a month.
 */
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

export const euros = (n: number) => `€${Math.abs(n).toLocaleString('en-GB')}`;

export function sentence(hours: number, share: number, build: number): string {
  const { monthly, month } = payback(hours, share, build);
  const used = Math.round(hours * share);
  const start = `${used} of the ${hours} hours stop being paid for, which is worth ${euros(used * HOUR)} a month.`;
  if (monthly < 0) return `${start} Running the tool costs ${euros(RUNNING)}, so the company loses ${euros(monthly)} every month and never gets back what it spent.`;
  if (monthly === 0) return `${start} That only covers the running cost, so the ${euros(build)} never comes back.`;
  const left = `${start} After running costs ${euros(monthly)} is left, and the ${euros(build)} comes back in month ${month}`;
  return month! > MONTHS ? `${left}, which is more than five years away.` : `${left}.`;
}
