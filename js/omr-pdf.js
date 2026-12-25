// OMR 답안지(SVG)를 인쇄 창 없이 바로 PDF 파일로. 한 장 = A4 한 쪽(실제 크기 210×297mm), 300dpi.
// 답안지 색은 검정·회색·주황뿐이라 16색으로 줄여 담는다(또렷하고 용량이 작다).
const W = 2480, H = 3508, PT = [595.276, 841.89];
const mix = ([r, g, b], k) => [r, g, b].map(v => Math.round(255 - (255 - v) * k));
const OR = [226, 81, 28], OD = [184, 63, 14];
const PAL = [...Array.from({ length: 11 }, (_, i) => Array(3).fill(Math.round(i * 25.5))), mix(OR, 0.33), mix(OR, 0.66), OR, mix(OD, 0.5), OD];
// 색 → 팔레트 번호 (4비트씩 줄인 색으로 미리 계산)
const LUT = new Uint8Array(4096);
for (let i = 0; i < 4096; i++) {
  const c = [(i >> 8) * 17, ((i >> 4) & 15) * 17, (i & 15) * 17], colored = Math.max(...c) - Math.min(...c) > 34;
  let best = 0, bd = 1e9;
  PAL.forEach((p, k) => { if (colored !== k > 10) return; const d = p.reduce((a, v, j) => a + (v - c[j]) ** 2, 0); if (d < bd) { bd = d; best = k; } });
  LUT[i] = best;
}
const deflate = async u8 => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());

async function pageImage(svg, ctx) {
  const s = svg.cloneNode(true);
  s.setAttribute('width', W); s.setAttribute('height', H); s.setAttribute('font-family', getComputedStyle(svg).fontFamily.replace(/"/g, "'"));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)], { type: 'image/svg+xml' }));
  try {
    const im = new Image(); im.src = url; await im.decode();
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.drawImage(im, 0, 0, W, H);
  } finally { URL.revokeObjectURL(url); }
  const d = ctx.getImageData(0, 0, W, H).data, out = new Uint8Array(W / 2 * H);
  const q = i => LUT[(d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | d[i + 2] >> 4];
  for (let o = 0, i = 0; o < out.length; o++, i += 8) out[o] = q(i) << 4 | q(i + 4);
  return deflate(out);
}

export async function svgsToPDF(svgs, onPage = () => {}) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const parts = [], off = []; let pos = 0;
  const put = x => { parts.push(x); pos += typeof x === 'string' ? x.length : x.length; };   // 글자는 모두 ASCII
  const obj = (n, ...b) => { off[n] = pos; put(`${n} 0 obj\n`); b.forEach(put); put('\nendobj\n'); };
  const N = svgs.length, pal = PAL.flat().map(v => v.toString(16).padStart(2, '0')).join('');
  put('%PDF-1.5\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>');   // 인쇄할 때 '실제 크기'가 기본이 되게
  obj(2, `<< /Type /Pages /Count ${N} /Kids [${svgs.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  for (let i = 0; i < N; i++) {
    const a = 3 + i * 3, img = await pageImage(svgs[i], ctx), draw = `q ${PT[0]} 0 0 ${PT[1]} 0 0 cm /I Do Q`;
    obj(a, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PT[0]} ${PT[1]}] /Contents ${a + 1} 0 R /Resources << /XObject << /I ${a + 2} 0 R >> >> >>`);
    obj(a + 1, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
    obj(a + 2, `<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /BitsPerComponent 4 /ColorSpace [/Indexed /DeviceRGB 15 <${pal}>] /Filter /FlateDecode /Length ${img.length} >>\nstream\n`, img, '\nendstream');
    onPage(i + 1, N);
    await new Promise(r => setTimeout(r));
  }
  const x = pos, n = 3 + N * 3;
  put(`xref\n0 ${n}\n0000000000 65535 f \n${off.slice(1).map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}
export function saveFile(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
