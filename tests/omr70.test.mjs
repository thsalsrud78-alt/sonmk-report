// 채점·내보내기 로직 단위 시험 (node tests/omr70.test.mjs). 가상 자료만 쓴다.
import assert from 'node:assert/strict';
import * as M from '../js/omr70.js';
let n = 0; const t = (name, f) => { f(); n++; console.log('ok -', name); };
const T = { id: 'X_1_1', group: '상산', week: 1, round: 1, date: '2027-01-05', book: '가상', answers: [1, 2, 3, 4, 5], points: [20, 20, 20, 20, 20], types: ['작품 내용 이해', '', '', '', ''] };
const roster = ['S001', 'S002', 'S003', 'S004'].map(code => ({ code, name: '홍가상', classes: ['상산고반'], phone: '10009999' }));
t('배점 해석', () => { assert.deepEqual(M.parsePointSpec('20', 3), [20, 20, 20]); assert.deepEqual(M.parsePointSpec('1 2 3', 3), [1, 2, 3]); assert.equal(M.parsePointSpec('1 2', 3), null); assert.deepEqual(M.parsePointSpec('', 3), []); });
t('점수·무응답', () => { const s = M.scoreOf(T, [1, null, 3, 1, 5]); assert.equal(s.raw, 60); assert.equal(s.max, 100); assert.deepEqual(s.wrong.map(w => [w.n, w.mine]), [[2, null], [4, 1]]); });
t('배점 없으면 1문항 1점', () => { const s = M.scoreOf({ ...T, points: undefined }, [1, 2, 3, 4, 1]); assert.deepEqual([s.raw, s.max], [4, 5]); });
const results = [{ testId: T.id, code: 'S001', answers: [1, 2, 3, 4, 5] }, { testId: T.id, code: 'S002', answers: [1, 1, 1, 1, 1], chk: ['흐림'] }, { testId: T.id, code: 'S004', answers: [1, 2, 3, 4, 4] }];
t('출석 상태 구분', () => {
  const r = M.rollCall(T, roster, results, { absent: ['S003'] }, [{ testId: T.id, code: 'S004', reason: '중복' }]);
  assert.deepEqual(r.map(x => x.status), ['확정', '확인 대기', '결시', '보류']);
});
t('내보내기: 확정만, 같은 내용이면 같은 발송ID', () => {
  const a = M.buildSendPack({ tests: [T], roster, results, rolls: {}, holds: [], log: [], today: '2027-01-05' });
  assert.equal(a.targets.length, 2); assert.equal(a.held.length, 2);
  assert.ok(!JSON.stringify(a.targets).includes('홍가상') && !JSON.stringify(a.targets).includes('10009999'));
  const log = a.upd.map(x => ({ ...x }));
  const b = M.buildSendPack({ tests: [T], roster, results, rolls: {}, holds: [], log, today: '2027-01-05' });
  assert.deepEqual(b.targets.map(x => x.발송ID), a.targets.map(x => x.발송ID));
});
t('보낸 뒤 정정되면 새로 보내지 않고 보류', () => {
  const a = M.buildSendPack({ tests: [T], roster, results, today: '2027-01-05' });
  const log = a.upd.map(x => ({ ...x, status: '성공' }));
  const changed = results.map(r => r.code === 'S001' ? { ...r, answers: [1, 1, 3, 4, 5] } : r);
  const b = M.buildSendPack({ tests: [T], roster, results: changed, log, today: '2027-01-06' });
  assert.ok(b.held.some(h => h.학생코드 === 'S001' && h.사유.includes('정정')));
  assert.ok(b.skipped.some(h => h.학생코드 === 'S004'));
});
t('보내기 전 정정은 버전 올림', () => {
  const a = M.buildSendPack({ tests: [T], roster, results, today: '2027-01-05' });
  const changed = results.map(r => r.code === 'S001' ? { ...r, answers: [1, 1, 3, 4, 5] } : r);
  const b = M.buildSendPack({ tests: [T], roster, results: changed, log: a.upd, today: '2027-01-05' });
  assert.ok(b.targets.find(x => x.학생코드 === 'S001').발송ID.endsWith('-v2'));
});
t('하루 한도', () => {
  const many = Array.from({ length: 80 }, (_, i) => ({ code: `S${String(i + 1).padStart(3, '0')}`, classes: ['상산고반'] }));
  const rs = many.map(s => ({ testId: T.id, code: s.code, answers: [1, 2, 3, 4, 5] }));
  const a = M.buildSendPack({ tests: [T], roster: many, results: rs, today: '2027-01-05' });
  assert.equal(a.targets.length, 70); assert.equal(a.held.filter(h => h.사유.includes('한도')).length, 10);
});
t('결과 대장: 옛 버전·없는 ID는 반영 안 함', () => {
  const log = [{ id: 'SMK-X_1_1-S001', ver: 2, status: '준비' }];
  const { changes, errs } = M.applyLedger(log, [{ 발송ID: 'SMK-X_1_1-S001-v1', 상태: '성공' }, { 발송ID: 'SMK-X_1_1-S009-v1', 상태: '성공' }, { 발송ID: 'SMK-X_1_1-S001-v2', 상태: '성공' }, { 발송ID: 'SMK-X_1_1-S001-v2', 상태: '보냄' }]);
  assert.equal(changes.length, 1); assert.equal(errs.length, 3);
});
t('CSV 왕복(쉼표·따옴표·줄바꿈)', () => { const rows = [{ a: '1, 2', b: '그는 "네"라고', c: '줄\n바꿈' }]; assert.deepEqual(M.parseCSV(M.toCSV(rows)), rows); });
t('백업 확인값: 바뀌면 거부', () => { const b = M.makeBackup({ tests: [T], roster, results }); assert.deepEqual(M.checkBackup(b), []); b.data.results[0].answers[0] = 5; assert.ok(M.checkBackup(b).length); });
t('반복 오답은 유형 있는 문항만, 2회차 이상', () => {
  const T2 = { ...T, id: 'X_1_2', round: 2 };
  const notes = M.studentNotes({ code: 'S009' }, [T, T2], [{ testId: T.id, code: 'S009', answers: [2, 2, 3, 4, 5] }, { testId: T2.id, code: 'S009', answers: [2, 1, 3, 4, 5] }]);
  const r = M.repeatedAreas(notes);
  assert.equal(r.length, 1); assert.equal(r[0].type, '작품 내용 이해'); assert.equal(r[0].rounds, 2);
});
console.log(`\n${n}개 통과`);
