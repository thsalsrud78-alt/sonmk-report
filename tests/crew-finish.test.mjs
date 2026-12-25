// 일부 요일·일부 기간만 듣는 모닝크루 학생: 듣는 날만 다 나오면 주차 완주 (가상 자료)
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRoster, parseOff, schedText, crewWeeks, buildReport, attendanceGrid } from '../js/core.js';
import { rollCall } from '../js/omr70.js';
globalThis.location ??= { search: '', href: 'http://x/' };
const { compute, CREW_DEF } = await import('../js/crew-score.js');
const now = new Date('2026-12-25T12:00');
const T = []; for (let w = 0; w < 4; w++) for (let d = 0; d < 5; d++) T.push({ id: `m${w + 1}${d + 1}`, group: '모닝', week: w + 1, round: d + 1, date: `2027-01-${String(4 + w * 7 + d).padStart(2, '0')}`, title: 't', answers: [1] });
const kid = tail => parseRoster(`1, 홍가상, 모닝크루, 1234${tail}`).students[0];
const came = (s, f = () => true) => T.filter(t => f(t)).map(t => ({ code: s.code, testId: t.id, answers: [1] }));
const wd = (...k) => t => k.includes(new Date(t.date + 'T00:00:00').getDay());
const end = { now: new Date('2027-01-30T12:00') };
const st = (s, r, o = end) => crewWeeks(s, T, r, o).weeks.map(x => x.state).join();
test('빠지는 기간 읽기', () => {
  assert.deepEqual(parseOff('1/4~1/8 제외', now), { from: '2027-01-04', to: '2027-01-08' });
  assert.deepEqual(parseOff('1/28~29 제외', now), { from: '2027-01-28', to: '2027-01-29' });
  assert.deepEqual(parseOff('2027-01-28 제외', now), { from: '2027-01-28', to: '2027-01-28' });
  assert.deepEqual(parseOff('12/30~1/3 제외', now), { from: '2026-12-30', to: '2027-01-03' });
  assert.equal(parseOff('1/8~1/4 제외', now), ''); assert.equal(parseOff('월수금', now), null);
  const s = kid(', 월금, 2027-01-04~2027-01-08 제외, 2027-01-25~2027-01-29 제외');
  assert.equal(schedText(s), '월금 · 1/4~1/8 제외 · 1/25~1/29 제외');
});
test('듣는 날만 나와도 완주', () => {
  const a = kid(', 월금'); assert.equal(st(a, came(a, wd(1, 5))), 'done,done,done,done');
  assert.equal(crewWeeks(a, T, came(a, wd(1, 5)), end).rate, 100);
  const b = kid(', 월화목금'); assert.equal(st(b, came(b, wd(1, 2, 4, 5))), 'done,done,done,done');
  const c = kid(', 2027-01-04~2027-01-08 제외, 2027-01-25~2027-01-29 제외');
  assert.equal(st(c, came(c, t => t.week === 2 || t.week === 3)), 'off,done,done,off'); assert.equal(crewWeeks(c, T, came(c, t => t.week === 2), end).rate, 50);
  const d = kid(', 2027-01-28~2027-01-29 제외'); assert.equal(st(d, came(d, t => t.date < '2027-01-28')), 'done,done,done,done');
  const e = kid(', 2027-01-18부터'); assert.equal(st(e, came(e, t => t.week > 2)), 'off,off,done,done');
  const f = kid(''); assert.equal(st(f, came(f, wd(1, 5))), 'fail,fail,fail,fail');
  assert.equal(st(a, came(a, wd(1))), 'fail,fail,fail,fail');
});
test('주 중간에는 아직 완주가 아니다', () => {
  const a = kid(', 월금'), mon = came(a, t => t.id === 'm11'), only = T.filter(t => t.id === 'm11');
  assert.equal(crewWeeks(a, only, mon, { now: new Date('2027-01-05T12:00') }).weeks[0].state, 'open');
  assert.equal(crewWeeks(a, only, mon, { now: new Date('2027-01-05T12:00') }).rate, null);
  assert.equal(crewWeeks(a, T, came(a, wd(1, 5)).slice(0, 2), { now: new Date('2027-01-08T12:00') }).weeks[0].state, 'done');
  const f = kid(''); assert.equal(crewWeeks(f, T.filter(t => t.id !== 'm13'), came(f, t => t.id !== 'm13'), end).weeks[0].state, 'done');   // 휴강
});
test('리포트·채점 명단·챌린지 배지', () => {
  const a = kid(', 월금'), c = kid(', 2027-01-04~2027-01-08 제외');
  assert.equal(buildReport(a, T, came(a, wd(1, 5))).morning.attendance.held, 8);
  assert.equal(attendanceGrid(c, '모닝', T, [])[0].state, 'off');
  assert.equal(rollCall(T[1], [a], [])[0].status, '수업 없음'); assert.equal(rollCall(T[0], [c], [])[0].status, '수업 없음'); assert.equal(rollCall(T[0], [a], [])[0].status, '미제출');
  const recs = Object.fromEntries(T.filter(t => t.week > 1).map(t => ['d' + t.date.replace(/-/g, ''), { r: t.id, c: 1, t: 1, sp: 1 }]));
  const r = compute({ ...CREW_DEF, schedule: T, starts: { x: { from: '', days: [1, 2, 3, 4, 5], offs: c.offs } } }, [{ id: 'x', recs }], { date: '2027-01-30', time: '10:00' }).rows[0];
  assert.deepEqual(r.badges.map(b => b.state), ['none', 'earned', 'earned', 'earned']); assert.equal(r.totalShown, 1000);
});
