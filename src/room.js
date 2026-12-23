// One call. It passes messages between the caller and one phone, and keeps none of them.
// The same code runs on this laptop (same Wi-Fi) and on the hosted relay.
export const ID = /^[a-z0-9]{10,24}$/;
const BIGGEST = 16384;

export class Room {
  caller = null; phone = null; key = null; hello = null; count = 0; since = 0;

  // side: { send(data), close(code, reason) }
  enter(side, { as, key, now = Date.now() }) {
    if (as === 'caller') {
      if (!key || (this.key && key !== this.key)) { side.close(4003, 'not your call'); return false; }
      this.key = key;
      if (this.caller) this.caller.close(4001, 'opened somewhere else');
      this.caller = side; this.tell(this.phone, { type: 'caller', here: true }); this.tell(side, { type: 'phone', here: !!this.phone });
    } else {
      if (this.phone) this.phone.close(4001, 'opened somewhere else');
      this.phone = side;
      if (this.hello) side.send(this.hello);
      this.tell(side, { type: 'caller', here: !!this.caller }); this.tell(this.caller, { type: 'phone', here: true });
    }
    this.touched = now;
    return true;
  }

  message(side, data, now = Date.now()) {
    const size = typeof data === 'string' ? data.length : data.byteLength;
    if (size > BIGGEST) return side.close(4009, 'too big');
    if (now - this.since > 1000) { this.since = now; this.count = 0; }
    if (++this.count > 120) return;                                  // far more than a call ever needs
    this.touched = now;
    if (side === this.caller) {
      if (typeof data === 'string') {
        if (data === 'ping') return side.send('pong');
        if (data.includes('"hello"')) this.hello = data;
        if (data.includes('"bye"')) this.hello = null;
      }
      this.phone?.send(data);
    } else if (side === this.phone) {
      if (data === 'ping') return side.send('pong');
      this.caller?.send(data);
    }
  }

  leave(side) {
    if (side === this.caller) { this.caller = null; this.tell(this.phone, { type: 'caller', here: false }); }
    else if (side === this.phone) { this.phone = null; this.tell(this.caller, { type: 'phone', here: false }); }
  }
  get empty() { return !this.caller && !this.phone; }
  tell(side, message) { side?.send(JSON.stringify(message)); }
}

export const isMinute = (bytes) => bytes.length > 20 && bytes.length < 400_000 && bytes[0] === 83 && bytes[1] === 72 && bytes[2] === 49;
export const newId = (length = 14) => Array.from(crypto.getRandomValues(new Uint8Array(length)), (b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
export const HEADERS = {
  'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex',
};
