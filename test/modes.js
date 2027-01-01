// 3 горим + 4 нэмэлт дүрмийн шалгалт. node test/modes.js
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const PORT = 3793, B = 'http://localhost:' + PORT, D = fs.mkdtempSync(path.join(os.tmpdir(), 'qm-'));
const p = spawn('node', [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT, DATA_DIR: D, NO_TUNNEL: '1', TEACHER_PASSWORD: 'Test12345' }, stdio: ['ignore', 'ignore', 'inherit'] });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗', m); } };
async function req(m, u, b, o = {}) { const h = { 'Content-Type': 'application/json' }; if (o.token) h['x-token'] = o.token; if (o.cookie) h.cookie = o.cookie; const r = await fetch(B + u, { method: m, headers: h, body: b === undefined ? undefined : JSON.stringify(b) }); let j = null; try { j = await r.json(); } catch (e) {} return Object.assign({ _s: r.status }, j || {}); }
const right = Q => Q.type === 'mcq' ? { i: Q.correct } : Q.type === 'multi' ? { arr: Q.correct } : Q.type === 'tf' ? { v: Q.correct } : { arr: [...Array((Q.items || Q.pairs).length).keys()] };
const wrong = Q => Q.type === 'mcq' ? { i: (Q.correct + 1) % Q.options.length } : Q.type === 'multi' ? { arr: [0, 1, 2, 3].filter(i => !Q.correct.includes(i)).slice(0, 1) } : Q.type === 'tf' ? { v: !Q.correct } : { arr: [...Array((Q.items || Q.pairs).length).keys()].reverse() };
(async () => {
  await sleep(2000);
  const lr = await fetch(B + '/api/teacher/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'AmarjargalBuyanbaatar', password: 'Test12345' }) });
  const cookie = (lr.headers.get('set-cookie') || '').split(';')[0]; const T = (u, b) => b === undefined ? req('GET', u, undefined, { cookie }) : req('POST', u, b, { cookie });
  ok((await T('/api/t/topic', { key: '10.6.1a' })).ok, 'сэдэв');
  const S = []; for (let i = 0; i < 8; i++) { const l = await req('POST', '/api/join', { name: 'Сурагч ' + i, cls: '10А' }); S.push({ token: l.token }); }
  const sv = s => req('GET', '/api/state', undefined, { token: s.token }).then(r => r.state);
  for (const s of S) { const v = await sv(s); s.id = v.me.id; s.team = v.me.team; }
  let st = (await T('/api/t/state')).state; st.modes.forEach(m => { console.log('  ', m.name, (m.sec / 60).toFixed(1) + ' мин'); ok(m.sec <= 1140 && m.sec >= 900, m.id + ' хугацаа ' + m.sec); });
  for (const mode of ['virus', 'journey', 'classic']) {
    ok((await T('/api/t/settings', { mode })).ok, mode + ' сонгох'); ok((await T('/api/t/control', { action: 'start' })).ok, mode + ' эхлэх');
    ok((await T('/api/t/settings', { mode: 'virus' }))._s === 409, 'явцын дунд горим солихгүй');
    let sawFix = false, hp = 100, qi = 0;
    for (let g = 0; g < 60; g++) {
      st = (await T('/api/t/state')).state; const t = st.t; if (t.phase === 'done') break;
      if (t.ph === 'ind') {
        for (let k = 0; k < S.length; k++) {
          const v = await sv(S[k]), c = v.cur, Q = st.questions.find(x => x.id === c.q.id);
          ok(!JSON.stringify(c).includes('"correct"') && !c.reveal, mode + ' зөв хариулт задраагүй');
          if (t.kind === 'fix') { sawFix = true; ok(k === 0 ? c.fix.free : !c.fix.free, mode + ' засах төрөл ' + k); ok(k !== 1 || !c.fix.same, 'төстэй асуулт'); ok((await req('POST', '/api/answer', { qid: Q.id, answer: right(Q) }, S[k])).ok, 'засах хариулт'); continue; }
          // k=0 бүгд зөв; k=1 эхнийхийг итгэлтэй буруу; k=2 бүгд буруу; бусад эхний 2 зөв
          if (k === 3 && Q.type === 'mcq' && c.card.left) { const r = await req('POST', '/api/card', { type: 'half' }, S[k]); ok(r.ok, 'хасах карт ' + r.err); const c2 = (await sv(S[k])).cur; ok(c2.card.hide.length === 2 && !c2.card.hide.includes(Q.correct), 'зөв хариулт хасагдаагүй'); ok((await req('POST', '/api/card', { type: 'time' }, S[k]))._s === 409, 'карт 1 удаа'); }
          if (k === 4 && qi === 1) { const b4 = (await sv(S[k])).t.endsAt; ok((await req('POST', '/api/card', { type: 'time' }, S[k])).ok, '+20 карт'); const mine = (await sv(S[k])).t, other = (await sv(S[5])).t; ok(mine.endsAt - b4 === 20000 && other.endsAt === b4 && other.hold, '+20 зөвхөн өөрт нь'); }
          const good = k === 0 || (k === 1 && qi > 0) || (k > 2 && qi < 2);
          const r = await req('POST', '/api/answer', { qid: Q.id, answer: good ? right(Q) : wrong(Q), conf: k === 1 ? 'sure' : 'unsure' }, S[k]); ok(r.ok, mode + ' хариулт ' + r.err);
        } qi++;
      }
      if (t.ph === 'team') for (let tm = 1; tm <= 4; tm++) { const s = S.find(x => x.team === tm), c = (await sv(s)).cur, Q = st.questions.find(x => x.id === c.q.id); await req('POST', '/api/team/answer', { qid: Q.id, answer: Q.type === 'short' ? { text: 'тархи гэмтэл хөдөлгөөн хамгаална' } : right(Q), lock: Q.type !== 'short' }, s); }
      if (t.ph === 'peer') for (const s of S) await req('POST', '/api/peer', { vote: 'ok' }, s);
      const before = (await sv(S[0])).game.hp; if (t.ph === 'ind') ok(before === hp, 'үр дүнгээс өмнө ами өөрчлөгдөөгүй');
      await T('/api/t/control', { action: 'next' }); const gm = (await sv(S[0])).game; ok(gm.hp <= hp, 'ами өсөөгүй'); if (mode === 'virus' && t.stage < 4) ok(gm.hp >= 25, 'боссоос өмнө ялагдахгүй'); hp = gm.hp;
    }
    st = (await T('/api/t/state')).state; ok(st.t.phase === 'done' && sawFix, mode + ' дууссан, засах шат гарсан');
    const by = id => st.students.find(x => x.id === id), W = st.winBonus; const a = by(S[0].id), b = by(S[1].id), c = by(S[2].id);
    if (mode !== 'classic') ok(a.own === 5, mode + ' бүгд зөв = 5: ' + a.own);
    const unit = st.grade5.ind; console.log('  ', mode, 'зөв', a.own, '· 1 алдаа зассан', b.own, '· бүгд буруу, 1 зассан', c.own, '· нэгж', unit, '· ами', st.game.hp, '· зам', st.game.teams.map(x => x.pos).join('/'));
    ok(Math.abs(a.own - b.own - unit / 2) < 0.03, mode + ' засвал хагас оноо буцна');
    ok(st.conf.length && st.conf[0].sureWrong.length === 1, 'итгэлтэй буруу жагсаалт');
    ok(st.game.mode === mode, 'горим'); ok((await sv(S[0])).game.me.hits > 5, 'галын нэмэлт');
    const csv = await (await fetch(B + '/api/t/export.csv', { headers: { cookie } })).text(); ok(csv.includes('Алдаа зассан') && csv.includes('2 хассан'), 'CSV');
    ok((await T('/api/t/control', { action: 'reset' })).ok, 'reset'); const v = await sv(S[0]); ok(v.game.hp === 100 && v.game.teams.every(x => !x.pos), 'цэвэрлэгдсэн');
  }
  // нэмэлтүүдийг унтраах
  await T('/api/t/settings', { mode: 'virus', extras: { conf: false, fire: false, card: false, fix: false } }); await T('/api/t/control', { action: 'start' });
  st = (await T('/api/t/state')).state; ok(!st.script.some(x => x.kind === 'fix'), 'засах шат унтарсан'); ok((await req('POST', '/api/card', { type: 'half' }, S[0]))._s === 409, 'карт хаалттай');
  ok((await T('/api/t/settings', { mode: 'xx' }))._s !== 200, 'буруу горим');
  console.log('Горимын шалгалт: ' + pass + ' ✓, ' + fail + ' ✗'); p.kill(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); p.kill(); process.exit(1); });
