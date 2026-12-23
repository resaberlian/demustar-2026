import { createElement as e } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync } from 'node:fs';
const F = '#07305c', G = '#052b55', L = '#1b4c80', P = Math.PI, f = n => +n.toFixed(1);
const g = (x, y, r, s, ...c) => e('g', { transform: `translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${s})` }, ...c);
const shape = (d, fill, w = 1) => e('path', { d, fill, stroke: L, strokeWidth: w });
const line = (d, w = 1.3) => e('path', { d, fill: 'none', stroke: L, strokeWidth: w, strokeLinecap: 'round' });
const dot = (x, y, r = 1.3) => e('circle', { cx: f(x), cy: f(y), r, fill: L });
const ball = (x, y, r, fill) => e('circle', { cx: f(x), cy: f(y), r: f(r), fill, stroke: L, strokeWidth: 1.2 });
const drop = (l, w) => `M0 0C${f(w * .55)} ${f(-l * .12)} ${f(w * .75)} ${f(-l * .72)} 0 ${f(-l)}C${f(-w * .75)} ${f(-l * .72)} ${f(-w * .55)} ${f(-l * .12)} 0 0Z`;
const leaf = (l, w, fill = F) => {
  let v = `M0 0V${f(-l * .9)}`;
  for (let i = 1; i < 6; i++) {
    const y = -l * (.14 + i * .125), k = w * .36 * Math.sin(P * (.2 + i * .125));
    for (const d of [1, -1]) v += `M0 ${f(y)}Q${f(d * k * .6)} ${f(y - 4)} ${f(d * k)} ${f(y - 11)}`;
  }
  return [shape(drop(l, w), fill), line(v)];
};
const melati = (r, n = 6) => {
  const back = [], front = [];
  for (let i = 0; i < n; i++) {
    const t = 360 / n * i;
    back.push(g(0, 0, t + 180 / n, 1, shape(drop(r * .93, r * .62), G)));
    let v = `M0 ${f(-r * .3)}V${f(-r * .78)}`;
    for (const d of [1, -1]) v += `M${f(d * r * .07)} ${f(-r * .32)}Q${f(d * r * .17)} ${f(-r * .52)} ${f(d * r * .1)} ${f(-r * .7)}`;
    front.push(g(0, 0, t, 1, shape(drop(r, r * .66), F, 1.2), line(v)));
  }
  const seeds = [...Array(8)].map((_, i) => dot(r * .125 * Math.cos(i * P / 4), r * .125 * Math.sin(i * P / 4)));
  return [...back, ...front, ball(0, 0, r * .2, G), ...seeds, dot(0, 0, 2)];
};
const padi = (l, b) => {
  const out = [line(`M0 0Q0 ${f(-l * .5)} ${b} ${-l}`)];
  const grain = (t, d, len) => g(b * t * t, -l * t, Math.atan2(2 * b * t, l) * 180 / P + d * 34, 1, shape(drop(len, 12), F), line('M0 -5V-15'));
  for (let i = 2; i <= 9; i++) for (const d of [-1, 1]) out.push(grain(i / 9, d, 23 - i * .6));
  return [...out, grain(1, 0, 24)];
};
const kapas = r => [
  ...[[-.42, -.5], [.42, -.5], [0, -.86], [0, -.42]].flatMap(([x, y]) => [ball(x * r, y * r, r * .46, F),
    line(`M${f(x * r - r * .2)} ${f(y * r)}A${f(r * .2)} ${f(r * .2)} 0 0 1 ${f(x * r + r * .12)} ${f(y * r - r * .17)}`)]),
  ...[-58, 0, 58].map(a => g(0, r * .1, a, 1, shape(drop(r * .72, r * .42), G), line(`M0 -4V${f(-r * .5)}`))),
];
const sulur = s => line(`M0 0C${s * 4} -30 ${s * 34} -42 ${s * 44} -22C${s * 51} -7 ${s * 32} 4 ${s * 26} -8C${s * 23} -16 ${s * 32} -21 ${s * 36} -15`, 2);
const ring = (R, A, n) => {
  const pts = [...Array(n * 24)].map((_, i) => { const t = i / (n * 24) * 2 * P, r = R + A * Math.cos(n * t); return `${f(r * Math.sin(t))} ${f(-r * Math.cos(t))}`; });
  return line(`M${pts.join('L')}Z`, 2.4);
};
const pol = (R, a) => [R * Math.sin(a * P / 180), -R * Math.cos(a * P / 180)];
const at = (R, a, r, s, c) => g(...pol(R, a), a + r, s, ...c);
const low = [ring(372, 34, 10), ring(215, 20, 10)], mid = [], top = [];
for (let i = 0; i < 10; i++) {
  const a = 36 * i, h = a + 18;
  low.push(at(322, h, 180, 1, [sulur(1), sulur(-1)]));
  for (const d of [-1, 1]) mid.push(at(352, h, d * 30, 1, padi(150, d * 34)));
  for (const d of [-1, 1]) mid.push(at(392, a, d * 62, 1, leaf(104, 52, G)), at(345, a, 180 + d * 30, 1, leaf(84, 42, G)));
  for (const d of [-1, 1]) mid.push(at(338, h, d * 78, 1, leaf(76, 38)), at(205, h, d * 66, 1, leaf(54, 28, G)));
  mid.push(at(232, a, 0, 1, leaf(62, 34)));
  top.push(at(408, a, 0, 1, melati(66)), at(348, h, 0, 1, kapas(38)), at(200, h, 0, 1, melati(32, 5)), at(240, a, 180, .62, kapas(30)));
  for (const [R, d] of [[500, 0], [512, -3], [512, 3], [526, 0]]) top.push(dot(...pol(R, a + d), 3));
  for (let k = -2; k <= 2; k++) top.push(dot(...pol(150, a + k * 7.2), 2.4));
}
const svg = e('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '-540 -540 1080 1080' }, ...low, ...mid, ...top);
writeFileSync(process.argv[2] ?? 'public/motif-footer.svg', renderToStaticMarkup(svg));
