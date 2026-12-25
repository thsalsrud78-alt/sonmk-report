import test from 'node:test'; import assert from 'node:assert/strict';
import { rowIssues, rowState, batchSummary, buildSendPack, itemDistribution, studentNotes, reviewList } from '../js/omr70.js';
const T = { id: 'c1', group: '모닝', week: 1, round: 1, date: '2027-01-05', answers: [1,2,3,4,5,1,2,3,4,5], types: [] };
const S = { id: 's1', group: '상산', week: 1, round: 1, date: '2027-01-05', answers: [1,2,3,4,5,1,2,3,4,5], types: [] };
const roster = [{ code: 'S001', name: '홍가상', phone: '10000001', classes: ['모닝크루', '상산고반'] }];
const ctx = (rows, t) => ({ tests: [T, S], roster, results: [], rows, session: t });
const row = (tid, extra = {}) => ({ testId: tid, code: 'S001', phone: '10000001', answers: [1,2,3,4,5,1,2,3,4,null], sheets: [1], flags: [{ n: 10, kind: 'blank' }, { n: 9, kind: 'double', both: [3,4] }], ok: {}, ...extra });
test('모닝크루: 빈칸·이중 마킹은 확인 없이 저장', () => { const r = row('c1'); assert.equal(rowState(rowIssues(r, ctx([r], T))), '저장'); });
test('상산: 빈칸·이중 마킹은 보류', () => { const r = row('s1'); assert.equal(rowState(rowIssues(r, ctx([r], S))), '보류'); });
test('절반 넘게 안 읽힘 → 보류(mostBlank)', () => { const r = row('s1', { flags: Array.from({ length: 6 }, (_, i) => ({ n: i + 1, kind: 'blank' })) }); assert.ok(rowIssues(r, ctx([r], S)).some(x => x.k === 'mostBlank' && x.block)); });
test('판독 불가 + 표기 오류 0점 + 학생 → 저장', () => {
  const r = { err: '표식 없음', void: true, testId: 's1', code: 'S001' };
  const is = rowIssues(r, ctx([r], S)); assert.equal(rowState(is), '저장'); assert.ok(is.some(x => x.k === 'void'));
  const sm = batchSummary([r], ctx([r], S)); assert.equal(sm.unread, 0); assert.equal(sm.toSave, 1);
});
test('판독 불가 + 0점인데 학생 없음 → 보류', () => { const r = { err: 'x', void: true, testId: 's1', code: '' }; assert.equal(rowState(rowIssues(r, ctx([r], S))), '보류'); });
test('표기 오류 0점은 분포·누적·문자에서 뺌', () => {
  const res = [{ testId: 's1', code: 'S001', answers: Array(10).fill(null), void: true }];
  assert.equal(itemDistribution(S, res)[0].N, 0);
  assert.equal(reviewList(studentNotes(roster[0], [S], res)).length, 0);
  const p = buildSendPack({ tests: [S], roster, results: res, today: '2027-01-05' });
  assert.equal(p.targets.length, 0); assert.ok(p.held[0].사유.includes('표기 오류'));
});
