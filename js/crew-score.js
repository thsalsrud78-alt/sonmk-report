// 모닝크루 OX 퀴즈 점수 — 학생 화면(quiz.html)과 관리 페이지가 같은 계산을 쓴다.
// 점수는 4주 전체 합계(출석·정답·스피드·완주 배지)를 학생마다 '수강 요일 수'로 나눠, 월수금 학생도 월~금 학생과 같은 만점이 되게 한다.
import { crewClock } from './store.js';

export const CREW_DEF = { title: '모닝크루 완주 챌린지', openTime: '06:00', closeTime: '23:59', limit: 10, attendTotal: 300, correctTotal: 350, speedTotal: 150, badgeTotal: 200, topN: 10 };
export const r1 = x => Math.round(x * 10) / 10;
export const wdOf = ds => new Date(ds + 'T00:00:00Z').getUTCDay();
export const keyOf = ds => 'd' + String(ds).replace(/-/g, '');
export function weekKey(ds) { const d = new Date(ds + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); }
export const daysLabel = days => (days.length === 5 ? '월~금' : days.map(k => '일월화수목금토'[k]).join('·'));
export const speedFrac = (t, limit) => Math.min(1, Math.max(0, (limit - t) / Math.max(1, limit - 2)));

// 한국 시각 기준 오늘 날짜·시각
export function nowInfo() {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(crewClock());
  const g = t => p.find(x => x.type === t).value;
  return { date: `${g('year')}-${g('month')}-${g('day')}`, time: `${g('hour')}:${g('minute')}` };
}

// studs: [{id, nick, avatar, days, recs:{d20270104:{r,a,c,t,tm,sp}}}]
export function compute(cfg, studs, now) {
  const sched = (cfg.schedule || []).slice().sort((a, b) => a.date.localeCompare(b.date)).map(d => ({ ...d, round: d.id, wd: wdOf(d.date), week: weekKey(d.date) }));
  const weeks = [...new Set(sched.map(d => d.week))];
  const over = ds => ds < now.date || (ds === now.date && now.time > cfg.closeTime);
  const rows = studs.map(s => {
    const days = s.days && s.days.length ? s.days : [1, 2, 3, 4, 5];
    const recs = s.recs || {};
    // 수강 시작일 전·미리 빠지기로 한 기간의 회차는 쉬는 날처럼 뺀다(cfg.starts: 게임 아이디 → {from, days, offs})
    const from = cfg.starts?.[s.id]?.from || '', offs = cfg.starts?.[s.id]?.offs || [], on = d => days.includes(d.wd) && d.date >= from && !offs.some(o => d.date >= o.from && d.date <= o.to);
    const assigned = sched.filter(on), n = assigned.length;
    const pa = n ? cfg.attendTotal / n : 0, pc = n ? cfg.correctTotal / n : 0, ps = n ? cfg.speedTotal / n : 0;
    const r = { sid: s.id, nick: s.nick || '', avatar: s.avatar || '', days, daysLabel: daysLabel(days), assignedCount: n,
      attPts: 0, corPts: 0, spdPts: 0, badgePts: 0, attended: 0, passed: 0, correctSum: 0, qSum: 0, perAtt: pa, perCor: pc, perSpd: ps, dayPts: {} };
    r.stamps = sched.map(d => {
      const mine = on(d), rec = recs[keyOf(d.date)];
      const st = !mine ? 'off' : rec ? 'done' : over(d.date) ? 'missed' : d.date === now.date ? 'today' : 'upcoming';
      if (mine && rec) {
        const c = pc * (rec.t ? rec.c / rec.t : 0), sp = ps * (Number(rec.sp) || 0);
        r.attended++; r.attPts += pa; r.corPts += c; r.spdPts += sp; r.correctSum += rec.c; r.qSum += rec.t;
        r.dayPts[d.date] = { att: pa, cor: c, spd: sp };
      }
      if (st === 'done' || st === 'missed') r.passed++;
      return { round: d.round, date: d.date, wd: d.wd, week: weeks.indexOf(d.week) + 1, status: st, correct: mine && rec ? rec.c : null, total: mine && rec ? rec.t : null };
    });
    const ww = weeks.filter(w => assigned.some(a => a.week === w));
    r.perBadge = ww.length ? cfg.badgeTotal / ww.length : 0;
    r.badges = weeks.map((w, i) => {
      const a = assigned.filter(x => x.week === w);
      if (!a.length) return { week: i + 1, state: 'none', done: 0, need: 0 };
      const done = a.filter(x => recs[keyOf(x.date)]).length;
      const lost = a.some(x => !recs[keyOf(x.date)] && over(x.date));
      return { week: i + 1, state: done === a.length ? 'earned' : lost ? 'lost' : 'open', done, need: a.length };
    });
    r.badgeCount = r.badges.filter(b => b.state === 'earned').length;
    r.badgePts = r.badgeCount * r.perBadge;
    r.total = r.attPts + r.corPts + r.spdPts + r.badgePts;
    r.totalShown = Math.round(r.total);
    r.todayRec = recs[keyOf(now.date)] || null;
    return r;
  });
  rows.forEach(r => { r.rank = 1 + rows.filter(o => o.totalShown > r.totalShown).length; });
  const sorted = rows.slice().sort((a, b) => a.rank - b.rank || (a.nick ? 0 : 1) - (b.nick ? 0 : 1) || a.nick.localeCompare(b.nick, 'ko'));
  return { rows, sorted, sched, weeks };
}

// 오늘 가장 빠르고 정확했던 학생(스피드왕)
export function speedKing(B) {
  let best = null;
  for (const r of B.rows) {
    const rec = r.todayRec; if (!rec || !r.nick || !(rec.sp > 0)) continue;
    const tm = rec.tm || [], avg = tm.length ? tm.reduce((a, b) => a + b, 0) / tm.length : 99;
    if (!best || rec.sp > best.sp + 1e-9 || (Math.abs(rec.sp - best.sp) < 1e-9 && avg < best.avg)) best = { sp: rec.sp, avg, r };
  }
  return best ? { nick: best.r.nick, avatar: best.r.avatar, avg: r1(best.avg), correct: best.r.todayRec.c, total: best.r.todayRec.t } : null;
}
