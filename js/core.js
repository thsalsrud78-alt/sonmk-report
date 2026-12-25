// 채점·분석 — 관리 페이지와 학생 페이지가 같이 쓴다.

export const CLASSES = ['상산고반', '연합 목반', '연합 토반', '모닝크루', '예비고1 매운맛반'];
export const GROUP_OF = { '상산고반': '상산', '연합 목반': '연합', '연합 토반': '연합', '모닝크루': '모닝', '예비고1 매운맛반': '매운' };
// 반별 주차 수와 주당 회차(모두 고정). 상산고반·독서+문학반·모닝크루 주 5회, 매운맛반 주 6회(모의고사 1 + 주간지 5).
// 예비고1 강남 매운맛 모의고사반: 주마다 1회 = 수업 시간 실전 모의고사, 2~6회 = 주간지 데일리 과제 Day 1~5
export const WEEKS = { 모닝: 4, 상산: 8, 연합: 8, 매운: 8 };
export const PER_WEEK = { 모닝: 5, 상산: 5, 연합: 5, 매운: 6 };
// 반마다 주당 회차는 고정(상산고반도 5회로 통일). 예전에 저장한 '상산고반 주당 회차' 설정은 쓰지 않는다.
export const perWeekOf = g => PER_WEEK[g];
export const ROUNDS = { 모닝: 20, 상산: 40, 연합: 40, 매운: 48 };   // 참고용 전체 회차 (주차 × 주당 회차)
export const GROUP_LABEL = { 모닝: '모닝크루', 상산: '상산고 문학반', 연합: '독서+문학반', 매운: '예비고1 매운맛 모의고사반' };
// 매운맛반 회차 이름: 1회 = 실전 모의고사, 2~6회 = 주간지 Day 1~5
export const isMock = t => t.group === '매운' && +t.round === 1;
export const roundLabel = (g, r) => (g === '매운' ? (+r === 1 ? '모의' : `D${r - 1}`) : String(r));
export const roundName = (g, w, r) => (g === '매운' ? (+r === 1 ? `${w}주차 실전 모의고사` : `${w}주차 주간지 Day ${r - 1}`) : `${w}주차 ${r}회`);
export const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const findTest = (tests, group, week, round) => tests.find(t => t.group === group && +t.week === +week && +t.round === +round);
export const testName = t => (t.week ? roundName(t.group, t.week, t.round) : t.title);
const byWR = (a, b) => (+a.week || 0) - (+b.week || 0) || (+a.round || 0) - (+b.round || 0) || (a.date || '').localeCompare(b.date || '');
export const GROUPS = [
  { id: '상산', label: '정규 · 상산고반' },
  { id: '연합', label: '정규 · 연합반(목·토)' },
  { id: '모닝', label: '모닝크루' },
  { id: '매운', label: '예비고1 · 강남 매운맛 모의고사반' },
];

export const TYPES = [
  ['화작', '말하기 방식·전략'], ['화작', '청중 반응·듣기'], ['화작', '토론·협상·대화 참여'],
  ['화작', '글쓰기 계획·내용 생성'], ['화작', '자료 활용'], ['화작', '고쳐쓰기·조건 표현'],
  ['화작', '화법·작문'],   // 세부 갈래를 모를 때
  ['문학', '작품 내용 이해'], ['문학', '표현·서술상 특징'], ['문학', '시어·소재의 기능'], ['문학', '인물·화자의 태도·심리'],
  ['문학', '〈보기〉 적용(문학)'], ['문학', '작품 비교'], ['문학', '구절·어휘 의미'],
  ['독서', '세부 정보 확인'], ['독서', '핵심 개념·전개 방식'], ['독서', '추론(이유·전제)'], ['독서', '사례 적용(〈보기〉)'],
  ['독서', '관점·대상 비교'], ['독서', '문맥적 의미(어휘)'],
  ['문법', '음운'], ['문법', '단어(형태소·품사)'], ['문법', '문장(성분·구조·문법 요소)'], ['문법', '담화'], ['문법', '중세 국어·국어의 변천'], ['문법', '어문 규범(맞춤법·표준 발음)'],
  ['문법', '문법'],   // 세부 갈래를 모를 때
];
export const AREA_OF = Object.fromEntries(TYPES.map(([a, t]) => [t, a]));

// 학생·학부모가 보는 처방 문구 (약점 유형별)
export const TIPS = {
  '작품 내용 이해': '선지를 읽기 전에 장면마다 누가·어디서·무엇을 했는지 한 줄로 요약해 둡니다.',
  '표현·서술상 특징': '선지의 표현 용어(대구, 설의, 시점 등)가 지문 어느 구절에 해당하는지 직접 표시하고 확인합니다.',
  '시어·소재의 기능': '시어·소재가 나오기 전과 후에 무엇이 달라지는지 적어 보고 역할을 정합니다.',
  '인물·화자의 태도·심리': '태도를 드러내는 서술어와 어미에 밑줄을 긋고, 그 근거로만 판단합니다.',
  '〈보기〉 적용(문학)': '〈보기〉의 핵심 기준을 먼저 한 줄로 뽑고, 선지가 작품과 〈보기〉를 각각 바르게 연결했는지 나눠서 봅니다.',
  '작품 비교': '두 작품의 공통점과 차이점을 표로 먼저 정리한 뒤 선지를 봅니다.',
  '구절·어휘 의미': '구절의 앞뒤 문장을 함께 읽고, 문맥 속 뜻으로 바꿔 써 봅니다.',
  '세부 정보 확인': '선지마다 지문의 근거 문장 위치를 찾아 번호를 적고, 한 단어씩 대조합니다.',
  '핵심 개념·전개 방식': '문단마다 중심 문장 하나와 문단 사이의 관계(원인·대조·예시)를 표시합니다.',
  '추론(이유·전제)': '정답 근거가 지문의 어느 문장에서 이어지는지 화살표로 연결해 봅니다.',
  '사례 적용(〈보기〉)': '지문의 원리를 조건→결과 꼴로 정리한 뒤, 〈보기〉 사례의 조건에 하나씩 대입합니다.',
  '관점·대상 비교': '두 대상(관점)을 기준 항목별로 표에 나눠 적고 선지를 대조합니다.',
  '문맥적 의미(어휘)': '밑줄 친 말을 선지의 말로 바꿔 넣어 문장이 자연스러운지 확인합니다.',
  '음운': '음운 변동 과정을 단계별로 적고(교체·탈락·첨가·축약), 음운 개수 변화를 직접 세어 봅니다.',
  '단어(형태소·품사)': '단어를 형태소로 나눠 적고, 품사와 단어 형성 방법을 표로 정리한 뒤 선지와 대조합니다.',
  '문장(성분·구조·문법 요소)': '서술어부터 찾아 필요한 성분을 세고, 안은문장·이어진문장과 높임·시제·피동을 표시합니다.',
  '담화': '발화의 앞뒤 맥락과 말하는 사람의 의도를 한 줄로 적고, 지시·대용·접속 표현을 표시합니다.',
  '중세 국어·국어의 변천': '중세 국어 표기를 현대어로 옮겨 적고, 달라진 점(표기·음운·문법)을 하나씩 짚습니다.',
  '어문 규범(맞춤법·표준 발음)': '해당 조항을 예시와 함께 다시 쓰고, 헷갈린 단어를 원형과 활용형으로 나눠 확인합니다.',
  '문법': '틀린 개념을 예시 단어와 함께 다시 정리하고, 같은 개념 문항을 3개 더 풉니다.',
  '말하기 방식·전략': '발표·강연의 각 문장 옆에 쓰인 전략(질문 던지기, 자료 제시, 경험 소개)을 적고 선지와 1:1로 맞춥니다.',
  '청중 반응·듣기': '청중의 말에서 이해한 내용·의문·평가를 나눠 표시하고, 발표 내용 어디에 근거하는지 확인합니다.',
  '토론·협상·대화 참여': '참여자마다 주장과 근거를 한 줄씩 정리하고, 상대 말에 어떻게 반응했는지(수용·반박·질문) 표시합니다.',
  '글쓰기 계획·내용 생성': '학생의 초고 계획을 항목별로 나눠, 실제 글의 어느 문단에 반영됐는지 하나씩 대조합니다.',
  '자료 활용': '자료(통계·인터뷰·기사)가 글의 어떤 주장을 뒷받침하는지 연결하고, 자료에 없는 내용을 지어낸 선지를 지웁니다.',
  '고쳐쓰기·조건 표현': '〈조건〉을 항목별로 쪼개 체크 표시를 하고, 모든 조건을 만족하는 선지만 남깁니다.',
  '화법·작문': '틀린 문항의 지문을 다시 읽고, 선지 판단의 근거 문장을 찾아 밑줄 긋는 연습을 합니다.',
};

// 정답 입력: "35214", "3 5 2 1 4", "3,5,2", "OXOOX" 모두 받는다 (O=1, X=2)
export function parseAnswers(s) {
  const t = String(s || '').toUpperCase().replace(/[①②③④⑤]/g, c => '①②③④⑤'.indexOf(c) + 1);
  const out = [];
  for (const ch of t) {
    if (/[1-5]/.test(ch)) out.push(+ch);
    else if (ch === 'O' || ch === 'ㅇ') out.push(1);
    else if (ch === 'X' || ch === 'ㅌ') out.push(2);
    else if (ch === '-' || ch === '?') out.push(null);
  }
  return out;
}
export const ansText = (a, ox) => (a == null ? '-' : ox ? (a === 1 ? 'O' : a === 2 ? 'X' : String(a)) : '①②③④⑤'[a - 1] || String(a));

// 유형 입력: 한 줄에 하나(순서대로) 또는 "7 추론(이유·전제)"
export function parseTypes(s, n) {
  const lines = String(s || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const out = Array(n).fill('');
  let i = 0;
  for (const l of lines) {
    const m = l.match(/^(\d+)\s*[.):\t,]?\s*(.+)$/);
    if (m && +m[1] >= 1 && +m[1] <= n) out[+m[1] - 1] = m[2].trim();
    else if (i < n) out[i] = l;
    i++;
  }
  return out;
}

export function grade(test, answers) {
  const wrong = [];
  let right = 0, total = 0;
  test.answers.forEach((a, i) => {
    if (a == null) return;
    total++;
    const mine = answers[i] ?? null;
    if (mine === a) right++;
    else wrong.push({ n: i + 1, mine, ans: a, type: (test.types || [])[i] || '' });
  });
  return { right, total, wrong };
}

export function weekdayKo(date) {
  const d = new Date(date + 'T00:00:00');
  return '일월화수목금토'[d.getDay()];
}
// 수강 시작일(명단의 '1/18부터')보다 앞선 날인가 — 그 전 시험·과제는 결석·미제출로 세지 않는다
export const beforeStart = (student, date) => !!(student.start && date && date < student.start);
// '1/18부터' · '2027-01-18부터' → 2027-01-18. 연도를 안 쓰면 오늘과 가장 가까운 해. 없는 날짜면 ''
export function parseStart(f, now = new Date()) {
  const m = String(f || '').replace(/\s/g, '').match(/^(?:(\d{4})[-./년])?(\d{1,2})[-./월](\d{1,2})일?(?:부터|시작)(?:수강)?$/);
  if (!m) return null;
  const iso = y => { const d = new Date(y, m[2] - 1, +m[3]); return d.getMonth() === m[2] - 1 && d.getDate() === +m[3] ? localDate(d) : ''; };
  if (m[1]) return iso(+m[1]);
  const y = now.getFullYear();
  return [y - 1, y, y + 1].map(iso).filter(Boolean).sort((a, b) => Math.abs(new Date(a) - now) - Math.abs(new Date(b) - now))[0] || '';
}
// '1/4~1/8 제외' · '1/28~29 제외' · '1/28 제외' → {from, to}: 모닝크루에서 미리 빠지기로 한 기간(결석·완주에 세지 않는다). 없는 날짜면 ''
export function parseOff(f, now = new Date()) {
  const m = String(f || '').replace(/\s/g, '').match(/^((?:\d{4}[-./])?\d{1,2}[-./]\d{1,2})(?:~((?:\d{4}[-./])?(?:\d{1,2}[-./])?\d{1,2}))?제외$/);
  if (!m) return null;
  const from = parseStart(m[1] + '부터', now);
  if (!from) return '';
  if (!m[2]) return { from, to: from };
  const to = parseStart((/[-./]/.test(m[2]) ? m[2] : `${from.slice(0, 7)}-${m[2]}`) + '부터', new Date(from + 'T00:00:00'));
  return to && to >= from ? { from, to } : '';
}
export const inOff = (student, date) => (student.offs || []).some(o => date >= o.from && date <= o.to);
// 모닝크루 수강 일정 한 줄: '월수금 · 1/11부터 · 1/4~1/8 제외' (월~금 전부면 '')
const mdOf = d => `${+d.slice(5, 7)}/${+d.slice(8, 10)}`;
export const schedText = s => [s.morningDays || '', s.start ? mdOf(s.start) + '부터' : '', ...(s.offs || []).map(o => (o.from === o.to ? mdOf(o.from) : `${mdOf(o.from)}~${mdOf(o.to)}`) + ' 제외')].filter(Boolean).join(' · ');
export function attendsOn(student, date) {
  if (beforeStart(student, date) || inOff(student, date)) return false;
  const d = String(student.morningDays || '');
  if (!d || /월\s*~\s*금/.test(d)) return true;   // 비어 있으면 월~금
  return d.includes(weekdayKo(date));
}

// 난도: 직접 적은 값(상·중·하)이 우선, 없으면 그 시험을 본 학생들의 정답률로 정한다
export function parseDiffs(s, n) {
  const t = String(s || '').replace(/[^상중하]/g, '');
  return Array.from({ length: n }, (_, i) => t[i] || '');
}
// 반 평균·최고점(맞은 문항 수). 결석과 '표기 오류 0점'은 뺀다. 응시가 5명보다 적으면 다른 학생 점수가 드러나므로 내지 않는다.
export function classStats(test, results) {
  const v = results.filter(r => r.testId === test.id && !r.void).map(r => grade(test, r.answers).right);
  if (v.length < 5) return null;
  return { n: v.length, avg: Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10, top: Math.max(...v) };
}
export function itemStats(tests, results) {
  const st = {};
  for (const t of tests) {
    const rs = results.filter(r => r.testId === t.id && !r.void);   // 표기 오류 0점은 문항 정답률에서 뺀다
    st[t.id] = t.answers.map((a, i) => {
      const n = rs.length, ok = rs.filter(r => r.answers[i] === a).length;
      const rate = n ? ok / n : null;
      const auto = rate == null || n < 5 ? '' : rate >= 0.8 ? '하' : rate >= 0.5 ? '중' : '상';
      return { n, rate, diff: (t.diffs || [])[i] || auto };
    });
    if (t.group === '모닝') st[t.id].cls = classStats(t, results);
  }
  return st;
}

const pct = (w, n) => (n ? Math.round(((n - w) / n) * 100) : null);

function typeTable(entries) {           // entries: [{t, g}]
  const types = {};
  for (const { t, g, r } of entries) {
    if (r?.void) continue;   // 답안지 전체가 안 읽힌 0점은 강점·약점에 넣지 않는다
    t.answers.forEach((a, i) => {
      const ty = (t.types || [])[i];
      if (a == null || !ty) return;
      (types[ty] = types[ty] || { type: ty, area: AREA_OF[ty] || '', tried: 0, wrong: 0 }).tried++;
    });
    for (const w of g.wrong) if (w.type && types[w.type]) types[w.type].wrong++;
  }
  return Object.values(types).sort((a, b) => TYPES.findIndex(x => x[1] === a.type) - TYPES.findIndex(x => x[1] === b.type));
}
const weakOf = (tl, k = 2) => tl.filter(x => x.tried >= 3 && x.wrong / x.tried >= 0.4)
  .sort((a, b) => b.wrong / b.tried - a.wrong / a.tried || b.wrong - a.wrong).slice(0, k).map(x => x.type);
const strongOf = (tl, k = 2) => tl.filter(x => x.tried >= 5 && x.wrong / x.tried <= 0.15)
  .sort((a, b) => a.wrong / a.tried - b.wrong / b.tried || b.tried - a.tried).slice(0, k).map(x => x.type);

const testRow = ({ t, g, r }, st) => ({
  ...(r?.void ? { void: true } : {}), ...(st?.[t.id]?.cls ? { cls: st[t.id].cls } : {}),
  title: testName(t), date: t.date, right: g.right, total: g.total, ox: !!t.ox,
  wrong: r?.void ? [] : g.wrong.map(w => ({ ...w, diff: st?.[t.id]?.[w.n - 1]?.diff || '' })),
});

// 출결·제출 한눈에: 회차마다 제출(제때/늦음)·미제출·해당 없음(모닝 요일 아님)·예정
// 아직 안 낸 회차가 '미제출'인가: 마감을 넣은 과제는 마감이 지난 뒤부터, 마감이 없거나 모닝크루(그날 시험)는 날짜가 지난 뒤부터
export function isMissed(date, due, now = new Date()) {
  const d = due ? new Date(due) : null;
  return d && !isNaN(d) ? now > d : (date || '') < localDate(now);
}
export function attendanceGrid(student, group, tests, results) {
  const mine = Object.fromEntries(results.filter(r => r.code === student.code).map(r => [r.testId, r]));
  const ts = tests.filter(t => t.group === group).sort(byWR);
  return ts.map(t => {
    const r = mine[t.id], due = group === '모닝' ? '' : t.due || '';
    const pre = !r && beforeStart(student, t.date);
    let state = r ? (r.late ? 'late' : 'done') : pre || (group === '모닝' && !attendsOn(student, t.date)) ? 'off' : isMissed(t.date, due) ? 'miss' : 'todo';
    return { ...(due ? { due } : {}), id: t.id, week: t.week || null, round: t.round || null, title: testName(t), date: t.date, state, ...(pre ? { pre: true } : {}) };
  });
}

// 주차 하나: 1회~주당 회차 칸마다 상태. 아직 등록 안 한 회차는 'none'.
//  due = 낸 것 + 안 낸 것(마감 지남·지금까지 등록된 회차), done = 낸 것
export function weekSummary(grid, week, per) {
  const cells = Array.from({ length: per }, (_, i) => grid.find(c => +c.week === +week && +c.round === i + 1) || { week, round: i + 1, state: 'none' });
  const done = cells.filter(c => c.state === 'done' || c.state === 'late').map(c => c.round);
  const due = cells.filter(c => ['done', 'late', 'miss'].includes(c.state)).length;
  const registered = cells.filter(c => c.state !== 'none' && c.state !== 'off').length;
  return { week, cells, done, due, registered, late: cells.filter(c => c.state === 'late').length };
}
// 모닝크루 주차 완주: 그 학생이 듣는 요일에 모두 나오면 완주. 듣는 날이 없는 주는 'off'로 빼고 완주율에 넣지 않는다.
//  done 완주 · fail 빠진 날 있음 · open 진행 중 · off 수업 없음. 완주율 = 완주한 주 ÷ 끝난 주
export function crewWeeks(student, tests, results, { now = new Date(), pend } = {}) {
  const got = new Set(results.filter(r => r.code === student.code).map(r => r.testId)), today = localDate(now);
  const ts = tests.filter(t => t.group === '모닝' && t.date && +t.week), weeks = [];
  for (const w of [...new Set(ts.map(t => +t.week))].sort((a, b) => a - b)) {
    const wt = ts.filter(t => +t.week === w), d0 = new Date(wt.map(t => t.date).sort()[0] + 'T00:00:00');
    d0.setDate(d0.getDate() - (d0.getDay() + 6) % 7);
    const need = Array.from({ length: 5 }, (_, i) => localDate(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i))).filter(d => attendsOn(student, d));
    const mine = wt.filter(t => attendsOn(student, t.date)), ok = t => got.has(t.id) || !!pend?.has(t.id), n = mine.filter(ok).length;
    // 아직 등록 안 된 날이 남았으면 진행 중. 그 주 수업이 다 지났으면 등록된 회차만으로 정한다(휴강).
    const over = !!need.length && today > need[need.length - 1];
    const state = !need.length ? 'off' : mine.some(t => !ok(t) && isMissed(t.date, '', now)) ? 'fail' : n >= need.length || (over && n && n === mine.length) ? 'done' : 'open';
    weeks.push({ week: w, state, got: n, need: over && mine.length ? mine.length : need.length });
  }
  const done = weeks.filter(x => x.state === 'done').length, ended = done + weeks.filter(x => x.state === 'fail').length;
  return { weeks, done, ended, rate: ended ? Math.round(done / ended * 100) : null };
}
export function weeksOf(grid, group, settings) {
  const per = perWeekOf(group, settings), out = [];
  for (let w = 1; w <= WEEKS[group]; w++) out.push(weekSummary(grid, w, per));
  return out;
}

export const LEVELS = {
  '기본': '하·중 난도 문항으로 실수 없이 푸는 연습',
  '표준': '중 난도 문항 보완, 근거 찾기 정확도 높이기',
  '심화': '상 난도 문항 집중, 고난도 선지 판단',
};

// 학생 한 명의 리포트. results: 이 학생의 결과, st: itemStats(전체 시험, 전체 결과)
export function buildReport(student, tests, results, st = {}, weekly = [], settings = {}) {
  const byId = Object.fromEntries(tests.map(t => [t.id, t]));
  const rep = { name: student.name, classes: student.classes, updated: localDate(), ...(student.start ? { start: student.start } : {}) };
  const mine = results.filter(r => byId[r.testId]).map(r => ({ r, t: byId[r.testId], g: grade(byId[r.testId], r.answers) }))
    .sort((a, b) => (a.t.date || '').localeCompare(b.t.date || '') || a.t.title.localeCompare(b.t.title));
  const groups = new Set(student.classes.map(c => GROUP_OF[c]));

  // 주간 안내(학부모 문자 대신 사이트에 쌓는다): 그 반 공통 내용 + 이 학생의 과제 수행·코멘트
  rep.weekly = weekly.filter(w => student.classes.includes(w.cls))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 16)
    .map(w => ({ cls: w.cls, week: w.week, date: w.date, lesson: w.lesson || '', homework: w.homework || '', mine: (w.items || {})[student.code] || null }));

  // 모닝크루: 매일 시험 · 출석 · 강점/약점 누적 (클리닉 없음)
  if (groups.has('모닝')) {
    const ent = mine.filter(x => x.t.group === '모닝');
    const tl = typeTable(ent);
    rep.morning = {
      grid: attendanceGrid(student, '모닝', tests, results), per: perWeekOf('모닝', settings), weeksN: WEEKS.모닝,
      attendance: { held: tests.filter(t => t.group === '모닝' && (attendsOn(student, t.date) || ent.some(e => e.t.id === t.id))).length, took: ent.length },
      finish: crewWeeks(student, tests, results), sched: schedText(student),
      tests: ent.map(e => testRow(e, st)),
      types: tl, strong: strongOf(tl), weak: weakOf(tl),
      // 2주(또는 주차별·전체) 성적 분석표: 선생님이 '리포트에 올리기'를 누른 기간만
      periods: (settings.morningPeriods || []).map(p => morningPeriod(student, tests, ent, p)),
    };
  }
  // 상산고 문학반: 문학 유형별 분석 → 약점 유형 클리닉
  if (groups.has('상산')) {
    const ent = mine.filter(x => x.t.group === '상산');
    const tl = typeTable(ent);
    rep.sangsan = {
      grid: attendanceGrid(student, '상산', tests, results), per: perWeekOf('상산', settings), weeksN: WEEKS.상산,
      tests: ent.map(e => testRow(e, st)),
      types: tl,
      clinic: weakOf(tl).map(w => ({ type: w, tip: TIPS[w] || '' })),
    };
  }
  // 독서+문학반: 실전 모의고사 난도별 분석 → 클리닉 단계
  if (groups.has('연합')) {
    const ent = mine.filter(x => x.t.group === '연합');
    const byDiff = { 하: { tried: 0, wrong: 0 }, 중: { tried: 0, wrong: 0 }, 상: { tried: 0, wrong: 0 } };
    const byArea = {};
    for (const { t, g, r } of ent) {
      if (r.void) continue;
      const wrongSet = new Set(g.wrong.map(w => w.n));
      t.answers.forEach((a, i) => {
        if (a == null) return;
        const d = st?.[t.id]?.[i]?.diff, area = AREA_OF[(t.types || [])[i]] || (t.areas || [])[i] || '';
        const bad = wrongSet.has(i + 1) ? 1 : 0;
        if (d) { byDiff[d].tried++; byDiff[d].wrong += bad; }
        if (area) { (byArea[area] = byArea[area] || { tried: 0, wrong: 0 }).tried++; byArea[area].wrong += bad; }
      });
    }
    const acc = k => (byDiff[k].tried >= 3 ? 1 - byDiff[k].wrong / byDiff[k].tried : null);
    let level = null;
    if (byDiff.하.tried + byDiff.중.tried + byDiff.상.tried >= 6) {
      level = acc('하') != null && acc('하') < 0.8 ? '기본' : acc('중') != null && acc('중') < 0.7 ? '표준' : '심화';
    }
    const ar = Object.entries(byArea).filter(([, v]) => v.tried >= 5).map(([k, v]) => [k, 1 - v.wrong / v.tried]).sort((a, b) => a[1] - b[1]);
    const focus = ar.length >= 2 && ar[1][1] - ar[0][1] >= 0.1 ? ar[0][0] : ar.length ? '독서·문학' : '';
    const utl = typeTable(ent), uweak = weakOf(utl, 3);   // 유형별 누적 정답률, 먼저 보완할 유형(3문항 이상·정답률 60% 이하)
    rep.union = {
      grid: attendanceGrid(student, '연합', tests, results), per: perWeekOf('연합', settings), weeksN: WEEKS.연합,
      tests: ent.map(e => testRow(e, st)),
      byDiff: Object.entries(byDiff).map(([d, v]) => ({ diff: d, ...v })),
      byArea: Object.entries(byArea).map(([area, v]) => ({ area, ...v })),
      types: utl, weak: uweak.map(w => ({ type: w, tip: TIPS[w] || '' })),
      clinic: level ? { level, desc: LEVELS[level], focus } : null,
    };
  }
  // 예비고1 강남 매운맛 모의고사반: 실전 모의고사(회마다 육각형·해석·예상 등급) + 주간지 데일리 과제 제출 + 부족한 영역 + 클리닉
  if (groups.has('매운')) rep.spicy = spicyReport(student, tests, results, mine.filter(x => x.t.group === '매운'), st, settings);
  return rep;
}

// ------------------------------------------------ 예비고1 매운맛 모의고사반
export const MOCK_AREAS = ['화작', '문법', '독서', '문학'];
// 배점: 3점 문항 번호만 적으면(예: 5, 10, 15) 나머지는 2점. 문항 수만큼 점수를 늘어놓으면(2 2 3 …) 그대로 쓴다. 비우면 배점 없음.
export function parsePoints(s, n) {
  const nums = String(s || '').split(/[^0-9]+/).filter(Boolean).map(Number);
  if (!nums.length || !n) return [];
  if (nums.length === n && nums.every(v => v >= 1 && v <= 5)) return nums;
  const three = new Set(nums.filter(k => k >= 1 && k <= n));
  return Array.from({ length: n }, (_, i) => (three.has(i + 1) ? 3 : 2));
}
// 등급컷: 1등급부터 차례로 "그 등급의 최저 점수" (예: 92 85 76 64 → 5등급제)
export const parseCuts = s => String(s || '').split(/[^0-9.]+/).filter(Boolean).map(Number).filter(v => v > 0 && v <= 100);
export function gradeOf(raw, cuts) {
  if (raw == null || !cuts || !cuts.length) return null;
  const k = cuts.findIndex(c => raw >= c);
  return k < 0 ? cuts.length + 1 : k + 1;
}
// 원점수: 배점이 있으면 맞힌 문항 점수의 합, 없으면 null
function rawScore(t, g) {
  if (!t.points || !t.points.length) return null;
  const wrong = new Set(g.wrong.map(w => w.n));
  let raw = 0, max = 0;
  t.answers.forEach((a, i) => { if (a == null) return; const p = +t.points[i] || 0; max += p; if (!wrong.has(i + 1)) raw += p; });
  return { raw, max };
}
function topLow(A, min) {
  const has = A.axes.filter(x => x.tried >= min);
  const top = has.slice().sort((x, y) => y.rate - x.rate || y.tried - x.tried)[0], low = has.slice().sort((x, y) => x.rate - y.rate || y.tried - x.tried)[0];
  A.top = top && low && top.name !== low.name ? top.name : '';
  A.low = low && (!top || top.name !== low.name || low.rate < 60) && low.rate < 80 ? low.name : '';
}
const axisType = name => { for (const axes of Object.values(HEX_AREAS)) for (const [ax, ts] of axes) if (ax === name) return ts[0]; return ''; };
// 실전 모의고사 한 회: 육각형(화작·문법·독서·문학) + 예상 등급 + 해석
function mockOne(x, prev) {
  const areas = hexAreas([x]), pa = prev ? hexAreas([prev]) : null;
  for (const area of MOCK_AREAS) {
    const A = areas[area];
    topLow(A, 2);
    A.prev = pa && pa[area].tried ? pa[area].axes.map(v => v.rate) : null;
    A.prevRate = pa ? pa[area].rate : null;
  }
  const sc = rawScore(x.t, x.g), psc = prev ? rawScore(prev.t, prev.g) : null;
  const cuts = x.t.cuts || [];
  const grade = sc ? gradeOf(sc.raw, cuts) : null;
  const pct = x.g.total ? Math.round((x.g.right / x.g.total) * 100) : null;
  const ppct = prev && prev.g.total ? Math.round((prev.g.right / prev.g.total) * 100) : null;
  const used = MOCK_AREAS.filter(a => areas[a].tried);
  const ranked = used.filter(a => areas[a].tried >= 3).sort((a, b) => areas[b].rate - areas[a].rate);
  const best = ranked[0], worst = ranked.length > 1 ? ranked[ranked.length - 1] : null;
  const L = [];
  // 1. 점수·예상 등급
  const delta = sc && psc ? sc.raw - psc.raw : pct != null && ppct != null ? pct - ppct : null;
  L.push(`${sc ? `${sc.raw}점(${x.g.right}/${x.g.total}문항)` : `${x.g.right}/${x.g.total}문항(${pct}%)`}${grade ? `, 강남 8학군 학교 기준 예상 ${grade}등급` : ''}${delta != null ? ` — 지난 모의고사보다 ${delta >= 0 ? '+' : ''}${delta}${sc && psc ? '점' : '%p'}` : ''}.`);
  // 2. 다음 등급까지
  if (grade && grade > 1 && cuts[grade - 2] != null) {
    const need = Math.ceil(cuts[grade - 2] - sc.raw);
    L.push(`${grade - 1}등급 컷(${cuts[grade - 2]}점)까지 ${need}점 남았습니다. 2점 문항 기준 ${Math.ceil(need / 2)}문항을 더 맞히면 됩니다.`);
  } else if (grade === 1) L.push('1등급 컷을 넘었습니다. 실수 없이 이 점수를 지키는 것이 목표입니다.');
  // 3. 영역별 한 줄
  if (used.length) L.push(`영역별 정답률: ${used.map(a => `${AREA_NAME[a]} ${areas[a].rate}%`).join(' · ')}.`);
  // 4. 강점
  if (best && (!worst || areas[best].rate > areas[worst].rate)) L.push(`가장 안정적인 영역은 ${AREA_NAME[best]}(${areas[best].rate}%)${areas[best].top ? `이고, 그중 ${areas[best].top}이 강합니다` : '입니다'}.`);
  // 5. 보완 영역 + 틀린 문항 + 처방
  if (worst && areas[worst].rate < 85) {
    const A = areas[worst], lowAx = A.axes.find(v => v.name === A.low);
    const nums = A.axes.flatMap(v => v.nums).sort((a, b) => a - b);
    L.push(`보완할 영역은 ${AREA_NAME[worst]}(${A.rate}%)입니다.${lowAx ? ` 특히 ${lowAx.name}에서 ${lowAx.nums.join('·')}번을 틀렸습니다.` : nums.length ? ` 틀린 문항: ${nums.join('·')}번.` : ''}`);
    const tip = TIPS[axisType(A.low)] || (worst === '문법' ? TIPS['문법'] : worst === '화작' ? TIPS['화법·작문'] : '');
    if (tip) L.push(`처방: ${tip}`);
  } else if (used.length && x.g.wrong.length <= 3) L.push('네 영역 모두 고르게 잘 풀었습니다. 틀린 문항만 다시 확인합니다.');
  return {
    id: x.t.id, title: testName(x.t), week: +x.t.week || null, date: x.t.date || '', right: x.g.right, total: x.g.total, pct,
    raw: sc ? sc.raw : null, max: sc ? sc.max : null, grade, grades: cuts.length ? cuts.length + 1 : null, cuts,
    delta, areas, lines: L,
    wrong: x.g.wrong.map(w => ({ n: w.n, mine: w.mine, ans: w.ans, type: w.type, area: AREA_NAME[(HEX_OF[w.type] || [GENERIC[w.type] || AREA_OF[w.type] || ''])[0]] || '' })),
  };
}
function spicyReport(student, tests, results, ent, st, settings) {
  const mocks = ent.filter(x => isMock(x.t)).sort((a, b) => (+a.t.week || 0) - (+b.t.week || 0) || (a.t.date || '').localeCompare(b.t.date || ''));
  const daily = ent.filter(x => !isMock(x.t));
  const grid = attendanceGrid(student, '매운', tests, results);
  const per = perWeekOf('매운', settings), weeksN = WEEKS.매운;
  // 주간지 제출: 주마다 Day 1~5 중 낸 날
  const wk = [];
  for (let w = 1; w <= weeksN; w++) {
    const cells = grid.filter(c => +c.week === w && +c.round >= 2);
    if (!cells.length) continue;
    wk.push({ week: w, done: cells.filter(c => c.state === 'done' || c.state === 'late').length, due: cells.filter(c => ['done', 'late', 'miss'].includes(c.state)).length, set: cells.length });
  }
  const dTotal = wk.reduce((a, x) => a + x.due, 0), dDone = wk.reduce((a, x) => a + x.done, 0);
  // 부족한 영역: 모의고사 + 주간지 전체
  const all = hexAreas(ent);
  const areaList = MOCK_AREAS.map(a => ({ area: AREA_NAME[a], key: a, tried: all[a].tried, wrong: all[a].wrong, rate: all[a].rate })).filter(a => a.tried);
  const ranked = areaList.filter(a => a.tried >= 5).sort((a, b) => a.rate - b.rate);
  const weakAreas = ranked.filter((a, i) => a.rate < 70 || (i === 0 && ranked.length > 1 && ranked[ranked.length - 1].rate - a.rate >= 10)).slice(0, 2).map(a => a.area);
  const tl = typeTable(ent);
  const weakTypes = weakOf(tl, 3);
  // 누적 육각형(모든 실전 모의고사)
  const cum = mocks.length ? hexAreas(mocks) : null;
  if (cum) for (const a of MOCK_AREAS) topLow(cum[a], 3);
  // 클리닉: 최근 실전 모의고사 + 최근 2주 주간지에서 틀린 문항 → 같은 유형 유사 문항
  const lastWeek = Math.max(0, ...ent.map(x => +x.t.week || 0));
  const recent = ent.filter(x => isMock(x.t) ? x === mocks[mocks.length - 1] : +x.t.week >= lastWeek - 1);
  const items = recent.flatMap(x => x.g.wrong.map(w => ({ test: testName(x.t), mock: isMock(x.t), n: w.n, type: w.type })));
  const byType = {};
  for (const it of items) if (it.type) byType[it.type] = (byType[it.type] || 0) + 1;
  const focus = Object.entries(byType).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([type, n]) => ({ type, n, tip: TIPS[type] || '' }));
  return {
    grid, per, weeksN,
    mocks: mocks.map((x, i) => mockOne(x, mocks[i - 1])),
    mockRows: mocks.map(x => testRow(x, st)),
    dailyRows: daily.sort((a, b) => (+a.t.week || 0) - (+b.t.week || 0) || (+a.t.round || 0) - (+b.t.round || 0)).map(x => testRow(x, st)),
    homework: { weeks: wk, done: dDone, due: dTotal },
    areas: areaList, weakAreas, types: tl, weakTypes,
    cum: cum ? { areas: cum, n: mocks.length } : null,
    clinic: { mockWrong: items.filter(x => x.mock).length, dailyWrong: items.filter(x => !x.mock).length, focus, items: items.slice(0, 40) },
  };
}

// 관리 페이지 클리닉 표 한 줄
export function clinicRow(student, rep) {
  const last = a => (a && a.length ? a[a.length - 1] : null);
  const out = { code: student.code, name: student.name };
  if (rep.sangsan) {
    const lt = last(rep.sangsan.tests);
    out.sangsan = { weak: rep.sangsan.clinic.map(c => c.type), last: lt ? `${lt.title}: ${lt.wrong.map(w => `${w.n}(${w.type || '?'})`).join(' ') || '없음'}` : '' };
  }
  if (rep.union) {
    const lt = last(rep.union.tests);
    out.union = {
      level: rep.union.clinic?.level || '자료 부족', focus: rep.union.clinic?.focus || '',
      diff: rep.union.byDiff.map(d => `${d.diff} ${d.tried ? pct(d.wrong, d.tried) + '%' : '-'}`).join(' · '),
      last: lt ? `${lt.title}: ${lt.wrong.map(w => `${w.n}(${w.diff || '?'})`).join(' ') || '없음'}` : '',
    };
  }
  if (rep.spicy) {
    const sp = rep.spicy, lm = sp.mocks[sp.mocks.length - 1];
    out.spicy = {
      mock: lm ? `${lm.title}: ${lm.raw != null ? `${lm.raw}점` : `${lm.right}/${lm.total}`}${lm.grade ? ` (예상 ${lm.grade}등급)` : ''}` : '',
      hw: `${sp.homework.done}/${sp.homework.due}일`,
      weakArea: sp.weakAreas.join(', '), weak: sp.weakTypes.join(', '),
      clinic: `모의 ${sp.clinic.mockWrong} · 주간지 ${sp.clinic.dailyWrong}문항` + (sp.clinic.focus.length ? ` → ${sp.clinic.focus.map(f => `${f.type} ${f.n}`).join(', ')}` : ''),
    };
  }
  if (rep.morning) {
    out.morning = { strong: rep.morning.strong, weak: rep.morning.weak, att: `${rep.morning.attendance.took}/${rep.morning.attendance.held}` };
  }
  return out;
}

export async function sha256(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export const reportId = (token, pin) => sha256(`${token}:${pin}`);

export function newToken() {
  const a = new Uint8Array(9); crypto.getRandomValues(a);
  return [...a].map(x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
}

// 명단: "007, 김민지, 상산고반/모닝크루, 1234, 010-1234-5678, Kim Minji, 월수금"
// 4번째까지는 순서대로(번호, 이름, 반, 학부모 번호 뒤 4자리). 그 뒤는 내용으로 알아본다:
// 숫자 8자리(또는 010으로 시작하는 11자리) = 학생 휴대폰, 영어 = 영어 이름(비우면 자동), 요일 = 모닝크루 요일
export function parseRoster(text, old = []) {
  const prev = Object.fromEntries(old.map(s => [s.code, s]));
  const out = [], errs = [];
  String(text || '').split(/\r?\n/).forEach((line, i) => {
    const p = line.split(/[,\t]/).map(x => x.trim());
    if (!p[0]) return;
    const num = p[0].replace(/^S/i, '').replace(/\D/g, '');
    if (!num || num.length > 3) { errs.push(`${i + 1}째 줄: 번호 '${p[0]}'`); return; }
    const code = 'S' + num.padStart(3, '0');
    const classes = (p[2] || '').split(/[\/+·]/).map(x => x.trim()).filter(Boolean)
      .map(c => CLASSES.find(k => k === c || k.replace(/\s/g, '') === c.replace(/\s/g, '') || (c === '상산' && k === '상산고반') || (c === '목반' && k === '연합 목반') || (c === '토반' && k === '연합 토반') || (c === '모닝' && k === '모닝크루') || (/^(예비고1|매운맛?|매운맛반|매운맛 ?모의고사반|강남 ?매운맛)/.test(c.replace(/\s/g, '')) && k === '예비고1 매운맛반')) || '?' + c);
    if (classes.some(c => c.startsWith('?'))) errs.push(`${i + 1}째 줄: 반 이름 '${classes.find(c => c.startsWith('?')).slice(1)}'`);
    // 비워도 저장된다(갑자기 들어온 학생). 넣기 전에는 그 학생 리포트가 만들어지지 않는다. 이미 있던 번호는 비워도 남긴다.
    let pin = (p[3] || '').replace(/\D/g, '');
    if (!pin && prev[code]?.pin && prev[code].name === (p[1] || '')) pin = prev[code].pin;
    if (pin && pin.length !== 4) errs.push(`${i + 1}째 줄: 학부모 번호 뒤 4자리`);
    let phone = '', en = '', days = '', grade = null, start = ''; const offs = [];
    for (const f of p.slice(4)) {
      if (!f) continue;
      const d = f.replace(/\D/g, '');
      const gm = f.replace(/\s/g, '').match(/^([1-9])등급$/);
      const sd = parseStart(f), of = parseOff(f);
      if (of) offs.push(of);
      else if (of === '') errs.push(`${i + 1}째 줄: 빠지는 기간 '${f}'`);
      else if (sd) start = sd;
      else if (sd === '') errs.push(`${i + 1}째 줄: 수강 시작일 '${f}'`);
      else if (gm) grade = +gm[1];
      else if (/[A-Za-z]/.test(f)) en = f.replace(/[^A-Za-z\s-]/g, '').replace(/\s+/g, ' ').trim();
      else if (d.length === 8 || (d.length === 11 && d.startsWith('010'))) phone = d.slice(-8);
      else if (/^[월화수목금토일\s·\/]+$/.test(f)) days = f;
      else errs.push(`${i + 1}째 줄: '${f}'을(를) 알아보지 못했습니다`);
    }
    // 번호가 없어도 저장된다(아직 못 받은 학생). OMR에 칠한 번호가 들어오면 명단에 채워진다.
    // 이미 받은 번호는 줄에서 빠져도 지우지 않는다(같은 번호·같은 이름일 때).
    if (!phone && prev[code]?.phone && prev[code].name === (p[1] || '')) phone = prev[code].phone;
    if (out.some(s => s.code === code)) errs.push(`${i + 1}째 줄: 번호 ${code} 중복`);
    if (phone && out.some(s => s.phone === phone)) errs.push(`${i + 1}째 줄: 휴대폰 번호 중복(${out.find(s => s.phone === phone).name})`);
    const o = prev[code];
    out.push({ code, name: p[1] || '', classes: classes.filter(c => !c.startsWith('?')), pin, phone, en, morningDays: days, grade, ...(start ? { start } : {}), ...(offs.length ? { offs } : {}), token: o?.token || newToken(), docId: o?.docId || '' });
  });
  return { students: out, errs };
}
export const phoneText = p => (p ? `${p.slice(0, 4)}-${p.slice(4)}` : '');

// 한글 이름 → 영어(로마자). 성은 흔히 쓰는 표기, 이름은 국어의 로마자 표기법(붙여 씀).
const SURNAME = { 김: 'Kim', 이: 'Lee', 박: 'Park', 최: 'Choi', 정: 'Jung', 조: 'Cho', 강: 'Kang', 윤: 'Yoon', 장: 'Jang', 임: 'Lim', 한: 'Han', 오: 'Oh', 서: 'Seo', 신: 'Shin', 권: 'Kwon', 황: 'Hwang', 안: 'Ahn', 송: 'Song', 류: 'Ryu', 유: 'Yoo', 전: 'Jeon', 홍: 'Hong', 고: 'Ko', 문: 'Moon', 양: 'Yang', 손: 'Son', 배: 'Bae', 백: 'Baek', 허: 'Heo', 노: 'Noh', 남: 'Nam', 심: 'Shim', 하: 'Ha', 곽: 'Kwak', 성: 'Sung', 차: 'Cha', 주: 'Joo', 우: 'Woo', 구: 'Koo', 민: 'Min', 진: 'Jin', 나: 'Na', 지: 'Ji', 엄: 'Eom', 채: 'Chae', 원: 'Won', 천: 'Cheon', 방: 'Bang', 공: 'Kong', 현: 'Hyun', 함: 'Ham', 변: 'Byun', 염: 'Yeom', 여: 'Yeo', 추: 'Choo', 도: 'Do', 소: 'So', 석: 'Seok', 선: 'Sun', 설: 'Seol', 마: 'Ma', 길: 'Gil', 연: 'Yeon', 위: 'Wi', 표: 'Pyo', 명: 'Myung', 기: 'Ki', 반: 'Ban', 왕: 'Wang', 금: 'Geum', 옥: 'Ok', 육: 'Yook', 인: 'In', 맹: 'Maeng', 제: 'Je', 모: 'Mo', 탁: 'Tak', 국: 'Kook', 어: 'Eo', 은: 'Eun', 편: 'Pyeon', 용: 'Yong', 예: 'Ye', 경: 'Kyung', 봉: 'Bong', 사: 'Sa', 부: 'Boo', 가: 'Ka', 태: 'Tae', 목: 'Mok', 형: 'Hyung', 두: 'Doo', 감: 'Kam', 동: 'Dong', 호: 'Ho', 범: 'Beom', 승: 'Seung', 상: 'Sang', 피: 'Pi', 빈: 'Bin', 온: 'On', 좌: 'Jwa' };
const SURNAME2 = { 남궁: 'Namgung', 황보: 'Hwangbo', 제갈: 'Jegal', 선우: 'Sunwoo', 독고: 'Dokgo', 사공: 'Sagong', 서문: 'Seomun', 동방: 'Dongbang' };
const R_I = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const R_V = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const R_F = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
function romanSyl(ch, prevFinal) {
  const c = ch.charCodeAt(0) - 0xAC00;
  if (c < 0 || c > 11171) return /[A-Za-z]/.test(ch) ? ch : '';
  const i = Math.floor(c / 588), v = Math.floor((c % 588) / 28), f = c % 28;
  let ini = R_I[i];
  if (i === 5 && prevFinal === 8) ini = 'l';   // ㄹㄹ → ll
  return { s: ini + R_V[v] + R_F[f], f };
}
export function romanize(name) {
  const n = String(name || '').replace(/\s/g, '');
  if (!n) return '';
  if (/^[A-Za-z]/.test(n)) return name.trim();
  let sur = '', rest = n;
  if (n.length >= 3 && SURNAME2[n.slice(0, 2)]) { sur = SURNAME2[n.slice(0, 2)]; rest = n.slice(2); }
  else if (n.length >= 2) { sur = SURNAME[n[0]] || (romanSyl(n[0]).s || '').replace(/^./, c => c.toUpperCase()); rest = n.slice(1); }
  let given = '', pf = -1;
  for (const ch of rest) { const r = romanSyl(ch, pf); if (typeof r === 'string') { given += r; continue; } given += r.s; pf = r.f; }
  given = given.replace(/^./, c => c.toUpperCase());
  return sur ? `${sur} ${given}` : given;
}
export const englishName = s => (s.en || romanize(s.name));
// 링크용: "Kim Minji" → "kim-minji"
export const nameSlug = s => englishName(s).toLowerCase().replace(/[^a-z\s-]/g, '').trim().replace(/[\s-]+/g, '-');

// 주간 안내 붙여넣기: "S001 | 상 | 코멘트" 또는 "001 상 코멘트"
export function parseWeeklyLines(text) {
  const out = {};
  for (const line of String(text || '').split(/\r?\n/)) {
    const m = line.trim().match(/^S?(\d{1,3})\s*[|,\t]?\s*(상|중|하)?\s*[|,\t]?\s*(.*)$/i);
    if (!m) continue;
    out['S' + m[1].padStart(3, '0')] = { grade: m[2] || '', note: (m[3] || '').trim() };
  }
  return out;
}

// 모닝크루 매일 문자. r: 그날 결과(없으면 결석 안내), cls: classStats
export function dailyText(student, t, r, cls, link) {
  const d = `${+t.date.slice(5, 7)}월 ${+t.date.slice(8, 10)}일(${weekdayKo(t.date)})`, L = [`[손민경 국어] 모닝크루 ${d} 안내`, ''];
  if (!r) {
    L.push(`${student.name} 학생은 오늘 모닝크루에 결석하여 시험을 보지 못했습니다.`);
  } else {
    const g = grade(t, r.answers), blank = r.void ? 0 : t.answers.filter((a, i) => a != null && r.answers[i] == null).length;
    L.push(`${student.name} 학생의 오늘 시험 결과입니다.`, '', '- 출결: 출석', `- 점수: ${g.right}/${g.total}${r.void ? ' (표기 오류)' : ''}`);
    if (cls) L.push(`- 반 평균: ${cls.avg.toFixed(1)}/${g.total}`, `- 최고점: ${cls.top}/${g.total}`);
    if (r.void) L.push('', '답안지 표기가 인식되지 않아 0점으로 기록했습니다. 실력과는 관계없는 점수이니 크게 걱정하지 않으셔도 됩니다. 다음 시험에는 컴퓨터용 사인펜으로 진하게 칠하도록 말씀해 주시면 감사하겠습니다.');
    else if (blank) L.push('', `비어 있거나 표기가 인식되지 않은 ${blank}문항은 0점 처리했습니다.`);
  }
  L.push('', r && !r.void ? '틀린 문항과 유형 분석은 아래에서 보실 수 있습니다.' : '지금까지의 기록은 아래에서 보실 수 있습니다.', link, '확인 번호: 학부모님 휴대폰 번호 뒤 4자리', '', '국어 손민경 드림');
  return L.join('\n');
}
// 문자 길이(바이트): 한글 2, 영문·숫자 1. 장문(LMS)은 2,000바이트까지
export const smsBytes = s => [...s].reduce((a, c) => a + (c.charCodeAt(0) > 127 ? 2 : 1), 0);

// 여러 반을 같이 듣는 학생에게는 한 통으로: classes = 이번에 안내가 올라간 반들
export function smsTextMulti(student, classes, link) {
  return `[손민경 국어] 이번 주 안내 (${classes.join(' · ')})\n${student.name} 학생의 이번 주 수업 내용과 과제 수행, 시험 분석을 아래 링크에서 확인해 주세요.\n${link}\n확인 번호: 학부모님 휴대폰 번호 뒤 4자리\n국어 손민경 드림`;
}

// 학부모 문자(짧은 안내 + 링크)
export function smsText(student, w, link) {
  return `[손민경 국어] ${w.cls} ${w.week} 안내\n${student.name} 학생의 이번 주 수업 내용과 과제 수행, 시험 분석을 아래 링크에서 확인해 주세요.\n${link}\n확인 번호: 학부모님 휴대폰 번호 뒤 4자리\n국어 손민경 드림`;
}

// 과제 수행 상·중·하 자동 제안 — 주차 하나의 회차들을 몇 개 냈는지로 본다
//  상: 그 주 회차를 모두 제때 냄 · 빈칸 10% 이하 / 중: 절반 이상 냈지만 빠짐·늦음·빈칸 / 하: 절반 미만
//  정답률은 성실도와 따로 보고 코멘트에 숫자로만 적는다.
export function autoHomework(student, cls, week, tests, results, settings) {
  const g = GROUP_OF[cls];
  const grid = attendanceGrid(student, g, tests, results);
  const ws0 = weekSummary(grid, week, perWeekOf(g, settings));
  // 매운맛반: 과제 = 주간지 Day 1~5만 센다(실전 모의고사는 수업 시간에 본다)
  const spicy = g === '매운', mockCell = spicy ? ws0.cells.find(c => +c.round === 1) : null;
  const ws = spicy ? { ...ws0, cells: ws0.cells.filter(c => +c.round >= 2), done: ws0.done.filter(r => r >= 2), late: ws0.cells.filter(c => +c.round >= 2 && c.state === 'late').length } : ws0;
  const counted = ws.cells.filter(c => ['done', 'late', 'miss', 'todo'].includes(c.state));   // 그 주에 등록된 회차(요일 아닌 날 제외)
  if (!counted.length) return null;
  const mine = results.filter(r => r.code === student.code && ws.cells.some(c => c.id === r.testId));
  let blanks = 0, items = 0, right = 0, total = 0;
  for (const r of mine) {
    const t = tests.find(x => x.id === r.testId);
    items += t.answers.length; blanks += t.answers.filter((_, i) => r.answers[i] == null).length;
    const gr = grade(t, r.answers); right += gr.right; total += gr.total;
  }
  const ratio = ws.done.length / counted.length, blankRate = items ? blanks / items : 0;
  const level = ratio < 0.5 ? '하' : ratio < 1 || ws.late || blankRate > 0.1 ? '중' : '상';
  const parts = [spicy
    ? `${week}주차 주간지 ${ws.done.length}/${counted.length}일 제출${ws.done.length ? ` (${ws.done.map(r => roundLabel(g, r)).join('·')})` : ''}`
    : `${week}주차 과제 ${ws.done.length}/${counted.length}회 제출${ws.done.length ? ` (${ws.done.join('·')}회)` : ''}`];
  if (mockCell && mockCell.state !== 'none') parts.unshift(`실전 모의고사 ${mockCell.state === 'done' || mockCell.state === 'late' ? '응시' : mockCell.state === 'miss' ? '결시' : '예정'}`);
  if (ws.late) parts.push(`늦은 제출 ${ws.late}회`);
  if (blankRate > 0.1) parts.push(`빈칸 ${blanks}문항`);
  if (total) parts.push(`정답률 ${Math.round((right / total) * 100)}%`);
  return { grade: level, note: parts.join(' · '), cells: ws.cells, done: ws.done.length, due: counted.length };
}

// ------------------------------------------------ 모닝크루 성적 분석표 (육각형)
// 육각형은 영역별로 하나씩: 문학 · 비문학(독서) · 문법. 꼭짓점 = 그 영역의 문항 유형 묶음.
export const HEX_AREAS = {
  화작: [
    ['말하기 전략', ['말하기 방식·전략']],
    ['청중·듣기', ['청중 반응·듣기']],
    ['토론·협상', ['토론·협상·대화 참여']],
    ['글쓰기 계획', ['글쓰기 계획·내용 생성']],
    ['자료 활용', ['자료 활용']],
    ['고쳐쓰기', ['고쳐쓰기·조건 표현']],
  ],
  문학: [
    ['작품 이해', ['작품 내용 이해']],
    ['표현·서술', ['표현·서술상 특징']],
    ['시어·구절', ['시어·소재의 기능', '구절·어휘 의미']],
    ['인물·화자', ['인물·화자의 태도·심리']],
    ['〈보기〉 적용', ['〈보기〉 적용(문학)']],
    ['작품 비교', ['작품 비교']],
  ],
  독서: [
    ['세부 정보', ['세부 정보 확인']],
    ['개념·전개', ['핵심 개념·전개 방식']],
    ['추론', ['추론(이유·전제)']],
    ['〈보기〉 사례', ['사례 적용(〈보기〉)']],
    ['관점 비교', ['관점·대상 비교']],
    ['문맥 어휘', ['문맥적 의미(어휘)']],
  ],
  문법: [
    ['음운', ['음운']],
    ['단어', ['단어(형태소·품사)']],
    ['문장', ['문장(성분·구조·문법 요소)']],
    ['담화', ['담화']],
    ['중세 국어', ['중세 국어·국어의 변천']],
    ['어문 규범', ['어문 규범(맞춤법·표준 발음)']],
  ],
};
export const AREA_NAME = { 화작: '화법·작문', 문학: '문학', 독서: '비문학', 문법: '문법' };
const GENERIC = { 문법: '문법', '화법·작문': '화작' };   // 갈래를 모르는 유형: 영역 정답률에만 넣는다
const HEX_OF = {};   // 유형 → [영역, 꼭짓점]
for (const [area, axes] of Object.entries(HEX_AREAS)) for (const [ax, ts] of axes) for (const t of ts) HEX_OF[t] = [area, ax];
const dstr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return dstr(d); };
// 시작일: 직접 정한 날, 없으면 첫 모닝크루 시험이 있는 주의 월요일
export function morningStart(tests, conf = {}) {
  if (conf.morningStart) return conf.morningStart;
  const ds = tests.filter(t => t.group === '모닝' && t.date).map(t => t.date).sort();
  if (!ds.length) return '';
  const d = new Date(ds[0] + 'T00:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dstr(d);
}
// 고를 수 있는 기간: 2주 단위 → 주차별(마지막 주 표시) → 전체.
// 시험에 주차가 있으면(시험 등록의 주차·회) 주차로, 없으면 1주차 시작일부터 날짜로 나눈다.
export function morningPeriodOptions(tests, conf = {}, today = dstr(new Date())) {
  const mt = tests.filter(t => t.group === '모닝');
  const byWeek = mt.some(t => +t.week);
  const start = morningStart(tests, conf);
  if (!byWeek && !start) return [];
  const last = [...mt.map(t => t.date).filter(Boolean), today].sort().pop();
  const weeks = byWeek ? Math.max(WEEKS.모닝, ...mt.map(t => +t.week || 0))
    : Math.max(1, Math.floor((new Date(last + 'T00:00:00') - new Date(start + 'T00:00:00')) / 864e5 / 7) + 1);
  const range = (a, b) => {
    if (!byWeek) return { from: addDays(start, (a - 1) * 7), to: addDays(start, b * 7 - 1) };
    const ds = mt.filter(t => +t.week >= a && +t.week <= b && t.date).map(t => t.date).sort();
    return { w0: a, w1: b, from: ds[0] || '', to: ds[ds.length - 1] || '' };
  };
  const out = [];
  for (let a = 1; a <= weeks; a += 2) { const b = Math.min(a + 1, weeks); out.push({ id: `w${a}-${b}`, label: a === b ? `${a}주차` : `${a}~${b}주차`, kind: '2주', ...range(a, b) }); }
  for (let a = 1; a <= weeks; a++) out.push({ id: `w${a}`, label: `${a}주차${a === weeks ? ' (마지막 주)' : ''}`, kind: '주차별', ...range(a, a) });
  out.push({ id: 'all', label: `전체 (1~${weeks}주차)`, kind: '전체', ...range(1, weeks) });
  return out;
}
// 영역별(화작·문학·독서·문법) 육각형 자료: 꼭짓점마다 푼 문항·틀린 문항·정답률
const rateOf = o => (o.tried ? Math.round((1 - o.wrong / o.tried) * 100) : null);
function hexAreas(e) {
  const areas = {};
  for (const [area, axes] of Object.entries(HEX_AREAS)) areas[area] = { tried: 0, wrong: 0, axes: axes.map(([name]) => ({ name, tried: 0, wrong: 0, nums: [] })) };
  for (const { t, g, r } of e) {
    if (r?.void) continue;
    const wrong = new Set(g.wrong.map(w => w.n));
    t.answers.forEach((a, i) => {
      if (a == null) return;
      const ty = (t.types || [])[i], bad = wrong.has(i + 1) ? 1 : 0;
      if (GENERIC[ty]) { const A = areas[GENERIC[ty]]; A.tried++; A.wrong += bad; return; }
      const h = HEX_OF[ty]; if (!h) return;
      const A = areas[h[0]], X = A.axes.find(x => x.name === h[1]);
      A.tried++; A.wrong += bad; X.tried++; X.wrong += bad;
      if (bad) X.nums.push(i + 1);
    });
  }
  for (const A of Object.values(areas)) { A.rate = rateOf(A); for (const x of A.axes) x.rate = rateOf(x); }
  return areas;
}
function periodStats(student, tests, ent, p) {
  const inP = t => (p.w0 ? +t.week >= p.w0 && +t.week <= p.w1 : !!t.date && t.date >= p.from && t.date <= p.to);
  const e = ent.filter(x => inP(x.t));
  const held = tests.filter(t => t.group === '모닝' && inP(t) && (attendsOn(student, t.date) || e.some(x => x.t.id === t.id))).length;
  const areas = hexAreas(e);
  const pcts = e.map(x => (x.g.total ? Math.round((x.g.right / x.g.total) * 100) : null)).filter(v => v != null);
  const best = e.reduce((b, x) => (!b || x.g.right / (x.g.total || 1) > b.g.right / (b.g.total || 1) ? x : b), null);
  return { took: e.length, held, avg: pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : null, best: best ? `${best.g.right}/${best.g.total}` : '', areas };
}
function morningPeriod(student, tests, ent, p) {
  const cur = periodStats(student, tests, ent, p);
  let prev = null;
  if (p.id !== 'all') {
    if (p.w0) { const n = p.w1 - p.w0 + 1; if (p.w0 - n >= 1) prev = periodStats(student, tests, ent, { w0: p.w0 - n, w1: p.w0 - 1 }); }
    else { const len = Math.round((new Date(p.to) - new Date(p.from)) / 864e5) + 1; prev = periodStats(student, tests, ent, { from: addDays(p.from, -len), to: addDays(p.from, -1) }); }
  }
  for (const [area, A] of Object.entries(cur.areas)) {
    const has = A.axes.filter(x => x.tried >= 3);
    const top = has.slice().sort((x, y) => y.rate - x.rate)[0], low = has.slice().sort((x, y) => x.rate - y.rate)[0];
    A.top = top && low && top.name !== low.name ? top.name : '';
    A.low = top && low && top.name !== low.name && low.rate < 80 ? low.name : '';
    A.prev = prev && prev.areas[area].tried ? prev.areas[area].axes.map(x => x.rate) : null;
    A.prevRate = prev ? prev.areas[area].rate : null;
  }
  return { id: p.id, label: p.label, from: p.from, to: p.to, w0: p.w0 || null, w1: p.w1 || null, ...cur, prev: prev && prev.took ? { avg: prev.avg } : null };
}
const xesc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 분석표 카드 한 장(SVG): 위 요약 → 문학 · 비문학 · 문법 육각형. 리포트 화면·관리 화면·이미지 저장이 같이 쓴다.
export function hexCardSVG(p, name = '', opt = {}) {
  const W = 360, F = 'Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
  const md = s => s ? `${+s.slice(5, 7)}/${+s.slice(8, 10)}` : '';
  const areas = p.areas || {};
  const o = [];
  let y = 0;
  o.push(`<rect width="${W}" height="62" fill="#17171A"/>`);
  o.push(`<text x="18" y="25" font-size="12" fill="#DFDEDD">${xesc(opt.head || '손민경 국어 · 모닝크루')}</text><text x="18" y="48" font-size="19" font-weight="800" fill="#fff">${xesc(opt.title || '성적 분석표')}</text>`);
  o.push(`<text x="${W - 18}" y="25" font-size="12" fill="#E2511C" font-weight="700" text-anchor="end">${xesc(p.label)}</text><text x="${W - 18}" y="48" font-size="15" fill="#fff" font-weight="700" text-anchor="end">${xesc(name)}</text>`);
  o.push(`<text x="18" y="82" font-size="11.5" fill="#6B6B70">${xesc(opt.sub ?? (p.from ? `${md(p.from)} ~ ${md(p.to)}` : ''))}</text>`);
  const kv = opt.kv || [['출석', `${p.took}/${p.held}`], ['평균 정답률', p.avg == null ? '-' : `${p.avg}%`], ['최고 점수', p.best || '-'], ['지난 기간 대비', p.prev && p.prev.avg != null && p.avg != null ? `${p.avg - p.prev.avg >= 0 ? '+' : ''}${p.avg - p.prev.avg}%p` : '-']];
  kv.forEach(([l, v], i) => { const x = 18 + i * 83; o.push(`<line x1="${x}" y1="94" x2="${x + 74}" y2="94" stroke="#17171A" stroke-width="1.5"/><text x="${x}" y="110" font-size="10.5" fill="#6B6B70">${xesc(l)}</text><text x="${x}" y="132" font-size="19" font-weight="800" fill="${i === (opt.hot ?? 1) ? '#E2511C' : '#17171A'}">${xesc(v)}</text>`); });
  y = 150;
  const R = 74, cx = W / 2;
  const COL = { 화작: '#17171A', 문학: '#E2511C', 독서: '#17171A', 문법: '#B83F0E' };
  for (const area of (opt.areas || ['문학', '독서', '문법'])) {
    const A = areas[area];
    if (!A) continue;
    o.push(`<line x1="18" y1="${y}" x2="${W - 18}" y2="${y}" stroke="#17171A" stroke-width="1.5"/>`);
    o.push(`<text x="18" y="${y + 22}" font-size="16" font-weight="800" fill="#17171A">${AREA_NAME[area]}</text>`);
    const dlt = A.prevRate != null && A.rate != null ? ` (${A.rate - A.prevRate >= 0 ? '+' : ''}${A.rate - A.prevRate}%p)` : '';
    o.push(`<text x="${W - 18}" y="${y + 22}" font-size="13" font-weight="700" fill="${A.rate == null ? '#9A9895' : '#E2511C'}" text-anchor="end">${A.rate == null ? (opt.none || '이 기간 문항 없음') : `정답률 ${A.rate}%${dlt} · ${A.tried}문항`}</text>`);
    if (!A.tried) { y += 44; continue; }
    const cy = y + 40 + 24 + R;
    const pt = (i, r) => { const a = -Math.PI / 2 + (i * Math.PI) / 3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    const poly = vals => vals.map((v, i) => pt(i, (R * Math.max(v ?? 0, 0)) / 100).map(n => n.toFixed(1)).join(',')).join(' ');
    for (const k of [25, 50, 75, 100]) o.push(`<polygon points="${poly(Array(6).fill(k))}" fill="none" stroke="${k === 100 ? '#9A9895' : '#DEDCD8'}" stroke-width="${k === 100 ? 1.2 : 0.8}"/>`);
    for (let i = 0; i < 6; i++) { const [x2, y2] = pt(i, R); o.push(`<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#DEDCD8" stroke-width="0.8"/>`); }
    if (A.prev && A.prev.every(v => v != null)) o.push(`<polygon points="${poly(A.prev)}" fill="none" stroke="#6B6B70" stroke-width="1.3" stroke-dasharray="4 3"/>`);
    const col = COL[area];
    const vals = A.axes.map(x => x.rate);
    o.push(`<polygon points="${poly(vals)}" fill="${col}" fill-opacity="${col === '#17171A' ? 0.14 : 0.2}" stroke="${col}" stroke-width="2.1" stroke-linejoin="round"/>`);
    vals.forEach((v, i) => { if (v == null) return; const [x2, y2] = pt(i, (R * v) / 100); o.push(`<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.2" fill="${col}"/>`); });
    A.axes.forEach((x, i) => {
      const [lx, ly] = pt(i, R + 18), anc = Math.abs(lx - cx) < 5 ? 'middle' : lx > cx ? 'start' : 'end';
      const dy = i === 0 ? -6 : i === 3 ? 12 : 0;
      o.push(`<text x="${lx.toFixed(1)}" y="${(ly + dy).toFixed(1)}" font-size="11.5" font-weight="700" fill="#17171A" text-anchor="${anc}">${xesc(x.name)}</text>`);
      o.push(`<text x="${lx.toFixed(1)}" y="${(ly + dy + 14).toFixed(1)}" font-size="12" font-weight="800" fill="${x.rate == null ? '#9A9895' : x.name === A.low ? '#B83F0E' : '#17171A'}" text-anchor="${anc}">${x.rate == null ? '문항 없음' : x.rate + '%'}</text>`);
    });
    y = cy + R + 68;
    const line = [A.top ? `잘한 점 · ${A.top}` : '', A.low ? `보완할 점 · ${A.low}` : ''].filter(Boolean);
    o.push(`<text x="18" y="${y}" font-size="12.5" font-weight="700" fill="#17171A">${xesc(line[0] || (A.rate === 100 ? '이 영역은 모두 맞혔습니다' : '문항이 더 쌓이면 강점과 보완점을 알려 드립니다'))}</text>`);
    if (line[1]) o.push(`<text x="${W - 18}" y="${y}" font-size="12.5" font-weight="700" fill="#B83F0E" text-anchor="end">${xesc(line[1])}</text>`);
    y += 18;
  }
  o.push(`<text x="18" y="${y + 16}" font-size="10.5" fill="#6B6B70">${xesc(opt.foot || '꼭짓점 = 유형별 정답률 · 점선 = 지난 기간')}</text><text x="${W - 18}" y="${y + 16}" font-size="10" fill="#9A9895" text-anchor="end">국어 손민경</text>`);
  const H = Math.round(y + 30);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family='${F}' role="img" aria-label="${xesc(opt.title || '모닝크루 성적 분석표')} ${xesc(p.label)}"><rect width="${W}" height="${H}" fill="#FCFBF9"/>${o.join('')}</svg>`;
}

// 이름 초성: 김민지 → ㄱㅁㅈ (지금은 OMR 이름 칸에 전체 이름을 쓴다. 다른 곳에서 쓸 수 있게 남겨 둠)
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
export const initials = name => [...String(name || '').replace(/\s/g, '')].map(ch => { const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c <= 11171 ? CHO[Math.floor(c / 588)] : ch; }).join('');

// ------------------------------------------------ 모닝크루 퀴즈 게임 (quiz.html)
// 모닝크루 수강 요일 → [1..5] (월=1)
export function crewDays(s) {
  const t = String(s || '');
  if (!t || /월\s*~\s*금/.test(t)) return [1, 2, 3, 4, 5];
  const out = [...new Set([...t].map(ch => '일월화수목금토'.indexOf(ch)).filter(k => k >= 1 && k <= 5))].sort();
  return out.length ? out : [1, 2, 3, 4, 5];
}
// 퀴즈 문제 붙여 넣기: 한 줄에 "문장 | O | 해설 | 유형" (해설·유형은 생략 가능)
export function parseCrewQs(text) {
  const qs = [], errs = [];
  String(text || '').split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const p = line.split(/\s*\|\s*/);
    const a = String(p[1] || '').trim().toUpperCase().replace(/^[○ㅇ0]$/, 'O').replace(/^[×✕]$/, 'X');
    if (!p[0] || !/^[OX]$/.test(a)) { errs.push(`${i + 1}째 줄: "문장 | O 또는 X | 해설" 꼴이 아닙니다`); return; }
    qs.push({ q: p[0].trim(), a, e: (p[2] || '').trim(), type: (p[3] || '').trim() });
  });
  return { qs, errs };
}
