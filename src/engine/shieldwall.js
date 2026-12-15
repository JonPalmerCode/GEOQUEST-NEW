import * as THREE from 'three';
import { buildFigure } from './figure.js';

/**
 * A playable shield-wall event, reused for any "hold the line" battle.
 * The outcome is fixed by history; the player's timing changes how it looks and feels, never the result.
 * cfg: { gate:[x,z], normal:[x,z] (points INTO the home land), tangent:[x,z], allyTunic, enemyTunic, enemyShield, intro, volleys, lines }
 */
export function createShieldWall(ex, cfg) {
  const { THREE: T } = ex; const hud = ex.hud, input = ex.input, scene = ex.scene, player = ex.player;
  const g = new T.Vector3(cfg.gate[0], 0, cfg.gate[1]), n = new T.Vector3(cfg.normal[0], 0, cfg.normal[1]).normalize(), t = new T.Vector3(cfg.tangent[0], 0, cfg.tangent[1]).normalize();
  const out = n.clone().multiplyScalar(-1), yawOut = Math.atan2(out.x, out.z), lineC = g.clone().addScaledVector(n, cfg.lineDepth ?? 6.5);
  const at = (base, a, b, y = 0) => new T.Vector3().copy(base).addScaledVector(t, a).addScaledVector(out, b).setY(y);

  let actors = [], arrows = [], running = false, done = false;

  const mk = (o, pos, face = yawOut) => { const f = buildFigure(o); f.root.position.copy(pos); f.root.rotation.y = face; scene.add(f.root); return f; };
  const noShadow = (f) => f.root.traverse((c) => { if (c.isMesh) c.castShadow = false; });

  function start({ onFinish }) {
    if (running) return; running = true; ex.setFrozen(true); hud.battle.show(); hud.root.classList.add('battling'); hud.setPrompt(null);
    // ---- cast ----
    const allies = [], enemies = [], archers = []; const spots = [-4, -3, -2, -1, 1, 2, 3, 4];
    const al = cfg.ally ?? {}; spots.forEach((s, i) => { const f = mk({ tunic: i % 2 ? (al.tunics?.[0] ?? 0x7a3d2a) : (al.tunics?.[1] ?? 0x2f5a73), helmet: true, shield: true, shieldColor: i % 3 ? (al.shields?.[0] ?? 0x8a2f2a) : (al.shields?.[1] ?? 0xd8c27a) }, at(lineC, s * 1.75, 0)); f.setShield(1); allies.push(f); });
    for (let r = 0; r < 2; r++) for (let i = -3; i <= 3; i++) { const en = cfg.enemy ?? {}; const f = mk({ tunic: en.tunic ?? 0x5c6578, trousers: 0x3a3f4a, hair: 0xb59a6a, helmet: true, shield: true, shieldColor: r ? (en.shields?.[0] ?? 0x3f5a8a) : (en.shields?.[1] ?? 0xcfcfcf) }, at(g, i * 1.9, 52 + r * 2.4), yawOut + Math.PI); noShadow(f); f.setShield(1); f.row = r; f.idx = i; enemies.push(f); }
    for (let i = 0; i < 5; i++) { const f = mk({ tunic: 0x6b5a3a, helmet: false, shield: false }, at(g, (i - 2) * 3.2, 34), yawOut + Math.PI); noShadow(f); archers.push(f); }
    const standard = mk({ tunic: 0x8c2a2a, helmet: true, shield: false }, at(g, 0, 56), yawOut + Math.PI); noShadow(standard); const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 3.4, 5), new T.MeshStandardMaterial({ color: 0x4a3320 })); pole.position.set(0.3, 1.7, 0.2); standard.root.add(pole); const flag = new T.Mesh(new T.PlaneGeometry(1.2, 0.8), new T.MeshStandardMaterial({ color: 0xc2a032, side: T.DoubleSide })); flag.position.set(0.9, 2.9, 0.2); standard.root.add(flag);
    actors = [...allies, ...enemies, ...archers, standard];
    // player joins the wall
    player.x = lineC.x; player.z = lineC.z; player.yaw = yawOut; ex.fig.root.rotation.y = yawOut;
    const raised = { v: 0 };

    let phase = 'intro', pt = 0, shake = 0, held = 0, pushed = 0, volleyIdx = 0, vState = 'idle', vT = 0, shielded = 0, meter = 0, contact = 0, contactT = 0;
    const volleys = cfg.volleys ?? 3, camPos = new T.Vector3(), camLook = new T.Vector3();
    const holdKey = () => input.keys.has('Space') || input.keys.has('KeyE');
    hud.battle.set({ title: cfg.title, msg: cfg.intro[0], meter: null, key: '', tone: '' });

    const camMain = (out_) => out_.copy(lineC).addScaledVector(out, -5.4).setY(2.5);
    const lookMain = (out_) => out_.copy(lineC).addScaledVector(out, 11).setY(1.5);
    const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const A = new T.Vector3(), B = new T.Vector3(), LA = new T.Vector3(), LB = new T.Vector3();

    function fireVolley() {
      archers.forEach((a, i) => { a.draw = 0.6; for (let k = 0; k < 4; k++) {
        const m = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.9, 4), new T.MeshStandardMaterial({ color: 0x3a2a1a })); const tip = new T.Mesh(new T.ConeGeometry(0.03, 0.12, 4), new T.MeshStandardMaterial({ color: 0x777 })); tip.position.y = 0.5; m.add(tip); scene.add(m);
        const from = a.root.position.clone().setY(1.6), s = allies[Math.floor(Math.random() * allies.length)].root.position.clone(); if (Math.random() < 0.2) s.copy(lineC);
        const to = s.addScaledVector(out, 0.5).setY(1.2 + Math.random() * 0.4).addScaledVector(t, (Math.random() - 0.5) * 0.4);
        arrows.push({ m, from, to, t: -Math.random() * 0.25, dur: 1.15, stuck: false }); } });
    }
    function updateArrows(dt) {
      arrows.forEach((a) => {
        if (a.stuck) return; a.t += dt; if (a.t < 0) { a.m.visible = false; return; } a.m.visible = true; const k = Math.min(1, a.t / a.dur);
        const p = new T.Vector3().lerpVectors(a.from, a.to, k); p.y += Math.sin(k * Math.PI) * 9; a.m.position.copy(p);
        const k2 = Math.min(1, k + 0.02), p2 = new T.Vector3().lerpVectors(a.from, a.to, k2); p2.y += Math.sin(k2 * Math.PI) * 9; a.m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p2.sub(p).normalize());
        if (k >= 1) { a.stuck = true; if (a.hit) a.m.position.y += 0; }
      });
    }

    const frame = (dt) => {
      pt += dt; shake = Math.max(0, shake - dt * 2.4); updateArrows(dt);
      const want = holdKey() ? 1 : 0; raised.v += (want - raised.v) * Math.min(1, dt * 14);
      ex.fig.setShield(Math.max(raised.v, phase === 'charge' || phase === 'rout' ? 1 : 0));
      allies.forEach((a, i) => { a.update(dt, 0); a.setShield(1); if (a.stagger) { a.stagger = Math.max(0, a.stagger - dt); a.body.rotation.x = -Math.sin(a.stagger * 3) * 0.5; } });
      archers.forEach((a) => { a.draw = Math.max(0, (a.draw ?? 0) - dt); a.armR.rotation.x = -1.3 + (a.draw > 0 ? -0.4 : 0); a.armL.rotation.x = -1.4; a.update(0, 0); a.armR.rotation.x = -1.3 + (a.draw > 0 ? -0.4 : 0); a.armL.rotation.x = -1.4; });
      standard.update(dt, 0);
      // fixed player stance (frozen movement): face out
      ex.fig.root.rotation.y = yawOut; ex.fig.update(dt, 0); ex.fig.setShield(Math.max(raised.v, phase === 'charge' || phase === 'rout' ? 1 : 0));

      if (phase === 'intro') {
        enemies.forEach((e) => { const goal = at(g, e.idx * 1.9, 24 + e.row * 2.4); const d = goal.clone().sub(e.root.position); if (d.length() > 0.2) { e.root.position.addScaledVector(d.normalize(), Math.min(d.length(), 5 * dt)); e.update(dt, 4); } else e.update(dt, 0); });
        archers.forEach((a, i) => { const goal = at(g, (i - 2) * 3.2, 33); const d = goal.clone().sub(a.root.position); if (d.length() > 0.2) { a.root.position.addScaledVector(d.normalize(), Math.min(d.length(), 5 * dt)); } });
        { const d = at(g, 0, 29).sub(standard.root.position); if (d.length() > 0.2) standard.root.position.addScaledVector(d.normalize(), Math.min(d.length(), 5 * dt)); }
        if (pt > 2.8 && hud.battle._m !== 2) { hud.battle._m = 2; hud.battle.set({ msg: cfg.intro[1] }); }
        if (pt > 6) { phase = 'volley'; pt = 0; volleyIdx = 0; vState = 'idle'; vT = 0; hud.battle._m = 0; }
      } else if (phase === 'volley') {
        vT += dt;
        if (vState === 'idle') { if (vT > 1.4) { vState = 'warn'; vT = 0; hud.battle.set({ title: `Volley ${volleyIdx + 1} of ${volleys}`, msg: 'ARROWS! Raise your shield', meter: 0, key: 'Hold SPACE (or E) as the arrows land', tone: 'warn' }); fireVolley(); } }
        else if (vState === 'warn') { hud.battle.set({ meter: vT / 2.1 }); if (vT > 2.1) { // impact
            const ok = raised.v > 0.6; if (ok) shielded++; else { shake = 0.9; const a = allies[Math.floor(Math.random() * allies.length)]; a.stagger = 1.2; } shake = Math.max(shake, 0.5); ex.audio?.ping?.();
            vState = 'after'; vT = 0; hud.battle.set({ msg: ok ? (cfg.lines?.hold ?? 'Shields hold. Arrows thud into the boards.') : (cfg.lines?.gap ?? 'A few arrows find gaps. The line staggers, but stands.'), meter: null, key: '', tone: ok ? 'good' : 'warn' }); } }
        else if (vState === 'after') { if (vT > 2.2) { volleyIdx++; if (volleyIdx >= volleys) { phase = 'charge'; pt = 0; contact = 0; meter = 0; hud.battle.set({ title: cfg.title, msg: 'They are coming! Brace!', meter: null, key: '', tone: 'warn' }); } else { vState = 'idle'; vT = 0; } } }
      } else if (phase === 'charge') {
        const stopAt = (e) => at(lineC, e.idx * 1.75 * (4 / 3.2), -(1.9 + e.row * 1.15));
        let engaged = 0;
        enemies.forEach((e) => { const goal = stopAt(e), d = goal.clone().sub(e.root.position); if (d.length() > 0.15) { e.root.position.addScaledVector(d.normalize(), Math.min(d.length(), 6.2 * dt)); e.update(dt, 6.2); } else { engaged++; e.update(dt, 0); e.armR.rotation.x = -1.4 + Math.sin(pt * 9 + e.idx) * 0.6; } });
        archers.forEach((a) => a.update(0, 0));
        if (engaged > enemies.length * 0.6) { if (!contact) { contact = 1; contactT = 0; shake = 1; hud.battle.set({ msg: cfg.lines?.push ?? 'HOLD THE LINE! Push back!', meter: 0, key: 'Tap SPACE rapidly to lean into the shield wall', tone: 'warn' }); }
          contactT += dt; meter = Math.max(0, meter - dt * 0.22); if (input.was('action') || input.was('interact')) { meter = Math.min(1, meter + 0.075); shake = Math.max(shake, 0.25); pushed++; }
          hud.battle.set({ meter }); const timeUp = contactT > 12; allies.forEach((a, i) => { a.armR.rotation.x = -1.0 + Math.sin(pt * 8 + i) * 0.25; a.update(0, 0); a.setShield(1); a.armR.rotation.x = -1.0 + Math.sin(pt * 8 + i) * 0.25; });
          if ((meter >= 1 || timeUp) && cfg.outcome === 'defeat') { phase = 'feint'; pt = 0; held = 0; hud.battle.set({ msg: cfg.lines?.feint ?? 'The enemy line is falling back!', meter: 0, key: 'Hold SPACE to keep your place in the wall', tone: 'warn' }); shake = 0.6; }
          else if (meter >= 1 || timeUp) { phase = 'rout'; pt = 0; hud.battle.set({ msg: meter >= 1 ? (cfg.lines?.win ?? 'The enemy line breaks!') : (cfg.lines?.winSlow ?? 'The line bends but holds, and the enemy falters!'), meter: null, key: '', tone: 'good' }); shake = 1; } }
      } else if (phase === 'feint') {
        const hold = holdKey(); if (hold) held += dt; hud.battle.set({ meter: Math.min(1, pt / 4.2) });
        enemies.forEach((e) => { e.root.rotation.y = yawOut; e.root.position.addScaledVector(out, 4.2 * dt); e.update(dt, 4.2); });
        allies.forEach((a, i) => { if (!hold && i % 2 === 0) { a.root.position.addScaledVector(out, 2.2 * dt); a.update(dt, 2.2); } else a.update(0, 0); a.setShield(1); });
        if (!hold) { player.x += out.x * 1.6 * dt; player.z += out.z * 1.6 * dt; }
        if (pt > 4.2) { phase = 'turn'; pt = 0; hud.battle.set({ msg: cfg.lines?.turn ?? 'They turn on you!', meter: null, key: '', tone: 'warn' }); shake = 1; }
      } else if (phase === 'turn') {
        enemies.forEach((e) => { e.root.rotation.y = yawOut + Math.PI; e.root.position.addScaledVector(out, -7.5 * dt); e.update(dt, 7.5); });
        allies.forEach((a) => { a.update(0, 0); a.setShield(1); }); shake = Math.max(shake, 0.4);
        if (pt > 2.2) { phase = 'fall'; pt = 0; hud.battle.set({ msg: cfg.lines?.fall ?? 'The wall breaks.', meter: null, key: '', tone: 'bad' }); shake = 1.2; }
      } else if (phase === 'fall') {
        const k = sm(pt / 2.4); allies.forEach((a, i) => { a.root.rotation.x = -k * (1.35 + (i % 3) * 0.1); a.root.position.y = -k * 0.55; });
        ex.fig.root.rotation.x = -k * 1.4; ex.fig.root.position.y = -k * 0.5;
        enemies.forEach((e) => e.update(dt, 0));
        if (pt > 6) { finish(); return; }
      } else if (phase === 'rout') {
        enemies.forEach((e) => { e.root.rotation.y = yawOut; e.root.position.addScaledVector(out, 7 * dt); e.update(dt, 7); e.setShield(0); });
        standard.root.position.addScaledVector(out, 6 * dt); archers.forEach((a) => a.root.position.addScaledVector(out, 6 * dt));
        allies.forEach((a) => { a.armR.rotation.x = -2.6 + Math.sin(pt * 6) * 0.2; a.update(0, 0); a.armR.rotation.x = -2.6 + Math.sin(pt * 6 + 1) * 0.2; });
        if (pt > 4.5) { finish(); return; }
      }
      // camera
      if (phase === 'intro') {
        const k = sm((pt - 2.2) / 3.6); A.copy(lineC).addScaledVector(out, 9).addScaledVector(t, 15).setY(7.5); LA.copy(g).addScaledVector(out, 24).setY(1.2); camMain(B); lookMain(LB);
        camPos.lerpVectors(A, B, k); camLook.lerpVectors(LA, LB, k);
      } else if (phase === 'fall') { const k = sm(pt / 5); camMain(A); A.addScaledVector(out, -k * 6).setY(2.5 + k * 9); camPos.copy(A); lookMain(camLook); camLook.y = 1.5 - k * 0.5; }
      else if (phase === 'rout') { const k = sm(pt / 4.5); camMain(A); A.addScaledVector(t, k * 9).addScaledVector(out, k * 4).setY(2.5 + k * 1.5); camPos.copy(A); lookMain(camLook); camLook.addScaledVector(out, k * 4); }
      else { camMain(camPos); lookMain(camLook); }
      camPos.x += (Math.random() - 0.5) * shake * 0.35; camPos.y += (Math.random() - 0.5) * shake * 0.25; camPos.z += (Math.random() - 0.5) * shake * 0.35;
      ex.camera.position.copy(camPos); ex.camera.lookAt(camLook);
    };
    ex.setCinematic(frame);

    function finish() {
      ex.setCinematic(null); hud.battle.hide(); hud.root.classList.remove('battling'); actors.forEach((a) => scene.remove(a.root)); arrows.forEach((a) => scene.remove(a.m)); actors = []; arrows = [];
      ex.fig.root.rotation.x = 0; ex.fig.root.position.y = 0; ex.fig.setShield(0); ex.setFrozen(false); running = false; done = true; onFinish?.({ shielded, volleys, pushed });
    }
    start.abort = finish;
  }
  return { start, isRunning: () => running, isDone: () => done };
}
