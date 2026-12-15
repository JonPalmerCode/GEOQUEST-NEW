// Input layer adapted from Dead Weight: devices write into one state object, gameplay only reads it.
const KEYMAP = { KeyE: 'interact', KeyG: 'globe', KeyM: 'map', KeyH: 'hint', KeyJ: 'journal', KeyF: 'sound', Space: 'action' };

export class Input {
  constructor(canvas) {
    this.canvas = canvas; this.keys = new Set(); this.enabled = true;
    this.move = { x: 0, y: 0 }; this.sprint = false; this.look = { x: 0, y: 0 }; this.zoom = 0; this.pressed = new Set(); this.drag = false;
    this._h = []; this.userFreed = false;
    const on = (t, e, f, o) => { t.addEventListener(e, f, o); this._h.push([t, e, f, o]); };
    on(window, 'keydown', (e) => {
      if (!this.enabled) return;
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      if (!e.repeat) { this.keys.add(e.code); const a = KEYMAP[e.code]; if (a) this.pressed.add(a); }
    });
    // always-on mouse look: lock the pointer on the first key press or click; Esc frees it until you click the game again
    const grab = () => { if (this.enabled && !this.userFreed && document.pointerLockElement !== canvas) { try { const r = canvas.requestPointerLock?.(); r?.catch?.(() => {}); } catch { /* not allowed yet */ } } };
    on(window, 'keydown', (e) => { if (e.code !== 'Escape') grab(); });
    on(window, 'click', grab);
    on(document, 'pointerlockchange', () => { if (document.pointerLockElement !== canvas && this.enabled) this.userFreed = true; });
    on(window, 'keyup', (e) => this.keys.delete(e.code));
    on(window, 'blur', () => this.keys.clear());
    on(canvas, 'mousedown', (e) => {
      if (!this.enabled) return;
      if (e.button === 2) this.pressed.add('interact');
      else if (e.button === 0) { this.drag = true; this.userFreed = false; if (document.pointerLockElement !== canvas) { try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch { /* ignore */ } } }
    });
    on(window, 'mouseup', (e) => { if (e.button === 0) this.drag = false; });
    on(window, 'mousemove', (e) => { if (!this.enabled) return; if (document.pointerLockElement === canvas || this.drag || e.target === canvas) { this.look.x += e.movementX; this.look.y += e.movementY; } });
    on(canvas, 'contextmenu', (e) => e.preventDefault());
    on(canvas, 'wheel', (e) => { e.preventDefault(); this.zoom += Math.sign(e.deltaY); }, { passive: false });
  }
  get locked() { return document.pointerLockElement === this.canvas; }
  setEnabled(v) { this.enabled = v; if (!v) { this.keys.clear(); this.drag = false; if (document.pointerLockElement) document.exitPointerLock?.(); } }
  poll() {
    const k = this.keys;
    this.move.x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    this.move.y = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    this.sprint = k.has('ShiftLeft') || k.has('ShiftRight');
  }
  was(a) { return this.pressed.has(a); }
  endFrame() { this.pressed.clear(); this.look.x = 0; this.look.y = 0; this.zoom = 0; }
  dispose() { this._h.forEach(([t, e, f, o]) => t.removeEventListener(e, f, o)); if (document.pointerLockElement === this.canvas) document.exitPointerLock?.(); }
}
