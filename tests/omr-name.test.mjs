// 이름을 칠하는 OMR: 학생 찾기·번호 저장. node --test tests/omr-name.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { matchStudent, isGuest, nameDist, rowIssues, rowState, phonesToSave } from '../js/omr70.js';
import { parseRoster } from '../js/core.js';

const K = (code, name, phone = '', cls = '연합 토반') => ({ code, name, phone, classes: [cls] });
const R = [K('S001', '김민지', '11112222'), K('S002', '이서준'), K('S003', '박빛나'), K('S004', '최윤'), K('S005', '최윤', '55556666')];
const T = { id: '연합_1_1', group: '연합', week: 1, round: 1, answers: [1, 2, 3] };
const row = (phone, name, x = {}) => ({ testId: T.id, phone, nameRead: name, ...matchStudent({ phone, name }, R, '연합'), answers: [1, 2, 3], sheets: [1], flags: [], ...x });
const go = (r, rows = [r]) => { const is = rowIssues(r, { tests: [T], roster: R, results: [], rows, session: T }); return { k: is.map(i => i.k), st: rowState(is) }; };

test('이름 차이', () => { assert.equal(nameDist('김민지', '김민지'), 0); assert.equal(nameDist('김민자', '김민지'), 1); assert.equal(nameDist('김민', '김민지'), 9); assert.equal(nameDist('남궁민수아', '남궁민수'), 0); });
test('번호 있는 학생: 번호로 찾고, 안 칠했으면 이름으로', () => {
  assert.deepEqual(go(row('11112222', '김민지')), { k: [], st: '저장' });
  assert.deepEqual(go(row('', '김민지')), { k: ['phoneBlank'], st: '저장' });
});
test('번호 없는 학생: 이름으로 찾아 새 번호를 명단에', () => {
  const r = row('33334444', '이서준');
  assert.deepEqual(go(r), { k: ['newPhone'], st: '저장' });
  assert.deepEqual(phonesToSave([r], R), { S002: '33334444' });
});
test('번호가 없어도 이름으로 채점한다', () => assert.deepEqual(go(row('', '이서준')), { k: ['noPhone'], st: '저장' }));
test('명단에 없는 학생: 자동 등록하지 않고 알린다', () => {
  const r = row('77778888', '한가람');
  assert.deepEqual(go(r), { k: ['unknownId'], st: '보류' }); assert.equal(isGuest(r, R), true);
  assert.equal(isGuest(row('', '최윤'), R), false); assert.equal(isGuest(row('', '이서준'), R), false);
  assert.deepEqual(go(row('', '이서춘')).st, '보류');   // 한 획 다르면 선생님이 확인
});
test('번호와 이름이 서로 다른 학생이면 확인', () => assert.deepEqual(go(row('11112222', '이서준')), { k: ['nameDiff'], st: '보류' }));
test('명단 번호와 다르게 칠함: 채점은 하고, 번호는 바꾸기를 골라야만 저장', () => {
  const r = row('99998888', '김민지');
  assert.deepEqual(go(r), { k: ['phoneDiff'], st: '저장' });
  assert.deepEqual(phonesToSave([r], R), {});
  assert.deepEqual(phonesToSave([{ ...r, usePhone: true }], R), { S001: '99998888' });
});
test('동명이인·없는 이름·겹치는 번호', () => {
  assert.equal(go(row('77778888', '최윤')).st, '보류');
  assert.equal(row('', '최윤').code, '');
  assert.deepEqual(go(row('77778888', '한가람')), { k: ['unknownId'], st: '보류' });
  const a = row('33334444', '이서준'), b = row('33334444', '박빛나');
  assert.deepEqual(go(a, [a, b]), { k: ['phoneTaken'], st: '저장' });
  assert.deepEqual(phonesToSave([a, b], R), {});
});
test('새 번호가 흐리면 채점은 하고 번호는 확인해야 저장', () => {
  const r = row('33334444', '이서준', { phoneWeak: true, idFlag: true });
  assert.deepEqual(go(r), { k: ['phoneWeak'], st: '저장' });
  assert.deepEqual(phonesToSave([r], R), {});
  assert.deepEqual(phonesToSave([{ ...r, ok: { phoneWeak: true } }], R), { S002: '33334444' });
});
test('명단: 번호 없이도 저장되고, 받은 번호는 줄에서 빠져도 남는다', () => {
  const a = parseRoster('1, 이서준, 연합 토반, 1234', []); assert.deepEqual(a.errs, []); assert.equal(a.students[0].phone, '');
  const b = parseRoster('1, 이서준, 연합 토반, 1234', [{ ...a.students[0], phone: '33334444' }]); assert.equal(b.students[0].phone, '33334444');
  assert.deepEqual(parseRoster('9, 한가람, 연합 토반', []).errs, []);
});
