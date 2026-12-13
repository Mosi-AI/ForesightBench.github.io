// Shared by the OD4 Playground and the homepage challenge. Distances in metres.
export const floor = .035;
export const radius = .01;
export const start = floor + (.16 + .225) / 2 + radius;
export const gap = (.034 + .055) / 2; // Half the opening between the wooden shelves.
export const z = .065;

export const track = .18;
export const lip = .03;
export const wall = .006;
const omega = 2 * Math.PI / 3.25;
const gravity = 9.81;
const delay = .12;
const step = 1 / 250;
export const rate = .78;
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const trayAt = time => track * Math.sin(omega * time + Math.PI);
const speedAt = time => track * omega * Math.cos(omega * time + Math.PI);

export class MovingTray {
  constructor(level = 2) {
    this.half = level === 0 ? .05 : .03;
    this.dropX = level === 2 ? 0 : track;
    this.reset();
  }

  reset() {
    this.time = 0;
    this.pending = 0;
    this.trayX = trayAt(0);
    this.x = track;
    this.y = start;
    this.vx = 0;
    this.vy = 0;
    this.releasedAt = null;
    this.inside = false;
    this.held = 0;
    this.result = null;
  }

  get released() {
    return this.releasedAt !== null;
  }

  get aligned() {
    return Math.abs(this.x - this.dropX) <= .006;
  }

  get arrivalOffset() {
    const flight = Math.sqrt(2 * (start - radius - floor) / gravity);
    return trayAt(this.time + delay + flight) - this.dropX;
  }

  get open() {
    if (!this.released) return 0;
    const t = Math.min(1, (this.time - this.releasedAt) / delay);
    return t * t * (3 - 2 * t);
  }

  carry(x) {
    if (!this.released) this.x = Math.abs(x) < .015 ? 0 : clamp(x, -.2, .22);
  }

  release() {
    if (this.released || !this.aligned) return false;
    this.releasedAt = this.time;
    return true;
  }

  update(seconds) {
    if (this.result) return;
    this.pending += seconds * rate;
    while (!this.result && this.pending >= step) {
      this.pending -= step;
      this.advance(step);
    }
  }

  // The Playground already supplies fixed steps. The homepage uses update().
  advance(dt) {
    this.time += dt;
    this.trayX = trayAt(this.time);
    if (!this.released || this.time - this.releasedAt < delay) return;
    if (this.inside) return this.rideTray(dt, this.time);
    // Resolve the fast descent at 1 ms intervals near the thin lip.
    const n = this.y < floor + lip + 2 * radius ? 4 : 1;
    for (let i = 1; i <= n && !this.result; i++) {
      const t = this.time - (n - i) * dt / n;
      this.trayX = trayAt(t);
      if (this.inside) this.rideTray(dt / n, t);
      else this.fall(dt / n, t);
    }
  }

  fall(dt, t) {
    this.x += this.vx * dt;
    this.y += dt * (this.vy - .5 * gravity * dt);
    this.vy -= dt * gravity;
    const dx = this.x - this.trayX, side = Math.sign(dx);
    const inset = this.half - Math.abs(dx);
    const above = Math.max(0, this.y - floor - lip);
    // Distance to the closest point on the wall in the ball's plane of motion.
    const gap = Math.max(0, inset, -inset - wall);
    const distance = Math.hypot(gap, above);
    if (distance < radius) {
      if (inset <= 0) {
        // A true miss stops on top of the lip or outside the tray, never in it.
        if (above > 0) this.y = floor + lip + Math.sqrt(radius ** 2 - gap ** 2);
        else this.x = this.trayX + side * (this.half + wall + radius);
        this.result = 'rim';
        return;
      }
      // Inner contacts deflect the ball back into the opening. Resolve in
      // the moving wall's frame, then let gravity take it down to the floor.
      const nx = -side * inset / distance, ny = above / distance;
      this.x += nx * (radius - distance);
      this.y += ny * (radius - distance);
      const closing = (this.vx - speedAt(t)) * nx + this.vy * ny;
      if (closing < 0) {
        this.vx -= 1.02 * closing * nx;
        this.vy -= 1.02 * closing * ny;
      }
    }
    if (this.y <= floor + radius && Math.abs(this.x - this.trayX) <= this.half - radius + 1e-7) {
      this.inside = true;
      this.y = floor + radius;
      this.vy = 0;
    } else if (this.y <= .023 + radius) {
      this.y = .023 + radius;
      this.result = 'rail';
    }
  }

  rideTray(dt, t) {
    // Floor friction carries the ball along. The shallow walls absorb impacts.
    const half = this.half;
    const speed = speedAt(t);
    const friction = gravity * .6 * dt;
    this.vx += clamp(speed - this.vx, -friction, friction);
    this.x += this.vx * dt;
    const dx = this.x - this.trayX;
    if (Math.abs(dx) > half - radius) {
      this.x = this.trayX + Math.sign(dx) * (half - radius);
      this.vx = speed - .02 * (this.vx - speed);
    }
    const supported = Math.abs(this.x - this.trayX) <= half - radius + 1e-7 &&
      this.y === floor + radius;
    this.held = supported ? this.held + dt : 0;
    if (this.held >= .5) this.result = 'hit';
  }
}
