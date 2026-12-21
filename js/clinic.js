// 클리닉지 — 유사 문항 은행(검수 완료 문항만 씀) + 학생별 클리닉지 자동 조립 + 인쇄 전 자동 검사
// 유사 문항은 학생별이 아니라 '원래 문항'별로 한 번 만들어 둔다. 같은 문항을 틀린 학생은 같은 유사 문항을 받는다.
import { grade, testName, ansText, GROUP_LABEL } from './core.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CIRC = '①②③④⑤';
// 밑줄을 쳐야 하는 기호: ㉠~㉭, ㉮~㉻, ⓐ~ⓩ
export const SYM_RE = /[\u3260-\u327B\u24D0-\u24E9]/g;

// ---------------------------------------------------------------- 문항 지문(해시): 내용이 바뀌면 검수 완료가 풀린다
export function hashItem(it, passages = {}) {
  const s = JSON.stringify([it.pid ? passages[it.pid] || '' : '', it.stem, it.box || '', it.choices, it.answer, it.explain, lv(it)]);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}
export const itemKey = it => `${it.no}-${it.seq}`;
// 클리닉 수준: 기존 등급 4등급 이하(4·5·6…)면 기본, 1~3등급이거나 등급을 안 넣었으면 심화
export const LEVELS = ['기본', '심화'];
export const levelOf = s => (s && s.grade >= 4 ? '기본' : '심화');
const lv = it => it.level || '심화';
export const isOk = (it, bank) => !!it.ok && it.h === hashItem(it, bank.passages || {});

// ---------------------------------------------------------------- 붙여 넣은 글 → 은행
// 형식(Claude가 돌려주는 그대로):
//   #시험 상산_2_3            (시험 id 또는 '2주차 3회' 같은 이름)
//   #지문 A
//   지문 글 … ㉠<u>밑줄 칠 부분</u> …
//   #문항 7-1 A 심화         (원래 7번의 유사 문항 1, 지문 A, 심화 학생용. 지문 없는 문항은 이름을 비운다. 수준을 비우면 심화)
//   발문
//   #보기                    (없으면 생략)
//   보기 글
//   #선지
//   ① …  ② …  ③ …  ④ …  ⑤ …   (한 줄에 하나)
//   #정답 3
//   #해설
//   해설 글
export function parseBank(text, tests) {
  const out = {}, errors = [];
  let t = null, cur = null, mode = null, pname = null, line = 0;
  const findT = s => {
    s = s.trim();
    return tests.find(x => x.id === s) || tests.find(x => testName(x) === s) || tests.find(x => x.title === s) || null;
  };
  const push = (where, msg) => errors.push({ where, msg });
  const bankOf = () => (out[t.id] = out[t.id] || { testId: t.id, passages: {}, items: [] });
  for (const raw of String(text || '').replace(/\r/g, '').split('\n')) {
    line++;
    const l = raw.replace(/\s+$/, '');
    const m = l.match(/^\s*#\s*(시험|지문|문항|보기|선지|정답|해설)\s*(.*)$/);
    if (m) {
      const [, k, rest] = m;
      if (k === '시험') {
        t = findT(rest); cur = null; mode = null;
        if (!t) push(`${line}번째 줄`, `‘${rest}’ 시험을 찾지 못했습니다. 시험 id(예: 상산_2_3)나 이름(예: 2주차 3회)을 쓰세요.`);
        continue;
      }
      if (!t) { push(`${line}번째 줄`, '맨 앞에 #시험 줄이 있어야 합니다.'); continue; }
      if (k === '지문') {
        pname = rest.trim();
        if (!pname) { push(`${line}번째 줄`, '#지문 뒤에 지문 이름(A, B…)을 쓰세요.'); mode = null; continue; }
        bankOf().passages[pname] = ''; mode = 'passage'; cur = null; continue;
      }
      if (k === '문항') {
        const mm = rest.match(/^(\d+)\s*-\s*(\d+)\s*(.*)$/);
        if (!mm) { push(`${line}번째 줄`, `#문항 뒤에는 ‘원래 번호-순번 지문이름 수준’을 씁니다(예: #문항 7-1 A 심화). 지금: ‘${rest}’`); cur = null; mode = null; continue; }
        const words = mm[3].replace(/지문/g, ' ').trim().split(/\s+/).filter(Boolean);
        let level = '심화';
        if (words.length && LEVELS.includes(words[words.length - 1])) level = words.pop();
        if (words.length > 1) push(`${line}번째 줄`, `#문항 ${mm[1]}-${mm[2]} 뒤에는 지문 이름 하나와 수준(기본·심화)만 씁니다. 지금: ‘${mm[3]}’`);
        cur = { no: +mm[1], seq: +mm[2], pid: words[0] || '', level, stem: '', box: '', choices: [], answer: null, explain: '', line };
        bankOf().items.push(cur); mode = 'stem'; continue;
      }
      if (!cur) { push(`${line}번째 줄`, `#${k}는 #문항 줄 다음에 와야 합니다.`); mode = null; continue; }
      if (k === '보기') { mode = 'box'; if (rest.trim()) cur.box += rest.trim(); continue; }
      if (k === '선지') { mode = 'choices'; continue; }
      if (k === '해설') { mode = 'explain'; if (rest.trim()) cur.explain += rest.trim(); continue; }
      if (k === '정답') {
        const v = rest.trim(), c = CIRC.indexOf(v[0]);
        cur.answer = c >= 0 ? c + 1 : /^[1-5]$/.test(v) ? +v : null;
        if (!cur.answer) push(`${t.id} ${itemKey(cur)}`, `정답은 1~5(또는 ①~⑤) 하나로 씁니다. 지금: ‘${v}’`);
        mode = null; continue;
      }
    }
    if (!t || !mode) { if (l.trim()) push(`${line}번째 줄`, '어느 칸에도 속하지 않는 줄입니다(#표시 줄을 확인하세요).'); continue; }
    if (mode === 'passage') { const b = bankOf(); b.passages[pname] += (b.passages[pname] ? '\n' : '') + l; continue; }
    if (mode === 'choices') {
      if (!l.trim()) continue;
      const c = CIRC.indexOf(l.trim()[0]);
      if (c >= 0) cur.choices[c] = l.trim().slice(1).trim();
      else if (cur.choices.length) cur.choices[cur.choices.length - 1] += ' ' + l.trim();
      else push(`${t.id} ${itemKey(cur)}`, '선지는 ①~⑤로 시작해야 합니다.');
      continue;
    }
    cur[mode] += (cur[mode] && l.trim() ? '\n' : '') + (mode === 'stem' || mode === 'explain' || mode === 'box' ? l.trim() : l);
  }
  // 정리·검사
  for (const b of Object.values(out)) {
    const test = tests.find(x => x.id === b.testId);
    for (const k of Object.keys(b.passages)) b.passages[k] = b.passages[k].replace(/^\n+|\s+$/g, '');
    const seen = new Set();
    for (const it of b.items) {
      const w = `${testName(test)} ${itemKey(it)}`;
      it.stem = it.stem.trim(); it.box = it.box.trim(); it.explain = it.explain.trim();
      if (seen.has(itemKey(it))) push(w, '같은 번호(원래 번호-순번)가 두 번 나옵니다.'); seen.add(itemKey(it));
      for (const e of checkItem(it, b.passages, test)) push(w, e);
      delete it.line;
    }
    for (const [k, v] of Object.entries(b.passages)) if (!v) push(`${testName(test)} 지문 ${k}`, '지문 글이 비어 있습니다.');
  }
  return { banks: Object.values(out), errors };
}

// 문항 하나 검사 — 붙여 넣을 때와 인쇄 직전에 똑같이 쓴다
export function checkItem(it, passages, test) {
  const e = [];
  if (!test) return ['시험이 지워졌습니다.'];
  if (!(it.no >= 1 && it.no <= test.answers.length)) e.push(`원래 번호 ${it.no}번이 이 시험(${test.answers.length}문항)에 없습니다.`);
  else if (test.answers[it.no - 1] == null) e.push(`원래 ${it.no}번은 정답이 없는(무효) 문항입니다.`);
  if (!(it.seq >= 1)) e.push('순번은 1부터 씁니다.');
  if (!LEVELS.includes(lv(it))) e.push('수준은 기본 또는 심화로 씁니다.');
  if (it.pid && !(it.pid in passages)) e.push(`지문 ‘${it.pid}’가 이 시험 안에 없습니다(#지문 ${it.pid}).`);
  if (!it.stem) e.push('발문이 비어 있습니다.');
  const cs = it.choices || [];
  if (cs.length !== 5 || [0, 1, 2, 3, 4].some(i => !String(cs[i] || '').trim())) e.push(`선지는 ①~⑤ 다섯 개가 모두 있어야 합니다(지금 ${[0, 1, 2, 3, 4].filter(i => String(cs[i] || '').trim()).length}개).`);
  else if (new Set(cs.map(c => c.replace(/\s/g, ''))).size < 5) e.push('같은 선지가 두 번 있습니다.');
  if (!(it.answer >= 1 && it.answer <= 5)) e.push('정답(1~5)이 없습니다.');
  if (!it.explain) e.push('해설이 비어 있습니다.');
  const P = it.pid ? passages[it.pid] || '' : '';
  const all = [P, it.stem, it.box || '', ...cs, it.explain];
  for (const s of all) {
    const bad = String(s).match(/<(?!\/?u>)[^>]*>/);
    if (bad) { e.push(`쓸 수 없는 표시 ${bad[0]} 가 있습니다(밑줄 <u>…</u>만 씁니다).`); break; }
  }
  for (const s of [P, it.box || '']) {
    const o = (s.match(/<u>/g) || []).length, c = (s.match(/<\/u>/g) || []).length;
    if (o !== c) { e.push('밑줄 <u>와 </u>의 짝이 맞지 않습니다.'); break; }
    if (/<u>\s*<\/u>/.test(s)) { e.push('빈 밑줄이 있습니다.'); break; }
  }
  // 기호(㉠·ⓐ)가 나오면 지문·〈보기〉에 그 기호 + 밑줄이 있어야 한다
  const where = P + '\n' + (it.box || '');
  const syms = new Set([...[it.stem, ...cs].join(' ').matchAll(SYM_RE), ...where.matchAll(SYM_RE)].map(x => x[0]));
  for (const s of syms) {
    if (!where.includes(s)) e.push(`${s}가 발문·선지에 나오는데 지문·〈보기〉에는 없습니다.`);
    else if (!new RegExp(s + '\\s*<u>').test(where)) e.push(`지문·〈보기〉의 ${s} 뒤에 밑줄(<u>…</u>)이 없습니다.`);
  }
  return e;
}

// 붙여 넣은 은행을 기존 은행에 합친다. 같은 번호는 바꾸고, 내용이 그대로인 문항만 검수 완료를 유지한다.
export function mergeBank(old, add) {
  const passages = { ...(old?.passages || {}), ...add.passages };
  const prev = Object.fromEntries((old?.items || []).map(it => [itemKey(it), it]));
  const items = { ...prev };
  for (const it of add.items) {
    const h = hashItem(it, passages), p = prev[itemKey(it)];
    items[itemKey(it)] = { ...it, h, ok: !!(p && p.ok && p.h === h) };
  }
  for (const it of Object.values(items)) if (it.h !== hashItem(it, passages)) { it.h = hashItem(it, passages); it.ok = false; }
  const list = Object.values(items).sort((a, b) => a.no - b.no || a.seq - b.seq);
  return { testId: add.testId, passages, items: list };
}

// ---------------------------------------------------------------- Claude에게 줄 요청문
const LEVEL = {
  상산: '강남구 고2 문학 내신 고난도(상산고 출제 방식, sonmk-killer-literature) — 선지 한 단어 차이로 갈리는 함정',
  연합: '학군지 고2 독서·문학 내신·모의고사 고난도 — 정답률 낮은 킬러 문항 수준',
  매운: '강남 8학군 예비고1이 실제 시험에서 만나는 수준(학군지 고1 내신·실전 모의고사) — 너무 쉬운 확인형 금지',
};
// need: { 번호: { 기본: 개수, 심화: 개수 } } — 문항마다 만들 수준과 개수
export function bankRequest(t, need, info = {}) {
  const nos = Object.keys(need).map(Number).sort((a, b) => a - b);
  const lines = nos.map(n => {
    const x = info[n] || {}, nd = need[n];
    const diff = (t.diffs || [])[n - 1] || x.diff || '';
    const make = LEVELS.filter(l => nd[l] > 0).map(l => `${l} ${nd[l]}개`).join(' · ');
    return `- ${n}번 | 유형: ${(t.types || [])[n - 1] || '미정'} | 난도: ${diff || '미정'} | 정답: ${ansText(t.answers[n - 1], t.ox)}${x.rate != null ? ` | 정답률 ${Math.round(x.rate * 100)}%` : ''}${x.lure ? ` | 많이 고른 오답 ${x.lure}` : ''} | 만들 것: ${make}`;
  });
  const total = nos.reduce((a, n) => a + LEVELS.reduce((b, l) => b + (need[n][l] || 0), 0), 0);
  const src = t.src && t.src.pages ? `\n\n[시험지 원문 — 지문은 여기서 그대로 가져옵니다]\n${t.src.pages.join('\n\n')}` : '\n\n(시험지 파일을 함께 올려 주세요)';
  return `[손민경 국어 클리닉 · 유사 문항 은행 제작 요청]
반: ${GROUP_LABEL[t.group] || t.group} · 시험: ${testName(t)} (id ${t.id}) · 원래 ${nos.length}문항 · 유사 문항 모두 ${total}개
아래 원래 문항마다 유사 문항을 만들어 주세요. 사이트에 그대로 붙여 넣으므로 맨 아래 형식을 정확히 지켜 주세요.
- 원래 문항과 같은 지문, 같은 유형. 발문·선지는 원래 문항과 겹치지 않게.
- 문항마다 ‘만들 것’에 적힌 수준과 개수대로 만듭니다. 수준은 #문항 줄 끝에 씁니다.
- 기본(기존 등급 4등급 이하 학생): 원래 문항과 같은 난도. 학생들이 낚인 함정을 다시 확인하되, 근거 문장을 찾으면 풀리게. 원래 문항보다 쉬우면 안 됨.
- 심화(1~3등급 학생): 원래 문항보다 한 단계 위(원래가 하·중이면 상, 상이면 최상). 첫째는 낚인 함정을 더 교묘한 선지로, 둘째부터는 그 함정 + 다른 판단 하나를 한 선지 안에 겹치기.
- 심화 난도 기준: ${LEVEL[t.group] || '원래 문항 수준'}.
- 많이 고른 오답이 있으면 같은 함정을 다른 선지로 한 번 더 확인.
- 모든 선지는 제시된 지문 안에서 근거를 찾을 수 있어야 함((중략)된 내용은 묻지 않음). 5지선다, 정답 1개.
- ㉠~㉤·ⓐ~ⓔ를 쓰면 지문·〈보기〉에서 그 기호 바로 뒤에 밑줄 범위를 <u>…</u>로 표시(예: ㉠<u>님은 갔습니다</u>).
- 만든 뒤 sonmk-geomsu 기준으로 검수(선지 근거·정답 유일성)하고, 난도도 점검해 쉬운 문항은 고쳐서 결과만 보내 주세요(ChatGPT 교차 검토에서 쉽다고 나온 문항은 난도를 올림).

${lines.join('\n')}

[돌려줄 형식 — 이 줄 아래를 그대로 따라 주세요]
#시험 ${t.id}
#지문 A
(지문 글. 문단은 줄을 바꿉니다.)
#문항 7-1 A 기본
(발문)
#보기
(〈보기〉가 있을 때만)
#선지
① …
② …
③ …
④ …
⑤ …
#정답 3
#해설
(정답 근거 문장 + 오답 선지가 틀린 이유)
#문항 7-2 A 심화
(같은 방식으로 이어서 — 순번은 수준과 상관없이 1, 2, 3…)${src}`;
}

// ---------------------------------------------------------------- 학생별 클리닉지 조립
// tests: 고른 시험(순서대로), kids: 그 반 학생, results: 전체 결과, banks: { testId: bank }
// opt: { per: 유사 문항 수, fallback: 은행에 없으면 '원래 문항 다시 풀기'로 대신, perfect: 다 맞힌 학생도 출력 }
export function buildClinic(tests, kids, results, banks, opt = {}) {
  const per = opt.per || 1, errors = [], warns = [];
  const R = {}; for (const r of results) R[`${r.testId}__${r.code}`] = r;
  // 1) 정답 오기 의심: 응시 3명 이상인데 정답률 20% 미만이고 선생님이 '정답 맞음'을 누르지 않은 문항
  for (const t of tests) {
    const rs = results.filter(r => r.testId === t.id && kids.some(k => k.code === r.code));
    if (rs.length < 3) continue;
    t.answers.forEach((a, i) => {
      if (a == null || (t.keyOk || {})[i + 1]) return;
      const ok = rs.filter(r => r.answers[i] === a).length;
      if (ok / rs.length < 0.2) errors.push({ kind: 'key', testId: t.id, no: i + 1, msg: `${testName(t)} ${i + 1}번: 정답률 ${Math.round(ok / rs.length * 100)}%(${ok}/${rs.length}명) — 정답(${ansText(a, t.ox)})이 맞는지 확인하세요.` });
    });
  }
  const sheets = [], skipped = [];
  for (const s of kids) {
    const rows = [], missing = [];
    for (const t of tests) {
      const r = R[`${t.id}__${s.code}`];
      if (!r) { missing.push(t); continue; }
      if ((r.chk || []).length && !r.chkOk) errors.push({ kind: 'chk', testId: t.id, code: s.code, msg: `${s.name}(${s.code}) ${testName(t)}: OMR 확인 필요 — ${r.chk.join(', ')}` });
      for (const w of grade(t, r.answers).wrong) rows.push({ key: `${t.id}#${w.n}`, t, n: w.n, mine: w.mine, ans: w.ans, type: w.type });
    }
    if (!rows.length && !missing.length && !opt.perfect) { skipped.push(s); continue; }
    // 2) 틀린 문항마다 검수 완료 유사 문항
    const qs = [], L = levelOf(s);
    for (const w of rows) {
      const b = banks[w.t.id];
      const all = b ? b.items.filter(it => it.no === w.n && lv(it) === L) : [];
      const ok = all.filter(it => isOk(it, b)).slice(0, per);
      if (ok.length) for (const it of ok) qs.push({ from: w, it, bank: b });
      else {
        const wait = all.length ? ` (검수 대기 ${all.length}개)` : '';
        if (opt.fallback) { qs.push({ from: w, fb: true }); warns.push({ kind: 'fb', key: w.key, msg: `${testName(w.t)} ${w.n}번 ${L}: 검수 완료 유사 문항이 없어 ‘원래 문항 다시 풀기’로 대신합니다${wait}.` }); }
        else errors.push({ kind: 'bank', key: w.key, level: L, testId: w.t.id, no: w.n, msg: `${testName(w.t)} ${w.n}번 ${L}용: 검수 완료 유사 문항이 없습니다${wait}.` });
      }
    }
    // 같은 지문(시험+지문 이름)은 한 번만 싣고 그 아래에 문항을 모은다
    const blocks = [], at = {};
    for (const q of qs) {
      const pk = q.fb ? null : q.it.pid ? `${q.from.t.id}|${q.it.pid}` : null;
      if (pk && at[pk] != null) { blocks[at[pk]].qs.push(q); continue; }
      if (pk) at[pk] = blocks.length;
      blocks.push({ pk, t: q.from.t, pid: q.fb ? '' : q.it.pid, passage: pk ? q.bank.passages[q.it.pid] : '', qs: [q] });
    }
    let no = 0; for (const b of blocks) for (const q of b.qs) q.num = ++no;
    sheets.push({ s, level: L, rows, missing, blocks, nq: no });
  }
  // 같은 경고는 한 번만
  const uniq = a => { const seen = new Set(); return a.filter(x => { const k = x.msg; if (seen.has(k)) return false; seen.add(k); return true; }); };
  return { sheets, skipped, errors: uniq(errors), warns: uniq(warns) };
}

// ---------------------------------------------------------------- 인쇄용 HTML
const CSS = `
:root{--paper:#FCFBF9;--ink:#17171A;--orange:#E2511C;--orange-d:#B83F0E;--hl:#F8E9DF;--gray:#666667;--rule:#DFDEDD;--fs:12.5px;--lh:1.7;--line:calc(var(--fs)*var(--lh));--q-gap:calc(var(--line)*5)}
@page{size:A4;margin:19mm 14mm 15mm 14mm;background:#FCFBF9;
  @top-left{content:"국어는 손민경";font-family:"Noto Sans CJK KR","Noto Sans KR","Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif;font-size:9.5pt;font-weight:700;color:#17171A;vertical-align:bottom;padding-bottom:5mm}}
*{box-sizing:border-box}
html{background:var(--paper);-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;color:var(--ink);background:var(--paper);font-family:"Noto Sans CJK KR","Noto Sans KR","Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif;font-size:var(--fs);line-height:var(--lh);word-break:keep-all;overflow-wrap:anywhere}
@media screen{body{width:182mm;margin:0 auto;padding:10px 0 40px}.sheet{border-bottom:3px dashed #C7C6C5;padding-bottom:30px;margin-bottom:30px}}
p{margin:0}
.sheet+.sheet{break-before:page}
table.frame{width:100%;border-collapse:collapse}
table.frame>thead td{padding:0 0 8px}
table.frame>tbody>tr>td{padding:0}
.strip{display:flex;justify-content:space-between;font-size:10.5px;font-weight:700;border-bottom:1.5px solid var(--ink);padding-bottom:3px}
.strip .nm{font-size:12px}
.cover{background:var(--ink);color:#fff;padding:18px 22px 16px;display:flex;justify-content:space-between;align-items:center;gap:18px}
.cover h1{margin:0;font-size:24px;line-height:1.3;font-weight:800;letter-spacing:-.5px}
.cover h1 .l2{display:block;color:var(--orange)}
.cover .meta{text-align:right;font-size:11px;font-weight:700;line-height:1.75;white-space:nowrap}
.lead{margin:10px 0 4px;font-size:12px}
.miss{margin:8px 0 0;padding:6px 10px;background:var(--hl);font-size:12px;font-weight:700}
.sec{display:flex;align-items:baseline;gap:10px;border-top:1.5px solid var(--ink);padding-top:8px;margin:18px 0 8px}
.sec .no{color:var(--orange);font-weight:800;font-size:22px;line-height:1}
.sec .ttl{font-weight:800;font-size:15px}
.sec .src{margin-left:auto;font-size:11px;color:var(--gray)}
table.wt{width:100%;border-collapse:collapse;font-size:12px;line-height:1.55}
table.wt thead th{background:var(--ink);color:#fff;font-weight:700;text-align:left;padding:5px 8px;white-space:nowrap}
table.wt td{padding:5px 8px;border-bottom:1px solid var(--rule);vertical-align:top}
table.wt td.c{text-align:center;white-space:nowrap}
table.wt td.mine{color:var(--orange);font-weight:800;text-align:center}
table.wt td.blank{width:46%;height:calc(var(--line)*2.4)}
table.wt tr{break-inside:avoid}
.pset{margin-top:var(--q-gap)}
.sec+.pset{margin-top:6px}
.p-head{font-weight:700;font-size:12px;margin-bottom:5px;display:flex;gap:8px;break-after:avoid}
.p-head .src{margin-left:auto;color:var(--orange-d);font-size:11px}
.passage{border:1px solid var(--ink);padding:10px 12px;text-align:justify;break-after:avoid;break-inside:avoid}
.passage p{text-indent:1em}
.q{break-inside:avoid;margin-top:var(--q-gap)}
.pset>.passage+.q{margin-top:12px}
.stem{font-weight:700}
.stem .no{color:var(--orange);font-weight:800;margin-right:4px}
.stem .tag{display:block;font-weight:500;font-size:10.5px;color:var(--orange-d)}
.bogi{border:1px solid var(--ink);padding:14px 12px 8px;margin:10px 0 6px;position:relative}
.bogi::before{content:"〈보 기〉";position:absolute;top:-.8em;left:50%;transform:translateX(-50%);background:var(--paper);padding:0 8px;font-weight:700;font-size:12px}
ol.choices{list-style:none;margin:6px 0 0;padding:0}
ol.choices li{padding-left:1.5em;text-indent:-1.5em}
u.ul{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}
.fb .lines{margin-top:6px}
.lines div{border-bottom:1px solid var(--rule);height:var(--line)}
.none{margin-top:14px;font-weight:700}
.closing{display:flex;justify-content:space-between;border-top:3px solid var(--ink);margin-top:calc(var(--line)*2);padding-top:6px;font-size:11px;font-weight:700;break-before:avoid}
/* 정답·해설 */
.ans-h{display:flex;align-items:baseline;gap:10px;border-bottom:1.5px solid var(--ink);padding-bottom:6px;margin-bottom:10px}
.ans-h .big{color:var(--orange);font-weight:800;font-size:24px}
.ans-h .ttl{font-weight:800;font-size:16px}
table.ak{width:100%;border-collapse:collapse;font-size:11.5px;line-height:1.5;margin-bottom:16px}
table.ak th{background:var(--ink);color:#fff;text-align:left;padding:4px 7px;font-weight:700}
table.ak td{border-bottom:1px solid var(--rule);padding:4px 7px;vertical-align:top}
table.ak tr{break-inside:avoid}
.exp-h{background:var(--ink);color:#fff;font-weight:700;padding:3px 8px;margin:12px 0 4px;font-size:12px;break-after:avoid}
.exp{break-inside:avoid;padding:4px 0 6px;border-bottom:1px solid var(--rule);font-size:12px}
.exp b.k{color:var(--orange-d)}
`;
const html = s => esc(s).replace(/&lt;u&gt;/g, '<u class="ul">').replace(/&lt;\/u&gt;/g, '</u>');
const paras = s => String(s || '').split(/\n+/).map(p => `<p>${html(p)}</p>`).join('');
const multi = s => String(s || '').split(/\n/).map(html).join('<br>');
const qTag = q => `${testName(q.from.t)} ${q.from.n}번 유사${q.from.type ? ' · ' + q.from.type : ''}`;

export function sheetsHTML(built, meta) {
  const body = built.sheets.map(sh => {
    const { s, rows, missing, blocks, nq } = sh;
    const range = meta.range || '';
    const strip = `<div class="strip"><span class="nm" data-nm>${esc(s.name)} · ${esc(s.code)}</span><span>${esc(meta.title)} 클리닉${range ? ' · ' + esc(range) : ''}</span></div>`;
    const wt = rows.length ? `<table class="wt"><thead><tr><th>과제</th><th>번호</th><th>유형</th><th>내 답</th><th>정답</th><th>어디서 낚였나요? (내가 고른 선지가 틀린 이유)</th></tr></thead><tbody>${rows.map(w => `<tr data-wrong="${esc(w.key)}"><td class="c">${esc(testName(w.t))}</td><td class="c"><b>${w.n}</b></td><td>${esc(w.type || '-')}</td><td class="mine">${w.mine == null ? '빈칸' : esc(ansText(w.mine, w.t.ox))}</td><td class="c">${esc(ansText(w.ans, w.t.ox))}</td><td class="blank"></td></tr>`).join('')}</tbody></table>` : '<p class="none">틀린 문항이 없습니다. 아주 잘했어요!</p>';
    let k = 0;
    const qhtml = blocks.map(b => {
      const inner = b.qs.map(q => {
        if (q.fb) return `<div class="q fb" data-from="${esc(q.from.key)}"><p class="stem"><span class="no">${q.num}.</span>${esc(testName(q.from.t))} ${q.from.n}번을 다시 풀고, 정답 선지의 근거 문장을 지문에서 찾아 적어 보세요.<span class="tag">원래 문항 다시 풀기 · ${esc(q.from.type || '')}</span></p><div class="lines"><div></div><div></div><div></div></div></div>`;
        const it = q.it;
        return `<div class="q" data-from="${esc(q.from.key)}" data-item="${esc(q.from.t.id)}:${esc(itemKey(it))}"><p class="stem"><span class="no">${q.num}.</span>${multi(it.stem)}<span class="tag">${esc(qTag(q))}</span></p>${it.box ? `<div class="bogi">${paras(it.box)}</div>` : ''}<ol class="choices">${it.choices.map((c, i) => `<li>${CIRC[i]} ${html(c)}</li>`).join('')}</ol></div>`;
      }).join('');
      const a = k + 1; k += b.qs.length;
      if (!b.pk) return `<div class="pset">${inner}</div>`;
      return `<div class="pset" data-pk="${esc(b.pk)}"><div class="p-head"><span>[${a === k ? a : `${a}~${k}`}] 다음 글을 읽고 물음에 답하시오.</span><span class="src">${esc(testName(b.t))} 지문</span></div><div class="passage">${paras(b.passage)}</div>${inner}</div>`;
    }).join('');
    return `<section class="sheet" data-code="${esc(s.code)}" data-name="${esc(s.name)}"><table class="frame"><thead><tr><td>${strip}</td></tr></thead><tbody><tr><td>
<div class="cover"><h1>${esc(meta.title)} 클리닉<span class="l2">어디서 낚였는지 찾기</span></h1><div class="meta">이름 ${esc(s.name)}<br>${esc(meta.cls)}${range ? ' · ' + esc(range) : ''}<br>틀린 문항 ${rows.length}개 · 유사 문항 ${nq}개</div></div>
<p class="lead">틀린 문항마다 내가 고른 선지가 왜 틀렸는지 먼저 적고, 같은 지문의 유사 문항을 풀어요. 많이 틀려도 괜찮아요 — 어디서 낚였는지 알면 다음엔 안 낚여요.</p>
${missing.length ? `<p class="miss" data-miss="${esc(missing.map(t => t.id).join(','))}">미제출: ${esc(missing.map(testName).join(', '))} — 원래 과제를 먼저 풀어서 내기</p>` : ''}
<div class="sec"><span class="no">01</span><span class="ttl">틀린 문항 다시 보기</span><span class="src">${rows.length}문항</span></div>${wt}
${nq ? `<div class="sec"><span class="no">02</span><span class="ttl">유사 문항</span><span class="src">${nq}문항</span></div>${qhtml}` : ''}
<div class="closing"><span>국어는 손민경</span><span>국어 손민경 드림</span></div>
</td></tr></tbody></table></section>`;
  }).join('\n');
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${esc(meta.title)} 클리닉지</title><style>${CSS}</style></head><body>${body}</body></html>`;
}

// 선생님용 정답·해설: 학생별 답 줄 + 문항별 해설
export function answersHTML(built, meta) {
  const used = new Map();
  const rows = built.sheets.map(sh => {
    const cells = sh.blocks.flatMap(b => b.qs).map(q => {
      if (q.fb) return `${q.num}. 원문항`;
      used.set(`${q.from.t.id}:${itemKey(q.it)}`, q);
      return `${q.num}. ${CIRC[q.it.answer - 1]}`;
    });
    return `<tr><td><b>${esc(sh.s.name)}</b> ${esc(sh.s.code)} · ${esc(sh.level)}</td><td>${cells.join('&nbsp; ') || '-'}</td></tr>`;
  }).join('');
  const exps = [...used.values()].sort((a, b) => a.from.t.id.localeCompare(b.from.t.id) || a.it.no - b.it.no || a.it.seq - b.it.seq);
  let last = '';
  const ex = exps.map(q => {
    const h = testName(q.from.t), head = h !== last ? `<div class="exp-h">${esc(h)}</div>` : ''; last = h;
    return `${head}<div class="exp"><b class="k">${q.it.no}번 유사 ${q.it.seq}(${lv(q.it)}) · 정답 ${CIRC[q.it.answer - 1]}</b> ${esc(q.it.stem.split('\n')[0].slice(0, 60))}<br>${multi(q.it.explain)}</div>`;
  }).join('');
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${esc(meta.title)} 클리닉 정답·해설</title><style>${CSS}</style></head><body>
<div class="ans-h"><span class="big">정답</span><span class="ttl">${esc(meta.title)} 클리닉 · ${esc(meta.cls)}${meta.range ? ' · ' + esc(meta.range) : ''}</span></div>
<table class="ak"><thead><tr><th style="width:24%">학생</th><th>클리닉지 번호별 정답</th></tr></thead><tbody>${rows}</tbody></table>
<div class="ans-h"><span class="big">해설</span><span class="ttl">원래 문항별 유사 문항</span></div>${ex}</body></html>`;
}

// ---------------------------------------------------------------- 인쇄 전 자동 검사(그려진 화면을 다시 읽어 맞춰 본다)
// 조립 코드와 별개로, 결과에서 학생별 오답을 다시 계산해 종이에 찍힌 것과 하나하나 비교한다.
export function verifySheets(doc, { tests, kids, results, banks, opt, pageH }) {
  const errs = [], warns = [];
  const R = {}; for (const r of results) R[`${r.testId}__${r.code}`] = r;
  const names = kids.map(k => k.name).filter(n => n && n.length >= 2);
  const known = opt.knownMissing || new Set();
  const kn = k => { const [tid, n] = k.split('#'), t = tests.find(x => x.id === tid); return `${t ? testName(t) : tid} ${n}번`; };
  const sheets = [...doc.querySelectorAll('section.sheet')];
  const byCode = Object.fromEntries(sheets.map(el => [el.dataset.code, el]));
  if (sheets.length !== new Set(sheets.map(el => el.dataset.code)).size) errs.push('같은 학생의 클리닉지가 두 장 있습니다.');
  for (const s of kids) {
    const wrong = new Set(), miss = [];
    for (const t of tests) {
      const r = R[`${t.id}__${s.code}`];
      if (!r) { miss.push(t.id); continue; }
      for (const w of grade(t, r.answers).wrong) wrong.add(`${t.id}#${w.n}`);
    }
    const el = byCode[s.code];
    if (!el) { if (wrong.size || miss.length || opt.perfect) errs.push(`${s.name}: 클리닉지가 없습니다.`); continue; }
    const who = `${s.name}(${s.code})`;
    if (el.dataset.name !== s.name) errs.push(`${who}: 이름이 다르게 찍혔습니다.`);
    const head = [...el.querySelectorAll('[data-nm], .cover')].map(x => x.textContent).join(' ');
    if (!head.includes(s.name)) errs.push(`${who}: 머리에 이름이 없습니다.`);
    const other = names.filter(n => n !== s.name && !s.name.includes(n) && head.includes(n));
    if (other.length) errs.push(`${who}: 다른 학생 이름(${other.join(', ')})이 들어 있습니다.`);
    const rowKeys = [...el.querySelectorAll('[data-wrong]')].map(x => x.dataset.wrong);
    const rowSet = new Set(rowKeys);
    if (rowKeys.length !== rowSet.size) errs.push(`${who}: 틀린 문항 표에 같은 문항이 두 번 있습니다.`);
    for (const k of wrong) if (!rowSet.has(k)) errs.push(`${who}: 틀린 ${kn(k)}이 표에 빠졌습니다.`);
    for (const k of rowSet) if (!wrong.has(k)) errs.push(`${who}: 맞힌 ${kn(k)}이 틀린 문항 표에 있습니다.`);
    const mm = (el.querySelector('[data-miss]')?.dataset.miss || '').split(',').filter(Boolean);
    if (mm.sort().join() !== miss.slice().sort().join()) errs.push(`${who}: 미제출 표시가 실제 제출과 다릅니다.`);
    const qs = [...el.querySelectorAll('.q')];
    const from = {}; for (const q of qs) (from[q.dataset.from] = from[q.dataset.from] || []).push(q);
    for (const k of wrong) if (!from[k] && !known.has(k)) errs.push(`${who}: 틀린 ${kn(k)}의 유사 문항이 없습니다.`);
    for (const k of Object.keys(from)) if (!wrong.has(k)) errs.push(`${who}: 틀리지 않은 ${kn(k)}의 유사 문항이 들어 있습니다.`);
    const nums = qs.map(q => q.querySelector('.stem .no')?.textContent);
    if (nums.some((v, i) => v !== `${i + 1}.`)) errs.push(`${who}: 유사 문항 번호가 1번부터 차례대로가 아닙니다.`);
    for (const q of qs) {
      if (q.classList.contains('fb')) { if (!opt.fallback) errs.push(`${who}: 허용하지 않은 ‘원래 문항 다시 풀기’가 있습니다.`); continue; }
      const [tid, ik] = q.dataset.item.split(':'), b = banks[tid], it = b && b.items.find(x => itemKey(x) === ik);
      const test = tests.find(t => t.id === tid);
      if (!it || !isOk(it, b)) { errs.push(`${who}: 검수 완료가 아닌 유사 문항(${ik})이 들어 있습니다.`); continue; }
      if (`${tid}#${it.no}` !== q.dataset.from) errs.push(`${who}: 유사 문항(${ik})이 다른 원래 문항에 붙어 있습니다.`);
      if (lv(it) !== levelOf(s)) errs.push(`${who}: ${levelOf(s)} 학생에게 ${lv(it)}용 유사 문항(${ik})이 들어 있습니다.`);
      if (q.querySelectorAll('ol.choices li').length !== 5) errs.push(`${who}: ${ik} 선지가 5개가 아닙니다.`);
      for (const e of checkItem(it, b.passages, test)) errs.push(`${who}: ${testName(test)} ${ik} — ${e}`);
      // 기호가 있으면 같은 묶음의 지문·보기에 그 기호 + 밑줄이 실제로 찍혔는지
      const set = q.closest('.pset'), txt = q.textContent;
      for (const m of new Set([...txt.matchAll(SYM_RE)].map(x => x[0]))) {
        const host = [...(set?.querySelectorAll('.passage, .bogi') || [])].map(x => x.innerHTML).join('');
        if (!new RegExp(m + '\\s*<u class="ul">').test(host)) errs.push(`${who}: ${ik}의 ${m} 밑줄이 종이에 안 찍혔습니다.`);
      }
      if (pageH && q.getBoundingClientRect().height > pageH) errs.push(`${who}: ${ik} 문항 하나가 한 쪽보다 길어 쪽이 끊깁니다.`);
    }
    if (pageH) for (const p of el.querySelectorAll('.passage')) if (p.getBoundingClientRect().height > pageH * 0.92) warns.push(`${who}: 지문이 한 쪽 가까이 길어 다음 쪽으로 넘어갈 수 있습니다.`);
  }
  for (const el of sheets) if (!kids.some(k => k.code === el.dataset.code)) errs.push(`이 반이 아닌 학생(${el.dataset.code})의 클리닉지가 있습니다.`);
  return { errs: [...new Set(errs)], warns: [...new Set(warns)] };
}
