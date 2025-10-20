export class Poller {
  constructor({ baseDelayMs = 30_000, jitterMs = 30_000, maxDelayMs = 600_000, backoffFactor = 2, run, onError, onSchedule } = {}) {
    this.baseDelayMs = baseDelayMs;
    this.jitterMs = jitterMs;
    this.maxDelayMs = maxDelayMs;
    this.backoffFactor = backoffFactor;
    this.runFn = run;
    this.onError = onError;
    this.onSchedule = onSchedule;

    this.timer = null;
    this.delay = this._nextDelay();
    this.paused = false;
    this.running = false;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._tick();
  }

  pause() {
    this.paused = true;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    this._schedule(this.delay);
  }

  _nextDelay() {
    const jitter = Math.floor(Math.random() * this.jitterMs);
    return this.baseDelayMs + jitter;
  }

  _schedule(inMs) {
    if (this.paused) return;
    if (typeof this.onSchedule === 'function') this.onSchedule(inMs);
    this.timer = setTimeout(() => this._tick(), inMs);
  }

  async _tick() {
    if (this.paused) return;
    try {
      await this.runFn();
      this.delay = this._nextDelay();
    } catch (err) {
      if (this.onError) this.onError(err);
      // Exponential backoff
      this.delay = Math.min(this.maxDelayMs, Math.max(this.delay, this.baseDelayMs) * this.backoffFactor);
    } finally {
      this._schedule(this.delay);
    }
  }
}
