// Small SVG helpers shared by the game-page chart scripts
// (generate-length-stats.mjs, generate-wordsearch-stats.mjs).
//
// Same conventions as generate-blog-charts.mjs: transparent background,
// currentColor text, a fixed palette echoing the site tokens. Charts ship in
// two widths, one for the 640px prose column and one for phones, where the
// wide version would shrink its labels to ~6px; pages swap them with
// <picture>.

export const DESKTOP_W = 640;
export const MOBILE_W = 360;

export const C = {
  green: '#6aaa64',
  yellow: '#c9b458',
  absent: '#787c7e',
  grey: '#9aa0a6',
  holly: '#b8433a',
  pine: '#3f7a4f',
};

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Width and height from a generated SVG's viewBox. */
export const sizeOf = (content) => {
  const [, w, h] = content.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  return { width: +w, height: +h };
};

export function svg({ w, h, title, desc, body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif">
  <title id="t">${esc(title)}</title>
  <desc id="d">${esc(desc)}</desc>
  ${body}
</svg>
`;
}

export const text = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" fill="${o.fill ?? 'currentColor'}" font-size="${o.size ?? 13}" font-weight="${o.weight ?? 400}" text-anchor="${o.anchor ?? 'start'}" opacity="${o.opacity ?? 1}"${o.mono ? ' font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"' : ''}>${esc(s)}</text>`;

export const rect = (x, y, w, h, o = {}) =>
  `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" fill="${o.fill ?? 'currentColor'}" opacity="${o.opacity ?? 1}"${o.rx ? ` rx="${o.rx}"` : ''}/>`;

export const circle = (cx, cy, r, o = {}) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${o.fill ?? 'currentColor'}" opacity="${o.opacity ?? 1}"/>`;

export const line = (x1, y1, x2, y2, o = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.stroke ?? 'currentColor'}" stroke-width="${o.sw ?? 1}" opacity="${o.opacity ?? 0.18}"${o.cap ? ` stroke-linecap="${o.cap}"` : ''}/>`;
