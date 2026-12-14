export class InputController {
  constructor(elements, callbacks) {
    this.joystickZone = elements.joystickZone;
    this.joystickStick = elements.joystickStick;
    this.touchLookZone = elements.touchLookZone;
    this.btnInteract = elements.btnInteract;

    this.onInteract = callbacks.onInteract || (() => {});
    this.onPauseToggle = callbacks.onPauseToggle || (() => {});

    this.keys = new Set();
    this.joyVec = { x: 0, y: 0 };
    this.joyTouchId = null;
    this.joyCenter = { x: 0, y: 0 };
    this.maxJoyRadius = 38;

    this.lookTouchId = null;
    this.lastLookPos = { x: 0, y: 0 };
    this.lookDelta = { dx: 0, dy: 0 };
    this.mouseDragging = false;

    this.bindEvents();
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) e.preventDefault();
      if (e.repeat && (code === 'KeyE' || code === 'Enter' || code === 'Escape')) return;
      this.keys.add(code);
      if (code === 'KeyE' || code === 'Enter') {
        this.onInteract();
      } else if (code === 'Escape') {
        this.onPauseToggle();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    // Jika tab kehilangan fokus saat tombol gerak ditekan, jangan biarkan
    // karakter terus berjalan ketika pengguna kembali ke permainan.
    const clearInput = () => {
      this.keys.clear();
      this.joyTouchId = null;
      this.joyVec = { x: 0, y: 0 };
      this.lookTouchId = null;
      this.lookDelta = { dx: 0, dy: 0 };
      this.mouseDragging = false;
      if (this.joystickStick) this.joystickStick.style.transform = 'translate(0px, 0px)';
    };
    window.addEventListener('blur', clearInput);
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearInput(); });

    this.joystickZone?.addEventListener(
      'touchstart',
      (e) => {
        e.preventDefault();
        if (this.joyTouchId !== null) return;
        const t = e.changedTouches[0];
        this.joyTouchId = t.identifier;
        const rect = this.joystickZone.getBoundingClientRect();
        this.joyCenter = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2
        };
        this.updateJoystick(t.clientX, t.clientY);
      },
      { passive: false }
    );

    this.joystickZone?.addEventListener(
      'touchmove',
      (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) {
          if (t.identifier === this.joyTouchId) {
            this.updateJoystick(t.clientX, t.clientY);
          }
        }
      },
      { passive: false }
    );

    const endJoystick = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.joyTouchId) {
          this.joyTouchId = null;
          this.joyVec = { x: 0, y: 0 };
          this.joystickStick.style.transform = 'translate(0px, 0px)';
        }
      }
    };
    this.joystickZone?.addEventListener('touchend', endJoystick);
    this.joystickZone?.addEventListener('touchcancel', endJoystick);

    this.touchLookZone?.addEventListener(
      'touchstart',
      (e) => {
        if (this.lookTouchId !== null) return;
        const t = e.changedTouches[0];
        this.lookTouchId = t.identifier;
        this.lastLookPos = { x: t.clientX, y: t.clientY };
      },
      { passive: true }
    );

    this.touchLookZone?.addEventListener(
      'touchmove',
      (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) {
          if (t.identifier === this.lookTouchId) {
            this.lookDelta.dx += t.clientX - this.lastLookPos.x;
            this.lookDelta.dy += t.clientY - this.lastLookPos.y;
            this.lastLookPos = { x: t.clientX, y: t.clientY };
          }
        }
      },
      { passive: false }
    );

    const endLook = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.lookTouchId) {
          this.lookTouchId = null;
        }
      }
    };
    this.touchLookZone?.addEventListener('touchend', endLook);
    this.touchLookZone?.addEventListener('touchcancel', endLook);

    this.touchLookZone?.addEventListener('mousedown', (e) => {
      this.mouseDragging = true;
      this.lastLookPos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.mouseDragging) return;
      this.lookDelta.dx += (e.clientX - this.lastLookPos.x) * 1.15;
      this.lookDelta.dy += (e.clientY - this.lastLookPos.y) * 1.15;
      this.lastLookPos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => {
      this.mouseDragging = false;
    });

    this.btnInteract?.addEventListener('click', () => {
      this.onInteract();
    });
  }

  updateJoystick(clientX, clientY) {
    let dx = clientX - this.joyCenter.x;
    let dy = clientY - this.joyCenter.y;
    const dist = Math.hypot(dx, dy);

    if (dist > this.maxJoyRadius) {
      dx = (dx / dist) * this.maxJoyRadius;
      dy = (dy / dist) * this.maxJoyRadius;
    }

    this.joystickStick.style.transform = `translate(${dx}px, ${dy}px)`;
    this.joyVec.x = dx / this.maxJoyRadius;
    this.joyVec.y = dy / this.maxJoyRadius;
  }

  getMovementVector() {
    let forward = -this.joyVec.y;
    let right = this.joyVec.x;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) right += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) right -= 1;

    return { forward, right };
  }

  consumeLookDelta() {
    const out = { dx: this.lookDelta.dx, dy: this.lookDelta.dy };
    this.lookDelta.dx = 0;
    this.lookDelta.dy = 0;
    return out;
  }
}
