/**
 * A cross-plane V8, one cylinder at a time, on the audio thread.
 *
 * Firing order 1-8-4-3-6-5-7-2. The engine fires evenly every 90 degrees, but
 * each side's exhaust hears gaps of 270, 180, 90 and 180: that limp is the burble.
 */
const BANK = [0, 1, 1, 0, 1, 0, 0, 1];
const TAU = Math.PI * 2;

/** The pressure behind an opening valve: up like a shot, away like a breath. Looked up, not worked out. */
const BLOW = Float32Array.from({ length: 1200 }, (_, i) => (i / 50) * Math.exp(1 - i / 50));
const SWEEP = Float32Array.from({ length: 331 }, (_, i) => (i < 220 ? 0.2 * Math.sin((i / 220) * Math.PI) : 0));
const soft = (x) => (x > 3 ? 1 : x < -3 ? -1 : (x * (27 + x * x)) / (27 + 9 * x * x));

/** Second-order peak or band, tuned once. */
class Peak {
  constructor(hz, q, gain) {
    const w = (TAU * hz) / sampleRate;
    const a = Math.sin(w) / (2 * q);
    this.b = (a / (1 + a)) * gain;
    this.c = (-2 * Math.cos(w)) / (1 + a);
    this.d = (1 - a) / (1 + a);
    this.x1 = this.x2 = this.y1 = this.y2 = 0;
  }
  run(x) {
    const y = this.b * (x - this.x2) - this.c * this.y1 - this.d * this.y2;
    this.x2 = this.x1;
    this.x1 = x;
    this.y2 = this.y1;
    this.y1 = y;
    return y;
  }
}

/** One side: headers, pipe and silencer. The pipe is open at the far end, so each pulse comes back upside down. */
class Pipe {
  constructor(metres, boxes) {
    this.len = Math.round((2 * metres * sampleRate) / 520);
    this.line = new Float32Array(this.len);
    this.at = 0;
    this.back = 0;
    [this.b0, this.b1, this.b2, this.b3] = boxes.map((b) => new Peak(...b));
    this.slow = 0;
    this.top = 0;
  }
  run(x, load) {
    const echo = this.line[this.at];
    this.back += (echo - this.back) * 0.4;
    const p = x - this.back * (0.36 + 0.2 * load);
    this.line[this.at] = p;
    this.at = this.at + 1 === this.len ? 0 : this.at + 1;
    // Sound is the change in flow, not the flow.
    this.slow += (p - this.slow) * 0.034;
    const s = p - this.slow;
    let y = s * 0.55 + this.b0.run(s) + this.b1.run(s) + this.b2.run(s) + this.b3.run(s);
    // Closed throttle sounds like it is in the next room.
    this.top += (y - this.top) * (0.17 + 0.5 * load);
    return this.top;
  }
}

class V8 extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: "rpm", defaultValue: 820, minValue: 300, maxValue: 9000, automationRate: "k-rate" },
      { name: "load", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "k-rate" },
      { name: "on", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "k-rate" },
      { name: "boost", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "k-rate" },
    ];
  }

  constructor() {
    super();
    this.crank = 0;
    this.next = 0;
    this.age = new Float32Array(8).fill(999);
    this.amp = new Float32Array(8);
    // No two cylinders breathe alike.
    this.trim = Float32Array.from([1, 0.8, 1.12, 0.87, 1.07, 0.76, 1.17, 0.92]);
    this.pipes = [
      new Pipe(1.5, [[118, 0.9, 1.9], [236, 1.8, 1.5], [520, 2.4, 0.9], [1250, 1.8, 0.4]]),
      new Pipe(1.78, [[104, 0.9, 1.9], [208, 1.8, 1.5], [465, 2.4, 0.9], [1120, 1.8, 0.4]]),
    ];
    this.intake = new Peak(360, 1.1, 1);
    this.rpm = 820;
    this.load = 0;
    this.whine = 0;
    this.whineOn = 0;
    this.dc = [0, 0];
    this.seed = 1;
  }

  rand() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) | 0;
    return this.seed / 4294967296 + 0.5;
  }

  process(_, outputs, params) {
    // Parked: cost nothing.
    if (params.on[0] < 0.002) return true;
    const out = outputs[0];
    const left = out[0];
    const right = out[1] ?? left;
    const n = left.length;
    const rpmTo = params.rpm[0];
    const loadTo = params.load[0];
    const rpmStep = (rpmTo - this.rpm) / n;
    const loadStep = (loadTo - this.load) / n;
    const boost = params.boost[0];

    for (let i = 0; i < n; i++) {
      const rpm = (this.rpm += rpmStep);
      const load = (this.load += loadStep);
      const step = (rpm * 6) / sampleRate;
      this.crank += step;
      if (this.crank >= this.next) {
        const k = (this.next / 90) & 7;
        const lazy = Math.max(0, 1 - rpm / 2600);
        const over = load < 0.12 && rpm > 2300;
        // Uneven at idle, tidy under load, and gulping on a shut throttle.
        const wander = over ? 0.75 : 0.1 + 0.3 * lazy * (1 - load);
        this.amp[k] = this.trim[k] * (0.46 + 0.54 * load) * (1 + (this.rand() - 0.5) * 2 * wander) * (over && this.rand() > 0.9 ? 2.1 : 1);
        this.age[k] = (this.rand() * 5 - 2.5) * (0.4 + lazy);
        this.next += 90;
        if (this.next >= 720) {
          this.next -= 720;
          this.crank -= 720;
        }
      }
      let a = 0;
      let b = 0;
      const pace = 50 / (30 - 13 * load);
      const grit = 1 + (this.rand() - 0.5) * (0.14 + 0.4 * load);
      for (let k = 0; k < 8; k++) {
        const t = (this.age[k] += step);
        if (t < 0 || t > 330) continue;
        const e = this.amp[k] * (BLOW[(t * pace) | 0] + SWEEP[t | 0]);
        if (BANK[k]) b += e;
        else a += e;
      }
      a *= grit;
      b *= 2 - grit;
      // A crossover lets each side hear a little of the other.
      const l = this.pipes[0].run(a + b * 0.12, load);
      const r = this.pipes[1].run(b + a * 0.12, load);
      // All eight together, through the air box: the hard edge on top of the burble.
      const hard = this.intake.run((a + b) * 0.7) * load * Math.min(1, rpm / 5200) * 0.62;
      // The supercharger, only when you ask for it.
      this.whineOn += (boost - this.whineOn) * 0.00012;
      let blow = 0;
      if (this.whineOn > 0.002) {
        this.whine += (TAU * rpm * 11.8) / 60 / sampleRate;
        if (this.whine > TAU) this.whine -= TAU;
        blow = (Math.sin(this.whine) + 0.4 * Math.sin(this.whine * 2)) * this.whineOn * 0.075 * Math.min(1, rpm / 3500);
      }
      const drive = 2.3 + 0.5 * load;
      const yl = soft((l + hard) * drive) + blow;
      const yr = soft((r + hard) * drive) + blow;
      this.dc[0] += (yl - this.dc[0]) * 0.0035;
      this.dc[1] += (yr - this.dc[1]) * 0.0035;
      const wide = 0.2;
      const ol = yl - this.dc[0];
      const or = yr - this.dc[1];
      left[i] = (ol * (1 - wide) + or * wide) * 0.6;
      right[i] = (or * (1 - wide) + ol * wide) * 0.6;
    }
    this.rpm = rpmTo;
    this.load = loadTo;
    return true;
  }
}

registerProcessor("v8", V8);
