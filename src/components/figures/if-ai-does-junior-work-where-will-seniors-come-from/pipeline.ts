/**
 * How many seniors a company has, year by year, when it cuts junior hiring for a while.
 * Index: 100 = the number it had before the cut, with hiring and departures in balance.
 * One senior in twenty leaves every year. A junior hired in year y becomes senior in year y + growth.
 */
export const HORIZON = 26;
const LEAVING = 0.05;

export interface Run {
  points: number[];
  low: number;
  lowYear: number;
  firstGap: number;
}

export type Lang = 'en' | 'it';

export function run(cut: number, growth: number, cutYears: number): Run {
  const points = [100];
  for (let year = 1; year <= HORIZON; year++) {
    const hiredIn = year - growth;
    const intake = hiredIn >= 1 && hiredIn <= cutYears ? 1 - cut : 1;
    points.push(points[year - 1] * (1 - LEAVING) + 100 * LEAVING * intake);
  }
  const low = Math.min(...points);
  return { points, low: Math.round(low), lowYear: points.indexOf(low), firstGap: growth + 1 };
}

/** SVG path in a 0-100 by 0-100 box. The vertical axis goes from 0 to 110. */
export const path = (points: number[]) =>
  points.map((p, i) => `${i ? 'L' : 'M'}${((i / HORIZON) * 100).toFixed(2)} ${(100 - (p / 110) * 100).toFixed(2)}`).join(' ');

export const years = (n: number, lang: Lang) =>
  lang === 'it' ? (n === 1 ? '1 anno' : `${n} anni`) : n === 1 ? '1 year' : `${n} years`;

export function sentence(cut: number, growth: number, cutYears: number, lang: Lang): string {
  const r = run(cut, growth, cutYears);
  if (lang === 'it') {
    if (cut === 0) return "Le assunzioni dei junior non cambiano mai, quindi il numero dei senior resta dov'è.";
    const span = cutYears === 1 ? 'un anno' : `${cutYears} anni`;
    return `Le assunzioni dei junior vengono tagliate per ${span}. Il primo buco tra i senior si vede all'anno ${r.firstGap} e il punto più basso arriva all'anno ${r.lowYear}, con ${r.low} senior ogni 100 che c'erano prima.`;
  }
  if (cut === 0) return 'Junior hiring never changes, so the number of seniors stays where it is.';
  const span = cutYears === 1 ? 'one year' : `${cutYears} years`;
  return `Junior hiring is cut for ${span}. The first gap among seniors shows up in year ${r.firstGap} and the low point comes in year ${r.lowYear}, with ${r.low} seniors for every 100 there were before.`;
}
