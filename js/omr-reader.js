// 손민경 국어 전용 OMR 읽기 — 사진·스캔 한 장(ImageData)을 받아 학생 번호와 답을 돌려준다.
// 1) 모서리 검은 네모 4개 찾기 → 2) 원근 보정(호모그래피) → 3) 동그라미 안쪽 진하기 재기
import { PAGE, MARK, SAMPLE_R, BUBBLE_R, PHONE, Q, CODE, CODE_GROUPS, CODE_Y, Q_V, NAME, NAME_BOX_V, VER_MARK, SHEET, MAX_Q, phoneBubble, qBubble, sheetBubble, nameBubble } from './omr-layout.js';

const TH_MARK = 0.36;   // 이 이상이면 칠한 것
const TH_GAP = 0.14;    // 1등과 2등 차이가 이보다 작으면 두 개 칠한 것으로 본다
const TH_BLANK = 0.2;   // 이보다 낮으면 빈칸

function toGray(img) {
  const { width: W, height: H, data } = img;
  const g = new Float32Array(W * H);
  for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = 0.299 * data[j] + 0.587 * data[j + 1] + 0.114 * data[j + 2];
  return g;
}

function darkMask(g, W, H) {
  // 국소 평균보다 확실히 어두운 곳 = 잉크 (그림자·조명 차이에 강함)
  const I = new Float64Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) {
    let row = 0;
    for (let x = 0; x < W; x++) {
      row += g[y * W + x];
      I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + row;
    }
  }
  const r = Math.max(8, Math.round(Math.max(W, H) * 0.06));
  const m = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const y0 = Math.max(0, y - r), y1 = Math.min(H, y + r + 1);
    for (let x = 0; x < W; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(W, x + r + 1);
      const s = I[y1 * (W + 1) + x1] - I[y0 * (W + 1) + x1] - I[y1 * (W + 1) + x0] + I[y0 * (W + 1) + x0];
      const mean = s / ((x1 - x0) * (y1 - y0));
      m[y * W + x] = g[y * W + x] < mean * 0.62 && g[y * W + x] < 140 ? 1 : 0;
    }
  }
  return m;
}

function blobs(m, W, H) {
  const seen = new Uint8Array(W * H), out = [], stack = new Int32Array(W * H);
  for (let p = 0; p < m.length; p++) {
    if (!m[p] || seen[p]) continue;
    let sp = 0, n = 0, sx = 0, sy = 0, minx = W, maxx = 0, miny = H, maxy = 0;
    stack[sp++] = p; seen[p] = 1;
    while (sp) {
      const q = stack[--sp], x = q % W, y = (q - x) / W;
      n++; sx += x; sy += y;
      if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y;
      if (x > 0 && m[q - 1] && !seen[q - 1]) { seen[q - 1] = 1; stack[sp++] = q - 1; }
      if (x < W - 1 && m[q + 1] && !seen[q + 1]) { seen[q + 1] = 1; stack[sp++] = q + 1; }
      if (y > 0 && m[q - W] && !seen[q - W]) { seen[q - W] = 1; stack[sp++] = q - W; }
      if (y < H - 1 && m[q + W] && !seen[q + W]) { seen[q + W] = 1; stack[sp++] = q + W; }
    }
    const w = maxx - minx + 1, h = maxy - miny + 1;
    out.push({ n, cx: sx / n, cy: sy / n, w, h, fill: n / (w * h) });
  }
  return out;
}

function findMarkers(g, W, H) {
  const m = darkMask(g, W, H);
  const D = Math.hypot(W, H);
  let c = blobs(m, W, H).filter(b => {
    const s = Math.max(b.w, b.h);
    return s > D * 0.008 && s < D * 0.07 && b.w / b.h > 0.5 && b.w / b.h < 2 && b.fill > 0.55;
  });
  if (c.length < 4) return null;
  c.sort((a, b) => b.n - a.n);
  c = c.slice(0, 14);
  const pick = f => c.reduce((best, b) => (f(b) > f(best) ? b : best), c[0]);
  const tl = pick(b => -(b.cx + b.cy)), br = pick(b => b.cx + b.cy);
  const tr = pick(b => b.cx - b.cy), bl = pick(b => b.cy - b.cx);
  const four = [tl, tr, bl, br];
  if (new Set(four).size < 4) return null;
  const big = Math.max(...four.map(b => b.n));
  if (four.some(b => b.n < big * 0.15)) return null;
  return four.map(b => [b.cx, b.cy]);
}

// 네 모서리가 답안지 모양(마주 보는 변이 비슷하고 가로세로 비가 A4 표식과 비슷)인지. 한쪽이 가려지면 다른 검은 점을 모서리로 잡아 찌그러진다.
function badShape([tl, tr, bl, br]) {
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), r = (a, b) => Math.min(a, b) / Math.max(a, b);
  const t = d(tl, tr), b = d(bl, br), l = d(tl, bl), g = d(tr, br), a = r(t + b, l + g);
  return r(t, b) < 0.9 || r(l, g) < 0.9 || a < 0.6 || a > 0.76;
}

// 네 점 → 네 점 호모그래피 (페이지 mm → 사진 픽셀)
function homography(src, dst) {
  const A = [], bv = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); bv.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); bv.push(v);
  }
  for (let i = 0; i < 8; i++) {
    let p = i;
    for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]]; [bv[i], bv[p]] = [bv[p], bv[i]];
    for (let r = 0; r < 8; r++) {
      if (r === i) continue;
      const f = A[r][i] / A[i][i];
      for (let k = i; k < 8; k++) A[r][k] -= f * A[i][k];
      bv[r] -= f * bv[i];
    }
  }
  const h = bv.map((v, i) => v / A[i][i]);
  return (x, y) => {
    const w = h[6] * x + h[7] * y + 1;
    return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w];
  };
}

function bilinear(g, W, H, x, y) {
  if (x < 0 || y < 0 || x >= W - 1 || y >= H - 1) return 255;
  const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = y0 * W + x0;
  return g[i] * (1 - fx) * (1 - fy) + g[i + 1] * fx * (1 - fy) + g[i + W] * (1 - fx) * fy + g[i + W + 1] * fx * fy;
}

const DISK = [], RING = [];
for (let a = -1; a <= 1.001; a += 0.2) for (let b = -1; b <= 1.001; b += 0.2) if (a * a + b * b <= 1) DISK.push([a * SAMPLE_R, b * SAMPLE_R]);
for (let k = 0; k < 16; k++) { const t = (k / 16) * Math.PI * 2, r = BUBBLE_R + 1.1; RING.push([Math.cos(t) * r, Math.sin(t) * r]); }

function score(g, W, H, H2, [mx, my]) {
  let s = 0;
  for (const [dx, dy] of DISK) { const [x, y] = H2(mx + dx, my + dy); s += bilinear(g, W, H, x, y); }
  const ink = s / DISK.length;
  const ring = RING.map(([dx, dy]) => { const [x, y] = H2(mx + dx, my + dy); return bilinear(g, W, H, x, y); }).sort((a, b) => a - b);
  const paper = ring[ring.length >> 1] || 255;   // 주변 종이 밝기(가운데 값)
  return Math.max(0, Math.min(1, (paper - ink) / Math.max(paper, 40)));
}

function decide(vals) {
  const idx = vals.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
  const [top, second] = [idx[0][0], idx[1][0]];
  if (top < TH_BLANK) return { pick: null, kind: 'blank', clarity: 0.5 };
  if (top >= TH_MARK && second >= TH_MARK && top - second < TH_GAP) return { pick: null, kind: 'double', clarity: 0, both: [idx[0][1], idx[1][1]] };
  const kind = top >= TH_MARK && top - second >= TH_GAP ? 'ok' : 'weak';
  return { pick: idx[0][1], kind, clarity: top - second };
}

function readWith(g, W, H, corners, nQ) {
  const H2 = homography(MARK.centers, corners);
  const id = PHONE.cols.map((_, c) => decide([...Array(10)].map((_, d) => score(g, W, H, H2, phoneBubble(c, d)))));
  const sheet = decide([...Array(SHEET.count)].map((_, k) => score(g, W, H, H2, sheetBubble(k))));
  const ver = VER_MARK.every(p => score(g, W, H, H2, p) >= TH_MARK) ? 2 : 1;   // 양식 칸 두 개가 칠해져 있으면 2판
  const qs = [];
  for (let n = 1; n <= nQ; n++) qs.push(decide([0, 1, 2, 3, 4].map(k => score(g, W, H, H2, qBubble(n, k, Q_V[ver])))));
  const sc = xs => xs.map(x => score(g, W, H, H2, [x, CODE_Y[ver] + 1]));
  const code = { group: decide(sc(CODE.group)), week: decide(sc(CODE.week)), round: decide(sc(CODE.round)) };
  const clarity = [...id, sheet, ...qs, code.group, code.week, code.round].reduce((a, r) => a + r.clarity, 0) + (ver === 2 ? 1.5 : 0);
  return { id, sheet, qs, code, clarity, H2, ver };
}

// 칠한 이름(2판): 글자마다 첫소리·가운뎃소리·끝소리를 읽어 합친다. 못 읽은 글자는 '?'.
// 돌려줌: { text: '김민지', ok: 모든 글자가 또렷한가 } — 아무것도 안 칠했으면 text는 ''
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
function readName(g, W, H, H2) {
  const syl = [];
  let ok = true;
  for (let s = 0; s < NAME.syl; s++) {
    const [c, v, f] = NAME.jamo.map((list, part) => decide(list.map((_, i) => score(g, W, H, H2, nameBubble(s, part, i)))));
    if ([c, v, f].every(r => r.kind === 'blank')) { syl.push(''); continue; }
    if (c.kind !== 'ok' || v.kind !== 'ok' || (f.kind !== 'ok' && f.kind !== 'blank')) ok = false;
    syl.push(c.pick == null || v.pick == null || f.kind === 'double' ? '?'
      : String.fromCharCode(0xAC00 + (CHO.indexOf(NAME.jamo[0][c.pick]) * 21 + JUNG.indexOf(NAME.jamo[1][v.pick])) * 28 + (f.pick == null ? 0 : JONG.indexOf(NAME.jamo[2][f.pick]))));
  }
  while (syl.length && !syl[syl.length - 1]) syl.pop();
  if (syl.some(x => !x)) ok = false;                 // 가운데 글자를 건너뜀
  const text = syl.map(x => x || '?').join('');
  return { text, ok: ok && text.length >= 2 };
}

// img: {width, height, data(RGBA)} — 긴 변 1200~1800px 정도로 줄여서 넣는다
// nQ: 시험 전체 문항 수(45개를 넘으면 여러 장). 돌려주는 answers·flags는 이 장에 해당하는 문항만이고,
// offset(이 장의 첫 문항 앞 번호)과 flags의 n은 시험 전체 번호다. 시험을 모르면 MAX_Q를 넣는다.
export function readOMR(img, nQ = MAX_Q) {
  const { width: W, height: H } = img;
  const g = toGray(img);
  const m = findMarkers(g, W, H);
  if (!m) return { ok: false, error: '모서리 검은 네모 4개를 찾지 못했습니다. 종이 전체가 나오게 다시 찍어 주세요.' };
  const [tl, tr, bl, br] = m;
  // 사진이 돌아가 있을 수 있으므로 네 방향을 모두 읽어 보고 가장 또렷한 쪽을 고른다
  const orders = [[tl, tr, bl, br], [bl, tl, br, tr], [br, bl, tr, tl], [tr, br, tl, bl]];
  let best = null;
  for (const o of orders) { const r = readWith(g, W, H, o, Q.count); if (!best || r.clarity > best.clarity) best = r; }
  const sheetNo = best.sheet.pick == null ? 1 : best.sheet.pick + 1;   // 장 칸이 비어 있으면 1장
  const offset = (sheetNo - 1) * Q.count;
  if (offset >= nQ) return { ok: false, error: `${sheetNo}장 답안지입니다. 이 시험은 ${nQ}문항이라 ${Math.ceil(nQ / Q.count)}장까지만 있습니다. 다른 시험을 골랐는지 확인해 주세요.` };
  best.qs = best.qs.slice(0, Math.min(Q.count, nQ - offset));
  const idDigits = best.id.map(r => r.pick);
  const idFlag = best.id.some(r => r.kind !== 'ok');
  const flags = [];
  const answers = best.qs.map((r, i) => {
    if (r.kind === 'blank') flags.push({ n: offset + i + 1, kind: 'blank' });
    else if (r.kind === 'double') flags.push({ n: offset + i + 1, kind: 'double', both: r.both.map(x => x + 1) });
    else if (r.kind === 'weak') flags.push({ n: offset + i + 1, kind: 'weak' });
    return r.pick == null ? null : r.pick + 1;
  });
  const nm = best.ver === 2 ? readName(g, W, H, best.H2) : { text: '', ok: false };
  // 인쇄된 시험 코드(반·주차·회). 미리 칠한 띠라서 셋 다 또렷해야 인정한다.
  const c = best.code;
  const exam = c.group.kind === 'ok' && c.week.kind === 'ok' && c.round.kind === 'ok'
    ? { group: CODE_GROUPS[c.group.pick], week: c.week.pick + 1, round: c.round.pick + 1 } : null;
  return {
    ok: true,
    exam,
    phone: idDigits.every(d => d != null) ? idDigits.join('') : null,   // 010 뒤 8자리
    ver: best.ver,
    name: nm.text, nameOk: nm.ok,         // 칠한 이름(1판이면 빈 글자)
    sheet: sheetNo,
    sheetFlag: best.sheet.kind !== 'ok' && best.sheet.kind !== 'blank',
    skewed: badShape(m),
    offset,
    idFlag,
    answers,
    flags,
    corners: m,
    map: best.H2,
    nameImg: warpName(img, best.H2, best.ver),
  };
}

export const OMR_COUNT = Q.count;
export { PAGE };

// 이름 칸을 잘라 작은 그림으로 (관리 화면에서 학생 번호와 이름을 눈으로 대조할 때)
export function cropName(canvas, map, ver = 1, k = 5) {
  const { x0, y0, x1, y1 } = NAME_BOX_V[ver];
  const w = Math.round((x1 - x0) * k), h = Math.round((y1 - y0) * k);
  const src = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  const ctx = out.getContext('2d'), od = ctx.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const [x, y] = map(x0 + i / k, y0 + j / k), xi = Math.round(x), yi = Math.round(y), o = (j * w + i) * 4;
    if (xi < 0 || yi < 0 || xi >= src.width || yi >= src.height) { od.data[o + 3] = 255; continue; }
    const q = (yi * src.width + xi) * 4;
    od.data[o] = src.data[q]; od.data[o + 1] = src.data[q + 1]; od.data[o + 2] = src.data[q + 2]; od.data[o + 3] = 255;
  }
  ctx.putImageData(od, 0, 0);
  return out.toDataURL('image/jpeg', 0.8);
}

// 이름 칸을 바르게 펴서 ImageData 꼴로 (학생 화면용 — 캔버스 없이 읽은 그림에서 바로)
function warpName(img, map, ver = 1, k = 6) {
  const { x0, y0, x1, y1 } = NAME_BOX_V[ver], { width: W, height: H, data } = img;
  const w = Math.round((x1 - x0) * k), h = Math.round((y1 - y0) * k), out = new Uint8ClampedArray(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const [x, y] = map(x0 + (i + 0.5) / k, y0 + (j + 0.5) / k), xi = Math.round(x), yi = Math.round(y), o = (j * w + i) * 4;
    if (xi < 0 || yi < 0 || xi >= W || yi >= H) out[o] = out[o + 1] = out[o + 2] = 255;
    else { const q = (yi * W + xi) * 4; out[o] = data[q]; out[o + 1] = data[q + 1]; out[o + 2] = data[q + 2]; }
    out[o + 3] = 255;
  }
  return { width: w, height: h, data: out };
}
