// 문학 개념어 앱 입장: 학부모 휴대폰 뒷번호 4자리로 상산고반 학생만 들어온다.
// 뒷번호는 성적 리포트의 확인 번호이기도 하므로, 여기서는 리포트 토큰을 절대 내주지 않는다.
// 토큰에서 한 방향으로 만든 '개념어 앱 전용 토큰'만 준다(거꾸로 리포트 토큰을 알아낼 수 없다).
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const enc = s => new TextEncoder().encode(s);
export const litTokenOf = async token => 'L' + hex(await crypto.subtle.digest('SHA-256', enc('lit|' + token))).slice(0, 24);
// 번호 → 문서 이름. 일부러 느린 계산을 써서 번호를 마구 넣어 보기 어렵게 한다
export async function gateIdOf(pin) {
  const k = await crypto.subtle.importKey('raw', enc('sonmk-lit|' + pin), 'PBKDF2', false, ['deriveBits']);
  return 'lg_' + hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc('sonmk-lit-gate-1'), iterations: 300000 }, k, 128));
}
// 선생님 화면: 명단의 상산고반 학생으로 입장 문서를 새로 쓴다(반에서 빠진 학생 것은 지운다)
export async function publishLitGate(db, kids, initials, force) {
  const has = kids.filter(s => /^\d{4}$/.test(s.pin || '') && s.token), none = kids.filter(s => !has.includes(s));
  const old = (await db.listDocs('conf')).find(x => x.id === 'litGate') || { sig: '', ids: [], toks: [] };
  const sig = hex(await crypto.subtle.digest('SHA-256', enc(JSON.stringify(['v1', ...has.map(s => [s.token, s.code, s.pin, s.name])]))));
  if (force || sig !== old.sig) {
    const by = {}, students = [];
    for (const s of has) {
      const t = await litTokenOf(s.token);
      students.push({ id: t, code: 'L-' + s.code, groups: ['상산'], ph: '' });
      (by[s.pin] ||= []).push({ t, i: initials(s.name) });
    }
    const docs = await Promise.all(Object.entries(by).map(async ([pin, tests]) => ({ id: await gateIdOf(pin), tests })));
    if (students.length) { await db.saveDocs('students', students); await db.saveDocs('open', docs); }
    const ids = docs.map(x => x.id), toks = students.map(x => x.id);
    const gi = (old.ids || []).filter(x => !ids.includes(x)), gt = (old.toks || []).filter(x => !toks.includes(x));
    if (gi.length) await db.deleteDocs('open', gi);
    if (gt.length) await db.deleteDocs('students', gt);
    await db.saveDocs('conf', [{ id: 'litGate', sig, ids, toks }]);
  }
  return { n: has.length, none: none.map(s => s.name) };
}
