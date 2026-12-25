// 수강 시작일: 시작 전 시험은 결석·미제출로 세지 않는다 (가상 자료)
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRoster, parseStart, attendanceGrid, buildReport, autoHomework } from '../js/core.js';
import { rollCall, rollCount, buildSendPack } from '../js/omr70.js';
globalThis.location ??= { search: '', href: 'http://x/' };
const { compute, CREW_DEF } = await import('../js/crew-score.js');
const now = new Date('2026-12-25T12:00');
test('시작일 읽기', () => {
  assert.equal(parseStart('1/18부터', now), '2027-01-18');
  assert.equal(parseStart('12/20부터', now), '2026-12-20');
  assert.equal(parseStart('2027-02-03부터 수강', now), '2027-02-03');
  assert.equal(parseStart('2/30부터', now), '');
  assert.equal(parseStart('010-1234-5678', now), null);
  assert.equal(parseStart('월수금', now), null);
});
test('명단 줄: 다른 칸과 함께, 다시 저장해도 유지', () => {
  const { students: [s], errs } = parseRoster('021, 홍가상, 모닝크루, 1234, 010-1234-5678, 월수금, 4등급, 2027-01-18부터');
  assert.deepEqual(errs, []);
  assert.deepEqual([s.phone, s.morningDays, s.grade, s.start], ['12345678', '월수금', 4, '2027-01-18']);
  assert.equal(parseRoster('021, 홍가상, 모닝크루, 1234, 2/30부터').errs.length, 1);
  assert.ok(!('start' in parseRoster('021, 홍가상, 모닝크루, 1234').students[0]));
});
const D = ['2020-01-06', '2020-01-07', '2020-01-13', '2020-01-14'];   // 월 화 월 화 (모두 지난 날)
const mk = (g, x = {}) => D.map((date, i) => ({ id: `${g}${i}`, group: g, week: i < 2 ? 1 : 2, round: i % 2 + 1, date, title: 't', answers: [1], ...x }));
const kid = { code: 'S1', name: '홍가상', classes: ['모닝크루', '상산고반'], start: '2020-01-13', token: 'x', pin: '1234' };
test('출결·리포트', () => {
  for (const g of ['모닝', '상산']) assert.deepEqual(attendanceGrid(kid, g, mk(g), []).map(c => c.state), ['off', 'off', 'miss', 'miss']);
  assert.deepEqual(attendanceGrid(kid, '상산', mk('상산', { due: '2020-02-01T10:00' }), []).map(c => c.state), ['off', 'off', 'miss', 'miss']);
  assert.equal(attendanceGrid(kid, '모닝', mk('모닝'), [{ code: 'S1', testId: '모닝0', answers: [1] }])[0].state, 'done');   // 먼저 와서 봤으면 그대로 센다
  const rep = buildReport(kid, mk('모닝'), []);
  assert.equal(rep.morning.attendance.held, 2); assert.equal(rep.start, '2020-01-13');
  assert.equal(buildReport({ ...kid, start: undefined }, mk('모닝'), []).morning.attendance.held, 4);
  assert.equal(autoHomework(kid, '상산고반', 1, mk('상산'), [], {}), null);
});
test('채점 명단 대조·문자 자료', () => {
  const T = mk('모닝'), s2 = { ...kid, code: 'S2', start: undefined };
  const r = rollCall(T[0], [kid, s2], []);
  assert.deepEqual(r.map(x => x.status), ['수강 전', '미제출']);
  assert.equal(rollCount(r)['수강 전'], 1);
  assert.equal(rollCall(T[2], [kid], [])[0].status, '미제출');
  assert.deepEqual(buildSendPack({ tests: [T[0]], roster: [kid, s2], results: [], today: '2020-01-06' }).held.map(x => x.학생코드), ['S2']);
});
test('챌린지 순위', () => {
  const cfg = { ...CREW_DEF, schedule: mk('모닝'), starts: { a: { from: '2020-01-13', days: [1, 2, 3, 4, 5] } } };
  const B = compute(cfg, [{ id: 'a' }, { id: 'b' }], { date: '2020-02-01', time: '10:00' }), [a, b] = B.rows;
  assert.deepEqual(a.stamps.map(x => x.status), ['off', 'off', 'missed', 'missed']);
  assert.equal(a.assignedCount, 2); assert.equal(b.assignedCount, 4);
  assert.equal(a.badges[0].state, 'none');
});
