// OD4 Hard from ForesightBench-Web/src/tasks/od.js. Distances are in metres.
export const floor = .035;
export const radius = .01;
export const start = floor + (.16 + .225) / 2 + radius;
export const gap = (.034 + .055) / 2; // Half the opening between the wooden shelves.
export const z = .065;

const track = .18;
const half = .03; // Tray interior half-width.
const omega = 2 * Math.PI / 3.25;
const gravity = 9.81;
const delay = .12;
const step = 1 / 250;
const rate = .78;
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const trayAt = time => track * Math.sin(omega * time + Math.PI);

export class MovingTray {
  constructor() {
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
    return Math.abs(this.x) <= .006;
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
      this.time += step;
      this.trayX = trayAt(this.time);
      if (!this.released || this.time - this.releasedAt < delay) continue;
      if (this.inside) this.rideTray();
      else this.fall();
    }
  }

  fall() {
    this.y += step * (this.vy - .5 * gravity * step);
    this.vy -= step * gravity;
    const dx = Math.abs(this.x - this.trayX);
    const bottom = this.y - radius;
    if (bottom < floor + .03 && this.y + radius > floor &&
        dx > half - radius && dx < half + .006 + radius) {
      this.result = 'rim';
    } else if (bottom <= floor && dx <= half - radius && this.y >= floor) {
      this.inside = true;
      this.y = floor + radius;
    } else if (bottom <= .023) {
      this.result = 'rail';
    }
  }

  rideTray() {
    // Floor friction carries the ball along. The shallow walls absorb impacts.
    const speed = track * omega * Math.cos(omega * this.time + Math.PI);
    const friction = gravity * .6 * step;
    this.vx += clamp(speed - this.vx, -friction, friction);
    this.x += this.vx * step;
    const dx = this.x - this.trayX;
    if (Math.abs(dx) > half - radius) {
      this.x = this.trayX + Math.sign(dx) * (half - radius);
      this.vx = speed - .02 * (this.vx - speed);
    }
    const supported = Math.abs(this.x - this.trayX) <= half - radius + 1e-7 &&
      this.y === floor + radius;
    this.held = supported ? this.held + step : 0;
    if (this.held >= .5) this.result = 'hit';
  }
}
