// 손민경 국어 전용 OMR 답안지 배치 (단위: mm, A4 210×297)
// 답안지 그리기(omr.html)와 읽기(omr-reader.js)가 같은 값을 쓴다. 바꾸면 답안지를 다시 인쇄해야 한다.
export const PAGE = { w: 210, h: 297 };
export const MARK = { size: 8, centers: [[14, 14], [196, 14], [14, 283], [196, 283]] }; // 왼위, 오른위, 왼아래, 오른아래
export const BUBBLE_R = 2.3;          // 동그라미 반지름
export const SAMPLE_R = 1.45;         // 읽을 때 보는 안쪽 반지름

// 학생 휴대폰 번호 8자리(010 뒤 가운데 4자리 + 끝 4자리) — 0~9 세로. 학생이 칠하고, 학생별 OMR은 미리 칠해 인쇄한다.
export const PHONE = {
  cols: [124, 130, 136, 142, 152, 158, 164, 170],
  y0: 44, dy: 5.7,
};
// 이름 칸(손글씨, 학생별 OMR은 인쇄). 기계로 읽지 않고 잘라서 선생님·학생 화면에 보여 준다.
export const NAME_BOX = { x0: 36, y0: 31, x1: 92, y1: 41 };

// 문항 45개: 3열 × 15행
export const Q = {
  count: 45, perCol: 15,
  colX: [26, 90, 154],      // 각 열 번호 글자 위치
  firstBubbleDx: 11, dx: 8,   // 번호 글자에서 첫 동그라미까지, 동그라미 간격
  y0: 128, dy: 9.6,
};

export function phoneBubble(col, digit) {
  return [PHONE.cols[col], PHONE.y0 + digit * PHONE.dy];
}
export function qBubble(n, k) {          // n: 1~45, k: 0~4(①~⑤)
  const c = Math.floor((n - 1) / Q.perCol), r = (n - 1) % Q.perCol;
  return [Q.colX[c] + Q.firstBubbleDx + k * Q.dx, Q.y0 + r * Q.dy];
}
export function qLabel(n) {
  const c = Math.floor((n - 1) / Q.perCol), r = (n - 1) % Q.perCol;
  return [Q.colX[c], Q.y0 + r * Q.dy];
}

// 시험 코드 띠 (반·주차·회) — 인쇄할 때 미리 칠해 둔다. 학생은 칠하지 않는다.
export const CODE_GROUPS = ['모닝', '상산', '연합', '매운'];
export const CODE = {
  y: 106,
  group: [44, 50, 56, 62],                               // 모닝 · 상산 · 연합 · 매운(예비고1 매운맛반)
  week: [74, 80, 86, 92, 98, 104, 110, 116],             // 1~8주차
  round: [128, 134, 140, 146, 152, 158, 164, 170, 176],  // 그 주의 1~9회
};

// 여러 장 OMR: 한 장에 45문항, 4장까지(180문항). 몇 번째 장인지는 '장' 칸에 인쇄된 채로 칠해져 나온다.
export const SHEET = { x: 181, y0: 44, dy: 6, count: 4 };
export const MAX_Q = Q.count * SHEET.count;
export function sheetBubble(k) {          // k: 0~3 → 1~4장
  return [SHEET.x, SHEET.y0 + k * SHEET.dy];
}
export const sheetsFor = n => Math.max(1, Math.ceil(n / Q.count));
