// 저장소 — Firebase(실제) 또는 체험 모드(이 브라우저의 localStorage)
import { FIREBASE, TEACHER_HASH } from './config.js';

const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
export const isDemo = !FIREBASE.apiKey || new URLSearchParams(location.search).has('demo');

function demoStore() {
  const K = 'sonmk-report-demo:';
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(K + k)) ?? d; } catch { return d; } };
  const put = (k, v) => { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch { /* 저장 불가 */ } };
  return {
    demo: true,
    async user() { return { email: '체험 모드' }; },
    async signIn() { return { email: '체험 모드' }; },
    async signOut() {},
    async listTests() { return Object.values(get('tests', {})); },
    async saveTest(t) { const a = get('tests', {}); a[t.id] = t; put('tests', a); },
    async deleteTest(id) { const a = get('tests', {}); delete a[id]; put('tests', a); },
    async getRoster() { return get('roster', []); },
    async saveRoster(list) { put('roster', list); },
    async listResults() { return Object.values(get('results', {})); },
    async saveResults(list) { const a = get('results', {}); for (const r of list) a[`${r.testId}__${r.code}`] = r; put('results', a); },
    async deleteResults(testId) { const a = get('results', {}); for (const k of Object.keys(a)) if (k.startsWith(testId + '__')) delete a[k]; put('results', a); },
    async getSettings() { return get('settings', {}); },
    async saveSettings(v) { put('settings', v); },
    async listWeekly() { return Object.values(get('weekly', {})); },
    async saveWeekly(w) { const a = get('weekly', {}); a[w.id] = w; put('weekly', a); },
    async deleteWeekly(id) { const a = get('weekly', {}); delete a[id]; put('weekly', a); },
    // 학생 제출용(공개): 토큰→학생 번호·반, 반별 제출 가능한 시험(정답 없음), 제출함
    async savePublic(students, open) { put('pubStudents', Object.fromEntries(students.map(x => [x.token, { code: x.code, groups: x.groups, ph: x.ph || '' }]))); put('open', open); },
    async getStudent(token) { return get('pubStudents', {})[token] || null; },
    async listOpen(group) { return (get('open', {})[group] || { tests: [] }).tests; },
    async submit(sub) {
      const r = get('receipts', {}), k = `${sub.token}__${sub.testId}`;
      if (r[k]) throw new Error('already');
      const at = new Date().toISOString();
      const a = get('subs', {}); a[`${sub.testId}__${sub.code}`] = { ...sub, at }; put('subs', a);
      r[k] = { testId: sub.testId, answers: sub.answers, at }; put('receipts', r);
      return at;
    },
    // 학생이 낸 기록(영수증): 자기 링크로만 보인다. 낸 뒤에만 정답이 열려 바로 분석을 볼 수 있다.
    async listReceipts(token) { return Object.entries(get('receipts', {})).filter(([k]) => k.startsWith(token + '__')).map(([, v]) => v); },
    async getKey(token, testId) { if (!get('receipts', {})[`${token}__${testId}`]) return null; return get('keys', {})[`${token}__${testId}`] || null; },
    async saveKeys(list) { const a = get('keys', {}); for (const x of list) a[`${x.token}__${x.testId}`] = x.data; put('keys', a); },
    async deleteReceipt(token, testId) { const r = get('receipts', {}); delete r[`${token}__${testId}`]; put('receipts', r); },
    async saveLitReceipt(token, id, answers) { if (!get('pubStudents', {})[token]) throw new Error('no student'); const r = get('receipts', {}); r[`${token}__${id}`] = { testId: id, answers, at: new Date().toISOString() }; put('receipts', r); },
    async listSubmissions() { return Object.entries(get('subs', {})).map(([id, v]) => ({ id, ...v })); },
    async deleteSubmissions(ids) { const a = get('subs', {}); ids.forEach(i => delete a[i]); put('subs', a); },
    async saveReports(list) { const a = get('reports', {}); for (const { id, data, old } of list) { if (old && old !== id) delete a[old]; a[id] = data; } put('reports', a); },
    async getReport(id) { return get('reports', {})[id] || null; },
    // 클리닉 유사 문항 은행(시험별, 선생님만)
    async listBanks() { return Object.values(get('banks', {})); },
    async saveBank(b) { const a = get('banks', {}); a[b.testId] = b; put('banks', a); },
    async deleteBank(id) { const a = get('banks', {}); delete a[id]; put('banks', a); },
    // 방학 OMR 운영(선생님만): 결시(omrRoll)·보류(omrHold)·발송 대장(sendLog) 등 — 문서 하나 = id 하나
    async listDocs(c) { return Object.entries(get('x:' + c, {})).map(([id, v]) => ({ id, ...v })); },
    async saveDocs(c, list) { const a = get('x:' + c, {}); for (const { id, ...v } of list) a[id] = v; put('x:' + c, a); },
    async deleteDocs(c, ids) { const a = get('x:' + c, {}); ids.forEach(i => delete a[i]); put('x:' + c, a); },
    async deleteResultKeys(keys) { const a = get('results', {}); keys.forEach(k => delete a[k]); put('results', a); },
    async getConf() { return get('conf', {}); },
    async saveConf(c) { put('conf', c); },
    // 모닝크루 퀴즈 게임 (quiz.html이 같은 저장소를 읽는다)
    async getCrewConfig() { return get('crewConfig', {}); },
    async saveCrewConfig(c) { put('crewConfig', c); },
    async getCrewQuiz(id) { return get('crewQuiz', {})[id] || null; },
    async saveCrewQuiz(id, data) { const a = get('crewQuiz', {}); if (data) a[id] = data; else delete a[id]; put('crewQuiz', a); },
    async saveCrewIds(map) { put('crewIds', map); },
    async listCrew() { return Object.entries(get('crew', {})).map(([id, v]) => ({ id, ...v })); },
    async setCrewDays(pid, days) { const c = get('crew', {}); if (c[pid]) { c[pid].days = days; put('crew', c); } },
    async resetCrewNick(pid) { const c = get('crew', {}), n = get('crewNick', {}); if (c[pid]) { delete n[c[pid].nk]; c[pid] = { ...c[pid], nick: '', nk: '', avatar: '' }; } put('crew', c); put('crewNick', n); },
  };
}

async function fireStore() {
  const [{ initializeApp }, auth, fs] = await Promise.all([
    import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js'), import(FB + 'firebase-firestore.js'),
  ]);
  const app = initializeApp(FIREBASE);
  const db = fs.getFirestore(app);
  const a = auth.getAuth(app);
  const col = n => fs.collection(db, n);
  const d = (n, id) => fs.doc(db, n, id);
  async function chunks(ops) {           // 한 번에 400개씩 나눠 쓰기
    for (let i = 0; i < ops.length; i += 400) {
      const b = fs.writeBatch(db);
      ops.slice(i, i + 400).forEach(f => f(b));
      await b.commit();
    }
  }
  return {
    demo: false,
    user: () => new Promise(res => { const off = auth.onAuthStateChanged(a, u => { off(); res(u); }); }),
    async signIn() {
      const p = new auth.GoogleAuthProvider();
      try { return (await auth.signInWithPopup(a, p)).user; }
      catch (e) { if (/popup/.test(e.code || '')) { await auth.signInWithRedirect(a, p); return null; } throw e; }
    },
    signOut: () => auth.signOut(a),
    async teacherOk(u) {
      if (!u || !u.email) return false;
      if (!TEACHER_HASH) return true;
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(u.email.trim().toLowerCase()));
      return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('') === TEACHER_HASH;
    },
    async listTests() { return (await fs.getDocs(col('tests'))).docs.map(x => x.data()); },
    saveTest: t => fs.setDoc(d('tests', t.id), t),
    deleteTest: id => fs.deleteDoc(d('tests', id)),
    async getRoster() { const s = await fs.getDoc(d('roster', 'main')); return s.exists() ? s.data().students : []; },
    saveRoster: list => fs.setDoc(d('roster', 'main'), { students: list }),
    async listResults() { return (await fs.getDocs(col('results'))).docs.map(x => x.data()); },
    saveResults: list => chunks(list.map(r => b => b.set(d('results', `${r.testId}__${r.code}`), r))),
    async deleteResults(testId) {
      const q = fs.query(col('results'), fs.where('testId', '==', testId));
      const ids = (await fs.getDocs(q)).docs.map(x => x.id);
      await chunks(ids.map(id => b => b.delete(d('results', id))));
    },
    async getSettings() { const x = await fs.getDoc(d('settings', 'main')); return x.exists() ? x.data() : {}; },
    saveSettings: v => fs.setDoc(d('settings', 'main'), v),
    async listWeekly() { return (await fs.getDocs(col('weekly'))).docs.map(x => x.data()); },
    saveWeekly: w => fs.setDoc(d('weekly', w.id), w),
    deleteWeekly: id => fs.deleteDoc(d('weekly', id)),
    saveReports: list => chunks(list.flatMap(({ id, data, old }) => [
      ...(old && old !== id ? [b => b.delete(d('reports', old))] : []),
      b => b.set(d('reports', id), data),
    ])),
    async getReport(id) { const s = await fs.getDoc(d('reports', id)); return s.exists() ? s.data() : null; },
    // 클리닉 유사 문항 은행(시험별). 규칙의 맨 아래 '선생님만' 칸에 들어간다.
    async listBanks() { return (await fs.getDocs(col('clinicBank'))).docs.map(x => x.data()); },
    saveBank: b => fs.setDoc(d('clinicBank', b.testId), b),
    deleteBank: id => fs.deleteDoc(d('clinicBank', id)),
    // 선생님 설정(모닝크루 시작일·분석표 기간): 선생님만
    // 방학 OMR 운영(선생님만): 규칙 맨 아래 '선생님만' 칸에 들어간다
    async listDocs(c) { return (await fs.getDocs(col(c))).docs.map(x => ({ id: x.id, ...x.data() })); },
    saveDocs: (c, list) => chunks(list.map(({ id, ...v }) => b => b.set(d(c, id), v))),
    deleteDocs: (c, ids) => chunks(ids.map(id => b => b.delete(d(c, id)))),
    deleteResultKeys: keys => chunks(keys.map(k => b => b.delete(d('results', k)))),
    async getConf() { const s = await fs.getDoc(d('conf', 'main')); return s.exists() ? s.data() : {}; },
    saveConf: c => fs.setDoc(d('conf', 'main'), c),
    async savePublic(students, open) {
      const old = (await fs.getDocs(col('students'))).docs.map(x => x.id);
      const keep = new Set(students.map(x => x.token));
      await chunks([
        ...students.map(x => b => b.set(d('students', x.token), { code: x.code, groups: x.groups, ph: x.ph || '' })),
        ...old.filter(id => !keep.has(id) && !/^L[0-9a-f]{24}$/.test(id)).map(id => b => b.delete(d('students', id))),
        ...Object.entries(open).map(([g, v]) => b => b.set(d('open', g), v)),
      ]);
    },
    async getStudent(token) { const s = await fs.getDoc(d('students', token)); return s.exists() ? s.data() : null; },
    async listOpen(group) { const s = await fs.getDoc(d('open', group)); return s.exists() ? s.data().tests : []; },
    async submit(sub) {      // 제출 + 영수증을 한 번에. 영수증이 이미 있으면 규칙이 막는다(한 번만 제출).
      const b = fs.writeBatch(db);
      b.set(d('submissions', `${sub.testId}__${sub.code}`), { ...sub, at: fs.serverTimestamp() });
      b.set(fs.doc(db, 'students', sub.token, 'receipts', sub.testId), { testId: sub.testId, answers: sub.answers, at: fs.serverTimestamp() });
      await b.commit();
      return new Date().toISOString();
    },
    async listReceipts(token) {
      return (await fs.getDocs(fs.collection(db, 'students', token, 'receipts'))).docs.map(x => { const v = x.data(); return { ...v, at: v.at?.toDate ? v.at.toDate().toISOString() : v.at }; });
    },
    async getKey(token, testId) { const s = await fs.getDoc(fs.doc(db, 'students', token, 'keys', testId)); return s.exists() ? s.data() : null; },
    saveKeys: list => chunks(list.map(x => b => b.set(fs.doc(db, 'students', x.token, 'keys', x.testId), x.data))),
    deleteReceipt: (token, testId) => fs.deleteDoc(fs.doc(db, 'students', token, 'receipts', testId)),
    saveLitReceipt: (token, id, answers) => fs.setDoc(fs.doc(db, 'students', token, 'receipts', id), { testId: id, answers, at: fs.serverTimestamp() }),
    async listSubmissions() {
      return (await fs.getDocs(col('submissions'))).docs.map(x => { const v = x.data(); return { id: x.id, ...v, at: v.at?.toDate ? v.at.toDate().toISOString() : v.at }; });
    },
    deleteSubmissions: ids => chunks(ids.map(id => b => b.delete(d('submissions', id)))),
    // 모닝크루 퀴즈 게임
    async getCrewConfig() { const x = await fs.getDoc(d('crewConfig', 'main')); return x.exists() ? x.data() : {}; },
    saveCrewConfig: c => fs.setDoc(d('crewConfig', 'main'), c),
    async getCrewQuiz(id) { const x = await fs.getDoc(d('crewQuiz', id)); return x.exists() ? x.data() : null; },
    saveCrewQuiz: (id, data) => (data ? fs.setDoc(d('crewQuiz', id), { ...data, openAt: fs.Timestamp.fromDate(new Date(data.openAt)) }) : fs.deleteDoc(d('crewQuiz', id))),
    async saveCrewIds(map) {
      const old = (await fs.getDocs(col('crewIds'))).docs.map(x => x.id);
      await chunks([...Object.entries(map).map(([pid, v]) => b => b.set(d('crewIds', pid), v)), ...old.filter(id => !map[id]).map(id => b => b.delete(d('crewIds', id)))]);
    },
    async listCrew() { return (await fs.getDocs(col('crew'))).docs.map(x => ({ id: x.id, ...x.data() })); },
    setCrewDays: (pid, days) => fs.updateDoc(d('crew', pid), { days }),
    async resetCrewNick(pid) {
      const x = await fs.getDoc(d('crew', pid)); if (!x.exists()) return;
      const nk = x.data().nk; await fs.updateDoc(d('crew', pid), { nick: '', nk: '', avatar: '' });
      if (nk) await fs.deleteDoc(d('crewNick', nk)).catch(() => {});
    },
  };
}

let _s;
export function store() { return (_s = _s || (isDemo ? Promise.resolve(demoStore()) : fireStore())); }

// ------------------------------------------------ 모닝크루 퀴즈 게임 (quiz.html 학생 화면·전광판)
// 선생님 로그인과 섞이지 않게 'crew'라는 별도 앱으로 연다(같은 브라우저에서 선생님 로그인이 풀리지 않는다).
export const CREW_DOMAIN = '@crew.sonmk-report.app';
const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');
export const crewPidOf = async token => (await hex('crew|' + token)).slice(0, 20);

export async function crewStore() { return isDemo ? demoCrew() : fireCrew(); }

function demoCrew() {
  const K = 'sonmk-report-demo:';
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(K + k)) ?? d; } catch { return d; } };
  const put = (k, v) => { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch { /* 저장 불가 */ } };
  return {
    demo: true,
    async login(token) { return crewPidOf(token); },
    async getIds(pid) { return get('crewIds', {})[pid] || null; },
    async getConfig() { return get('crewConfig', {}); },
    async getQuiz(id) {
      const q = get('crewQuiz', {})[id];
      if (!q) return null;
      if (q.openAt && new Date(q.openAt) > crewClock()) return 'locked';
      return q;
    },
    async listCrew() { return Object.entries(get('crew', {})).map(([id, v]) => ({ id, ...v })); },
    watchCrew(cb) { const f = async () => cb(await this.listCrew()); f(); const t = setInterval(f, 3000); return () => clearInterval(t); },
    async ensureMine(pid, days) { const c = get('crew', {}); if (!c[pid]) { c[pid] = { nick: '', nk: '', avatar: '', days, recs: {} }; put('crew', c); } return c[pid]; },
    async setNick(pid, nick, nk, avatar) {
      const c = get('crew', {}), n = get('crewNick', {});
      if (n[nk] && n[nk].pid !== pid) throw new Error('taken');
      const old = c[pid]?.nk; if (old && old !== nk) delete n[old];
      n[nk] = { pid }; c[pid] = { ...c[pid], nick, nk, avatar }; put('crew', c); put('crewNick', n);
    },
    async update(pid, patch) { const c = get('crew', {}); const me = c[pid] || {}; for (const [k, v] of Object.entries(patch)) { if (k.startsWith('recs.')) me.recs = { ...(me.recs || {}), [k.slice(5)]: v }; else me[k] = v; } c[pid] = me; put('crew', c); },
  };
}

async function fireCrew() {
  const [{ initializeApp, getApps }, auth, fs] = await Promise.all([
    import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js'), import(FB + 'firebase-firestore.js'),
  ]);
  const app = getApps().find(x => x.name === 'crew') || initializeApp(FIREBASE, 'crew');
  const db = fs.getFirestore(app), a = auth.getAuth(app);
  const d = (n, id) => fs.doc(db, n, id);
  return {
    demo: false,
    // 학생 링크(토큰)만으로 게임 계정을 만든다. 비밀번호도 토큰에서 나오므로 학생이 따로 외울 것은 없다.
    async login(token) {
      const pid = await crewPidOf(token), email = pid + CREW_DOMAIN, pw = (await hex('pw|' + token)).slice(0, 32);
      if (a.currentUser && a.currentUser.email === email) return pid;
      try { await auth.signInWithEmailAndPassword(a, email, pw); }
      catch (e) {
        if (!/user-not-found|invalid-credential|invalid-login/.test(e.code || '')) throw e;
        await auth.createUserWithEmailAndPassword(a, email, pw);
      }
      return pid;
    },
    async getIds(pid) { const x = await fs.getDoc(d('crewIds', pid)); return x.exists() ? x.data() : null; },
    async getConfig() { const x = await fs.getDoc(d('crewConfig', 'main')); return x.exists() ? x.data() : {}; },
    async getQuiz(id) {           // 문제는 여는 시각이 되어야 읽힌다(규칙이 막음)
      try { const x = await fs.getDoc(d('crewQuiz', id)); return x.exists() ? x.data() : null; }
      catch (e) { if (/permission/.test(e.code || '')) return 'locked'; throw e; }
    },
    async listCrew() { return (await fs.getDocs(fs.collection(db, 'crew'))).docs.map(x => ({ id: x.id, ...x.data() })); },
    watchCrew(cb, onErr) { return fs.onSnapshot(fs.collection(db, 'crew'), s => cb(s.docs.map(x => ({ id: x.id, ...x.data() }))), onErr); },
    async ensureMine(pid, days) {
      const x = await fs.getDoc(d('crew', pid));
      if (x.exists()) return x.data();
      const v = { nick: '', nk: '', avatar: '', days, recs: {} };
      await fs.setDoc(d('crew', pid), v); return v;
    },
    async setNick(pid, nick, nk, avatar) {
      await fs.runTransaction(db, async tx => {
        const nref = d('crewNick', nk), mine = await tx.get(d('crew', pid)), taken = await tx.get(nref);
        if (taken.exists() && taken.data().pid !== pid) throw new Error('taken');
        const old = mine.exists() ? mine.data().nk : '';
        if (old && old !== nk) tx.delete(d('crewNick', old));
        if (!taken.exists()) tx.set(nref, { pid });
        tx.update(d('crew', pid), { nick, nk, avatar });
      });
    },
    update: (pid, patch) => fs.updateDoc(d('crew', pid), patch),
  };
}
// 체험 모드에서만 ?date=2027-01-04&time=07:30 으로 시계를 바꿔 볼 수 있다.
export function crewClock() {
  const q = new URLSearchParams(location.search);
  if (isDemo && q.get('date')) return new Date(`${q.get('date')}T${q.get('time') || '07:00'}:00+09:00`);
  return new Date();
}

// ------------------------------------------------ 문학 개념어 앱(lit.html) 기록
// 학생 링크(토큰)로 들어온 학생의 한 판 기록을 '영수증' 자리에 남긴다(따로 설정할 규칙 없이 동작).
// 문서 이름 lit_S3_xxxx (반 S·T·U + 주차 + 시각), answers = [맞힌 수, 문항 수, 점수, 틀린 선지 작품명…]
export const LIT_PREFIX = 'lit_';
export function litFromReceipt(r) {
  const m = /^lit_([STU])(\d+)_[0-9a-z]+(?:_([a-z]))?$/.exec(r.testId || ''); if (!m) return null;
  const a = r.answers || [];
  return { id: r.testId, cls: m[1], week: +m[2], mode: m[3] || 't', right: +a[0] || 0, total: +a[1] || 0, score: +a[2] || 0, wrong: a.slice(3).map(String), at: r.at || '' };
}
export async function saveLit(token, cls, week, right, total, score, wrong, mode = 't') {   // mode: 코스 글자(lit-data COURSES의 m)
  const id = `${LIT_PREFIX}${cls}${week}_${Date.now().toString(36)}${mode === 't' ? '' : '_' + mode}`;
  const answers = [right, total, score, ...wrong.slice(0, 20).map(x => String(x).slice(0, 60))];
  const db = await store();
  if (db.saveLitReceipt) return db.saveLitReceipt(token, id, answers);
  throw new Error('저장할 수 없음');
}
