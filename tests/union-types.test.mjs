// 독서+문학반 유형별 누적 정답률: node --test tests/union-types.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReport, itemStats } from '../js/core.js';

const mk = (round, answers, types) => ({ id: `연합_1_${round}`, group: '연합', week: 1, round, title: `${round}회`, date: `2026-12-2${round}`, answers, types, diffs: [] });
const kid = { code: 'S001', name: '예시', classes: ['연합 목반'] };
const A = '추론(이유·전제)', B = '작품 비교', C = '음운';
const tests = [mk(1, [1, 2, 3, null], [A, A, B, B]), mk(2, [1, 2, 3, 4], [A, B, C, ''])];

test('회차를 합쳐 유형별로 세고, 채점 제외(-)·유형 빈칸은 뺀다', () => {
  const rs = [{ testId: '연합_1_1', code: 'S001', answers: [2, 1, 3, 5] }, { testId: '연합_1_2', code: 'S001', answers: [1, 2, 1, 1] }];
  const u = buildReport(kid, tests, rs, itemStats(tests, rs)).union;
  const by = Object.fromEntries(u.types.map(t => [t.type, [t.tried, t.wrong]]));
  assert.deepEqual(by, { [B]: [2, 0], [A]: [3, 2], [C]: [1, 1] });
  assert.deepEqual(u.weak.map(w => w.type), [A]);   // 음운은 1문항뿐이라 약점으로 단정하지 않는다
  assert.ok(u.weak[0].tip);
});
test('표기 오류 0점은 넣지 않고, 결과가 없으면 비어 있다', () => {
  const rs = [{ testId: '연합_1_1', code: 'S001', answers: [], void: true }];
  assert.deepEqual(buildReport(kid, tests, rs, itemStats(tests, rs)).union.types, []);
  assert.deepEqual(buildReport(kid, tests, []).union.weak, []);
});
