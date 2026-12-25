// 방학 70명 OMR 운영 — 수업 후 일괄 채점의 예외 분류 · 출석(결시/미제출) · 누적 오답 · 문자 도우미용 내보내기 · 백업
// 화면 없이 계산만 한다(관리 화면 admin.html이 부른다). 학생 이름·연락처는 내보내기에 넣지 않는다.
import { grade, testName, ansText, AREA_OF, AREA_NAME, GROUP_OF, GROUP_LABEL, beforeStart, attendsOn, schedText } from './core.js';

// ---------------------------------------------------------------- 점수(배점)
// 배점이 없으면 1문항 1점. 정답이 없는(무효) 문항은 0점·만점에서 뺀다.
export const pointsOf = t => t.answers.map((a, i) => (a == null ? 0 : +((t.points || [])[i]) || 1));
export function scoreOf(t, answers) {
  const g = grade(t, answers), P = pointsOf(t), W = new Set(g.wrong.map(w => w.n));
  let raw = 0, max = 0;
  t.answers.forEach((a, i) => { if (a == null) return; max += P[i]; if (!W.has(i + 1)) raw += P[i]; });
  return { raw, max, right: g.right, total: g.total, wrong: g.wrong.map(w => ({ ...w, pt: P[w.n - 1], area: AREA_OF[w.type] || '' })) };
}
// '20' → 모든 문항 20점 / 문항 수만큼 숫자 → 문항별 배점 / 빈칸 → 없음([]) / 그 밖 → null(오류)
export function parsePointSpec(s, n) {
  const nums = String(s || '').split(/[^0-9.]+/).filter(Boolean).map(Number);
  if (!nums.length || !n) return [];
  if (nums.length === 1 && nums[0] > 0) return Array(n).fill(nums[0]);
  if (nums.length === n && nums.every(v => v >= 0)) return nums;
  return null;
}
export const isConfirmed = r => !!r && (!(r.chk || []).length || !!r.chkOk);
export const kidsOfGroup = (roster, g) => roster.filter(s => (s.classes || []).some(c => GROUP_OF[c] === g)).sort((a, b) => String(a.code).localeCompare(String(b.code)));
export const testLabel = t => `${t.book ? t.book + ' ' : ''}${testName(t)}`;

// ---------------------------------------------------------------- 출석: 학생 한 명이 이 시험에서 어떤 상태인가
// 확정 · 확인 대기(학생 사진 제출 중 확인 필요) · 보류(스캔 예외 미해결) · 결시(선생님 표시) · 미제출(답안 없음, 결시 표시도 없음)
export function rollCall(test, roster, results, roll = {}, holds = []) {
  const R = {}; for (const r of results) if (r.testId === test.id) R[r.code] = r;
  const H = {}; for (const h of holds) if (h.testId === test.id && h.code) (H[h.code] = H[h.code] || []).push(h);
  const absent = new Set(roll.absent || []);
  return kidsOfGroup(roster, test.group).map(s => {
    const r = R[s.code], h = H[s.code];
    let status, why = '';
    if (h) { status = '보류'; why = h.map(x => x.reason).join(' · '); }
    else if (r && isConfirmed(r)) { status = '확정'; if (absent.has(s.code)) why = '결시로 표시됐지만 답안이 있음'; }
    else if (r) { status = '확인 대기'; why = (r.chk || []).join(' · '); }
    else if (absent.has(s.code)) status = '결시';
    else if (beforeStart(s, test.date)) { status = '수강 전'; why = `${s.start}부터 수강`; }
    else if (test.group === '모닝' && !attendsOn(s, test.date)) { status = '수업 없음'; why = schedText(s); }
    else { status = '미제출'; why = '답안 없음 — 결시인지 누락인지 확인'; }
    return { code: s.code, s, status, why, r: r || null };
  });
}
export function rollCount(list) {
  const c = { 학생: list.length, 확정: 0, '확인 대기': 0, 보류: 0, 결시: 0, 미제출: 0, '수강 전': 0, '수업 없음': 0 };
  for (const x of list) c[x.status]++;
  return c;
}

// ---------------------------------------------------------------- OMR → 학생 찾기 (칠한 번호 + 칠한 이름)
const cleanName = s => String(s || '').replace(/\s/g, '');
const jamo3 = ch => { const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 ? [Math.floor(c / 588), Math.floor((c % 588) / 28), c % 28] : [ch, ch, ch]; };
// 두 이름에서 다른 자음·모음 수. OMR은 네 글자까지만 칠하므로 앞 네 글자만 견준다. '?'(못 읽은 글자)는 1로 센다.
export function nameDist(a, b) {
  const A = [...cleanName(a)].slice(0, 4), B = [...cleanName(b)].slice(0, 4);
  if (A.length !== B.length) return 9;
  return A.reduce((n, x, i) => n + (x === '?' || B[i] === '?' ? 1 : jamo3(x).filter((v, k) => v !== jamo3(B[i])[k]).length), 0);
}
// 돌려줌: { code, how } — how: phone(번호로) · name(이름만으로, 명단에 하나뿐) · near(이름이 한 획 다름) · same(동명이인) · ''(못 찾음)
export function matchStudent({ phone, name }, roster, group) {
  const p = phone && roster.filter(s => s.phone === phone);
  if (p && p.length === 1) return { code: p[0].code, how: 'phone' };
  if (!name) return { code: '', how: '' };
  const inG = group ? roster.filter(s => (s.classes || []).some(c => GROUP_OF[c] === group)) : [];
  for (const pool of [inG, roster]) {
    const hit = pool.filter(s => nameDist(s.name, name) === 0);
    if (hit.length === 1) return { code: hit[0].code, how: 'name' };
    if (hit.length > 1) {   // 동명이인: 번호가 없는 학생이 한 명뿐이면 그 학생으로 두되 꼭 확인하게 한다
      const no = hit.filter(s => !s.phone);
      return { code: no.length === 1 && phone ? no[0].code : '', how: 'same' };
    }
  }
  const near = inG.filter(s => nameDist(s.name, name) === 1);
  return near.length === 1 ? { code: near[0].code, how: 'near' } : { code: '', how: '' };
}
// 명단에 없는 이름으로 들어온 답안(갑자기 들어온 학생). 자동으로 등록하지 않고 선생님께 알린다.
export const isGuest = (row, roster) => !row.err && !row.skip && !row.void && !!row.nameRead && row.how !== 'same' && !roster.some(s => s.code === row.code);
export const phone8 = p => (/^\d{8}$/.test(String(p || '')) ? String(p) : '');
const pt = p => `010-${p.slice(0, 4)}-${p.slice(4)}`;

// ---------------------------------------------------------------- 일괄 채점 한 줄(학생 1명 = 1~4장)의 예외
// row: { err, testId, code, phone, idFlag, sheets, dup, dupSame, flags[{n,kind,both}], answers, ok:{}, edited }
// 돌려줌: [{ k, msg, block }] — block=true 는 해결해야 저장, false 는 안내만
export function rowIssues(row, ctx) {
  const { tests, roster, results, rows, session } = ctx, out = [];
  const add = (k, msg, block = true) => { if (!(row.ok || {})[k]) out.push({ k, msg, block }); };
  if (row.err && !row.void) { out.push({ k: 'unread', msg: `판독 불가: ${row.err} — 다시 스캔하거나, 학생 표기 문제면 ‘표기 오류 0점’`, block: true }); return out; }
  const t = tests.find(x => x.id === row.testId);
  // 표기 오류 0점(선생님이 정함): 학생만 맞으면 저장한다. 평균·누적 분석·문자 자료에서는 뺀다.
  if (row.void) {
    if (!t) { out.push({ k: 'noTest', msg: '시험을 고르세요', block: true }); return out; }
    const vs = roster.find(s => s.code === row.code);
    if (!vs) out.push({ k: 'unknownId', msg: '학생 식별 불명 — 이름 칸 보고 학생을 고르세요', block: true });
    if (row.code && rows.filter(x => !x.skip && x.code === row.code && x.testId === row.testId).length > 1) out.push({ k: 'dupRow', msg: '같은 학생 답안이 다른 줄에도 있음 — 한 줄만 남기세요', block: true });
    out.push({ k: 'void', msg: '표기 오류 0점 — 평균·누적 분석·문자 자료에서 뺌', block: false });
    return out;
  }
  if (!t) { out.push({ k: 'noTest', msg: row.exam ? `${GROUP_LABEL[row.exam.group] || row.exam.group} ${row.exam.week}주차 ${row.exam.round}회가 등록되지 않음` : '시험을 고르세요', block: true }); return out; }
  if (session && t.id !== session.id) add('otherTest', `다른 반·회차 OMR(${GROUP_LABEL[t.group]} ${testName(t)}) — 그 시험으로 따로 저장`, false);
  const st = roster.find(s => s.code === row.code);
  const ph = phone8(row.phone), nm = row.nameRead || '';
  if (!st) {
    const who = [nm && `이름 ${nm}`, ph && `번호 ${pt(ph)}`].filter(Boolean).join(', ');
    out.push({ k: 'unknownId', msg: row.how === 'same' ? `학생 식별 불명 — '${nm}' 학생이 두 명 이상. 학생을 고르세요`
      : who ? `명단에 없는 학생이 들어와 있습니다 — ${who}. 위 알림에서 이름을 확인하고 명단에 넣으면 바로 채점됩니다(다른 학생이면 고르세요)` : '학생 식별 불명 — 이름도 휴대폰 번호도 읽지 못함. 이름 칸 보고 학생을 고르세요', block: true });
  } else {
    if (!(st.classes || []).some(c => GROUP_OF[c] === t.group)) add('otherClass', '이 반 학생이 아님 — 다른 반 OMR인지 확인');
    const named = nm && nameDist(nm, st.name) <= 1;
    if (st.phone) {
      if (!ph) add('phoneBlank', '번호를 안 칠함 — 명단에 있는 번호를 씀', false);
      else if (ph !== st.phone) add('phoneDiff', `칠한 번호 ${pt(ph)}가 명단 번호 ${pt(st.phone)}와 다름 — 채점은 함. 번호가 바뀌었으면 ‘칠한 번호로 바꾸기’`, false);
    } else if (!ph) add('noPhone', '번호를 안 칠함 — 채점은 함. 나중에 받기', false);
    else {   // 처음 받은 번호 → 저장할 때 명단에 넣는다
      const own = roster.find(s => s.phone === ph && s.code !== st.code), twin = rows.find(x => x !== row && !x.skip && !x.err && x.code && x.code !== st.code && phone8(x.phone) === ph);
      if (own || twin) out.push({ k: 'phoneTaken', msg: `칠한 번호 ${pt(ph)}는 ${(own || roster.find(s => s.code === twin.code) || {}).name || '다른 학생'} 번호와 같음 — 채점은 하고 번호는 저장 안 함`, block: false });
      else if (row.phoneWeak && !row.phoneEdited) add('phoneWeak', `새 번호 ${pt(ph)} — 흐려서 저장 안 함. 맞으면 ‘번호 맞음’`, false);
      else add('newPhone', `새 번호 ${pt(ph)} — 명단에 저장`, false);
    }
    if (nm && !named && !row.whoPicked) add('nameDiff', `이름은 '${nm}'(으)로 칠했는데 번호는 ${st.name} 학생 — 누구 답안인지 확인`);
    if (row.how === 'near' && !row.whoPicked) add('nameNear', `이름이 비슷함: '${nm}' → ${st.name} — 맞는지 확인`);
    if (row.how === 'same' && !row.whoPicked) add('sameName', `'${st.name}' 학생이 두 명 이상 — 맞는지 확인`);
    // 번호가 명단과 같고 이름도 맞으면 조금 흐려도 묻지 않는다
    if (row.idFlag && !row.edited && !row.whoPicked && !row.phoneEdited && st.phone && ph === st.phone && !(named && !row.sheetFlag)) add('idWeak', '휴대폰 번호 흐림 — 이름 칸과 같은 학생인지 확인');
  }
  if (row.code && rows.filter(x => (!x.err || x.void) && !x.skip && x.code === row.code && x.testId === row.testId).length > 1) out.push({ k: 'dupRow', msg: '같은 학생 답안이 다른 줄에도 있음 — 한 줄만 남기세요', block: true });
  const need = Math.max(1, Math.ceil(t.answers.length / 45));
  if (need > 1) {
    const miss = Array.from({ length: need }, (_, i) => i + 1).filter(k => !(row.sheets || []).includes(k));
    if (miss.length) add('missingPage', `누락 페이지: ${miss.join('·')}장 없음`);
  }
  if ((row.dup || []).length) add('dup', row.dupSame ? `중복 스캔: ${row.dup.join('·')}장을 두 번 읽음(답 같음)` : `중복: ${row.dup.join('·')}장이 두 장인데 답이 다름 — 맞는 장을 고르세요`);
  const fl = row.edited ? [] : (row.flags || []).filter(f => f.n <= t.answers.length);
  const by = k => fl.filter(f => f.kind === k).map(f => f.n);
  // 절반 넘게 안 읽히면 컴퓨터용 사인펜이 아닐 수 있다 — 사진을 보고 ‘무응답 그대로’ 또는 ‘표기 오류 0점’
  if (fl.length > t.answers.length / 2) add('mostBlank', `절반 넘게 읽히지 않음(${fl.length}문항) — 다른 펜으로 칠했는지 원본 확인`);
  // 모닝크루는 빈칸·두 개 칠한 문항을 확인 없이 무응답(0점)으로 처리한다(흐림만 확인)
  const crew = t.group === '모닝';
  if (by('weak').length) add('weak', `흐림: ${by('weak').join('·')}번`);
  if (by('double').length) add('double', `이중 마킹: ${fl.filter(f => f.kind === 'double').map(f => `${f.n}번(${(f.both || []).join('·')})`).join(' ')}${crew ? ' — 0점 처리' : ''}`, !crew);
  if (by('blank').length) add('blank', `무응답: ${by('blank').join('·')}번${crew ? ' — 0점 처리' : ''}`, !crew);
  if (st && t) {
    const old = results.find(r => r.testId === t.id && r.code === row.code);
    if (old) {
      const same = JSON.stringify((old.answers || []).slice(0, t.answers.length)) === JSON.stringify((row.answers || []).slice(0, t.answers.length));
      if (same) out.push({ k: 'same', msg: '이미 같은 답으로 저장됨 — 다시 저장하지 않음(중복 집계 없음)', block: false });
      else add('storedDiff', '이미 저장된 답과 다름 — 바꾸면 이전 답은 변경 이력에 남음');
    }
  }
  return out;
}
// 저장할 답안에서 명단에 새로 넣거나 바꿀 번호: { 학생번호: 8자리 }
export function phonesToSave(rows, roster) {
  const out = {};
  for (const r of rows) {
    const st = roster.find(s => s.code === r.code), ph = phone8(r.phone);
    if (!st || !ph || r.void || st.phone === ph) continue;
    if (r.phoneWeak && !r.phoneEdited && !(r.ok || {}).phoneWeak) continue;                       // 흐린 번호는 확인한 것만
    if (rows.some(x => x !== r && x.code && x.code !== r.code && phone8(x.phone) === ph)) continue;   // 두 학생이 같은 번호를 칠함
    if (!st.phone || r.usePhone) if (!roster.some(s => s.phone === ph && s.code !== st.code)) out[st.code] = ph;
  }
  return out;
}
export const rowState = issues => (issues.some(x => x.block) ? '보류' : issues.some(x => x.k === 'same') ? '같음' : '저장');

// 이번 시험(session) 기준 한눈 요약: 장 수와 학생 수를 나눠 센다
export function batchSummary(rows, ctx) {
  const { session } = ctx;
  const pages = rows.reduce((a, r) => a + ((r.names || [r.name]).length || 1), 0);
  const unread = rows.filter(r => r.err && !r.void).length;
  const issues = rows.map(r => rowIssues(r, ctx));
  const mine = rows.map((r, i) => ({ r, is: issues[i] })).filter(x => (!x.r.err || x.r.void) && (!session || x.r.testId === session.id));
  const other = rows.filter(r => !r.err && session && r.testId && r.testId !== session.id).length;
  const has = k => mine.filter(x => x.is.some(i => i.k === k)).length;
  const codes = new Set(mine.filter(x => !x.is.some(i => i.k === 'unknownId')).map(x => x.r.code).filter(Boolean));
  return {
    pages, unread, otherTest: other, noTest: rows.filter((r, i) => issues[i].some(x => x.k === 'noTest')).length,
    sheets: mine.reduce((a, x) => a + ((x.r.names || [x.r.name]).length || 1), 0),
    students: codes.size,
    unknown: has('unknownId'), dup: has('dup') + has('dupRow'), missingPage: has('missingPage'),
    weak: has('weak'), double: has('double'), blank: has('blank'), storedDiff: has('storedDiff'), void: has('void'), mostBlank: has('mostBlank'),
    hold: mine.filter(x => rowState(x.is) === '보류').length,
    toSave: mine.filter(x => rowState(x.is) === '저장').length,
    same: mine.filter(x => rowState(x.is) === '같음').length,
    issues,
  };
}

// ---------------------------------------------------------------- 누적 오답
// 확정된 결과만 쓴다(확인 대기·보류는 빼고 따로 센다).
export function studentNotes(student, tests, results) {
  const byId = Object.fromEntries(tests.map(t => [t.id, t]));
  return results.filter(r => r.code === student.code && byId[r.testId])
    .map(r => { const t = byId[r.testId]; return { t, r, ok: isConfirmed(r) && !r.void, void: !!r.void, sc: scoreOf(t, r.answers) }; })
    .sort((a, b) => String(a.t.date).localeCompare(String(b.t.date)) || (+a.t.week || 0) - (+b.t.week || 0) || (+a.t.round || 0) - (+b.t.round || 0));
}
// 개인 복습 목록: 교재·회차별 틀린 문항(학생 답 → 정답, 배점, 유형)
export function reviewList(notes) {
  return notes.filter(x => x.ok).flatMap(x => x.sc.wrong.map(w => ({
    book: x.t.book || '', test: testName(x.t), testId: x.t.id, date: x.t.date, n: w.n,
    mine: w.mine == null ? '무응답' : ansText(w.mine, x.t.ox), ans: ansText(w.ans, x.t.ox), pt: w.pt, type: w.type || '', area: w.area ? AREA_NAME[w.area] || w.area : '',
  })));
}
// 영역·유형별 반복 오답: 유형 정보가 있는 문항만, 서로 다른 2회차 이상에서 틀린 것만. 근거 문항을 함께 돌려준다.
export function repeatedAreas(notes) {
  const by = {};
  for (const x of notes.filter(y => y.ok)) for (const w of x.sc.wrong) {
    if (!w.type) continue;
    const k = w.type, e = (by[k] = by[k] || { type: k, area: AREA_NAME[w.area] || w.area || '', tests: new Set(), items: [] });
    e.tests.add(x.t.id); e.items.push(`${testLabel(x.t)} ${w.n}번`);
  }
  return Object.values(by).filter(e => e.tests.size >= 2).map(e => ({ type: e.type, area: e.area, rounds: e.tests.size, count: e.items.length, evidence: e.items }))
    .sort((a, b) => b.rounds - a.rounds || b.count - a.count);
}
// 문항별 정답률·선지 분포(분모 = 확정 응시 인원)
export function itemDistribution(t, results) {
  const rs = results.filter(r => r.testId === t.id && isConfirmed(r) && !r.void);   // 표기 오류 0점은 분모에서 뺀다
  const N = rs.length, K = t.ox ? 2 : 5;
  return t.answers.map((a, i) => {
    const dist = Array(K).fill(0); let blank = 0;
    for (const r of rs) { const v = r.answers[i]; if (v == null) blank++; else if (v >= 1 && v <= K) dist[v - 1]++; }
    const ok = a == null ? null : rs.filter(r => r.answers[i] === a).length;
    return { n: i + 1, ans: a, N, ok, rate: a == null || !N ? null : ok / N, dist, blank, type: (t.types || [])[i] || '' };
  });
}

// ---------------------------------------------------------------- 문자 도우미용 내보내기(학생 코드 기준, 이름·연락처 없음)
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
export const SEND_STATES = ['준비', '보류', '접수', '성공', '실패', '결과 불명'];
export const DEFAULT_TEMPLATE = '[손민경 국어] {학생이름} 학생 {날짜} {시험} 결과는 {점수}/{만점}점입니다. 틀린 문항: {오답}. 복습 과제: {과제}. 궁금한 점은 편하게 문의 주세요.';
export function fillTemplate(tpl, v) {
  return String(tpl || DEFAULT_TEMPLATE).replace(/\{(날짜|시험|교재|점수|만점|오답|과제|반)\}/g, (_, k) => v[k] ?? '').replace(/\s+/g, ' ').trim();
}
// tests: 이번에 안내할 시험들(보통 한 회차) · log: 발송 대장(sendLog) · rolls/holds: 결시·보류 · task: 확정 과제(시험 id → 글)
export function buildSendPack({ tests, roster, results, rolls = {}, holds = [], log = [], task = {}, template, today, limit = 70 }) {
  const L = Object.fromEntries(log.map(x => [x.id, x]));
  const targets = [], held = [], skipped = [], upd = [];
  // 오늘 몫: 오늘 준비한 것 중 준비·접수·성공·결과 불명(보냈을 수도 있음). 실패는 자리를 돌려준다.
  const sentToday = log.filter(x => x.day === today && ['준비', '접수', '성공', '결과 불명'].includes(x.status)).length;
  for (const t of tests) {
    const roll = rollCall(t, roster, results, rolls[t.id] || {}, holds);
    for (const x of roll) {
      if (x.status === '수강 전' || x.status === '수업 없음') continue;
      const base = `SMK-${t.id}-${x.code}`.replace(/[^0-9A-Za-z가-힣_-]/g, '');
      const meta = { 학생코드: x.code, 반: GROUP_LABEL[t.group] || t.group, 시험일: t.date || '', 교재: t.book || '', 회차: testName(t) };
      if (x.status !== '확정') { held.push({ ...meta, 사유: x.status + (x.why ? ` — ${x.why}` : '') }); continue; }
      if (x.r.void) { held.push({ ...meta, 사유: '표기 오류 0점 — 답안지를 확인한 뒤 직접 안내' }); continue; }
      const sc = scoreOf(t, x.r.answers);
      const wrong = sc.wrong.map(w => w.n).join(', ') || '없음';
      const tk = String(task[t.id] || '').trim();
      const msg = fillTemplate(template, { 날짜: t.date || '', 시험: testLabel(t), 교재: t.book || '', 점수: sc.raw, 만점: sc.max, 오답: wrong, 과제: tk || '수업 시간에 안내', 반: meta.반 });
      const h = fnv(JSON.stringify([sc.raw, sc.max, wrong, tk, msg]));
      const prev = L[base];
      let ver = prev ? prev.ver || 1 : 1, note = '';
      if (prev && prev.h !== h) {
        if (['성공', '접수'].includes(prev.status)) { held.push({ ...meta, 사유: `이미 ${prev.status}된 v${prev.ver}와 내용이 다름(정정) — 정정 안내를 보낼지 선생님 확인`, 발송ID: `${base}-v${prev.ver}` }); continue; }
        if (prev.status === '결과 불명') { held.push({ ...meta, 사유: `v${prev.ver} 결과 불명 — 알리고 전송결과를 먼저 확인`, 발송ID: `${base}-v${prev.ver}` }); continue; }
        ver = (prev.ver || 1) + 1; note = `내용 바뀜(정정) — v${prev.ver} 대체`;
      } else if (prev) {
        if (prev.status === '성공' || prev.status === '접수') { skipped.push({ ...meta, 발송ID: `${base}-v${ver}`, 사유: `이미 ${prev.status} — 다시 보내지 않음` }); continue; }
        if (prev.status === '결과 불명') { held.push({ ...meta, 사유: `결과 불명 — 알리고 전송결과를 먼저 확인`, 발송ID: `${base}-v${ver}` }); continue; }
        if (prev.status === '실패') note = '이전 실패 — 재시도';
        if (prev.status === '준비') note = '이전에 준비한 것과 같음(같은 발송ID)';
      }
      targets.push({ 발송ID: `${base}-v${ver}`, ...meta, 점수: sc.raw, 만점: sc.max, 오답: wrong, 확정과제: tk, 개별문안: msg, 비고: note, _base: base, _ver: ver, _h: h, _tid: t.id, _prevStatus: prev?.status || '' });
    }
  }
  // 하루 한도: 오늘 이미 내보낸 건(같은 발송ID 재출력은 제외)을 빼고 남은 만큼만
  let room = Math.max(0, limit - sentToday);
  const out = [];
  for (const r of targets) {
    const again = r._prevStatus === '준비' && L[r._base]?.day === today;
    if (again || room > 0) { out.push(r); if (!again) room--; }
    else held.push({ ...Object.fromEntries(Object.entries(r).filter(([k]) => ['학생코드', '반', '시험일', '교재', '회차'].includes(k))), 사유: `하루 ${limit}건 한도 초과 — 다음 날 내보내기`, 발송ID: r.발송ID });
  }
  for (const r of out) upd.push({ id: r._base, ver: r._ver, h: r._h, status: '준비', at: new Date().toISOString(), day: L[r._base]?.day && L[r._base].h === r._h ? L[r._base].day : today, testId: r._tid, code: r.학생코드, hist: [...(L[r._base]?.hist || []), ...(L[r._base] && L[r._base].h !== r._h ? [{ ver: L[r._base].ver, status: L[r._base].status, at: L[r._base].at }] : [])] });
  const strip = r => Object.fromEntries(Object.entries(r).filter(([k]) => !k.startsWith('_')));
  const ledger = [...out.map(r => ({ 발송ID: r.발송ID, 학생코드: r.학생코드, 회차: r.회차, 상태: '준비', 상태시각: '', 결과근거: '', 비고: r.비고 })),
    ...held.map(r => ({ 발송ID: r.발송ID || '', 학생코드: r.학생코드, 회차: r.회차, 상태: '보류', 상태시각: '', 결과근거: '', 비고: r.사유 }))];
  return { targets: out.map(strip), held, skipped, ledger, upd };
}
// 학부모 문자 도우미가 돌려준 발송 결과 대장(CSV)을 읽어 상태를 갱신 — 발송ID가 대장에 있는 것만, 버전이 맞는 것만
export function applyLedger(log, rows) {
  const L = Object.fromEntries(log.map(x => [x.id, x])), changes = [], errs = [];
  for (const r of rows) {
    const id = String(r.발송ID || '').trim(), st = String(r.상태 || '').trim();
    if (!id) continue;
    const m = id.match(/^(.*)-v(\d+)$/);
    if (!m || !L[m[1]]) { errs.push(`${id}: 대장에 없는 발송ID`); continue; }
    if (!SEND_STATES.includes(st)) { errs.push(`${id}: 상태 '${st}'는 ${SEND_STATES.join('·')} 중 하나여야 함`); continue; }
    const cur = L[m[1]];
    if (+m[2] !== cur.ver) { errs.push(`${id}: 지금 버전은 v${cur.ver} — 옛 버전 결과는 반영하지 않음`); continue; }
    if (cur.status === st) continue;
    changes.push({ ...cur, status: st, at: r.상태시각 || new Date().toISOString(), proof: r.결과근거 || '', hist: [...(cur.hist || []), { ver: cur.ver, status: cur.status, at: cur.at }] });
  }
  return { changes, errs };
}

// ---------------------------------------------------------------- CSV (엑셀에서 바로 열리게 BOM + CRLF)
export function toCSV(rows, cols) {
  cols = cols || [...new Set(rows.flatMap(r => Object.keys(r)))];
  const q = v => { const s = String(v ?? ''); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return '\ufeff' + [cols.map(q).join(','), ...rows.map(r => cols.map(c => q(r[c])).join(','))].join('\r\n') + '\r\n';
}
export function parseCSV(text) {
  const s = String(text || '').replace(/^\ufeff/, ''), rows = [];
  let row = [], f = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"' && s[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(f); f = ''; if (row.some(x => x !== '')) rows.push(row); row = []; }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); if (row.some(x => x !== '')) rows.push(row); }
  const [head, ...body] = rows;
  return body.map(r => Object.fromEntries((head || []).map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

// ---------------------------------------------------------------- 백업·복구
export const BACKUP_KEYS = ['tests', 'roster', 'results', 'weekly', 'banks', 'settings', 'omrRoll', 'omrHold', 'sendLog'];
export function makeBackup(data) {
  const counts = Object.fromEntries(BACKUP_KEYS.map(k => [k, Array.isArray(data[k]) ? data[k].length : data[k] ? 1 : 0]));
  return { app: 'sonmk-report', kind: 'omr-backup', ver: 1, at: new Date().toISOString(), counts, data, sum: fnv(JSON.stringify(data)) };
}
export function checkBackup(b) {
  const e = [];
  if (!b || b.app !== 'sonmk-report' || b.kind !== 'omr-backup') e.push('손민경 국어 학습 리포트의 백업 파일이 아닙니다.');
  else {
    for (const k of ['tests', 'roster', 'results']) if (!Array.isArray(b.data?.[k])) e.push(`백업에 ${k}가 없습니다.`);
    if (!e.length && fnv(JSON.stringify(b.data)) !== b.sum) e.push('백업 파일이 중간에 바뀌었거나 깨졌습니다(확인값 불일치).');
  }
  return e;
}
// 확정 점수·오답 지문: 복구 전후 비교용
export function scoreFingerprint(tests, results) {
  const byId = Object.fromEntries(tests.map(t => [t.id, t]));
  return results.filter(r => byId[r.testId] && isConfirmed(r)).map(r => { const s = scoreOf(byId[r.testId], r.answers); return `${r.testId}|${r.code}|${s.raw}/${s.max}|${s.wrong.map(w => w.n).join('.')}`; }).sort();
}
