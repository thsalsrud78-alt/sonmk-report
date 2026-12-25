// 미제출(✗)은 마감이 지난 뒤에만: node --test tests/due-miss.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { isMissed, attendanceGrid } from '../js/core.js';

test('마감이 있으면 마감 기준, 없으면 날짜 기준', () => {
  const due = '2027-01-03T16:13';
  assert.equal(isMissed('2026-12-26', due, new Date('2026-12-28T12:00')), false);
  assert.equal(isMissed('2026-12-26', due, new Date('2027-01-03T16:13')), false);
  assert.equal(isMissed('2026-12-26', due, new Date('2027-01-03T16:14')), true);
  assert.equal(isMissed('2026-12-26', '', new Date('2026-12-26T23:00')), false);
  assert.equal(isMissed('2026-12-26', '', new Date('2026-12-27T00:01')), true);
});
test('제출 현황: 낸 것은 done·late, 마감 전은 todo, 모닝크루는 날짜 기준 그대로', () => {
  const s = { code: 'S1', morningDays: '' };
  const T = (g, r, date, due) => ({ id: `${g}${r}`, group: g, week: 1, round: r, date, due, title: '', answers: [1] });
  const ts = [T('연합', 1, '2020-01-01', '2999-01-01T10:00'), T('연합', 2, '2020-01-01', '2020-01-05T10:00'), T('연합', 3, '2020-01-01', ''), T('연합', 4, '2020-01-01', '2999-01-01T10:00'), T('연합', 5, '2020-01-01', '2020-01-02T10:00'), T('모닝', 1, '2020-01-01', '2999-01-01T10:00')];
  const rs = [{ testId: '연합4', code: 'S1' }, { testId: '연합5', code: 'S1', late: true }];
  assert.deepEqual(attendanceGrid(s, '연합', ts, rs).map(c => c.state), ['todo', 'miss', 'miss', 'done', 'late']);
  assert.deepEqual(attendanceGrid(s, '모닝', ts, rs).map(c => c.state), ['miss']);
});
