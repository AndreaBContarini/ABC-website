import { readFile } from 'node:fs/promises';
import satori from 'satori';
import sharp from 'sharp';
import { coverArt } from './covers';
import { SITE } from './site';

/** satori cannot read woff2, so these two are kept as woff. Read from the project root, where the build runs. */
const fonts = Promise.all(['newsreader', 'inter'].map((name) => readFile(`src/assets/og/${name}-400.woff`)));

const box = (style: Record<string, unknown>, children?: unknown) => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});

/** Social image, 1200 x 630: title on the left, the drawing of the article on the right. */
export async function socialImage(title: string, label: string, slug: string): Promise<Uint8Array> {
  const [serif, sans] = await fonts;
  const size = title.length > 70 ? 46 : title.length > 45 ? 54 : 64;
  const card = box({ width: 1200, height: 630, padding: 64, background: '#0e100f', color: '#edf1ee', fontFamily: 'Inter' }, [
    box({ width: 590, flexDirection: 'column', justifyContent: 'space-between' }, [
      box({ fontSize: 24, color: '#86c79b' }, label),
      box({ fontFamily: 'Newsreader', fontSize: size, lineHeight: 1.12, letterSpacing: '-0.015em' }, title),
      box({ fontSize: 24, color: '#a9b3ad' }, SITE.name),
    ]),
  ]);
  const text = await satori(card as unknown as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Newsreader', data: serif, weight: 400, style: 'normal' },
      { name: 'Inter', data: sans, weight: 400, style: 'normal' },
    ],
  });
  const art = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="312" viewBox="0 0 640 400">${coverArt(slug)}</svg>`,
  );
  return sharp(Buffer.from(text))
    .composite([{ input: art, left: 668, top: 159 }])
    .png({ palette: true })
    .toBuffer();
}
