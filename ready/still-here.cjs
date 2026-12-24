var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key2 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "node_modules/ws/lib/constants.js"(exports2, module2) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
    var hasBlob = typeof Blob !== "undefined";
    if (hasBlob) BINARY_TYPES.push("blob");
    module2.exports = {
      BINARY_TYPES,
      CLOSE_TIMEOUT: 3e4,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: Symbol("kIsForOnEventAttribute"),
      kListener: Symbol("kListener"),
      kStatusCode: Symbol("status-code"),
      kWebSocket: Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "node_modules/ws/lib/buffer-util.js"(exports2, module2) {
    "use strict";
    var { websocketMask, websocketUnmask } = require("http");
    var {
      types: { isAnyArrayBuffer }
    } = require("util");
    var { EMPTY_BUFFER } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      const target = Buffer.allocUnsafe(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function concatSlow(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) {
        const buf = list[0];
        if (buf.length === buf.buffer.byteLength) return buf;
        const target2 = Buffer.allocUnsafeSlow(buf.length);
        target2.set(buf);
        return target2;
      }
      const target = Buffer.allocUnsafeSlow(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++) {
        output[offset + i] = source[i] ^ mask[i & 3];
      }
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] ^= mask[i & 3];
      }
    }
    function toArrayBuffer(buf) {
      if (buf.length === buf.buffer.byteLength) {
        return buf.buffer;
      }
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      toBuffer.readOnly = true;
      if (Buffer.isBuffer(data)) return data;
      let buf;
      if (isAnyArrayBuffer(data)) {
        buf = new FastBuffer(data);
      } else if (ArrayBuffer.isView(data)) {
        buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
      } else {
        buf = Buffer.from(data);
        toBuffer.readOnly = false;
      }
      return buf;
    }
    module2.exports = {
      concat,
      concatSlow,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (websocketMask) {
      module2.exports.mask = function(source, mask, output, offset, length) {
        if (length < 24) _mask(source, mask, output, offset, length);
        else websocketMask(source, mask, output, offset, length);
      };
      module2.exports.unmask = function(buffer, mask) {
        if (buffer.length < 24) _unmask(buffer, mask);
        else websocketUnmask(buffer, mask);
      };
    } else if (!process.env.WS_NO_BUFFER_UTIL) {
      try {
        const bufferUtil = require("bufferutil");
        module2.exports.mask = function(source, mask, output, offset, length) {
          if (length < 48) _mask(source, mask, output, offset, length);
          else bufferUtil.mask(source, mask, output, offset, length);
        };
        module2.exports.unmask = function(buffer, mask) {
          if (buffer.length < 32) _unmask(buffer, mask);
          else bufferUtil.unmask(buffer, mask);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "node_modules/ws/lib/limiter.js"(exports2, module2) {
    "use strict";
    var kDone = Symbol("kDone");
    var kRun = Symbol("kRun");
    var Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--;
          this[kRun]();
        };
        this.concurrency = concurrency || Infinity;
        this.jobs = [];
        this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job);
        this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending === this.concurrency) return;
        if (this.jobs.length) {
          const job = this.jobs.shift();
          this.pending++;
          job(this[kDone]);
        }
      }
    };
    module2.exports = Limiter;
  }
});

// node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "node_modules/ws/lib/permessage-deflate.js"(exports2, module2) {
    "use strict";
    var zlib = require("zlib");
    var bufferUtil = require_buffer_util();
    var Limiter = require_limiter();
    var { kStatusCode, NOOP } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    var TRAILER = Buffer.from([0, 0, 255, 255]);
    var kPerMessageDeflate = Symbol("permessage-deflate");
    var kTotalLength = Symbol("total-length");
    var kCallback = Symbol("callback");
    var kBuffers = Symbol("buffers");
    var windowBitsRegex = /^(?:[89]|1[0-5])$/;
    var zlibLimiter;
    var PerMessageDeflate2 = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {Boolean} [options.isServer=false] Create the instance in either
       *     server or client mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       */
      constructor(options) {
        this._options = options || {};
        this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
        this._maxPayload = this._options.maxPayload | 0;
        this._isServer = !!this._options.isServer;
        this._deflate = null;
        this._inflate = null;
        this.params = null;
        if (!zlibLimiter) {
          const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        const params = {};
        if (this._options.serverNoContextTakeover) {
          params.server_no_context_takeover = true;
        }
        if (this._options.clientNoContextTakeover) {
          params.client_no_context_takeover = true;
        }
        if (this._options.serverMaxWindowBits) {
          params.server_max_window_bits = this._options.serverMaxWindowBits;
        }
        if (this._options.clientMaxWindowBits) {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        } else if (this._options.clientMaxWindowBits == null) {
          params.client_max_window_bits = true;
        }
        return params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        configurations = this.normalizeParams(configurations);
        this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
        return this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate) {
          this._inflate.close();
          this._inflate = null;
        }
        if (this._deflate) {
          const callback = this._deflate[kCallback];
          this._deflate.close();
          this._deflate = null;
          if (callback) {
            callback(
              new Error(
                "The deflate stream was closed while data was being processed"
              )
            );
          }
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        const opts = this._options;
        const accepted = offers.find((params) => {
          if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && (typeof params.client_max_window_bits === "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)) {
            return false;
          }
          return true;
        });
        if (!accepted) {
          throw new Error("None of the extension offers can be accepted");
        }
        if (opts.serverNoContextTakeover) {
          accepted.server_no_context_takeover = true;
        }
        if (opts.clientNoContextTakeover) {
          accepted.client_no_context_takeover = true;
        }
        if (typeof opts.serverMaxWindowBits === "number") {
          accepted.server_max_window_bits = opts.serverMaxWindowBits;
        }
        if (typeof opts.clientMaxWindowBits === "number") {
          accepted.client_max_window_bits = opts.clientMaxWindowBits;
        } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
          delete accepted.client_max_window_bits;
        }
        return accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        if (response.length > 1) {
          throw new Error("Multiple extension negotiation responses");
        }
        const params = response[0];
        if (!params.client_no_context_takeover) {
          if (this._options.clientNoContextTakeover) {
            params.client_no_context_takeover = true;
          }
        } else if (this._options.clientNoContextTakeover === false) {
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        }
        if (this._options.serverNoContextTakeover && !params.server_no_context_takeover) {
          throw new Error('Missing parameter "server_no_context_takeover"');
        }
        if (!params.client_max_window_bits) {
          if (typeof this._options.clientMaxWindowBits === "number") {
            params.client_max_window_bits = this._options.clientMaxWindowBits;
          }
        } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        }
        if (typeof this._options.serverMaxWindowBits === "number" && (!params.server_max_window_bits || params.server_max_window_bits > this._options.serverMaxWindowBits)) {
          throw new Error('Missing or invalid parameter "server_max_window_bits"');
        }
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        configurations.forEach((params) => {
          Object.keys(params).forEach((key2) => {
            let value = params[key2];
            if (value.length > 1) {
              throw new Error(`Parameter "${key2}" must have only a single value`);
            }
            value = value[0];
            if (key2 === "client_max_window_bits") {
              if (value !== true) {
                if (!windowBitsRegex.test(value)) {
                  throw new TypeError(
                    `Invalid value for parameter "${key2}": ${value}`
                  );
                }
                value = +value;
              } else if (!this._isServer) {
                throw new TypeError(
                  `Invalid value for parameter "${key2}": ${value}`
                );
              }
            } else if (key2 === "server_max_window_bits") {
              if (!windowBitsRegex.test(value)) {
                throw new TypeError(
                  `Invalid value for parameter "${key2}": ${value}`
                );
              }
              value = +value;
            } else if (key2 === "client_no_context_takeover" || key2 === "server_no_context_takeover") {
              if (value !== true) {
                throw new TypeError(
                  `Invalid value for parameter "${key2}": ${value}`
                );
              }
            } else {
              throw new Error(`Unknown parameter "${key2}"`);
            }
            params[key2] = value;
          });
        });
        return configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        const endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          const key2 = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key2] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key2];
          this._inflate = zlib.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          });
          this._inflate[kPerMessageDeflate] = this;
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          this._inflate.on("error", inflateOnError);
          this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback;
        this._inflate.write(data);
        if (fin) this._inflate.write(TRAILER);
        this._inflate.flush(() => {
          if (!this._inflate) {
            return;
          }
          const concat = fin ? bufferUtil.concat : bufferUtil.concatSlow;
          const data2 = concat(this._inflate[kBuffers], this._inflate[kTotalLength]);
          if (this._inflate._readableState.endEmitted) {
            this._inflate.close();
            this._inflate = null;
          } else {
            this._inflate[kTotalLength] = 0;
            this._inflate[kBuffers] = [];
            if (fin && this.params[`${endpoint}_no_context_takeover`]) {
              this._inflate.reset();
            }
          }
          callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        const endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          const key2 = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key2] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key2];
          this._deflate = zlib.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          });
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback;
        this._deflate.write(data);
        this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
          if (!this._deflate) {
            return;
          }
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          if (fin) {
            data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
          }
          this._deflate[kCallback] = null;
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._deflate.reset();
          }
          callback(null, data2);
        });
      }
    };
    module2.exports = PerMessageDeflate2;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk);
      this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      this[kTotalLength] += chunk.length;
      if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this.removeListener("data", inflateOnData);
      this.removeListener("error", inflateOnError);
      this.on("error", NOOP);
      this.close();
      this[kPerMessageDeflate]._inflate = null;
      const err = new RangeError("Max payload size exceeded");
      err.code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
      err[kStatusCode] = 1009;
      this[kCallback](err);
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null;
      err[kStatusCode] = 1007;
      this[kCallback](err);
    }
  }
});

// node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "node_modules/ws/lib/validation.js"(exports2, module2) {
    "use strict";
    var { isUtf8 } = require("buffer");
    var { hasBlob } = require_constants();
    var tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code) {
      return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
    }
    function _isValidUTF8(buf) {
      const len = buf.length;
      let i = 0;
      while (i < len) {
        if ((buf[i] & 128) === 0) {
          i++;
        } else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
            return false;
          }
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160) {
            return false;
          }
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
            return false;
          }
          i += 4;
        } else {
          return false;
        }
      }
      return true;
    }
    function isBlob(value) {
      return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module2.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8) {
      module2.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    } else if (!process.env.WS_NO_UTF_8_VALIDATE) {
      try {
        const isValidUTF8 = require("utf-8-validate");
        module2.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "node_modules/ws/lib/receiver.js"(exports2, module2) {
    "use strict";
    var { Writable } = require("stream");
    var PerMessageDeflate2 = require_permessage_deflate();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants();
    var { concat, toArrayBuffer, unmask } = require_buffer_util();
    var { isValidStatusCode, isValidUTF8 } = require_validation();
    var FastBuffer = Buffer[Symbol.species];
    var GET_INFO = 0;
    var GET_PAYLOAD_LENGTH_16 = 1;
    var GET_PAYLOAD_LENGTH_64 = 2;
    var GET_MASK = 3;
    var GET_DATA = 4;
    var INFLATING = 5;
    var DEFER_EVENT = 6;
    var Receiver2 = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super();
        this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
        this._binaryType = options.binaryType || BINARY_TYPES[0];
        this._extensions = options.extensions || {};
        this._isServer = !!options.isServer;
        this._maxBufferedChunks = options.maxBufferedChunks | 0;
        this._maxFragments = options.maxFragments | 0;
        this._maxPayload = options.maxPayload | 0;
        this._skipUTF8Validation = !!options.skipUTF8Validation;
        this[kWebSocket] = void 0;
        this._bufferedBytes = 0;
        this._buffers = [];
        this._headIndex = 0;
        this._compressed = false;
        this._payloadLength = 0;
        this._mask = void 0;
        this._fragmented = 0;
        this._masked = false;
        this._fin = false;
        this._opcode = 0;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._numFragments = 0;
        this._fragments = [];
        this._errored = false;
        this._loop = false;
        this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._errored || this._opcode === 8 && this._state === GET_INFO) {
          cb();
          return;
        }
        if (this._maxBufferedChunks > 0 && this._buffers.length >= this._maxBufferedChunks) {
          cb(
            this.createError(
              RangeError,
              "Too many buffered chunks",
              false,
              1008,
              "WS_ERR_TOO_MANY_BUFFERED_PARTS"
            )
          );
          return;
        }
        this._bufferedBytes += chunk.length;
        this._buffers.push(chunk);
        this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n) {
        this._bufferedBytes -= n;
        const head = this._buffers[this._headIndex];
        if (n === head.length) {
          this._headIndex++;
          if (!this._fin && !this._compressed && this._state === GET_DATA && head.length !== head.buffer.byteLength) {
            const dst2 = Buffer.allocUnsafeSlow(n);
            dst2.set(head);
            return dst2;
          }
          return head;
        }
        if (n < head.length) {
          this._buffers[this._headIndex] = new FastBuffer(
            head.buffer,
            head.byteOffset + n,
            head.length - n
          );
          if (!this._fin && !this._compressed && this._state === GET_DATA) {
            const dst2 = Buffer.allocUnsafeSlow(n);
            dst2.set(new Uint8Array(head.buffer, head.byteOffset, n));
            return dst2;
          }
          return new FastBuffer(head.buffer, head.byteOffset, n);
        }
        let dst;
        if (!this._fin && !this._compressed && this._state === GET_DATA) {
          dst = Buffer.allocUnsafeSlow(n);
        } else {
          dst = Buffer.allocUnsafe(n);
        }
        do {
          const buf = this._buffers[this._headIndex];
          const offset = dst.length - n;
          if (n >= buf.length) {
            dst.set(buf, offset);
            this._headIndex++;
          } else {
            dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset);
            this._buffers[this._headIndex] = new FastBuffer(
              buf.buffer,
              buf.byteOffset + n,
              buf.length - n
            );
          }
          n -= buf.length;
        } while (n > 0);
        return dst;
      }
      /**
       * Flushes already consumed buffers.
       *
       * @private
       */
      flushConsumedBuffers() {
        if (this._headIndex === 0) return;
        this._buffers.splice(0, this._headIndex);
        this._headIndex = 0;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = true;
        do {
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this.flushConsumedBuffers();
              this._loop = false;
              return;
          }
        } while (this._loop);
        this.flushConsumedBuffers();
        if (!this._errored) cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        let buf = this._buffers[this._headIndex];
        if (buf.length > 2) {
          this._bufferedBytes -= 2;
          this._buffers[this._headIndex] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + 2,
            buf.length - 2
          );
        } else {
          buf = this.consume(2);
        }
        if ((buf[0] & 48) !== 0) {
          const error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        const compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate2.extensionName]) {
          const error = this.createError(
            RangeError,
            "RSV1 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        this._fin = (buf[0] & 128) === 128;
        this._opcode = buf[0] & 15;
        this._payloadLength = buf[1] & 127;
        if (this._opcode === 0) {
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            const error = this.createError(
              RangeError,
              "invalid opcode 0",
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            const error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            const error = this.createError(
              RangeError,
              "FIN must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            const error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              true,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          const error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            true,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
        this._masked = (buf[1] & 128) === 128;
        if (this._isServer) {
          if (!this._masked) {
            const error = this.createError(
              RangeError,
              "MASK must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          const error = this.createError(
            RangeError,
            "MASK must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
        else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
        else this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0);
        this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = false;
          return;
        }
        const buf = this.consume(8);
        const num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 53 - 32) - 1) {
          const error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            false,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
        this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8) {
          this._totalPayloadLength += this._payloadLength;
          if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
            const error = this.createError(
              RangeError,
              "Max payload size exceeded",
              false,
              1009,
              "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
            );
            cb(error);
            return;
          }
        }
        if (this._masked) this._state = GET_MASK;
        else this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = false;
          return;
        }
        this._mask = this.consume(4);
        this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = false;
            return;
          }
          data = this.consume(this._payloadLength);
          if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
            unmask(data, this._mask);
          }
        }
        this._mask = void 0;
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
          const error = this.createError(
            RangeError,
            "Too many message fragments",
            false,
            1008,
            "WS_ERR_TOO_MANY_BUFFERED_PARTS"
          );
          cb(error);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING;
          this.decompress(data, cb);
          return;
        }
        if (data.length) {
          this._messageLength = this._totalPayloadLength;
          this._fragments.push(data);
        }
        this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        perMessageDeflate.decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            this._messageLength += buf.length;
            if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
              const error = this.createError(
                RangeError,
                "Max payload size exceeded",
                false,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb);
          if (this._state === GET_INFO) this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        const messageLength = this._messageLength;
        const fragments = this._fragments;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragmented = 0;
        this._numFragments = 0;
        this._fragments = [];
        if (this._opcode === 2) {
          let data;
          if (this._binaryType === "nodebuffer") {
            data = concat(fragments, messageLength);
          } else if (this._binaryType === "arraybuffer") {
            data = toArrayBuffer(concat(fragments, messageLength));
          } else if (this._binaryType === "blob") {
            data = new Blob(fragments);
          } else {
            data = fragments;
          }
          if (this._allowSynchronousEvents) {
            this.emit("message", data, true);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", data, true);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        } else {
          const buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              true,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          if (this._state === INFLATING || this._allowSynchronousEvents) {
            this.emit("message", buf, false);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", buf, false);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0) {
            this._loop = false;
            this.emit("conclude", 1005, EMPTY_BUFFER);
            this.end();
          } else {
            const code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              const error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                true,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            const buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              const error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                true,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = false;
            this.emit("conclude", code, buf);
            this.end();
          }
          this._state = GET_INFO;
          return;
        }
        if (this._allowSynchronousEvents) {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit(this._opcode === 9 ? "ping" : "pong", data);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message, prefix, statusCode, errorCode) {
        this._loop = false;
        this._errored = true;
        const err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        Error.captureStackTrace(err, this.createError);
        err.code = errorCode;
        err[kStatusCode] = statusCode;
        return err;
      }
    };
    module2.exports = Receiver2;
  }
});

// node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "node_modules/ws/lib/sender.js"(exports2, module2) {
    "use strict";
    var { Duplex } = require("stream");
    var { randomFillSync } = require("crypto");
    var {
      types: { isUint8Array }
    } = require("util");
    var PerMessageDeflate2 = require_permessage_deflate();
    var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
    var { isBlob, isValidStatusCode } = require_validation();
    var { mask: applyMask, toBuffer } = require_buffer_util();
    var kByteLength = Symbol("kByteLength");
    var maskBuffer = Buffer.alloc(4);
    var RANDOM_POOL_SIZE = 8 * 1024;
    var randomPool;
    var randomPoolPointer = RANDOM_POOL_SIZE;
    var DEFAULT = 0;
    var DEFLATING = 1;
    var GET_BLOB_DATA = 2;
    var Sender3 = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {};
        if (generateMask) {
          this._generateMask = generateMask;
          this._maskBuffer = Buffer.alloc(4);
        }
        this._socket = socket;
        this._firstFragment = true;
        this._compress = false;
        this._bufferedBytes = 0;
        this._queue = [];
        this._state = DEFAULT;
        this.onerror = NOOP;
        this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask;
        let merge = false;
        let offset = 2;
        let skipMasking = false;
        if (options.mask) {
          mask = options.maskBuffer || maskBuffer;
          if (options.generateMask) {
            options.generateMask(mask);
          } else {
            if (randomPoolPointer === RANDOM_POOL_SIZE) {
              if (randomPool === void 0) {
                randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
              }
              randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
              randomPoolPointer = 0;
            }
            mask[0] = randomPool[randomPoolPointer++];
            mask[1] = randomPool[randomPoolPointer++];
            mask[2] = randomPool[randomPoolPointer++];
            mask[3] = randomPool[randomPoolPointer++];
          }
          skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
          offset = 6;
        }
        let dataLength;
        if (typeof data === "string") {
          if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
            dataLength = options[kByteLength];
          } else {
            data = Buffer.from(data);
            dataLength = data.length;
          }
        } else {
          dataLength = data.length;
          merge = options.mask && options.readOnly && !skipMasking;
        }
        let payloadLength = dataLength;
        if (dataLength >= 65536) {
          offset += 8;
          payloadLength = 127;
        } else if (dataLength > 125) {
          offset += 2;
          payloadLength = 126;
        }
        const target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        target[0] = options.fin ? options.opcode | 128 : options.opcode;
        if (options.rsv1) target[0] |= 64;
        target[1] = payloadLength;
        if (payloadLength === 126) {
          target.writeUInt16BE(dataLength, 2);
        } else if (payloadLength === 127) {
          target[2] = target[3] = 0;
          target.writeUIntBE(dataLength, 4, 6);
        }
        if (!options.mask) {
          return dataLength ? [target, data] : [target];
        }
        target[1] |= 128;
        target[offset - 4] = mask[0];
        target[offset - 3] = mask[1];
        target[offset - 2] = mask[2];
        target[offset - 1] = mask[3];
        if (!dataLength) return [target];
        if (skipMasking) return [target, data];
        if (merge) {
          applyMask(data, mask, target, offset, dataLength);
          return [target];
        }
        applyMask(data, mask, data, 0, dataLength);
        return [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code, data, mask, cb) {
        let buf;
        if (code === void 0) {
          buf = EMPTY_BUFFER;
        } else if (typeof code !== "number" || !isValidStatusCode(code)) {
          throw new TypeError("First argument must be a valid error code number");
        } else if (data === void 0 || !data.length) {
          buf = Buffer.allocUnsafe(2);
          buf.writeUInt16BE(code, 0);
        } else {
          const length = Buffer.byteLength(data);
          if (length > 123) {
            throw new RangeError("The message must not be greater than 123 bytes");
          }
          buf = Buffer.allocUnsafe(2 + length);
          buf.writeUInt16BE(code, 0);
          if (typeof data === "string") {
            buf.write(data, 2);
          } else if (isUint8Array(data)) {
            buf.set(data, 2);
          } else {
            throw new TypeError("Second argument must be a string or a Uint8Array");
          }
        }
        const options = {
          [kByteLength]: buf.length,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: false,
          rsv1: false
        };
        if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, buf, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(buf, options), cb);
        }
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        let opcode = options.binary ? 2 : 1;
        let rsv1 = options.compress;
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (this._firstFragment) {
          this._firstFragment = false;
          if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
            rsv1 = byteLength >= perMessageDeflate._threshold;
          }
          this._compress = rsv1;
        } else {
          rsv1 = false;
          opcode = 0;
        }
        if (options.fin) this._firstFragment = true;
        const opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
          } else {
            this.getBlobData(data, this._compress, opts, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, this._compress, opts, cb]);
        } else {
          this.dispatch(data, this._compress, opts, cb);
        }
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength];
        this._state = GET_BLOB_DATA;
        blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          const data = toBuffer(arrayBuffer);
          if (!compress) {
            this._state = DEFAULT;
            this.sendFrame(_Sender.frame(data, options), cb);
            this.dequeue();
          } else {
            this.dispatch(data, compress, options, cb);
          }
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        this._bufferedBytes += options[kByteLength];
        this._state = DEFLATING;
        perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          this._state = DEFAULT;
          options.readOnly = false;
          this.sendFrame(_Sender.frame(buf, options), cb);
          this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        while (this._state === DEFAULT && this._queue.length) {
          const params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength];
          Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength];
        this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        if (list.length === 2) {
          this._socket.cork();
          this._socket.write(list[0]);
          this._socket.write(list[1], cb);
          this._socket.uncork();
        } else {
          this._socket.write(list[0], cb);
        }
      }
    };
    module2.exports = Sender3;
    function callCallbacks(sender, err, cb) {
      if (typeof cb === "function") cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        const params = sender._queue[i];
        const callback = params[params.length - 1];
        if (typeof callback === "function") callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb);
      sender.onerror(err);
    }
  }
});

// node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "node_modules/ws/lib/event-target.js"(exports2, module2) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants();
    var kCode = Symbol("kCode");
    var kData = Symbol("kData");
    var kError = Symbol("kError");
    var kMessage = Symbol("kMessage");
    var kReason = Symbol("kReason");
    var kTarget = Symbol("kTarget");
    var kType = Symbol("kType");
    var kWasClean = Symbol("kWasClean");
    var Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null;
        this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: true });
    Object.defineProperty(Event.prototype, "type", { enumerable: true });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type);
        this[kCode] = options.code === void 0 ? 0 : options.code;
        this[kReason] = options.reason === void 0 ? "" : options.reason;
        this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type);
        this[kError] = options.error === void 0 ? null : options.error;
        this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type);
        this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (const listener of this.listeners(type)) {
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            return;
          }
        }
        let wrapper;
        if (type === "message") {
          wrapper = function onMessage(data, isBinary) {
            const event2 = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event2[kTarget] = this;
            callListener(handler, this, event2);
          };
        } else if (type === "close") {
          wrapper = function onClose(code, message) {
            const event2 = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event2[kTarget] = this;
            callListener(handler, this, event2);
          };
        } else if (type === "error") {
          wrapper = function onError(error) {
            const event2 = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event2[kTarget] = this;
            callListener(handler, this, event2);
          };
        } else if (type === "open") {
          wrapper = function onOpen() {
            const event2 = new Event("open");
            event2[kTarget] = this;
            callListener(handler, this, event2);
          };
        } else {
          return;
        }
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
        wrapper[kListener] = handler;
        if (options.once) {
          this.once(type, wrapper);
        } else {
          this.on(type, wrapper);
        }
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (const listener of this.listeners(type)) {
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
        }
      }
    };
    module2.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event2) {
      if (typeof listener === "object" && listener.handleEvent) {
        listener.handleEvent.call(listener, event2);
      } else {
        listener.call(thisArg, event2);
      }
    }
  }
});

// node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "node_modules/ws/lib/extension.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function push(dest, name, elem) {
      if (dest[name] === void 0) dest[name] = [elem];
      else dest[name].push(elem);
    }
    function parse(header) {
      const offers = /* @__PURE__ */ Object.create(null);
      let params = /* @__PURE__ */ Object.create(null);
      let mustUnescape = false;
      let isEscaping = false;
      let inQuotes = false;
      let extensionName;
      let paramName;
      let start2 = -1;
      let code = -1;
      let end = -1;
      let i = 0;
      for (; i < header.length; i++) {
        code = header.charCodeAt(i);
        if (extensionName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start2 === -1) start2 = i;
          } else if (i !== 0 && (code === 32 || code === 9)) {
            if (end === -1 && start2 !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start2 === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            const name = header.slice(start2, end);
            if (code === 44) {
              push(offers, name, params);
              params = /* @__PURE__ */ Object.create(null);
            } else {
              extensionName = name;
            }
            start2 = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (paramName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start2 === -1) start2 = i;
          } else if (code === 32 || code === 9) {
            if (end === -1 && start2 !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start2 === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            push(params, header.slice(start2, end), true);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            start2 = end = -1;
          } else if (code === 61 && start2 !== -1 && end === -1) {
            paramName = header.slice(start2, i);
            start2 = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else {
          if (isEscaping) {
            if (tokenChars[code] !== 1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (start2 === -1) start2 = i;
            else if (!mustUnescape) mustUnescape = true;
            isEscaping = false;
          } else if (inQuotes) {
            if (tokenChars[code] === 1) {
              if (start2 === -1) start2 = i;
            } else if (code === 34 && start2 !== -1) {
              inQuotes = false;
              end = i;
            } else if (code === 92) {
              isEscaping = true;
            } else {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
          } else if (code === 34 && header.charCodeAt(i - 1) === 61) {
            inQuotes = true;
          } else if (end === -1 && tokenChars[code] === 1) {
            if (start2 === -1) start2 = i;
          } else if (start2 !== -1 && (code === 32 || code === 9)) {
            if (end === -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start2 === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            let value = header.slice(start2, end);
            if (mustUnescape) {
              value = value.replace(/\\/g, "");
              mustUnescape = false;
            }
            push(params, paramName, value);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            paramName = void 0;
            start2 = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        }
      }
      if (start2 === -1 || inQuotes || code === 32 || code === 9) {
        throw new SyntaxError("Unexpected end of input");
      }
      if (end === -1) end = i;
      const token = header.slice(start2, end);
      if (extensionName === void 0) {
        push(offers, token, params);
      } else {
        if (paramName === void 0) {
          push(params, token, true);
        } else if (mustUnescape) {
          push(params, paramName, token.replace(/\\/g, ""));
        } else {
          push(params, paramName, token);
        }
        push(offers, extensionName, params);
      }
      return offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension2) => {
        let configurations = extensions[extension2];
        if (!Array.isArray(configurations)) configurations = [configurations];
        return configurations.map((params) => {
          return [extension2].concat(
            Object.keys(params).map((k) => {
              let values = params[k];
              if (!Array.isArray(values)) values = [values];
              return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
            })
          ).join("; ");
        }).join(", ");
      }).join(", ");
    }
    module2.exports = { format, parse };
  }
});

// node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "node_modules/ws/lib/websocket.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var https = require("https");
    var http3 = require("http");
    var net = require("net");
    var querystring = require("querystring");
    var tls = require("tls");
    var { randomBytes, createHash } = require("crypto");
    var { Duplex, Readable } = require("stream");
    var { URL: URL2 } = require("url");
    var PerMessageDeflate2 = require_permessage_deflate();
    var Receiver2 = require_receiver();
    var Sender3 = require_sender();
    var { isBlob } = require_validation();
    var {
      BINARY_TYPES,
      CLOSE_TIMEOUT,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants();
    var {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target();
    var { format, parse } = require_extension();
    var { toBuffer } = require_buffer_util();
    var kAborted = Symbol("kAborted");
    var protocolVersions = [8, 13];
    var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
    var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
    var WebSocket3 = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address2, protocols, options) {
        super();
        this._binaryType = BINARY_TYPES[0];
        this._closeCode = 1006;
        this._closeFrameReceived = false;
        this._closeFrameSent = false;
        this._closeMessage = EMPTY_BUFFER;
        this._closeTimer = null;
        this._errorEmitted = false;
        this._extensions = {};
        this._paused = false;
        this._protocol = "";
        this._readyState = _WebSocket.CONNECTING;
        this._receiver = null;
        this._sender = null;
        this._socket = null;
        if (address2 !== null) {
          this._bufferedAmount = 0;
          this._isServer = false;
          this._redirects = 0;
          if (protocols === void 0) {
            if (!options || options.protocols === void 0) {
              protocols = [];
            } else if (Array.isArray(options.protocols)) {
              protocols = options.protocols;
            } else {
              protocols = [options.protocols];
            }
          } else if (!Array.isArray(protocols)) {
            if (typeof protocols === "object" && protocols !== null) {
              options = protocols;
              if (options.protocols === void 0) {
                protocols = [];
              } else if (Array.isArray(options.protocols)) {
                protocols = options.protocols;
              } else {
                protocols = [options.protocols];
              }
            } else {
              protocols = [protocols];
            }
          }
          options = initAsClient(this, address2, protocols, options);
        } else {
          this._isServer = true;
        }
        if (options.autoPong) {
          this._autoPong = true;
          this._autoPongComplete = () => autoPongComplete(this);
          this._pendingAutoPongs = 0;
          this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0;
        }
        this._closeTimeout = options.closeTimeout;
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        if (!BINARY_TYPES.includes(type)) return;
        this._binaryType = type;
        if (this._receiver) this._receiver._binaryType = type;
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        if (!this._socket) return this._bufferedAmount;
        return this._socket._writableState.length + this._sender._bufferedBytes;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        const receiver = new Receiver2({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxBufferedChunks: options.maxBufferedChunks,
          maxFragments: options.maxFragments,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        });
        const sender = new Sender3(socket, this._extensions, options.generateMask);
        this._receiver = receiver;
        this._sender = sender;
        this._socket = socket;
        receiver[kWebSocket] = this;
        sender[kWebSocket] = this;
        socket[kWebSocket] = this;
        receiver.on("conclude", receiverOnConclude);
        receiver.on("drain", receiverOnDrain);
        receiver.on("error", receiverOnError);
        receiver.on("message", receiverOnMessage);
        receiver.on("ping", receiverOnPing);
        receiver.on("pong", receiverOnPong);
        sender.onerror = senderOnError;
        if (socket.setTimeout) socket.setTimeout(0);
        if (socket.setNoDelay) socket.setNoDelay();
        if (head.length > 0) socket.unshift(head);
        socket.on("close", socketOnClose);
        socket.on("data", socketOnData);
        socket.on("end", socketOnEnd);
        socket.on("error", socketOnError);
        this._readyState = _WebSocket.OPEN;
        this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED;
          this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        if (this._extensions[PerMessageDeflate2.extensionName]) {
          this._extensions[PerMessageDeflate2.extensionName].cleanup();
        }
        this._receiver.removeAllListeners();
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code, data) {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this.readyState === _WebSocket.CLOSING) {
          if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
            this._socket.end();
          }
          return;
        }
        this._sender.close(code, data, !this._isServer, (err) => {
          if (err) return;
          this._closeFrameSent = true;
          if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
            this._socket.end();
          }
        });
        this._readyState = _WebSocket.CLOSING;
        setCloseTimer(this);
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = true;
        this._socket.pause();
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = false;
        if (!this._receiver._writableState.needDrain) this._socket.resume();
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof options === "function") {
          cb = options;
          options = {};
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        const opts = {
          binary: typeof data !== "string",
          mask: !this._isServer,
          compress: true,
          fin: true,
          ...options
        };
        if (!this._extensions[PerMessageDeflate2.extensionName]) {
          opts.compress = false;
        }
        this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this._socket) {
          this._readyState = _WebSocket.CLOSING;
          this._socket.destroy();
        }
      }
    };
    Object.defineProperty(WebSocket3, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket3.prototype, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket3, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket3.prototype, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket3, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket3.prototype, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket3, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket3.prototype, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket3.prototype, property, { enumerable: true });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket3.prototype, `on${method}`, {
        enumerable: true,
        get() {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) return listener[kListener];
          }
          return null;
        },
        set(handler) {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          }
          if (typeof handler !== "function") return;
          this.addEventListener(method, handler, {
            [kForOnEventAttribute]: true
          });
        }
      });
    });
    WebSocket3.prototype.addEventListener = addEventListener;
    WebSocket3.prototype.removeEventListener = removeEventListener;
    module2.exports = WebSocket3;
    function initAsClient(websocket, address2, protocols, options) {
      const opts = {
        allowSynchronousEvents: true,
        autoPong: true,
        closeTimeout: CLOSE_TIMEOUT,
        protocolVersion: protocolVersions[1],
        maxBufferedChunks: 256 * 1024,
        maxFragments: 16 * 1024,
        maxPayload: 100 * 1024 * 1024,
        maxPendingAutoPongs: 60,
        skipUTF8Validation: false,
        perMessageDeflate: true,
        followRedirects: false,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        protocols: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      if (!protocolVersions.includes(opts.protocolVersion)) {
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      }
      let parsedUrl;
      if (address2 instanceof URL2) {
        parsedUrl = address2;
      } else {
        try {
          parsedUrl = new URL2(address2);
        } catch {
          throw new SyntaxError(`Invalid URL: ${address2}`);
        }
      }
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        parsedUrl = new URL2(parsedUrl);
        parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:";
      }
      websocket._url = parsedUrl.href;
      const isSecure = parsedUrl.protocol === "wss:";
      const isIpcUrl = parsedUrl.protocol === "ws+unix:";
      let invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
        invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
      } else if (isIpcUrl && !parsedUrl.pathname) {
        invalidUrlMessage = "The URL's pathname is empty";
      } else if (parsedUrl.hash) {
        invalidUrlMessage = "The URL contains a fragment identifier";
      }
      if (invalidUrlMessage) {
        const err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0) {
          throw err;
        } else {
          emitErrorAndClose(websocket, err);
          return;
        }
      }
      const defaultPort = isSecure ? 443 : 80;
      const key2 = randomBytes(16).toString("base64");
      const request = isSecure ? https.request : http3.request;
      const protocolSet = /* @__PURE__ */ new Set();
      let perMessageDeflate;
      opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
      opts.defaultPort = opts.defaultPort || defaultPort;
      opts.port = parsedUrl.port || defaultPort;
      opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
      opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key2,
        Connection: "Upgrade",
        Upgrade: "websocket"
      };
      opts.path = parsedUrl.pathname + parsedUrl.search;
      opts.timeout = opts.handshakeTimeout;
      if (opts.perMessageDeflate) {
        perMessageDeflate = new PerMessageDeflate2({
          ...opts.perMessageDeflate,
          isServer: false,
          maxPayload: opts.maxPayload
        });
        opts.headers["Sec-WebSocket-Extensions"] = format({
          [PerMessageDeflate2.extensionName]: perMessageDeflate.offer()
        });
      }
      if (protocols.length) {
        for (const protocol of protocols) {
          if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          }
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin) {
        if (opts.protocolVersion < 13) {
          opts.headers["Sec-WebSocket-Origin"] = opts.origin;
        } else {
          opts.headers.Origin = opts.origin;
        }
      }
      if (parsedUrl.username || parsedUrl.password) {
        const username = querystring.unescape(parsedUrl.username);
        const password = querystring.unescape(parsedUrl.password);
        opts.auth = `${username}:${password}`;
      }
      if (isIpcUrl) {
        const i = opts.path.indexOf(":");
        if (i === -1) {
          opts.socketPath = opts.path;
          opts.path = "";
        } else {
          opts.socketPath = opts.path.slice(0, i);
          opts.path = opts.path.slice(i + 1);
        }
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl;
          websocket._originalSecure = isSecure;
          websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          const headers = options && options.headers;
          options = { ...options, headers: {} };
          if (headers) {
            for (const [key3, value] of Object.entries(headers)) {
              options.headers[key3.toLowerCase()] = value;
            }
          }
        } else if (websocket.listenerCount("redirect") === 0) {
          const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
          if (!isSameHost || websocket._originalSecure && !isSecure) {
            delete opts.headers.authorization;
            delete opts.headers.cookie;
            if (!isSameHost) delete opts.headers.host;
            opts.auth = void 0;
          }
        }
        if (opts.auth && !options.headers.authorization) {
          options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
        }
        try {
          req = websocket._req = request(opts);
        } catch (err) {
          if (websocket._redirects === 0) throw err;
          emitErrorAndClose(websocket, err);
          return;
        }
        if (websocket._redirects) {
          websocket.emit("redirect", websocket.url, req);
        }
      } else {
        req = websocket._req = request(opts);
      }
      if (opts.timeout) {
        req.on("timeout", () => {
          abortHandshake(websocket, req, "Opening handshake has timed out");
        });
      }
      req.on("error", (err) => {
        if (req === null || req[kAborted]) return;
        req = websocket._req = null;
        emitErrorAndClose(websocket, err);
      });
      req.on("information", (info) => {
        if (req[kAborted]) return;
        abortHandshake(
          websocket,
          req,
          `Unexpected server response: ${info.statusCode}`
        );
      });
      req.on("response", (res) => {
        if (req[kAborted]) return;
        const location = res.headers.location;
        const statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL2(location, address2);
          } catch (e) {
            const err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else if (!websocket.emit("unexpected-response", req, res)) {
          abortHandshake(
            websocket,
            req,
            `Unexpected server response: ${res.statusCode}`
          );
        }
      });
      req.on("upgrade", (res, socket, head) => {
        if (req[kAborted]) return;
        websocket.emit("upgrade", res);
        if (websocket.readyState !== WebSocket3.CONNECTING) return;
        req = websocket._req = null;
        const upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        const digest = createHash("sha1").update(key2 + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        const serverProt = res.headers["sec-websocket-protocol"];
        let protError;
        if (serverProt !== void 0) {
          if (!protocolSet.size) {
            protError = "Server sent a subprotocol but none was requested";
          } else if (!protocolSet.has(serverProt)) {
            protError = "Server sent an invalid subprotocol";
          }
        } else if (protocolSet.size) {
          protError = "Server sent no subprotocol";
        }
        if (protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        if (serverProt) websocket._protocol = serverProt;
        const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            const message = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          const extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate2.extensionName) {
            const message = "Server indicated an extension that was not requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate2.extensionName]);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          websocket._extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxBufferedChunks: opts.maxBufferedChunks,
          maxFragments: opts.maxFragments,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      });
      if (opts.finishRequest) {
        opts.finishRequest(req, websocket);
      } else {
        req.end();
      }
      return opts;
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket3.CLOSING;
      websocket._errorEmitted = true;
      websocket.emit("error", err);
      websocket.emitClose();
    }
    function netConnect(options) {
      options.path = options.socketPath;
      return net.connect(options);
    }
    function tlsConnect(options) {
      options.path = void 0;
      if (!options.servername && options.servername !== "") {
        options.servername = net.isIP(options.host) ? "" : options.host;
      }
      return tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket3.CLOSING;
      const err = new Error(message);
      Error.captureStackTrace(err, abortHandshake);
      if (stream.setHeader) {
        stream[kAborted] = true;
        stream.abort();
        if (stream.socket && !stream.socket.destroyed) {
          stream.socket.destroy();
        }
        process.nextTick(emitErrorAndClose, websocket, err);
      } else {
        stream.destroy(err);
        stream.once("error", websocket.emit.bind(websocket, "error"));
        stream.once("close", websocket.emitClose.bind(websocket));
      }
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        const length = isBlob(data) ? data.size : toBuffer(data).length;
        if (websocket._socket) websocket._sender._bufferedBytes += length;
        else websocket._bufferedAmount += length;
      }
      if (cb) {
        const err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      const websocket = this[kWebSocket];
      websocket._closeFrameReceived = true;
      websocket._closeCode = code;
      if (reason.length === 0) {
        websocket._closeMessage = EMPTY_BUFFER;
      } else {
        websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length);
        websocket._closeMessage.set(reason);
      }
      if (websocket._socket[kWebSocket] === void 0) return;
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      if (code === 1005) websocket.close();
      else websocket.close(code, reason);
    }
    function receiverOnDrain() {
      const websocket = this[kWebSocket];
      if (!websocket.isPaused) websocket._socket.resume();
    }
    function receiverOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket._socket[kWebSocket] !== void 0) {
        websocket._socket.removeListener("data", socketOnData);
        process.nextTick(resume, websocket._socket);
        websocket.close(err[kStatusCode]);
      }
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      const websocket = this[kWebSocket];
      if (websocket._autoPong && websocket.readyState === WebSocket3.OPEN) {
        if (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs) {
          websocket.terminate();
        } else {
          websocket._pendingAutoPongs++;
          websocket.pong(data, !this._isServer, websocket._autoPongComplete);
        }
      }
      websocket.emit("ping", data);
    }
    function autoPongComplete(websocket) {
      websocket._pendingAutoPongs--;
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket.readyState === WebSocket3.CLOSED) return;
      if (websocket.readyState === WebSocket3.OPEN) {
        websocket._readyState = WebSocket3.CLOSING;
        setCloseTimer(websocket);
      }
      this._socket.end();
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        websocket._closeTimeout
      );
    }
    function socketOnClose() {
      const websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose);
      this.removeListener("data", socketOnData);
      this.removeListener("end", socketOnEnd);
      websocket._readyState = WebSocket3.CLOSING;
      if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
        const chunk = this.read(this._readableState.length);
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end();
      this[kWebSocket] = void 0;
      clearTimeout(websocket._closeTimer);
      if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
        websocket.emitClose();
      } else {
        websocket._receiver.on("error", receiverOnFinish);
        websocket._receiver.on("finish", receiverOnFinish);
      }
    }
    function socketOnData(chunk) {
      if (!this[kWebSocket]._receiver.write(chunk)) {
        this.pause();
      }
    }
    function socketOnEnd() {
      const websocket = this[kWebSocket];
      websocket._readyState = WebSocket3.CLOSING;
      websocket._receiver.end();
      this.end();
    }
    function socketOnError() {
      const websocket = this[kWebSocket];
      this.removeListener("error", socketOnError);
      this.on("error", NOOP);
      if (websocket) {
        websocket._readyState = WebSocket3.CLOSING;
        this.destroy();
      }
    }
  }
});

// node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "node_modules/ws/lib/stream.js"(exports2, module2) {
    "use strict";
    var WebSocket3 = require_websocket();
    var { Duplex } = require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      if (!this.destroyed && this._writableState.finished) {
        this.destroy();
      }
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError);
      this.destroy();
      if (this.listenerCount("error") === 0) {
        this.emit("error", err);
      }
    }
    function createWebSocketStream2(ws2, options) {
      let terminateOnDestroy = true;
      const duplex = new Duplex({
        ...options,
        autoDestroy: false,
        emitClose: false,
        objectMode: false,
        writableObjectMode: false
      });
      ws2.on("message", function message(msg, isBinary) {
        const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        if (!duplex.push(data)) ws2.pause();
      });
      ws2.once("error", function error(err) {
        if (duplex.destroyed) return;
        terminateOnDestroy = false;
        duplex.destroy(err);
      });
      ws2.once("close", function close() {
        if (duplex.destroyed) return;
        duplex.push(null);
      });
      duplex._destroy = function(err, callback) {
        if (ws2.readyState === ws2.CLOSED) {
          callback(err);
          process.nextTick(emitClose, duplex);
          return;
        }
        let called = false;
        ws2.once("error", function error(err2) {
          called = true;
          callback(err2);
        });
        ws2.once("close", function close() {
          if (!called) callback(err);
          process.nextTick(emitClose, duplex);
        });
        if (terminateOnDestroy) ws2.terminate();
      };
      duplex._final = function(callback) {
        if (ws2.readyState === ws2.CONNECTING) {
          ws2.once("open", function open() {
            duplex._final(callback);
          });
          return;
        }
        if (ws2._socket === null) return;
        if (ws2._socket._writableState.finished) {
          callback();
          if (duplex._readableState.endEmitted) duplex.destroy();
        } else {
          ws2._socket.once("finish", function finish() {
            callback();
          });
          ws2.close();
        }
      };
      duplex._read = function() {
        if (ws2.isPaused) ws2.resume();
      };
      duplex._write = function(chunk, encoding, callback) {
        if (ws2.readyState === ws2.CONNECTING) {
          ws2.once("open", function open() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws2.send(chunk, callback);
      };
      duplex.on("end", duplexOnEnd);
      duplex.on("error", duplexOnError);
      return duplex;
    }
    module2.exports = createWebSocketStream2;
  }
});

// node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "node_modules/ws/lib/subprotocol.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function parse(header) {
      const protocols = /* @__PURE__ */ new Set();
      let start2 = -1;
      let end = -1;
      let i = 0;
      for (i; i < header.length; i++) {
        const code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1) {
          if (start2 === -1) start2 = i;
        } else if (i !== 0 && (code === 32 || code === 9)) {
          if (end === -1 && start2 !== -1) end = i;
        } else if (code === 44) {
          if (start2 === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const protocol2 = header.slice(start2, end);
          if (protocols.has(protocol2)) {
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          }
          protocols.add(protocol2);
          start2 = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
      if (start2 === -1 || end !== -1) {
        throw new SyntaxError("Unexpected end of input");
      }
      const protocol = header.slice(start2, i);
      if (protocols.has(protocol)) {
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      }
      protocols.add(protocol);
      return protocols;
    }
    module2.exports = { parse };
  }
});

// node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "node_modules/ws/lib/websocket-server.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var http3 = require("http");
    var { Duplex } = require("stream");
    var { createHash } = require("crypto");
    var extension2 = require_extension();
    var PerMessageDeflate2 = require_permessage_deflate();
    var subprotocol2 = require_subprotocol();
    var WebSocket3 = require_websocket();
    var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
    var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
    var RUNNING = 0;
    var CLOSING = 1;
    var CLOSED = 2;
    var WebSocketServer2 = class extends EventEmitter {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Number} [options.closeTimeout=30000] Duration in milliseconds to
       *     wait for the closing handshake to finish after `websocket.close()` is
       *     called
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxBufferedChunks=262144] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=16384] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Number} [options.maxPendingAutoPongs=60] The maximum number of
       *     pending automatic pongs
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        super();
        options = {
          allowSynchronousEvents: true,
          autoPong: true,
          maxBufferedChunks: 256 * 1024,
          maxFragments: 16 * 1024,
          maxPayload: 100 * 1024 * 1024,
          maxPendingAutoPongs: 60,
          skipUTF8Validation: false,
          perMessageDeflate: false,
          handleProtocols: null,
          clientTracking: true,
          closeTimeout: CLOSE_TIMEOUT,
          verifyClient: null,
          noServer: false,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket: WebSocket3,
          ...options
        };
        if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        }
        if (options.port != null) {
          this._server = http3.createServer((req, res) => {
            const body = http3.STATUS_CODES[426];
            res.writeHead(426, {
              Connection: "Upgrade",
              "Content-Length": body.length,
              "Content-Type": "text/plain",
              Upgrade: "websocket"
            });
            res.end(body);
          });
          this._server.listen(
            options.port,
            options.host,
            options.backlog,
            callback
          );
        } else if (options.server) {
          this._server = options.server;
        }
        if (this._server) {
          const emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        if (options.perMessageDeflate === true) options.perMessageDeflate = {};
        if (options.clientTracking) {
          this.clients = /* @__PURE__ */ new Set();
          this._shouldEmitClose = false;
        }
        this.options = options;
        this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer) {
          throw new Error('The server is operating in "noServer" mode');
        }
        if (!this._server) return null;
        return this._server.address();
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          if (cb) {
            this.once("close", () => {
              cb(new Error("The server is not running"));
            });
          }
          process.nextTick(emitClose, this);
          return;
        }
        if (cb) this.once("close", cb);
        if (this._state === CLOSING) return;
        this._state = CLOSING;
        if (this.options.noServer || this.options.server) {
          if (this._server) {
            this._removeListeners();
            this._removeListeners = this._server = null;
          }
          if (this.clients) {
            if (!this.clients.size) {
              process.nextTick(emitClose, this);
            } else {
              this._shouldEmitClose = true;
            }
          } else {
            process.nextTick(emitClose, this);
          }
        } else {
          const server2 = this._server;
          this._removeListeners();
          this._removeListeners = this._server = null;
          server2.close(() => {
            emitClose(this);
          });
        }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          const index = req.url.indexOf("?");
          const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
          if (pathname !== this.options.path) return false;
        }
        return true;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        const key2 = req.headers["sec-websocket-key"];
        const upgrade = req.headers.upgrade;
        const version = req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          const message = "Invalid HTTP method";
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, message, {
            Allow: "GET"
          });
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          const message = "Invalid Upgrade header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (key2 === void 0 || !keyRegex.test(key2)) {
          const message = "Missing or invalid Sec-WebSocket-Key header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (version !== "13" && version !== "8") {
          const message = "Missing or invalid Sec-WebSocket-Version header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message, {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
        let protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0) {
          try {
            protocols = subprotocol2.parse(secWebSocketProtocol);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Protocol header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
        const extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          const perMessageDeflate = new PerMessageDeflate2({
            ...this.options.perMessageDeflate,
            isServer: true,
            maxPayload: this.options.maxPayload
          });
          try {
            const offers = extension2.parse(secWebSocketExtensions);
            if (offers[PerMessageDeflate2.extensionName]) {
              perMessageDeflate.accept(offers[PerMessageDeflate2.extensionName]);
              extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
            }
          } catch (err) {
            const message = "Invalid or unacceptable Sec-WebSocket-Extensions header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        if (this.options.verifyClient) {
          const info = {
            origin: req.headers[`${version === "8" ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code, message, headers) => {
              if (!verified) {
                return abortHandshake(socket, code || 401, message, headers);
              }
              this.completeUpgrade(
                extensions,
                key2,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key2, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key2, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket]) {
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        }
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        const digest = createHash("sha1").update(key2 + GUID).digest("base64");
        const headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${digest}`
        ];
        const ws2 = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          if (protocol) {
            headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
            ws2._protocol = protocol;
          }
        }
        if (extensions[PerMessageDeflate2.extensionName]) {
          const params = extensions[PerMessageDeflate2.extensionName].params;
          const value = extension2.format({
            [PerMessageDeflate2.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`);
          ws2._extensions = extensions;
        }
        this.emit("headers", headers, req);
        socket.write(headers.concat("\r\n").join("\r\n"));
        socket.removeListener("error", socketOnError);
        ws2.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxBufferedChunks: this.options.maxBufferedChunks,
          maxFragments: this.options.maxFragments,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        });
        if (this.clients) {
          this.clients.add(ws2);
          ws2.on("close", () => {
            this.clients.delete(ws2);
            if (this._shouldEmitClose && !this.clients.size) {
              process.nextTick(emitClose, this);
            }
          });
        }
        cb(ws2, req);
      }
    };
    module2.exports = WebSocketServer2;
    function addListeners(server2, map) {
      for (const event2 of Object.keys(map)) server2.on(event2, map[event2]);
      return function removeListeners() {
        for (const event2 of Object.keys(map)) {
          server2.removeListener(event2, map[event2]);
        }
      };
    }
    function emitClose(server2) {
      server2._state = CLOSED;
      server2.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http3.STATUS_CODES[code];
      headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      };
      socket.once("finish", socket.destroy);
      socket.end(
        `HTTP/1.1 ${code} ${http3.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server2, req, socket, code, message, headers) {
      if (server2.listenerCount("wsClientError")) {
        const err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
        server2.emit("wsClientError", err, socket, req);
      } else {
        abortHandshake(socket, code, message, headers);
      }
    }
  }
});

// src/points.js
function pick(points, frameHeight) {
  const out = new Float32Array(COUNT * 2);
  PICKED.forEach((index, i) => {
    out[i * 2] = points[index].x / frameHeight;
    out[i * 2 + 1] = points[index].y / frameHeight;
  });
  return out;
}
var PARTS, RANGE, PICKED, COUNT;
var init_points = __esm({
  "src/points.js"() {
    PARTS = {
      outline: [10, 297, 284, 389, 454, 361, 397, 379, 400, 152, 176, 150, 172, 132, 234, 162, 54, 67],
      lipsOut: [61, 40, 37, 0, 267, 270, 291, 321, 314, 17, 84, 91],
      lipsIn: [78, 80, 82, 13, 312, 310, 308, 318, 317, 14, 87, 88],
      eyeA: [33, 161, 159, 157, 133, 154, 145, 163],
      eyeB: [263, 388, 386, 384, 362, 381, 374, 390],
      browA: [70, 63, 105, 66, 107],
      browB: [300, 293, 334, 296, 336],
      nose: [6, 195, 4, 2, 129, 358],
      iris: [468, 473]
    };
    RANGE = {};
    PICKED = [];
    for (const [name, list] of Object.entries(PARTS)) {
      RANGE[name] = [PICKED.length, PICKED.length + list.length];
      PICKED.push(...list);
    }
    COUNT = PICKED.length;
  }
});

// src/readings.js
var UNSURE, GONE, PROOF, STILL, JUMP, Presence, Breath, Beats, Readings;
var init_readings = __esm({
  "src/readings.js"() {
    UNSURE = 700;
    GONE = 3e3;
    PROOF = 12;
    STILL = 1e-5;
    JUMP = 0.12;
    Presence = class {
      last = null;
      alive = 0;
      where = null;
      seenAt = -Infinity;
      present = false;
      face(t, points) {
        const old = this.last;
        this.last = { t, points };
        if (!old || t - old.t > 400) {
          this.alive = 0;
          return false;
        }
        let most = 0, x = 0, y = 0, cx = 0, cy = 0;
        for (let i = 0; i < points.length; i++) {
          const d = points[i] - old.points[i];
          most = Math.max(most, Math.abs(d));
          if (i % 2) {
            y += d;
            cy += points[i];
          } else {
            x += d;
            cx += points[i];
          }
        }
        const n = points.length / 2, at2 = [cx / n, cy / n];
        if (Math.hypot(x, y) / n > JUMP) {
          this.alive = 0;
          return false;
        }
        this.alive = most > STILL ? Math.min(PROOF * 2, this.alive + 1) : Math.max(0, this.alive - 2);
        const same = t - this.seenAt < 5e3 && Math.hypot(at2[0] - this.where[0], at2[1] - this.where[1]) < 0.15;
        if (this.alive < (same ? 4 : PROOF)) return false;
        this.seenAt = t;
        this.where = at2;
        this.present = true;
        return true;
      }
      check(t) {
        if (this.present && t - this.seenAt > GONE) {
          this.present = false;
          this.alive = 0;
        }
        return this.present;
      }
    };
    Breath = class {
      constructor() {
        this.reset();
      }
      reset() {
        this.t = null;
        this.y = null;
        this.held = 0;
        this.low = [0, 0];
        this.slow = null;
        this.size = 0;
        this.calmFrom = null;
        this.badAt = -Infinity;
        this.since = null;
      }
      disturb(t) {
        this.badAt = Math.max(this.badAt, t);
      }
      add(t, raw) {
        if (this.t === null || t - this.t > 700 || t <= this.t) {
          const bad = this.badAt;
          this.reset();
          this.badAt = bad;
          this.t = this.since = t;
          this.y = raw;
          this.slow = 0;
          return null;
        }
        const dt = (t - this.t) / 1e3, step = raw - this.y;
        this.t = t;
        this.y = raw;
        if (Math.abs(step) / dt > 45) this.disturb(t);
        this.held += Math.max(-20 * dt, Math.min(20 * dt, step));
        this.slow += (this.held - this.slow) * (1 - Math.exp(-dt / 2.2));
        const k = 1 - Math.exp(-dt / 0.16);
        this.low[0] += (this.held - this.slow - this.low[0]) * k;
        this.low[1] += (this.low[0] - this.low[1]) * k;
        const v = this.low[1];
        this.size += (v * v - this.size) * (1 - Math.exp(-dt / 5));
        const rms = Math.sqrt(this.size);
        const steady = t - this.since > 5e3 && t - this.badAt > 2500 && rms > 0.45 && rms < 6;
        return { value: Math.max(0, Math.min(1, 0.5 + v / (Math.max(rms, 0.8) * 3.2))), steady };
      }
    };
    Beats = class {
      rate = null;
      rateAt = -Infinity;
      wave = [];
      raw = [];
      last = -Infinity;
      pulse(t, rate, stable) {
        if (stable) {
          this.rate = rate;
          this.rateAt = t;
        }
      }
      known(t) {
        return this.rate !== null && t - this.rateAt < 8e3;
      }
      add(t, v) {
        const w = this.wave, raw = this.raw;
        if (raw.length && t <= raw.at(-1)[0]) return null;
        if (raw.length && t - raw.at(-1)[0] > 500) w.length = raw.length = 0;
        raw.push([t, v]);
        if (raw.length > 3) raw.shift();
        if (raw.length < 3) return null;
        w.push([raw[1][0], (raw[0][1] + raw[1][1] + raw[2][1]) / 3]);
        while (w.at(-1)[0] - w[0][0] > 3e3) w.shift();
        if (!this.known(t) || w.length < 40) return null;
        const gap = 6e4 / this.rate, look = gap * 0.2, end = w.at(-1)[0];
        const i = w.findIndex((p) => p[0] >= end - look);
        if (i < 1) return null;
        const [pt, pv] = w[i];
        if (pt - this.last < gap * 0.7) return null;
        let dip = pv, top = -Infinity, floor = Infinity;
        for (const [at2, x] of w) {
          if (Math.abs(at2 - pt) <= look && x > pv) return null;
          if (at2 < pt && pt - at2 < gap) dip = Math.min(dip, x);
          top = Math.max(top, x);
          floor = Math.min(floor, x);
        }
        if (pv - dip < (top - floor) * 0.15) return null;
        this.last = pt;
        return pt;
      }
    };
    Readings = class {
      presence = new Presence();
      breath = new Breath();
      beats = new Beats();
      breathAt = -Infinity;
      said = null;
      talking = false;
      constructor(emit) {
        this.emit = emit;
      }
      now = -Infinity;
      say(t) {
        this.now = Math.max(this.now, t);
        const here = this.presence.check(t);
        if (here !== this.said) {
          this.said = here;
          if (!here) {
            this.breath.reset();
            this.beats.wave = [];
            this.beats.raw = [];
          }
          this.emit({ kind: "status", t, present: here });
        }
        return here;
      }
      face(t, points) {
        const real = this.presence.face(t, points);
        if (this.say(t) && real) this.emit({ kind: "face", t, points, talking: this.talking });
      }
      chest(t, raw) {
        const b = this.breath.add(t, raw), here = this.say(t);
        if (!here || !b || !this.sure(t) || t - this.breathAt < 120) return;
        this.breathAt = t;
        this.emit({ kind: "breath", t, value: b.value, steady: b.steady });
      }
      wave(t, v) {
        const beat = this.beats.add(t, v);
        if (beat !== null && this.presence.present && this.sure(t)) this.emit({ kind: "beat", t: beat });
      }
      pulse(t, rate, stable) {
        this.beats.pulse(t, rate, stable);
      }
      sure(t) {
        return Math.max(t, this.now) - this.presence.seenAt < UNSURE;
      }
      // the pulse wave arrives late, so use the latest time we know
      hint(t, name) {
        if (name === "ExcessiveMotion" || name === "ChestNotVisible") this.breath.disturb(t);
        this.warning = name;
        this.say(t);
      }
    };
  }
});

// app/presage.js
var presage_exports = {};
__export(presage_exports, {
  startCamera: () => startCamera
});
function startCamera({ apiKey, t0: t02, on }) {
  const readings = new Readings(on.event);
  const sdk = new import_node_sdk.SmartSpectraSDK({ apiKey, requestedMetrics: [...import_node_sdk.breathingMetrics, ...import_node_sdk.cardioMetrics, ...import_node_sdk.faceMetrics], enableTelemetry: false, logLevel: import_node_sdk.SmartSpectraLogLevel?.kError });
  const safe = (x) => String(x).replaceAll(apiKey, "[key]");
  let over = false;
  sdk.on("processingStatus", (s) => {
    if (!over) on.status(nameOf(import_node_sdk.ProcessingStatus, s));
  });
  sdk.on("validationStatus", (code, _ts, text) => {
    if (over) return;
    const name = nameOf(import_node_sdk.ValidationCode, code);
    readings.hint(Date.now() - t02, name);
    on.hint(name === "Ok" ? "" : text || name, name);
  });
  sdk.on("error", (code, message) => {
    if (over) return;
    const name = nameOf(import_node_sdk.SmartSpectraErrorCode, code);
    on.error(HELP[name] ?? "Presage stopped.", safe(`${name} (${code}): ${message}`));
  });
  if (on.picture) sdk.on("videoOutput", (buf, w, h, stride, format) => {
    if (!over) on.picture(buf, w, h, stride, format);
  });
  sdk.on("metrics", (buf) => {
    if (over) return;
    let m;
    try {
      m = (0, import_messages.decodeMetrics)(buf);
    } catch {
      return;
    }
    for (const x of m.face?.talking ?? []) readings.talking = !!x.detected;
    for (const x of m.cardio?.pulseRate ?? []) readings.pulse(ms(x) - t02, x.value, !!x.stable);
    for (const x of m.face?.landmarks ?? []) if (x.value?.length >= 474) readings.face(ms(x) - t02, pick(x.value, 480));
    for (const x of m.breathing?.upperTrace ?? []) readings.chest(ms(x) - t02, x.value);
    for (const x of m.cardio?.arterialPressureTrace ?? []) readings.wave(ms(x) - t02, x.value);
  });
  const watch = setInterval(() => readings.say(Date.now() - t02), 500);
  sdk.useCamera(import_node_sdk.CameraSelection.default, { width: 640, height: 480, fps: 30 });
  sdk.start();
  return { readings, async stop() {
    if (over) return;
    over = true;
    clearInterval(watch);
    try {
      await sdk.stopAsync();
      await sdk.destroy();
    } catch {
    }
  } };
}
var import_messages, import_node_sdk, nameOf, ms, HELP;
var init_presage = __esm({
  "app/presage.js"() {
    import_messages = require("@smartspectra/node-sdk/messages");
    import_node_sdk = require("@smartspectra/node-sdk");
    init_points();
    init_readings();
    nameOf = (table, v) => (Object.entries(table).find(([, x]) => x === v) || [`kCode${v}`])[0].slice(1);
    ms = (m) => Number(m.timestamp?.toNumber ? m.timestamp.toNumber() : m.timestamp ?? 0) / 1e3;
    HELP = {
      AuthenticationFailed: "Presage didn't accept the key. Check it in Setup.",
      CreditExhausted: "Your Presage credits have run out.",
      NetworkError: "Lost the internet on this laptop. Presage needs it all through the call.",
      SustainedLowFrameRate: "The camera got too slow. Add light, close other apps, then start again.",
      InputUnavailable: "Can't open the camera. Close other apps that use it, then start again."
    };
  }
});

// app/main.js
var import_node_fs2 = __toESM(require("node:fs"), 1);
var import_node_http2 = __toESM(require("node:http"), 1);
var import_node_os = __toESM(require("node:os"), 1);
var import_node_path2 = __toESM(require("node:path"), 1);
var import_node_child_process = require("node:child_process");

// node_modules/ws/wrapper.mjs
var import_stream = __toESM(require_stream(), 1);
var import_extension = __toESM(require_extension(), 1);
var import_permessage_deflate = __toESM(require_permessage_deflate(), 1);
var import_receiver = __toESM(require_receiver(), 1);
var import_sender = __toESM(require_sender(), 1);
var import_subprotocol = __toESM(require_subprotocol(), 1);
var import_websocket = __toESM(require_websocket(), 1);
var import_websocket_server = __toESM(require_websocket_server(), 1);

// src/codec.js
init_points();
var KIND = { status: 0, pulse: 1, breath: 2, face: 3, voice: 4, empty: 15 };
var VOICE_STEP = 60;
var GRID = 1200;
var BEAT_UNIT = 8;
var Writer = class {
  bytes = [];
  hold = 0;
  used = 0;
  bit(b) {
    this.hold = this.hold << 1 | b;
    if (++this.used === 8) {
      this.bytes.push(this.hold);
      this.hold = this.used = 0;
    }
  }
  bits(v, n) {
    while (n--) this.bit(v >> n & 1);
  }
  flush() {
    while (this.used) this.bit(0);
  }
  byte(v) {
    this.flush();
    this.bytes.push(v & 255);
  }
  varint(v) {
    this.flush();
    while (v > 127) {
      this.bytes.push(v % 128 | 128);
      v = Math.floor(v / 128);
    }
    this.bytes.push(v);
  }
  rice(v, k) {
    const u = fold(v), q = u >> k;
    if (q >= LIMIT) {
      this.bits(4095, LIMIT);
      this.bits(u, 13);
      return;
    }
    for (let i = 0; i < q; i++) this.bit(1);
    this.bit(0);
    this.bits(u & (1 << k) - 1, k);
  }
  done() {
    this.flush();
    return Uint8Array.from(this.bytes);
  }
};
var LIMIT = 12;
var fold = (v) => v < 0 ? -v * 2 - 1 : v * 2;
var riceCost = (v, k) => {
  const q = fold(v) >> k;
  return q >= LIMIT ? LIMIT + 13 : q + 1 + k;
};
function encodeStatus({ t, present, heartHidden: heartHidden2 }) {
  const w = new Writer();
  w.byte(KIND.status);
  w.varint(Math.round(t));
  w.byte((present ? 1 : 0) | (heartHidden2 ? 2 : 0));
  return w.done();
}
function encodePulse({ t, beats, heartHidden: heartHidden2, slow }) {
  const w = new Writer();
  w.byte(KIND.pulse);
  w.varint(Math.round(t));
  w.byte((heartHidden2 ? 128 : 0) | (slow ? 64 : 0) | Math.min(beats.length, 63));
  let last = Math.round(t);
  for (const beat of beats.slice(-63).reverse()) {
    const gap = Math.max(0, Math.round((last - beat) / BEAT_UNIT));
    w.varint(gap);
    last -= gap * BEAT_UNIT;
  }
  return w.done();
}
function encodeBreath({ t, values, steady }) {
  const w = new Writer();
  w.byte(KIND.breath);
  w.varint(Math.round(t));
  w.byte((steady ? 128 : 0) | values.length);
  for (const v of values) w.byte(Math.round(Math.max(0, Math.min(1, v)) * 255));
  return w.done();
}
function encodeVoice({ t, pieces }) {
  const w = new Writer();
  w.byte(KIND.voice);
  w.varint(Math.round(t));
  w.byte(pieces.length);
  for (const p of pieces) {
    w.varint(p.length);
    for (const b of p) w.byte(b);
  }
  return w.done();
}
var TURN = 512;
var START = () => ({ cx: 0, cy: 0, rel: new Int32Array(COUNT * 2) });
function guess(rel, m) {
  const out = new Int32Array(COUNT * 2);
  for (let i = 0; i < COUNT; i++) {
    const x = rel[i * 2], y = rel[i * 2 + 1];
    out[i * 2] = x + Math.round((m[0] * x + m[1] * y) / TURN);
    out[i * 2 + 1] = y + Math.round((m[2] * x + m[3] * y) / TURN);
  }
  return out;
}
function howItMoved(from, to) {
  let xx = 0, xy = 0, yy = 0, ax = 0, ay = 0, bx = 0, by = 0;
  for (let i = 0; i < COUNT; i++) {
    const x = from[i * 2], y = from[i * 2 + 1], dx = to[i * 2] - x, dy = to[i * 2 + 1] - y;
    xx += x * x;
    xy += x * y;
    yy += y * y;
    ax += dx * x;
    ay += dx * y;
    bx += dy * x;
    by += dy * y;
  }
  const det = xx * yy - xy * xy;
  if (!det) return [0, 0, 0, 0];
  return [(ax * yy - ay * xy) / det, (ay * xx - ax * xy) / det, (bx * yy - by * xy) / det, (by * xx - bx * xy) / det].map((v) => Math.max(-500, Math.min(500, Math.round(v * TURN))));
}
var FaceEncoder = class {
  last = null;
  forget() {
    this.last = null;
  }
  encode({ t, step, frames, talking }) {
    const w = new Writer();
    w.byte(KIND.face);
    w.varint(Math.round(t));
    w.byte(Math.round(step / 2));
    w.byte(frames.length | (talking ? 64 : 0) | (this.last ? 0 : 128));
    for (const points of frames) {
      const before = this.last ?? START();
      let cx = 0, cy = 0;
      for (let i = 0; i < COUNT; i++) {
        cx += points[i * 2];
        cy += points[i * 2 + 1];
      }
      cx = Math.round(cx / COUNT * GRID);
      cy = Math.round(cy / COUNT * GRID);
      const want = new Int32Array(COUNT * 2);
      for (let i = 0; i < COUNT * 2; i++) want[i] = Math.round(points[i] * GRID) - (i % 2 ? cy : cx);
      const turn = howItMoved(before.rel, want), base2 = guess(before.rel, turn);
      const left = Array.from(want, (v, i) => Math.max(-4e3, Math.min(4e3, v - base2[i])));
      const costs = [0, 1, 2, 3, 4, 5, 6, 7].map((k2) => left.reduce((s, v) => s + riceCost(v, k2), 0));
      const k = costs.indexOf(Math.min(...costs));
      w.bits(k, 3);
      w.rice(cx - before.cx, 3);
      w.rice(cy - before.cy, 3);
      turn.forEach((v) => w.rice(v, 2));
      left.forEach((v) => w.rice(v, k));
      this.last = { cx, cy, rel: base2.map((v, i) => v + left[i]) };
    }
    return w.done();
  }
};

// src/sender.js
var NEEDS = { pulse: 0.15, breath: 0.9, face: 6, smoothFace: 13 };
var WITH_VOICE = { pulse: 0.3, breath: 1.5, voice: 10, face: 14, smoothFace: 20 };
var Sender2 = class {
  kbps = Infinity;
  needs = NEEDS;
  pieces = [];
  pieceAt = null;
  face = new FaceEncoder();
  frames = [];
  breaths = [];
  beats = [];
  present = null;
  heartHidden = false;
  talking = false;
  steady = false;
  own = false;
  rate = 30;
  firstAt = 0;
  // own: the phone's tracker, which keeps its own uneven time
  frameAt = -Infinity;
  pulseAt = null;
  statusAt = -Infinity;
  // send(bytes, layer) hands a packet to the network. drop(layers) throws away ones still waiting.
  // backlog() says how many ms of packets are already queued. A late face is worse than a skipped one.
  constructor(send, drop = () => {
  }, backlog = () => 0) {
    this.send = send;
    this.drop = drop;
    this.backlog = backlog;
  }
  setNetwork(kbps) {
    const had = this.carries("face"), hadBreath = this.carries("breath");
    this.kbps = kbps;
    if (!this.carries("voice")) this.pieces = [];
    if (had && !this.carries("face")) {
      this.frames = [];
      this.face.forget();
      this.drop(["face"]);
    }
    if (hadBreath && !this.carries("breath")) {
      this.breaths = [];
      this.drop(["breath", "pulse"]);
      this.hurry = true;
    }
  }
  carries(layer) {
    return this.kbps >= (this.needs[layer] ?? Infinity);
  }
  useVoice(on) {
    this.needs = on ? WITH_VOICE : NEEDS;
  }
  get smooth() {
    return this.carries("smoothFace") && this.rate >= 13;
  }
  take(e) {
    if (e.kind === "status") return this.status(e);
    if (e.kind === "voice") return this.takeVoice(e);
    if (!this.present) return;
    if (e.kind === "face") this.takeFace(e);
    else if (e.kind === "breath") this.takeBreath(e);
    else if (e.kind === "beat" && !this.heartHidden) this.beats.push(e.t);
    this.maybePulse(e.t);
  }
  status({ t, present }) {
    if (present === this.present && t - this.statusAt < 3e3) return;
    const changed = present !== this.present;
    if (!changed && present) {
      this.statusAt = t;
      return;
    }
    this.present = present;
    this.statusAt = t;
    if (changed) {
      this.frames = [];
      this.breaths = [];
      this.beats = [];
      this.pulseAt = t;
      this.face.forget();
      this.drop(["face", "breath", "pulse"]);
    }
    if (this.carries("pulse")) this.send(encodeStatus({ t, present, heartHidden: this.heartHidden }), "status");
  }
  // Someone just opened the call: start from scratch so they aren't waiting for changes to a face they never got.
  again(t) {
    this.frames = [];
    this.face.forget();
    this.pieces = [];
    this.breaths = [];
    this.pulseAt = t;
    if (this.present !== null && this.carries("pulse")) this.send(encodeStatus({ t, present: this.present, heartHidden: this.heartHidden }), "status");
  }
  takeVoice({ t, piece }) {
    if (!this.carries("voice") || this.backlog() > 900) {
      this.pieces = [];
      return;
    }
    if (this.pieces.length && Math.abs(t - this.pieceAt - this.pieces.length * VOICE_STEP) > VOICE_STEP * 0.75) this.sendVoice();
    if (!this.pieces.length) this.pieceAt = t;
    this.pieces.push(piece);
    if (this.pieces.length >= 2) this.sendVoice();
  }
  sendVoice() {
    if (this.pieces.length) this.send(encodeVoice({ t: this.pieceAt, pieces: this.pieces }), "voice");
    this.pieces = [];
  }
  takeFace({ t, points, talking }) {
    if (!this.carries("face")) return;
    const gap = this.smooth ? 66 : this.own && this.carries("smoothFace") ? 100 : 133;
    if (t - this.frameAt < gap - 8) return;
    if (this.backlog() > 700) {
      this.frames = [];
      return;
    }
    if (t - this.frameAt > gap * 3) this.frames = [];
    this.frameAt = t;
    this.talking = !!talking;
    if (!this.frames.length) this.firstAt = t;
    this.frames.push(points);
    if (this.frames.length < (this.smooth ? 3 : 2)) return;
    const step = this.own ? Math.max(30, Math.min(400, (t - this.firstAt) / (this.frames.length - 1))) : gap;
    this.send(this.face.encode({ t, step, frames: this.frames, talking: this.talking }), "face");
    this.frames = [];
  }
  takeBreath({ t, value, steady }) {
    if (!this.carries("breath")) return;
    if (steady !== this.steady) {
      this.breaths = [];
      this.steady = steady;
    }
    this.breaths.push(value);
    if (this.breaths.length < (this.carries("face") ? 4 : 8)) return;
    this.send(encodeBreath({ t, values: this.breaths, steady }), "breath");
    this.breaths = [];
  }
  maybePulse(t) {
    this.pulseAt ??= t;
    const slow = !this.carries("breath");
    if (t - this.pulseAt < (slow ? 4e3 : 2e3) && !this.hurry) return;
    if (slow && this.backlog() > 1500) return;
    this.pulseAt = t;
    this.hurry = false;
    if (this.carries("pulse")) this.send(encodePulse({ t, beats: this.beats, heartHidden: this.heartHidden, slow }), "pulse");
    this.beats = [];
  }
};

// src/line.js
var BUNDLE = 1;
var ACK = 2;
var THEIRS = 4;
var EXTRA = 80;
var FLOOR = 0.31;
var PAD = 300;
var Line = class {
  kbps = FLOOR;
  cap = Infinity;
  joined = false;
  pending = [];
  flying = [];
  acked = [];
  seq = 0;
  flushedAt = -Infinity;
  base = Infinity;
  queue = 0;
  upAt = -Infinity;
  squeezeAt = -Infinity;
  failed = /* @__PURE__ */ new Map();
  easy = true;
  backlogged = false;
  tried = null;
  sentBytes = 0;
  recent = [];
  slack = 0;
  asking = 0;
  test = null;
  askAt = -Infinity;
  askGap = 700;
  granted = 0;
  emptied = false;
  best = Infinity;
  constructor(transmit) {
    this.transmit = transmit;
    this.sender = new Sender2(
      (bytes, layer) => this.pending.push({ bytes, layer, at: this.now }),
      (layers) => {
        this.pending = this.pending.filter((p) => !layers.includes(p.layer));
      },
      () => this.backlog()
    );
    this.sender.useVoice(true);
    this.now = 0;
  }
  // Video on the same road. For a few seconds after it stops, what's still draining is its fault, not the voice's.
  #video = false;
  videoAt = -Infinity;
  get sharing() {
    return this.#video;
  }
  set sharing(on) {
    if (this.#video && !on) this.videoAt = this.now;
    this.#video = !!on;
  }
  take(e) {
    this.sender.take(e);
  }
  backlog() {
    return this.joined && this.flying.length ? Math.max(this.emptied ? 0 : this.queue, this.now - this.flying[0].at - this.rest - this.slack) : 0;
  }
  get rest() {
    return this.base === Infinity ? 600 : this.base;
  }
  // how long a packet takes when nothing is in the way
  get proven() {
    return this.acked.reduce((s, a) => s + a.size, 0) * 0.8;
  }
  // bytes this line really carried in 2 s
  get speed() {
    return Math.min(this.kbps, this.cap);
  }
  get level() {
    const s = this.sender;
    return s.carries("face") ? "face" : s.carries("voice") ? "voice" : s.carries("breath") ? "breath" : s.carries("pulse") ? "pulse" : "none";
  }
  join() {
    this.joined = true;
    this.pace = 450;
    this.flying = [];
    this.acked = [];
    this.pending = [];
    this.test = null;
    this.asking = 0;
    this.askGap = 700;
    this.granted = 0;
    this.queue = 0;
    this.base = Infinity;
    this.failed.clear();
    this.easy = true;
    this.upAt = this.now;
    this.tried = null;
    this.kbps = this.sender.needs.breath * 1.05;
    this.sender.setNetwork(this.speed);
    this.sender.again(this.now);
  }
  leave() {
    this.joined = this.gone = false;
    this.flying = [];
    this.queue = 0;
  }
  ack(seq, held = 0) {
    this.slack = Math.max(held, this.slack * 0.9);
    const i = this.flying.findIndex((f) => f.seq === seq);
    if (i < 0) return;
    const silent = this.now - (this.acked.at(-1)?.at ?? this.now);
    const got = this.flying.splice(0, i + 1), sent = got.at(-1).at, took = Math.max(0, this.now - sent - held);
    if (silent > 5500 && this.backlogged) this.gone = true;
    this.best = Math.min(this.best + 2, took);
    const test = this.test, own = test && got.find((g) => g.seq === test.seq);
    if (own) {
      this.test = null;
      const room2 = (PAD + EXTRA) * 8 * 0.6 / Math.max(1, this.now - own.at - held - this.best);
      if (room2 > test.need) {
        for (const n of [...this.failed.keys()]) if (n < room2 && !this.failed.get(n).sure) {
          this.failed.delete(n);
          this.granted = Math.max(n, this.granted);
        }
        this.askGap = 700;
        this.askAt = this.now;
        this.upAt = -Infinity;
        this.easy = true;
        this.pace = 700;
      } else this.askGap = Math.min(12e3, this.askGap * 1.5);
      if (!this.gone) {
        for (const g of got) this.acked.push({ at: this.now, size: g.size });
        this.backlogged &&= this.flying.length > 0;
        this.queue = 0;
        return;
      }
    }
    if (this.gone && took < 1200 && !this.flying.some((f) => this.now - f.at > 1200)) {
      this.gone = this.backlogged = false;
      this.join();
      this.pace = 1300;
      for (const n of Object.values(this.sender.needs)) if (n > this.sender.needs.breath) this.failed.set(n, { wait: 6e3, until: this.now + 15e3 });
      return;
    }
    this.base = Math.min(this.base + 2, took);
    this.queue = took - this.base;
    this.emptied = !this.flying.length;
    for (const g of got) this.acked.push({ at: this.now, size: g.size });
    if (this.queue > 700 && sent > this.squeezeAt) this.squeeze(this.acked.reduce((s, a) => s + (this.now - a.at < 2500 ? a.size : 0), 0) * 8 / 2500);
    this.acked = this.acked.filter((a) => this.now - a.at < 2500);
    if (!this.flying.length) this.backlogged = false;
  }
  squeeze(measured) {
    if (this.sharing) {
      this.sharing = false;
      this.squeezeAt = this.now;
      this.upAt = this.now;
      this.tried = null;
      this.crowded?.();
      return;
    }
    if (this.now - this.videoAt < 3e3) return;
    const was = this.kbps, trial = this.tried && this.now - this.upAt < 9e3;
    this.squeezeAt = this.now;
    this.easy = false;
    this.backlogged = true;
    this.kbps = trial ? this.tried.from : Math.max(FLOOR, Math.min(was * 0.8, measured * 0.85));
    const least = trial ? this.tried.need : this.kbps;
    this.tried = null;
    for (const n of Object.values(this.sender.needs)) if (n >= least && n <= was) {
      const wait = Math.min((this.failed.get(n)?.wait ?? 6e3) * 2, 9e4);
      this.failed.set(n, { wait, until: this.now + wait, sure: trial && this.granted >= n });
    }
  }
  tick(now) {
    this.now = now;
    if (this.joined) {
      const oldest = this.flying[0], stuck = this.backlog();
      if (stuck > (now - this.upAt < 4e3 ? 800 : 1500) && (oldest.at > this.squeezeAt || now - this.squeezeAt > 3e3)) this.squeeze(this.acked.reduce((s, a) => s + (now - a.at < 2500 ? a.size : 0), 0) * 8 / 2500);
      const least = Math.min(...this.failed.keys(), Infinity), no = this.failed.get(least);
      if (no && now < no.until && !no.sure && !this.test && !this.flying.length && this.queue < 300 && this.acked.length && now - this.squeezeAt > 500 && now > this.askAt + this.askGap && !this.sharing) {
        this.asking = least;
        this.askAt = now;
        return this.flush();
      }
      const fine = this.queue < 300 && stuck < 300 && this.acked.length && this.acked.at(-1).at > this.upAt;
      if (fine && now - Math.max(this.upAt, this.squeezeAt) > (this.easy && this.base < 1100 ? this.pace : 2500)) {
        const next = Object.values(this.sender.needs).sort((a, b) => a - b).find((n) => n > this.kbps);
        if (next && now > (this.failed.get(next)?.until ?? 0)) {
          this.tried = { from: this.kbps, need: next };
          this.kbps = next * 1.05;
          this.upAt = now;
        }
      }
      this.sender.setNetwork(this.speed);
    } else this.sender.setNetwork(this.cap);
    if (this.joined && !this.pending.length && !this.flying.length && now - this.flushedAt > (this.kbps < 1 ? 3e3 : 900)) return this.flush();
    const every = this.sender.carries("voice") ? 190 : this.sender.carries("breath") ? 900 : 0;
    if (!this.pending.length || now - this.flushedAt < every && !this.pending.some((p) => p.layer === "status")) return;
    const trying = now - this.upAt < 2500 && this.flying.reduce((s, f) => s + f.size, 0) > Math.max(900, this.proven);
    if (this.joined && this.flying.length && (this.backlog() > 1200 || trying)) {
      if (this.pending.some((p) => p.layer === "face")) this.sender.face.forget();
      const pulses = this.pending.filter((p) => p.layer === "pulse").slice(-1);
      this.pending = [...this.pending.filter((p) => p.layer === "status").slice(-1), ...pulses];
      return;
    }
    this.flush();
  }
  flush() {
    this.flushedAt = this.now;
    this.seq = this.seq + 1 & 65535;
    const out = [BUNDLE, this.seq >> 8, this.seq & 255];
    for (const { bytes } of this.pending) {
      if (bytes.length > 127) out.push(bytes.length & 127 | 128, bytes.length >> 7);
      else out.push(bytes.length);
      for (const b of bytes) out.push(b);
    }
    if (this.asking) {
      out.push(PAD & 127 | 128, PAD >> 7, KIND.empty);
      for (let i = 1; i < PAD; i++) out.push(i * 73 & 255);
      this.test = { seq: this.seq, need: this.asking };
      this.asking = 0;
    }
    this.pending = [];
    const message = Uint8Array.from(out), size = message.length + EXTRA;
    if (this.joined) {
      this.flying.push({ seq: this.seq, at: this.now, size });
      this.sentBytes += size;
      this.recent.push({ at: this.now, size });
    }
    this.recent = this.recent.filter((r) => this.now - r.at < 4e3);
    this.transmit(message);
  }
  get using() {
    return this.recent.filter((r) => this.now - r.at < 4e3).reduce((s, r) => s + r.size, 0) * 8 / 4e3;
  }
};
var ackFor = (seq, held = 0) => Uint8Array.of(ACK, seq >> 8, seq & 255, Math.min(255, Math.round(held / 8)));
var readAck = (b) => [b[1] << 8 | b[2], (b[3] ?? 0) * 8];

// src/recording.js
var MAGIC = [83, 72, 49];
function pack({ name, look, madeUp, madeAt, length }, events2) {
  const parts = [];
  const sender = new Sender2((bytes) => parts.push(bytes)), voice = events2.some((e) => e.kind === "voice");
  sender.useVoice(voice);
  for (const e of events2) sender.take(e);
  sender.sendVoice();
  const head = new TextEncoder().encode(JSON.stringify({ name, look, madeUp: !!madeUp, madeAt, length, voice }));
  const size = 5 + head.length + parts.reduce((n, p) => n + 2 + p.length, 0);
  const out = new Uint8Array(size);
  out.set(MAGIC);
  out[3] = head.length & 255;
  out[4] = head.length >> 8;
  out.set(head, 5);
  let at2 = 5 + head.length;
  for (const p of parts) {
    out[at2] = p.length & 255;
    out[at2 + 1] = p.length >> 8;
    out.set(p, at2 + 2);
    at2 += 2 + p.length;
  }
  return out;
}

// src/room.js
var ID = /^[a-z0-9]{10,24}$/;
var BIGGEST = 16384;
var Room = class {
  caller = null;
  phone = null;
  key = null;
  hello = null;
  count = 0;
  since = 0;
  // side: { send(data), close(code, reason) }
  enter(side, { as, key: key2, now = Date.now() }) {
    if (as === "caller") {
      if (!key2 || this.key && key2 !== this.key) {
        side.close(4003, "not your call");
        return false;
      }
      this.key = key2;
      if (this.caller) this.caller.close(4001, "opened somewhere else");
      this.caller = side;
      this.tell(this.phone, { type: "caller", here: true });
      this.tell(side, { type: "phone", here: !!this.phone });
    } else {
      if (this.phone) this.phone.close(4001, "opened somewhere else");
      this.phone = side;
      if (this.hello) side.send(this.hello);
      this.tell(side, { type: "caller", here: !!this.caller });
      this.tell(this.caller, { type: "phone", here: true });
    }
    this.touched = now;
    return true;
  }
  message(side, data, now = Date.now()) {
    const size = typeof data === "string" ? data.length : data.byteLength;
    if (size > BIGGEST) return side.close(4009, "too big");
    if (now - this.since > 1e3) {
      this.since = now;
      this.count = 0;
    }
    if (++this.count > 240) return;
    this.touched = now;
    if (side === this.caller) {
      if (typeof data === "string") {
        if (data === "ping") return side.send("pong");
        if (data.includes('"hello"')) this.hello = data;
        if (data.includes('"bye"')) this.hello = null;
      }
      this.phone?.send(data);
    } else if (side === this.phone) {
      if (data === "ping") return side.send("pong");
      this.caller?.send(data);
    }
  }
  leave(side) {
    if (side === this.caller) {
      this.caller = null;
      this.tell(this.phone, { type: "caller", here: false });
    } else if (side === this.phone) {
      this.phone = null;
      this.tell(this.caller, { type: "phone", here: false });
    }
  }
  get empty() {
    return !this.caller && !this.phone;
  }
  tell(side, message) {
    side?.send(JSON.stringify(message));
  }
};
var isMinute = (bytes) => bytes.length > 20 && bytes.length < 4e5 && bytes[0] === 83 && bytes[1] === 72 && bytes[2] === 49;
var newId = (length = 14) => Array.from(crypto.getRandomValues(new Uint8Array(length)), (b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
var HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "x-robots-tag": "noindex"
};

// src/film.js
var FILM = 5;
var FILMED = 6;

// app/wire.js
var PICTURE = 9;
var HEAD = 8;

// app/picture.js
var BYTES = { 0: [3, 0, 2], 1: [3, 2, 0], 2: [4, 0, 2], 3: [4, 2, 0] };
function shrink(buf, width, height, stride, format) {
  const kind = BYTES[format];
  if (!kind) return null;
  const [n, R, B] = kind, by = Math.max(1, Math.round(width / 640)), w = Math.floor(width / by) & ~1, h = Math.floor(height / by) & ~1;
  const out = Buffer.allocUnsafe(HEAD + w * h * 1.5);
  out.fill(0, 0, HEAD);
  out[0] = PICTURE;
  out.writeUInt16LE(w, 2);
  out.writeUInt16LE(h, 4);
  let y = HEAD, u = HEAD + w * h, v = u + w * h / 4;
  for (let j = 0; j < h; j++) {
    let p = j * by * stride;
    const colour = !(j & 1);
    for (let i = 0; i < w; i++, p += n * by) {
      const r = buf[p + R], g = buf[p + 1], b = buf[p + B];
      out[y++] = 66 * r + 129 * g + 25 * b + 4224 >> 8;
      if (colour && !(i & 1)) {
        out[u++] = -38 * r - 74 * g + 112 * b + 32896 >> 8;
        out[v++] = 112 * r - 94 * g - 18 * b + 32896 >> 8;
      }
    }
  }
  return out;
}

// app/relay.js
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_http = __toESM(require("node:http"), 1);
var import_node_path = __toESM(require("node:path"), 1);
function relay({ files, folder: folder2, port }) {
  const rooms = /* @__PURE__ */ new Map(), store = import_node_path.default.join(folder2, "minutes");
  const server2 = import_node_http.default.createServer((req, res) => {
    const { pathname } = new URL(req.url, "http://x"), [, kind, id] = pathname.split("/");
    const reply = (code, body = "", type = "text/plain; charset=utf-8", extra = {}) => {
      res.writeHead(code, { ...HEADERS, "content-type": type, ...extra });
      res.end(body);
    };
    if (kind === "minute") {
      const at2 = id && ID.test(id) ? import_node_path.default.join(store, id) : null;
      if (req.method === "POST" && !id) {
        const parts = [];
        let size = 0;
        req.on("data", (d) => {
          size += d.length;
          if (size > 4e5) req.destroy();
          else parts.push(d);
        });
        req.on("end", () => {
          const bytes = Buffer.concat(parts);
          if (!isMinute(bytes)) return reply(400, "not a minute");
          const name = newId(), key2 = newId(20);
          import_node_fs.default.mkdirSync(store, { recursive: true });
          import_node_fs.default.writeFileSync(import_node_path.default.join(store, name), bytes);
          import_node_fs.default.writeFileSync(import_node_path.default.join(store, `${name}.key`), key2);
          reply(201, JSON.stringify({ id: name, key: key2 }), "application/json");
        });
        return;
      }
      if (!at2 || !import_node_fs.default.existsSync(at2)) return reply(404, "gone");
      if (req.method === "GET") return reply(200, import_node_fs.default.readFileSync(at2), "application/octet-stream", { "cache-control": "no-store" });
      if (req.method === "DELETE") {
        if (req.headers["x-key"] !== import_node_fs.default.readFileSync(`${at2}.key`, "utf8")) return reply(403, "wrong key");
        import_node_fs.default.rmSync(at2);
        import_node_fs.default.rmSync(`${at2}.key`);
        return reply(204);
      }
      return reply(405);
    }
    if (req.method !== "GET") return reply(405);
    const page2 = pathname === "/" || (kind === "c" || kind === "m") && ID.test(id ?? "");
    const file = files[page2 ? "index.html" : pathname.slice(1)];
    return file ? reply(200, file.body, file.type, { "cache-control": "no-cache" }) : reply(404, "not here");
  });
  const sockets2 = new import_websocket_server.default({ noServer: true, maxPayload: 16384 });
  server2.on("upgrade", (req, socket, head) => {
    const url = new URL(req.url, "http://x"), id = url.searchParams.get("room") ?? "";
    if (url.pathname !== "/line" || !ID.test(id)) return socket.destroy();
    sockets2.handleUpgrade(req, socket, head, (ws2) => {
      const room2 = rooms.get(id) ?? new Room();
      rooms.set(id, room2);
      const side = { send: (d) => ws2.readyState === 1 && ws2.send(d), close: (c, r) => ws2.close(c, r) };
      ws2.on("message", (data, binary) => room2.message(side, binary ? new Uint8Array(data) : data.toString()));
      ws2.on("close", () => {
        room2.leave(side);
        if (room2.empty) setTimeout(() => {
          if (room2.empty && rooms.get(id) === room2) rooms.delete(id);
        }, 6e5).unref();
      });
      ws2.on("error", () => ws2.terminate());
      room2.enter(side, { as: url.searchParams.get("as"), key: url.searchParams.get("key") });
    });
  });
  return new Promise((ok, no) => {
    server2.on("error", no);
    server2.listen(port, () => ok(server2));
  });
}

// madeup/movement.js
init_points();

// madeup/face-model.js
var MODEL = [
  [0, 8.262, 4.482],
  [3.524, 8.006, 3.729],
  [6.279, 6.615, 1.426],
  [7.556, 4.107, -0.992],
  [7.664, 0.673, -2.436],
  [7.271, -2.891, -2.252],
  [5.941, -6.224, -0.631],
  [4.069, -7.993, 1.925],
  [2.309, -8.974, 3.609],
  [0, -9.403, 4.264],
  [-2.309, -8.974, 3.609],
  [-4.069, -7.993, 1.925],
  [-5.941, -6.224, -0.631],
  [-7.271, -2.891, -2.252],
  [-7.664, 0.673, -2.436],
  [-7.556, 4.107, -0.992],
  [-6.279, 6.615, 1.426],
  [-3.524, 8.006, 3.729],
  [-2.456, -4.343, 4.284],
  [-1.915, -3.803, 5.029],
  [-0.711, -3.329, 5.877],
  [0, -3.406, 5.98],
  [0.711, -3.329, 5.877],
  [1.915, -3.803, 5.029],
  [2.456, -4.343, 4.284],
  [1.839, -4.829, 4.824],
  [0.7, -5.292, 5.448],
  [0, -5.365, 5.535],
  [-0.7, -5.292, 5.448],
  [-1.839, -4.829, 4.824],
  [-2.153, -4.276, 4.038],
  [-1.469, -4.036, 4.605],
  [-0.533, -3.993, 5.138],
  [0, -3.994, 5.219],
  [0.533, -3.993, 5.138],
  [1.469, -4.036, 4.605],
  [2.153, -4.276, 4.038],
  [1.537, -4.423, 4.745],
  [0.583, -4.518, 5.34],
  [0, -4.542, 5.405],
  [-0.583, -4.518, 5.34],
  [-1.537, -4.423, 4.745],
  [-4.446, 2.664, 3.173],
  [-4.018, 2.857, 3.483],
  [-3.177, 2.964, 3.877],
  [-2.288, 2.887, 3.775],
  [-1.856, 2.585, 3.758],
  [-2.288, 2.399, 3.698],
  [-3.177, 2.294, 3.776],
  [-4.018, 2.484, 3.441],
  [4.446, 2.664, 3.173],
  [4.018, 2.857, 3.483],
  [3.177, 2.964, 3.877],
  [2.288, 2.887, 3.775],
  [1.856, 2.585, 3.758],
  [2.288, 2.399, 3.698],
  [3.177, 2.294, 3.776],
  [4.018, 2.484, 3.441],
  [-5.721, 4.255, 2.831],
  [-4.986, 4.802, 3.752],
  [-3.987, 5.109, 4.466],
  [-2.76, 5.101, 5.016],
  [-1.396, 5.012, 5.316],
  [5.721, 4.255, 2.831],
  [4.986, 4.802, 3.752],
  [3.987, 5.109, 4.466],
  [2.76, 5.101, 5.016],
  [1.396, 5.012, 5.316],
  [0, 2.473, 5.789],
  [0, 1.059, 6.775],
  [0, -0.463, 7.587],
  [0, -2.089, 6.058],
  [-1.786, -0.978, 4.85],
  [1.786, -0.978, 4.85],
  [-3.164, 2.627, 3.646],
  [3.164, 2.627, 3.646]
];

// madeup/movement.js
var LENGTH = 6e4;
var TALK = [[600, 5200], [6e3, 8200], [10200, 14600], [31500, 36200], [37200, 41e3], [55200, 58600]];
var SMILE = [[4200, 6600, 0.5], [8300, 10600, 1], [14e3, 16e3, 0.45], [40200, 43500, 0.7], [54200, 6e4, 0.75]];
var BROWS = [[1400, 1900, 0.8], [3300, 3700, 0.6], [7e3, 7600, 0.9], [11800, 12300, 0.7], [33200, 33800, 0.9], [38600, 39100, 0.7], [54300, 55e3, 1]];
var NODS = [[2300, 3500], [12600, 14e3], [34400, 35800], [39400, 40400]];
var BLINKS = [900, 3900, 6900, 9900, 12900, 15800, 19200, 22900, 23250, 27100, 30600, 33900, 37e3, 40700, 42900, 54600, 57400, 59e3];
var AWAY = [43800, 53600];
var smooth = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
var inside = (t, [a, b], edge = 250) => smooth((t - a) / edge) * smooth((b - t) / edge);
var total = (t, list, edge) => Math.min(1, list.reduce((s, r) => s + inside(t, r, edge) * (r[2] ?? 1), 0));
var drift = (t, seed) => Math.sin(t / 1700 + seed) * 0.5 + Math.sin(t / 2900 + seed * 2.3) * 0.35 + Math.sin(t / 830 + seed * 4.1) * 0.15;
var at = (name, i) => RANGE[name][0] + i;
var LOWER = {
  [at("lipsOut", 7)]: 0.75,
  [at("lipsOut", 8)]: 1,
  [at("lipsOut", 9)]: 1,
  [at("lipsOut", 10)]: 1,
  [at("lipsOut", 11)]: 0.75,
  [at("lipsIn", 7)]: 0.8,
  [at("lipsIn", 8)]: 1,
  [at("lipsIn", 9)]: 1,
  [at("lipsIn", 10)]: 1,
  [at("lipsIn", 11)]: 0.8,
  [at("outline", 9)]: 0.95,
  [at("outline", 8)]: 0.9,
  [at("outline", 10)]: 0.9,
  [at("outline", 7)]: 0.65,
  [at("outline", 11)]: 0.65,
  [at("outline", 6)]: 0.3,
  [at("outline", 12)]: 0.3
};
function isHere(t) {
  return t < AWAY[0] || t > AWAY[1];
}
function faceAt(t) {
  const talk = total(t, TALK, 120), smile = Math.min(1, 0.16 + total(t, SMILE, 450)), brows = total(t, BROWS, 160);
  const beat = Math.sin(t / 58) * 0.5 + Math.sin(t / 91 + 1) * 0.35 + Math.sin(t / 37 + 2) * 0.25;
  const laugh = inside(t, [8500, 10200], 200) * (0.55 + 0.35 * Math.sin(t / 62));
  const jaw = Math.max(talk * Math.max(0, 0.42 + beat * 0.62), laugh);
  const round = talk * Math.max(0, Math.sin(t / 143 + 0.7)) * 0.8 * (1 - smile * 0.7);
  let blink = 0;
  for (const b of BLINKS) blink = Math.max(blink, smooth(1 - Math.abs(t - b) / 115) * 1.15);
  blink = Math.min(1, blink);
  const nod = NODS.reduce((s, r) => s + inside(t, r) * Math.sin((t - r[0]) / 118), 0);
  const calm = 0.35 + 0.65 * talk;
  const yaw = 0.17 * drift(t, 1) * calm + 0.05 * smile;
  const pitch = 0.07 * drift(t, 5) * calm + nod * 0.085 - laugh * 0.1;
  const roll = 0.06 * drift(t, 9) * calm + smile * 0.045;
  const leaving = smooth((t - (AWAY[0] - 700)) / 900) + smooth((AWAY[1] + 700 - t) / 900) * (t > AWAY[1] ? 1 : 0);
  const out = new Float32Array(COUNT * 2);
  const eyes = [["eyeA", -1], ["eyeB", 1]];
  for (let i = 0; i < COUNT; i++) {
    let [x, y, z] = MODEL[i];
    y -= (LOWER[i] ?? 0) * jaw * 1.9;
    const inLips = i >= RANGE.lipsOut[0] && i < RANGE.lipsIn[1];
    if (inLips) {
      const corner = Math.min(1, Math.abs(x) / 2.4), side = Math.sign(x);
      x += side * corner * (smile * 0.85 - round * 0.95 - jaw * 0.15);
      y += corner ** 2 * smile * 0.75 - (1 - corner) * smile * 0.12;
      z += round * 0.5;
    }
    if (i >= RANGE.browA[0] && i < RANGE.browB[1]) y += brows * 0.75 + smile * 0.08;
    for (const [name] of eyes) {
      const [a] = RANGE[name], k = i - a;
      if (k >= 1 && k <= 3) y += (MODEL[a + (k === 1 ? 7 : k === 2 ? 6 : 5)][1] - y) * Math.min(1, blink + smile * 0.22) + brows * 0.12;
      if (k >= 5 && k <= 7) y += smile * 0.14 * (1 - blink);
    }
    if (i >= RANGE.iris[0]) {
      x += 0.12 * drift(t, 3) * (1 - talk * 0.5);
      y += 0.05 * drift(t, 7);
    }
    let X = x * Math.cos(yaw) + z * Math.sin(yaw), Z = -x * Math.sin(yaw) + z * Math.cos(yaw);
    let Y = y * Math.cos(pitch) + Z * Math.sin(pitch);
    Z = -y * Math.sin(pitch) + Z * Math.cos(pitch);
    const rx = X * Math.cos(roll) - Y * Math.sin(roll), ry = X * Math.sin(roll) + Y * Math.cos(roll);
    const p = 60 / (60 - Z);
    out[i * 2] = 0.667 + rx * 0.0215 * p + 0.012 * drift(t, 12) * calm + leaving * 0.34;
    out[i * 2 + 1] = 0.42 - ry * 0.0215 * p + 6e-3 * drift(t, 15) * calm + leaving * 0.05;
  }
  return { points: out, talking: talk > 0.3 };
}
function events(length = LENGTH) {
  const list = [];
  let last = null, phase = 0, nextBeat = 400;
  const quietSince = (t) => TALK.reduce((s, [a, b]) => t >= a && t <= b ? 0 : t > b ? Math.min(s, t - b) : s, t);
  for (let t = 0; t <= length; t += 1e3 / 30) {
    const here = isHere(t);
    if (here !== last) {
      list.push({ kind: "status", t, present: here });
      last = here;
    }
    if (here) list.push({ kind: "face", t, ...faceAt(t) });
  }
  for (let t = 0; t <= length; t += 125) {
    if (!isHere(t)) continue;
    phase += 125 / (4300 + 500 * Math.sin(t / 9e3));
    const f = phase % 1, value = f < 0.4 ? smooth(f / 0.4) : 1 - smooth((f - 0.4) / 0.56);
    list.push({ kind: "breath", t, value, steady: quietSince(t) > 500 && (t < AWAY[1] || t > AWAY[1] + 900) });
  }
  while (nextBeat < length) {
    if (isHere(nextBeat)) list.push({ kind: "beat", t: nextBeat });
    nextBeat += 860 + 45 * Math.sin(nextBeat / 1500) + 22 * Math.sin(nextBeat / 410);
  }
  return list.sort((a, b) => a.t - b.t);
}

// app/pretend.js
function startPretend({ t0: t02, on }) {
  const list = events();
  let i = 0, lap = Date.now() - t02;
  on.status("Starting");
  const timer = setInterval(() => {
    const now = Date.now() - t02;
    if (now - lap >= LENGTH) {
      lap += LENGTH;
      i = 0;
    }
    while (i < list.length && list[i].t <= now - lap) {
      on.event({ ...list[i], t: list[i].t + lap });
      i++;
    }
  }, 25);
  setTimeout(() => on.status("Running"), 600);
  return { async stop() {
    clearInterval(timer);
  } };
}

// pages:pages
var pages_default = { phone: { "index.html": { type: "text/html; charset=utf-8", body: Buffer.from("PCFkb2N0eXBlIGh0bWw+CjxodG1sIGxhbmc9ImVuIj4KPGhlYWQ+CjxtZXRhIGNoYXJzZXQ9InV0Zi04Ij4KPHRpdGxlPlN0aWxsIEhlcmU8L3RpdGxlPgo8bWV0YSBuYW1lPSJjbGF1ZGU6c2VhcmNoIiBjb250ZW50PSJBIGNhbGwgcGFnZSBzaG93aW5nIGEgcGVyc29uIG1hZGUgb2YgdGhvdXNhbmRzIG9mIGRvdHMgb24gYmx1ZSwgd2l0aCBhIHNsaWRlciB0aGF0IHdlYWtlbnMgdGhlIG5ldHdvcmsgdW50aWwgb25lIG9yYW5nZSBkb3QsIHRoZWlyIGhlYXJ0YmVhdCwgaXMgbGVmdCBiZXR3ZWVuIHRoZSB3b3JkcyBTdGlsbCBhbmQgSGVyZS4iPgo8bWV0YSBuYW1lPSJ2aWV3cG9ydCIgY29udGVudD0id2lkdGg9ZGV2aWNlLXdpZHRoLCBpbml0aWFsLXNjYWxlPTEsIHZpZXdwb3J0LWZpdD1jb3ZlciI+CjxtZXRhIG5hbWU9InRoZW1lLWNvbG9yIiBjb250ZW50PSIjMjMzOGM0Ij4KPG1ldGEgbmFtZT0iZGVzY3JpcHRpb24iIGNvbnRlbnQ9IkEgY2FsbCB0aGF0IHNob3dzIHlvdSdyZSB0aGVyZSB3aGVuIHRoZSBuZXR3b3JrIGNhbid0IGNhcnJ5IHZpZGVvLiI+CjxtZXRhIHByb3BlcnR5PSJvZzp0aXRsZSIgY29udGVudD0iU3RpbGwgSGVyZSI+CjxtZXRhIHByb3BlcnR5PSJvZzpkZXNjcmlwdGlvbiIgY29udGVudD0iVGFwIHRvIGpvaW4gdGhlIGNhbGwuIE5vIGFwcCBuZWVkZWQuIj4KPG1ldGEgcHJvcGVydHk9Im9nOmltYWdlIiBjb250ZW50PSIvY2FyZC5wbmciPgo8bWV0YSBwcm9wZXJ0eT0ib2c6aW1hZ2U6d2lkdGgiIGNvbnRlbnQ9IjEyMDAiPjxtZXRhIHByb3BlcnR5PSJvZzppbWFnZTpoZWlnaHQiIGNvbnRlbnQ9IjYzMCI+CjxsaW5rIHJlbD0iaWNvbiIgaHJlZj0iZGF0YTppbWFnZS9zdmcreG1sLCUzQ3N2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCclM0UlM0NyZWN0IHdpZHRoPScyNCcgaGVpZ2h0PScyNCcgcng9JzUnIGZpbGw9JyUyMzIzMzhjNCcvJTNFJTNDY2lyY2xlIGN4PScxMicgY3k9JzEyJyByPSc2LjUwMCcgZmlsbD0nJTIzZmY2YTJiJy8lM0UlM0Mvc3ZnJTNFIj4KPHN0eWxlPgpAZm9udC1mYWNle2ZvbnQtZmFtaWx5OkRpc3BsYXk7c3JjOnVybChkYXRhOmZvbnQvd29mZjI7YmFzZTY0LGQwOUdNZ0FCQUFBQUFGSXNBQkFBQUFBQXJrUUFBRkhIQUFFQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFHb0V3RzRHSlZoeUVUQVpnUDFOVVFWUXFBSVlBRVFnS2diRklnWkpmQVRZQ0pBT0lZQXVFTWdBRUlBV0RUZ2NnREFjYmtac2x5clpkamFDOHdhaVZNMzIvVWlTS1lPTkFDQ0IvSmtjaFNTVjBLUG4vcndseWpCSE11b0hwV3g4NHlNYmtxdTdPTGx6RXJLWWVlbmxPYjZKL2MrNjB3OCttNkpnb0J3SUdDQ1JjdEJQU3V1d28wbGxxMjhxdm5WWlFkV0pGUjNjNnNUdnNUNnhQSXYrMG1QSElUZ2dTZ2pRRnBhM2YrM244dTJCeGwvLzQ0V09VUkNaenpTSXdidUdqYXM3TDgwOXJqNTc3WnJNL0JGUmtkazExZkFsY2JDV1RRNGVxbWhTT1FieHUvZXdyYVNTaGlCV080NlNLV0s2MFdENjJocVhTWXFuQXlVZXVvSGRSckxFVGY3NWlvYW94emRLd0pQWlFSQlJ6UVVLN0NEa1BiQ0FYUXlTeE1rUnoxa1EybTgxdWlBa3hCVUpDQ01GREVwSVFBUktTb0FGUE1DOEZDbGNxVURteFhzVlBLaVpuM3ZaNlluODlzOXJkZmUyRUlINnZiYkt2Ly9SeUIxMmlCTVpqUFVLWlFKVWpXcy9NN3Q0ZGtJUlBJenpxSzQ4UjJGYzRoVEVVd21MSjBMYjZEK1dIK212Vy9FTlZxK0oyZDA5WFJOaEZGcmNCQmdhZE84cVp6dVorTytlaTRTRGhBd3EzZFlGQThyYW5rb3Y0K0t5KzBsZXlMUVBLbkxDQkVqWUVXRkRnSDh6aG5zZEJ3VUpqamVuUU9DMmpzLzkvZFF1MkcwWGZmdU44MjN4ZFlhMm1RVXdEM2pyNFR6NXdBVkFBLy96VC84WGUvTE1yRWtHWVVHQlF5bGt3ZDBMWFhOYU92VzRkdVU3bWhua3dsemZOcXlqUUZNQy8vNTgvSzFOZFBmMHpVcmVoNjJpcE4yb3R5eXhqQ3B3dGNHUklrcStxUDkxVC82cEdPNjJsVW8wV2VreC92blhhUFZyU3lOUmphZ05nUkJGd05MMnMwMHRzUW9nSUltZDI2Tmg1NmlEMmNlUThzSzlVelJaUStCajVjazZmcG5kS2xidHFzUWVDaHdQQkFGSWFFZFRMRUtSUDVBY3FQcCtPZ1BTMktEcmx3RTh4dWdxNURDSDNjWHJYdGR2WTJrWFgya1ZyMnpMQ216RzR6VjJ4eUNCR1JMNElmZnhOc20vTGIyWCt0U1VNUTVBZ25vaklReVRraXU5OHkrYkowL2JyRHNZSUlZd1F3cGhnc3RrcnZjeHN2dGJXM3Z3aXEwbHZwNFlTSkpoMnBuL3YvQnRiL2JtRDE3VUdLUFNqQmZUSHYxQkJFUU80RjU0MzRqczRQNmlHRXljR1Iyb2VuRXhMRVhKeXhBNTdFTmtLRUMrOFFMUnBRM2g0RU8rOVIvc1lDblFZd2dNZEx5SUNqYURCWE1CNndGWTRYTzk5MUUxbWhDSU1ZVUdROEVCaHZQY2UvQmNLSkF6aGdrc0RyNDhFVERmWlkraFR2NVJHQWZ1T2pFUVBVTjI3ZUxRZm1CQ0IzajJ1emJSZW1LRDJCWVBzUFQrRys0SHNKOUdsNmIrL1U0RDF2dFJiQndvQUZRZ1FKQTFCa2RZay83Y2ZoemlSNzQ4TzJ6ZUdOK1l6OEhnSUh1b1l3QURIVEFmMUJBUndyYWZ3SFZPTTQ0cmpoS0lWSzc1TGl1dXk0bWxXbEE3SHVrS3JrMU1FYzF3Vy83Y1BBL2FWZ0pyaGVWN2tiTjkycFIzeEN6K1MxQ1FqZVRHbEl1OHFzR3cxV3RYbGFBRTd0SzA5Mk1xKzJwK0d4MG1iSFpNOTE2ZDZYQzJHbVRBZmRzS0RLQlBlRFIrRlQ4T1hZQ2Naa00za0tmSjc1QnJ5VThRSHNTSDF5SGJrSlBJYThnQnBRbG9vSEVvQnBadHlsdklhS2tTWktCODFvMXZSM2VoM0dJWFJNUTgyaWsxaXk3SEhzSlBZVzVoU3oxOThXb3pJYjVVdTZmcHBiVjQ3bG5MbExmVTZ0NHlyZEZXdW10VzRudS93SGRvWmUrM2VzUGRzNVQ2MHoreXJ1M283OXFmVDV5aE96bkdlUlNmbHBKOWQ1OUJSbjZ1bi9OZ2hzdUJRK0FTRVJNUjhzZkVKQ0NVVEVWTlNVZFBRMHRGTGs4VXFSNjQ4K1FyWkZISHpLT0hsRTFDcVhJV3dLdFZxeGRScjBLaEppM1lkT25YcDFtL0lzRkh6ekRkK0x3RFcrWVBNZWxua2JXOUhPOXZWN3JKVHRDOWwveStuZ3gzcWNFZktMYS84Q2l2cWFNYzZucW9UcWRPa1RaYytRN2N5VmQ3ZDdsWFovYXA2V0hYV2FxdlAxdU9hYXM3ZVA3WFdrU05ubmJuejlEWmYzcDMxSVJDd2F5SmdLaUFwdEZwdm1ZQ2NnUHdBTlVqTHFXTzM4TnVaVzNqY3VFUlNpT0tETCttaGw0RHRSMFZWb21vQkRhZVdUTWVvWjdCZzJobGI2SVZHQU1ZQlpBUGJCSlQxa0IrZ2lrc2RvSmNzbFhRS3VNZ29zb09XTCtja2NqUWZhaGtOVDNIOUtmWGlGbkk3S3c4QitPQ1NBUTZSRCtyNDNhUndCVWJOK1JPTEJsNlFYUmtsbTVwZGc2MWwxaEdJOE1hQUs4T3dvN1l3dVpBNWZFQk5RMUIrV0ltWFFob1BBQUsvb2UvSHpxNGI4YUZTQjl3TWVCeGdaK1B6NlE3c1R1ckpEbENMbFNyK25pbWRKQzUwd29lSWtHL0hTTURpU3NZMjhnNWFkRFFtNVRLMW5YWUxqUi9ualdDQUdFd0V3UUVMTk5lbVY1cE1OeVloVldMcU9Gb0VpUENVVGZRTjNGbmZiWUZmaFcrTC92ZklieWRPeFY2Um5rNXVTbXVTWFZEQTkwWUFJNTRiK2QvTUxobWcwQ2sxdDRaT2k2Z2oxSk9aNnErVTlsN1JLZ01zek5hdFVCdlcvdFphN0RrekY3a2JwK2VLeHBqUC92U3kyVUllay9zT2pwQ2RhaEgzcFp2cW81V0pMd0FRRFpaQU1YbzBJYldrUlo5UlBhSE1sL2o0aWRMWXQ4eGFwcjBZV2cyRERrL1A3QXZMMjBKMmRlaE9mQmNpVDRiUEhjNlBuS25EOVZXd1psbk5KZlBoVGRiR280TFhQNXdBTFkrT1d5OWhGMmh6NkNzQVR3aEFBaGdIR0ErSTQyMHhrV1RBYW9QSUVQSTRzZ01VOFNuckdlU0YrS2dENXRydXF3QkdZT0s3RXB1MXVHWlo3aXBBU21QcVFOcVFRdU4yc3luWWxRNFBnd0NqTTdrSlpwak9XZFhKNlpMbjlqb1k5QjNTem1UaWdJN2NSdzllWW9hbDlZdjdVNDI3WTRmb1I5NnJveTFsZEpLN01GZ0IzNDRITEI1UzhLc2xlQUs2VlZLOTBFSlFFN2RnakVOeURlaEphVmFDaGp6a3JFbTdidHRzUG10dEFxU2ZZMythZFVuNnZleEhoVUdESEdQQU5iblgvZlJDQUpHQVZZSFJ4QmNUb09IUXNiUlF1WFJZS0JZTFNCeGhaZGdybzhSNExYVXByNFcyRmxBZnNIMG1tekJidU53RWxGcU5OczFFMGhoTEM5UXhXNnhadldwaDVzbWNsazI3aHdyNG5iTlR5RVhseHFkRmYrazRPZHlZUXJIcEM0WVMwaFBEcE1HVmFjblphZG5yRW1WcDJjUUtYRDhycHBNbk1xWitIZW9OdTNMUEFLVU9sRjhxcXR2SVpUaVZBV2E0UjdCV2EzWFdiTGI5SmZZbmpjcjkzeXR5S0VBdG8wWFZNWmlZN0tGWnFJUjhyZElmalA1dXNtT25oaTZkQ1NSQ2IyR21ZSGxHZlZ5Y0RVMWdQaUNwSzkxL1dxVlJwYVBLL0RteHZWVHBodlFhaG5DR1BTMWZDQ3RpdWRCRUV1akJhdjVPTmdVSHVXVC9aK1dONVF4eWs5VkhLN1RhM2svaVpqQ3BjMFg4VUxzcnZsYjJNdVZJYXpGMU9DWmRwYlFXamliNEZsTk9GcGVkTHQxdUhJYlZyVnJQNnhYWTNLWHBOYVdXN3F6Z1F3Wi9EVmVnRUx0em5wV284Y3oyaFRPaDFJWUJ4NkJPSkxFeWV0cGV1N0trREdjNTE2U0hvYjJyajhITzdpL1ZyaGZqS3RqMWdTeksxUWhzazZSUmpkVW5PNE5OMnZERjJNb1FZcGQxYW5haENFTkxHdkRwSENUOWo3V3FpRWJOcmFxZGZCcVRHcC9ialByU1owa1R5YVhMc05tTVNvSm1VdVhLV2l4YlBhMVZXSy9RNW51VFBvYkJUYXhrMEpPZVlRNlZoRnA4RGJDOUdqSUdoSGoxNllCNXc5TFF3c0N5V3ZKb0t0Sk9tekdVV1NPMURFMWdPM2JxdUdTS0dQdlFtQlByY0FKSGdnRWhRdWQ4MjU3WnZzMGZ5bithWlUwc3NTNjNyK3dQT25ZcEZhTlRadzRVbUFjYkx1M0Z3T0tpZ0NiTXdHSlJvNkJyOGZFdlIwcXoycStGdFlHSkxPMEVjNVE2Tk5ydm0zaGdZdER0bEhDcFI1a2JDTDFwUHJqMk9NTk1hejNvcFdVTzllVldETkx4TUlHWk9GYmVGREpaYUwxNWxmOWdWTVFqTTJURXNvaWJpMlN1dzJ4cFRhTmc0ZlBMakl1SVBSMWY2L2t5cEZKKzg1K3BsQVVEc29xaE1rRGFwNWtWU0RoOW9pV2tWbGIyR05tdk5yYXV5R1JTN2RSaFJXc2Niazk1N0RFeTRKS2dsM3B5eVYwMGk3Q05YcGttTUs3dUpJckVLSVhha3JSQnUwNHJHa2hGQ2xCQVNDZ2hFUmY0NUxlQ20yWVVFN25qYzcyUnJnczdMZTZ5YjZEdmNMOTFBWnNqREpGMkFMTG9mMzJIN0lkTmtrMFlWNWVJUzdkaHpSRzJ1dVNkRVhjbWwyVnF0clowSGJKZHRMejJEcFZ4S1N0dUxwWEkwbmN5ejdaSCtraklUay96QmlSYUhZaDFQMW41K2p1ZmxYaHRaYTljY0h1QWtvbXlza2N1ekJIN1k5d1hDVDlKdjFqNW0reGJydGhYNHA1T2VGWDY5TW8zWmMvdjhvQW1YWkN5UkluSmtmaUw5T2VVd0c3ekNrQStnS285SHNaT1NFbkJ1RzhMVGZ6U29jU0ZNZ3U1UXQ0YmQzUDhuWWxwY2FtWlNUbElsSkFxeVN0RTNHcU9rSCtPUzU5d2IyS2hJdS9LSVJ5YTVLMFJEOGdwYUNGcng1V0R4REtGc3h5eGFTWG56N1d5OFRHY0pQNmJ2MkxDcFluQnVDdS81bVplcDR5b2QwN3pieVYrOTJWKy8xN08zeisyUXgyTmorLzY0VDh2MVJLcmtZTVhnVnBqRFhaUllhTFF2YlJuVlRFWkxDS2JSaFo1cmVmKzdmTzlOU2FBUGF4UVRmYlNtb3d3SFU1d0l5K094bGJKUXdxZlhwYTR0YWFvbnNtbFh0SWJDQlBlWUJHVnM5a2NDNEVlRldESm9ZSml2YklmaDVBQlBaQXpvMFQ3NHVFYU1DQXN5U29WNjBaa1NmNU5iYjVhYVpRc3liSXJxb3NTc2tkanZYOU1tZlhIK3Q5Zi9mc3RQNUtCMnF0SlFlaVBXMHMremt5RGdSN1NTRVhWbUtsNEhpS2lQK3krczM4bEo1L00vMmY3L3lFMnNPSVVUbURVbUt6a0lpaVBkUXNBMHk0Z1VWeWNnV2VrVkxwSXQ2dmpKbEJHalJSY2lRR0ZjMDk3OVpaZ05UVUZEbFcyTmxLTjFIbDQ2dmFubGViazBHbFM2cGVoYWtrd2lxaU9wdE55c0o1VlQ3SUg2dUo1RjdISHc4NFdranVWN2hIL2E3eTVlTzBwLzJybkRhQThjMDYyL2lCTmV0ZDdpSzY4cmZsRVdHRGVCOHVGVm1OOExlaU80UHZGdWhnWFBqVHY4MDlRWmp3dFBiWjNwVXJWWGs0Yi9XbXJzTk9vRGI2R3I4THM2SzYyeFM1MmFqN3puYWpMWHU0OG53djZNUCtUUC93cWlwaGZSRno3cEFHRmF4dHladVhvbkthU2RQejA3cW1pK0ZNeXY4cDdXNm1rbHlrKzVwODFtcG9WRmZhSDRiTG13UlRpeGhScVk5NUdmTjRENDhqa0NhbkNzcklyMmdZdjVUTkRzbHJhbkZ0KzBxMDJNR2phc0R0ZUJ4MjN5dlhSZWVuUjYrSDJaUCtvZENOQkMyNXdWc0FWWFduMldsa01McjFxU3I2QXUyWmxRN092MktkRktMVWc0K244YWlDNFhZbHptS3hrTENHSmtITm9ocWFFdk9kNUNiVVhiWVFzVXRNVlZNM0oxN0xxUUt4REVZMmo0U0s4YnRXbXg3bm1hdExGcDRRRFg0WmpHSnRzWjI4RldQQndsSnQ0Nnk3aWMxcVZ0azNmZnE3TXVOS3Y2RlFGMzlBblNMMWthV2dpOVRJOUcyR3p6RURkdHNDNnJZQVkvMjVSK3NOelhrakd3bmRiSjN3d3RPWXhMeW5HU0UwSWRhc3RBanVKYUY2dTJtcXNyVnBrNWlnZ3JtY09XbFlzTG0xUlBydytCZ2VtRzM5MDNhcUcyVHRYOER6V3R0MzQ1WUVsYnY3dGhCLzE0MXJMZWxwMm1CdWVad0NYYXVRT1hSd1gwcExyTEszV3BUVS8vMkpBYTl6aDhISlFuVFRXRjNzc3ZOMkszNW9aOUVod1d6eE5mZXJUWDdDRldRcXprSUw4UENJRFNocVpxTklLUGRyWnh5MHpBRkdPUk9PSU5jS0xSaUpYaVBYS080eG8vYkFhMmpTbmNya0ZxZGIyQ0ZISi9KeGNyYmkrblBpQTRBQkhBZlhHUTduWVRkeXEzME1HaHdSVEYrUkJDTVBiN1ZjRnF0NjJLN0tyQ1ZvSkt5TjRkQ1Z5ZTNsRWJHYWY3TlZIOVlNWlYxaVg4NVpuREV2Z2JaaFFxV2g3bVpmQWUrOW8wUjVkaUd3NkY0azhhVURnc0FETktLVEswQ01MRXd0b0l5QThwQ3VMb3h4aXJyeVNaakNPdFpia2g1azI2cy9NZ0crTTlsY2JaODNDZEZqbkovaWhxT084NGt4dFV6cFNMY01vMytzS3E2Mnd6UGVsVkZlUXk3UGxlNzJUbFNtaEVOWnJCZWdiM21kSktWMU1uVDhlVEx1RFdUcW1tOWJ5YmplKzkrcmxxUkIyUUZOOTBwb1BndHJ6NVNpc0ZESWR6N09zSWpacWFQWFM2TWo1Yk1sbysxUDFycWpkKzhLYjdYY0gxTlFwcmlaVk42ZlZuNWdtZGRLcWZpNlpGUHRLWE81cVlnM3llQnZQM2szYjA4MXhOMmQyOHZYNVZzazlqTjFkOER2Y3BDN0x6dXpXbXZPdUZocXFJOVlaZ29GNkZkRGVCL0RPd0s2dXB0TkNQVlU4eWp3Q0NudXJVc1lydlZSdkRxTUEvMXU5aUUrV3Z6dWxncGY3b3VPR2pMTFh1aTl6Ky9IU3YvTlROYkdkTHFVZXhoZ01KUkRlYXZxazRBU0VlMjFrWHRjOVY2Y2pNMmhySGFiTGVGbWlIZHlsNzJFUVROSld3eXJMWGhvRmp4cGIyejM4RDJoNjNhT0UwbVh1bVVvZVpHalFZMkZQZHQ3ZVEvazhYYzFoaFYybFFydkFwVSs4MTZuZXpHQ2Z4N2VWZk5SMmgvdjUvV3hMdFBOT2pmT0l6QWxXdC8wNDAxMld0ZE9SdEoxVjQ5ZXA5dWxaNVRGWDFXRWlmWFNSeWt1dDRPbURzWlhjM3lsNWFQM0xDbXVXV2YvaE9XeC81VStsTmNtb1VOWnhxZGp0UzVxenZRNUFVYkoySXEzQ29HTkNybWNHdjdBbGRlNVJCUmUwTExEREpTOFhlaUgxSk5WbUtxK0s0UjAzdnV4SkxtOW1oWGl0WW40ZlBReW05U28ybThLamMyTC9XS2dSMlQrVjgvbUtiWVV6SG1kNVE0QjVZc2dRNVJ0ZEdQUnlLbTVqZ3EwQTc1UkxXcmxxKysvMnl1SzA5bGhYWmdQMnpBeFRhVFFvVGszQmpMZWNKbUNOVDk5WlRhK1JXRlg2NkdSUzRiTHMzOTM3TU1PSzJYcHdjdjIrc3NxQTJ3eEs0ZWFFZWJDMTlYVXE0S0NQUFBPd3pTZWxkVWNxTkdGSXFkaXc0ekdjdXYxRU11ajlmWDg4THBlRzQxN3E0eFlqV1d0MlhZVC9VcDd5N3VFZTgxcnZ2S0JMSWlKai95NmQyekxFeW5qekR1WG41c0MxbUVzYnd3R3RCTFNBQ2dPbUN4VUhkZ2Z0b1dBYjBsQkhXMnlGTmZyVG5QUEh1UlphZDg0WmpxQ3ltcGZEcSs1YXpVR3g4ZUR0eG1hSXVlYi9NejNOSitUSDJhNEk4cXR1OThobHByV2U5ZnBEL2tZSTRXQ0ZxdUw3S0xhRnQvNzJGbms5T2tmek1OTE1MRzYxY0V0RDdUeGhWeGhMWnNJRGFUeTNtVGVtK3A1V0tqVVpib0d3dVFuK0pkamIrb0U1U0ZrSzRRbW1nNDFxWjNEdURRL2Y1S2VacmQ2c2liOHhFeTNVNU11Y3V4NjlZUTJkZVVlZFhYTjQwb3gwajl3ckRSNHpJTGV6UTdweFVGa1QwYWNmM3ArZmMxR0pPdHg3dHBCZXFDZ0JWN24xbkd2bkhSZG1tUVFPdXdjVFg1Z3JPSHd0aWpiSnh1TXVGQ3VTSTlNMDVlS20vdlNhWnVNNmw0WFhyNDd1YTloV3JlYjV4UHhYU054VkFwSnYvbDg4cE84djl5NHVCNXg4Yi8rUmc0T3FRd3dPOXF1dDdiT2ZmUEJqNmg1eDZaeG91cVB0MFBXZmQ3bkZYMmxOd3crU1czKzRmQTJOLzYxSGVIQjI2Ykt2ZHA2YzY2SHFRRXZBVm4rM3F5OWJuOXkrN3M1VjNmK1kyNDFRMHRaZFg5KzllLzIvR0pEVTZPNVVpWUJLTWhXaVZqQU5QNGFubm4yUTVxbHRSbnlrK0MvU2lsNDY2My9waThkRmFIc0J2WGdwQWZMVDd5V05sTk9rbHFNK2FHdXVsQjhnbU90UFd3bXZEOVM4QnZFSisxRkd0c3dCeDJicWdYbmtobHYrM2IvL1FKNnJKYjViUFRlR3VYdytSenN2eVNlM1pUU0pCNFhTYVVNNm1tVzZEc3B6YXZMUEJiS0Myd1Z3TkZOcHp4N1dvMVFMMGlaQTlaekd0SWJ0OHUxUUpodDNUM01RT1YyOG1YU2t6OFhuOU15YU9vK2t4dFhVbG9PbEpIY3o3T292SzZ3Q1dNellyUFlJYkFOTHh1R3BFUG80VHljVEdmZHlmZEpOSFdqV0ZCRmpMOExESXF5M3c4bXZiM2orb2hHSWRuTW01c2lrS2l0cE9Gam43OHJjSEVCTmlzdHptZU5Ldlk1Y3VqeVdFWUM3UmsyNnRKdjFTbk8rY0o0eDlVang1UkNVTktMT1JJZWg1RDI0N2YzdCttWi9lSFZ5SnFMWFVtUjM2VkIzeU55QjVLY2lXNkhmUitrNTl0ZldLMHRxUnJCV2hJWDBWbGkvTmNJYml1RnRMMlJDb0FYRm9xL0ZDM2lKNUhodzhxQlhoOU9rQkpVYnJRY240YVBTWE5yT0pwNmNna1pnWE9CaGR3cEJJT3FYb09IRDloLy8rcWNwSXJXRkRseTg5WFM3MUszcVRWZzIyeThsa0xsbWZyZitVakF0TjNlajkzZGFlS2Q1WnpOWEhnZHBYaVRLYmI1TVpqQnM1WDcvTS9neHlFRHQwKzN3TjR5QjdIZlJaWFQ5RWgvOGI0bm9RVTN5OHlicGNZME1yNWNIZmhua1Z0dTF4bU1wQ1pESHhYcjZFSGJCcWtYWFlUcVRJNE4xcWVWSW50cGFWUWk3YVIzblhsbXRKalF6dmlSdE5BSjZ1MEFRMHhVb1BSb0wzU3hqdG93R1l3T01pNGR6LzY3aFl0WkJNdnFlVWowQ1FLRTJ3alJ3YVZPODJXbFE1emdZWDJ0Z0l3ZmNqRmNhQytya1luRDYxQ0VMZXQ1aXNjUnN1cUJINjhSOXZTQWdMVVF2eWhFendUK1ROZzZGdmEwRjJJRmUzajA5NEJuVVZ6WXQvZThxSFRUcXo2UVA2bHNTYzIzZXY2NVluS3YvdXJEQ2RpUWZiLzg1SUpDR0g3NS9XdnoycU1zMGNUaUhpUG9tVkV3YzAvcHM1dnBrQldJOGQ0ZVpha2JiZEN0UXk1NGwyV0tyaitFTW5nVUhndDc3VGloeDdvaWJyYWVscTYzc2d1eWJEWEpWVmxVWEo4M2NoTjhodHZCMmhJT3Zaa1c2aDBudnRrZGRSMktLUGdnR2tRNWtLVXBNMXFXNXNKZjlzdXJLaXk3ZGpudFB2Tzk3RXFNaWJxcjk4LzNuYTdIZnZLMFVIMFFZSU1Ka1lhWktNSWxVaGppL2tKZG1SMGZhVkg0RjdlOW8rbkl5ZExlaTd0WFkyV3c5N2s3TjJTdXB0ZGJLNnFpajhwdzV1NXM3VHhVUmhLZlJscjZvU0NMd0JiMXIzT0VCQkJBaWc4OHNodnZ6RWdJV3RoVGlybE01VndqVEREOTljRkFqMG5Bb01UV2FMNCtIRmJock9NWGpDNG5qSFBIaysxblVTekFSQ1E0OEVxVStDckFaYTFjcDR2MnlZa0RhWVJEWVFvNkxPeTNFZ3pNQjduOG9Ca3JqNHhjQXNKWU13QzRPSG00Rjhya1V5MUhrdXU5aHpNQ1RQNXlpazljZGxSOHFFNzZ0akllTGIrb0xsRVpDU01TTHVKSHdKWURUejZGcjRRTXBSaTVrblVJcTNKUzNKUjZiVGZ2RFZVUS9OdUpJRktBcmJHU3djU0VicHlROEtsbUpIcGZ4QVZSVGxlRXJGNEkzRTQxU1laWHc1bzJUcVZhREprNGRnZGpUaUNlVlFMRkNLWFVvdkZVeHhpWHJ3ZGFyRDBlL2dhd0dEZGxoS3BYUlJwVjV4bkROSDJRYXR3QXlUKzd4TmtCQnNocWxabXpEa2l1KzdjcmJEa1haMmNpM3l4NDlQTmJZMitNTzRNaFJZZGFvUUdzSGgxZ25qM2hUK242ZWd4cmdlVFhRTmhYcHFCcnNtSXAybklPMnJOQkNnNDZoSWx4WFVlNXVETDhkb1R3MWZOTFdmMGNlNTNwQWRzdXJlVnFsMzdWVkJUcWx5M3F1NTZhb1FEdTl5TC9aSGdFZC9IS2NEazlhYktuUDVweUtLYlk4WWZNMXZNWlhZcVhVMmpMV3JUckswMkpJMXJNNnNaZjAyczV1Nk1iMlRQakV6Sms1emRPSHdJZndoK2lIcng3MlBFeWgrRHFhUHVCOGx4TXdaTXpIOVc3azUxYW0vSlZWWGgrVm1ldkgwcU9DV1dzc2hLM0hEZENjdllGYWFtMlFGNzFvaUxZNkdzcFJaOTk0azZjZnZPdGR3ekdxM0xOUU9UamR4RjR1QW9wVlhaSi9XWG01Q2d1UkErczFpaFBYamVyeGpjT0VZcUZ6RURycDNkZ2VDRnFWeHhaS0J6R2ozRlNWWHhaTERpcEdsV3N2bU5zSUhVQktsWHNPUWc1amdNbDRsUk1PNkRmRWJpVzBLdmN0S0E1VVNwVXpGanloODBXNlVDUkRnREhndHJuS0FET1YxYnRhWDJZWCtYbUd6M0VVbHR4R3Y2T2ZQWU9xS2Ftb3loc2FzdVhUNVU2WW9zVTJqYUo2K1AzYmptaHpsVEZSZitmbHZlOXNmNUU3UHRkaXN4cXhuNk1CeHd6SG9jSUpxS0dCRmpyb1VZeEx1SXdTVk9JK0hzQU1LMnBSaDNvMG9CRTJQTzRLVkZhVUFXWEc0LzJha292SFpkMWwrTEtLRThEQzRtMyt2VTVCcDc3MmlGdXN4QjBLeGpHRTQzQmFIV1lkWEtVV3FweDdZYXpOVGp1eTA4UmJzM3dsM3BkN1V1V0IxWWRhUDh6ZmNZTWhtNitDTm5FSGY4S3lzcVpGdEMwUEdUZmxqWThLeHNudStHZHR0ZUk3a2FoQzc4VVljSWZTcEtPVXVJYXlHZGVPLzRUaUg2b1hkdHBZMmtHdlJCeTZYaHQwV3Vxa2RpbC9ROXVsMmkzWEEwZXhvSGxRV0FZZVkxaC91OEt3UURzUGwrSTZEZE16eVM0MjJ2TVpISDhMZTRvekxjUUtsemR1QnFyK0ZOVVlqWTQzNjNPNDZsVGljc3k5enRGYlhobWNIaXI2ckJzSzdLVkExNU1TckRNczIyTVIrei9vVnJXOUdrMU1QMjNOMUFsamdvSmI4VVpWdWJVYXMxbHZHN2lqeXB6K3VkUzZvNTV5Qjh4NWVzS014dmFsajZqMWN2TTk2WXZaUk5zNzJDcHBzTEVYZm9SSWoxRWVoMVhSbkxDaUp0TWc2T0QxQkFiVld3NkFWTnY3YWg5RU11R1lxd080VzJ3dFZYN1U4ZWtrREtTMU5ILzArdmQ3ak9BNHVvcmlCRkJOcU1IU1l1aVE5T2dHdTJYUUhNY1lqdU9kUUF2djJ3SmFNUDYwSkJYWkNVSTFzWVpLYTFDSG9VZlpxZDYzK2hKUHl5eWJWVnFVUDlKcGRiTFc2ZTJoR3NGNGEydGVmQnZLSzJzZFpEekhrQndoQUgrY1FHdk9yTnNxaHgxRk5LdHNzZXduUkExNFlNUGU1eHNBL1JpMzlNaXdWVkd0c2pwRnZYWmZpMkpXM2tsQ0hHTmNVOS9XeTREczc2dHdZM2lHUmovV1d2VTZDRDJTQWRzWWNOUHFiUlVsenBZWmU0aGg5dStSaHEyYWpBVnZyUXRnbUFlMnp6STR1OXB4ZCtZU3EyVktwdnN2dm85aWk1Zk1YclpwQ0xzMXlNUGdUWXpiWnBhRnl1UENtQUFBa0RFZVlSaEcvSFNkb3Y3Y0dxdzEyckpaNnNGM2lHaUdRNFNjTGlrVTNtQWhZT25EZCtqSFZFMnFJNVZVNkc3di9kdHU0ZjdsNkdiZVNkSHN2OFZYNTltN2s4ZmprMlQreS9hMXZxZnZDMEZZS3g0MmUvbjRFQm5HNmdkZytvQWJIeTgvanl4YTRyRGE2US9aTDU2VnZsaFM3Z3VuTVErTkpLSEhyb1ZWZnA0aUYzNFpmQ21vRnVTdDFjRmgxOHVGQ1B1SFE3bzdmNndSbXJ0RHRwWDZQTGt1ZmNsTTRWRnQxM3FpaWN6WHdGeDhrVXJ2c09WbWY5YTg2eC8rdXhMNFdIdzhOQW9YQjhHZ2lCMTFGUDJIbmZDOW1Pb3FrUk9LUzYwNE5FcElxN3pvRkV2ZnlIUGVCVVNyWW5Rb2dYY3hGQVBrL1FIK3BrWEMrOFhoRzRvam5oZWlJaWUrQTI1NUZpdXE3RkRLUjh6VGQrT3pwTXNHeVpLdGNrQnlsaDdralV5T1dGUVVxYU5TbkZwM3dXT3lXdTFWNEdaOUtZZHFqNWRnRmRMd0MzN0hSc2lQVVhvMHJzQ3FFbEo2bjV0VHZ1N0xHSHpvR3B0Y2tVNzhGQVlWTjhJZW5ycWRnelAxeUdOcEFlMFRia1I1SlRjelBoS2lQeUxENEZnSU1kblVMTWdzN0MzTnNzcFlMU1hwK1MyeVpHZnpneDNjYnhNRFIxQVUxRG1WY01GZGxmUEsvSm5hUDVCM3RpSFAweEhYbkpvTGRrcmVGWFNvT0l5UUdWcE9nQWwra0pTS1E0cTNWa0ZlYldMRjFweUtyNThxZzFqRUZmQWJhaTFxVzZ1NGRtRWZjcENIWTlEaXpEaGozYTd5ZWxEVlV6VHFxbjhPMkRTU0pyUGlDdE9DbDhGUlhaejkwSkdTTDQ5L0MxdldtazVyYzRjQVUyN3VId3dqTVphVGVYVTVBSW5acXY2bDB6RCs5OTdZOHQ3VHlqN1VCVjNURHgrb1hHTUpQYzZGeTMyZGc0a1ZzdGFOcy9mVGJuLzRwWjN0NlUvakV5Y3lISUVPRFhkRTR4a0owQitSWWZCWU9NU01uenF6WnNGSVo5bWtUUHBzbmgzQWI1U1ZmdjlrSXozU3Z1NzlLbUI4QTVKSnZpNXFSZEtyazVLSkZhNDNLMHVncUU0Q0ZGSVdhaWdBcGw2RkFWZ08za29xOFc1d1hxa3FnVlJLaEVRd3lZTXhyaEtqdnJ2em5GakNrdTUzZ0dScU9Bd3lUSllVbDgvcnhMeVBWaE0rbG4zVVpCU2wrNU9nYlZ0ZlZSb1REdlZUWHdMRVgzcEtnUlMwSk5sRVdqcUFFdDFjVk0rRUZpUkJFbVNBSktRSmlHM2k2Z0JUeVMvQUx5UXBZaEdZbHFreVFEMjYyVmtOWTl1VkFCaUpCUjRzOXBaaXlSVkd5QVdVTHNrbWdFbmRIUUNtbERxcGEvbTdZS3lJZzJTMFVvUE5nOUtFVVV6N0JhUEx3YXBNZDlQWldibWF0bElIQUxmVjgwQ2Q5Sk9TQTJaYktlV05KZ2FtK3dXR1M3TGlCYk9LcmxrcW5wa0EybXJDM1dtZTA2RkkvejFLa29kd3B5RDhkeDM1YW12OGlTNjV6ZENkdmhkZ1BJcXBIZWRaWlRwWHVSN3E1Tlk4b3BDLytKZHQ5MkhJVEp0eWlxZThGZDJuYVFoTWVpTkNGN28wQ2IxRnIrbUFFcGNsbmVsSjNRbXFLZkExSzNYZDVtT2dwQzlHbXZvN1d2K0MwRnZWUk9XN051VWQzNm5sWGF0Q01SbHdSdGxEMGI2UUFNZ01kWjhIR0luVVNqb2FDUjllZUtsMWJNMUNTeUFZK01ta1NGNUlOaUJUbjU4NmJUZ2ZyM29CUWlVa1ZINkNGQWxaQVJ3bGc1UXBUdmlpYWgzMTBrZFNudjRCY1Y4Q2lGa2krcDhlM1lwejcveGlYTW5yNVF5bks2NVByc3NNdVNoMzVJRGtvUGlHaVFWUlNXRmlWY0RKcTF4VW5XYnRlZzByVmREZFZWcFVXaXhYbDdJNkZOZFpwQ2VjSnVwWXBZNVFvYkJOMUxzRUJxYjlNYTI0SlkzQ2RPbGVRSjFzd3FRelRSU1RlYWU3d1NkOWRjdmdQOFVScGJLZU1tdmFmNDZqYnVyOFVsZlhmcW1EVlplR0F5TkE3MFlnQjlXdWgzVnRyV0J1K2RZM0NJVDMvcmV0RnlpUzZIcnBnRW92cEVrWWNxZDVmdDR4VjdVSDVIQzV0RURaZjNMWjJOd28xb2RDQWR6V1Q2aXc5NVBCdTA3akVmTVBDa28zV1lEeU1TSlFZVURoRUlZckZhdXhTRTZHYWJPallvR0xXNGFKUzRNQVR1WnMwVk9TcjhMSjBBT2wzdk5hZ2NmWmg3bDJIT0ZSc3c0eHdDRXh4TEJwelFoZ1FkcWt4TW01am43NlhuQXk0VEpDMzR1QXd3dkRhQWIvWmRiQ3ZYUFRZQXc4Z2NDb2l2aE00S2F5ZDVZNlI3cUsxQWV6T2o1QzFpWldlR1JBVVB1OUFPQ2NQQWU1SHZOT1AvZHkzNi9CRGZUL1ZiNVRjRkh3V2cyeCsvOXZJTWt2eXdZZ2YvazYxKzVJamtUZ3duVGVLK0dmK05VNWlnT29DaldoZzVOeFFzUENwT283azFqdHdKbnNJRHhENUhySTNoRFNRd0tsS2tObG1xM0ZTdFZhYmRBbTdaSlNoMVhzMlo0Zmh1YlJRanJrblR0b2FaQWhxQ3FvTmRoZkpwU0paWnIvdXNGYUpubTJPaE0vOFpXaURKVnFsaFlwUld1MTNxeDZTQmNqWEp3cmFFblExYURLb0piZ0hqSytUSFM1L1dkOXlFdmIvaVArLzcrSjZQNy8yYVl5MUdudTk2VEF4OS9Icm8rdGFaYnNIN0IvZjlFUUV3SEx0QStEMjYyNm1zQTZVVnRkOVFFQmNtSXVBaFVKR21xc0JWZ2FBaHZyU2plelZWcGI3N0wzdUllWks2a2pZNVVaS3V0YTEzUGxyTFBiTlVjSUNJbjVuaVVERGk3ZFMvZDRMOTJQYjZycXludVVwNnJ4QnJId1NrK084V2FjR0FPdXlrK0t3WHZwaEppL1l2bjkyZE1zdWJ2YXJWN1Uzc3RlOWF3bkl3Yi9WRmhEWGJXTUw2Mjk2VktYNTVtMy9aMXAvQ2l1cU1ZdWRMNkwzWWxGb2ZFd3VQaEVldkhUZzc4dmZDYkk1M3dNOUtWQkJ2dkdFSTYrTnNaL3hCaGxrdS90YlpicFpwaHJwam5taWJmVVFvc3NsaTdWVDFaTDhvZE5yYmZCMXJLOGJrdjcyd2ZwZjVTTzJDNFh4Mnc4Y1h3SkNrUE1GdnZXckdFZU50WXpwdGtzM0ppQWpmdVR6SnlmMkNpVENqeWlwMVl5QTB4bWpQYTBPdlZxRUtUZjhnWkpId0MxRitCSFdQNGNzUFpGWVB3RURBc0JvUHFMZ0JaMHY4V2ljYisxa3JTWDJmRFNJb20yeHZqZ2VuVVRIRTNrWEJDYnhtaVYyTlZOYTNoQ0ZsdDNWN3dhUjh4bTZwTkJmU0N2OVFtV1hwcXR4cVExc0hiRkZkN1Z5V3BleGRDaXo4bVZTQXJwaDhvVVRqWHlrdXpVZTJsRG5yVnhkRFYrK043dG05OFVrQStWSzRKS3NWS2lrTWhLOG94ZWMxcFFXdUdsMDROMHVUaE5MS2VicFNrS1hYSlpUbVo2R21hbXdpYk1oc2xNV0NHbVQwb1NrcVZaVkZzcStRNlVrdUtyTnRibDB2L0FYNHdNeklKRlduMUtVSk9YN0xCazZWSXdRcGN1SlMwbkt6Y2pTU1JoMGlXTlBsMmp6NkNRZVhUeWJVRFdsaTRXRVNrVWpHaDc1SEl0Rm8yR3kzSFNFZzNObVA5bHQ3SHBkUEhaSVlXUFlVSlRnV201S2dJbzRDdGdxN0FzclJMUkNqQU01U0lpa1VyZHVEMVR5VTRTNXBOcjhOQ3RMWmpIbm1XUnloS1JrLzZJMm5Lb0FnM05xMUhnSENUVmJaY0RVYzJuS3NHVk9ZaGVab0dCUjZINzlFSnppTzQvdTE5UWhvUnozZDZ6UWhZb2pSb3ZqMStEa1ZOU2lMZWNYWU9DVFVkMWNBalRjakllOTBlS285MmNLZXZFdklzS2NGM2xEa2Z6WFIzWDFMREFNTlRCNTUyUVIrWEFUd3hXbW1kWnliSm9TRVdxRWJtTEFuRW1PWkhlWjdOdElrS0V5SUxHYnY5dWdrVVZRV1JFbFE4WGdRaGJVWWlSOGxXNWZZNFlaTUYzWmRVamp3VXJGWThLWUs1Rm14Q1JnRkt4R0hERFNKQ3NCTzcyZm1Ia3RCUTZ5YmpqcWZHMit4cU14SG1yQU5oeFl5dXVROE9Ub0FPM2Q0VVZJV0NOZW1POExKUHE4R01TZkdBMlhDd2p3NmNUTVVaam5BTTNGZ2hoTzlIclZJNm41OUNDYkRLV3AzSzJTQk9WQUlyMXJsbm5lZ2pjTUdhUkZBZW9Qc2lKVVkzRU5RQ0k3UzhRRDVSYVQwbDVSU1VVVUIwdFExQXJoVmttTTZXNkh2c0FjSjFaWklLTXNpUWlhaUE2SWRUNlpRTGRPcitpNVNLOTBtejJZOXpsTFpwMW1haW9VYUxrVGE4cWdDN204MHlUeEtua3RrRmhlSFhYSGVPSzZFTDVLVU4zZFMyUjhTaUlhMW11amd3T041Z0orOXdRdFdCa0xZR1d2SHo4VzBVMkN4TjlVY1RLT2Iwd3hVK21zdTR6S2lvRGNCbWFyV3lPRVJFN2IwT1VuWElnRnBjSG03bEU5ZGZlWmw1aWxVWkl4WE1XVzJpRER1aXNaK3d4UFo2UnBUbmJPUWlMT0c4MUVNd2V2dFRwaEVRRzhCMmYyN2lNbFJmMFRxSWhONmlXTTJKbkpSV1h5elZvMVNYblkvMmxSYzJUbUJHTXBoVGJ5M0djT2J5b1hPMXd0aEJqT2oxNXNEbXZXcXphcnhvc2JtSGZNVEhueU9TUkNZYVBxdHNQZkNjYkc1T1NDVlk3a2MxM252dytrTXR4dzZMUVNpSnhDdm5KMERVMnhYaHZSdVRnc2FzVVR4cHVjV2llOVN1djJNc2c1dDRqektETEdsbXk4TVRZNVpmSi9UQnlsQ3ZkMUVIZnhLd2VCeDRJUmkzVmxieXZuOG5rV3dJTVlSbUx6aU9FQnE5c05zcGluUE1sTU5INVVPZ200RGpOdC96ZG1BcUV0K21Hb1FFWWF3bHNGYlJpMXk5Q2xnTzUvQTdNZ3JYVEFxM2hwT01SaE9SWWNnMDF6VExDc3pSVmtSeGYxVzNYaUl3RGRkeHp6NUtLY0tmczFMT21IbHJaMi9zMW92djI1bkxYK29IcHZMRDF3a3pLeDY0UlRSVjJBSi9MYjQzUjdKR1ZnV2Zua3pJU3ZiVUJKbE1pc3VyN0F1K09FZytZbHZzNk9HR1dWVURMQlRGeWgvMnV6eVVUaUp5Y1E1NjJMazA3QjlTWlVKREVHVzA4Q2FsSVpCdEFEeVJ6bzZ5TkdJZUZhUzJRdHRZQ2U0K0RKd1RUeG1jVzRXdlFTR1YrTmQwN0FBSk04UjNVYU9CckQ3Wm9XQWw2ZmtYZERIaHFsbm9EMFJRQTJTcVpqN0pya0xZd0VjWUNSbG1BSWVmV3owWE13U0tVRXFmK3JhVjkzbjUrTWwydkZpTm1jZkxnSXFUc2NBYzRhRzVsSEFEVFVoTlNhUTB2TlZOVjh2MW5VMUJpNTBrbVBNQUxVb2NvcFRieE9uQXZVdXN0OVp5VFVxTHlkN3I4NE5FUXh2WFY2ZFRlMHJQMTYvckQ4VXo1dEFJdnNqaDRlRnF2QklUb2EyQmEwbG9EZHdBbFNsQ1dKbmFwMTMxUXNzZGhkMmI0SHlEUVQwUkZMTUVTSWpYbERZRkVFSEUxWlpNcEo3S0ozQUV0YmVoTUkyT3AyRTVjTGpkTE03bE1WaFNMSFNBQmg4dnRna21nckFpWEQyQTJvUkt2ekNqMGdzK1ZxTXdYVklSUHkvNkMvWURBTXVwSTVOUCs0bnhTU0tKZ0Q1Z0pWWVpMM3RGVzBUSC9pOUVhSXdIbUxEaGl1dTBrQ3llT2VFM3JNcUkrNjZBMUdwRTAySjlKQ1RDV1dyTDdUSHFxa0wwb2RYRzdJUll2SnhQSVplMml2SEJrQzBCWktlU2VhSjVnak9veHl5ejJ6OHpxN2xjcm9WVStwMGRUR2VLc0Nhb0dSNkFtUDBNNnA1eUw3TzBEcDFvN2ZMRFA1YUl6dUZ4NmtNYWN2bDhkSkVrMEkxSlkwekNEMUo3TkowWE5ZQUZGSTluYUYwdlgwOGRKMEUzaHdhZHdtRVpSelQzUEVwaUVzK3RrSzFsT0Q1anJheU9Nc0JCd0drQUxSaDFjTGlIYWVzd1JGeGZwWXc4WFlaU0pkMjYrTXVSSHc1aklsUUNWc0RDZjZOMVQ3TERPcjFUS3dLdXIrdnhrQWFJN1MwU1cwU09ScTcxaUZDMk5zUTBJNmgxMkJOcldFMHNac0dSZkpKa3VPK01wd1JBS0NOVHZBYnBoYkhCRG1pbCtqVVNOTkkrQVJ2MHNrQ3Jhdkp6cHNYeitvblN5b0V4U01wdWdrMzFOZTV0UjZVdnE4eG5zTWR1ckRzSUVLejdDQlRPNi9mY2t5WXRJeVNNc1VMM2tIb0F1UmJ3UU42THlQSXRJd0k3cGJOb2YyWXRYbzltdElpbUtwSk9TVzAva2lUeG9lL0RVUHp1VGhSUDVuWWJWM2EvR1NISW5pRTVZN3BBQWR4TmxTNEFzdlFIeE82TVNUVkdUcU1sNUFWeklCWnluWHBsSjRHZzVOMGliWkV2NHNLazlGTGI5Y2pVb2lZQkV6cDF6V1JzRVF1Z2lJRXdSTG41OTRsV0tFOXhDVm5DREVJeTlKV1RFMFVPUGtLR0JGWlIzT3JkNjBPbkNrNGdQeGpTcFkvVVJ0QXR2WDE5b2hYR2pybUlESmxabUJHWkt5Z0tWMEpwS0NFOVN0WmRNZWFCVjdJdVgyQk9aOWdpMFJ5cmp3Yjk3N2FDL0hBdkJKZkJWWjgxSlQ4ZDNuZDN4SkpGVDh3WDMxdnViRE9VYnQzYm14RkFIWmFoUHRkYktzSDZJTEV4NVlGQkJPV1Yvc1hQQm5nRXUrbmh6SHNIYzFZYVpWUjRNcHJwbGtKeGR6Z1JlSExJaUpuWTlXa3RFaWN6YWU0VXVDVi84SFh1WGtRQ2VuRUg0OWtxSDRlRFM5Mnk1Z1VtS1ZENVZ2eFlzbDZMbTJzRjZoTFJkUU9USVpLSFJSNlMyTVpZQkV6VkNLS24zWk42dFBmQmVac1g5a1RoeWRRMlZHTE1TeVNMT2FrRElVUFlXOHhLV0JhWU11RUJBb3FCQUlzMlk1YTFHR1B0cEZiMlZDRi9WNTZFTE41b0tjMzFWelBpTm50R1Y4a3k2RU9veEh1ZXlkR2h3WjR0c1ZaZ2lTLzhNK0p5eml4WlFsbXlaK2hMT0lZVGtWQ0lRWmN0bDVtbTJsbDVnTFdndG5PZm5xZm1jeGxiN2poZk1jY3dCam1WYkxHUHA3bkk1bTVkTGtKOWpOQ2xiUU5oOVMyemJmQkZ1SEY4NXVpb2NhMGI4RVplT2xZOXNoT3F0NkM0dEtoL2xHSSt4SzNZQ0E5T0RrQXNZSlcrTlVXZ010QUZsc3RRMW5uSC8veS9qdFc3L0NHSHFQUDRMb1gzL1YzUmxKbVJUOHNEMDIzQVplUkFXRDl3WExnVU9vNUZyeTNBWmNrM0Vma1VrNHhZZXVuMWZKVVhmNWp3d0NYT0ZobEpvOW9ZYzNZNXFqUURTamNjVHVEZHhuTTVDY1FMQWpZamhGa09MbkFnV3NlWFNkT2tta1lXb0U3aWtpcGpjUllsdW8wb1ovSzVubUdZdzFlWnZSeGhocHN5VlpGclFjcWxzVXI3WVJKR29JOVdHTXdVNWRlQ3VXbkdwUmNrdURza2dVTFZ0UDJ2UXNJQVhRZWRRcjZmYzFNS1pnL0VGbXJTMkM2Nk04M3YwYTY0WTlrRmF1MXowaytqMjNqcWVnSmdtL0RJM1RGYmp6aUdzbmkvNFFEdC9lNFdleGtSVTJzU1BnV1FLZENTOE15bEJGMmJxWU10T0Z5N01hMXpGeXNKU0NDZTk5c0tGR3p3WG1OWVNKQ1lDcGNFeUllS3VoamtzSUhXTXBlMk9uaW1KN0hpQnlOMkxhemRqQkRGMXdlcFJYaU5WRlJ1d3lYM01HT3pYSmk4czFpcFdqSDJrZGJ3ZXFNZlZ3clhhaGhKRmJPdFpQemRpemdLYk1WT0pzWVBVMnZpZ2ZNbWpNem9pWnhqcXRXRzRET0pjSlpsbEZQR1k1S25HWEcya21pOWh5VEdaSnp1a3FpUmZnNlhGcVIyR1RDQ1pad1ROeFNhL0EvejJJOTJEQm0ySmlLbVU2SWd0dFpaYTRpNkQxbTBHRE9SSzY3VU9wTTZsOG5XQzVGeGVpRTZoTVBrUzgvQVI1U2RBSWpTdVZ3RE15eGpNRnpPcEJFY3M3akpzejVySzZ4V2Zac2EwQ3hHUTdBZjVnWFdrVklLY1M0ZS9zaFFNeUZmcjg5ME9YVUFqNVVBMlI4Skp1QWZISlBmUkNBSkZCd0c5UVFPcVBac05zRVh0Qm51V0hTdGxlL09oNThUeXFLZ2NNbnRHTURyQU44U25RNlpWQnRabUJRV1dNZXhjVWVJOVcza0h0dlNPb3BSS0EvT3lEZUJKcndlK0c5cE5kV2NOUXZybGw2VmlLY1h1blpETVpKRHlBMFJUYkExTGs4cVpqVWRJYzdEZmNlM2xkaERPcEpUV0tueEVMQnpoRnU3RzdGN3RhZGcxUHBhZFc5YnI2L1hhOGJubnhNR3NVbG1wZER6WVlHY1h0ZHBhcmVPYnp6NDNYMWVycTlYemNPWVpJbEw2VURjL3huMDlBVXNnYmVRV1Q1VUVnakZpdjhISU5XOWhaaDZSdTZ2K1I2RnZzcUd0a3N4VU14Uk9PUk9teE9xV1RNZENLa3RBajhpTXpJNzVXcG11UmFxYVVXdWd0d2FNeWF4ZUVTd0ZsTVRya29TZjBGT2JXaElLVmM0L2Y4NHNrRW9uQ1VwMEFKK1h3R1p6aTBDcFF5eEJPY1pOc1RuemZweUl6b3NRSG9iTmV4eERkUUs4OHdYM0ZyOWdLTFFDa2RaWWsxYzZXclVTM1B6MWRkZnFGMkx5eDZJSlBLV2FUQ3ZxUU9VdHF1RndSQ1pCdnZxQ0RHMFZGUzNUWW9xa1dNaGlPSjhXUllrWlFLMHdvWVdkU2lXSTZFVlJpWG9WM251aXN3SmUyQVROeHBZbGpFSFFUSktZc0t6NVIvdUM2VmJqSjRzMGt5Wk0yV2Y2Ukp5ZkZlczRWemRtNmVaUzY3blJNaUM2cVR1ZHNQMituNzNPZnJPanRVTzd2M25BY2pZNEgxRlRLeWdzaXFEelovTjNjVCsrcU1pUGozOW4vblJjME5uY1BtMVVIZnJ1M25KWEhnV0NPUmJHbmhRLzNtajA0NFZuR0JZT0RGSDhsdVgzdmpzRUpLa2JvbUh0TzVmeGJpSzRkSTFSRWdDY2hGekRJZUJKR25QODZoQ0h4cm0yMWVRM2JiMm1uZ0wyby9NaTlRaWs5NWhuZi9EaVN4alhidEtKOXpiUVFlR3k5blU3Ymp1ZGR2eU9YZEhCdURlVituVUQxL241YmtZV0I0WWdtSlBGMlBPTGs4TnhmbmJteDFWTkNWaVdmeHB0QVhtZ0JER2h3U2hYR05OUkVJTm5hSDlIYlpPY1UzdnRyU2VTUFFhbm9iSkI1Mi80eFdySHNhR0k4ekVxSmI5ZEhvSFlzMnc5YzZyUzh2WjhDcExma1RuVnFGSTI1anR3ZDlvVk9UQ2NvMmovdjVienJYOFBQNHd4VkZ3STRxb1lZejg2Y01BUmNNWlBENUJsMjdic1BYTnErLzY5bWxMS2Z4dzNiNDVlNDZpbUwzN3dOWS83ellQRjFYUkh6UnlEQy9LQUJ6R3ZkS05DYmpSZ0lJYVN6ODB1VW1UMEU1V0RQdFRTVEI5V09UNFppYnBJWnVpZXl3MkozbnlnNUFtVTl6NU5kcEZjamhKYzFjK2pHeDBDRmt2ZzJEajZVM1VKVGx5SjRKcW44SGRDbDU0d3FETGQ0TkJXbHp3TEloSWhpeUl4R3NTNVdNa21PNWlaTW1NSHBtU1dxd3hVeXMyNVBBS1JsNTJaR0h1dUdHUnFqRnN2aCs3aGJVYnFlVnlMRC9pNzc2NUJuU3pUaFR1NkxLb28wWk1nZllsaXJyT2NjREhYZmtMKytnNi9VQWQxNW9NVi9KbjFwYTR0QzZZQ216ZVZUcWdEeUQrYyswcXBuK0FTYzV6cUpzNDVLYWc0aFJ6UkVjTDRDSWhFMllycGZoams0VXJ3TVF5akJBUW9NRDZGWVppQWNsZ0ljOXRFRk8vM1IvRVQyNWdJaTRNUzRQRG9SUmtsWWlRbUMxWHVISTVBUGw4RUd0NnBSRmxNRWtZRWVYZWI1VlRScTZPakR4ZExCUUpwOGNOcGNLK0txTEtXdTB2dVZzaVN1azNpR3hwdWlMOVRTZkxRWGZETm5VQ1lycGZRTDZWTE9KZ2lOaDZKejNvUEhCdU5qTWNVR0dlclQxN2xVbWVtMTVHMTh2TnpGcEdOazlGWitqWExxajM0dkh3M3ZuclpHajJMcnRFcHNBYTRuam5Ici9jOXNjV2JWSUpQcmkybXZTR1NsdEZjeVViU3NjNVpocnZGV0JnU3RXU3dyK283TjViSnFiQklTd1hYank3eTNwaVA2eVhzeHZYUXFjNTU4WVE4SGIzb0JSZFJWa1lWUVFpU2hraUI2ZTBmVXdRZmI1OVdZSUJacDNia0lwMk45K0tYbVdsc1czZTBuU01RcUQ1ZisrQTZZejQxMFlnbG1QT3YvN3J6YlpWUUFJMUZ1MjFzbXZuNFhZUDNnanpRaEhHNFE1a0l3bFFCTjhiUjlQb2swMEg4NU9KYnZaOWVUT2FYZEdXVk1OZ0NXSmZGcmJwYWhCcVdYUnhydlB2cGxZay82dFg2djUwQ1RSS2ZSU1BqblJ4UXgrK2I4eFZzWGpoVHVHblcxOWZYUVBwbUZscUNqdnUzcm9OMVRxczdLenFxcSsxa25kVnB6NVVHTG43N0FsL095RHprYkpyeUpjcDdVOFFNSFhRVjd3YnBpM1R5OUp1TG9pNkdQMHdyTTJIeDRtd01QdGc2TkdEYUN2Z01td2VveHhTWHM2NnNyR3E5bHE1TWFWNEU3bjBFUlRMRXZTbUtEdTJqamF5S2NBUHJVYTN1RWZhRks0eVVqL0QrWXlXTmo0NE9oQXJqRHhuYUFuN1NsdzkzRGNzd0ZHaTRoOHoyVW9vbW04cGtVck8xcFloZGROdjE2cEpYYnNVeExIN3oxVmVXdlFBS2FFblU4Z1lyeXcwaUpBbzhiQVNtVVVuMDhybUlsdFNLcnlJOEhuOEErbTFCVndHRFJNVklNRVRnTkdnV2VIZUFYdXNxTzFXYzBXallIY1pjNmJXa2VTVzVhOVhweTFsalQwSWQzT28ySjVjUE9oakUybmJXdTFyZE82S2oycG9PMWpzNjdidlZBR2tMa1JZM3AxcmFvdVhlNm9kVkhmcXdkQzFQWFpya0ZBUUpXaGVXN1J0MUZpK29aSDNRTlhGdVNzNFE1T0VPK3UxbHNQcnE5VllLcGZYR0IwZTJmWnVxZVg3MjVaZi8rK25YL2Q5WFhwNTlIdGlGc1BSUmxpZnpPVHI3OVdVQjJwQ3UwTzlzbnExNVNGTUszMk1UdmF5RmlGNzNKZXBEN3ltbmR4dXN2c0tXVFltVjZqTDRQdWdVZ1FUcGpLZndPeXhEWHd1UjVCYkhQNnAvTW9hU0VlSFhRNVlPZmtvYzE0bExZTUNLbEhlSThqejhxU2F0TlJNNEVVZlpYSndidjlJamY4WVJnSnpPVXNqeGpOeURYNGx6VjRKeXRLUDQyMnhkVERoZTRHNFhnMG0vSGFtMW9sTU5JbUlEM0VtdXF5a2FjQk45ZmhkeG9iR213TldBR3JDR3dKYWRVc3ZhQWZyWXFxVDlTSFZkMGdoOWRGMkRGT29sdFdTSUxFMVR4VHVpTk5yc1c0bjlLeDlGZkZnUE9kQkhEbUE5aU8vUmxmc1RuODJqMGVKcmlxZWFYRmdHcVFYcWxUYXNvSThtalhRajFVbjdvYXI3VUpBOFJIYlkvU0gvV3dZa3NnYjlKTjkzUW9VZ3ltZllidFdRcUxwdEh5dGlXZ05mbGtndXd3ZE43TWltdHVScTlSRGIvWXdTUVZRbitENzlwS3loalIwVlZadlA2SWJTMG9iNGI1dEYxZXdvME45OFlWc2x3eXovUlFtbitnZVR3b3c2L2hpak1xeHJlcWh4WUl1YjZQVzZpUWVhR2g5cTBvV3BMazRmdlk0YXBQZzlqRWV2UFpZUm55OHF6Z3FqSU9XTGhhNjBRS1kzWTgzUDkxa01JcDdRMW54VG41eGhNb3QrL2U2TGhjVnB2c3dTMDlpbnE1ZXhpY1FsWHp0eVZkazU2bC9CVGJndk1iNTBhV0p4bitsSTJZR0xYMEU4TVJWbE1yd29Dc3FtaVVVQjRPT2hYZ1lUcFlySjBGY1g5NWNmNFo1cUNvbzBtcUNrS1JhVmFEUlJFZmdWWHR3YkNhUVpIVTVzelVKOHJLN1ZTVE1uRnlNTytzb3RrOVdZcnJWZFAvQjJqU0V2M0dqUlQzU01uUW56Z21tVjZONkxBanZaOEZMZVNPLzN5OTFCZWZxK3NpbzlWeHJUcUxoN0tNd1p5WmlSWHlsMzJhTnlrQStianRqT1gvd0s0aHFvcUFMbkJRbk13QmZPUkJDbUJ2Z3dnOFJFRUNMOXdCMUtvaHBnNkt1TEZ3cVBtUHJqMDB1WHhxZm56c2VpSW8wbUtvazFCU1VhVFZBRUxHSXdLU3RFbUNpdUFSZGg3RkFBSzZQTnZLelZTVUdrbHlZR002a01DaEZITGNTVjNNL0VPZTQ4ampsZUFkZU81R1FQVjFVMWtKTlltMTZLL1hMcXlDYytrc3hXUmpHSVJJWXkxQ1l6eW4xeStNaHZwVWtxNTZmM1AvMG9TU3JnSnYwZ0pKNVYvZ2Q2UHBrNnBrNFQva2Rnb1BKc0xnbGpQcSt2N0JObWhaYUR3b1ZUdU1rYjQwUlhOUTBPOWFSbkphTFJuUFoyZzF1T21WYlB2a3Jra01rZmI4anJlcXFhVm9KblhzN3ZVeEJpenZLalZjSVl0VFdyb1dDZ0o4Tjd4aFhFSkVLaFJNUzQyb01TclphZW81bXl5SzZzaDlkckYwUjJxVGVzekFZdWJtbS8xRnVrYUhhVVo0MjBGNVZFNDVtcEU1MXpqUysvL1lyV1dJTytjL0VuTzZKVDhXdmxKUVlQYllJT0JsaEY5ZVZxQ0NGbWtzTllpZFF1ZHQ4Nk1Wc2pGTUpvR2c2UE8zSDVCS1FBTjk3SmJxQjkvTjR4bDRldThkZG9IbElpOGhpTDdZaXhyNzFyZW43OXlIemprY0tMV1pSUVVRYkRTOE1OdDZoWk1nR3lidjY2c1VlZHBWU01MUzJUdHJZMldTclBBc3hhNk1CU0EvOHZ6T0lUU1RSUWhlZ0lLRWtHUSs5ZXViRDR4MVJUV0pMcHlUZlZnQURzRk42THNBR0hpVW1XM1Bneko5dE92TEZFUXVNbUNRbEE4aXlRYzBWL1JZdnJKVFF5R1VnYmlxT3ZjdGszNVpmZWdFU1FLbGtDOHh1TG85dEVUUG5OWjQvYldyM2UxZ2F2ZDJJM3NFM1NUeFhUMTFaSjUvSFhoT0NJajY4U3lQM202THp1UTlxclNTSkVuU1pMenJkN05HNVo0SGNqNitWaDhPK0UxQ2tlOTFPS0RtODFSbE8ycjAwVTZoMy9ieCtMVU5Fa0JzM3BvVWNiZHo4UWxZNXcvTFBUSWtORnN1S0RwY3VleG9xaUJmb09HMzE1VlFFQnBkQ1lOQVNrRFRGRktJakE3N3ZHT3MzT2NUM3B2L1RPSkJMNS9sNWNESnlTNVJqTUFUVW5QeVVsbjZzcE5VZGZ1VnFDbDk4QmJzUmdIKzdQVm1YU2xRRno5SHNlKy9MTlo0RVpnYTFvSGw5Y0JzcThVQzllUlRYNXhybjUwaWJUY3IxMnZINi90b2NJYmZydzhFZS9xTlA5aWpSL3Zxa0srRVE0dkpkSzVNTktURTg0NVhTOFNSaEFTeWZRd2MvN2UzUGt3SXpDd0RkRkxDNEhaWUlscW9jVXZJRW5XenA4SXI2WlBqTnJzS0hCT3RSakRvYTZ6UkkwV0dEWERycWY2OHNwT2VWMUxqeFQyaWQxRjhtYUhlWG1rVGIvYk9HbXJYaTRqUGRBSFViaERMR04yOGhrb0ZSRDlCd09NUXY0NGVmQ081ZUVHelVXZnI0Z2dlazlNaGtFUTJ0eXlUWVFRemU2VU92bG8ySWlyRkJDTGNNYWhONklZUzdNQnJqL25yZUhBODdidDhUNGlLbnViQXhtMUsyc0JFNk0vS3NON0dwVG9MYzFua05IcFJxbjRUWi9mL21JbmgxVjNSd3BnVnpxWCtNNlEvMlhXM2Z1VmlOVnBicEhJYi9UUCtGa0JCWHNWTytnczQvcEdpdCtiV1U1SWxOK1RCRU9ZRGZjbWdOU1czdHhmWDRWR2VSaEZFcGV2dGhQaUMzbzZuekRHWlRtRmJlcXJJRmMwMWYyVmd1S3VtWStDWCtrTGZZRUo1UmxkTVh0dDdnajNJd1AxWXlGSHloWVlHamswQ0tXOUlsNkp1dk1nSTczZVp1VFN3Z1hLdTB3UUFCQWtRS1BLcnQvUEoxUEZRaDRhUFhsYXNLc2l6Qzc3L0krR0NPaHd2SEp5VE5jenYySmwyNS9EYTdBMGVVU0l3d2RCRmluaUJ1NXNNcHNmdUhDQ0ZheEFVOERYajQ1QjgzbHlzcEJnSTk2bVVScUVoMkd2dmhnUDdNVFZISWMzTWNVQndWRGxUMUlHTEdITXBkcTlDbmNWY29ReFk2RVk1WGVCbEFjNUQ1R2NnQUh4NDRtS0RYVUtscnpua29lMFFjNW5CWHFxUktScUxwWDNaWWdPVWhlWloyUzVDVTVFbTNvTjBDRkUzSVFmYnpLUGJSbWFoV2xCazJRN0ZlZzBlU2F1UTF2SVB3M05zeVJheUFuQUtLSXZQbUdoVXhXZlpGY0p5aUxsRDJ5Zi9JODBXZ2tubCs1K1pHeUNMOU1WUGVGaWt5MjNKQTNpeUtSRmE4ZVduR2ViVFN5ejArOCtPb0t3TG53MWxLT2o1R3E5M0tEYytkSXlYWktOS21WdTR6UkZsWkEzdGFLbEtBeG1wM2pLaXBLcVdpRnZJb3dOY2hhUUcwa2V5bzVMcXA3Y1NjN0ljb3plRkFnZk1HZlZwNjIvTVJzRmhFNmNqQkRwRkNLRHkxNklaRFdJSm9iV0tCTjdLSkpaRWdYSFFMYnQ3a2lrVmdzVXVzeWY3bi9rZlZFU0lDUThTSXJERnNzYkpiWlRDUmJSVGd5SW9DSTZ4OCs4S1Zzb2JNdFdaaHcycllKazU4SHg3YUdvNVhOTGRHeWNLVDVXcHAxbXZBaVZ5STVPZTRxamw5SG13Q1pTSHpDbDcxNTRVejJwa2xmRzRGMHpDek0zaHpmOW0rd25qV3QxVTBsT1hoMVRPbTAwNFVnNzYvNis1bnZvZ3M1bUxKaFBESzZqVWNkYlBua0p4MitDWGVrU3Nod2JZeEhYaEFreVVOL2dWSGJqQTgxVnFjR2hlLy9RQkJnLzZibzIxQWZnK2pHRWlSSjJiQzZLR2d2eUM2cDFUdGEzampVUzRhaUZYeE9NUWlUV3R6V3YwQWU0Mk5Nb3JxQ0RYVEt5OVR2VTF3NHMyT29FcS9VQlo2RXFjUWMzUkRpWTVIaWtIcytLTEg1SGFicjBQK2JRN0lBQVN2N29Ed051K25hSjJvM3U0SlVrL3FwUlI0dTlLZU5kcENJQkpYRDdzQjVrcFJKVkNhRFJLQ0VLQVFTZzBsdCtxT0pyZUVsa3dFRGtTd2d1VEhZeHhwR0JOWVFUS0Y2L25YSVhjU3F3OE43LzdvMGN6QlRWOUM4S2tNRlF6QUZaZ0c2aVFCZGFsWW9CSnpRc0xHZ3hoWndOWStsQStxN2tURmVmbllrZWNsTzNNRjZDQ1lSZjM2MlZscFczS2R4MUpUVzVRL095NndwcUJQL3FxNVpRVmV6K1FWczJLR3FweTB0akVoRHFDakxSK2JzM0s2SUNucThVVW9lVnhVVjlwWkVLZm1nYmFwaDNOc1U4VGZzeUlkZ2w5MEVEZzVtWk5ZQ0J2bnM3UkdmUDZkVjluZ25TS1hWanFmbXh6d0d0dk5DK25aTmFaN1RHaDNRVlliN2RkbVZ6bHgxNmVyMEMyeW53Wk1mbTU5YTg3MnpGQ0Z6R0x4SG5aQTV3d2xOOHhnY2NnQnhITGQrdEI5RDkzNXZ0ZjYxRjhYTy94K01laDZaejh2TGpvZ1c3OFFkYkNDSzA4alpmNHl4L0lHWFRMS3JHNUptRFZGcEVCVmY1RVFvUGg0OGJZWm9IbEQ1aFU0ZitmenlEZXRKTUkvUG5iZnl5ZllsZEh1Wk1VdnhJL2ZOcWFKSkVuRVJHOU5jcEE4dUI1OHhxUmp0NWFuV0t0Z2htOURlZWZyVE5nNEJoNWZMMUZveWkwd2lZMlRJQ0ludmgwaFp5N0pvWWpFZVNLM0xMNXBnR3NFYzhiRllORnlxMnp6TGcza1h4eGR4T2FCdEtJdGRWMno2Tm9sSHY3Z2NLSzJNVENLMzhNa1ZMaEpYL2hCQ05obDR6Um1xYTdkWWl1dWpqbFFwOS9zR1Zhc1dkVUNiTFh4cTF3aVpNck5kTGN1dVRMZlQzUkNJait0NSt0WWp0M0o3V3J3OXEyNnR1SlhUQTFieCswS2h2cTYyd2NEWU1RV2JkL1JkVlBTSHhuUmNwVnBsc1ZzODVtaC80eWdZK29jUEJVZ2xzSjhTUW10SEQ0K2l0WlFRN0NlVkVBTTZ4ZTg0Ym5Wb28wZEhIQW5qZmhWM2s5eTFPUTk4dU9Lci8rVHZmUE82Rlh0WUsvNVJYVVo0WDl3VmVlVTdhTkE3N1NhUDR1My85M1JVaGpSMFVKazhmZnNOelBXL1pUWGtmdGsyam5xUFVEcnlOQ0FsdGxjMWMybUE4aTFiZ2lQQ0dvYUNSSkoyQ1N1UC9hS1JqMUFndGVyQ3BYUGVUSkR4ZUdiMUNFUmNVcTNjSXFkN004OWRlcCt0aGlnamNzMHZ4d1NWSzJna2tvS2hnWWs0Q1J1TUI0eTB2dndFdC8zcGw4NndSN3lpa1FIUlN6S1NlR25WZXM2YWw4K3lacm1mTTFKZ25jZHBId1h6dzhZcnNES3FkSDVZTzcrQ0dzQ2s0NkFwSWt5Z3dBQ1RoajN3SWJKS3dZSUVUU0p5TGZ4OThKbzg0ZFVtb3RjcXZpKzdwa2dBWHZWVHcwOEJYc1cvN2YrQzNyOGxEaWJBUWw0OUdXaFBSZDl5NU9YRWxadUdoaHBJMEduZWlyNFBUYzgyOUZaV0praVZJY0E3OVQ2bi9DZWdjK2E4UDJjMWcra3JoUmEzU2hGeVRMT1ViQ2VYd0dPeHVRU3VreEZoVGhiSmd5NjF0ZkNsb2R0ODdxNlR2RG4xKzh1V3ZhZFp5ZDYxaDhlL1BRUjRKMTV4ZDgvZnNJdTlVdlBlSHQ5WHovRk83dUp1ZWk4Vld0MXFXYkJva2hsaE9Fa3NMcHZGWTVHY2JDVnIycUVJdVZSWmdIM2lVeXBxVVl1WU5NUGNDR0tvUlkzbzA3ZUZnMWY5WFoyVGJxWkRyM013TEF0cXVtTlhaNFNBZCtJd0Z6TlhZOTAxQ3l3TWgwN3ZZTG9uTzd2OFZ3ZUZiMzlLUlEyaEp1YU16NWxhRWZoaitaTzNtZEtWZE94bFpkcXdYTzR3NVpuczZXV0p5dTRIOGR2TEJPNHNQelhVRmpXU1RUWk9YVHpwTkdOcG9xb2JiSEhCaGd1aTRyMzVleWUrL3RMMnYydVRlOVI5SUNxK1lQaWNkSjhINWlaMXZXZnkydjlzWDM0OXNmY2ZQMkQ0aGs2TTA0bmc5Uk5qbjBvbGhlOVhUWS9ON3FIVmJIWmY3b0hEbXA1b1ZrRDg1KzNSNmp0U1dRR3QvWG5SdHN0dml2OUdLbFM5bFZrUkVSdTgvTkxzbVhqckc4L0VDOWIzZEQyZUZTbWVaSFZabDQ3SSs0b3pKZTA1MGFBNVF5QTNzS2dLQk5xemJ6LzhoYXk4TnRKczEzYVVGK1pydjlxNVlQTjZJc21QOEF0UjM0SXJXeHI1S2RjVjR0NytWVHd4My9NcUpPYzdRbE9HcW9paDM2RmpsemY5R2pQMU1MTnltckIvS21qYk5nelNmajhyL2IvYjg1RlU4ckhIZlFjY1pZaGtvdEVqOHA0TzhEMGtkbTR6dzZQVE9FMWliTkhPTmEyWktHcHB0YitkbWFrb2RtanI2Ym1TQk9MR2lGN1dDS0pYMWwxQytRZDlHbFFYQkN2UWkwS08vY2pUVDU5SElaNG5rZkhhQzJJaVRQVGdqYy84NEVoazh5SDBzYWQvWEdyTWZQVXBKdlBKMTBDSG5BeHdUdUNITzBEUXRIZjlhWEd3MVdwb0xtcWFQMzlNQXFMb1I4bDMyVHBkamhXVW9BK1ZrMEFsK2xFK3RxSWczRUVSNWlnc0NqS3NjQ2x5aEpTT2NFR0ZDNVNqSDVXSTlUTSsvY2k3cnk3WFZTOHBIMUdWa040a1BIVXptc2hhNFVmblVNci85dFRPdXg4VlZSclRuMzdraU5WVlVMMjRmRlRwSGJmSnNKLytmNHlNL205djdlalBsYUtxRmdQcmtTVmZyS0lLK3hzNHJBMUxmbDJWeEcrTWdjSWx0ZE51eCtKWXJXUGh0S3UyZHNybFdGUlg1NWlaY3RmVUJ6cFRzNnZ0anV3cTZRZ0V1bElkRG50MjlhYzJrbEZjNGk0TitOMGUzaWZQeDYrMEs2M2lONW1VM3FqTm9teS8wa3FDOFdaUDg5TWlMb0V5dStRY3plZXN5dE5FaE14ak1IaGtoTGhlbjJzeHVSUzVwRGVyTU43dmIvWU0vOGt6dkdOQjhaNnNqQ1FTekNON1Z3anhyY09kSkZMbmNDdGV5TDhpNkRqUmNUUHRGYkMwUEsvSDVlck95K3RPNldKNXJZWUNPajNmWU1nL3BDZzQySzF6eHJmdlZoUmVaQUl2d3NTQmhsQ2NBNFRoOVN0NTFmdHpHTG14NWt3TC9GajdobkpCUUo5TDNhanZKeEcxbVpQeHVwK3R5ZUNEZUd5eXVjMzJYM0xBZnpZSjE1allCeURaK3JQZmE3S3AxVWFqdERSYlU4aXVGb2xVZHJ0S3JFNDFvQjl2WC9ob01uWFAzb1h5T2wxMllVV1h3VjdkeDFZbmZkL0sxTkwrL1AwK2w3YXJiL285RnYvV1JNWHJYOFpCczQrRXh4UFRtNEgzbVJQemtyR0JDZC9WckFRbnp1LzVOWkxUOThnQlorT1NrcS9MSTlPNnlBVldOVE5NRDlFcUZxeXo0QjdIbDFYaHkzQ1BXL2JFNmMyRGJEcWRQZGhNeitsU2J6MFREeFI5WURCWUpoQzA4Q0RZY0JwQ3NrSVd1clpqRE1ENDMwdzhETEs2REQ3RmpSejB3Q1FBeGQ2TWVXc3JHWXpLRmRXczNqNzU3SEw5T2FHWXY5eHo2MnZTaFBQdlhwL3YydjE3a3U1MHo0dm5kN3ZXM2ZqdGt4R2dYWHA0NzV6cENaYjNkSlFIMitjOUxqS3dyK0xOSmJsemVVN3grUUdYeUo1Y0xIRjRmZEtvTWlDcDhiamxjd1V6V1c4QXhSdHIzd0F3V0Q1UGpRYytSQXh2aFZNU2h6MWpHRGp2RUMvTFc1SUxGTCtBb1pBMWk1VkQ0T25QUU5kZldYRnR1d1NhU2dYN201a3FGS0RzSkNxVFRjbWtFZkJKRlByZzFtUU9oZzBFMWhUSnZnRHYvc0lRbjljY0xKVkVMaHRrbjkzNjhqNWRmRUY5TUNDSlhnSGFxWGJiV3gyMnBzc2EzaXNJLzJwMkZRNm9YZ2Z5UzB0ckI2MmtndVFsNFp4T2RtMlpYcEtFY3Iwb0VpZ1ZTMHBMNTV3U09wNHhxVjllMmNmcTFJdW4rdkdmZy9OSjRmSndVMnN3VWhGdTN4bXRUY0Z3eFdUT3J3clJqem5XT3lMRmc1eFBuS0ZIRHoxeWJPbWhuRkJQWGMvNVcwZHZsZmJzUWFaeEQ3THVURHI0SXlKYUpIc29MV1d6VExvUVBCUFdOenZ1bWdWYXRVdG05T1U3WmxjOUJ1ZmIwTDZLREw4dzl6Ym9XazNqZW52dUJaaThxbjJEVHk5MXNPYXpRazI2UVZObzR4clN1YmF3OWpTTW5OQ3FQMGE0bjRHN2V1N1I5WjMva3FtUDhadjl4VExlQyt2SHIvZWo4cm1BMWxadFlralpISWxjVnMyYnNZVERsdEtCOXAwMnduT29aSWhDSGVleTVxSG9zYW5vL2M4SVRBaUZSN2E5OXJoTTZ5ak1wNzBFQmgrcFRaTDBuTURyRzZ0bnVNZzVPbVhIUjhIZ2wwQ2JiUW41Z1ZyakIvWnZIQUdOdWhUa3h2REFoZDA1UjB1bFRpQndMbVg3dnZrbzJXb0gya21HblowaWNycUZ6eWtaVnVVeWpRb2wwK2JHMWxxQmRUTGJ1bk5zamthbXNEWExsRmFHOGptUDBDRktaWUYxa3Z6MTA2Vlo2NHNLMXk5WVRxZ2N6bVlJZ0t2N2JSV3FtZTJDQXdlMmovQ2gyY0pNeFFOOW1BbXY1R043Y2VSQVlNZUJDZUQ4RkJIa2pMa2lFRGdhd0FuM3IxNkVOUVFZdzRIRmpsTmNLdGJ2eXcyUkVWRWNFVVAyUkl4b2NudWtnRWt3L3BmTUpJRmxhOFJZbVlXYWdQd0djQ0kza1VjaW1SU0pTdHhKN3lPUmJJcEVNaW9TeVhDbnRKY1NVZGQ2NmpmZzlFYThTVTdmTjI0bmwxYnJPcGtrbG1paXROTHl5Y1JGYWRJY3BVbGhsTlkrZ3NWUnhRcUlWUVphNW1GWENsc1NVN2ttTnRVTnM0RUpKWXJJRmsyVFVaRk5ia1EyMlI3WlpMUHoycnZIbEJoR3d3cERPQWltZi9LZUt3MHJtVkxlNzRaSkVQUGdNVVJhNXB2OXZUTEliSVdQNW1RZkw2Y0RoWjE1Yi9UdkU4eENWenUwM09UdUd2M1VIZjZsUmlhbEJKTXIvSjIzSnVtREhEQVZNVlpjVmozSnpsZy9rc29QaE4zS2llNXBwcXlHdkVnODVFQkZia3lWRExndUo1bFc2aTcrV3VxdWtLRFdpSFZ4a0p1bzZ1ekhtRVNtRVdkWTFxTGNMc21LOVNWWjZTSGlTQ2I3UzdMaXV5UmJFU3gzNGYxcHpvKzdNSWxQWFc4bUNVNFJSUFFsQlQyVVFLN0pQSkZDTnBRVWZJa0ppcm51c0swVXRRNWJsZjZ1ZzAvR1RDMjlwNWxmdndjKzQyM05uMzZPWlkyUkh3d2dQVG1JV2hDVHlxdW5rbldqQS85Rk5jTnlNSTQ0YmJISUdaenRobk5LbzNGcUxxMElMYkFkU0h0anMvY0xBZXBqSTlGbHRRZ3c2TkgybG1lRnNhRWUvanN3dzBreDZnUEk1OVcvMkNhK25MSDQyUDlockt2K0hKUzg3blAvcW1PWm5uSUFqbDFGOTNkM2xRdGEvMnpjNmU1RnNmdVBLZjQxSWVqV2ZNUlNxMjZzMFJZcFZtZXpjSDhMM1E1YlV2SEpMaDhkQXQ1d0dCRFhCdS95TUpxczJEMUoyQUwvd2s1NCt0YjJsOTk3Qko1NXRmeUR0Q0w5SmZFLzVBRTh1ZklMdXlDUzBGcS9KWVYyWURWUWorYVgreWVYeGtYUzZPemFhOENnemFLdUU5V2o3WFQ1cGJEbzRlNGJVQStqZ3VUZ2pzOW9vYi9jeCt4WVl4dTdLRnFCdkR0TE1MYStybzI1WTAzTXJhcnUwVHN1MXVNU1lwMWVVMk5vNlJwU2VwZjNZQWRBV21ITXMzTzVCS2xWd2ZXQldvUEREcDVZeHlZYUxPT1dwY1NTNDNxeVRJcVpDYnZIazZza0w2Yk5oOVZPQTdWcmc0U3ZUdTlkU1UrdUZLWGlHNGZGM2IyamRVNGZYdHd6M3dhTWhURTcxa0RmK2xhYUJyS3Y1VXVUOTMxbkJNMFdtaHhmbTZTOCtEcHUvaG1GOWl2WXZ6ZEpudDd3MkdUS2xsTVNwV0pxT1JuWVVuTVRhT29Hd2Nmb0tKc3NqR2x1Q3FGbG1YY0VHQXRqbnAxYzBsSTk2SU4xalFrVmphdDR2ZDdRRDhqclhIMGUwQ1pVQ2NGQXZRMzQ3L3dqM3lFNGEzblRRbEU5bDBzL1JnNHZUeWtxQ25TOWkwOTUrYWdVZWYyeWgvZXVTRmxONkxFbldYK0piV1l6UFBaL3d2TzVYSDVGaktMOHFKTkU1bHY1K3llQ3VvcmM4SGdjM2FRR2g0OU9keTZvbnNqUzZSV3I3MnVIU3huL3RWQWdOZTAxaWxTWFdSanFZN2pVWCtSUHNnOHlCQW93RGQxSjlpeXowdHlEK2I1T1VVSmw1M3duOUdoK2hCUHZ0bzl6S3JoUEgzYWxLZllQRmR4bktidi9QYlcwYVpsKzNJSG1WN0pGVXVCQTRPS0g5eGdMdllmL0k5UDBjOEN2djR0M0FmeDJzZlppOThaUHY4MC9hZ3pBaUFJRS90V1pmWDVRTUdoYTl2SmpuS1dlSmFxZUltZ3B0N1BuV0t1UXRDeXdXa0hLeFc2c1VQVG16N3R2dklROG9NNHUzUldPYjhvZDRITzV3eUZwUGVxS2lhcjBHNWFqMG95V29paFkrUXdkcHVORWJScVNZYmZPM1FzMWRndFB0dUpZc3VGZzlWK2k3eWtOWUdhT29GWldxYU16VVlTMVVxZEtZOWhxYWpyVVVpVGwxbmVBTW1BdTR4NzVraUREeGNpbU1KWE1BRVB5bEdIRXdFS202YWJNV1dVSUkxT3I4TzFjTTVlQS9MeFA2QWJ5UmZVRlVjMXVvZFZpdHBrajdRL0hVeW5EY1cxWC9CZ3d4VGpqODN5VlV3UmpiUG5KU3h3c25ZUVdpbEI5TEppNWN1ODdaMC9WZ25MTnIrUW4vRkQ5Z240ekk5Q3lPcC9MV29Va2Z5Q3BPSTZLSWFXR01WVXo1Z29oS1Y3UG1hUWNhcUtvVWs5eU9NZ3U3NFFkWHZKdUhwMU1WUjBudUQ3Q1h6YmRoN1NIYkVhWFRHZHV0dlVNVDBnZEtvMjgwanJYQ1ZOZWJUL0xWMW1PUUw2NDVqSWxEMnlpVDZYRGI5ZVV5OWxEN0ZoakQ2MW1tQUZDQmdvQTZDTkRWeUpnU1RoZGk1MGFaZ29kamxtMDJXZlZEV2czSUt0L0dWNHpTS3FHK2xJVFZrdlJSU2p3OXdvSmQ0eU1EelZZTUkvdjZndWcxekNTdkU5SUxoRnZWVDhqc25xWmtOS2xjcmtYOGpPUmEvSjJtaFlKWUN1TzY2L3pVczNqRDB6RGRMVTF2MFZVTEFhdE1IVmJEcE9rQ2QwMlZjTjZaS2N4UDZoZjNGYnNIc1NCMjI2YURBUmtzTWRyU2JrdkVXenJ2aFN4Mi92U3Z2UGVTa2EzTDZ0ZmlQdHdCRWR5T2dMTXpFaDg2TG53aTU5aUF3Wk5HTmFsUTZkUk1tWW1aaFl5VVowU1pJSzZ6VnRpMUVLR0RZU0V0Z3JyYVB5b1R2ZkRSaXJxalB5b3dkZm5NZDdRb1VzVlQ3Tlc2ZHFPN1d0c3Q5cld3SWp0Wnp5cDd6S2loWEhXOFVuMTdoZmtObTdVc0JhbGdYMVlJdmw1ZXB2QllSblNtVjZ6Zk9XQzU0WGQ4bTN1dGdGVk9qNjd3cXlRR1QxKzFhaWV4V05vclBNYjZCVkg4UEtBZWg2K3N1MGI2WDc3SExNWEFBQUEpIGZvcm1hdCgid29mZjIiKTtmb250LWRpc3BsYXk6c3dhcH0KQGZvbnQtZmFjZXtmb250LWZhbWlseTpUZXh0O3NyYzp1cmwoZGF0YTpmb250L3dvZmYyO2Jhc2U2NCxkMDlHTWdBQkFBQUFBRS93QUJNQUFBQUF1MlFBQUUrREFBTURWQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBR29GU0c0R0RIaHlIR2o5SVZrRlNnbkVHWUQ5VFZFRlVaQUNGTmk4OEVRZ0s4empiTFREWFNnRTJBaVFEaUNnTGhCWUFCQ0FGaEh3SElBd0hHL1NyRjlpMjVQQmgwQjBRc0xwNmhTdVlicE40Ym9maVpQeTl5OGhBYmllaVpOc0I1Zi8vazVMS0dKcEVUVnNRZERqL24reklRaDIzZFp3anJHeWFOREowcCtwa2t6R0V4OFllbUNxdXdHMGV5REdwc256MTg3TmF0NlhSbmk4S1ZYZ3BFZ09kM3A5ZmFUUzFXbWJ5elJkYi9wR0Z5Y0pkRjVYcDdaSG1sUWk2bjZSRWd5dVJ1VHhkZUFMTGFkKytBdWRZRnlyUGN5SlZ2S2tNcXpqUTBMSERQTXJMTDQrd3hRUFBORGxzOGMrbEhuaW5wdTRlcXJ4L1ZLZ09iNTZ6ZlRDb3FncWRxcVF0YldsdlBRUGNZVVdNdThIenV0Vzg5NU9RQm9RWUljUUlBVUlNVVdraUc4R05uYlljZWhGWkxEMkhEVFd5TVhxeFJacHUxZ3ZsRUR2bllVT1A1VHdPa1dDbjJiQjI3RmhRRnJPS2pmRFBmMlA4YjU4NzM3TUxXcHA2L3BWRXBtbmpwWWlHd2lKRUNNMmFpSXdmdW4zTkpLdnp5SWxMWlZKdGR3cUVEMzlGL2RLRzlzeDBhV3doSGlIU3l1ZUs1UHFsSWJxZDduYm4rS2JtNTRPVWZNbCt0M2R6bk5PbmFJcmxlcFAvaTZaT2JqOVpsc1FMQUVIQ3dyV2NBTjdsQ2FuYWJvRmxoVkw5Y2E3M2txWjQ4SUdwQTZJTUVPU0VtVVFKcktabi9GZ1JmcUsyeVRWNXJ3RUJGQVFlNnZ5dklZM0FNc1J4WVBjQW9DaXErT2RmVVRUYkhWY0w5QjdiTEYwNnM0VkxTQWhKckZaQ2hNTWgxdjdQN2RlTk5keTRxTnBQR1lNUGd5NzM4SWFFQVBSVnFPL1UxSXlZMisxbWpPNFF6ZG4vVklOcTFEYW14RGJaS0NGc0hOVkFFRzBkYWYyb0dDMDlLbUpYcUFxYzlOVC92Nm8vNi9iK2ZaKzBPWE83bGZURmFnR1U3YU5RQVAvenV1V3ZIZWJWcHZhN1RQZEN4U3lJeTRYQUVURFdGdXJkRnNxYkJNVm9GTXlDV2dVM1RaZWlmT3hZa3ZXOWh0TDZ0SERzTUt3TEZQRDM1aGhkZWY5NklZbHA0aDZrOWZ0TjYxL3RRa1dZazhrV1I5bkM4K2hCZVY0R0NRSWx1RFpialRpcEZrS25tVzFHS2hVaStQeVRxN1VOb1NSYWhVb29ieWFvN2QxYk5WVXErZE5lVGxzaml4bkd6SUl3aEgxSmV6MUsra25wcUZiRktNSElyYUNISHZNZ0VBSURJSWpmLzlRM2FxVzBEa05nS1FVRmhTQmxacXhyK1Z0MlQ2bmw4S2Q1bzMxZjIwb0ZyUE5GY0NGYXhQNEpvQXNYS2wzTXNobWhKdVNEUnNnVERpdEpEV2tRNkUrRlFpSVE5WkpVdmRENC96KzFwUC82NlIrclRkR1U5cmRKbXFiZE5KOEFsQUhJRE1xU0hQbVA5YWZhMjV4c3E5T1ZYbjRXcGFEU0VOeUNVaG9zSFlZR3dMQUFGa0JZQ0FoZ21jK21mdTJNREpLVGcxVncvVkhINjBQbHFMMnpydnBYTVpiWDRXaG1wU1VwZnpXV1kya1ZXSzhDOG9aV0srZS9sUjBDeFFsM0g3REtYZVhraUdhdG9BUGtEd1QxSVZRZnFrTnN5NnU2SzdHaW9pelBhcGxKOTBpVzloNkpJZ1RQYWpFWkUzeDhYcWtNL1p4Kzd1UkN1Mm5OUWx3NHFvZzROa3NFd2hvWFhJVFkrZmZHOU52S3IvK3E0UGRwSnJ1TmlFZ2gwb2cwSWs0U0ovZWtjRnIybk9MKzd2ay9XL0QxbmhNOEdBUkJFQVRCSUFpQ1lEQVlEQWJCZndtQ0lVYjl6M3BBUG9XUFNFT2t5OFBXdVlMZHQ5UDEwRUZYQjlicEVuVStJWjJld3JSYUdBUUZDQUZpSVQ0elBIVWdEbHQ1UVpTaFJrTnFJUUFoQXZBV0FzTU5oMUJBNERDaGI3U3g1SGhaZllncEkzR1IyaFNKeGFqMVhUL1lJTG5DVTZiVkJ3SEFoOW80ZFBUdkhEL3d5UHpiMlF3OHdBSUExMDYrNzhtQy8rM05RQ0sxVXlCN3VYUGVBUXBMYzdYeVNVemxQd01XK0ZHL1RyeC9JaFJjVVBCNVZTQ29OUnFRNWh1WHJkc1JFNE5lbXpEZjRKY1p6ZjE4SjVYNlY1VzMwenZMc3l5Zk5MSFdhLzJ4OUdWYmVXL0xKcXZEdTk2ekMzeUZhRVMzOTVsMmpteXN0SHN1WTNubnl0ZFVTbHZqNW80TUNnRUlwSUFnU2xJYVVXU2l4UWcyVXFLdHJ6ZExwTVdNUmxtRFVjZklZUmVuVUJHOWpVcWw0b1BOY09iNitWSE5YV0dLcXVERDB3K2k5cjlQd2tPV2ltMlE4M1Y5eWZSOFJ6ZzR2ZHhEMFowL2hudWZtVVF1emFJSDBFZ0dLM0FqK0RveHZFYktwMnRYanNGV0tTdlRWdGtkWUE2dXpjaUlyMTlKQThNMzBzdzExRGtxcXN1UUNYYUtGYkRNaXFtNHlQSWRHeFdaUDlnUTd0bmRyWHdURjdscU14ZWozNmpHMWRFeklmTzFKdnRacmxidGJpb29SOFBiOEthU1ZkZllYVndhejBJUjZxUDNyTUoxTGtscVRGeEI5M0RpWEJxKzIxZlJOa2NMdGE0VUt3Y2FsNjVsOTJIcW5HbHlaMGxwbEhTb1ZyUHRaYmY3SHBubkF1OXdPK1VkblBaWFBaaTVESTJrMm5tVW5nYllQQWdZczN3bG03aGNQMml0RUFXbnZjR2R6alhrY2hOWFczZjVzYmhSb1p3NDdYWnBXYlh5RzBQU0Zkb2wySGdaRjRIWGNLMGV6MXpMN1dIdTFidExYYThuOUUrQXZXYWQ5em5sSTFVMHdDRkxqZkw3akNIdnFydmE3bTd2bWZMak1GVStCQ2JCcXUwbVR6QnAyRkFpcU1EZytZekhROVFsQnFsOFlMZEJZWng3blF2SGVnNmVkdjZpK0NpcUthSjF4VHN2cjhhZmRqUVZiaHF3blhsRUpiQU1uZXZDRDhxUGVOd1NubVdYVlNJN042aGxFQ2JaS2k2aEx1Qk1qRk1CVlNmWWR1WHZHZTU5VnBpNG1qeHU1bnJJMFZRMjYraVd3TDRpNmJXdWRvdThHQk04T2VHMjNnUGFuSS9Xei9oNW83bXJUZzNWVDB0VFVtQ3J4a3UxUmpwNEEvR3FKRnJwZVV4VHFycElQZGZVQ1dZSDI4VUtvdFR4MWJpN2tkMWl2RkRLZEtzS3FxWlZYVkU1VWViMjBZdXpmcllGWVVUbVJSbmZ1RU5kRzRrcXUxcjR4OWlJZXVNNE1uR1JFaG52OTl3cHAyYWxFc3pqNm0rem1zQWoxRTdGcjJlQlIyNXZSVitZdU1LSTRwN1lWUjdTYkJCbklsZGJpSTgzUm5kRTJ2RTZ0a29mNXlKNUVDYWxIelkxM2NGMytmb0FHOU5oNENBQ0lXb3VDcis2eGZvc2dxRUZYc2dIUTc2cDZxdlVlbDljTVhWRHJLeERyWFphYUVYN2JWd2ZZSDMvWGdNeWlVdmpabk1YOFZwK2lBYlZEOFJsZmt3TDE4dHZvUjZId3RXSGozKytHd2FkTUtTTGdONGZQN2JjTHFSTU5wNDk4RmRyRVRkSEc2bDIrRVhMYVYrdGhGNmlQdXlZWmtvNjMzbGRjSEdraHhDNFdSYUp5eldzVTFtL3NnbzBybG04NHFGOXZLcTIxSlJoN0wrcURYUFhwb3dreitTcFg1bG90THJYY0EzRWZrTU1VdDdlM1plNUorZXIxNjRmVnpQWEhzM0MreXphVHJ1OVNHUkJqYVRhdVQ1enZhMHB2aW5KcitjcXZSTXV6RlpLMDVnbTdaVTg5QzFkSFdDVk5SRWUyRXpEcVdrdjlwUnRRbUlIbFpQby9SdXFVbkZEWm5odXd5R1lwaUNUSlVTam5zb05QektKRU9Ma1JzNkpJNFljcExXK2sxUGczN0kzU0JXaXlvMWlFRmFRRlFKdHlFOFhteW5jb2tSTE1hN0tYby9lYmxzWFp6dGNLK0ZvV29yOS9HbGJjWXhiYzMzdUlGVkwwa3BEQnpJeGtRd204L2s1eWxYZk01ZFNSZW9ZdVdyVG11NUVQeWxMVXpIaUdTL3pYS1Z0eU9kbWtyQ2IyT1Y4aW5aOUVmZ2x5V0JCQUJhWlNCazAybHlRMXRwcUYvSDRFNmhXdXRSYVpBMFFPY1Ixd3VZcHUzY1ZFalpETm52bmoxRW5hbDNsdGM5UHlHcDBIQzNrK3h1bHptY09BM1BaNHNjbmV1alI5eExuaHZ3aXlDZHBRcGxBMVRZQVgxNy9CMFVzNEdqek1lUnV0L3F5d3p3STlHVlJvZGltblc4NnUxcExxM2N2amlnc0hpWmNiUmZJWFcwUzNlRmExWUZyUEtiL3FxRFhNSVkvYTUwSDVTenhIRVU3WTd0OCtMclJ0U3FFVEx2Q0xPdHgzNzRVd0ZTbDFtczRrdmZBNTkvb1JrWTk5dmx3Zkk1aXJhY2ZINkhyWjRobkErOEtXQ2JsMlpUZEdOS0VKcDhSWUlJTDEybGp1RVNMT1I4YndjRDZnazBKbnVxWG5BVzFEM2J2VFNpdDZkUmJGRGhhMCtBcDdaTHNkK2FuZmpOOWFYMDNXc1FCVUwrRjQwV1JJbkg4ZUdoVGpPMEFPaWd2N0xUMWZXNmRyNmJmdUFGdjF6L04vOEhDMHBaZjhaWGFTT1lTaGZ1NVMzeE5MWjMxaG9qbFBKWjA1cldPanZsb2tSazExSzBualFyT2RDWWx1U0xQQ3BFWEFpblZMd25BSVFyTVIwZjJlaVhEYldPYUl3VC9rN013OUFhSWQ0R2IrbDZqWUkxSnlwWFJTNTJxbUNMMS9GTU5XNVF2UzNvbEtYeWhpRHBNWkQyODNTVmE2ZENhS2FadTBkWFU0RG8xNUcxQmd6N1B4S2ltd1lJN25EYWRBY3Y1ZzlnZXNwODIzcHMzSGEzTThvRWFSeWVHdzZmT0V0NUN2SVR4TW1sYWtCN21xNnVGWUJjcEt6cVBma05qYVV0YmZuck95cU5EOWdLc1AxenhRMlRmMXk0UG9BN1BBRXNSTEhvNnV0TVN5TUh6WUs0ODBpeHBNREhVS3RLekRyU09Yb3pqVnRwYVg2aFI1cVprWWx5U1pxcWNzRldoT2h1ZkUzekg1Q0dabWVqaWc5TFpUbEZhNmNTOFg1TlQxRzZ3RjhzSlI2Nzlsb29xMTJ3cTdRc0NBanRRU3d6VFBNdlBPcklDRlh2U2tDMmlwV3RVRkpScFFMU3hHRm5QSlVid211Z3hhWEhjaU9GVFRaSXBETFg3V3YvYXdpaFdMRlA0MHd2eTFpZnlJK3JMRjk1TUQrN2sxWG1iei82WHptblorbUdIYnE4elhsMlVLUTZDdnRMSUhZU2NnNEE4cVoxT0V2dDlxSmQ5ZTFFQnNKV0Z6S25KOW9ZNUpsaVZmU1E2ZTJmUkwyUnhQM29NMWU2MDZsU1J4bU9ZR1ZwZGdQMCtwelp2OXA0SUtCRjRYcTd4Wmdld1Jpa0xKOHViZGZRS0V1dllYdlp1b1Z4djVkV2ZvdmhndjF0bUhkekJaNnNmU3lKbWcyVUNMcXhyRlJtMVY0Q2VpOForUHkvUERsTDVTWlRoMTM2UHFQNk1tS2d4dkZiN1U3N0UwbFl2cHZ6aldyQytoN2E2YnlNT1phYVVRM1JpdTZqYTFXaEQ4R0JRSDluTzBQL3A3TThnWGxJczZ1SklEdnA0UGY3Tk1rR2VXWkFsS2c2Qm9ZUWlqanh6blJTRFpCMGV3Y1YrWVhTOWJqV2ZkemFacGMyZW41VGZxd2dMVHkwS3NWMjFVcGhQd1VFc1Eyb25IYjh3UG52VTAyRUhNNUVOWThhUHRUeWt0Tmw2QXlKdjBnZHVGbGVPbWFxWmNhalZSR3BycHJvMHd3Uk9ZdXBHcUJ4cmQxcWlxS01NbnhpeHplRmM4ekdKY09DenBWZkxKdmFZL1JLYnpjbWx2TEZiSlBBcVJBS2tFNk9PcVF3YW4wMHlSWHhQWEltOG9FQ3pQVmp2NlEzV2thV0tMaXZTMDdSTFRlNExVcUt4Zk1oZXdRNzJ5UEdmeCt5eis2VmJMeDZNRlQwWC82cE1La0tDRGNNS1hPQ3IyOW44SldVUDhDek9aMmVRaDE2d0VUV1ZzYzJKOG9PbDRRVTNudFhmaWd0MGR3RmRnMjVnb0dUZ205NllLUmV5dkxEVkhhUHorVDA2ZHB1NmtMZlZZR3BkS2Z2SHhSOFViL29uVXdJQXByL0VEYlRreXE4SkV5YzNiNkJIa25MY0MxK3hSNmxvS3BQRWVTTUNwd1J6M2ZPVkgyK25ySFVRQ1UrVm8wVGtoVm9XUGFBWGxtSWI3VjZnci9TUDN6eVZ1NXFHMkVFQmQxQ3lqV3ZPcjdOZW9ZREc2YTZHcmtDL2VMVmVXSW1DUkFQMW9JT2tyVXN1SFgzUWQ2THcwVmRTdlRBRE81TXVpMVNIcHcxcC93cTllU2ZCdmgxajNTYS9iNk1zTDlHNG40d2RMdCsrQUFILzVNVUovRDNOcFF6aHJmcEh1cFI1T0lKVnpNUm5lR1plZERVZHJQK0tkamVKdlpBRHZjZUFkNUJKbXJ4cWFCbXQyeW8waDNQR3BucFJ2dWJESExNSG5VaXhZdEZySFZOSkszMGMwOTV6eU9NNisrTnc1ZnkwYVVGbUhGdUcyUXlqbjNLQTVEVlAzR2hRK29Xdm5jOG1pVkl3U3AvM1lhYU1rc3laZ2V2eXdEY3RHdVBsWmhjZ3ZKMWYxdkNWNmZJdmsyVy9KclNxSGFROHBKYnU2WXdhdFR2eVgrYmRzL2RtTFVmeU9qOHBSbmFHVThRem8raE4veS9nT1JYL1R6bW96YUxKU3pEWjh4VWxZYnVOTktPK0szTE13WGxFTEl3bkxKbFN5Ujg1bTBqbncwcFlpQTJhUDlwdDVBSHBxWC84UmlaZGJWcjFPVFNhT25YOW54Z3JmZk5icDArZy8xUzg0cldxQkZPOEdtbnhab084aVU2bDB4VHZjLzNqQS9TT2ZNekcraXovSE5CdTBNKzJicTUwN25PVk1SZXN2aU9Ebjl5b08yWGhYNE1JQ0dkM0hpUThlZGZkQnlwSnEwQ0FRRzZDREtDc0locVJPQWJKRW1Xd2FGVitxREphUTdpTHFiM0ZHZ0ZqcEN5alREVDZpRzBNbXlnSkhOTG9nMU9NUCtaSUZSQW5UUjZTZEdYb015RFZUQ1BNRW1lMmVJc2xNOVo0Wm5OTnNzWXByUGEzVmthMmNqbTFyMXg1eFBMVldGZWwxck1qQ3VRcHRKZWk5VURGU3ZCc1ZNcTNTZndZRUo5VDRxTkRsR0YwRjl4OHJiMDF3MWRmbEQ4RnlwRytRMUFhaERrUFJtR2dDUEZnS2t6aWIxbVhKRWxKSG1VbU5FWUMwUWdRUnZTclRhd3NYU0tZQXhQZzBnc0NGeThHSXNHTklIZ1ozSXNQcjMvMnR2ZTJZOVBIUWIzOVQ1bHFmZjNmUVdyMGRzaSthdlZ6V0g5MUt0U3JkdFFveHd4eHZQWngwaWw5TkJxaHlVak5hclRZMzJrSE9LZmNlUU8xS25laEJycnNpZ0QzVjJ5QTRIVUFCaWc4SUxBWVNERDlVVVBSd0NFRUJqZjRzSEVQZDdDNk5nRzMzVXdnUkNpS2NmSS9CUnNkT2lYUUpjRHdpZVNnSndJQllRZ0RUMUdDdFBaOUxOTElwZVI3SXhFSU51dzVKYVpoTHJMMGJCZWxoM2FDOEp1T0NjTVJBd2VlWElQU21jU0ROQUFtck1aNkZHTTc5dDZxbmsyOHpvZnNZbnNJdjRuRGlQeGlaVWdHSlVKajYybGxnaDVUUHQwb2kzSmwxMmFWcDBiM1ZBblVzcE1OZUdPNmpvZFh1cExEZk1QOVdLTEVKamRsdGZxMHB6Nk5PUVVaZm0yZVN3dHlZWS9oYmM1eVZDWWVuUHoyMS9OaHZzdHVVN2FRTFRmVEltZlo3SFNuc0hhV00xM2lvemJEQ2x0TXI4d1ZxUDcwRmwvMlhUL3pPM2NYNWFncUJzRDdvakpYako5U1paV09XY2lFR1ZiWVVIS3JpcXJ1YzNXMExsZEx1Tm5kZWxidk9xcjE5UzVZUFJFeE1ieTBKb01MMmFmYlc5OVRPcU83MnRpYisyUmJnRnpZcTV0UGxIY2xVSHYxWExmM2RlRGhrVjM5YllSYzcxcnljRWMyM3RFaHdkODhsVE1GR1RERzhDeVRDM3ZpUWZtM1B6b3RjM25hNXZVNHAyZTVQT2xTbDdmd1JyTTJhVk0zZXcrc0FZdXdQS2EzWVV1eDgyWnZ0MzZiOXVMZTNpZm16Qkh0RzFwbnFvODlna1AvZE5VeG5lU1RCb1lNNCtpMEFZV2ZyVHp3cndIOVhpZVUxRGN0VzRGREMrWW9ZS0xub1UyRDVPZE14ZDRzTCtWeldXaHhyczJha2oyRENNQzFBUnVuNklDRXUwQU9CWldVSE4xRmdBQjRCamJQWlYrTXhYRlRPT241TzFYKzFLVmsvRVFqdytYSzYveTlnOVczWEc0M3haVTdQZk1lSDJmUFBRYm5ZVUtZZUlPY3VidmUxems2bDBIbkFXNEx0UWFnNC9tYUFOZ3pwazEwdEZ3QWJtSTUvb25pSm5vQWgwczRzZkxhanNOWHJyWHVtWXdZcnAyUnpmMjZickxZN3VUNmcyVGZITnQ1WUxlbUJocU9Ub1pGRnJhdlVpZ0h1RU9YZGUxV2RSVi9FeXR0MjB4OGNzZ1R1UnVGV1JNQU8xT21vSmlGL2NwemVyRENLY050K0RSYTFyVW9adTlTclMxNWI2QzRja3NjZWJ5NEhDNkw2c0xFUWJLZGZmUWlIWDZOWUlYYnVxb0hzSnRibzh1T0pkTnlWR0FSQWF0TzBPaFZLaHd5SkVVT0VqT3IweXBtYlo0cFQ4SFJsQm9WY1ptczR6VEVVbmlabU14Z2J3Unp0SGFTQURpbHJkL2dWSG81UVd2cmRtMUhYQmtYRzkyaWlTS1BWNzJwZEFNL0VDVFgzcW9WQUdjN0VxbENKZ3FWc1VjZE82a0x0Tllhd1E2bEpBRHFJVU45dXIrODVJb21aU3ZVOXR3QXZnU3c2dzdMZFZXalJic1JURnREY1R3dS92S0VLeVFxNWlsL2REM0VsYmNkWE1sT3llLzFiYmVYUjNPcDYxenNYRHZ2Smk5Q0JHRFhBeHMxMGVFRFdvTjVydzcxay82Z1lpbjBhWE1vZXI3clczZm9NRlNxUUpKV3FqaDVNK3JGVTA2empIazF6K0tnOUhGVHRsVmNob3Jrb05laDF1K0x4MVpHQUxZTVlQdnNyRi9GVm1RTDAyTFIwZWhIOW5vZG5zamFIblRvNkhCSkhZelpxQm1IYWpreWg2aks1V3lKUzNsa2M0cjVQeGJlelZJS3JOR1QxUUtJczVYRlRyeldSQjNSMWpxRWpxWTRZdE5hMlM5Rm5OMWx6Nld2S0V3WTdhZ3c4WnREYlJ0bDBaRXBtZ0JZbzZWUWloanNwNDRNOTQrbFNtZWs1eE9VRUJyb29HNXZBRTloM0twRkxDN2k1ajJPb2NNMDBkWlZoVC9vaFhyOWRERWV3dy9CZVVoV2VWNjcwdnNZdWVZZHZBYWtZTUZOUUpRY2Y4L0hkV3hvNDdGR2FnSmd0RkpWRVV2ZThiTnA0cFdPMXhIWllBRmt1V3p2RmQ3WU53NEpCVEEwckt1RHVjdE5kVWtWanFNamJwYmQ2U0hFVFJVQ0I0YUNJQjJJbk4vcmNhaExXVUZyeTJYRFlkUUt5ZHpLNDBrZXNnRmFzMkdPRHE2bVN3QTFMV0FuUGtJQTVLMWsrMHZaajVwbW9oRWdxSU56NTVjL3I0c29YRUZIejBhK2hZNWlwWFlla0VVSUlObFdGSUJwejBNWHFaTUFrcUljaUJEdzIrUVQ1amFCV09CZkF5UytNb1BaQU9td3lOSnZ2VG40RUFGa3IzT3BKcTVLUG15bzFyOFdnS2ZLM0lNT0NkRHJzMXlZbWZVWUVjRURiTThzd2VCTUhaSDhDaFoxb0c3NTJwSlJvUHlyQzVxRkZCZHhRUkxtNk9DaXRHOGNnUmdXUHZZOG9mam9mbXVkQk9ubXlyTFNodFBldldxMWVqSXBsZ2kxOHJSUTVkNnp5eC9sTXF1SmNVQzVYSHhXSzMyUG9jU0VYMUpoNHhBVzBaYnBnNkYzREVhNTdiMCszREZXS00wNHY5Wml1QkRDZDcrd2JwWmRzZURGMVlqaU9RQ3B2WjFkeitpRnozWnRyVUNTUGs5clpKblBYWjNtZHhvNHNkVTQzenZpajRVTUNROFkvU21zZjhETFQzbkNXTWhuUEdXMHQxcWVRbk80cDNQTTNjYm5VWmRSWHd6dzJTOXlaLzhONE5vRnlMaVFBT2dRWklLc0lEdk5pUWdpNk5hZkM5N3NmMDJ0UUt2SXY2Zk9PUndHS1pSS2syZ0daVkJta1RWZmdBRW41WFRvRWJneENZbExQUElrL200QnZDanQzYnpyUlkwWGh1M1paZEZHVUFXREdVLzNnRUtxRE14d3BBcEJGRUxNZFFrSytTM29BWFNiWXJiTSsvRkdicmZTZFFNRTEvZUdBUUlHWXRWZ2VSVDBORUdpS0xuNGZBazNHQ3dNY0JWNllqS1NtZG45dXUwVXNVSlhqVlJFc1V3QlJLT1BtYXZ2RVRnM2orQ1RSMENUVDhaRVFOcWM1NzBpZEJwZ2FjbWV6aTcxYmhGMklaMWRock1lUVNEVk11RENBeElkM2dmanN1c2tLVUdXbmZHREJKelVHWitOYzUwUENuSDdQb1dTRWF3eWhRUEJVb2YxRzVub1Y2Y3k1Q1ZlL3BjTUwrdXJqdHBReFBMaWJSUVN1Snozb3NSNndFL2VWRkovdUlObXI0V3dtcjFQR1RxL2JhL08zN00wbnNyL215WTBvU2xKeEtjYUFJUGsvNVY5MktRb20yNFlUODd1WmxQaStvWjY3aW1OSWlJNXpqYWxNQWlHWkVhb203MFhuc2NzcTdOTWZMNW9obVo4MjBiUFNjWmFvOHdiNWtsWkdYMm1ocGhzUVdtYnNyUnRkNWExMEh3ZTFldXByZ3NMVWxLQ3VmZmV3ZjZlUVY3RmFMUE1QVjc2S3RpYjRRdnY1UEJ3ZDNkblI3b3Vpbzk0YVBnR2Q4YVZwanIzeEtQZWt1UFNlQ050Nm5adEFPWk1qMmdsTnRDRFNRZncwLzNnNUE1MmJPQWRkOEpZdDF2Q2c2UEc0aExGVlJWejczOFdZTDRzREVBQUlOK05BNkRBSUFvL0dVQ0NCVkNpcjd3MDEwUUEvRzNvRHNKdjExWktLUnl6TEkxRkNvRit5SFBHWWVKa2FFZm1TdXp4MUFRQUJwQUNoa0xTUmh6enEyVEtBVm9LTEZKaGhsZ2RJYjNLREVxY3EvSE5iRUhMVzEzeFlqRmNSc2dFWFI3ajV5QmVxUDQyaFFxWm9xOUM1VUtBUXJnWU94T1hFVGR4T2VtYjBmeVd0NnJpQlE1N0h1MVhSenhYL1drS0ZGS0YvS3BySG1xOFN5clRjNmtFOEtMZjI3K24zeVdBVE50NzhkamViN09EMEFKUy9WSlpPeXVIOEdMdGJtOFZnSUVQZWJ2S3Fxb0JpT0IvUzFVT3VleUloOTY2N29wR1Rlbzk5ai9ISFhSVXRmOTc0Wm5uRHJ1RzRCTnc1OG1IbEMrWkFFR1VWUHJSaUJMdEIxb3hZbzJFTUxPd3UrbVlNMTVyaUlNa1BuNUIrY3BWcUZRbHJFV3JkaDI2OWNxV0k5YzY2eFVvVktUWVJzM3VhdEh1djJyZDk4Z0RiZTY1R1J1M2JITFJLeWZjam9zN1hxcjBlMjU0NHdaSFBQekhacGZzVitHQU9td1VnNHZGRFkrUWhJZ1hNWDk5eVBYbElVU1kvZ2FJTk5BVEVZYlQrcEZPSExsOEtaeHllTGk0ZVFXVUtGQ29TSU1hdGVyazZUTExOTlBOTmNQZlZsbm1WemEvK2FlMVNuQ01sV3FhTk5PUkxTQ3lrdFFhYW5sR1dDN1JZRXpEMTdlZW1rbXlLWWptRWJBdzJLRFZCV2NSZ0FoRlNEQzQxZ0VLY1pubyt6d1E1QkF6UXc0VC9wbyswbVpTZ3V3a0Fad1lPVUJQQWx3QUhtOUJyMDltWVAwTnpFM1VXZWttY2xUSmZXaDM0andHYnJDZEhDZW1CQk1CMGM1QU93SGo5NG9ubFY5c2prQkp5MGVGbFY4WWtZWjZHREtDWjBPQmtLeUpwV1JpdTlPbkFRVDRFQkNERUxHMkE5blZKQzVpMVFsb0Q4SHhUTUtqRDIyVUZ1Z3owVU5pLzVNYUJLelNsVGE0MlVYd0FjQVJGSEdOMGFRRnhJSTVVb0ZpMU9qV1Y3aUpwWW1sZEtIaTlFZ1FJaEFGY2hpTHhEdi9udVRvczVDc0NSVVdKSko0MkYyYTFVNGtxaENLcERJcjNBVlRIY0YyMnVBMDJFSi9MQWltU2FuZVQ2U09WT0F2NjY5Y0FjSkRHRlNCQ09zb2ZhUjl2bmwwSENPK0xaYTZVaWpMSEpXQWFNYUJPWjMweHdrbU5JMHJTTDBobUpITUV1OW5DOUF1TlVWckVYSGVYQXBneXBRdERVTVIyTWdSZ0kzYnR6ckZwV1BsTUFsbjdZLzRlbzhibWFYWjFvL0NEdzk1cUFGVWY4c3RKeEV3bDJSdjVNWS80ak9xempiQ0pNWkdVbjdlYWhONVB4R290V1B4d1lHcmxkRW9FUjBvcVNpSlBENjJIUXpVd1RFZC9WRnd3cTBZS2ozRnBMWTVZNGo1YXFtOVhsNjYrSkpmczNTeURiZExxZHdSbDU4Q25uRzJka3hJTTZHY2IxWERKQ1QzTU5sR1dxY2hTazlGYzJBS3FEWklLeFcyOEtqbFFuT0RRSW1yeU1ZOHZMUWpVU2ExaFJhNElLck9uSklMVnU3ZjV2U05yYkcraDFuMFYySHlGeDNvNnB1M1MxaGF0dkJja21YT1JBMGxVYTFaVVFDdVF5eTVOdFJrdGZhelhwVGlVRVZrS1FvWmtvS2tpZEhrQ1N0dzUvSVlZcWpOT3hZbWpkMlBQT3g0VHdndndGTFhsdHVQSDFqcWdjU1dqcFNRNERtZWZrejBTWTg4RzVkTkpzVSt4c3g0RytuZ2tkdktjaDJRTGNLRk9hWTlsWThhL1MyN0ZMVU5tZUVKSnk5NFBwaXJ2S1ZnMENVc3hlK3dQaFlKRzJxTDhLOHgzQnEvVDVoVDZNNHY4QUhsM0w4LzRDNnZEcVBjUzllbjgrWE52TUVrb25UMW16dHZsZnJ4eGlNWldVUUxoaitXSXhsMDZZczFWWDBuc0g1OWhhQ2kvT0lxZ2M0UGRKRXA3NGtWYUdFTTVPeFV5a2JEcitoSHR3c0JRalZXenhIdFA0ZjRTellBR1pEUWRpVFdQc0dWeCtCLzIxWGpBaXUrZWdyVnd3RE96UmRiSmw2NEczeFBUdHRUajB4cWs4eHNHRis3WmJJaE1GQ1J6OGZJUm0wNnFJT2xLTG40NGVLUUxjSkNZRmZhcjFxMlBucU1kanhLUnk2U2Z5WEI1R2pUQm1VUHh5VjlxNEYxaVJVaWdUdDFiQklxZS9uNlRjclNkamdxQmUxUUw5YUpqMWpwZzlUazFxKzZIQXJpQXUvbXdzN3U5SGJlcDBZcUQ3RjVvSlNyT0dkVVlXVndxYVY1Vk9ucktHR2h5S3hNK1g3M2hzN2Y2T3JNMnU2Yng0Q09YOGRzanIwOVA3RGNxM3V1NmJCNk41ZGkzcFl1L2FXQzdVa1FQWWszNjlUZW95Ulk4UEY0TXBtOHlPRjZ1YTZVU3dVc2V6enROb013Vnp2eU53dHFXM0xSMjN6am5NMThFaGFNeDBBQTNFc1k3NEJaS0xrak5GM1NGNWFORVZtRWtjUmhKaXpGTm5DckJZZWFaS25NbDlXRDI3YVY5ZVRMaVJoYjlJVWtzT2J6Ky9SNnB2MTRXYUI2VVJuL1AzOWJDYlJOSU1xclZDUkZVaVJYSUZNUDVNcHpwYnVKNkJwZ0EveXpZd3JOb3FzbktCUENZK3JQbmJHNkl0dXg2UFgwT0RQM2NINzJHcyt3dGNrRFhXa1QzVDdYeUo2cjN6ekFzQndIM0FvRkVqVElZcG5GL1ZsRGVUc21sTnp5YjJBbU9ObFFNT3hVZFZIdy9JOWt5WjR6UFdrdTA2ZUwwczBqQVFxc2M3c0xUT3ppcmo4L05raUtpbmoxb3B0R1Q0QVFOOVV2eUdLVlM3bHp4TExGT3crMHNlY1pUcVR2N2dMamx4SUNQVi9xT3VLVTRrU0l4VGR3QUlod3R0SStzU3lhTEw1Z3Rvc1hHcXBTcmxybGQ0MEJuZHpRUDQ5d1UxdUNFSFk3c3FmU3g2TmNKOXB1Q0N3bkJGYUxKRGdZRFVvMERRWmpSUERBNE9DOWRaOUFvM3Fpc2ZGblhkVjd2N0hHR0JSTlJwTGwyb1FCalRJSEVMcWRWTUZ3bUd5aVpKYUVXSFpKMEt0azRwbTZma3RNTHAvTHBZTjZwRnZwQ1crWWhzS1NIRlRtaDhjYlNSYVRsN1l4a0liUXJ2ZFBPQmdVV09IeWFJU2pTVUppTXhsbTl5VEc2bVVDQXlCQ1k4d0hjcmgwbFg1UC9ZSi8yOU9yUGh2Z3YxM2VUUHVNL3pxRUkxczFPMTR6UnZZNXdrSk1mdFFGbVpmajhRU3plZ2MxZWxjZG9IYjc4UWw3K3o5VG42Q0M0TStwUi9ISTVFRVg0YWo4aVJTbm0xSWVpUVRqU0FmM0RTS0N5c2JZVWpnaEpFc2JKL3djc3lHZ0o5TlFFSHhmRVhGK3QyS01JZHFpazdCN1M3VVJabnNYSVZSaHJhUFdUbTRHNU8ybWdHblBwbGtCaFFFQ0NCTGxnZzdHZXYrSTI4QkJvU2tEMC9pNldHMXVuN1VJRW9VcVBYOW42b0had2xrMGFib3g0aVNKOUJCblFMTnRjNzBlM2tRWnlxTmNmMDQvVys5TDcwYWNVMXo3QkJlY3MzT1E1MWY3S2QyeFZrK2hQREltMW5HajBJdVhqK01QczdVNzk0eVZzTUJ6cDBkM1hSY3V4ZkJhbnptcFpkNE5MeEtidktQZmNSQU9jNjUwOVp2eUVNUDBZOTFRT3lQd1R1REhRbGFRTjNKWk5VbjJaZm81TjN2cWUyd1BUOVE2S2tlWjhwUmlmRkk5ZzJvMkpjbGdpaWZIZlFja1kzaUhlV3gzN3FUdlIvZCtjVmllb2Q0S1pXNTNLaTl5ZGpOb0ltN0c0aE9rd1YvZjNsanVtbWJnaHB5ZXd3ZWhSOGdsZFFvZ1d5TFlYRjlxSk4wRUtseE9oaWlEQkVDejlTa3dUTDJOTDBqcFhCaWRqZXV3b1RvMWRVUlM4alYwQUdkVEE2bW4zbGtycUZ1QkIyNDNWS090TmhnMDVFTzRpWnVWWHE5TzZ0NC8wQWZPL0wwMlEwRlNKTkZzcW90UjNrbi9rMmJ1RmRBRGRoZXdBTUY4OWJkbVU1N2IwUnNiWldkWmk1QTJQa1owdGJ5dVVaQTNXNkx2RGl6UDFIS1dHOTFqdHJjM0RBcGlvQlozazNoZ09wcG9yYzhZYU9CZEdINDY2RFAzbTRQT0pwOG15QitPb2psTHV3dFgxRk1nVUcrOEZuYTUvV3k1b2kzc2NzWjZzaHdPc2pqNStRa2VGL3E5MEFYQjhRa2xmaFJZZGpNKzhObEY1RmdjWkI2cldBcVpvcmltbDUydjBaeVhSd2dTaVFWTElxakRocmlWRnl6OUhLdFp0Mi95MWhuRjRGSmtyOXVWZXVyOHdHWmk1SWgxOXk4ZnovbzBTN0lEbS9zZmZDNzQ4WDlVQ3JUbC8yQTNmTGNGdlJWVy9kYkkzWUZ6LytNQjZPanZWYTFGWGhuZnRlYVN2c0JTMmxuYnVOazl0R0s2R3RackRxTHJKR05TaVZHcFdRUTZvc3RYRnJpM2g4UHViU3NMeWtORGRaUWlEekVUYWN4MjJVS0lhbVlnb0pvVlFteXVSbWVteVVPZ0ZBNkZBRHA2K2NEWmtYMjdSNDhlcm5PWEY4eVd3WjFsWlhEM2RHV2dIcUNqNDJqSDd4N1U4N2dEQmVqb2JiVHRkeGlGdGFBNXVuUjVBU3JzNnRDZHljK1pRVVNxdVliK3J6azNldEVERXFMSnh3TjBOQi9hdU5GOExYNTRjNDJDRHdpenVxYldCaU1tT3gwMnZRMHV5VzlPUWNOWFBMS09LaDFZODJ0cllVTjM2c2dWZDhHamJxTTI4VVJuMnFDYW1Obi9Fek5obC92T3EzM2wzNmNGZjBncjkzM2ZZMG0xTmNXV1AxcFdhVXV4eTJYc3RuQlRwbktWaVRTRlBkdFdlWHlPZWtROXl4K0lLTHNkdHBCSk5TczQrMzJhd05EaGthTzc5NTBaT1NDVHdRRTU3ckwwdXNBTXBhRzdyQXp1bkMzRDc1NTMycnFyS2lxbTFiYk80TTFzdGJ1ejlMcGNkWFlyNkJ2MVZDMnFiYTh0THAwZGF1NGFUK2x5dVBWNjJHT3dkODNvYzNPTEVvZFJ4RWVWR3FlR2hmNDFkTmNJeEhtNnZLcnEwb2cvdUNsdW9lQ2t1aURxb25uMTdCWUJrbDRGOFNyTmFmd1dRSXNLTFdpS0t3eWtSRm1LN1FqclZ3V04wV09sL2JrdUtCWGE1WEtwcDBTZ045Vm9IbGk0OVVZdVJIWDhTaVJyRWNyekczbHlVYlpTb3k2cWtZSDM4eCtnUFBSK0E3Qkd6KzVmMEg4Ky80U0JISEJBV20wMmp4SXdITThibWQrL0dMQlNSeXIrZG1YKzRhcElIZ0YvajQ4VWI1VnVqczNmbzdkSWk4ZEg4dlp6NHBnZzlVbkp3OExRUmZ3RmZDai9MZlcwSkhTVmNJVUFKcnEvMWxhZjhWM3dWYjg4RUF2SXpxM3FNK3ZRUDdPSGhFZU9vV0JnU3VWWDZzZDZ0b1U4OWVxS0VNOVFFYW9xbGovRHFMeE1ua1hBaWRpeTBoVEQyQXF2VFh1THYvMDRoYlZKekRFeDJDWXV6Uy8xdUhuZ1QweWdLSUJBOURtL2VCT21wYW4vcTJIYlNOOS8vWGN0MjJBS1NKNTk1SllwTlc1NmZKcWJGeHVkV1REUlluYWJlUCs2Y09MT1NWTXN4MUpxem9uQ213cjFDanZIUk9ZaTBvZzJsNUhIcEdWbi9CZ2ZjL0dPaE1NZklScUJHaVBNcGt1TVl5TnIvS1Arc2ptN1NRNkdVRitqMDdUbDJwVWQxU2EzaTIvbU1WR1pMQ0wwOFBrSWoyRVFFWmtnQmFQMHM5UldRcEZNQ2dSa2prbHByVWN5TE5uNEg3OFdpMThTUFVJaDBmdWkwTC82NllDT3Y1TDFacENBUWFwTnlnNTdycWF0UnFjWE91aUN3WjR5LzZoL3pjaVkxT2lnazEzRDFQS0gvM2NWd0dQTVZTcFp0ZEhBcWN2T3JtQ3JLVFVMdGpaTXJWVE03N2VFSnhUVVRWNGlSUXNwY3owZSttSmJUYVBTYUZmNnBKSThTK2JZcEI2T3NVRERLMU1KR1lpUmx2VHp2Snp5ZVNBZGt4VmtxaXo0UXFrVVY2eXcrVGdxdFpjcFF6SjkvTWt4MktxSk5oZUtRUCsrc09QZ1NWTmlJRDQ5UGlJamZpcVRCbjFQTWJLRW9QVkFyYWtPVnRIZ0J5emNFT2ZpcnNFNDhsMEczR0hxT0FEaXJqZk1jbG1teEtmTnpMOXFDVTZhT29udFkrcVZOaUl0cGY3UWtPeUdQN09DUTR0czk2WWZUVS9ldzVPOThjWERlQkhMM0dKdmFsYm5RU0tYUkNiSkRVSnlXUUNTb2dxcDBPbmpxTXlTTUU4NEpCU2Q0Zk9IUHo5MnF5NndFOWhIQTNMYnQ2a0ludTBwS2kxUkI3Qk9oVldsTXdYTDNnRGJZLzlqSVAwNnNWdWUvYW9EazdHVXF2RG42S2FCRFR2K1cxN1g5TmY5cHFPbnhoU25SZ09qWUQrR1AwMlg0OWNTWnFSRStrN1lwd2FCL1hHZ0o3SC9yNVh4T0Q1Q2djeWRMLzdpVzgxMGtjNmhvQlFxZWY0TVFZcnhLcE5PdzlvVmtRR1NUV3FSMEdVNG15S3k5K0FoeGJldkVEeG5Xc2ZBV1VCd0c5NEFNc1lTaG5VZDJkbmE5cHl6V2hzTWFFZVIxV2cwWnd2TlBJWmJvUXdsTXlRVVdjQ2hTZ1dTSVlGdGZOUy9adnNZejBFU21zdFQyaDB1VGZ2SGlvTGIxVjIySXNFWTcrVzY4UVdCMG9uanM1eEVqckVRRWJRN2NtVnRoVm9OMTBsdUhQeXViRldzOEJISnJWQVMzWStFWW91UTVwRks2QjZ6RUJ3ZUwrdGVCemtvQmg5cGR6bVU3ZDh4aU5CQjRvMXRYK01mL1R2QkpQSGkveVdkNzIrVXdWWWFOWDJvaU9NOGhZblArRE93UlpmRHVnc2VZQ1Fvb1M5Nkd5TmJKQk5PbytKSkhaaFA1djE2a2FZcnpYYXBpZ1diOHlRd2tjVXk0Rk5uL0puK3o4dXl5VndCMytKamdNMFlzWmY2OFRXRXVJR1RUeE54eWRqZlhtemU5dC9mR2V3N0Q4VlB2MDlONDdjUUpmOHdIa0dKNC9uamd1U2cxRnJCeWRXVlVPU3dnUDdyUThsZlA2V25mdisvUTZ2Lzl6V2I5U01EVGdJUE1iU2wveGErREFoak9jUFVxSk12VGN5YWw4ZE5BaE40akpHN3VHeWZYdVhIaWpOZ0lvT3prSUFhWHZzZiswT3AxaUkxK1BQMm81SVZQU3Q3aW04OUFvZFhQU3FzQ25lRm5WME4xUTJGcXgvbFR1K2UzZzF3Ujk4ZWZWWGZlNmIvVE8yeFY4ZmUxdmVlNno4SHBvK1YvSFh4R3c0UFNkeHB3TkFxZXlRQzgyeFkzc2RSV3NDM1JYS3pXaXpQRWF1YkpzVk5rWi9tTVA0WDBYRExTT0VoRG9meGEzNjAwQVFMS0lZNHZqcTJnWDBZajkwQ3BzNlE1QWdoVkNTR2NsMUNzVGhIWUlEWUYzVUtTQXpLZmhwOVA0V1JieUk2YmFNWVpHS3kzRnlwQTFzY1ZTMFNSbFpoaXlSMmxKdWx5bVZMcmZqQzZCcXBMTXI0Nm05Y3E0dXQ4TWkwdHN4WkxnOTJ0czRtNXhZUmNtS3FWSXFZU3FJekRHaVNqKytZWnhEdmsrV0JVU0N5UXNWSUtlb3VFRmZKTlVZSExIeEF6STczVGhFVGdtcVRuNmswbE1oa3BiQ0tYV2N2S2ZHRkhNMGwwMUNRaEhHMktIU1ZKdDlrVTFGT2pzUkdhbVF6bm9VZDBWeUV0UC8rQVFybCtVeW0zb0pNOWs3T1V1WlhpbUZkc1VEdVVSQ0prL1pPKzI3RzZCRFRvQzlybG9QaTNUbUk5NHZjYTYxbzYrNkM3NXBpYWdaQktrWlhLelVWN2ZmRzFTdzMwU0NKUlVCM1FseXEyY1FXODJ5c2RkNDB1TDRWOVZ3VnhYWTJCV2tRVXF0WGh3d1NXcjdSWE1BRTlTUEg4TVBOcEV4anZVNWJCeVBHVUZpTG1KcTF4cENKbWdKSDM4bWZwT0ZhV1Z3TG44ZXhVSWNnSW1ER1RXMWhnWHJmb3FiVDZDdWpZeHBJeCtpYkJlWmlpMTVmc3M3THQ0czFHazhKSkZNVjh4VytMREhQVXJtdTF2VVc3MWV0U2FCSElTdnhJSjg3MjBvV0NLemtBUzcvbkkwSVpjdE1HcEVVMWlzcElVQ1RJbHB3L0JoK3VGUTR0MGlUMW9RMDJmVUlGWTBoUmtHV1YrSnp6TURxcEFyWFdLUW0vWTkvdkpnVUZRM0hqb3FjeHlLWmZ1Q3JiQllOaDVhdE0rWXFCLy8vRndYNHVmb0svMmFDUEFKUklOVmo4LzJETjZwQlh4cEttQ3UwSkJ0U0NacnQ0SFNpMmVmUWJtZG91TkJiS2djbVNJUVpHei9Pd0plVGFJR1kxWEtuS1V0cDA0bXBvYUd1MERSQ2x0Y0dqcXdhMGEwYUFTdnVvbmU3R0FpRFF1RnRCdXE3SEFZcXQ4RjhPNGMybTQxdjBNVjl6U0xDbjBBcUs2eGhNeHkvTytTeXJTOGhNUDRueDBRSWNhNUNoM21jTXh4cTIwd3NoZmpaN0F6YXQyVDYzWWxYRk5rNkdYVUptWkpPZmNOYys5RVNBcXZiaEFmV3p1cE9rRDVVekN2dDR3RkxSVmQxVjFYRkZZL1pVb0xMNDVML1BmbUEvNW9LT2hNNjh6dm5ad2ZJdXgzNUpMQlQ3KzNXVzYrblByd0ZmN3lwWnMrditieGxLVWx1VlJwTWRyUGVDV0JGUWJsQXJ5bGh5bEU5dEdUYStUbUxTVkwvelc2UFM2RS9jUW01bDFGWlVDWXdFR2ZoTGFaaDZ1Mys1aXlkRzZ5YlIzaytSeHE1VUJheGNNNzkyVS81ZHJ6TDdSMmdsM2RudW00QmRXOFBQTUM5Yk9aZUcrWmNJMnVHYmlGOWI3OXVPZThPc2g3dkp1NGRkZXd3WmU4dzRIeVY1aHN3cFZVTmdQdGZHY1ZyQXF4NHd6c0RTR2RER0x5NEtZM0dkVWF3ZlB3V0ZDWk1qNXVwOUdKM3l0YlV1ODZwMW1PM3VsVHhNOGpUaGVIN0lIYzg5NzBnYkpEVlZhNGFPYVZ6cnVuU05SM2RxK3lpUHJyanRnV0gzc2lWSnQwSDdCL2JLWHJxdGo4eVAraVZScmxPU2FXTlVEN3dTWTh3RHhONGdESkNveW9CL0tiK0JRRXY0U0htRVluL1FkZkpSOWRKL3lIemoyTkorc1RqZjJBLzZKUW1vSDd6ODFYMW5OQWNOYmo1NXNGVnZnckVRd1c0eW40YytISlRMellySDV2VWoxVVhZTUYzbXdzeUsvb3k3eWZrek13RTFFMjFrSW1aOWE5ci9yNzA5OFdpdWRWemEzNHJySEQyVlBmVWdMTkZRSlZjOU1wTnZsU2s5dERLZ1dRVHpvNHJpaUlXTEJEOHhTZzljMFErR29DM2Y3OGc1b0NlZHFQMnV5ZkVlTEtPbTlVRDkxd0tOWmFEVXcyNWk1VzExVm1MM0Y3VjB0cmF4U3EzWjdHcXBscTVDTlVTQ3Y2UzBMUE9Za2tSMWp5SldPb1JDWU5aR21HZVJ5UVZaNHY0Q3lOUTQxdmFGaUtMYW9YTmdsYWZyNTF2TnJVTC9INWhoeFVSdFFaOGJRSmpNRmR3WTJNMU51c2xWZmdEay9XamtFcUJmMlF5ZmtSQmNpUmN4Vks1bEh5NithU2RLeDIwQ05ZenlGdUYvTFVRdGl6NjVXY3FxMk1UUXl5eStWZ1NkNEhicEZLNzg3VVB1bTM4NzlraXUxTFh2T1RqaklIc3FNU3VzaTByM0YrbUt4cE5iR0VaaUY1K1VGM0ROK1RwOUlaZ0RWOHRrVFJKeEJLQXUybW9WK0R0dkJEQzRsQTR2eERvbjFsSUxyeUZkSkJtRkhFSWxpVk5nNmxaU25jeHBEVFZLYVBzUEt1Unl5ZXJQeVhTUGpNVFhUd0wrU0RWS0dUanJSdDc1cWVwbE41aXlLNGQ1cko2cmJRNzZTczZpWjlkVHlKdS9HTDZ3elB2d2FiSmpsNUZlYm1pMStGUTlKU1g5eW9jamg0VDlvQmVaTzRhV3krY3ArTlhhN09nMmlCczBoZnJaeG96dnpuTWhwWmpIUndPMWpZQWNZWjN2bFVYd3ZxZ3NWWGs5NHZhWUtPb05TTVlScmlONVZhaUNnRVpCbEJkc0hVYXpSMU9aMFNjWnJOMUVJTFh5dEpXS05VVkJsZ1E4bHB0cFlSZ0E4Sk5rMmluNUVrZU1zbk1iNTE5a0hVMmR3N1lBdUhvV0N3ZEI0RTdPMWd3a3dteldKS0RHU3cyTWRqTVVFYXdOajJqSnBDUlhsT0RYeGhyYTBINWYrL0I5MEM1WXl1ODFXQWJnb2RBaExGTjI2WXBDV3ZEMkZjSmVQK3Vha0srR0orYmFxVXkwNjFGWTAvUFg4eWxXZEsrUC9ka2ZIYWFuVVpOczgwZCsvMno3eTFwZEtZbDQ5dkZpUUlIaitmazhYbU83RGVGTCtGc2dlRGhsQXYrczdoVjJ6cnBLcWRGMjVKeTlRRDRVSlhrT2crbUV6Tm8wNnJ0Z2RveGdscFVYQ2pYWjRmUUpMTXg0N0pkeW1jZHc3SHhZd3MrdDEvdW9oQ1lHM2FsOUw5YllnZFBtZzZaRCtVZHNpeSszbGgycXVCMFFkblZ4Z1dXL1huN3pmdWJ3R3Z1WjU4aHUyWitYUTNtc0tVYk5neHRsRVo5U0RZak02eDA0d1lBZjRzY1JpSSs2YTd1cnNweTQrVWVMYklNR2ZpY3h3QnFiWmRPWVMrZHREOGJkNEFJenJPTTR6ZlpmbzVlL0U2QjE4djJmbWYrYnJkNWQ3b0w5bWF1TXo4emcrWmh5dnJqbGFmVHNGYzRack1wb0tLZXZscTFQZ1VielVjY1NCRllIM2R6Rm5JaENoQit1dlJydzNwVEZlNDltYm5uSkREdUhmVFRXY1ZKa0xBeUxhaDg0SC9zZCtXN0lBbjVoNUd2UWVlbEVYMWdoVEdRbWMyeEM0VnNXK1loeU1KbDgzbHN1eG5haDl1L25FRGNOTEd3KzRaSnBNTWp5bHpJY3FYVkpoQnhBbHpPem9laUVPNCs3TVpsZUZJSmk5MjdpWHpWTVFKRTFNSDFHMmQxdXdZYnJyVXRzT1l2cUl1Z3J2SGEvR1pieHVKcFgrM1ZXek1mVlF3a3A4a0Z6Nldmc1RLaVY4NktUeFNJRTZYRDRMNmxvN3FERUNrUTBZWUZ4NkcrZ2NLNkFTQ0N3Z05GaXdmNms3ZHRDS3g4ZHo2NGlSLzhHUEVGc0Q4RURLWVRmajZNd3g5NmlNZi9mSDc1a3I3dzA0WDBEK2taVHpJeW5xYW5md0NrSU5wV0xFcEs3cVpKZEZJVEg4ZmVzaUVwY1FaZHBwT1lnU2hIR2k4Rm9rT2g2aEJZUHA3QWZIcm04cys0aEpRdmsrTmhka2VTUGlEL05yQ0t4ajREUGhwbkZMSUpoenV5VEJQdU1tTWt5U2xWaVFsdTB2b0FIWWltcUlscUlBNDVvWkFUaUo3TWs3ZTY4MUZUZEhkd0daSDVCbkxSM1BIYS9JVlcyOEk2eE54d3JRM04rUzBXenc4d3NERUQzemM3UGluRjhOenlNME02bTNSd25iOE4vc2tBOVd3NFBua2FYYUtSd3Z5ME95R1ZPejV4RmtPbWxTQUtodmluZytnOEVDblpnTnU1Z044TC8zRStqYUxTSTJseTE3SHR2bHpsbmFnVm9vaWlnbkNBWDlVRDBOc0l3TTBIdk5OcW5MNXhQOEhSczB6d09tRjlFUFZkeUt6clJ2NWpvdGpQbERRVWswa0Mvd3RPUTl0OWp2ZnRXcXp5ektkbmhtZGxJZmRrNXB6RHo3Z0tXUm1heFQzMWxmQy9rckdBa3VXdy9qbnFuYTZhOFU3WHNVOXdmUFlOMTNlNTlnOTN1eHBWUURTN3c1RFNkeFFQVUQvdkQ3eEpLRzJpc3FMUXNFbVVPWVU5K0IyeVE2WmFRK01RTWRkUU9kZW9vMGh5QmxnRFYyTjhnTFREZjBKZnhGWnc4SW5Ia3BYSDBxOUdySVBuUEphVzhsZ3FVR09TOVFmNmNDY1dxNFFTTkpVblBYd0s4QWtPWjVJeDBEbStUdGV3Z2U2SmRUNnVhSC95VXFyOVpaVktuMFVualhTVlNBazB2VnovR1ljR3VuUjF1dE9IdjZLUURHLzZ3NE1HUGlqcU9QZS9ZMmYxbEZRaHNmam5ORnNySTd1N2poWU8vT0Y1eUljQVFHRmNNSWVOLzZMMjYya25sU0hLM0FOZE5zemFSTVB0bkpXQmpodG1MUVhqM1hNeC9qMjQ5UFJQS1FEOXBQY3JiRFBLdGY5VXFQVWw2S2l4WGh0RGJtZEtCanBvck5kaVlIZW5xdEtMRStrMUZkdWREOVBHaVQ5dkFkaHpvWjk5M1pKcnUvSy9wRDI4dXpTK2wyZXhmUmNvQjhkbi9CU0pZUWYvMTdzL2M5NW9XYXluL2NtVnZmb0RhRU93YmJId2FDK2dDNVEzOHFLRjhuZ3lUNy96QWtSdW4wTnNCZ3Y0ZWEwY2kxR1pGbWlyVEhQemwvYkpuSHJFcDg0a1N2T0ZLNlRYT1BJcUlBS1daS0xLZk5vcTloRklNbWpKaTI2MHBTbHBPcCt3T0tGZTdKbDBORWU5eUdUODdkaE1Sbkx1N2w0QTFRN29CaVFzeDQ5NmtjbjQyOUZCODVNaEJHaEtUbEFnK080Ulc4UmRPbTdRVERtNGxUL0RzZXQrL0JwL1l2R05QeVc5bVJoL2FSK3NiZC8xbHdGMmJjUW5EMERPOVJraHgyanovbHRDeXNsb2J4N1pOR0FiMGlkMlUrdU9OODl1SkRERFJzUnRFWlBuRWdEeVJWTDNoS0NJR2VuWFRjYmZydGVFWHJ4VmVLUXBxekw1ek4rS3ZYSmtydDdWbTVueGdUb3k3TFR5MlhONmpoeCtNSkFQbUhjZi9UZ0JVL3hQeEtBZlVaY1FPWlI0cktXTUF3RVFCT2k5UlFFQXZSOEFlUEVWSUVTRUlVYktWbVdSY2djME9PK2VwOTc0Z0srRUlYd2lqbEp1MDVyVDRwYTFwblZGY0VGc2l1cW9qL054S3g3R0I3S29rRXJJb1loSzZtbGhNc2R6RW1mU3lxMDh6T3ZzVnFnVVFqUk5HVm9rczFZclgzWnRVNVZPNllydXFFMGY5RFVIcFNhUi9Dbkg1K1NjblF2eVdMNnhCOXZiWnE5MnRldmQ0SE8rNnJ0KzR0ZkY1OHlzVlpWWDlpcXRzdHBiVlhXNFR0VHB1bFF2NjMzRHphZEo3ZTNGdmF6WGRGbnY3YXF1N2VQZDBoZjdWai9xbDlON1RHTWMrNXlhczl0N0pldlppVHR6NSsyUy9mdXUzWC9zdi9hL2UyeWI5OEsyYmZ1Um5xelRlRmFlM2VmQjZmb0NQdWMzOFN2NmpuMVB2aytYSjR5K2htdS9mNzBUNy94cnY0MDczNjMxM3JvUDhiR2ptRndhZE5GU3N0SjdPcWNIWWtrTi85RUJGVFF3OHNZL3IrTzMvSnNCbnpQTk9zZE1yTFNGbmUxdGQ5dkl0bElWVTZwekd4aTFTMzN2bXRhVXJkTU9oaWhZT2ZpWXpTOFV3K0RTdWRqSnhkM1R2NWl1VWJ2di9lRzVocUcxODBZem5iT3VwUStVMFJoZHpOM0szYzg5eWIzS3Zma0RFdzZVUWdMeDBwOVBvbmpGZXQ1QmFYZ3puMkJjOWVFdXdqNUI1RjNRMzNtaDNJWE1oVWcxbjFsL01VY2tETmRvZ1doV2NTRkVvTnNNZnhoUlhENWVscGN1T1hwMWthZmdCNHZYcjJFUXh1MERiTEMyeCtaTWhFd0lpK2ttek1kaFY3WE95UEJqWSt6WWkrMk82ODcyR25zQ2FxUzNaZVd6UDhYbG4wNGFxNTVJbEdEc1lSUWsrdkRQM0dKWklEeHRHOUl3T1VpWmxHaFovNlZPdnBmbU9FWVpNTlljUVg1QUJhL1JpZms4aFhjUWhpbnRERm4zRmNxQ0lOL2lOdit6N1FiTm5HWVhrMEZPMFNnU2ZsQ2Q1THpxcHZKSkRGYnZYNGZaWXdTc2tobEx4NXFPRlFiSG9UblFpeFNjQWVtc05wVnpXZzR6dFhQVW5TQWY3UURtTHF5VVFHanpVa2dSMmc1RW44eHRJMDNBc1BJYnhEZzh2SzYxKzJUZTFHK3ZMNHdxNUdrUFUyTnE0dGp0dVgvdHoveUdxc2Y3RlhRL3RacndUSkRxUDhsWFpwQWF5R1hHZ2xnMFZqYVlncDJzWEp5a2ZIU01sa201aGdQYk10QStobVkxMUpjUWxhWi94VXFvdHFJbGpVY2dXR3FIdW43N1pnMUhIT3lsaElMQXhMY1BiTEw3aUNWMlNONkpxRGs0MHh1dUFkcHErZ0xXZWRNRC9wendkeDNsWW5rYm5tVlMvd1dyMjA1OS8xK1AvdmYvYlJkWUJrTFYyeHpqUzk2ZjJ0QWR2T21xWTUvL3ZaMXIyQUJYWWo2UlBGQjhKM2hQU0lhRkRiSmZpVFoyR1VjTkFUaE44OWN3K0RBR3JRVHBJdEhiUy91cC9kNytyYjIySDVvWTFNOU5hMkJFaFpId1JBbTVtVWplKzYvZHQzbHczOVFkNmEvcjRFUTVLUHVJV1N6YmcrV24yaDAydHdzRnVXQTdicjNjOVZjUHA5bS9WWm9SSVRqdzZ5MzhtOUFxN1BVVS80VlRWQ1BnS0orNEhOOG56Um9oZEM4dDVRQktDRnArbS9HVzRBQnFoMHhXUU1neUl5S0p0RnR1QWVkaVRwdGFxalNwckdOdVp0TXkyU2JtQzVjRm1rcWNTd0p4cHNYN0s3emt0Tjc4WFkwb3ZXYXJYejJJcEJBVEJDNklBcFh0UU9WcEVZU0FKN3FYNjh5UFdGeHl0c3FTd3NxaXpHYkZGbkhBMW9VanlqeG1WYVBGRlMwNC9YeVg1OHFEaytvOG9TMnVhOENycWxtdnFlNUc4VnZqcWxnWHZGTVJBdk1mYjRNRGtwcnlGUHNrZWE2bVRQWXJHT3lkeTh4SEd3bzRDNlRCM2QvQVZLQkFlZzZDejlid2JiR0xtTkFIcGtFREpwbXhXQ3daUzhjS2dqYk04M01iZjhOaDZsbUNoMEw5K1FNTHJMcHh5WjAvaXVXOG1qN2dzQWxueU9sZnVITnV2M1RzMi8rMjdNeXdKdjZPejkvdS9lTWdmUXNDUVhJNGhOdlV0eENXNkg3UnFtK1Q5N056a1BNSkNQeDRQYkxRYzF1UUU3QmhMWTFsN2pWeTVGK3g4VHJrd3VDaTM3N29Vc090OTd6R3B5QVhuc25KMTBWWnlVMGtFeEJyRWZpOUNjdVNHSlRYdFdoUnR3UXo1WlI4OW54VkVhU25QMC9hZVVTRThtRFJGeWlnQW9sWXB3Rzh1Z0l5U0tITVhlTHRQNVZWWmJFa0Ztc3ZBd1hNQm51TitRWWVwSDYwTEU1VHZjb3JXMWZFdVZnRFduSExpZXFYc1JQc3pwcGhMOFdYWVNwRDZuTmFCdnJ1ck1jcjNCZWYzNEJhN1QxazNSTXFpYWlhd05Gd2pWQXdRRnJMaTZUb1RDRmlqT1lvUURWTFU5YnJQeGowWkdYMmEyQlJGK0tKK1lLR01hU2laaUQzR1NYMUVkR1lrVzRveTNYbUZCY0gyVFcrMzBTZ2N6R2hPUW1PSUp4Q1hjcDJ1TlRjdFpNNHF3TWk2bExvTFdUbi94WnhUOUNta0R0b3pXWXh2WmlLVEppbWlnaWxqUmFTbnh6dS9ZdHNPNlhiZXVCMkFhS3NnSnUvcXVlemM0TEJpYUVoVGQzOHRVUWlLNjN6dXdDNDNYNFlVWGJjNVNmZmtBSmJhMWNlMjJZTXdnWFVJQ3ZZZzlCeXVPZkM3Y3BUaC9kMkRDNDRzRDFpQ2p5UkdNTTZ3bDBvTk84aFdzeXQ3VkM5MGxFUmM4bGwzcFF5UktDdnY0Z1IzdDE2RFNVRXFJS3JZdU81Mm80aGJvV1FPSldxSjB1YTZUSkIySU91VmhzNzJEMk1EWStVejZPZGtDaTZxa0ZXQ3oyZFZVS3E3bzNTQTZqUG5vMnBqcVlIN0tjcjZ3Rm9nSWdHbFVPTzBYWnRVYzFjbFhnUTgvaVhFTlM1WUNVeWc2QTFSa2FpQUpYTEdBSzZTZ05NaU5KYkIyWm9NVzNaVFkyQ3FBWjdNNnF6UE1KMzcrRkw2MmtSQm1NMldsREt1Q2NYV1JIYVMyc3pFZ3h2amZ0SGlCalFsQVhjRkkyekxZTjh3a2tVYkNTOGh1NnRITURxQlNwazkwUnlrdHJhcml4TGoxc0tUbUtHUkEwdUZFVlJUZWhxTURmR3pFWGFUTkJNS1I0OEx2NnFTNDdmMlBpcHM2T1lZWTlhZkpSazJreFVCeFF3OEdyQ0VXZEVaVTZwQ01MU1hpcysyL0dNZldCYXdwVXRNOFZLdDA4UDVERmpZZEFJT0pRTnRQVUhzRGJHRW95VkNsTFl6T0pPc1kraDFrSUt6cmhiT1VQdGRiSEhaNDZxNXpibkM2WXVaWDk5eHUzUmpOK1dUbFk1eUErc0hKdStEa2ovaDZDVVJpRkFxRndxSWQrY2FMT3pNamluTHVRdHBDNTZLUWNJNDR5dmdnQWVVaGY4ajBIRXFzRmNWRWRhY1ZHSFdCOEkrbmxZZTF1cHhtcGJYeVBndFRuaVFrQVZJdW4rdHVNNzdBY1RMMWZwYlVOeUJnSXRnWXRCSDBWSjJDVU1rbEYxbDYvUjQxdlhZTGExQ1ExRXN2cWdvelpZREE2UWlubkg5K1RWVldxZXFMU2VBZWNycTNSU2RwY2dDS2hudGZ5NGxIbytuY1VTVnJCTHpKZEhORllVSzQ0MUUyVEowK0dwc2h0WnRhQVB3Ny9EaTZjbVlhVU5vbktXTEZSWC9wYVNEWm5FWXI5WWJ6Q1FZbjhpR3l6bjNmZ1JJT1RtQTloK1ZlQ0c5S3pUNEEyUWV3VWFpQ3RpbzBkL3ZhdEFKYXE3eXJJN0RBSmVzY21VVzhQZGRYYktnTnB1REI3Zk9MaFRIY1VUaDlDOEp0SjVjWm4vdTBlWlZTV1hNbkxSQWZmWDF0U2NjYUxnTUh4SXZzSDhwV1lDNFlCYWRwN2hyWkV4bHZWaG84SWFXeks3Q0tTZmhHajZaQ25YdndDVms1UVNrUm9zbmRYWUF3RWtuaXF5SkEwR0Z4cit6SDgwRjJJYUFxV0pRcXRvN0lUVkhESm5qRG9nUDFvVUVnOEhSTUdERDgzd3NNeHoyb2NRdkdUSThwb0l2SzJXVTJxUCtkUnI1aUJVQVJZVjlmN1dNSDRZVXhlcmc2RUFSbUZSRGZXNWl0VDdrN01Md1dsYld0UTBDL3BlM1VkRjVuZ2dWQWpKbEZQQzh5S0xVUEtqd082VVplOWRiU2FKSnJXUnBIVXlKcEFhNTUycUZVQVZLZXd0cFJKTlNQREt5TFZXVlZVV3ZVZ1VNZ20vRWpXKzJSUEJSUVBEc2NkM1dvYit6UEpNR01RYzBscVBFMzhYZlRNRHBrQVFlNGxLd3IwMXlwTnpycms0NndSWlNPODQyVGQ0TDNHWTA4Y3U1ZXZONjFOOVBNN0NMeko5V0JGS0pKMVBpMmVhNlpQdGdLMkx3ZThEZnQvaG4wUkR5WWhpK1hvM3ZKV20zMTBoMDc5Q2M4QnpPMWd3dzczbVlSU0srT05xSHJ3YnRJVHhENURhWC9JdEJuOVl4QVFZK0p5WC8rUWJUVDVjaXZFR0lGaTRrMW9OaE9tWldCSVAzSndvU0Qvb1V3aVROZG9qU2ZOWUptSytHa3U1MisvTENNVlkxVDNvUVhNejJRNm1Tc0tJK3dyRzBWb3daZ3N4R244aUR6eEliUjk4UUpZb1RKTGdibDNDY1pCTmkvSEJwOEtXdkU4OVJGNWdud2ZqaFZNTVNSa3hKZ0dOWlF3aEtzYkNaQWwzWWE0Z29XcHM2ZmsrMXVlckk0eEpxaUppS2l6R3FLSDh0VGNNeEcxZXdvUUNwdXE4NmNBeWIvVHFPY2FSdlVRL2xIZXk4bVo3V1hGcWdHczk3V09oTU44TXJBWlNSaGNubFFZb2loTUlEWkV1dG5xblEyN21EVzFVdEx1Q2dnb2h0ODhlaFFWWWZYSDFCL0F0ZHM2QVlXK3NBVWdaNXFTWUtGRW5TN2VXZURNUXIyTmdReUNYc1pPUGd4MzY2aFpWYVlTMStyTmw2eHJ2elhhTzRlQ2RlZnMzSUpzMFdjSUVlL0lhek0wb09JdWpucVQvZHAwM1ltTDk3ZU0wdjBMSkF0WGxCMEs0cTk1d0VVejRxaHptWkh0Y1ROTDI1VWc3eXdmaVFZRWExYUxnUFgva29hNTV5ckFONTgxallSOFVseHo4S2h5cjh2STVERE1UT0Nub20xYjJjUGJYUWJJUjhTMkI3bnozNC9PMkZrMmU4NDgrZmFvcWw4aWFVdmxVekJ5bGM0YXlOZXBnS205ODZ6MnVJWEllUC83Mkx6dE9xZTNvVEJZWS9mZ1JyTTYyVDQxNk11VWNrN2xmeXZJUWY3NGxmenFGOEE0NnJMRUErZkpVV1JGbFh4YW9hMXE4QjRvL1hYcFFRQk9iVmg2a0pWUHkxNEtHWGJ6dTBvS1VYMmVqandXZlNpaEUzcW9NL2E1ZlFMMlpFSzFYcHZPcm55aHVxaGF6cjl6MHJXRWtwWmxVQ2lIVWZzMlRvRGQ0L21DNUI4MjVDYVVJV1Q2RVBzWk5Lc2dHdjcxZExJdG1ZNEQyVkh0T0tFbWE1M21KWExoK3RpQU55TmhHSDZBVGpMSEZuZ1ZCVU9BZXdUazF1SmxCWHNGYWNOeEhnZGd1M0VyaWdXNVNCWU9tcUV0WWx4TzFKaHRBS01FbnM1endMUUlJMHQ5WjViaGFrZGlvWU15dHhFenRaS09ORVlqelVnU1NJUVFBeHRyUFRKTDVLVUt0aEpYUG9EK0hScWtHMWt2djg4OVVPMno0Z0dXZStDM2tsSmFnMUNBMnNGVGxQRnVSRlM0dHk0NlUvQ3JYQ0d1enhreElVdXRuUzAwb1hWYVlIZFdPT2xXR0kwSlo5dFF1Qm9CRWZZenlCY2NNTENjdmFHME1xSUpaSmhWZlJlNjY2RVJucXF6U25ObFpKN2x5RnhoZERjT3ZiZ3NWS3VNdTB2RVFjM2dza1ZTOXg5aXNFQUkwQzZnWEFhZTlIekdBMUI0aDhPbngwQW1tS3UzUDlvckQ2QU10MDI0OElHR2gxK1FwTnYvQ3NjQm5KejFqN3c3dmwySzZELzdnLy9QeGcxNEgyR3I2SW44ckVPVHFKYitNVHc3cy90TEFRSkhxOFBnMEE5azBnTDZwcFFLc1h1R1lNRVZNTjRrdS8vV085TXQ4NzlsbUxKWlYxZmtRM28vNXcyNlJUbmdmVFVqTkVLakNqQ2dZYk1tam40QVBSU3h6c2lhL3FzKzBjNkdFY0F3cmFxRllILzRlT25Jcm9LVUM1NTg2UWtoL1BRbEVqS3JUQlRNTTZZdU9pYzlFZXI5MkQyUldHQk0yM2dGQkp4YlljQzlncWxzZHNGZVIyZEtXZTIzb0lHWThjWkxvZ1VxWlZRN0xQWWIwV0w2RnZXV1d3S3o2c2c1RlBjeDcwSTZza3NmcWFlNjRaNVI2UStscGZxdzJjVm9KTk5ucWdwTm5tM2M4T3FCU3pia3ZhL3BtNDlQaWs2ZDZlYjZzcCsyTmVZSGtlYlhaMjlMMS9QMDlHNVdLcllYRUtXVmI5NU8yd1pBL3dxWTlnYWJ3ckNBVmlMQTNoQm1nS243c0xqZWphQitLb3ZCV2Y0Ukx0TjFEanlXNU5tQ2VzYUhOQWkwTlFtNE1tZGVtUzhnWUVocXlQU2RyaWxhdHVxcnFlNzB3aDJPRHFsQkJGVHV5TU8xVTFNL0ZFRHhuVnJ6RjAxdVF2SzlxSkowR2JEMU95QzV4UWUrQ010TzlZQVhuT25Kd2xiWDNkVWtySjZnS0RuWE1ydHdvelpXcHVHbGRDTXdSVmpxb3FKMVpPTytFZjAwcVYvMnQxcTZtWm8xUHp3dTA0UjI2OCtuNStaY0JHVCtvOVRxSkFBNnlKeUFzWmprcjNmVVI5NTlDSGpVeWkyMUE3ZDRuUDM2c250OW5wY2hmeVU5QXRySkcwbk45RThEcWtZYmZGcmUzcjIvMThxeGJEYjBoQ3FCNGhOemJSUHRBVmU2enovNTMvcWJVdnQ0YlZ1ZURaNWdvQUE3NGNlbmZrdlVsdnBwN29XRUhNRE51ZlJGTkdxNmMxMWgwcHhRUENZdXJOVHBSQXhPVkk0cjdsYnRoVisrSXZ0dFZRT0FRQVpqSW1xVTZpU2x6TGtOd3BYQjRCZEYzSENNdFZ5S05wSTEwNFpobWxoN2wyMDRxejlaWVZZNmdDSzZDakRtVDEzcGVSKzVsampFckdoODlFSEF0cDdGL2VQV3NpTzVDaUtyczVmTEJwcXlaSXRLMXNLSEVzL1BTZzBDdU5qUTZCNnpmc08vNUd0NjByaEdvOGVQSzRUcnhwVzBib1NyRGU4NEpGNGMxQlp5cnU0TnpYSHgrakVyWlhoQzgvcHczcFN5Q1M1d29qUFN2RmNSWG5LVld3TURNUkRsNG4ycFhuTUkrbERlWU5VVmI2VEZDK050bWV2MndnY3J3Vnd0ZjFFczRSM2dsNVhuTnoyUi91NzBvWjVzUXk5Wk1yUythc2hXK3NvU0FSbUhPeTVBd3VoaTE5ZG41NXFDbDFkTHMwSVZkRUpIMzhaTEp5S1o1Ry8ySUZ4OVRKbTZHa1NTVGxtNnFZcXozT2NQNnl0aVh0V0NLTDRLL0RmNEJKM0VYTG1JekxEYmV2MUhXQ3JkVHhIcUVpbWVQVVdMenlVQWJUcXR1MC93N0JHZzBUUDlaTTk2ZVZwNC9sYnpnRElTWTUvK3UxN2IvMFY0bm9ZQlp0dUtBTjZ6VHNUQUZTa0RRTC9LMXRDTmdxVllvcEIyeGFoSlkyZFppdVExRFZSWUxvV3ZpaFRUOEtHRW9nS1loS0FLeW9WY3JvSWE3eE9ZNlhLUUVqTTdCSkRsNmdJSWZyWE5nc1JVVU5nNkI0c3U2T2NTYURUYWc1a3Z0NTFqTFl3VXVUS3V1SmxGYjg0dnJyVC9yVnNzV0tFSUtzUSt3dW1kZklBTWRFVW9Ec1YvMnluZmlVZy8vK3RhLzR2VW8xRGxaL1AwODVoek81WUt4QkM3WjJPM21kREVZVDh5ZFNHN01lZU1NYXh4MDVQUGV0RmlYSTdKeXFLVzhFQUMza1QwRHNLSnVTMFFJVEFCS2RrNGtRakY5b0prSDRCTTNteEFPTm5iMkx0SUlpRm1EMURoaVRJdmQzNDYvNkkvRGNVM3hXVzloL0sxSVRvamNXZmNTV0xXVFBzWVEzQy9jREYrOXVFeSt0SnhzWHNWWFRJampnK00yRnBOZ0p0aFp3VGlHbGdwaTVTa1VNR1ZMUmRMaWhEelhrTEg0YURqVUgvTk5MaU9QZHplQUhMTkVDT2N3ZGFmYXlUbHFtTFdMOVIwN2FPM2M0UUo0SlQrU01LbDZyZHVrLy95cTRBOTl1cTRPczczR2x5TGdoMEdXeE8wRWF6TS93dGozVU5NZ3dRd0RoMEh5RlQvSjNvNXozb0VjR2o1L2lhSXR5RVBEWnRCeHZuQXlsKzN6MDdackpnejZlc0xNRWptSU8vQmg2aDZodWJDbDZGdnJ4VXp0WmNQSDR3OUliSk1vczJwcTIrZWNGbktTM29IOG1kWWlVWStBSGN3dzVBSHpMcjN5ZHQ2RzkxL2NpS2MzMGF2L3hCQ1ZTUVNLSVhYR0VJUkR1V0NPS0VhdGo5Rko4bm4yRjdVMERBS0xIeDF5enUvdm5OMDMwQjh3T2hubEVISXVpdVNobnE2Y21sU2t1bTEvT0tIRElHeVgzWjU5M1hSbUZqWG45M0ZZQXB1bURhNGcvSVNZNDRyZlo5RWdYSnVpUExMMXEvK3ozWUFUUUVERmJhS09WUjNOeUV5b3N3ZnhmK3QyTERUaHBRME5tdmRyMXRzOFIyQTNRNm8rQlFSemhhS0JYMms5NXQwczhOMTJtdnhlNzFyQkp1OXYwd1B2ckcveVpkbWlkQ2tJU0VMc0FFa3hNOVYySDJhdktqcmxBcHMzMUhLaFhtWnRFYmJPL3c2MG4wQWlOMTQ4UHA1YndIU0NpVmRiWVFJK05IK3dIYkpERHRMN041NzVxeFRtcHRSOGxyZ3IxVzl5ZjdQQWRIMjUwV203YmJFNGhIOUFVRjRaRjJBb3FlNWNLOFNDNWo2QXJvWlZ1VmlnTUZZd3RVN3NOYWlmbGxKd2NrL3o4ZllucjE0S2M3RjJoZ1JwTlppZUprenJQSWVrMlRpR2VJbVhKV2EvcjNrck5EcG1sWVpTNHIrUmt6K3NlM3lNQVp2WnRZOWNuazlRZUZQMHRaMFJKakRmS290a3lyQzN1N0FGaVlvY0RqRVdiNFozUWxVajc4OUgwMXFER2ZqNHBCVGNoUkNjZnNTVVRqMUhmb0pKajVobjZlK0V5eVo4RWZQSzllZmI3akJyZnNpTVNPNDZ1Q3BXdUx5eHJtNGJPN0pxUktmRXRTa2t3ZUFOcFV1OXV5dzBsRk1FQ1d2SGlkRlBmQ0hlOFFMMUVxOUtnU0g4U2NXU2JOZHcyODJtazhETEQ1d2VjMXhSbW1ZTk1RTGszWjlWektjZjhmc25OR2MrUTkzTExaREJPandkTWowcE5XS3dMZVFDeVNzTk5rdXcrNzBqSDZQeHhFY2FJM0U2ekN3ZUVtSTVoTkkvTDNoU2djbWxqQ3p1TWxRVGowQnpmMkt5clJxVnFBeWNjZHhYQUxOU1A3MnlncWQ3RHYxdGlXSGFBWGgwNE04RkFGNCt2N2ZSNVlITnp2b1R3RUVCQUlIZm1LNnpIMmlGOUZQblJsRGZ3ZVFFK1M1eTVrZ3NoMWJ2QzB3QmRFNktETzgzOWoxblRTSVVEbGJ1eVl6QTdpbmVvTVgxWEhsbllCSzhPOWRKTlRraU02RzlEODNmUWl2K0ZXYTMxK3F0eU5ENmQyYTQ4cVJsK2haSENiSVFSVVh2WGFmNEtaU3diNjkxbnMvMDZUMkZZbFpqNDVCZlk3eUl6S3BDeE1rK0hBTG92RkNONE9rRGhvb2FpcENoU2ZDWFlXaU1iOWsvYVg4N0JDMzdDM2kvK2U2d0k1RVFEM0ZWaUZ0REpTUkplSzFHRUhldVhkV05YOVRYMWxzdlZqZjVjMlptbW8vZEpGRVRaQ1RxOGVBemo4Z25BbjJRUUdyUkQ0TDlsNmFNaHhkdU1CWWlEREtJb0lRWDVGREZvOSs3QktWT21WRjQxNDVzeWQ1QjMvT2VNZDRMUjFFOE5HMFgweVpEbWd4Z0VwMklVOUp4bUR2YlUvemdZYUYvZnNSeU5XVVhNbWNOYnZ1V09tbFU4ZGlyUThPa2g2ZzFyUU04NUJzUTc3RW1vNGo1ZEhZS2taMFUyQ2Y2aFVGUWlQRkhmSXZwR21GNlVsVUdqY2pQYXo3ZEhQYkQ2QXdjSThuU0dEcnRWRzAzTW9xWmFQaWJjZk0zeG1PWGtRU0RFQ1JpQlBUb0J5a1VHSDI5NzdENWRmOXYrOFlnUUFTc2VrQUhGMjBNK3BzUUlDZGd4VFBibE9kSm0yVittYnR5REhLSUI2QUJqQmxDcm1HRzh2Qndoakhjb3htV0FmRm0yR1RsVDNOb2FyOGJBWVJ0MTFocHE0UmQ4NG9aRGtTZEJKODMvWmtFNEhmWktDMWF6ZEF1cEU2OVRtU1J3a1dLb0pDcVhnMnlCQldhTmFyUmpDeGV1eGFkYW5Sb1JEYU8wYUNxVmFYa1IraVNmTDBXVVRwRVU2ZWpSV2t0ODFuQ3RzSWNJVEhkOWYrMFBTMmFDR09oUXJ1dWhBSHJCdS9TUVdodWlWZm1tN1B4bklxS044K3QweVU4bzF3cVZMZ0k5SStWd0F5QkRsTEt5dFlEOGJINmJheHNRZ21XdUFVbEpEZ2tWVmhidVhKZUtaMGR4V1dVYXZaMGFlSURiTkpNamVXck9UeWxvckJEcW5nN0piTTZKdGwrZDY1RlVIUFg1Zm85bVA4QUFBPT0pIGZvcm1hdCgid29mZjIiKTtmb250LXdlaWdodDo0MDAgNjAwO2ZvbnQtZGlzcGxheTpzd2FwfQovKiBCbHVlLCBpbmsgYW5kIHdoaXRlLCBzZXQgYnkgdGhlIGRyYXdpbmcgYXMgdGhlIG5ldHdvcmsgY2hhbmdlcy4gT3JhbmdlIG1lYW5zIG9uZSB0aGluZyBvbmx5OiBhIGhlYXJ0YmVhdCB0aGF0IGFycml2ZWQuICovCjpyb290e2NvbG9yLXNjaGVtZTpkYXJrOy0tc2t5OiMyMzM4YzQ7LS1pbms6IzBiMTAzMDstLXdoaXRlOiNmZmY7LS1zb2Z0OiNkM2RhZmY7LS1nbGFzczojMGIxMDMwNTk7LS1zaWRlOmNsYW1wKDE4cHgsMy4zMDB2dyw1NnB4KX0KKntib3gtc2l6aW5nOmJvcmRlci1ib3g7bWluLXdpZHRoOjA7LXdlYmtpdC10YXAtaGlnaGxpZ2h0LWNvbG9yOnRyYW5zcGFyZW50fQpodG1sLGJvZHl7aGVpZ2h0OjEwMCV9CmJvZHl7bWFyZ2luOjA7YmFja2dyb3VuZDp2YXIoLS1za3kpO2NvbG9yOnZhcigtLXdoaXRlKTtmb250OjUwMCAxN3B4LzEuNCBUZXh0LHN5c3RlbS11aSxzYW5zLXNlcmlmO292ZXJmbG93OmhpZGRlbn0KW2hpZGRlbl17ZGlzcGxheTpub25lIWltcG9ydGFudH0KcCxoMSxoMixoMyx1bHttYXJnaW46MDtwYWRkaW5nOjB9CmJ1dHRvbntmb250OmluaGVyaXQ7Ym9yZGVyOjA7Y29sb3I6aW5oZXJpdDtiYWNrZ3JvdW5kOm5vbmU7Y3Vyc29yOnBvaW50ZXI7cGFkZGluZzowfQo6Zm9jdXMtdmlzaWJsZXtvdXRsaW5lOjNweCBzb2xpZCB2YXIoLS13aGl0ZSk7b3V0bGluZS1vZmZzZXQ6M3B4O2JvcmRlci1yYWRpdXM6OHB4fQojc3Bva2VuLC5mcm9udCAjbmFtZXtwb3NpdGlvbjphYnNvbHV0ZTt3aWR0aDoxcHg7aGVpZ2h0OjFweDttYXJnaW46MDtvdmVyZmxvdzpoaWRkZW47Y2xpcC1wYXRoOmluc2V0KDUwJSk7d2hpdGUtc3BhY2U6bm93cmFwfQojc3Bva2Vue3Bvc2l0aW9uOmZpeGVkfQojYXBwe3Bvc2l0aW9uOnJlbGF0aXZlO2hlaWdodDoxMDAlO2hlaWdodDoxMDBzdmg7b3ZlcmZsb3c6aGlkZGVuO2JhY2tncm91bmQ6dmFyKC0tc2t5KX0KbWFpbntwb3NpdGlvbjphYnNvbHV0ZTtpbnNldDowfQpjYW52YXN7ZGlzcGxheTpibG9ja30KI3BpY3R1cmV7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6MDt3aWR0aDoxMDAlO2hlaWdodDoxMDAlfQpoZWFkZXJ7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6MCAwIGF1dG87ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmJhc2VsaW5lO2dhcDoxNHB4O3BhZGRpbmc6Y2FsYygxOHB4ICsgZW52KHNhZmUtYXJlYS1pbnNldC10b3ApKSB2YXIoLS1zaWRlKSAwfQojbmFtZXtmb250OjI2cHgvMSBEaXNwbGF5LHN5c3RlbS11aTtvdmVyZmxvdy13cmFwOmFueXdoZXJlfQojbGFiZWx7Zm9udC1zaXplOjE1cHg7bGluZS1oZWlnaHQ6MS4yNTtjb2xvcjp2YXIoLS1zb2Z0KX0KCi8qIFR3byB3b3JkcyB3aXRoIHRoZSBwZXJzb24gYmV0d2VlbiB0aGVtLiAiU3RpbGwiIGFuZCAiSGVyZSIgd2hpbGUgYSBoZWFydGJlYXQgYXJyaXZlczsgaG93IGxvbmcgaXQgaGFzIGJlZW4gd2hlbiBub3RoaW5nIGRvZXMuICovCiN3b3Jkc3twb3NpdGlvbjphYnNvbHV0ZTtpbnNldDowO3BvaW50ZXItZXZlbnRzOm5vbmV9CiNiaWd7Zm9udC1mYW1pbHk6RGlzcGxheSxzeXN0ZW0tdWk7bGV0dGVyLXNwYWNpbmc6LS4wMjVlbTtsaW5lLWhlaWdodDouOH0KI2JpZy50d297cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6MH0KI2JpZyAuYSwjYmlnIC5ie3Bvc2l0aW9uOmFic29sdXRlO3doaXRlLXNwYWNlOm5vd3JhcH0KI2JpZyAuYXtsZWZ0OnZhcigtLXNpZGUpO3RvcDpjYWxjKDcwcHggKyBlbnYoc2FmZS1hcmVhLWluc2V0LXRvcCkpO2ZvbnQtc2l6ZTptaW4oMjl2dywxOXN2aCl9CiNiaWcgLmJ7cmlnaHQ6dmFyKC0tc2lkZSk7Ym90dG9tOmNhbGMoMTc4cHggKyBlbnYoc2FmZS1hcmVhLWluc2V0LWJvdHRvbSkpO2ZvbnQtc2l6ZTptaW4oMzF2dywyMHN2aCl9Ci5sb3N0ICNiaWcgLmF7Zm9udC1zaXplOm1pbigzNHZ3LDIxc3ZoKX0ubG9zdCAjYmlnIC5ie2ZvbnQtc2l6ZTptaW4oMTYuNTAwdncsMTBzdmgpO3JpZ2h0OmF1dG87bGVmdDp2YXIoLS1zaWRlKX0KLmxvc3QgI2JpZyAuYS5sb25ne2ZvbnQtc2l6ZTptaW4oMjd2dywyMHN2aCl9CiNvdmVye3Bvc2l0aW9uOmFic29sdXRlO2xlZnQ6dmFyKC0tc2lkZSk7dG9wOmNhbGMoNDZweCArIGVudihzYWZlLWFyZWEtaW5zZXQtdG9wKSk7Zm9udC1zaXplOjE4cHg7Zm9udC13ZWlnaHQ6NjAwfQojYmlnOm5vdCgudHdvKXtwb3NpdGlvbjphYnNvbHV0ZTtsZWZ0OnZhcigtLXNpZGUpO3JpZ2h0OnZhcigtLXNpZGUpO2JvdHRvbTpjYWxjKDE3OHB4ICsgZW52KHNhZmUtYXJlYS1pbnNldC1ib3R0b20pKTtmb250LXNpemU6bWluKDE1dncsNzJweCk7bGluZS1oZWlnaHQ6LjkyO3RleHQtd3JhcDpiYWxhbmNlfQojc21hbGx7cG9zaXRpb246YWJzb2x1dGU7bGVmdDp2YXIoLS1zaWRlKTtyaWdodDp2YXIoLS1zaWRlKTtib3R0b206Y2FsYygxMjZweCArIGVudihzYWZlLWFyZWEtaW5zZXQtYm90dG9tKSk7Zm9udC1zaXplOjE4cHg7bGluZS1oZWlnaHQ6MS4zO21heC13aWR0aDozMmNoO3RleHQtd3JhcDpwcmV0dHl9Cgpmb290ZXJ7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6YXV0byAwIDA7cGFkZGluZzowIHZhcigtLXNpZGUpIGNhbGMoMTZweCArIGVudihzYWZlLWFyZWEtaW5zZXQtYm90dG9tKSl9CiNyZXBsYXl7ZGlzcGxheTpncmlkO2dhcDoycHh9Ci5uZXR7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6MTBweDtmb250LXNpemU6MTZweH0KLm5ldCBsYWJlbHt3aGl0ZS1zcGFjZTpub3dyYXB9I3NwZWVke21hcmdpbi1sZWZ0OmF1dG87Zm9udC12YXJpYW50LW51bWVyaWM6dGFidWxhci1udW1zO2NvbG9yOnZhcigtLXNvZnQpO3doaXRlLXNwYWNlOm5vd3JhcH0KI3RvZ2dsZXt3aWR0aDo0NHB4O2hlaWdodDo0NHB4O21hcmdpbjowIC00cHggMCAtMTJweDtkaXNwbGF5OmdyaWQ7cGxhY2UtaXRlbXM6Y2VudGVyO2ZsZXg6bm9uZX0KI3RvZ2dsZSBzdmd7d2lkdGg6MjJweDtoZWlnaHQ6MjJweDtmaWxsOmN1cnJlbnRDb2xvcjtkaXNwbGF5OmJsb2NrfQovKiB0aGUgbmV0d29yaywgYXMgZG90czogd2hhdCdzIGxlZnQgb2YgaXQgaXMgYnJpZ2h0ICovCiN0cmFja3twb3NpdGlvbjpyZWxhdGl2ZTtoZWlnaHQ6NDBweDtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyfQojdHJhY2sgaXtwb3NpdGlvbjphYnNvbHV0ZTtpbnNldDoxNHB4IDA7YmFja2dyb3VuZDpyYWRpYWwtZ3JhZGllbnQoY2lyY2xlIGNsb3Nlc3Qtc2lkZSwjZmZmIDkyJSx0cmFuc3BhcmVudCkgMCA1MCUvMTJweCA4cHggcmVwZWF0LXg7b3BhY2l0eTouMztwb2ludGVyLWV2ZW50czpub25lfQojdHJhY2sgaStpe29wYWNpdHk6MTtjbGlwLXBhdGg6aW5zZXQoMCBjYWxjKDEwMCUgLSB2YXIoLS1hdCwxMDAlKSkgMCAwKX0KaW5wdXRbdHlwZT1yYW5nZV17LXdlYmtpdC1hcHBlYXJhbmNlOm5vbmU7YXBwZWFyYW5jZTpub25lO3Bvc2l0aW9uOnJlbGF0aXZlO3dpZHRoOjEwMCU7aGVpZ2h0OjQwcHg7bWFyZ2luOjA7YmFja2dyb3VuZDpub25lO2Rpc3BsYXk6YmxvY2s7Y3Vyc29yOmdyYWI7dG91Y2gtYWN0aW9uOm5vbmV9CmlucHV0W3R5cGU9cmFuZ2VdOmFjdGl2ZXtjdXJzb3I6Z3JhYmJpbmd9CmlucHV0W3R5cGU9cmFuZ2VdOjotd2Via2l0LXNsaWRlci1ydW5uYWJsZS10cmFja3toZWlnaHQ6MzJweDtiYWNrZ3JvdW5kOm5vbmV9CmlucHV0W3R5cGU9cmFuZ2VdOjotbW96LXJhbmdlLXRyYWNre2hlaWdodDozMnB4O2JhY2tncm91bmQ6bm9uZX0KaW5wdXRbdHlwZT1yYW5nZV06Oi13ZWJraXQtc2xpZGVyLXRodW1iey13ZWJraXQtYXBwZWFyYW5jZTpub25lO3dpZHRoOjMycHg7aGVpZ2h0OjMycHg7Ym9yZGVyLXJhZGl1czo1MCU7YmFja2dyb3VuZDp2YXIoLS13aGl0ZSk7Ym9yZGVyOjA7Ym94LXNoYWRvdzowIDAgMCA1cHggdmFyKC0tc2t5KX0KaW5wdXRbdHlwZT1yYW5nZV06Oi1tb3otcmFuZ2UtdGh1bWJ7d2lkdGg6MzJweDtoZWlnaHQ6MzJweDtib3JkZXItcmFkaXVzOjUwJTtiYWNrZ3JvdW5kOnZhcigtLXdoaXRlKTtib3JkZXI6MDtib3gtc2hhZG93OjAgMCAwIDVweCB2YXIoLS1za3kpfQppbnB1dFt0eXBlPXJhbmdlXTpmb2N1cy12aXNpYmxle291dGxpbmU6MH0KaW5wdXRbdHlwZT1yYW5nZV06Zm9jdXMtdmlzaWJsZTo6LXdlYmtpdC1zbGlkZXItdGh1bWJ7Ym94LXNoYWRvdzowIDAgMCA0cHggdmFyKC0tc2t5KSwwIDAgMCA3cHggdmFyKC0td2hpdGUpfQppbnB1dFt0eXBlPXJhbmdlXTpmb2N1cy12aXNpYmxlOjotbW96LXJhbmdlLXRodW1ie2JveC1zaGFkb3c6MCAwIDAgNHB4IHZhcigtLXNreSksMCAwIDAgN3B4IHZhcigtLXdoaXRlKX0KI3pvbmVze2Rpc3BsYXk6Z3JpZDtncmlkLXRlbXBsYXRlLWNvbHVtbnM6MjBmciAyNmZyIDI3ZnIgMjdmcjtmb250LXNpemU6MTVweH0KI3pvbmVzIGJ1dHRvbnttaW4taGVpZ2h0OjM2cHg7dGV4dC1hbGlnbjpsZWZ0O2NvbG9yOnZhcigtLXNvZnQpO3doaXRlLXNwYWNlOm5vd3JhcH0KI3pvbmVzIGJ1dHRvbjpsYXN0LWNoaWxke3RleHQtYWxpZ246cmlnaHR9CiN6b25lc1tkYXRhLW5vdz1zaWxlbnRdIC56MCwjem9uZXNbZGF0YS1ub3c9YXdheV0gLnowLCN6b25lc1tkYXRhLW5vdz1wdWxzZV0gLnoxLCN6b25lc1tkYXRhLW5vdz1icmVhdGhdIC56Miwjem9uZXNbZGF0YS1ub3c9ZmFjZV0gLnoze2NvbG9yOnZhcigtLXdoaXRlKTtmb250LXdlaWdodDo2MDA7dGV4dC1kZWNvcmF0aW9uOnVuZGVybGluZTt0ZXh0LWRlY29yYXRpb24tdGhpY2tuZXNzOjJweDt0ZXh0LXVuZGVybGluZS1vZmZzZXQ6NnB4fQoucGxheXtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDoxNHB4fS5mcm9udCAucGxheXtkaXNwbGF5Om5vbmV9CiNiYXJ7ZmxleDoxO2hlaWdodDo0cHg7Ym9yZGVyLXJhZGl1czo0cHg7YmFja2dyb3VuZDp2YXIoLS1nbGFzcyk7b3ZlcmZsb3c6aGlkZGVufSNiYXIgaXtkaXNwbGF5OmJsb2NrO2hlaWdodDoxMDAlO3dpZHRoOjA7YmFja2dyb3VuZDp2YXIoLS13aGl0ZSl9CiNjbG9ja3tjb2xvcjp2YXIoLS1zb2Z0KTtmb250LXZhcmlhbnQtbnVtZXJpYzp0YWJ1bGFyLW51bXM7Zm9udC1zaXplOjE1cHh9CgovKiBpbiBhIGNhbGwgKi8KYm9keS5jYWxsICNyZXBsYXl7ZGlzcGxheTpub25lfWJvZHk6bm90KC5jYWxsKSAjbGl2ZXtkaXNwbGF5Om5vbmV9CmJvZHkuY2FsbCAjc21hbGx7Ym90dG9tOmNhbGMoMTQwcHggKyBlbnYoc2FmZS1hcmVhLWluc2V0LWJvdHRvbSkpfQpib2R5LmNhbGwgI2JpZyAuYixib2R5LmNhbGwgI2JpZzpub3QoLnR3byl7Ym90dG9tOmNhbGMoMjA2cHggKyBlbnYoc2FmZS1hcmVhLWluc2V0LWJvdHRvbSkpfQpib2R5LmluY2FsbCAjYmlnIC5he3RvcDpjYWxjKDg0cHggKyBlbnYoc2FmZS1hcmVhLWluc2V0LXRvcCkpO2ZvbnQtc2l6ZTptaW4oMjZ2dywxOXN2aCl9CmJvZHkuaW5jYWxsLmxvc3QgI2JpZyAuYXtmb250LXNpemU6bWluKDM2dncsMjJzdmgpfWJvZHkuaW5jYWxsLmxvc3QgI2JpZyAuYS5sb25ne2ZvbnQtc2l6ZTptaW4oMjB2dywxOHN2aCl9CmJvZHkuaW5jYWxsICNvdmVye3RvcDpjYWxjKDYwcHggKyBlbnYoc2FmZS1hcmVhLWluc2V0LXRvcCkpO21heC13aWR0aDo1OHZ3fQojbGl2ZXtkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OmNlbnRlcjtnYXA6NHB4O21heC13aWR0aDo0NjBweDttYXJnaW46YXV0b30KI2xpdmUgYnV0dG9ue2ZsZXg6MTtkaXNwbGF5OmdyaWQ7anVzdGlmeS1pdGVtczpjZW50ZXI7Z2FwOjdweDtmb250LXNpemU6MTRweDtsaW5lLWhlaWdodDoxLjF9CiNsaXZlIHN2Z3t3aWR0aDo2MnB4O2hlaWdodDo2MnB4O3BhZGRpbmc6MThweDtib3JkZXItcmFkaXVzOjUwJTtiYWNrZ3JvdW5kOiMwYjEwMzA3MztmaWxsOm5vbmU7c3Ryb2tlOmN1cnJlbnRDb2xvcjtzdHJva2Utd2lkdGg6MjtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmR9CiNsaXZlIGJ1dHRvblthcmlhLXByZXNzZWQ9dHJ1ZV0gc3Zne2JhY2tncm91bmQ6dmFyKC0td2hpdGUpO2NvbG9yOnZhcigtLWluayl9LnNsYXNoe29wYWNpdHk6MH1bYXJpYS1wcmVzc2VkPXRydWVdIC5zbGFzaHtvcGFjaXR5OjF9CiNsaXZlICNoYW5nIHN2Z3tiYWNrZ3JvdW5kOnZhcigtLWluayk7cGFkZGluZzoxNnB4O2JveC1zaGFkb3c6aW5zZXQgMCAwIDAgMnB4ICNmZmZmZmY4MH0KI2xpdmUgYnV0dG9uOmZvY3VzLXZpc2libGV7b3V0bGluZTowfSNsaXZlIGJ1dHRvbjpmb2N1cy12aXNpYmxlIHN2Z3tvdXRsaW5lOjNweCBzb2xpZCB2YXIoLS13aGl0ZSk7b3V0bGluZS1vZmZzZXQ6M3B4fQoKLyogYmVmb3JlIGFuZCBhZnRlciBhIGNhbGwgKi8KI3JpbmcsI2VuZHtwb3NpdGlvbjphYnNvbHV0ZTtpbnNldDowO3otaW5kZXg6MztkaXNwbGF5OmZsZXg7ZmxleC1kaXJlY3Rpb246Y29sdW1uO2FsaWduLWl0ZW1zOmNlbnRlcjt0ZXh0LWFsaWduOmNlbnRlcjtwYWRkaW5nOmNhbGMoNTZweCArIGVudihzYWZlLWFyZWEtaW5zZXQtdG9wKSkgMjJweCBjYWxjKDI2cHggKyBlbnYoc2FmZS1hcmVhLWluc2V0LWJvdHRvbSkpfQojcmluZyBoMiwjZW5kIGgye2ZvbnQ6Y2xhbXAoNjBweCwyNHZ3LDE1MHB4KS8uODQgRGlzcGxheSxzeXN0ZW0tdWk7bGV0dGVyLXNwYWNpbmc6LS4wMjVlbTtvdmVyZmxvdy13cmFwOmFueXdoZXJlO3RleHQtd3JhcDpiYWxhbmNlfQojcmluZyBoMi5sb25ne2ZvbnQtc2l6ZTpjbGFtcCg0NHB4LDE0dncsOTZweCl9CiNyaW5nc21hbGx7bWFyZ2luOjE0cHggMCBhdXRvO2ZvbnQtc2l6ZToyMnB4O2xpbmUtaGVpZ2h0OjEuMjU7bWF4LXdpZHRoOjI0Y2g7dGV4dC13cmFwOmJhbGFuY2V9CiNyaW5nbGFiZWx7bWFyZ2luLXRvcDoyMHB4O21heC13aWR0aDozNmNoO2ZvbnQtc2l6ZToxNnB4O2xpbmUtaGVpZ2h0OjEuMzU7dGV4dC13cmFwOmJhbGFuY2V9Ci5yb3VuZHt3aWR0aDoxNDhweDtoZWlnaHQ6MTQ4cHg7ZmxleDpub25lO2JvcmRlci1yYWRpdXM6NTAlO2JhY2tncm91bmQ6dmFyKC0td2hpdGUpO2NvbG9yOnZhcigtLWluayk7Zm9udC1zaXplOjIzcHg7Zm9udC13ZWlnaHQ6NjAwO2xpbmUtaGVpZ2h0OjEuMDU7cGFkZGluZzoxMHB4fQoucm91bmQ6Zm9jdXMtdmlzaWJsZXtib3JkZXItcmFkaXVzOjUwJTtvdXRsaW5lLW9mZnNldDo2cHh9Ci5jb3ZlcmVkIGhlYWRlciwuY292ZXJlZCBmb290ZXIsLmNvdmVyZWQgI3dvcmRze3Zpc2liaWxpdHk6aGlkZGVufQojZW5ke2p1c3RpZnktY29udGVudDpjZW50ZXI7Z2FwOjIycHg7YmFja2dyb3VuZDojMTAxODQyfQojZW5kIGgye2ZvbnQtc2l6ZTpjbGFtcCg1MHB4LDE2dncsMTIwcHgpfSNlbmQgcHttYXgtd2lkdGg6MzJjaDtmb250LXNpemU6MTlweDtjb2xvcjp2YXIoLS1zb2Z0KTt0ZXh0LXdyYXA6YmFsYW5jZX0KCi8qIHJlYWwgdmlkZW8gbGllcyBvdmVyIHRoZSBkcmF3aW5nLCBsaW5lZCB1cCB3aXRoIGl0LCBhbmQgZmFkZXMgYXdheSB0byBzaG93IGl0ICovCiNyZWFse3Bvc2l0aW9uOmZpeGVkO2luc2V0OjA7b3ZlcmZsb3c6aGlkZGVuO29wYWNpdHk6MDt0cmFuc2l0aW9uOm9wYWNpdHkgLjhzO3BvaW50ZXItZXZlbnRzOm5vbmU7ei1pbmRleDoxfQojcmVhbCB2aWRlb3twb3NpdGlvbjphYnNvbHV0ZTtsZWZ0OjA7dG9wOjA7bWF4LXdpZHRoOm5vbmU7b2JqZWN0LWZpdDpmaWxsO3RyYW5zZm9ybS1vcmlnaW46MCAwfQojcmVhbDo6YWZ0ZXJ7Y29udGVudDoiIjtwb3NpdGlvbjphYnNvbHV0ZTtpbnNldDowO2JhY2tncm91bmQ6bGluZWFyLWdyYWRpZW50KCMwYjEwMzBhNix0cmFuc3BhcmVudCAyNCUsdHJhbnNwYXJlbnQgNjIlLCMwYjEwMzBkOSl9Ci52aWRlbyAjcmVhbHtvcGFjaXR5OjF9I2FwcCBoZWFkZXIsI2FwcCBmb290ZXJ7ei1pbmRleDoyfQovKiB5b3UsIGluIHRoZSBjb3JuZXI6IGV4YWN0bHkgd2hhdCBpcyByZWFjaGluZyB0aGVtICovCiNtaW5le3Bvc2l0aW9uOmZpeGVkO3otaW5kZXg6Mjt0b3A6Y2FsYygxNHB4ICsgZW52KHNhZmUtYXJlYS1pbnNldC10b3ApKTtyaWdodDoxNHB4O3dpZHRoOmNsYW1wKDg4cHgsMjV2dywxNTBweCk7YXNwZWN0LXJhdGlvOjMvNDtib3JkZXItcmFkaXVzOjE0cHg7b3ZlcmZsb3c6aGlkZGVuO2JhY2tncm91bmQ6dmFyKC0tc2t5KTtib3gtc2hhZG93OjAgMCAwIDJweCAjZmZmZmZmYjN9CiNtaW5lIGNhbnZhcywjbWluZSAucmVhbHtwb3NpdGlvbjphYnNvbHV0ZTtpbnNldDowO3dpZHRoOjEwMCU7aGVpZ2h0OjEwMCU7dHJhbnNmb3JtOnNjYWxlWCgtMSl9CiNtaW5lIC5yZWFse292ZXJmbG93OmhpZGRlbjtvcGFjaXR5OjA7dHJhbnNpdGlvbjpvcGFjaXR5IC42c30jbWluZS52aWRlbyAucmVhbHtvcGFjaXR5OjF9I21pbmUgLnJlYWwgdmlkZW97cG9zaXRpb246YWJzb2x1dGU7bGVmdDowO3RvcDowO21heC13aWR0aDpub25lO29iamVjdC1maXQ6ZmlsbDt0cmFuc2Zvcm0tb3JpZ2luOjAgMH0KI21pbmUuZmFpbnQgY2FudmFzLCNtaW5lLmZhaW50IC5yZWFse2ZpbHRlcjpzYXR1cmF0ZSguMjUpIGJyaWdodG5lc3MoLjYpfQojbWluZXdvcmR7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6YXV0byAwIDA7cGFkZGluZzoxNnB4IDZweCA3cHg7Zm9udC1zaXplOjEzcHg7bGluZS1oZWlnaHQ6MS4xNTt0ZXh0LWFsaWduOmNlbnRlcjtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCh0cmFuc3BhcmVudCwjMGIxMDMwZDkgNDUlKX0jbWluZXdvcmQ6ZW1wdHl7ZGlzcGxheTpub25lfQpib2R5Om5vdCguaW5jYWxsKSAjbWluZXtkaXNwbGF5Om5vbmV9CiNsb29rc3twb3NpdGlvbjpmaXhlZDtpbnNldDphdXRvIDAgMDt6LWluZGV4OjQ7bWF4LXdpZHRoOjU2MHB4O21heC1oZWlnaHQ6MTAwJTtvdmVyZmxvdzphdXRvO21hcmdpbjphdXRvO2JhY2tncm91bmQ6dmFyKC0taW5rKTtwYWRkaW5nOjI2cHggMjBweCBjYWxjKDIwcHggKyBlbnYoc2FmZS1hcmVhLWluc2V0LWJvdHRvbSkpO2Rpc3BsYXk6Z3JpZDtnYXA6MTZweH0KI2xvb2tzIGgye2ZvbnQ6MzJweC8xIERpc3BsYXksc3lzdGVtLXVpfSNsb29rcyBwe2NvbG9yOnZhcigtLXNvZnQpO2ZvbnQtc2l6ZToxNnB4fQojaGFpcntkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOnJlcGVhdCg0LDFmcik7Z2FwOjhweH0KLmhlYWR7YXNwZWN0LXJhdGlvOjE7Ym9yZGVyLXJhZGl1czo1MCU7YmFja2dyb3VuZDojMjMzOGM0O292ZXJmbG93OmhpZGRlbn0uaGVhZCBjYW52YXN7d2lkdGg6MTAwJTtoZWlnaHQ6MTAwJX0uaGVhZFthcmlhLXByZXNzZWQ9dHJ1ZV17b3V0bGluZTo0cHggc29saWQgdmFyKC0td2hpdGUpO291dGxpbmUtb2Zmc2V0Oi0xcHh9LmhlYWQ6Zm9jdXMtdmlzaWJsZXtib3JkZXItcmFkaXVzOjUwJX0KI3lvdXtkaXNwbGF5OmZsZXg7ZmxleC13cmFwOndyYXA7Z2FwOjEwcHg7YWxpZ24taXRlbXM6Y2VudGVyfS50b25le3dpZHRoOjQ0cHg7aGVpZ2h0OjQ0cHg7Ym9yZGVyLXJhZGl1czo1MCV9LnRvbmVbYXJpYS1wcmVzc2VkPXRydWVde291dGxpbmU6NHB4IHNvbGlkIHZhcigtLXdoaXRlKTtvdXRsaW5lLW9mZnNldDoycHh9Ci5jaGlwe2JvcmRlci1yYWRpdXM6OTlweDttaW4taGVpZ2h0OjQ0cHg7cGFkZGluZzowIDE4cHg7Ym94LXNoYWRvdzppbnNldCAwIDAgMCAycHggIzdkOTVmZn0uY2hpcFthcmlhLXByZXNzZWQ9dHJ1ZV17YmFja2dyb3VuZDp2YXIoLS13aGl0ZSk7Y29sb3I6dmFyKC0taW5rKTtib3gtc2hhZG93Om5vbmV9CiNkb25le21pbi1oZWlnaHQ6NTZweDtib3JkZXItcmFkaXVzOjk5cHg7YmFja2dyb3VuZDp2YXIoLS13aGl0ZSk7Y29sb3I6dmFyKC0taW5rKTtmb250LXNpemU6MjBweDtmb250LXdlaWdodDo2MDB9CgovKiB0aGUgZnJvbnQgcGFnZSAqLwojbGVhZCwjbW9yZXtkaXNwbGF5Om5vbmV9Ci5mcm9udHtvdmVyZmxvdzphdXRvO2hlaWdodDphdXRvfQouZnJvbnQgI2xlYWR7ZGlzcGxheTpibG9jaztwb3NpdGlvbjphYnNvbHV0ZTtsZWZ0OnZhcigtLXNpZGUpO3JpZ2h0OnZhcigtLXNpZGUpO2JvdHRvbTpjYWxjKDE5MnB4ICsgZW52KHNhZmUtYXJlYS1pbnNldC1ib3R0b20pKTtmb250LXNpemU6MThweDtsaW5lLWhlaWdodDoxLjI1O2ZvbnQtd2VpZ2h0OjYwMDt0ZXh0LXdyYXA6YmFsYW5jZTt6LWluZGV4OjF9Ci5mcm9udCAjYXBwe21pbi1oZWlnaHQ6NTYwcHh9LmZyb250IGhlYWRlcntwYWRkaW5nLXRvcDpjYWxjKDE0cHggKyBlbnYoc2FmZS1hcmVhLWluc2V0LXRvcCkpfQouZnJvbnQgI2JpZyAuYXt0b3A6Y2FsYyg0NHB4ICsgZW52KHNhZmUtYXJlYS1pbnNldC10b3ApKX0uZnJvbnQgI2JpZyAuYntib3R0b206Y2FsYygyNTBweCArIGVudihzYWZlLWFyZWEtaW5zZXQtYm90dG9tKSl9Ci5mcm9udC5sb3N0ICNiaWcgLmF7dG9wOmNhbGMoODRweCArIGVudihzYWZlLWFyZWEtaW5zZXQtdG9wKSl9LmZyb250Lmxvc3QgI2xlYWR7dmlzaWJpbGl0eTpoaWRkZW59Ci5mcm9udCAjc21hbGx7Zm9udC1zaXplOjE3cHg7Ym90dG9tOmNhbGMoMTQwcHggKyBlbnYoc2FmZS1hcmVhLWluc2V0LWJvdHRvbSkpfQojbW9yZXtiYWNrZ3JvdW5kOnZhcigtLWluayk7cGFkZGluZzpjbGFtcCg1NnB4LDh2dywxMjBweCkgdmFyKC0tc2lkZSl9LmZyb250ICNtb3Jle2Rpc3BsYXk6YmxvY2t9CiNtb3JlIGgye2ZvbnQ6Y2xhbXAoNDBweCw2LjQwMHZ3LDk2cHgpLy45MiBEaXNwbGF5LHN5c3RlbS11aTtsZXR0ZXItc3BhY2luZzotLjAyNWVtO3RleHQtd3JhcDpiYWxhbmNlO21heC13aWR0aDoxNGNofQojZm91cntsaXN0LXN0eWxlOm5vbmU7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoNCwxZnIpO2dhcDpjbGFtcCgxMHB4LDEuNDAwdncsMjJweCk7bWFyZ2luLXRvcDpjbGFtcCgzMnB4LDR2dyw2MHB4KX0KI2ZvdXIgLnZpZXd7cG9zaXRpb246cmVsYXRpdmU7YXNwZWN0LXJhdGlvOjMvNDtvdmVyZmxvdzpoaWRkZW47YmFja2dyb3VuZDp2YXIoLS1za3kpfQojZm91ciBjYW52YXN7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6MDt3aWR0aDoxMDAlO2hlaWdodDoxMDAlfQojZm91ciAuc2luY2V7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6YXV0byAxNHB4IDE2cHg7Zm9udDpjbGFtcCgyNHB4LDIuNjAwdncsNDJweCkvLjkgRGlzcGxheSxzeXN0ZW0tdWl9CiNmb3VyIGgze2ZvbnQ6NjAwIDIwcHgvMS4yIFRleHQsc3lzdGVtLXVpO21hcmdpbi10b3A6MTRweH0jZm91ciBwe2NvbG9yOnZhcigtLXNvZnQpO2ZvbnQtc2l6ZToxN3B4O21heC13aWR0aDoyNmNofQojZmFjdHN7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoMywxZnIpO2dhcDpjbGFtcCgyNHB4LDR2dyw2NHB4KTttYXJnaW4tdG9wOmNsYW1wKDQ4cHgsNnZ3LDkwcHgpfQojZmFjdHMgcHttYXgtd2lkdGg6MzZjaDtmb250LXNpemU6MTlweDtsaW5lLWhlaWdodDoxLjQ1fQpAbWVkaWEgKG1heC13aWR0aDo3OTlweCl7I2ZvdXJ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjFmciAxZnJ9I2ZhY3Rze2dyaWQtdGVtcGxhdGUtY29sdW1uczoxZnJ9I2ZvdXIgbGl7bWFyZ2luLWJvdHRvbToxNHB4fX0KCi8qIHdpZGU6IHRoZSB3b3JkcyBzdGFuZCBlaXRoZXIgc2lkZSBvZiB0aGUgcGVyc29uICovCkBtZWRpYSAobWluLXdpZHRoOjgwMHB4KSwobWluLWFzcGVjdC1yYXRpbzoxLzEpewojYmlnIC5hLCNiaWcgLmIsLmZyb250ICNiaWcgLmEsLmZyb250ICNiaWcgLmIsYm9keS5jYWxsICNiaWcgLmIsYm9keS5pbmNhbGwgI2JpZyAuYXt0b3A6NDElO2JvdHRvbTphdXRvO3RyYW5zbGF0ZTowIC01MCU7Zm9udC1zaXplOm1pbigxNS4yMDB2dywzNHN2aCl9Ci5sb3N0ICNiaWcgLmEsLmZyb250Lmxvc3QgI2JpZyAuYSxib2R5LmluY2FsbC5sb3N0ICNiaWcgLmF7dG9wOjQxJTtmb250LXNpemU6bWluKDI0dncsNTBzdmgpfQoubG9zdCAjYmlnIC5iLC5mcm9udC5sb3N0ICNiaWcgLmJ7bGVmdDphdXRvO3JpZ2h0OnZhcigtLXNpZGUpO2ZvbnQtc2l6ZTptaW4oOC4yMDB2dywyMHN2aCk7d2hpdGUtc3BhY2U6bm9ybWFsO3dpZHRoOm1pbi1jb250ZW50O2xpbmUtaGVpZ2h0Oi44Nn0KLmxvc3QgI2JpZyAuYS5sb25nLGJvZHkuaW5jYWxsLmxvc3QgI2JpZyAuYS5sb25ne2ZvbnQtc2l6ZTptaW4oMTF2dywzMHN2aCl9CiNvdmVyLGJvZHkuaW5jYWxsICNvdmVye3RvcDphdXRvO2JvdHRvbTpjYWxjKDU5JSArIG1pbigxMnZ3LDI1c3ZoKSk7Zm9udC1zaXplOmNsYW1wKDE4cHgsMS43MDB2dywyNnB4KX0KaGVhZGVye3BhZGRpbmctdG9wOjI4cHh9I2xhYmVse2ZvbnQtc2l6ZToxNnB4fQouZnJvbnQgaGVhZGVye2p1c3RpZnktY29udGVudDpmbGV4LWVuZDtwYWRkaW5nLXRvcDoyOHB4fQouZnJvbnQgI2xlYWR7dG9wOjI4cHg7Ym90dG9tOmF1dG87cmlnaHQ6YXV0bzttYXgtd2lkdGg6MTdlbTtmb250LXNpemU6Y2xhbXAoMjBweCwxLjkwMHZ3LDMwcHgpfQouZnJvbnQubG9zdCAjbGVhZHt2aXNpYmlsaXR5OnZpc2libGV9CiNzbWFsbCwuZnJvbnQgI3NtYWxse2JvdHRvbTo0MHB4O3JpZ2h0OmF1dG87Zm9udC1zaXplOmNsYW1wKDE3cHgsMS41MDB2dywyM3B4KTttYXgtd2lkdGg6bWluKDIxY2gsMjN2dyl9CmJvZHkuY2FsbCAjc21hbGx7Ym90dG9tOjQ4cHg7bWF4LXdpZHRoOjIyY2h9CiNiaWc6bm90KC50d28pLGJvZHkuY2FsbCAjYmlnOm5vdCgudHdvKXtib3R0b206MTEwcHg7Zm9udC1zaXplOm1pbig5dncsMTEwcHgpfQpmb290ZXJ7bGVmdDphdXRvO2JveC1zaXppbmc6Y29udGVudC1ib3g7d2lkdGg6Y2xhbXAoMzM2cHgsMjh2dywzOTBweCk7cGFkZGluZy1ib3R0b206MjZweH0KYm9keS5jYWxsIGZvb3RlcntsZWZ0OjA7d2lkdGg6YXV0b30KLyogdGhlIGNhbGxlcidzIG5hbWUgd2hlcmUgIlN0aWxsIiBnb2VzLCBhbmQgQW5zd2VyIHdoZXJlICJIZXJlIiBnb2VzICovCiNyaW5nIGgye3Bvc2l0aW9uOmFic29sdXRlO2xlZnQ6dmFyKC0tc2lkZSk7dG9wOjQxJTt0cmFuc2xhdGU6MCAtNTAlO21heC13aWR0aDozNHZ3O3RleHQtYWxpZ246bGVmdDtmb250LXNpemU6bWluKDEzdncsMzJzdmgpfSNyaW5nIGgyLmxvbmd7Zm9udC1zaXplOm1pbig3dncsMjBzdmgpfQojcmluZ3NtYWxse3Bvc2l0aW9uOmFic29sdXRlO2xlZnQ6dmFyKC0tc2lkZSk7dG9wOmNhbGMoNDElICsgbWluKDh2dywxOXN2aCkpO21hcmdpbjowO2ZvbnQtc2l6ZTpjbGFtcCgyMHB4LDJ2dywzMHB4KTt0ZXh0LWFsaWduOmxlZnR9CiNhbnN3ZXJ7cG9zaXRpb246YWJzb2x1dGU7cmlnaHQ6Y2FsYyh2YXIoLS1zaWRlKSArIDd2dyk7dG9wOjQxJTt0cmFuc2xhdGU6MCAtNTAlO3dpZHRoOm1pbigxNnZ3LDM0c3ZoKTtoZWlnaHQ6bWluKDE2dncsMzRzdmgpO2ZvbnQtc2l6ZTpjbGFtcCgyMHB4LDIuMjAwdncsMzRweCl9CiNyaW5nbGFiZWx7cG9zaXRpb246YWJzb2x1dGU7bGVmdDp2YXIoLS1zaWRlKTtib3R0b206NDBweDttYXJnaW46MDt0ZXh0LWFsaWduOmxlZnQ7bWF4LXdpZHRoOjI0Y2g7Zm9udC1zaXplOmNsYW1wKDE2cHgsMS41MDB2dywyMXB4KX0KI2VuZCBoMntmb250LXNpemU6bWluKDEydncsMjBzdmgpfQp9CkBtZWRpYSAobWF4LWhlaWdodDo1NjBweCl7LnJvdW5ke3dpZHRoOjEwNHB4O2hlaWdodDoxMDRweDtmb250LXNpemU6MTlweH0jcmluZ2xhYmVse2JvdHRvbToxOHB4fS5mcm9udCAjYXBwe21pbi1oZWlnaHQ6MzQwcHh9LmZyb250Lmxvc3QgI2xlYWR7dmlzaWJpbGl0eTpoaWRkZW59I292ZXIsYm9keS5pbmNhbGwgI292ZXJ7Ym90dG9tOmNhbGMoNTklICsgbWluKDEydncsMjdzdmgpKX0jc21hbGwsLmZyb250ICNzbWFsbHtib3R0b206MThweH1mb290ZXJ7cGFkZGluZy1ib3R0b206MTBweH19CkBtZWRpYSAocHJlZmVycy1yZWR1Y2VkLW1vdGlvbjpyZWR1Y2Upeyp7dHJhbnNpdGlvbi1kdXJhdGlvbjouMDFzIWltcG9ydGFudH19Cjwvc3R5bGU+CjwvaGVhZD4KPGJvZHk+CjxwIGlkPSJzcG9rZW4iIHJvbGU9InN0YXR1cyI+PC9wPgo8ZGl2IGlkPSJhcHAiPgogIDxkaXYgaWQ9InJlYWwiPjx2aWRlbyBpZD0idmlkZW8iIGF1dG9wbGF5IHBsYXlzaW5saW5lIG11dGVkPjwvdmlkZW8+PC9kaXY+CiAgPG1haW4+CiAgICA8ZGl2IGlkPSJ3b3JkcyI+PHAgaWQ9Im92ZXIiPjwvcD48cCBpZD0iYmlnIj48L3A+PC9kaXY+CiAgICA8Y2FudmFzIGlkPSJwaWN0dXJlIiByb2xlPSJpbWciIGFyaWEtbGFiZWw9IkEgZHJhd2luZyI+PC9jYW52YXM+CiAgICA8cCBpZD0ibGVhZCI+QSBjYWxsIHRoYXQgc2hvd3MgeW91J3JlIHRoZXJlIHdoZW4gdGhlIG5ldHdvcmsgY2FuJ3QgY2FycnkgdmlkZW8uPC9wPgogICAgPHAgaWQ9InNtYWxsIj48L3A+CiAgPC9tYWluPgogIDxoZWFkZXI+PGgxIGlkPSJuYW1lIj5TdGlsbCBIZXJlPC9oMT48c3BhbiBpZD0ibGFiZWwiPmxvYWRpbmc8L3NwYW4+PC9oZWFkZXI+CiAgPGZvb3Rlcj4KICAgIDxkaXYgaWQ9InJlcGxheSI+CiAgICAgIDxkaXYgY2xhc3M9Im5ldCI+PGJ1dHRvbiBpZD0idG9nZ2xlIiBhcmlhLWxhYmVsPSJQYXVzZSI+PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIGFyaWEtaGlkZGVuPSJ0cnVlIj48cGF0aCBpZD0iaWNvbiIgZD0iTTYgNGg0djE2SDZ6TTE0IDRoNHYxNmgtNHoiLz48L3N2Zz48L2J1dHRvbj48bGFiZWwgZm9yPSJuZXR3b3JrIj5EcmFnIHRvIHdlYWtlbiB0aGUgbmV0d29yazwvbGFiZWw+PHNwYW4gaWQ9InNwZWVkIj48L3NwYW4+PC9kaXY+CiAgICAgIDxkaXYgaWQ9InRyYWNrIj48aT48L2k+PGk+PC9pPjxpbnB1dCBpZD0ibmV0d29yayIgdHlwZT0icmFuZ2UiIG1pbj0iMCIgbWF4PSIxMDAwIiB2YWx1ZT0iMTAwMCI+PC9kaXY+CiAgICAgIDxkaXYgaWQ9InpvbmVzIj48YnV0dG9uIGNsYXNzPSJ6MCIgZGF0YS10bz0iNjAiPk5vdGhpbmc8L2J1dHRvbj48YnV0dG9uIGNsYXNzPSJ6MSIgZGF0YS10bz0iMzMwIj5IZWFydGJlYXQ8L2J1dHRvbj48YnV0dG9uIGNsYXNzPSJ6MiIgZGF0YS10bz0iNjAwIj5CcmVhdGhpbmc8L2J1dHRvbj48YnV0dG9uIGNsYXNzPSJ6MyIgZGF0YS10bz0iMTAwMCI+RmFjZTwvYnV0dG9uPjwvZGl2PgogICAgICA8ZGl2IGNsYXNzPSJwbGF5Ij48ZGl2IGlkPSJiYXIiPjxpPjwvaT48L2Rpdj48c3BhbiBpZD0iY2xvY2siPjA6MDA8L3NwYW4+PC9kaXY+CiAgICA8L2Rpdj4KICAgIDxkaXYgaWQ9ImxpdmUiPgogICAgICA8YnV0dG9uIGlkPSJ0YWxrIiBhcmlhLXByZXNzZWQ9ImZhbHNlIiBoaWRkZW4+PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIGFyaWEtaGlkZGVuPSJ0cnVlIj48cmVjdCB4PSI5IiB5PSIzIiB3aWR0aD0iNiIgaGVpZ2h0PSIxMSIgcng9IjMiLz48cGF0aCBkPSJNNSAxMWE3IDcgMCAwIDAgMTQgME0xMiAxOHYzIi8+PHBhdGggY2xhc3M9InNsYXNoIiBkPSJNNCA0bDE2IDE2Ii8+PC9zdmc+PHNwYW4gaWQ9InRhbGt0ZXh0Ij5NdXRlPC9zcGFuPjwvYnV0dG9uPgogICAgICA8YnV0dG9uIGlkPSJjYW1lcmEiIGFyaWEtcHJlc3NlZD0iZmFsc2UiIGhpZGRlbj48c3ZnIHZpZXdCb3g9IjAgMCAyNCAyNCIgYXJpYS1oaWRkZW49InRydWUiPjxyZWN0IHg9IjMiIHk9IjYiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMiIgcng9IjMiLz48cGF0aCBkPSJNMTUgMTFsNi0zLjUwMHY5TDE1IDEzeiIvPjxwYXRoIGNsYXNzPSJzbGFzaCIgZD0iTTQgNGwxNiAxNiIvPjwvc3ZnPjxzcGFuIGlkPSJjYW1lcmF0ZXh0Ij5DYW1lcmEgb2ZmPC9zcGFuPjwvYnV0dG9uPgogICAgICA8YnV0dG9uIGlkPSJsb29rIiBoaWRkZW4+PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIGFyaWEtaGlkZGVuPSJ0cnVlIj48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSI5Ii8+PHBhdGggZD0iTTkgMTB2LjFNMTUgMTB2LjFNOC41MDAgMTQuNTAwYzIgMi4zMDAgNSAyLjMwMCA3IDAiLz48L3N2Zz48c3Bhbj5NeSBkcmF3aW5nPC9zcGFuPjwvYnV0dG9uPgogICAgICA8YnV0dG9uIGlkPSJoYW5nIj48c3ZnIHZpZXdCb3g9IjAgMCAyNCAyNCIgYXJpYS1oaWRkZW49InRydWUiPjxwYXRoIGQ9Ik0zIDE0YzUtNSAxMy01IDE4IDBsLTIgMy00LTEuNTAwdi0yLjUwMGExMSAxMSAwIDAgMC02IDB2Mi41MDBMNSAxN3oiLz48L3N2Zz48c3Bhbj5FbmQgY2FsbDwvc3Bhbj48L2J1dHRvbj4KICAgIDwvZGl2PgogIDwvZm9vdGVyPgogIDxzZWN0aW9uIGlkPSJyaW5nIiBoaWRkZW4+CiAgICA8aDIgaWQ9ImNhbGxlciI+PC9oMj48cCBpZD0icmluZ3NtYWxsIj48L3A+CiAgICA8YnV0dG9uIGNsYXNzPSJyb3VuZCIgaWQ9ImFuc3dlciI+PC9idXR0b24+PHAgaWQ9InJpbmdsYWJlbCI+PC9wPgogIDwvc2VjdGlvbj4KICA8c2VjdGlvbiBpZD0iZW5kIiBoaWRkZW4+CiAgICA8aDIgaWQ9ImVuZGJpZyI+PC9oMj48cCBpZD0iZW5kc21hbGwiPjwvcD48YnV0dG9uIGNsYXNzPSJyb3VuZCIgaWQ9ImFnYWluIj48L2J1dHRvbj4KICA8L3NlY3Rpb24+CjwvZGl2Pgo8c2VjdGlvbiBpZD0ibW9yZSI+CiAgPGgyPlRoZSBzYW1lIG1vbWVudCBvbiBmb3VyIG5ldHdvcmtzPC9oMj4KICA8dWwgaWQ9ImZvdXIiPjwvdWw+CiAgPGRpdiBpZD0iZmFjdHMiPgogICAgPHA+Tm90aGluZyBoZXJlIGlzIGd1ZXNzZWQuIEV2ZXJ5IG1vdmVtZW50IGlzIGEgcmVhZGluZyB0aGF0IGFycml2ZWQuIFdoZW4gcmVhZGluZ3Mgc3RvcCwgdGhlIHBpY3R1cmUgc3RvcHMsIGFuZCB5b3UncmUgdG9sZCBob3cgbG9uZyBpdCBoYXMgYmVlbi48L3A+CiAgICA8cD5UaGUgY2FsbGVyJ3MgbGFwdG9wIHJlYWRzIGZhY2UgcG9pbnRzLCBicmVhdGhpbmcgYW5kIGhlYXJ0YmVhdCB0aHJvdWdoIGl0cyBjYW1lcmEsIHdpdGggUHJlc2FnZSdzIFNtYXJ0U3BlY3RyYSBTREsuIFRoZSBvdGhlciBwZXJzb24gb25seSB0YXBzIGEgbGluayBvbiB0aGVpciBwaG9uZS48L3A+CiAgICA8cD5UaGUgY2FtZXJhIGFuZCBtaWNyb3Bob25lIHR1cm4gb24gb25seSB3aGVuIHlvdSBwcmVzcyB0aGUgYnV0dG9uLiBFaXRoZXIgb2YgeW91IGNhbiB0dXJuIHRoZW0gb2ZmLiBUaGlzIGlzbid0IGEgbWVkaWNhbCBkZXZpY2UuPC9wPgogIDwvZGl2Pgo8L3NlY3Rpb24+CjxkaXYgaWQ9Im1pbmUiIHJvbGU9Imdyb3VwIiBhcmlhLWxhYmVsPSJZb3UiIGhpZGRlbj48Y2FudmFzIGFyaWEtaGlkZGVuPSJ0cnVlIj48L2NhbnZhcz48ZGl2IGNsYXNzPSJyZWFsIj48dmlkZW8gaWQ9InByZXZpZXciIGF1dG9wbGF5IHBsYXlzaW5saW5lIG11dGVkPjwvdmlkZW8+PC9kaXY+PHAgaWQ9Im1pbmV3b3JkIj48L3A+PC9kaXY+CjxzZWN0aW9uIGlkPSJsb29rcyIgcm9sZT0iZGlhbG9nIiBhcmlhLWxhYmVsPSJZb3VyIGRyYXdpbmciIGhpZGRlbj4KICA8aDI+WW91ciBkcmF3aW5nPC9oMj48cD5UaGV5IHNlZSB0aGlzIHdoZW4geW91ciBuZXR3b3JrIGNhbid0IGNhcnJ5IHZpZGVvLiBJdCBtb3ZlcyBhcyB5b3UgZG8uPC9wPgogIDxkaXYgaWQ9ImhhaXIiIHJvbGU9Imdyb3VwIiBhcmlhLWxhYmVsPSJIYWlyIj48L2Rpdj48ZGl2IGlkPSJ5b3UiPjwvZGl2PjxidXR0b24gaWQ9ImRvbmUiPkRvbmU8L2J1dHRvbj4KPC9zZWN0aW9uPgo8c2NyaXB0IHR5cGU9Im1vZHVsZSI+dmFyIEpzPXtvdXRsaW5lOlsxMCwyOTcsMjg0LDM4OSw0NTQsMzYxLDM5NywzNzksNDAwLDE1MiwxNzYsMTUwLDE3MiwxMzIsMjM0LDE2Miw1NCw2N10sbGlwc091dDpbNjEsNDAsMzcsMCwyNjcsMjcwLDI5MSwzMjEsMzE0LDE3LDg0LDkxXSxsaXBzSW46Wzc4LDgwLDgyLDEzLDMxMiwzMTAsMzA4LDMxOCwzMTcsMTQsODcsODhdLGV5ZUE6WzMzLDE2MSwxNTksMTU3LDEzMywxNTQsMTQ1LDE2M10sZXllQjpbMjYzLDM4OCwzODYsMzg0LDM2MiwzODEsMzc0LDM5MF0sYnJvd0E6WzcwLDYzLDEwNSw2NiwxMDddLGJyb3dCOlszMDAsMjkzLDMzNCwyOTYsMzM2XSxub3NlOls2LDE5NSw0LDIsMTI5LDM1OF0saXJpczpbNDY4LDQ3M119LGo9e30sUXQ9W107Zm9yKGxldFtvLHRdb2YgT2JqZWN0LmVudHJpZXMoSnMpKWpbb109W1F0Lmxlbmd0aCxRdC5sZW5ndGgrdC5sZW5ndGhdLFF0LnB1c2goLi4udCk7dmFyIHo9UXQubGVuZ3RoO3ZhciBaPXtkYXk6IiMyMzM4YzQiLGR1c2s6IiMxYjJhODYiLG5pZ2h0OiIjMTAxODQyIixnb25lOiIjMWMyMTQwIixpbms6IiMwYjEwMzAiLGNsb3RoOiIjN2Q5NWZmIixmYWludDoiIzkzYTBkYyIsaGVhcnQ6IiNmZjZhMmIifSxGdD1bIiM3YTQyMjYiLCIjOWM1YTMwIiwiI2JkN2E0OCIsIiNkYmE0NzQiLCIjZjJjYmFiIl0sZHM9WyJzaG9ydCIsImN1cmxzIiwibG9jcyIsImJ1biIsImxvbmciLCJ3cmFwIiwibm9uZSJdLGV0PU1hdGguUEkqMixscz1NYXRoLlBJKigzLU1hdGguc3FydCg1KSksWnQ9LjU2LGNzPSIjMTIwZDJjIixodD0iIzEyMDgxMiIsUHQ9IiNmZmYwZGEiLFQ9KG8sdCxlKT0+bysodC1vKSplLHRlPW89Pm9bMF09PT0iIyI/WzEsMyw1XS5tYXAodD0+cGFyc2VJbnQoby5zbGljZSh0LHQrMiksMTYpKTpvLm1hdGNoKC9cZCsvZykubWFwKE51bWJlciksUD0obyx0LGUpPT57bGV0IHM9dGUobyksaT10ZSh0KTtyZXR1cm5gcmdiKCR7cy5tYXAoKG4scik9Pk1hdGgucm91bmQoVChuLGlbcl0sZSkpKS5qb2luKCl9KWB9LEs9KG8sdCk9PmByZ2JhKCR7dGUobykuam9pbigpfSwke3R9KWAsVXQ9bmV3IEZsb2F0MzJBcnJheSgwKTtmdW5jdGlvbiBZcyhvKXtpZihVdC5sZW5ndGg8byoyKXtsZXQgdD1VdC5sZW5ndGgvMixlPW5ldyBGbG9hdDMyQXJyYXkoTWF0aC5jZWlsKG8qMS4zKSoyKTtlLnNldChVdCk7Zm9yKGxldCBzPXQ7czxlLmxlbmd0aC8yO3MrKyl7bGV0IGk9WnQqTWF0aC5zcXJ0KHMpO2VbcyoyXT1pKk1hdGguY29zKHMqbHMpLGVbcyoyKzFdPWkqTWF0aC5zaW4ocypscyl9VXQ9ZX1yZXR1cm4gVXR9dmFyIHZ0PW51bGwsJHQ9bnVsbDtmdW5jdGlvbiBYcyhvLHQpe3JldHVybiF2dHx8dnQud2lkdGghPT1vfHx2dC5oZWlnaHQhPT10Pyh2dD1uZXcgSW1hZ2VEYXRhKG8sdCksJHQ9bmV3IFVpbnQzMkFycmF5KHZ0LmRhdGEuYnVmZmVyKSk6JHQuZmlsbCgwKSx2dH1mdW5jdGlvbiBRcyhvLHQsZSxzLGksbixyKXtsZXQgYT0oaSsuNSkqKjIsbD1pPi41PyhpLS41KSoqMjowLGg9bnxyPDwyNCxjPU1hdGgubWluKHQtMSxNYXRoLmZsb29yKHMraSkpLGY9TWF0aC5tYXgoMCxNYXRoLmZsb29yKHMtaSkpO2ZvcihsZXQgZD1mO2Q8PWM7ZCsrKXtsZXQgdT1kKy41LXMscD1hLXUqdTtpZihwPD0wKWNvbnRpbnVlO2xldCBnPU1hdGguc3FydChwKSx3PU1hdGgubWF4KDAsTWF0aC5mbG9vcihlLWcpKSx5PU1hdGgubWluKG8tMSxNYXRoLmZsb29yKGUrZykpO2ZvcihsZXQgbT13LGs9ZCpvK3c7bTw9eTttKyssaysrKXtsZXQgTT1tKy41LWUseD1NKk0rdSp1O2lmKHg+PWEpY29udGludWU7aWYoeDxsKXskdFtrXT1oO2NvbnRpbnVlfWxldCBBPShpKy41LU1hdGguc3FydCh4KSkqciooaTwuNT9pKjI6MSl8MDtBPiR0W2tdPj4+MjQmJigkdFtrXT1ufEE8PDI0KX19fWZ1bmN0aW9uIEIobyx0LGU9ITEscz0hMCl7bGV0IGk9dC5sZW5ndGgsbj1yPT5lP3RbKHIraSklaV06dFtNYXRoLm1heCgwLE1hdGgubWluKGktMSxyKSldO3MmJm8ubW92ZVRvKHRbMF1bMF0sdFswXVsxXSk7Zm9yKGxldCByPTA7cjwoZT9pOmktMSk7cisrKXtsZXQgYT1uKHItMSksbD1uKHIpLGg9bihyKzEpLGM9bihyKzIpO28uYmV6aWVyQ3VydmVUbyhsWzBdKyhoWzBdLWFbMF0pLzYsbFsxXSsoaFsxXS1hWzFdKS82LGhbMF0tKGNbMF0tbFswXSkvNixoWzFdLShjWzFdLWxbMV0pLzYsaFswXSxoWzFdKX1lJiZvLmNsb3NlUGF0aCgpfXZhciBIPWNsYXNze3BvaW50cz1udWxsO2hvbWU9bnVsbDtnbGlkZT0wO29uRmFjZT1udWxsO3ZpZGVvPSExO2NoZXN0PTA7ZmFkZT17ZmVhdHVyZXM6MCxib2R5OjAsaGVhcnQ6MCxiaWc6MCxkaW06MH07c2VhdD1udWxsO2Zsb29yPVsuODQsMS4wMl07YmF5PW51bGw7cXVpZXQ9ITE7Y2FsbT0hMTtjb25zdHJ1Y3Rvcih0PXt9KXt0aGlzLmxvb2s9e2hhaXI6InNob3J0Iixza2luOjEsZ2xhc3NlczohMSxiZWFyZDohMSwuLi50fX11cGRhdGUodCxlKXtpZih0aGlzLnBvc3Rlcj0hMSx0LmZhY2Upe3RoaXMucG9pbnRzPXQuZmFjZTtsZXQgcj1VZSh0LmZhY2UpLGE9dGhpcy5ob21lPzEtTWF0aC5leHAoLWUvNGUzKToxO3RoaXMuaG9tZT8/PXt4OnIueCx5OnIueSxoOnIuaCxicm93OnIuYnJvd307Zm9yKGxldCBsIG9mWyJ4IiwieSIsImgiLCJicm93Il0pdGhpcy5ob21lW2xdPVQodGhpcy5ob21lW2xdLHJbbF0sYSl9dC5icmVhdGghPT1udWxsJiYodGhpcy5jaGVzdCs9KHQuYnJlYXRoLXRoaXMuY2hlc3QpKigxLU1hdGguZXhwKC1lLzE0MCkpKTtsZXQgcz10LmxldmVsPT09ImF3YXkifHx0LmxldmVsPT09InNpbGVudCJ8fHQubGV2ZWw9PT0id2FpdGluZyI7c3x8KHRoaXMua2VwdD10LmxldmVsKTtsZXQgaT1zP3RoaXMua2VwdDp0LmxldmVsLG49e2ZlYXR1cmVzOmk9PT0iZmFjZSI/MTowLGJvZHk6aT09PSJmYWNlInx8aT09PSJicmVhdGgiPzE6MCxoZWFydDp0LmhlYXJ0S25vd24/MTowLGJpZzppPT09InB1bHNlIj8xOjAsZGltOnM/MTp0LmhlbGQ/LjU6MH07Zm9yKGxldCByIGluIG4pe2xldCBhPW5bcl0tdGhpcy5mYWRlW3JdLGw9ZS83MDA7dGhpcy5mYWRlW3JdPU1hdGguYWJzKGEpPD1sP25bcl06dGhpcy5mYWRlW3JdK01hdGguc2lnbihhKSpsfXRoaXMuYmVhdD10LmJlYXQsdGhpcy5nbGlkZT1NYXRoLm1heCgwLE1hdGgubWluKDEsdGhpcy5nbGlkZSsodGhpcy52aWRlbz9lOi1lKS85MDApKX1taWRkbGUodCl7cmV0dXJuIFVlKHQpLnh9c2V0dGxlZCh0LGUpe3JldHVybiB0aGlzLnNlYXQ/Lih0LGUpPz97UzpNYXRoLm1pbihlKi40Myx0Ki42Niksb3g6dCouNSxveTplKi40MX19YW5jaG9yKHQsZSl7bGV0IHM9dGhpcy5zZXR0bGVkKHQsZSksaT10aGlzLm9uRmFjZSxuPVkodGhpcy5nbGlkZSk7cmV0dXJuIWl8fCFuP3M6e1M6VChzLlMsaS5TLG4pLG94OlQocy5veCxpLm94LG4pLG95OlQocy5veSxpLm95LG4pfX1wb3NlKHQ9ITApe3RoaXMucG9zdGVyPSEwLHRoaXMucG9pbnRzPWZzKCksdGhpcy5ob21lPW51bGwsdGhpcy5jaGVzdD0uMyx0aGlzLmJlYXQ9bnVsbCx0aGlzLmZhZGU9e2ZlYXR1cmVzOjAsYm9keToxLGhlYXJ0OjAsYmlnOjAsZGltOnQ/MDoxfX1zY2VuZSgpe2xldHtmZWF0dXJlczp0LGJpZzplLGRpbTpzfT10aGlzLmZhZGUsaT10aGlzLnBvc3Rlcj8xOlkodCk7cmV0dXJue3NreTpQKFAoUChaLmR1c2ssWi5kYXksaSksWi5uaWdodCxZKGUpKSxaLmdvbmUsWShzKSouOTIpfX1kcmF3KHQsZSxzKXtsZXR7ZmVhdHVyZXM6aSxiaWc6bixkaW06cixib2R5OmF9PXRoaXMuZmFkZSxsPVkoaSksaD1ZKG4pLGM9WShyKSxmPXRoaXMuYmVhdCxkPWY/P251bGwsdT1kPT09bnVsbD8wOmQ8OTA/ZC85MDpNYXRoLm1heCgwLDEtKGQtOTApLzMzMCkqKjIse1M6cH09dGhpcy5hbmNob3IoZSxzKSxnPWQhPT1udWxsJiZkPDcyMCYmIXRoaXMuY2FsbSYmYzwuNCYmaDwuNT9kOm51bGwsdz1bZSxzLHRoaXMucG9pbnRzPy5bMF0sdGhpcy5wb2ludHM/LlszN10sdGhpcy5wb2ludHM/LlsxNTBdLHRoaXMuY2hlc3QudG9GaXhlZCgzKSxsLGgsYyxhLHRoaXMuZmFkZS5oZWFydCx1LGcscCx0aGlzLmdsaWRlLEpTT04uc3RyaW5naWZ5KHRoaXMubG9vayldLmpvaW4oKTtpZih3PT09dGhpcy5kcmF3bilyZXR1cm47dGhpcy5kcmF3bj13LHQuY2xlYXJSZWN0KDAsMCxlLHMpLCF0aGlzLnBvaW50cyYmYT4wJiYodGhpcy5wb2ludHM9ZnMoKSk7bGV0IHk9TWF0aC5tYXgoMS43LHAvNjYpLG09dGhpcy5jYWxtPzMuNDpUKDMuNCwxLGwpLGs9KHRoaXMuY2FsbSYmbD4wP3k6eSptKSoodGhpcy5jYWxtPzE6OSoqaCksTT1ZKGEpKigxLWgpKioodGhpcy5jYWxtPzE6Myk7aWYodGhpcy5wb2ludHMpe2xldCB4PXRoaXMucGxhY2UoZSxzLHApLEE9dGhpcy50cnVuayh4KTt0aGlzLnNwb3Q9W0EueCtwKi4yNypBLndpZGUsQS5zeStwKi4yXSxNPjAmJnRoaXMuZG90cyh0LGUscyxwLHgse2ZpbmU6eSxwaXRjaDprLHNob3duOk0sZjpsLGQ6YyxyaXBwbGU6Z30pfXRoaXMuaGVhcnQodCxlLHMscCx7ZmluZTp5LGY6bCxrOmgsZDpjLHB1c2g6dX0pfWRvdHModCxlLHMsaSxuLHtmaW5lOnIscGl0Y2g6YSxzaG93bjpsLGY6aCxkOmMscmlwcGxlOmZ9KXtsZXQgZD0xLyhNYXRoLm1pbihhLHIqNCkqLjYpLHU9dGhpcy5zbWFsbD8/PWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImNhbnZhcyIpLHA9TWF0aC5jZWlsKGUqZCksZz1NYXRoLmNlaWwocypkKTsodS53aWR0aCE9PXB8fHUuaGVpZ2h0IT09ZykmJih1LndpZHRoPXAsdS5oZWlnaHQ9Zyk7bGV0IHc9dS5nZXRDb250ZXh0KCIyZCIse3dpbGxSZWFkRnJlcXVlbnRseTohMH0pO3cuc2V0VHJhbnNmb3JtKDEsMCwwLDEsMCwwKSx3LmNsZWFyUmVjdCgwLDAscCxnKSx3LnNldFRyYW5zZm9ybShkLDAsMCxkLDAsMCksdGhpcy5wYWludCh3LG4sZSxzLGgpO2xldCB5PXcuZ2V0SW1hZ2VEYXRhKDAsMCxwLGcpLmRhdGEsW20sa109dGhpcy5zcG90LFtNLHhdPXRoaXMuZmxvb3IubWFwKGd0PT5ndCpzKSxBPXQuZ2V0VHJhbnNmb3JtKCkuYSxTPU1hdGgubWF4KDAsbi5veC1pKjEuNDUpLEM9TWF0aC5taW4oZSxuLm94K2kqMS40NSksRT1NYXRoLm1heCgwLG4ub3ktaSoxLjQpLFI9TWF0aC5taW4ocyx4KSxMPU1hdGguY2VpbCgoQy1TKSpBKSxxPU1hdGguY2VpbCgoUi1FKSpBKTtpZihMPDF8fHE8MSlyZXR1cm47bGV0IF89TWF0aC5yb3VuZChTKkEpLFc9TWF0aC5yb3VuZChFKkEpLG50PVhzKEwscSksbXQ9TWF0aC5oeXBvdChNYXRoLm1heChtLVMsQy1tKSxNYXRoLm1heChrLUUsUi1rKSkvKGEqWnQpLE90PU1hdGgubWluKDllNCxtdCptdHwwKSxOdD1ZcyhPdCkse2JheTpSdH09dGhpcyxbSnQsdixEXT10ZShaLmZhaW50KSxJPWY9PT1udWxsPzA6Zi83MjAqaSoxLjUsSj1mPT09bnVsbD8wOigxLWYvNzIwKSouNSxHPWkqLjEzLFE9TWF0aC5taW4oMSxjKjEuMSksUmU9bCoyNTV8MDtmb3IobGV0IGd0PTE7Z3Q8T3Q7Z3QrKyl7bGV0IHd0PW0rTnRbZ3QqMl0qYSxhdD1rK050W2d0KjIrMV0qYTtpZih3dDxTLWF8fGF0PEUtYXx8d3Q+QythfHxhdD5SKWNvbnRpbnVlO2xldCBZdD0oTWF0aC5taW4oZy0xLE1hdGgubWF4KDAsYXQqZHwwKSkqcCtNYXRoLm1pbihwLTEsTWF0aC5tYXgoMCx3dCpkfDApKSkqNCxycz15W1l0KzNdLzI1NTtpZihyczwuMTIpY29udGludWU7bGV0IHl0PXlbWXRdLHF0PXlbWXQrMV0sYnQ9eVtZdCsyXSxYdD1NYXRoLm1heCh5dCxxdCxidCkvMjU1LHFlPU1hdGgubWF4KDAsTWF0aC5taW4oMSwoWHQtLjMpLy4xNikpLFBlPVQoMSwuOTIvTWF0aC5tYXgoLjMsWHQpLC40MipxZSksb3Q9YSpadCpUKC45NC1YdCouOCxYdCoqLjU1LHFlKSpNYXRoLm1pbigxLHJzKjEuNCk7aWYoeXQqPVBlLHF0Kj1QZSxidCo9UGUseXQ+YnQqMS4xMiYmKG90PU1hdGgubWF4KG90LGEqWnQqLjg0KSksYXQ+TSYmKG90Kj1NYXRoLm1heCgwLDEtKGF0LU0pLyh4LU0pKSksUnQmJihvdCo9TWF0aC5taW4oMSxNYXRoLmh5cG90KE1hdGgubWF4KDAsUnQueC13dCksTWF0aC5tYXgoMCxSdC55LWF0KSkvKGkqLjM0KSkpLEkpe2xldCBrdD1NYXRoLmFicyhNYXRoLmh5cG90KHd0LW0sYXQtayktSSk7a3Q8RyYmKG90Kj0xK0oqKDEta3QvRykpfWlmKFEpe2xldCBrdD1RKnFlO290Kj1UKDEsLjU4LFEpLHl0PVQoeXQsSnQsa3QpLHF0PVQocXQsdixrdCksYnQ9VChidCxELGt0KX1vdD4uMiYmUXMoTCxxLHd0KkEtXyxhdCpBLVcsb3QqQSxNYXRoLm1pbigyNTUsYnQpPDwxNnxNYXRoLm1pbigyNTUscXQpPDw4fE1hdGgubWluKDI1NSx5dCksUmUpfXQucHV0SW1hZ2VEYXRhKG50LF8sVyl9aGVhcnQodCxlLHMsaSx7ZmluZTpuLGY6cixrOmEsZDpsLHB1c2g6aH0pe2xldHtoZWFydDpjLGJpZzpmLGJvZHk6ZH09dGhpcy5mYWRlO2lmKHRoaXMucG9zdGVyfHwhZiYmIWQpcmV0dXJuO2xldCB1PXRoaXMuc3BvdD8/W2UvMixzKi40MV0scD10aGlzLnNldHRsZWQoZSxzKSxnPVQodVswXSxwLm94LGEpLHc9VCh1WzFdLHAuaHk/P3Aub3ksYSkseT1NYXRoLm1heCgzLjUsVChpKi4wODUsaSouMDUscikpLG09VCh5LE1hdGgubWluKGkqLjQzLGUqLjI5KSxhKSooMStoKlQoLjQ1LC4xMixhKSksaz1ZKGMpKigxLWwpO2lmKHQuZ2xvYmFsQWxwaGE9dGhpcy5xdWlldD9hOk1hdGgubWF4KFkoZCksYSksdGhpcy5xdWlldCYmbDwxKXJldHVybiB0LmJlZ2luUGF0aCgpLHQuYXJjKGcsdyxtLDAsZXQpLHQuZmlsbFN0eWxlPVAoWi5jbG90aCx0aGlzLnNjZW5lKCkuc2t5LGwpLHQuZmlsbCgpLHZvaWQodC5nbG9iYWxBbHBoYT0xKTtpZihhPDEmJnI+MCYmKHQuYmVnaW5QYXRoKCksdC5hcmMoZyx3LG0rbiouOSwwLGV0KSx0LmZpbGxTdHlsZT10aGlzLnNjZW5lKCkuc2t5LHQuZmlsbCgpKSxrPDEpe2xldCBNPU1hdGgubWF4KDEuMixtKi4wNyk7dC5iZWdpblBhdGgoKSx0LmFyYyhnLHcsbS1NLzIsMCxldCksdC5zdHJva2VTdHlsZT1aLmZhaW50LHQubGluZVdpZHRoPU0sYTwxJiYodC5maWxsU3R5bGU9dGhpcy5zY2VuZSgpLnNreSx0LmZpbGwoKSksdC5zdHJva2UoKX1rPjAmJih0LmJlZ2luUGF0aCgpLHQuYXJjKGcsdyxtLDAsZXQpLHQuZ2xvYmFsQWxwaGEqPWssdC5maWxsU3R5bGU9Wi5oZWFydCx0LmZpbGwoKSksdC5nbG9iYWxBbHBoYT0xfXBsYWNlKHQsZSxzKXtsZXQgaT10aGlzLmhvbWU/P1VlKHRoaXMucG9pbnRzKSxuPXMvaS5oLHI9WSh0aGlzLmNoZXN0KSx7b3g6YSxveTpsfT10aGlzLmFuY2hvcih0LGUpLGg9W107Zm9yKGxldCBMPTA7TDx6O0wrKyloLnB1c2goW2ErKHRoaXMucG9pbnRzW0wqMl0taS54KSpuLGwrKHRoaXMucG9pbnRzW0wqMisxXS1pLnkpKm5dKTtsZXQgYz1MPT5oLnNsaWNlKC4uLmpbTF0pLGY9Yygib3V0bGluZSIpLGQ9ZlswXSx1PWZbOV0scD1mWzRdLGc9ZlsxNF0sdz1bKGRbMF0rdVswXSkvMiwoZFsxXSt1WzFdKS8yXSx5PU1hdGguaHlwb3QoZFswXS11WzBdLGRbMV0tdVsxXSkvMixtPU1hdGguYXRhbjIoZFswXS11WzBdLHVbMV0tZFsxXSksaz1zKi40MDUsTT1jKCJub3NlIilbMl0seD0oKE1bMF0tZ1swXSkvTWF0aC5tYXgoMSxwWzBdLWdbMF0pLS41KSoyLEE9TWF0aC5jb3MobSksUz1NYXRoLnNpbihtKSxDPXMqLjUsRT1NYXRoLm1pbiguMyxNYXRoLm1heCgwLCh0aGlzLmhvbWU/LmJyb3c/Py41KSsuMi0uOCkpO3JldHVybntTOnMscDpoLHBhcnQ6YyxvOmYsbWlkOncsaGlnaDp5LGxlYW46bSx0dXJuOngsYXQ6KEwscSxfPTApPT57cT4uNSYmKHErPUUqTWF0aC5taW4oMSwocS0uNSkvLjI1KSk7bGV0IFc9TCprKigxLU1hdGguYWJzKHgpKi4xKS1fKngqayouNTUsbnQ9LXEqQztyZXR1cm5bd1swXStXKkEtbnQqUyx3WzFdK1cqUytudCpBXX0sY2hpbjp1LGJyZWF0aDpyLG94OmEsb3k6bCx3aWRlOmt9fXRydW5rKHQpe2xldHtTOmUsYnJlYXRoOnMsb3g6aSxveTpufT10LHI9VCgxLjQsMSxZKHRoaXMuZmFkZS5mZWF0dXJlcykpLGE9cyplKi4wODUqcixsPTErcyouMDYqcjtyZXR1cm57eDpUKGksdC5taWRbMF0sLjgpLG55Om4rZSouNjY1LWEqLjQ1LHN5Om4rZSouODgtYSxzaWRlOmUqLjg0Kmwsbnc6ZSouMix3aWRlOmx9fXBhaW50KHQsZSxzLGksbil7bGV0e1M6cixhdDphLG86bCxsZWFuOmgsY2hpbjpjfT1lLGY9RnRbdGhpcy5sb29rLnNraW5dPz9GdFsxXTt0aGlzLmx3PU1hdGgubWF4KDIsciouMDE5KSx0LmxpbmVDYXA9dC5saW5lSm9pbj0icm91bmQiLHRoaXMuc2tpbj1mLHRoaXMubGl0PVAoZiwiI2ZmZTBiZCIsLjQ1KSx0aGlzLmRlZXA9UChmLGh0LC43KSx0aGlzLmluaz1jcyx0aGlzLnNoZWVuPSIjN2Y4NmZmIjtsZXQgZD0odSxwLGcsdyx5LG09MSxrPWgpPT57dC5zYXZlKCksdC50cmFuc2xhdGUodSxwKSx0LnJvdGF0ZShrKSx0LnNjYWxlKDEsbSk7bGV0IE09dC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLDAsMCwwLDAsZyk7TS5hZGRDb2xvclN0b3AoMCxLKHcseSkpLE0uYWRkQ29sb3JTdG9wKC41LEsodyx5Ki41NSkpLE0uYWRkQ29sb3JTdG9wKDEsSyh3LDApKSx0LmZpbGxTdHlsZT1NLHQuZmlsbFJlY3QoLWcsLWcsMipnLDIqZyksdC5yZXN0b3JlKCl9O3RoaXMuYmFja0hhaXIodCxlKSx0aGlzLm5lY2sodCxlLG4sZCksdGhpcy50b3Jzbyh0LGUsaSxkKSx0aGlzLmhlYWQodCxlLG4sZCksdGhpcy5mcm9udEhhaXIodCxlLGQpLG4+MCYmKHQuZ2xvYmFsQWxwaGE9bix0aGlzLmJyb3dzKHQsZSksdC5nbG9iYWxBbHBoYT0xKSx0aGlzLmxvb2suZ2xhc3NlcyYmbj4wJiYodC5nbG9iYWxBbHBoYT1uLHRoaXMuZ2xhc3Nlcyh0LGUpLHQuZ2xvYmFsQWxwaGE9MSl9ZmlsbCh0LGUpe3QuZmlsbFN0eWxlPWUsdC5maWxsKCl9c2hhcGUodCxlLHMpe3QuYmVnaW5QYXRoKCksQih0LGUsITApLHRoaXMuZmlsbCh0LHMpfWxpbmUodCxlLHMsaSl7dC5iZWdpblBhdGgoKSxCKHQsZSksdC5saW5lV2lkdGg9cyx0LnN0cm9rZVN0eWxlPWksdC5zdHJva2UoKX1icnVzaCh0LGUscyxpPXRoaXMuaW5rLG49LjI1LHI9LjI1KXtsZXQgYT1lLmxlbmd0aCxsPVtdLGg9W107ZS5mb3JFYWNoKChbYyxmXSxkKT0+e2xldCB1PWVbTWF0aC5tYXgoMCxkLTEpXSxwPWVbTWF0aC5taW4oYS0xLGQrMSldLGc9TWF0aC5oeXBvdChwWzBdLXVbMF0scFsxXS11WzFdKXx8MSx3PWQvKGEtMSkseT10aGlzLmx3KnMqLjUqVCh3PC41P246ciwxLE1hdGguc2luKHcqTWF0aC5QSSkpLG09LShwWzFdLXVbMV0pL2cqeSxrPShwWzBdLXVbMF0pL2cqeTtsLnB1c2goW2MrbSxmK2tdKSxoLnVuc2hpZnQoW2MtbSxmLWtdKX0pLHRoaXMuc2hhcGUodCxbLi4ubCwuLi5oXSxpKX1uZWNrKHQsZSxzLGkpe2xldHtTOm4sb3k6cixjaGluOmF9PWUse3g6bH09dGhpcy50cnVuayhlKSxoPShlLm1pZFswXStsKS8yLGM9biouMTksZj1yK24qLjg2O3Quc2F2ZSgpLHQuYmVnaW5QYXRoKCksQih0LFtbaC1jLHIrbiouMl0sW2wtYyxyK24qLjUyXSxbbC1jKjEuNixmXSxbbCtjKjEuNixmXSxbbCtjLHIrbiouNTJdLFtoK2MscituKi4yXV0sITApLHRoaXMuZmlsbCh0LFAodGhpcy5za2luLHRoaXMuZGVlcCwuMjUpKSx0LmNsaXAoKSxpKGwtbiouMTMscituKi42OCxuKi4yLHRoaXMubGl0LC43LDEuMiksaShsK24qLjIscituKi42LG4qLjIyLGh0LC43LDEuNiksaShhWzBdK24qLjA2LGFbMV0sbiouMzQsaHQsVCguNiwxLHMpLC42MiksdC5yZXN0b3JlKCl9dG9yc28odCxlLHMsaSl7bGV0e1M6bixicmVhdGg6cn09ZSx7eDphLG55Omwsc3k6aCxzaWRlOmMsbnc6Zix3aWRlOmR9PXRoaXMudHJ1bmsoZSksdT1aLmNsb3RoLHA9W1thLWYqMS4zLGwrbiouMDA0XSxbYS1mKjEuNjIsbCtuKi4wMDZdLFthLW4qLjUqZCxoLW4qLjA3NV0sW2EtYyouOTIsaCtuKi4wNl0sW2EtYyoxLjA4LGgrbiouNDJdLFthLWMqMS4xNixoK25dLFthLWMqMS4yLHMrODBdXSxnPXAubWFwKChbbSxrXSk9PlsyKmEtbSxrXSkucmV2ZXJzZSgpLHc9W1thK2YqMS4zLGwrbiouMDA0XSxbYStmKi45OCxsK24qLjEyXSxbYSxsK24qLjE3OF0sW2EtZiouOTgsbCtuKi4xMl0sW2EtZioxLjMsbCtuKi4wMDRdXTt0LnNhdmUoKSx0LmJlZ2luUGF0aCgpLEIodCxwKSx0LmxpbmVUbyguLi5nWzBdKSxCKHQsZywhMSwhMSksQih0LHcsITEsITEpLHQuY2xvc2VQYXRoKCk7bGV0IHk9dC5jcmVhdGVMaW5lYXJHcmFkaWVudChhLWMsaCxhK2MsaCtuKi41KTt5LmFkZENvbG9yU3RvcCgwLHUpLHkuYWRkQ29sb3JTdG9wKC41LFAodSwiIzAwMDAwMCIsLjQyKSkseS5hZGRDb2xvclN0b3AoMSxQKHUsIiMwMDAwMDAiLC44KSksdGhpcy5maWxsKHQseSksdC5jbGlwKCksaShhLW4qLjUsaCtuKi4xLG4qLjUsIiNlNGU5ZmYiLC41K3IqLjMsLjYsMCksaShhLW4qLjE4LGgrbiouNDIsbiouMzYsIiNlNGU5ZmYiLC4xMityKi40NSwxLDApLGkoYStuKi4wMixoK24qLjUsbiouMTQsIiMwMDAwMDAiLC4zLDIuNCwwKSxpKGErbiouNjIsaC1uKi4wMixuKi4yNCwiI2U0ZTlmZiIsLjM1LC41LC4zKSx0LnJlc3RvcmUoKSx0aGlzLmxpbmUodCx3Lm1hcCgoW20sa10pPT5bVChhLG0sMS4xMyksaytuKi4wMjZdKSxuKi4wMiwiI2NkZDZmZiIpfWhlYWQodCxlLHMsaSl7bGV0e2F0Om4sbzpyLFM6YSxwYXJ0OmwsdHVybjpoLGNoaW46Y309ZSx7c2tpbjpmLGxpdDpkLGRlZXA6dX09dGhpcyxwPShtLGssTSx4LEEsUz0xKT0+aSguLi5uKG0sayksYSpNLHgsQSxTKTtmb3IobGV0IG0gb2ZbLTEsMV0pe2xldCBrPVM9PltUKFNbMF0sZS5taWRbMF0sLjMpLFQoU1sxXSxlLm1pZFsxXSwuMSldLFtNLHhdPW0+MD9bclszXSxyWzVdXTpbclsxNV0sclsxM11dLEE9bTwwO3RoaXMuc2hhcGUodCxbayhNKSwuLi5bWzEuMDcsLjI3LC42XSxbMS4xMiwuMSwuNjJdLFsxLjA1LC0uMSwuNThdLFsuOTUsLS4xNSwuNV1dLm1hcCgoW1MsQyxFXSk9Pm4obSpTLEMsRSkpLGsoeCldLEE/UChmLGQsLjI1KTpQKGYsdSwuNTUpKSx0aGlzLmxpbmUodCxbWzEsLjE4LC41NV0sWzEuMDYsLjE0LC41OF0sWzEuMDMsMCwuNTZdXS5tYXAoKFtTLEMsRV0pPT5uKG0qUyxDLEUpKSxhKi4wMTYsdSl9bGV0IGc9ci5zbGljZSgzLDE2KSx3PVtbLS44NiwuODQsLjI1XSxbLS41LDEuMTIsLjRdLFswLDEuMiwuNDVdLFsuNSwxLjEyLC40XSxbLjg2LC44NCwuMjVdXS5tYXAobT0+biguLi5tKSk7dC5zYXZlKCksdC5iZWdpblBhdGgoKSxCKHQsWy4uLmcsLi4ud10sITApO2xldCB5PXQuY3JlYXRlTGluZWFyR3JhZGllbnQoLi4ubigtMSwuNDUpLC4uLm4oMSwtLjE1KSk7aWYoeS5hZGRDb2xvclN0b3AoMCxQKGYsZCwuNzUpKSx5LmFkZENvbG9yU3RvcCguMzYsUChmLGQsLjMpKSx5LmFkZENvbG9yU3RvcCguNzIsUChmLHUsLjM1KSkseS5hZGRDb2xvclN0b3AoMSxQKGYsdSwuODIpKSx0aGlzLmZpbGwodCx5KSx0LmNsaXAoKSxwKC0uMjQsLjYyLC4zLFB0LC41LC42KSxwKC0uNSwtLjE0LC4xOSxQdCwuNCsuMipzLC43NSkscCguNSwtLjEyLC4xNixkLC41LC43NSksdGhpcy5sb29rLmJlYXJkJiZ0aGlzLmJlYXJkKHQsZSxzLGkpLHM+MCl7dC5nbG9iYWxBbHBoYT1zO2xldCBtPWwoIm5vc2UiKSxbaywsTSx4XT1tLEE9WyJleWVBIiwiZXllQiJdLm1hcChsKSxTPUU9PlsoRVswXVswXStFWzRdWzBdKS8yLChFWzBdWzFdK0VbNF1bMV0pLzJdLEM9bCgibGlwc091dCIpO0EuZm9yRWFjaCgoRSxSKT0+e2xldFtMLHFdPVMoRSk7aShMK2EqKFI/LS4wMzouMDMpLHEtYSouMDM1LGEqLjEzLHUsUj8uODouNjIsLjU1KSxpKEwscSthKi4wNzUsYSouMSxkLFI/LjI1Oi41LC40KX0pLHRoaXMuc2hhcGUodCxbayxtWzFdLE0sbVs1XSxbVChrWzBdLEFbMV1bNF1bMF0sLjgpLGtbMV0rYSouMDNdXSxLKHUsLjMpKSx0aGlzLmxpbmUodCxbayxtWzFdLE1dLm1hcCgoW0UsUl0pPT5bRS1hKi4wMTIsUl0pLGEqLjAzLEsoUHQsLjQyKSksaShNWzBdLWEqLjAxMixNWzFdLGEqLjA1NSxQdCwuODUpLGkoeFswXSx4WzFdK2EqLjAyMixhKi4xMSx1LC45NSwuMzYpO2ZvcihsZXQgRSBvZls0LDVdKWkoVChtW0VdWzBdLHhbMF0sLjQpLHhbMV0rYSouMDAyLGEqLjAzLGh0LDEsLjc1KTtpKENbOV1bMF0sQ1s5XVsxXSthKi4wMyxhKi4xLHUsLjgsLjQpLHRoaXMubG9vay5iZWFyZHx8aShjWzBdLWEqLjAzLGNbMV0tYSouMDcsYSouMSxkLC43LC43KTtmb3IobGV0W0UsUl1vZltbMCwtMV0sWzYsMV1dKWkoQ1tFXVswXStSKmEqLjAzLENbRV1bMV0tYSouMDIsYSouMDU1LHUsLjYsMS40KTt0aGlzLm1vdXRoKHQsQyxsKCJsaXBzSW4iKSxhKSxBLmZvckVhY2goKEUsUik9PnRoaXMuZXllKHQsRSxsKCJpcmlzIilbUl0sYSxSKSksdC5nbG9iYWxBbHBoYT0xfXQucmVzdG9yZSgpfWJlYXJkKHQsZSxzLGkpe2xldHtvOm4scGFydDpyLFM6YSxhdDpsLGNoaW46aCxtaWQ6Y309ZSxmPXIoImxpcHNPdXQiKSxkPXIoIm5vc2UiKVszXSx1PVtUKGRbMF0sZlszXVswXSwuNSksVChkWzFdLGZbM11bMV0sLjUpXSxwPShnLHcseSk9PmwoZyp3LHksLjEpO3Quc2F2ZSgpLHQuYmVnaW5QYXRoKCksQih0LFsuLi5uLnNsaWNlKDQsMTUpLm1hcCgoW2csd10pPT5bVChjWzBdLGcsMS4wNSksVChjWzFdLHcsMS4wNSldKSxwKC0xLC45NSwwKSxwKC0xLC44LC0uMzQpLFtmWzBdWzBdLWEqLjAzNSxmWzBdWzFdLWEqLjAzXSxbZlsxXVswXSxUKGZbMV1bMV0sdVsxXSwuOCldLHUsW2ZbNV1bMF0sVChmWzVdWzFdLHVbMV0sLjgpXSxbZls2XVswXSthKi4wMzUsZls2XVsxXS1hKi4wM10scCgxLC44LC0uMzQpLHAoMSwuOTUsMCldLCEwKSx0aGlzLmZpbGwodCxQKHRoaXMuc2tpbixjcyxUKC41LC44NixzKSkpLHQuY2xpcCgpLGkoLi4ubCgtLjcsLS42KSxhKi4xMyx0aGlzLnNoZWVuLC4zNCwxLjUsLjUpLGkoaFswXS1hKi4xLGhbMV0tYSouMDUsYSouMTMsdGhpcy5zaGVlbiwuMzQsLjUpLHQucmVzdG9yZSgpfWJyb3dzKHQse1M6ZSxwYXJ0OnN9KXtmb3IobGV0IGkgb2ZbImJyb3dBIiwiYnJvd0IiXSl0aGlzLmJydXNoKHQscyhpKS5tYXAoKFtuLHJdKT0+W24sci1lKi4wMTRdKSwyLjMsaHQsLjMsLjgpfWV5ZSh0LGUscyxpLG4pe2xldCByPShlWzBdWzBdK2VbNF1bMF0pLzIsYT0oZVswXVsxXStlWzRdWzFdKS8yLGw9KE1hdGguaHlwb3QoZVsxXVswXS1lWzddWzBdLGVbMV1bMV0tZVs3XVsxXSkrTWF0aC5oeXBvdChlWzJdWzBdLWVbNl1bMF0sZVsyXVsxXS1lWzZdWzFdKStNYXRoLmh5cG90KGVbM11bMF0tZVs1XVswXSxlWzNdWzFdLWVbNV1bMV0pKS8zLyhNYXRoLmh5cG90KGVbNF1bMF0tZVswXVswXSxlWzRdWzFdLWVbMF1bMV0pfHwxKSxoPTEuNTUrLjk1Kk1hdGgubWF4KDAsTWF0aC5taW4oMSwobC0uMDgpLy4wNSkpKk1hdGgubWF4KDAsTWF0aC5taW4oMSwoLjMtbCkvLjE0KSk7ZT1lLm1hcCgoW3gsQV0pPT5bcisoeC1yKSoxLjMyLGErKEEtYSkqaF0pO2xldFtjLGYsZCx1LHAsZyx3LHldPWUsbT1NYXRoLmh5cG90KHBbMF0tY1swXSxwWzFdLWNbMV0pLGs9KE1hdGguaHlwb3QoZlswXS15WzBdLGZbMV0teVsxXSkrTWF0aC5oeXBvdChkWzBdLXdbMF0sZFsxXS13WzFdKStNYXRoLmh5cG90KHVbMF0tZ1swXSx1WzFdLWdbMV0pKS8zO2lmKE1hdGgubWF4KDAsTWF0aC5taW4oMSwoay9tLS4wOSkvLjIpKT4uMDYpe3Quc2F2ZSgpLHQuYmVnaW5QYXRoKCksQih0LFtjLGYsZCx1LHAsZyx3LHldLCEwKSx0aGlzLmZpbGwodCxuPyIjZGNkNmVhIjoiI2ZmZmZmZiIpLHQuY2xpcCgpO2xldCB4PWkqLjAzNyxBPXIrKHNbMF0tcikqMS4xNSxTPWErKHNbMV0tYSkqMS4xLWkqLjAwNDt0LmJlZ2luUGF0aCgpLHQuYXJjKEEsUyx4LDAsZXQpLHRoaXMuZmlsbCh0LCIjMDcwMzBhIiksdC5yZXN0b3JlKCksdGhpcy5saW5lKHQsW2MsZixkLHUscF0saSouMDE5LCIjMDcwMzBhIil9ZWxzZSB0aGlzLmxpbmUodCxbYyx5LHcsZyxwXSxpKi4wMjIsIiMwNzAzMGEiKTt0aGlzLmxpbmUodCxbYyxmLGQsdSxwXS5tYXAoKFt4LEFdKT0+W3gsQS1pKi4wMzRdKSxpKi4wMTYsSyh0aGlzLmxpdCxuPy40Oi43NSkpfW1vdXRoKHQsZSxzLGkpe2xldFssbixyLGEsbCxoLCxjLGYsZCx1LHBdPXMsZz1lWzBdLHc9ZVs2XSx5PU1hdGguaHlwb3QoYVswXS1kWzBdLGFbMV0tZFsxXSkvaSxtPVAodGhpcy5za2luLCIjZDIzZjUyIiwuNDIpO2lmKHRoaXMuc2hhcGUodCxlLFAobSxodCwuMTIpKSx0aGlzLmxpbmUodCxbZVs4XSxlWzldLGVbMTBdXS5tYXAoKFtNLHhdKT0+W00taSouMDA4LHgtaSouMDE4XSksaSouMDI0LFAobSwiI2ZmZTNkNiIsLjU1KSkseTw9LjAzNilyZXR1cm4gdGhpcy5saW5lKHQsW2cscixhLGwsd10saSouMDE1LCIjMDcwMzBhIik7bGV0IGs9W2csbixyLGEsbCxoLHddO3Quc2F2ZSgpLHQuYmVnaW5QYXRoKCksQih0LFsuLi5rLGMsZixkLHUscF0sITApLHRoaXMuZmlsbCh0LCIjMDcwMzBhIiksdC5jbGlwKCkseT4uMDkmJih0LmJlZ2luUGF0aCgpLHQuZWxsaXBzZShkWzBdLGRbMV0raSouMDEsaSouMDc1LGkqLjA0LDAsMCxldCksdGhpcy5maWxsKHQsIiNhODQzNGYiKSksdC5iZWdpblBhdGgoKSxCKHQsayksQih0LFtoLGwsYSxyLG5dLm1hcCgoW00seF0pPT5bTSx4K2kqTWF0aC5taW4oLjA1LHkqLjYpXSksITEsITEpLHQuY2xvc2VQYXRoKCksdGhpcy5maWxsKHQsSygiI2ZmZmZmZiIsTWF0aC5taW4oMSwoeS0uMDMpLy4wMjUpKSksdC5yZXN0b3JlKCl9Z2xhc3Nlcyh0LGUpe2xldHtwYXJ0OnMsUzppLGF0Om59PWUscj1pKi4xNDUsYT1bImV5ZUEiLCJleWVCIl0ubWFwKHU9PntsZXQgcD1zKHUpO3JldHVyblsocFswXVswXStwWzRdWzBdKS8yLChwWzBdWzFdK3BbNF1bMV0pLzIraSouMDEyXX0pLFtsLGhdPWEsYz1NYXRoLmh5cG90KGhbMF0tbFswXSxoWzFdLWxbMV0pfHwxLGY9KGhbMF0tbFswXSkvYyxkPShoWzFdLWxbMV0pL2M7Zm9yKGxldFt1LHBdb2ZbW2kqLjA1LGh0XSxbaSouMDIsIiNlZWYxZmYiXV0pe3QuYmVnaW5QYXRoKCk7Zm9yKGxldFtnLHddb2YgYSl0Lm1vdmVUbyhnK3IsdyksdC5hcmMoZyx3LHIsMCxldCk7Qih0LFtbbFswXStmKnIsbFsxXStkKnJdLFsobFswXStoWzBdKS8yLChsWzFdK2hbMV0pLzItaSouMDJdLFtoWzBdLWYqcixoWzFdLWQqcl1dKSxCKHQsW1tsWzBdLWYqcixsWzFdLWQqcl0sbigtMSwuMiwuNDUpXSksQih0LFtbaFswXStmKnIsaFsxXStkKnJdLG4oMSwuMiwuNDUpXSksdC5saW5lV2lkdGg9dSx0LnN0cm9rZVN0eWxlPXAsdC5zdHJva2UoKX19YmFja0hhaXIodCxlKXtsZXR7YXQ6cyxTOml9PWUsbj10aGlzLmxvb2suaGFpcixyPWE9PmEubWFwKGw9PnMoLi4ubCkpO2lmKG49PT0ibG9uZyIpe3RoaXMuc2hhcGUodCxyKFtbLS42LDEuMTQsLjRdLFstMS4xMiwuNzUsLjddLFstMS4yNCwwLC45XSxbLTEuMjgsLS43LDFdLFstMS4zNCwtMS4zNSwxXSxbLS45NSwtMS42MiwxXSxbMCwtMS40LDFdLFsuOTUsLTEuNjIsMV0sWzEuMzQsLTEuMzUsMV0sWzEuMjgsLS43LDFdLFsxLjI0LDAsLjldLFsxLjEyLC43NSwuN10sWy42LDEuMTQsLjRdXSksdGhpcy5pbmspO2ZvcihsZXRbYSxsXW9mW1stMS4xNiwuOV0sWy0xLjAyLC42XSxbMS4xNCwuNDVdXSl0aGlzLmxpbmUodCxyKFtbYSouOTIsLjUsLjhdLFthLC0uMiwuOV0sW2EqMS4wMywtLjgsMV0sW2EsLTEuNCwxXV0pLGkqLjAyNCxLKHRoaXMuc2hlZW4sbCkpfWlmKG49PT0iYnVuIiYmKHRoaXMuc2hhcGUodCxyKFtbLS40MiwxLjMyLC44XSxbLS41LDEuNjYsLjldLFstLjIsMS45NCwuOTVdLFsuMiwxLjk0LC45NV0sWy41LDEuNjYsLjldLFsuNDIsMS4zMiwuOF0sWzAsMS4yLC43XV0pLHRoaXMuaW5rKSx0aGlzLmxpbmUodCxyKFtbLS40LDEuNSwuODVdLFstLjM2LDEuNzQsLjldLFstLjEyLDEuODYsLjk1XSxbLjE0LDEuODQsLjk1XV0pLGkqLjAzLHRoaXMuc2hlZW4pLHRoaXMubGluZSh0LHIoW1stLjM0LDEuMzYsLjhdLFswLDEuMywuNzVdLFsuMzQsMS4zNiwuOF1dKSxpKi4wNSxaLmhlYXJ0KSksbj09PSJsb2NzIilmb3IobGV0IGEgb2ZbMSwtMV0pZm9yKGxldFtsLGgsYyxmXW9mW1suNDUsMS4xNSwtLjk1LDEuNjJdLFsuNiwxLjEsLTEuMywxLjQ0XSxbLjc2LDEsLTEuMTIsMS4yNl0sWy45LC44LC0xLjM4LDEuMDldXSl7bGV0IGQ9cihbW2EqbCxoLC42XSxbYSooZi0uMTIpLC41NSwuOF0sW2EqKGYtLjAyKSwtLjMsLjldLFthKihmLS4wNCksYywuOV1dKTt0aGlzLmxpbmUodCxkLGkqLjEsaHQpLHRoaXMubGluZSh0LGQsaSouMDc2LHRoaXMuaW5rKSx0aGlzLmxpbmUodCxkLm1hcCgoW3UscF0pPT5bdS1pKi4wMTYscF0pLGkqLjAxOCxLKHRoaXMuc2hlZW4sYTwwPy45NTouNSkpfWlmKG49PT0iY3VybHMiKXtsZXQgYT1BcnJheS5mcm9tKHtsZW5ndGg6MTR9LChsLGgpPT57bGV0IGM9VCgtLjQyLE1hdGguUEkrLjQyLGgvMTMpO3JldHVybltNYXRoLmNvcyhjKSoxLjEyLC40NCtNYXRoLnNpbihjKSouOTRdfSk7dGhpcy5zaGFwZSh0LGEubWFwKChbbCxoXSk9PnMobCxoLC41KSksdGhpcy5pbmspO2ZvcihsZXRbbCxbaCxjXV1vZiBhLmVudHJpZXMoKSl0aGlzLmN1cmwodCxzKGgsYywuNTUpLGkqKC4xMjUrbCUzKi4wMTMpLGg8LjM/Ljg6LjM1KX19Y3VybCh0LFtlLHNdLGksbil7dC5iZWdpblBhdGgoKSx0LmFyYyhlLHMsaSwwLGV0KSx0aGlzLmZpbGwodCx0aGlzLmluayksdC5iZWdpblBhdGgoKSx0LmFyYyhlLHMsaSouNzIsTWF0aC5QSSouOTUsTWF0aC5QSSoxLjY1KSx0LmxpbmVXaWR0aD1pKi4yNix0LnN0cm9rZVN0eWxlPUsodGhpcy5zaGVlbixuKi44KSx0LnN0cm9rZSgpfWZyb250SGFpcih0LGUscyl7bGV0e2F0OmksbzpuLFM6cixtaWQ6YX09ZSxsPXRoaXMubG9vay5oYWlyLGg9bT0+bS5tYXAoaz0+aSguLi5rKSksYz1uWzE1XSxmPW5bM10se3NoZWVuOmR9PXRoaXMsdT0obSxrPS45NSk9PnRoaXMubGluZSh0LGgobSksciouMDIsSyhkLGspKSxwPShtLGssTSk9Pnt0LnNhdmUoKSx0LmJlZ2luUGF0aCgpLEIodCxtLCEwKSx0aGlzLmZpbGwodCxrKSx0LmNsaXAoKSxNKCksdC5yZXN0b3JlKCl9O2lmKGw9PT0ibm9uZSIpcmV0dXJuIHMoLi4uaSgtLjMsLjksLjIpLHIqLjIsUHQsLjQ1LC42KTtpZihsPT09InNob3J0Iil7bGV0IG09az0+W1Qoa1swXSxhWzBdLC4yKSxrWzFdK3IqLjAyXTtyZXR1cm4gcChbbShuWzE1XSksLi4uaChbWy0xLC4zLC4yMl0sWy0xLjAyLC42OCwuMzVdLFstLjg0LDEuMDcsLjQyXSxbLS4zNiwxLjI4LC40NV0sWy4zNiwxLjI4LC40NV0sWy44NCwxLjA3LC40Ml0sWzEuMDIsLjY4LC4zNV0sWzEsLjMsLjIyXV0pLG0oblszXSksLi4uaChbWy44NiwuNSwuMDhdLFsuNzksLjczLC4wNF0sWy40LC44MSwwXSxbMCwuODMsMF0sWy0uNCwuODEsMF0sWy0uNzksLjczLC4wNF0sWy0uODYsLjUsLjA4XV0pXSx0aGlzLmluaywoKT0+e3MoLi4uaSgtLjQyLDEuMSwuNCksciouMixkLC40MiwuNSl9KSx1KFtbLS45OSwuNDUsLjI0XSxbLTEsLjcsLjM1XSxbLS44MywxLjA1LC40Ml0sWy0uMzYsMS4yNiwuNDVdLFsuMSwxLjI3LC40NV1dKX1pZihsPT09ImN1cmxzIil7bGV0IG09W1stLjk4LC40NV0sWy0uNzYsLjc0XSxbLS40LC44NF0sWzAsLjg4XSxbLjQsLjg0XSxbLjc2LC43NF0sWy45OCwuNDVdXTt0aGlzLnNoYXBlKHQsW2MsLi4uaChbWy0xLjA2LC44LC40XSxbLS43LDEuMiwuNDVdLFswLDEuMzYsLjVdLFsuNywxLjIsLjQ1XSxbMS4wNiwuOCwuNF1dKSxmLC4uLmgobS5zbGljZSgxLC0xKS5yZXZlcnNlKCkubWFwKGs9PlsuLi5rLC4wMl0pKV0sdGhpcy5pbmspO2ZvcihsZXRbayxNLHhdb2ZbWy0uNSwxLjI0LC40XSxbLjA1LDEuMzIsLjRdLFsuNiwxLjE4LC40XSxbLS45MiwuOTUsLjRdLFstLjI1LDEuMDgsLjNdLFsuMzIsMS4wNiwuM10sWy45LC45LC40XSwuLi5tLm1hcCgoW0EsU10pPT5bQSxTKy4wNywuMDNdKV0pdGhpcy5jdXJsKHQsaShrLE0seCksciouMDg4LGs8LjI/Ljg1Oi40KTtyZXR1cm59aWYobD09PSJ3cmFwIil7bGV0IG09IiNmZjVmN2UiLGs9IiM3YTE0MzYiO3AoW2koLS45OCwuNDIsLjEpLC4uLmgoW1stMS4xNCwuODUsLjRdLFstMS4wMiwxLjM4LC41NV0sWy0uMzYsMS43LC42XSxbLjUsMS42NCwuNl0sWzEuMDgsMS4yNiwuNTVdLFsxLjE0LC44LC40XV0pLGkoLjk4LC40MiwuMSksLi4uaChbWy43MiwuNzIsLjAyXSxbMCwuODIsMF0sWy0uNzIsLjcyLC4wMl1dKV0sbSwoKT0+e3MoLi4uaSgtLjUsMS4yLC40KSxyKi4zNiwiI2ZmZjFmMCIsLjYsLjcpLHMoLi4uaSguOTUsMSwuNCksciouNCwiIzNkMDcxOCIsLjgsMS4yKX0pO2ZvcihsZXQgTSBvZltbWy0xLC42MiwuMV0sWy0uMywxLC4xXSxbLjUsMS4zNCwuNF0sWy44NiwxLjQ4LC41XV0sW1stMS4wNiwuOTUsLjNdLFstLjUsMS4yLC4zXSxbLjEsMS41NCwuNV1dLFtbMSwuNjIsLjFdLFsuNSwxLC4xXSxbLjMsMS4xNCwuMV1dXSl0aGlzLmxpbmUodCxoKE0pLHIqLjAyLGspO3RoaXMuc2hhcGUodCxoKFtbLjA1LDEuMSwwXSxbLS4yLDEuMzQsMF0sWy4wOCwxLjQ4LDBdLFsuMzgsMS4zMiwwXSxbLjI4LDEuMDgsMF1dKSwiI2ZmYjNhZSIpLHRoaXMubGluZSh0LGgoW1suMDIsMS4xOCwwXSxbLjEsMS4zLDBdLFsuMjgsMS40LDBdXSksciouMDE4LGspO3JldHVybn1sZXQgZz1oKFtbLTEuMDMsLjcyLC40XSxbLS43MiwxLjE0LC41XSxbMCwxLjMyLC41NV0sWy43MiwxLjE0LC41XSxbMS4wMywuNzIsLjRdXSksdz1oKGw9PT0ibG9uZyI/W1suOSwuNSwuMV0sWy42MiwuODIsLjAyXSxbLjE0LDEsMF0sWy0uNDIsLjg0LDBdLFstLjg2LC41LC4wNV1dOltbLjgyLC42OCwuMDVdLFsuNCwuODYsMF0sWzAsLjksMF0sWy0uNCwuODYsMF0sWy0uODIsLjY4LC4wNV1dKTtwKFtjLC4uLmcsZiwuLi53XSx0aGlzLmluaywoKT0+e3MoLi4uaSgtLjQ1LDEuMSwuNCksciouMixkLC40MiwuNSl9KTtsZXQgeT1sPT09ImxvY3MiP1stLjY2LC0uMzQsMCwuMzQsLjY2XTpsPT09ImJ1biI/Wy0uNiwtLjMsMCwuMywuNl06W107Zm9yKGxldCBtIG9mIHkpdGhpcy5saW5lKHQsaChbW20sLjk0LW0qbSouMywwXSxbbSouOCwxLjA4LW0qbSouMiwuM10sW20qLjU1LDEuMjQsLjVdXSksciouMDE2LEsoZCxtPC4zPy43Oi40KSk7bD09PSJsb25nIiYmdGhpcy5saW5lKHQsaChbWy4xNCwxLjAyLDBdLFsuMiwxLjE2LC4zXSxbLjE0LDEuMywuNV1dKSxyKi4wMTYsSyhkLC43KSksdShbWy0xLjAyLC43LC40XSxbLS43MSwxLjEyLC41XSxbLS4yLDEuMjksLjU0XV0pfX0sWT1vPT5vKm8qKDMtMipvKTtmdW5jdGlvbiBVZShvKXtsZXQgdD1oPT5bb1toKjJdLG9baCoyKzFdXSxlPXQoMCkscz10KDkpLGk9dCgxNCksbj10KDQpLHI9aD0+e2xldCBjPXQoaCksZj1lWzBdLXNbMF0sZD1lWzFdLXNbMV07cmV0dXJuIDIqKChjWzBdLXNbMF0pKmYrKGNbMV0tc1sxXSkqZCkvKGYqZitkKmR8fDEpLTF9LFthXT1qLmJyb3dBLFtsXT1qLmJyb3dCO3JldHVybnticm93Ok1hdGgubWF4KHIoYSsyKSxyKGwrMikpLHg6KGlbMF0rblswXSkvMix5OihlWzFdK3NbMV0pLzIsaDpNYXRoLmh5cG90KGVbMF0tc1swXSxlWzFdLXNbMV0pfX1mdW5jdGlvbiBmcygpe2xldCBvPW5ldyBGbG9hdDMyQXJyYXkoeioyKTtmb3IobGV0IGU9MDtlPDE4O2UrKyl7bGV0IHM9ZS8xOCpldDtvW2UqMl09LjY2NytNYXRoLnNpbihzKSouMTQ1LG9bZSoyKzFdPS40Mi1NYXRoLmNvcyhzKSouMTh9Zm9yKGxldCBlIG9mW2ouYnJvd0Esai5icm93Ql0pZm9yKGxldCBzPWVbMF07czxlWzFdO3MrKylvW3MqMl09LjY2NyxvW3MqMisxXT0uMzI7bGV0W3RdPWoubm9zZTtyZXR1cm4gb1sodCsyKSoyXT0uNjY3LG9bKHQrMikqMisxXT0uNDQsb312YXIgTz17c3RhdHVzOjAscHVsc2U6MSxicmVhdGg6MixmYWNlOjMsdm9pY2U6NCxlbXB0eToxNX0sVj02MCxBdD0xMjUsZWU9MTIwMCwkZT04LGN0PWNsYXNze2J5dGVzPVtdO2hvbGQ9MDt1c2VkPTA7Yml0KHQpe3RoaXMuaG9sZD10aGlzLmhvbGQ8PDF8dCwrK3RoaXMudXNlZD09PTgmJih0aGlzLmJ5dGVzLnB1c2godGhpcy5ob2xkKSx0aGlzLmhvbGQ9dGhpcy51c2VkPTApfWJpdHModCxlKXtmb3IoO2UtLTspdGhpcy5iaXQodD4+ZSYxKX1mbHVzaCgpe2Zvcig7dGhpcy51c2VkOyl0aGlzLmJpdCgwKX1ieXRlKHQpe3RoaXMuZmx1c2goKSx0aGlzLmJ5dGVzLnB1c2godCYyNTUpfXZhcmludCh0KXtmb3IodGhpcy5mbHVzaCgpO3Q+MTI3Oyl0aGlzLmJ5dGVzLnB1c2godCUxMjh8MTI4KSx0PU1hdGguZmxvb3IodC8xMjgpO3RoaXMuYnl0ZXMucHVzaCh0KX1yaWNlKHQsZSl7bGV0IHM9dXModCksaT1zPj5lO2lmKGk+PU10KXt0aGlzLmJpdHMoNDA5NSxNdCksdGhpcy5iaXRzKHMsMTMpO3JldHVybn1mb3IobGV0IG49MDtuPGk7bisrKXRoaXMuYml0KDEpO3RoaXMuYml0KDApLHRoaXMuYml0cyhzJigxPDxlKS0xLGUpfWRvbmUoKXtyZXR1cm4gdGhpcy5mbHVzaCgpLFVpbnQ4QXJyYXkuZnJvbSh0aGlzLmJ5dGVzKX19LEZlPWNsYXNze2F0PTA7dXNlZD0wO2NvbnN0cnVjdG9yKHQpe3RoaXMuYnl0ZXM9dH1iaXQoKXtpZih0aGlzLmF0Pj10aGlzLmJ5dGVzLmxlbmd0aCl0aHJvdyBuZXcgRXJyb3IoInBhY2tldCB0b28gc2hvcnQiKTtsZXQgdD10aGlzLmJ5dGVzW3RoaXMuYXRdPj43LXRoaXMudXNlZCYxO3JldHVybisrdGhpcy51c2VkPT09OCYmKHRoaXMudXNlZD0wLHRoaXMuYXQrKyksdH1iaXRzKHQpe2xldCBlPTA7Zm9yKDt0LS07KWU9ZTw8MXx0aGlzLmJpdCgpO3JldHVybiBlfWZsdXNoKCl7dGhpcy51c2VkJiYodGhpcy51c2VkPTAsdGhpcy5hdCsrKX1ieXRlKCl7aWYodGhpcy5mbHVzaCgpLHRoaXMuYXQ+PXRoaXMuYnl0ZXMubGVuZ3RoKXRocm93IG5ldyBFcnJvcigicGFja2V0IHRvbyBzaG9ydCIpO3JldHVybiB0aGlzLmJ5dGVzW3RoaXMuYXQrK119dmFyaW50KCl7bGV0IHQ9MCxlPTEscztkbyBzPXRoaXMuYnl0ZSgpLHQrPShzJjEyNykqZSxlKj0xMjg7d2hpbGUocz4xMjcpO3JldHVybiB0fXJpY2UodCl7bGV0IGU9MDtmb3IoO2U8TXQmJnRoaXMuYml0KCk7KWUrKztyZXR1cm4gWnMoZT09PU10P3RoaXMuYml0cygxMyk6ZTw8dHx0aGlzLmJpdHModCkpfX0sTXQ9MTIsdXM9bz0+bzwwPy1vKjItMTpvKjIsWnM9bz0+byYxPy0obysxKS8yOm8vMix0aT0obyx0KT0+e2xldCBlPXVzKG8pPj50O3JldHVybiBlPj1NdD9NdCsxMzplKzErdH07ZnVuY3Rpb24gemUoe3Q6byxwcmVzZW50OnQsaGVhcnRIaWRkZW46ZX0pe2xldCBzPW5ldyBjdDtyZXR1cm4gcy5ieXRlKE8uc3RhdHVzKSxzLnZhcmludChNYXRoLnJvdW5kKG8pKSxzLmJ5dGUoKHQ/MTowKXwoZT8yOjApKSxzLmRvbmUoKX1mdW5jdGlvbiBwcyh7dDpvLGJlYXRzOnQsaGVhcnRIaWRkZW46ZSxzbG93OnN9KXtsZXQgaT1uZXcgY3Q7aS5ieXRlKE8ucHVsc2UpLGkudmFyaW50KE1hdGgucm91bmQobykpLGkuYnl0ZSgoZT8xMjg6MCl8KHM/NjQ6MCl8TWF0aC5taW4odC5sZW5ndGgsNjMpKTtsZXQgbj1NYXRoLnJvdW5kKG8pO2ZvcihsZXQgciBvZiB0LnNsaWNlKC02MykucmV2ZXJzZSgpKXtsZXQgYT1NYXRoLm1heCgwLE1hdGgucm91bmQoKG4tcikvJGUpKTtpLnZhcmludChhKSxuLT1hKiRlfXJldHVybiBpLmRvbmUoKX1mdW5jdGlvbiBtcyh7dDpvLHZhbHVlczp0LHN0ZWFkeTplfSl7bGV0IHM9bmV3IGN0O3MuYnl0ZShPLmJyZWF0aCkscy52YXJpbnQoTWF0aC5yb3VuZChvKSkscy5ieXRlKChlPzEyODowKXx0Lmxlbmd0aCk7Zm9yKGxldCBpIG9mIHQpcy5ieXRlKE1hdGgucm91bmQoTWF0aC5tYXgoMCxNYXRoLm1pbigxLGkpKSoyNTUpKTtyZXR1cm4gcy5kb25lKCl9ZnVuY3Rpb24gZ3Moe3Q6byxwaWVjZXM6dH0pe2xldCBlPW5ldyBjdDtlLmJ5dGUoTy52b2ljZSksZS52YXJpbnQoTWF0aC5yb3VuZChvKSksZS5ieXRlKHQubGVuZ3RoKTtmb3IobGV0IHMgb2YgdCl7ZS52YXJpbnQocy5sZW5ndGgpO2ZvcihsZXQgaSBvZiBzKWUuYnl0ZShpKX1yZXR1cm4gZS5kb25lKCl9dmFyIGplPTUxMix3cz0oKT0+KHtjeDowLGN5OjAscmVsOm5ldyBJbnQzMkFycmF5KHoqMil9KTtmdW5jdGlvbiB5cyhvLHQpe2xldCBlPW5ldyBJbnQzMkFycmF5KHoqMik7Zm9yKGxldCBzPTA7czx6O3MrKyl7bGV0IGk9b1tzKjJdLG49b1tzKjIrMV07ZVtzKjJdPWkrTWF0aC5yb3VuZCgodFswXSppK3RbMV0qbikvamUpLGVbcyoyKzFdPW4rTWF0aC5yb3VuZCgodFsyXSppK3RbM10qbikvamUpfXJldHVybiBlfWZ1bmN0aW9uIGVpKG8sdCl7bGV0IGU9MCxzPTAsaT0wLG49MCxyPTAsYT0wLGw9MDtmb3IobGV0IGM9MDtjPHo7YysrKXtsZXQgZj1vW2MqMl0sZD1vW2MqMisxXSx1PXRbYyoyXS1mLHA9dFtjKjIrMV0tZDtlKz1mKmYscys9ZipkLGkrPWQqZCxuKz11KmYscis9dSpkLGErPXAqZixsKz1wKmR9bGV0IGg9ZSppLXMqcztyZXR1cm4gaD9bKG4qaS1yKnMpL2gsKHIqZS1uKnMpL2gsKGEqaS1sKnMpL2gsKGwqZS1hKnMpL2hdLm1hcChjPT5NYXRoLm1heCgtNTAwLE1hdGgubWluKDUwMCxNYXRoLnJvdW5kKGMqamUpKSkpOlswLDAsMCwwXX12YXIgc2U9Y2xhc3N7bGFzdD1udWxsO2ZvcmdldCgpe3RoaXMubGFzdD1udWxsfWVuY29kZSh7dCxzdGVwOmUsZnJhbWVzOnMsdGFsa2luZzppfSl7bGV0IG49bmV3IGN0O24uYnl0ZShPLmZhY2UpLG4udmFyaW50KE1hdGgucm91bmQodCkpLG4uYnl0ZShNYXRoLnJvdW5kKGUvMikpLG4uYnl0ZShzLmxlbmd0aHwoaT82NDowKXwodGhpcy5sYXN0PzA6MTI4KSk7Zm9yKGxldCByIG9mIHMpe2xldCBhPXRoaXMubGFzdD8/d3MoKSxsPTAsaD0wO2ZvcihsZXQgdz0wO3c8ejt3KyspbCs9clt3KjJdLGgrPXJbdyoyKzFdO2w9TWF0aC5yb3VuZChsL3oqZWUpLGg9TWF0aC5yb3VuZChoL3oqZWUpO2xldCBjPW5ldyBJbnQzMkFycmF5KHoqMik7Zm9yKGxldCB3PTA7dzx6KjI7dysrKWNbd109TWF0aC5yb3VuZChyW3ddKmVlKS0odyUyP2g6bCk7bGV0IGY9ZWkoYS5yZWwsYyksZD15cyhhLnJlbCxmKSx1PUFycmF5LmZyb20oYywodyx5KT0+TWF0aC5tYXgoLTRlMyxNYXRoLm1pbig0ZTMsdy1kW3ldKSkpLHA9WzAsMSwyLDMsNCw1LDYsN10ubWFwKHc9PnUucmVkdWNlKCh5LG0pPT55K3RpKG0sdyksMCkpLGc9cC5pbmRleE9mKE1hdGgubWluKC4uLnApKTtuLmJpdHMoZywzKSxuLnJpY2UobC1hLmN4LDMpLG4ucmljZShoLWEuY3ksMyksZi5mb3JFYWNoKHc9Pm4ucmljZSh3LDIpKSx1LmZvckVhY2godz0+bi5yaWNlKHcsZykpLHRoaXMubGFzdD17Y3g6bCxjeTpoLHJlbDpkLm1hcCgodyx5KT0+dyt1W3ldKX19cmV0dXJuIG4uZG9uZSgpfX0seHQ9Y2xhc3N7ZmFjZT1udWxsO2RlY29kZSh0KXtpZih0WzBdPT09Ty5lbXB0eSlyZXR1cm4gbnVsbDtsZXQgZT1uZXcgRmUodCkscz1lLmJ5dGUoKSxpPWUudmFyaW50KCk7aWYocz09PU8uc3RhdHVzKXtsZXQgbj1lLmJ5dGUoKTtyZXR1cm57a2luZDpzLHQ6aSxwcmVzZW50OiEhKG4mMSksaGVhcnRIaWRkZW46ISEobiYyKX19aWYocz09PU8ucHVsc2Upe2xldCBuPWUuYnl0ZSgpLHI9W10sYT1pO2ZvcihsZXQgbD0wO2w8KG4mNjMpO2wrKylhLT1lLnZhcmludCgpKiRlLHIudW5zaGlmdChhKTtyZXR1cm57a2luZDpzLHQ6aSxiZWF0czpyLGhlYXJ0SGlkZGVuOiEhKG4mMTI4KSxzbG93OiEhKG4mNjQpfX1pZihzPT09Ty5icmVhdGgpe2xldCBuPWUuYnl0ZSgpLHI9W107Zm9yKGxldCBhPTA7YTwobiYxMjcpO2ErKylyLnB1c2goZS5ieXRlKCkvMjU1KTtyZXR1cm57a2luZDpzLHQ6aSx2YWx1ZXM6cixzdGVhZHk6ISEobiYxMjgpfX1pZihzPT09Ty5mYWNlKXtsZXQgbj1lLmJ5dGUoKSoyLHI9ZS5ieXRlKCksYT1bXTtpZihyJjEyOCYmKHRoaXMuZmFjZT13cygpKSwhdGhpcy5mYWNlKXJldHVybiBudWxsO2ZvcihsZXQgbD0wO2w8KHImNjMpO2wrKyl7bGV0IGg9ZS5iaXRzKDMpLGM9dGhpcy5mYWNlLmN4K2UucmljZSgzKSxmPXRoaXMuZmFjZS5jeStlLnJpY2UoMyksdT15cyh0aGlzLmZhY2UucmVsLFtlLnJpY2UoMiksZS5yaWNlKDIpLGUucmljZSgyKSxlLnJpY2UoMildKS5tYXAocD0+cCtlLnJpY2UoaCkpO3RoaXMuZmFjZT17Y3g6YyxjeTpmLHJlbDp1fSxhLnB1c2goRmxvYXQzMkFycmF5LmZyb20odSwocCxnKT0+KHArKGclMj9mOmMpKS9lZSkpfXJldHVybntraW5kOnMsdDppLHN0ZXA6bixmcmFtZXM6YSx0YWxraW5nOiEhKHImNjQpfX1pZihzPT09Ty52b2ljZSl7bGV0IG49W107Zm9yKGxldCByPWUuYnl0ZSgpO3I+MDtyLS0pe2xldCBhPWUudmFyaW50KCk7aWYoZS5hdCthPnQubGVuZ3RoKXRocm93IG5ldyBFcnJvcigicGFja2V0IHRvbyBzaG9ydCIpO24ucHVzaCh0LnNsaWNlKGUuYXQsZS5hdCthKSksZS5hdCs9YX1yZXR1cm57a2luZDpzLHQ6aSxwaWVjZXM6bn19dGhyb3cgbmV3IEVycm9yKGB1bmtub3duIHBhY2tldCAke3N9YCl9fTt2YXIgaWU9NDYsYnM9e3B1bHNlOi4xNSxicmVhdGg6LjksZmFjZTo2LHNtb290aEZhY2U6MTN9LHNpPXtwdWxzZTouMyxicmVhdGg6MS41LHZvaWNlOjEwLGZhY2U6MTQsc21vb3RoRmFjZToyMH0sZnQ9Y2xhc3N7a2Jwcz0xLzA7bmVlZHM9YnM7cGllY2VzPVtdO3BpZWNlQXQ9bnVsbDtmYWNlPW5ldyBzZTtmcmFtZXM9W107YnJlYXRocz1bXTtiZWF0cz1bXTtwcmVzZW50PW51bGw7aGVhcnRIaWRkZW49ITE7dGFsa2luZz0hMTtzdGVhZHk9ITE7b3duPSExO3JhdGU9MzA7Zmlyc3RBdD0wO2ZyYW1lQXQ9LTEvMDtwdWxzZUF0PW51bGw7c3RhdHVzQXQ9LTEvMDtjb25zdHJ1Y3Rvcih0LGU9KCk9Pnt9LHM9KCk9PjApe3RoaXMuc2VuZD10LHRoaXMuZHJvcD1lLHRoaXMuYmFja2xvZz1zfXNldE5ldHdvcmsodCl7bGV0IGU9dGhpcy5jYXJyaWVzKCJmYWNlIikscz10aGlzLmNhcnJpZXMoImJyZWF0aCIpO3RoaXMua2Jwcz10LHRoaXMuY2Fycmllcygidm9pY2UiKXx8KHRoaXMucGllY2VzPVtdKSxlJiYhdGhpcy5jYXJyaWVzKCJmYWNlIikmJih0aGlzLmZyYW1lcz1bXSx0aGlzLmZhY2UuZm9yZ2V0KCksdGhpcy5kcm9wKFsiZmFjZSJdKSkscyYmIXRoaXMuY2FycmllcygiYnJlYXRoIikmJih0aGlzLmJyZWF0aHM9W10sdGhpcy5kcm9wKFsiYnJlYXRoIiwicHVsc2UiXSksdGhpcy5odXJyeT0hMCl9Y2Fycmllcyh0KXtyZXR1cm4gdGhpcy5rYnBzPj0odGhpcy5uZWVkc1t0XT8/MS8wKX11c2VWb2ljZSh0KXt0aGlzLm5lZWRzPXQ/c2k6YnN9Z2V0IHNtb290aCgpe3JldHVybiB0aGlzLmNhcnJpZXMoInNtb290aEZhY2UiKSYmdGhpcy5yYXRlPj0xM310YWtlKHQpe2lmKHQua2luZD09PSJzdGF0dXMiKXJldHVybiB0aGlzLnN0YXR1cyh0KTtpZih0LmtpbmQ9PT0idm9pY2UiKXJldHVybiB0aGlzLnRha2VWb2ljZSh0KTt0aGlzLnByZXNlbnQmJih0LmtpbmQ9PT0iZmFjZSI/dGhpcy50YWtlRmFjZSh0KTp0LmtpbmQ9PT0iYnJlYXRoIj90aGlzLnRha2VCcmVhdGgodCk6dC5raW5kPT09ImJlYXQiJiYhdGhpcy5oZWFydEhpZGRlbiYmdGhpcy5iZWF0cy5wdXNoKHQudCksdGhpcy5tYXliZVB1bHNlKHQudCkpfXN0YXR1cyh7dCxwcmVzZW50OmV9KXtpZihlPT09dGhpcy5wcmVzZW50JiZ0LXRoaXMuc3RhdHVzQXQ8M2UzKXJldHVybjtsZXQgcz1lIT09dGhpcy5wcmVzZW50O2lmKCFzJiZlKXt0aGlzLnN0YXR1c0F0PXQ7cmV0dXJufXRoaXMucHJlc2VudD1lLHRoaXMuc3RhdHVzQXQ9dCxzJiYodGhpcy5mcmFtZXM9W10sdGhpcy5icmVhdGhzPVtdLHRoaXMuYmVhdHM9W10sdGhpcy5wdWxzZUF0PXQsdGhpcy5mYWNlLmZvcmdldCgpLHRoaXMuZHJvcChbImZhY2UiLCJicmVhdGgiLCJwdWxzZSJdKSksdGhpcy5jYXJyaWVzKCJwdWxzZSIpJiZ0aGlzLnNlbmQoemUoe3QscHJlc2VudDplLGhlYXJ0SGlkZGVuOnRoaXMuaGVhcnRIaWRkZW59KSwic3RhdHVzIil9YWdhaW4odCl7dGhpcy5mcmFtZXM9W10sdGhpcy5mYWNlLmZvcmdldCgpLHRoaXMucGllY2VzPVtdLHRoaXMuYnJlYXRocz1bXSx0aGlzLnB1bHNlQXQ9dCx0aGlzLnByZXNlbnQhPT1udWxsJiZ0aGlzLmNhcnJpZXMoInB1bHNlIikmJnRoaXMuc2VuZCh6ZSh7dCxwcmVzZW50OnRoaXMucHJlc2VudCxoZWFydEhpZGRlbjp0aGlzLmhlYXJ0SGlkZGVufSksInN0YXR1cyIpfXRha2VWb2ljZSh7dCxwaWVjZTplfSl7aWYoIXRoaXMuY2Fycmllcygidm9pY2UiKXx8dGhpcy5iYWNrbG9nKCk+OTAwKXt0aGlzLnBpZWNlcz1bXTtyZXR1cm59dGhpcy5waWVjZXMubGVuZ3RoJiZNYXRoLmFicyh0LXRoaXMucGllY2VBdC10aGlzLnBpZWNlcy5sZW5ndGgqVik+ViouNzUmJnRoaXMuc2VuZFZvaWNlKCksdGhpcy5waWVjZXMubGVuZ3RofHwodGhpcy5waWVjZUF0PXQpLHRoaXMucGllY2VzLnB1c2goZSksdGhpcy5waWVjZXMubGVuZ3RoPj0yJiZ0aGlzLnNlbmRWb2ljZSgpfXNlbmRWb2ljZSgpe3RoaXMucGllY2VzLmxlbmd0aCYmdGhpcy5zZW5kKGdzKHt0OnRoaXMucGllY2VBdCxwaWVjZXM6dGhpcy5waWVjZXN9KSwidm9pY2UiKSx0aGlzLnBpZWNlcz1bXX10YWtlRmFjZSh7dCxwb2ludHM6ZSx0YWxraW5nOnN9KXtpZighdGhpcy5jYXJyaWVzKCJmYWNlIikpcmV0dXJuO2xldCBpPXRoaXMuc21vb3RoPzY2OnRoaXMub3duJiZ0aGlzLmNhcnJpZXMoInNtb290aEZhY2UiKT8xMDA6MTMzO2lmKHQtdGhpcy5mcmFtZUF0PGktOClyZXR1cm47aWYodGhpcy5iYWNrbG9nKCk+NzAwKXt0aGlzLmZyYW1lcz1bXTtyZXR1cm59aWYodC10aGlzLmZyYW1lQXQ+aSozJiYodGhpcy5mcmFtZXM9W10pLHRoaXMuZnJhbWVBdD10LHRoaXMudGFsa2luZz0hIXMsdGhpcy5mcmFtZXMubGVuZ3RofHwodGhpcy5maXJzdEF0PXQpLHRoaXMuZnJhbWVzLnB1c2goZSksdGhpcy5mcmFtZXMubGVuZ3RoPCh0aGlzLnNtb290aD8zOjIpKXJldHVybjtsZXQgbj10aGlzLm93bj9NYXRoLm1heCgzMCxNYXRoLm1pbig0MDAsKHQtdGhpcy5maXJzdEF0KS8odGhpcy5mcmFtZXMubGVuZ3RoLTEpKSk6aTt0aGlzLnNlbmQodGhpcy5mYWNlLmVuY29kZSh7dCxzdGVwOm4sZnJhbWVzOnRoaXMuZnJhbWVzLHRhbGtpbmc6dGhpcy50YWxraW5nfSksImZhY2UiKSx0aGlzLmZyYW1lcz1bXX10YWtlQnJlYXRoKHt0LHZhbHVlOmUsc3RlYWR5OnN9KXt0aGlzLmNhcnJpZXMoImJyZWF0aCIpJiYocyE9PXRoaXMuc3RlYWR5JiYodGhpcy5icmVhdGhzPVtdLHRoaXMuc3RlYWR5PXMpLHRoaXMuYnJlYXRocy5wdXNoKGUpLCEodGhpcy5icmVhdGhzLmxlbmd0aDwodGhpcy5jYXJyaWVzKCJmYWNlIik/NDo4KSkmJih0aGlzLnNlbmQobXMoe3QsdmFsdWVzOnRoaXMuYnJlYXRocyxzdGVhZHk6c30pLCJicmVhdGgiKSx0aGlzLmJyZWF0aHM9W10pKX1tYXliZVB1bHNlKHQpe3RoaXMucHVsc2VBdD8/PXQ7bGV0IGU9IXRoaXMuY2FycmllcygiYnJlYXRoIik7dC10aGlzLnB1bHNlQXQ8KGU/NGUzOjJlMykmJiF0aGlzLmh1cnJ5fHxlJiZ0aGlzLmJhY2tsb2coKT4xNTAwfHwodGhpcy5wdWxzZUF0PXQsdGhpcy5odXJyeT0hMSx0aGlzLmNhcnJpZXMoInB1bHNlIikmJnRoaXMuc2VuZChwcyh7dCxiZWF0czp0aGlzLmJlYXRzLGhlYXJ0SGlkZGVuOnRoaXMuaGVhcnRIaWRkZW4sc2xvdzplfSksInB1bHNlIiksdGhpcy5iZWF0cz1bXSl9fTt2YXIgQmU9MSxIZT0yO3ZhciBrcz04MCx2cz0uMzEsbmU9MzAwLGFlPWNsYXNze2ticHM9dnM7Y2FwPTEvMDtqb2luZWQ9ITE7cGVuZGluZz1bXTtmbHlpbmc9W107YWNrZWQ9W107c2VxPTA7Zmx1c2hlZEF0PS0xLzA7YmFzZT0xLzA7cXVldWU9MDt1cEF0PS0xLzA7c3F1ZWV6ZUF0PS0xLzA7ZmFpbGVkPW5ldyBNYXA7ZWFzeT0hMDtiYWNrbG9nZ2VkPSExO3RyaWVkPW51bGw7c2VudEJ5dGVzPTA7cmVjZW50PVtdO3NsYWNrPTA7YXNraW5nPTA7dGVzdD1udWxsO2Fza0F0PS0xLzA7YXNrR2FwPTcwMDtncmFudGVkPTA7ZW1wdGllZD0hMTtiZXN0PTEvMDtjb25zdHJ1Y3Rvcih0KXt0aGlzLnRyYW5zbWl0PXQsdGhpcy5zZW5kZXI9bmV3IGZ0KChlLHMpPT50aGlzLnBlbmRpbmcucHVzaCh7Ynl0ZXM6ZSxsYXllcjpzLGF0OnRoaXMubm93fSksZT0+e3RoaXMucGVuZGluZz10aGlzLnBlbmRpbmcuZmlsdGVyKHM9PiFlLmluY2x1ZGVzKHMubGF5ZXIpKX0sKCk9PnRoaXMuYmFja2xvZygpKSx0aGlzLnNlbmRlci51c2VWb2ljZSghMCksdGhpcy5ub3c9MH0jdD0hMTt2aWRlb0F0PS0xLzA7Z2V0IHNoYXJpbmcoKXtyZXR1cm4gdGhpcy4jdH1zZXQgc2hhcmluZyh0KXt0aGlzLiN0JiYhdCYmKHRoaXMudmlkZW9BdD10aGlzLm5vdyksdGhpcy4jdD0hIXR9dGFrZSh0KXt0aGlzLnNlbmRlci50YWtlKHQpfWJhY2tsb2coKXtyZXR1cm4gdGhpcy5qb2luZWQmJnRoaXMuZmx5aW5nLmxlbmd0aD9NYXRoLm1heCh0aGlzLmVtcHRpZWQ/MDp0aGlzLnF1ZXVlLHRoaXMubm93LXRoaXMuZmx5aW5nWzBdLmF0LXRoaXMucmVzdC10aGlzLnNsYWNrKTowfWdldCByZXN0KCl7cmV0dXJuIHRoaXMuYmFzZT09PTEvMD82MDA6dGhpcy5iYXNlfWdldCBwcm92ZW4oKXtyZXR1cm4gdGhpcy5hY2tlZC5yZWR1Y2UoKHQsZSk9PnQrZS5zaXplLDApKi44fWdldCBzcGVlZCgpe3JldHVybiBNYXRoLm1pbih0aGlzLmticHMsdGhpcy5jYXApfWdldCBsZXZlbCgpe2xldCB0PXRoaXMuc2VuZGVyO3JldHVybiB0LmNhcnJpZXMoImZhY2UiKT8iZmFjZSI6dC5jYXJyaWVzKCJ2b2ljZSIpPyJ2b2ljZSI6dC5jYXJyaWVzKCJicmVhdGgiKT8iYnJlYXRoIjp0LmNhcnJpZXMoInB1bHNlIik/InB1bHNlIjoibm9uZSJ9am9pbigpe3RoaXMuam9pbmVkPSEwLHRoaXMucGFjZT00NTAsdGhpcy5mbHlpbmc9W10sdGhpcy5hY2tlZD1bXSx0aGlzLnBlbmRpbmc9W10sdGhpcy50ZXN0PW51bGwsdGhpcy5hc2tpbmc9MCx0aGlzLmFza0dhcD03MDAsdGhpcy5ncmFudGVkPTAsdGhpcy5xdWV1ZT0wLHRoaXMuYmFzZT0xLzAsdGhpcy5mYWlsZWQuY2xlYXIoKSx0aGlzLmVhc3k9ITAsdGhpcy51cEF0PXRoaXMubm93LHRoaXMudHJpZWQ9bnVsbCx0aGlzLmticHM9dGhpcy5zZW5kZXIubmVlZHMuYnJlYXRoKjEuMDUsdGhpcy5zZW5kZXIuc2V0TmV0d29yayh0aGlzLnNwZWVkKSx0aGlzLnNlbmRlci5hZ2Fpbih0aGlzLm5vdyl9bGVhdmUoKXt0aGlzLmpvaW5lZD10aGlzLmdvbmU9ITEsdGhpcy5mbHlpbmc9W10sdGhpcy5xdWV1ZT0wfWFjayh0LGU9MCl7dGhpcy5zbGFjaz1NYXRoLm1heChlLHRoaXMuc2xhY2sqLjkpO2xldCBzPXRoaXMuZmx5aW5nLmZpbmRJbmRleChjPT5jLnNlcT09PXQpO2lmKHM8MClyZXR1cm47bGV0IGk9dGhpcy5ub3ctKHRoaXMuYWNrZWQuYXQoLTEpPy5hdD8/dGhpcy5ub3cpLG49dGhpcy5mbHlpbmcuc3BsaWNlKDAscysxKSxyPW4uYXQoLTEpLmF0LGE9TWF0aC5tYXgoMCx0aGlzLm5vdy1yLWUpO2k+NTUwMCYmdGhpcy5iYWNrbG9nZ2VkJiYodGhpcy5nb25lPSEwKSx0aGlzLmJlc3Q9TWF0aC5taW4odGhpcy5iZXN0KzIsYSk7bGV0IGw9dGhpcy50ZXN0LGg9bCYmbi5maW5kKGM9PmMuc2VxPT09bC5zZXEpO2lmKGgpe3RoaXMudGVzdD1udWxsO2xldCBjPShuZStrcykqOCouNi9NYXRoLm1heCgxLHRoaXMubm93LWguYXQtZS10aGlzLmJlc3QpO2lmKGM+bC5uZWVkKXtmb3IobGV0IGYgb2ZbLi4udGhpcy5mYWlsZWQua2V5cygpXSlmPGMmJiF0aGlzLmZhaWxlZC5nZXQoZikuc3VyZSYmKHRoaXMuZmFpbGVkLmRlbGV0ZShmKSx0aGlzLmdyYW50ZWQ9TWF0aC5tYXgoZix0aGlzLmdyYW50ZWQpKTt0aGlzLmFza0dhcD03MDAsdGhpcy5hc2tBdD10aGlzLm5vdyx0aGlzLnVwQXQ9LTEvMCx0aGlzLmVhc3k9ITAsdGhpcy5wYWNlPTcwMH1lbHNlIHRoaXMuYXNrR2FwPU1hdGgubWluKDEyZTMsdGhpcy5hc2tHYXAqMS41KTtpZighdGhpcy5nb25lKXtmb3IobGV0IGYgb2Ygbil0aGlzLmFja2VkLnB1c2goe2F0OnRoaXMubm93LHNpemU6Zi5zaXplfSk7dGhpcy5iYWNrbG9nZ2VkJiY9dGhpcy5mbHlpbmcubGVuZ3RoPjAsdGhpcy5xdWV1ZT0wO3JldHVybn19aWYodGhpcy5nb25lJiZhPDEyMDAmJiF0aGlzLmZseWluZy5zb21lKGM9PnRoaXMubm93LWMuYXQ+MTIwMCkpe3RoaXMuZ29uZT10aGlzLmJhY2tsb2dnZWQ9ITEsdGhpcy5qb2luKCksdGhpcy5wYWNlPTEzMDA7Zm9yKGxldCBjIG9mIE9iamVjdC52YWx1ZXModGhpcy5zZW5kZXIubmVlZHMpKWM+dGhpcy5zZW5kZXIubmVlZHMuYnJlYXRoJiZ0aGlzLmZhaWxlZC5zZXQoYyx7d2FpdDo2ZTMsdW50aWw6dGhpcy5ub3crMTVlM30pO3JldHVybn10aGlzLmJhc2U9TWF0aC5taW4odGhpcy5iYXNlKzIsYSksdGhpcy5xdWV1ZT1hLXRoaXMuYmFzZSx0aGlzLmVtcHRpZWQ9IXRoaXMuZmx5aW5nLmxlbmd0aDtmb3IobGV0IGMgb2Ygbil0aGlzLmFja2VkLnB1c2goe2F0OnRoaXMubm93LHNpemU6Yy5zaXplfSk7dGhpcy5xdWV1ZT43MDAmJnI+dGhpcy5zcXVlZXplQXQmJnRoaXMuc3F1ZWV6ZSh0aGlzLmFja2VkLnJlZHVjZSgoYyxmKT0+YysodGhpcy5ub3ctZi5hdDwyNTAwP2Yuc2l6ZTowKSwwKSo4LzI1MDApLHRoaXMuYWNrZWQ9dGhpcy5hY2tlZC5maWx0ZXIoYz0+dGhpcy5ub3ctYy5hdDwyNTAwKSx0aGlzLmZseWluZy5sZW5ndGh8fCh0aGlzLmJhY2tsb2dnZWQ9ITEpfXNxdWVlemUodCl7aWYodGhpcy5zaGFyaW5nKXt0aGlzLnNoYXJpbmc9ITEsdGhpcy5zcXVlZXplQXQ9dGhpcy5ub3csdGhpcy51cEF0PXRoaXMubm93LHRoaXMudHJpZWQ9bnVsbCx0aGlzLmNyb3dkZWQ/LigpO3JldHVybn1pZih0aGlzLm5vdy10aGlzLnZpZGVvQXQ8M2UzKXJldHVybjtsZXQgZT10aGlzLmticHMscz10aGlzLnRyaWVkJiZ0aGlzLm5vdy10aGlzLnVwQXQ8OWUzO3RoaXMuc3F1ZWV6ZUF0PXRoaXMubm93LHRoaXMuZWFzeT0hMSx0aGlzLmJhY2tsb2dnZWQ9ITAsdGhpcy5rYnBzPXM/dGhpcy50cmllZC5mcm9tOk1hdGgubWF4KHZzLE1hdGgubWluKGUqLjgsdCouODUpKTtsZXQgaT1zP3RoaXMudHJpZWQubmVlZDp0aGlzLmticHM7dGhpcy50cmllZD1udWxsO2ZvcihsZXQgbiBvZiBPYmplY3QudmFsdWVzKHRoaXMuc2VuZGVyLm5lZWRzKSlpZihuPj1pJiZuPD1lKXtsZXQgcj1NYXRoLm1pbigodGhpcy5mYWlsZWQuZ2V0KG4pPy53YWl0Pz82ZTMpKjIsOWU0KTt0aGlzLmZhaWxlZC5zZXQobix7d2FpdDpyLHVudGlsOnRoaXMubm93K3Isc3VyZTpzJiZ0aGlzLmdyYW50ZWQ+PW59KX19dGljayh0KXtpZih0aGlzLm5vdz10LHRoaXMuam9pbmVkKXtsZXQgaT10aGlzLmZseWluZ1swXSxuPXRoaXMuYmFja2xvZygpO24+KHQtdGhpcy51cEF0PDRlMz84MDA6MTUwMCkmJihpLmF0PnRoaXMuc3F1ZWV6ZUF0fHx0LXRoaXMuc3F1ZWV6ZUF0PjNlMykmJnRoaXMuc3F1ZWV6ZSh0aGlzLmFja2VkLnJlZHVjZSgoaCxjKT0+aCsodC1jLmF0PDI1MDA/Yy5zaXplOjApLDApKjgvMjUwMCk7bGV0IHI9TWF0aC5taW4oLi4udGhpcy5mYWlsZWQua2V5cygpLDEvMCksYT10aGlzLmZhaWxlZC5nZXQocik7aWYoYSYmdDxhLnVudGlsJiYhYS5zdXJlJiYhdGhpcy50ZXN0JiYhdGhpcy5mbHlpbmcubGVuZ3RoJiZ0aGlzLnF1ZXVlPDMwMCYmdGhpcy5hY2tlZC5sZW5ndGgmJnQtdGhpcy5zcXVlZXplQXQ+NTAwJiZ0PnRoaXMuYXNrQXQrdGhpcy5hc2tHYXAmJiF0aGlzLnNoYXJpbmcpcmV0dXJuIHRoaXMuYXNraW5nPXIsdGhpcy5hc2tBdD10LHRoaXMuZmx1c2goKTtpZih0aGlzLnF1ZXVlPDMwMCYmbjwzMDAmJnRoaXMuYWNrZWQubGVuZ3RoJiZ0aGlzLmFja2VkLmF0KC0xKS5hdD50aGlzLnVwQXQmJnQtTWF0aC5tYXgodGhpcy51cEF0LHRoaXMuc3F1ZWV6ZUF0KT4odGhpcy5lYXN5JiZ0aGlzLmJhc2U8MTEwMD90aGlzLnBhY2U6MjUwMCkpe2xldCBoPU9iamVjdC52YWx1ZXModGhpcy5zZW5kZXIubmVlZHMpLnNvcnQoKGMsZik9PmMtZikuZmluZChjPT5jPnRoaXMua2Jwcyk7aCYmdD4odGhpcy5mYWlsZWQuZ2V0KGgpPy51bnRpbD8/MCkmJih0aGlzLnRyaWVkPXtmcm9tOnRoaXMua2JwcyxuZWVkOmh9LHRoaXMua2Jwcz1oKjEuMDUsdGhpcy51cEF0PXQpfXRoaXMuc2VuZGVyLnNldE5ldHdvcmsodGhpcy5zcGVlZCl9ZWxzZSB0aGlzLnNlbmRlci5zZXROZXR3b3JrKHRoaXMuY2FwKTtpZih0aGlzLmpvaW5lZCYmIXRoaXMucGVuZGluZy5sZW5ndGgmJiF0aGlzLmZseWluZy5sZW5ndGgmJnQtdGhpcy5mbHVzaGVkQXQ+KHRoaXMua2JwczwxPzNlMzo5MDApKXJldHVybiB0aGlzLmZsdXNoKCk7bGV0IGU9dGhpcy5zZW5kZXIuY2Fycmllcygidm9pY2UiKT8xOTA6dGhpcy5zZW5kZXIuY2FycmllcygiYnJlYXRoIik/OTAwOjA7aWYoIXRoaXMucGVuZGluZy5sZW5ndGh8fHQtdGhpcy5mbHVzaGVkQXQ8ZSYmIXRoaXMucGVuZGluZy5zb21lKGk9PmkubGF5ZXI9PT0ic3RhdHVzIikpcmV0dXJuO2xldCBzPXQtdGhpcy51cEF0PDI1MDAmJnRoaXMuZmx5aW5nLnJlZHVjZSgoaSxuKT0+aStuLnNpemUsMCk+TWF0aC5tYXgoOTAwLHRoaXMucHJvdmVuKTtpZih0aGlzLmpvaW5lZCYmdGhpcy5mbHlpbmcubGVuZ3RoJiYodGhpcy5iYWNrbG9nKCk+MTIwMHx8cykpe3RoaXMucGVuZGluZy5zb21lKG49Pm4ubGF5ZXI9PT0iZmFjZSIpJiZ0aGlzLnNlbmRlci5mYWNlLmZvcmdldCgpO2xldCBpPXRoaXMucGVuZGluZy5maWx0ZXIobj0+bi5sYXllcj09PSJwdWxzZSIpLnNsaWNlKC0xKTt0aGlzLnBlbmRpbmc9Wy4uLnRoaXMucGVuZGluZy5maWx0ZXIobj0+bi5sYXllcj09PSJzdGF0dXMiKS5zbGljZSgtMSksLi4uaV07cmV0dXJufXRoaXMuZmx1c2goKX1mbHVzaCgpe3RoaXMuZmx1c2hlZEF0PXRoaXMubm93LHRoaXMuc2VxPXRoaXMuc2VxKzEmNjU1MzU7bGV0IHQ9W0JlLHRoaXMuc2VxPj44LHRoaXMuc2VxJjI1NV07Zm9yKGxldHtieXRlczppfW9mIHRoaXMucGVuZGluZyl7aS5sZW5ndGg+MTI3P3QucHVzaChpLmxlbmd0aCYxMjd8MTI4LGkubGVuZ3RoPj43KTp0LnB1c2goaS5sZW5ndGgpO2ZvcihsZXQgbiBvZiBpKXQucHVzaChuKX1pZih0aGlzLmFza2luZyl7dC5wdXNoKG5lJjEyN3wxMjgsbmU+PjcsTy5lbXB0eSk7Zm9yKGxldCBpPTE7aTxuZTtpKyspdC5wdXNoKGkqNzMmMjU1KTt0aGlzLnRlc3Q9e3NlcTp0aGlzLnNlcSxuZWVkOnRoaXMuYXNraW5nfSx0aGlzLmFza2luZz0wfXRoaXMucGVuZGluZz1bXTtsZXQgZT1VaW50OEFycmF5LmZyb20odCkscz1lLmxlbmd0aCtrczt0aGlzLmpvaW5lZCYmKHRoaXMuZmx5aW5nLnB1c2goe3NlcTp0aGlzLnNlcSxhdDp0aGlzLm5vdyxzaXplOnN9KSx0aGlzLnNlbnRCeXRlcys9cyx0aGlzLnJlY2VudC5wdXNoKHthdDp0aGlzLm5vdyxzaXplOnN9KSksdGhpcy5yZWNlbnQ9dGhpcy5yZWNlbnQuZmlsdGVyKGk9PnRoaXMubm93LWkuYXQ8NGUzKSx0aGlzLnRyYW5zbWl0KGUpfWdldCB1c2luZygpe3JldHVybiB0aGlzLnJlY2VudC5maWx0ZXIodD0+dGhpcy5ub3ctdC5hdDw0ZTMpLnJlZHVjZSgodCxlKT0+dCtlLnNpemUsMCkqOC80ZTN9fTtmdW5jdGlvbiBvZShvKXtsZXQgdD1bXSxlPTM7Zm9yKDtlPG8ubGVuZ3RoOyl7bGV0IHM9b1tlKytdO2lmKHMmMTI4JiYocz1zJjEyN3xvW2UrK108PDcpLGUrcz5vLmxlbmd0aClicmVhazt0LnB1c2goby5zdWJhcnJheShlLGUrcykpLGUrPXN9cmV0dXJue3NlcTpvWzFdPDw4fG9bMl0scGFja2V0czp0fX12YXIgTXM9KG8sdD0wKT0+VWludDhBcnJheS5vZihIZSxvPj44LG8mMjU1LE1hdGgubWluKDI1NSxNYXRoLnJvdW5kKHQvOCkpKSx4cz1vPT5bb1sxXTw8OHxvWzJdLChvWzNdPz8wKSo4XTt2YXIgQXM9WyJ2cDgiLCJhdmMxLjQyMDAxZiJdLGp0PWNsYXNze29uPSExO3NlcT0wO3dhaXRpbmc9bmV3IE1hcDtzZW50PTA7a2Jwcz0wO2JpdHM9MTgwO249MDtzaW5jZT0wO2NvbnN0cnVjdG9yKHQsZSl7dGhpcy5zb3VyY2U9dCx0aGlzLnNlbmQ9ZX1zdGF0aWMgZ2V0IGFibGUoKXtyZXR1cm4hIShnbG9iYWxUaGlzLlZpZGVvRW5jb2RlciYmZ2xvYmFsVGhpcy5WaWRlb0ZyYW1lKX1zdGFydCh0KXt0aGlzLmJpdHM9TWF0aC5taW4oMjYwLHQpLCF0aGlzLm9uJiYodGhpcy5vbj0hMCx0aGlzLndhaXRpbmcuY2xlYXIoKSx0aGlzLmtleT0hMCx0aGlzLnNpbmNlPXBlcmZvcm1hbmNlLm5vdygpLHRoaXMuc2VudD0wLHRoaXMudGltZXI9c2V0SW50ZXJ2YWwoKCk9PnRoaXMudGFrZSgpLmNhdGNoKGU9Pntjb25zb2xlLndhcm4oImZpbG0iLGUpLHRoaXMuc3RvcCgpfSksNjYpKX1zdG9wKCl7dGhpcy5vbj0hMSxjbGVhckludGVydmFsKHRoaXMudGltZXIpLHRoaXMuZW5jb2RlciYmdGhpcy5lbmNvZGVyLnN0YXRlIT09ImNsb3NlZCImJnRoaXMuZW5jb2Rlci5jbG9zZSgpLHRoaXMuZW5jb2Rlcj1udWxsLHRoaXMua2Jwcz0wfWFzeW5jIHJlYWR5KHQsZSl7bGV0IHM9YCR7dH14JHtlfToke01hdGgucm91bmQodGhpcy5iaXRzLzQwKX1gO2lmKHRoaXMuZW5jb2RlciYmcz09PXRoaXMuc2hhcGUpcmV0dXJuITA7aWYoIXRoaXMuY29kZWMpe2ZvcihsZXQgaSBvZiBBcylpZihhd2FpdCBWaWRlb0VuY29kZXIuaXNDb25maWdTdXBwb3J0ZWQodGhpcy5zZXR1cChpLHQsZSkpLnRoZW4obj0+bi5zdXBwb3J0ZWQsKCk9PiExKSl7dGhpcy5jb2RlYz1pO2JyZWFrfX1yZXR1cm4hdGhpcy5jb2RlY3x8IXRoaXMub24/ITE6KHRoaXMuZW5jb2Rlcnx8KHRoaXMuZW5jb2Rlcj1uZXcgVmlkZW9FbmNvZGVyKHtvdXRwdXQ6aT0+dGhpcy5vdXQoaSksZXJyb3I6aT0+e2NvbnNvbGUud2FybigiZmlsbSIsaSksdGhpcy5lbmNvZGVyPW51bGx9fSkpLHRoaXMuZW5jb2Rlci5jb25maWd1cmUodGhpcy5zZXR1cCh0aGlzLmNvZGVjLHQsZSkpLHRoaXMuc2hhcGU9cyx0aGlzLmtleT0hMCwhMCl9c2V0dXAodCxlLHMpe3JldHVybntjb2RlYzp0LHdpZHRoOmUsaGVpZ2h0OnMsYml0cmF0ZTp0aGlzLmJpdHMqMWUzLGZyYW1lcmF0ZToxNSxsYXRlbmN5TW9kZToicmVhbHRpbWUiLC4uLnQ9PT0idnA4Ij97fTp7YXZjOntmb3JtYXQ6ImFubmV4YiJ9fX19YXN5bmMgdGFrZSgpe2lmKHRoaXMudGFraW5nfHx0aGlzLndhaXRpbmcuc2l6ZT43KXt0aGlzLndhaXRpbmcuc2l6ZT43JiYodGhpcy5oZWxkPSEwKTtyZXR1cm59bGV0IHQ9dGhpcy5zb3VyY2UoKSxlPXQ/LnZpZGVvV2lkdGh8fHQ/LndpZHRoLHM9dD8udmlkZW9IZWlnaHR8fHQ/LmhlaWdodDtpZighKCFlfHwhc3x8dC5yZWFkeVN0YXRlPDIpKXt0aGlzLnRha2luZz0hMDt0cnl7bGV0IGk9MzIwL01hdGgubWF4KGUscyksbj1NYXRoLnJvdW5kKGUqaS8yKSoyLHI9TWF0aC5yb3VuZChzKmkvMikqMjtpZighYXdhaXQgdGhpcy5yZWFkeShuLHIpfHwhdGhpcy5lbmNvZGVyKXJldHVybjt0aGlzLmNhbnZhcz8/PWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImNhbnZhcyIpLCh0aGlzLmNhbnZhcy53aWR0aCE9PW58fHRoaXMuY2FudmFzLmhlaWdodCE9PXIpJiYodGhpcy5jYW52YXMud2lkdGg9bix0aGlzLmNhbnZhcy5oZWlnaHQ9ciksdGhpcy5jYW52YXMuZ2V0Q29udGV4dCgiMmQiLHthbHBoYTohMX0pLmRyYXdJbWFnZSh0LDAsMCxuLHIpO2xldCBhPW5ldyBWaWRlb0ZyYW1lKHRoaXMuY2FudmFzLHt0aW1lc3RhbXA6TWF0aC5yb3VuZChwZXJmb3JtYW5jZS5ub3coKSoxZTMpfSk7dGhpcy5lbmNvZGVyLmVuY29kZShhLHtrZXlGcmFtZTp0aGlzLmtleXx8dGhpcy5uJTkwPT09MH0pLHRoaXMua2V5PSExLHRoaXMubisrLGEuY2xvc2UoKX1maW5hbGx5e3RoaXMudGFraW5nPSExfX19b3V0KHQpe2xldCBlPW5ldyBVaW50OEFycmF5KHQuYnl0ZUxlbmd0aCk7dC5jb3B5VG8oZSksdGhpcy5zZXE9dGhpcy5zZXErMSY2NTUzNSx0aGlzLndhaXRpbmcuc2V0KHRoaXMuc2VxLHBlcmZvcm1hbmNlLm5vdygpKTtsZXQgcz1NYXRoLmNlaWwoZS5sZW5ndGgvMTVlMyk7Zm9yKGxldCBuPTA7bjxzO24rKyl7bGV0IHI9ZS5zdWJhcnJheShuKjE1ZTMsKG4rMSkqMTVlMyksYT1uZXcgVWludDhBcnJheSg2K3IubGVuZ3RoKTthWzBdPTUsYVsxXT0odC50eXBlPT09ImtleSI/MTowKXwodGhpcy5jb2RlYz09PSJ2cDgiPzA6MiksYVsyXT10aGlzLnNlcT4+OCxhWzNdPXRoaXMuc2VxJjI1NSxhWzRdPW4sYVs1XT1zLGEuc2V0KHIsNiksdGhpcy5zZW5kKGEpLHRoaXMuc2VudCs9YS5sZW5ndGh9bGV0IGk9cGVyZm9ybWFuY2Uubm93KCk7aS10aGlzLnNpbmNlPjJlMyYmKHRoaXMua2Jwcz10aGlzLnNlbnQqOC8oaS10aGlzLnNpbmNlKSx0aGlzLnNlbnQ9MCx0aGlzLnNpbmNlPWkpfWdvdCh0KXtsZXQgZT10WzFdPDw4fHRbMl07Zm9yKGxldCBzIG9mIHRoaXMud2FpdGluZy5rZXlzKCkpaWYodGhpcy53YWl0aW5nLmRlbGV0ZShzKSxzPT09ZSlicmVha319LGhlPWNsYXNze3BhcnRzPVtdO3NlcT0tMTt3YW50PSEwO2NvbnN0cnVjdG9yKHQsZSl7dGhpcy5zZW5kPXQsdGhpcy5zaG93PWV9dGFrZSh0KXtsZXQgZT10WzJdPDw4fHRbM10scz0hISh0WzFdJjEpLGk9QXNbdFsxXSYyPzE6MF07aWYoZSE9PXRoaXMuc2VxJiYodGhpcy5wYXJ0cz1bXSx0aGlzLnNlcT1lKSx0aGlzLnBhcnRzLnB1c2godC5zdWJhcnJheSg2KSksdGhpcy5wYXJ0cy5sZW5ndGg8dFs1XXx8KHRoaXMuc2VuZChVaW50OEFycmF5Lm9mKDYsdFsyXSx0WzNdKSksIWdsb2JhbFRoaXMuVmlkZW9EZWNvZGVyfHx0aGlzLndhbnQmJiFzKSlyZXR1cm47aWYoIXRoaXMuZGVjb2Rlcnx8dGhpcy5kZWNvZGVyLnN0YXRlPT09ImNsb3NlZCJ8fHRoaXMuY29kZWMhPT1pKXtpZighcyl7dGhpcy53YW50PSEwO3JldHVybn10aGlzLmNvZGVjPWksdGhpcy5kZWNvZGVyPW5ldyBWaWRlb0RlY29kZXIoe291dHB1dDphPT50aGlzLmRyYXcoYSksZXJyb3I6YT0+e2NvbnNvbGUud2FybigiZmlsbSIsYSksdGhpcy53YW50PSEwLHRoaXMuZGVjb2Rlcj1udWxsfX0pLHRoaXMuZGVjb2Rlci5jb25maWd1cmUoe2NvZGVjOmksb3B0aW1pemVGb3JMYXRlbmN5OiEwfSl9dGhpcy53YW50PSExO2xldCBuPW5ldyBVaW50OEFycmF5KHRoaXMucGFydHMucmVkdWNlKChhLGwpPT5hK2wubGVuZ3RoLDApKSxyPTA7Zm9yKGxldCBhIG9mIHRoaXMucGFydHMpbi5zZXQoYSxyKSxyKz1hLmxlbmd0aDt0aGlzLmRlY29kZXIuZGVjb2RlKG5ldyBFbmNvZGVkVmlkZW9DaHVuayh7dHlwZTpzPyJrZXkiOiJkZWx0YSIsdGltZXN0YW1wOk1hdGgucm91bmQocGVyZm9ybWFuY2Uubm93KCkqMWUzKSxkYXRhOm59KSl9ZHJhdyh0KXtsZXQgZT10LmRpc3BsYXlXaWR0aCxzPXQuZGlzcGxheUhlaWdodDt0aGlzLmNhbnZhc3x8KHRoaXMuY2FudmFzPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImNhbnZhcyIpLHRoaXMuY2FudmFzLndpZHRoPWUsdGhpcy5jYW52YXMuaGVpZ2h0PXMsdGhpcy5jdHg9dGhpcy5jYW52YXMuZ2V0Q29udGV4dCgiMmQiLHthbHBoYTohMX0pLHRoaXMuc3RyZWFtPXRoaXMuY2FudmFzLmNhcHR1cmVTdHJlYW0oKSksKHRoaXMuY2FudmFzLndpZHRoIT09ZXx8dGhpcy5jYW52YXMuaGVpZ2h0IT09cykmJih0aGlzLmNhbnZhcy53aWR0aD1lLHRoaXMuY2FudmFzLmhlaWdodD1zKSx0aGlzLmN0eC5kcmF3SW1hZ2UodCwwLDApLHQuY2xvc2UoKSx0aGlzLnNob3codGhpcy5zdHJlYW0pfWNsb3NlKCl7dGhpcy5kZWNvZGVyJiZ0aGlzLmRlY29kZXIuc3RhdGUhPT0iY2xvc2VkIiYmdGhpcy5kZWNvZGVyLmNsb3NlKCksdGhpcy5kZWNvZGVyPW51bGwsdGhpcy53YW50PSEwLHRoaXMuc3RyZWFtPXRoaXMuY2FudmFzPW51bGx9fTt2YXIgVmU9W1swLDguMjYyLDQuNDgyXSxbMy41MjQsOC4wMDYsMy43MjldLFs2LjI3OSw2LjYxNSwxLjQyNl0sWzcuNTU2LDQuMTA3LC0uOTkyXSxbNy42NjQsLjY3MywtMi40MzZdLFs3LjI3MSwtMi44OTEsLTIuMjUyXSxbNS45NDEsLTYuMjI0LC0uNjMxXSxbNC4wNjksLTcuOTkzLDEuOTI1XSxbMi4zMDksLTguOTc0LDMuNjA5XSxbMCwtOS40MDMsNC4yNjRdLFstMi4zMDksLTguOTc0LDMuNjA5XSxbLTQuMDY5LC03Ljk5MywxLjkyNV0sWy01Ljk0MSwtNi4yMjQsLS42MzFdLFstNy4yNzEsLTIuODkxLC0yLjI1Ml0sWy03LjY2NCwuNjczLC0yLjQzNl0sWy03LjU1Niw0LjEwNywtLjk5Ml0sWy02LjI3OSw2LjYxNSwxLjQyNl0sWy0zLjUyNCw4LjAwNiwzLjcyOV0sWy0yLjQ1NiwtNC4zNDMsNC4yODRdLFstMS45MTUsLTMuODAzLDUuMDI5XSxbLS43MTEsLTMuMzI5LDUuODc3XSxbMCwtMy40MDYsNS45OF0sWy43MTEsLTMuMzI5LDUuODc3XSxbMS45MTUsLTMuODAzLDUuMDI5XSxbMi40NTYsLTQuMzQzLDQuMjg0XSxbMS44MzksLTQuODI5LDQuODI0XSxbLjcsLTUuMjkyLDUuNDQ4XSxbMCwtNS4zNjUsNS41MzVdLFstLjcsLTUuMjkyLDUuNDQ4XSxbLTEuODM5LC00LjgyOSw0LjgyNF0sWy0yLjE1MywtNC4yNzYsNC4wMzhdLFstMS40NjksLTQuMDM2LDQuNjA1XSxbLS41MzMsLTMuOTkzLDUuMTM4XSxbMCwtMy45OTQsNS4yMTldLFsuNTMzLC0zLjk5Myw1LjEzOF0sWzEuNDY5LC00LjAzNiw0LjYwNV0sWzIuMTUzLC00LjI3Niw0LjAzOF0sWzEuNTM3LC00LjQyMyw0Ljc0NV0sWy41ODMsLTQuNTE4LDUuMzRdLFswLC00LjU0Miw1LjQwNV0sWy0uNTgzLC00LjUxOCw1LjM0XSxbLTEuNTM3LC00LjQyMyw0Ljc0NV0sWy00LjQ0NiwyLjY2NCwzLjE3M10sWy00LjAxOCwyLjg1NywzLjQ4M10sWy0zLjE3NywyLjk2NCwzLjg3N10sWy0yLjI4OCwyLjg4NywzLjc3NV0sWy0xLjg1NiwyLjU4NSwzLjc1OF0sWy0yLjI4OCwyLjM5OSwzLjY5OF0sWy0zLjE3NywyLjI5NCwzLjc3Nl0sWy00LjAxOCwyLjQ4NCwzLjQ0MV0sWzQuNDQ2LDIuNjY0LDMuMTczXSxbNC4wMTgsMi44NTcsMy40ODNdLFszLjE3NywyLjk2NCwzLjg3N10sWzIuMjg4LDIuODg3LDMuNzc1XSxbMS44NTYsMi41ODUsMy43NThdLFsyLjI4OCwyLjM5OSwzLjY5OF0sWzMuMTc3LDIuMjk0LDMuNzc2XSxbNC4wMTgsMi40ODQsMy40NDFdLFstNS43MjEsNC4yNTUsMi44MzFdLFstNC45ODYsNC44MDIsMy43NTJdLFstMy45ODcsNS4xMDksNC40NjZdLFstMi43Niw1LjEwMSw1LjAxNl0sWy0xLjM5Niw1LjAxMiw1LjMxNl0sWzUuNzIxLDQuMjU1LDIuODMxXSxbNC45ODYsNC44MDIsMy43NTJdLFszLjk4Nyw1LjEwOSw0LjQ2Nl0sWzIuNzYsNS4xMDEsNS4wMTZdLFsxLjM5Niw1LjAxMiw1LjMxNl0sWzAsMi40NzMsNS43ODldLFswLDEuMDU5LDYuNzc1XSxbMCwtLjQ2Myw3LjU4N10sWzAsLTIuMDg5LDYuMDU4XSxbLTEuNzg2LC0uOTc4LDQuODVdLFsxLjc4NiwtLjk3OCw0Ljg1XSxbLTMuMTY0LDIuNjI3LDMuNjQ2XSxbMy4xNjQsMi42MjcsMy42NDZdXTt2YXIgaWk9W1s2MDAsNTIwMF0sWzZlMyw4MjAwXSxbMTAyMDAsMTQ2MDBdLFszMTUwMCwzNjIwMF0sWzM3MjAwLDQxZTNdLFs1NTIwMCw1ODYwMF1dLG5pPVtbNDIwMCw2NjAwLC41XSxbODMwMCwxMDYwMCwxXSxbMTRlMywxNmUzLC40NV0sWzQwMjAwLDQzNTAwLC43XSxbNTQyMDAsNmU0LC43NV1dLGFpPVtbMTQwMCwxOTAwLC44XSxbMzMwMCwzNzAwLC42XSxbN2UzLDc2MDAsLjldLFsxMTgwMCwxMjMwMCwuN10sWzMzMjAwLDMzODAwLC45XSxbMzg2MDAsMzkxMDAsLjddLFs1NDMwMCw1NWUzLDFdXSxvaT1bWzIzMDAsMzUwMF0sWzEyNjAwLDE0ZTNdLFszNDQwMCwzNTgwMF0sWzM5NDAwLDQwNDAwXV0saGk9WzkwMCwzOTAwLDY5MDAsOTkwMCwxMjkwMCwxNTgwMCwxOTIwMCwyMjkwMCwyMzI1MCwyNzEwMCwzMDYwMCwzMzkwMCwzN2UzLDQwNzAwLDQyOTAwLDU0NjAwLDU3NDAwLDU5ZTNdLFdlPVs0MzgwMCw1MzYwMF0senQ9bz0+KG89TWF0aC5tYXgoMCxNYXRoLm1pbigxLG8pKSxvKm8qKDMtMipvKSksR2U9KG8sW3QsZV0scz0yNTApPT56dCgoby10KS9zKSp6dCgoZS1vKS9zKSxfZT0obyx0LGUpPT5NYXRoLm1pbigxLHQucmVkdWNlKChzLGkpPT5zK0dlKG8saSxlKSooaVsyXT8/MSksMCkpLGR0PShvLHQpPT5NYXRoLnNpbihvLzE3MDArdCkqLjUrTWF0aC5zaW4oby8yOTAwK3QqMi4zKSouMzUrTWF0aC5zaW4oby84MzArdCo0LjEpKi4xNSxGPShvLHQpPT5qW29dWzBdK3Qscmk9e1tGKCJsaXBzT3V0Iiw3KV06Ljc1LFtGKCJsaXBzT3V0Iiw4KV06MSxbRigibGlwc091dCIsOSldOjEsW0YoImxpcHNPdXQiLDEwKV06MSxbRigibGlwc091dCIsMTEpXTouNzUsW0YoImxpcHNJbiIsNyldOi44LFtGKCJsaXBzSW4iLDgpXToxLFtGKCJsaXBzSW4iLDkpXToxLFtGKCJsaXBzSW4iLDEwKV06MSxbRigibGlwc0luIiwxMSldOi44LFtGKCJvdXRsaW5lIiw5KV06Ljk1LFtGKCJvdXRsaW5lIiw4KV06LjksW0YoIm91dGxpbmUiLDEwKV06LjksW0YoIm91dGxpbmUiLDcpXTouNjUsW0YoIm91dGxpbmUiLDExKV06LjY1LFtGKCJvdXRsaW5lIiw2KV06LjMsW0YoIm91dGxpbmUiLDEyKV06LjN9O2Z1bmN0aW9uIEVzKG8pe2xldCB0PV9lKG8saWksMTIwKSxlPU1hdGgubWluKDEsLjE2K19lKG8sbmksNDUwKSkscz1fZShvLGFpLDE2MCksaT1NYXRoLnNpbihvLzU4KSouNStNYXRoLnNpbihvLzkxKzEpKi4zNStNYXRoLnNpbihvLzM3KzIpKi4yNSxuPUdlKG8sWzg1MDAsMTAyMDBdLDIwMCkqKC41NSsuMzUqTWF0aC5zaW4oby82MikpLHI9TWF0aC5tYXgodCpNYXRoLm1heCgwLC40MitpKi42MiksbiksYT10Kk1hdGgubWF4KDAsTWF0aC5zaW4oby8xNDMrLjcpKSouOCooMS1lKi43KSxsPTA7Zm9yKGxldCB5IG9mIGhpKWw9TWF0aC5tYXgobCx6dCgxLU1hdGguYWJzKG8teSkvMTE1KSoxLjE1KTtsPU1hdGgubWluKDEsbCk7bGV0IGg9b2kucmVkdWNlKCh5LG0pPT55K0dlKG8sbSkqTWF0aC5zaW4oKG8tbVswXSkvMTE4KSwwKSxjPS4zNSsuNjUqdCxmPS4xNypkdChvLDEpKmMrLjA1KmUsZD0uMDcqZHQobyw1KSpjK2gqLjA4NS1uKi4xLHU9LjA2KmR0KG8sOSkqYytlKi4wNDUscD16dCgoby0oV2VbMF0tNzAwKSkvOTAwKSt6dCgoV2VbMV0rNzAwLW8pLzkwMCkqKG8+V2VbMV0/MTowKSxnPW5ldyBGbG9hdDMyQXJyYXkoeioyKSx3PVtbImV5ZUEiLC0xXSxbImV5ZUIiLDFdXTtmb3IobGV0IHk9MDt5PHo7eSsrKXtsZXRbbSxrLE1dPVZlW3ldO2lmKGstPShyaVt5XT8/MCkqcioxLjkseT49ai5saXBzT3V0WzBdJiZ5PGoubGlwc0luWzFdKXtsZXQgcT1NYXRoLm1pbigxLE1hdGguYWJzKG0pLzIuNCksXz1NYXRoLnNpZ24obSk7bSs9XypxKihlKi44NS1hKi45NS1yKi4xNSksays9cSoqMiplKi43NS0oMS1xKSplKi4xMixNKz1hKi41fXk+PWouYnJvd0FbMF0mJnk8ai5icm93QlsxXSYmKGsrPXMqLjc1K2UqLjA4KTtmb3IobGV0W3Fdb2Ygdyl7bGV0W19dPWpbcV0sVz15LV87Vz49MSYmVzw9MyYmKGsrPShWZVtfKyhXPT09MT83Olc9PT0yPzY6NSldWzFdLWspKk1hdGgubWluKDEsbCtlKi4yMikrcyouMTIpLFc+PTUmJlc8PTcmJihrKz1lKi4xNCooMS1sKSl9eT49ai5pcmlzWzBdJiYobSs9LjEyKmR0KG8sMykqKDEtdCouNSksays9LjA1KmR0KG8sNykpO2xldCBBPW0qTWF0aC5jb3MoZikrTSpNYXRoLnNpbihmKSxTPS1tKk1hdGguc2luKGYpK00qTWF0aC5jb3MoZiksQz1rKk1hdGguY29zKGQpK1MqTWF0aC5zaW4oZCk7Uz0taypNYXRoLnNpbihkKStTKk1hdGguY29zKGQpO2xldCBFPUEqTWF0aC5jb3ModSktQypNYXRoLnNpbih1KSxSPUEqTWF0aC5zaW4odSkrQypNYXRoLmNvcyh1KSxMPTYwLyg2MC1TKTtnW3kqMl09LjY2NytFKi4wMjE1KkwrLjAxMipkdChvLDEyKSpjK3AqLjM0LGdbeSoyKzFdPS40Mi1SKi4wMjE1KkwrLjAwNipkdChvLDE1KSpjK3AqLjA1fXJldHVybntwb2ludHM6Zyx0YWxraW5nOnQ+LjN9fXZhciBsaT1FcygxNWUzKS5wb2ludHMsY2k9e25vbmU6Im5vIGhhaXIiLHdyYXA6ImhlYWR3cmFwIixzaG9ydDoic2hvcnQgaGFpciIsbG9uZzoibG9uZyBoYWlyIn07ZnVuY3Rpb24gVHMobyx0LGUpe2xldCBzPXt9LGk9IiIsbj0oYSxsKT0+e2EudHlwZT0iYnV0dG9uIixhLm9uY2xpY2s9bH07Zm9yKGxldCBhIG9mIGRzKXtsZXQgbD1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJidXR0b24iKSxoPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImNhbnZhcyIpO2wuY2xhc3NOYW1lPSJoZWFkIixsLmRhdGFzZXQuaGFpcj1hLGgud2lkdGg9aC5oZWlnaHQ9MTY4LGwuYXBwZW5kKGgpLGwuc2V0QXR0cmlidXRlKCJhcmlhLWxhYmVsIixjaVthXT8/YSksbihsLCgpPT5lKHtoYWlyOmF9KSksby5hcHBlbmQobCl9RnQuZm9yRWFjaCgoYSxsKT0+e2xldCBoPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImJ1dHRvbiIpO2guY2xhc3NOYW1lPSJ0b25lIixoLnN0eWxlLmJhY2tncm91bmQ9YSxoLmRhdGFzZXQuc2tpbj1sLGguc2V0QXR0cmlidXRlKCJhcmlhLWxhYmVsIixgc2tpbiAke2wrMX0gb2YgJHtGdC5sZW5ndGh9YCksbihoLCgpPT5lKHtza2luOmx9KSksdC5hcHBlbmQoaCl9KTtsZXQgcj1bImdsYXNzZXMiLCJiZWFyZCJdLm1hcChhPT57bGV0IGw9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiYnV0dG9uIik7cmV0dXJuIGwuY2xhc3NOYW1lPSJjaGlwIixsLmRhdGFzZXQucGFydD1hLGwudGV4dENvbnRlbnQ9YSxuKGwsKCk9PmUoe1thXTohc1thXX0pKSx0LmFwcGVuZChsKSxsfSk7cmV0dXJuIGE9PntzPWE7Zm9yKGxldCBoIG9mIG8uY2hpbGRyZW4paC5zZXRBdHRyaWJ1dGUoImFyaWEtcHJlc3NlZCIsaC5kYXRhc2V0LmhhaXI9PT1zLmhhaXIpO2ZvcihsZXQgaCBvZiB0LnF1ZXJ5U2VsZWN0b3JBbGwoIi50b25lIikpaC5zZXRBdHRyaWJ1dGUoImFyaWEtcHJlc3NlZCIsTnVtYmVyKGguZGF0YXNldC5za2luKT09PXMuc2tpbik7Zm9yKGxldCBoIG9mIHIpaC5zZXRBdHRyaWJ1dGUoImFyaWEtcHJlc3NlZCIsISFzW2guZGF0YXNldC5wYXJ0XSk7bGV0IGw9SlNPTi5zdHJpbmdpZnkoW3Muc2tpbixzLmdsYXNzZXMscy5iZWFyZF0pO2lmKGwhPT1pKXtpPWw7Zm9yKGxldCBoIG9mIG8uY2hpbGRyZW4pe2xldCBjPW5ldyBIKHsuLi5zLGhhaXI6aC5kYXRhc2V0LmhhaXJ9KSxmPWguZmlyc3RDaGlsZC5nZXRDb250ZXh0KCIyZCIpO2MudXBkYXRlKHtsZXZlbDoiZmFjZSIsZmFjZTpsaSxicmVhdGg6bnVsbCxiZWF0Om51bGwsaGVhcnRLbm93bjohMX0sNWUzKSxmLnNldFRyYW5zZm9ybSgxLDAsMCwxLDAsMCksZi5jbGVhclJlY3QoMCwwLDE2OCwxNjgpLGMuZmxvb3I9Wy44LDEuMV0sYy5zZWF0PSgpPT4oe1M6MTAwLG94Ojg0LG95OjkwfSksYy5kcmF3KGYsMTY4LDE2OCl9fX19dmFyIHJlPXtmYWNlOjEzMDAsdm9pY2U6MTUwMCxicmVhdGg6MjkwMCxwdWxzZTo0NTAwfSxmaT0zODAwLFNzPTEwNTAwLGxlPWNsYXNze2l0ZW1zPVtdO2RlbGF5PTA7cGxheVQ9LTEvMDtuZXdlc3Q9LTEvMDthZGQodCxlKXt0aGlzLml0ZW1zLnB1c2goe3QsdmFsdWU6ZX0pLHRoaXMubmV3ZXN0PU1hdGgubWF4KHRoaXMubmV3ZXN0LHQpfWFycml2ZWQodCxlKXt0aGlzLmRlbGF5PU1hdGgubWF4KGUtdCs0MCx0aGlzLmRlbGF5Ki45ODUpfWNsZWFyKCl7dGhpcy5pdGVtcz1bXSx0aGlzLmRlbGF5PTB9YWR2YW5jZSh0KXtmb3IodGhpcy5wbGF5VD1NYXRoLm1heCh0aGlzLnBsYXlULHQtdGhpcy5kZWxheSk7dGhpcy5pdGVtcy5sZW5ndGg+MSYmdGhpcy5pdGVtc1sxXS50PD10aGlzLnBsYXlUOyl0aGlzLml0ZW1zLnNoaWZ0KCk7cmV0dXJuIHRoaXMucGxheVR9fSxJcz0xNTAwLGNlPWNsYXNze21zPTA7cmVjZW50PVtdO2Fycml2ZWQodCxlKXt0aGlzLnJlY2VudD10aGlzLnJlY2VudC5maWx0ZXIocz0+ZT49cy5ub3cmJmUtcy5ub3c8M2UzKSwhdGhpcy5yZWNlbnQubGVuZ3RoJiZ0PElzJiYodGhpcy5tcz0wKSx0PElzJiZ0aGlzLnJlY2VudC5wdXNoKHtsYXRlOnQsbm93OmV9KSx0aGlzLm1zPU1hdGgubWF4KHRoaXMubXMqLjk1LC4uLnRoaXMucmVjZW50Lm1hcChzPT5zLmxhdGUpKX19LHR0PWNsYXNze2RlY29kZXI9bmV3IHh0O2ZhY2U9bmV3IGxlO2JyZWF0aD1uZXcgbGU7YmVhdHM9W107aGVhcmQ9W107dm9pY2VMYWc9bmV3IGNlO3ZvaWNlTmV3ZXN0PS0xLzA7cHVsc2VEZWxheT0wO3B1bHNlTmV3ZXN0PS0xLzA7ZmFjZUxhZz1uZXcgY2U7b2Zmc2V0PTEvMDtsb3c9MS8wO2xvd0Zyb209bnVsbDtmYWNlQXQ9MDticmVhdGhBdD0wO3B1bHNlQXQ9MDtoZWFyZFQ9bnVsbDtwcmVzZW50PW51bGw7c3RlYWR5PSExO3RhbGtpbmc9ITE7aGVhcnRIaWRkZW49ITE7cGFja2V0cz0wO3Nsb3c9ITE7c2hvd249IndhaXRpbmciO2FjY2VwdCh0LGUpe2xldCBzPXRoaXMuZGVjb2Rlci5kZWNvZGUodCk7aWYoIXMpcmV0dXJuO3RoaXMucGFja2V0cysrLHRoaXMub2Zmc2V0PU1hdGgubWluKHRoaXMub2Zmc2V0LGUtcy50KSx0aGlzLmxvdz1NYXRoLm1pbih0aGlzLmxvdyxlLXMudCksdGhpcy5sb3dGcm9tPz89ZSwoZTx0aGlzLmxvd0Zyb218fGUtdGhpcy5sb3dGcm9tPjEyZTMpJiYodGhpcy5sb3ctdGhpcy5vZmZzZXQ+M2UzJiYodGhpcy5vZmZzZXQ9dGhpcy5sb3cpLHRoaXMubG93PTEvMCx0aGlzLmxvd0Zyb209ZSk7bGV0IGk9ZS10aGlzLm9mZnNldDtpZihzLmtpbmQ9PT1PLnN0YXR1cyl7dGhpcy5oZWFydEhpZGRlbj1zLmhlYXJ0SGlkZGVuLHMucHJlc2VudCE9PXRoaXMucHJlc2VudCYmdGhpcy5zdG9wRXZlcnl0aGluZygpLHRoaXMucHJlc2VudD1zLnByZXNlbnQsdGhpcy5zbG93PSExLHMucHJlc2VudCYmKHRoaXMuc2VlblQ9dGhpcy5oZWFyZFQ9TWF0aC5tYXgodGhpcy5oZWFyZFQ/PzAscy50KSksdGhpcy5zZWVuVD8/PXMudDtyZXR1cm59aWYocy5raW5kPT09Ty52b2ljZSl7dGhpcy52b2ljZU5ld2VzdD1zLnQrcy5waWVjZXMubGVuZ3RoKlYsdGhpcy52b2ljZUxhZy5hcnJpdmVkKGktcy50KzYwLGUpLHRoaXMuaGVhcmQucHVzaCh7dDpzLnQscGllY2VzOnMucGllY2VzfSksdGhpcy5oZWFyZC5sZW5ndGg+NTAmJnRoaXMuaGVhcmQuc2hpZnQoKSx0aGlzLmhlYXJkVD1NYXRoLm1heCh0aGlzLmhlYXJkVD8/MCxzLnQpO3JldHVybn1pZighKHRoaXMucHJlc2VudD09PSExJiZzLnQ8PXRoaXMuYXdheVQpKWlmKHRoaXMucHJlc2VudD0hMCx0aGlzLnNlZW5UPXMudCx0aGlzLmhlYXJkVD1NYXRoLm1heCh0aGlzLmhlYXJkVD8/MCxzLnQpLHMua2luZD09PU8uZmFjZSl7bGV0IG49cy50LShzLmZyYW1lcy5sZW5ndGgtMSkqcy5zdGVwO3RoaXMuZmFjZUxhZy5hcnJpdmVkKGktKG4tcy5zdGVwKSs0MCxlKSx0aGlzLmZhY2UuZGVsYXk9dGhpcy5mYWNlTGFnLm1zLHMuZnJhbWVzLmZvckVhY2goKHIsYSk9PnRoaXMuZmFjZS5hZGQobithKnMuc3RlcCxyKSksdGhpcy50YWxraW5nPXMudGFsa2luZyx0aGlzLmZhY2VBdD1lfWVsc2UgaWYocy5raW5kPT09Ty5icmVhdGgpe2xldCBuPXMudC0ocy52YWx1ZXMubGVuZ3RoLTEpKkF0O3RoaXMuYnJlYXRoLmFycml2ZWQobi1BdCxpKSxzLnZhbHVlcy5mb3JFYWNoKChyLGEpPT50aGlzLmJyZWF0aC5hZGQobithKkF0LHIpKSx0aGlzLnN0ZWFkeT1zLnN0ZWFkeSx0aGlzLmJyZWF0aEF0PWV9ZWxzZSBzLmtpbmQ9PT1PLnB1bHNlJiYodGhpcy5oZWFydEhpZGRlbj1zLmhlYXJ0SGlkZGVuLHRoaXMucHVsc2VEZWxheT1NYXRoLm1heCh0aGlzLnB1bHNlRGVsYXkqLjksaS0ocy5iZWF0c1swXT8/cy50KSs2MCksdGhpcy5wdWxzZUF0PWUsdGhpcy5wdWxzZU5ld2VzdD1zLnQsdGhpcy5zbG93PXMuc2xvdyx0aGlzLmJlYXRzLnB1c2goLi4ucy5iZWF0cykpfXN0b3BFdmVyeXRoaW5nKCl7dGhpcy5hd2F5VD10aGlzLnNlZW5UPz90aGlzLmhlYXJkVD8/MCx0aGlzLmZhY2UuY2xlYXIoKSx0aGlzLmJyZWF0aC5jbGVhcigpLHRoaXMuYmVhdHM9W10sdGhpcy5wdWxzZURlbGF5PTAsdGhpcy5wdWxzZU5ld2VzdD0tMS8wLHRoaXMuZmFjZS5uZXdlc3Q9dGhpcy5icmVhdGgubmV3ZXN0PS0xLzAsdGhpcy5zdGVhZHk9ITEsdGhpcy50YWxraW5nPSExfWdldCB2b2ljZURlbGF5KCl7cmV0dXJuIHRoaXMudm9pY2VMYWcubXN9dGFrZVZvaWNlKHQpe2xldCBlPXRoaXMuaGVhcmQubWFwKHM9Pih7Li4ucyx3YWl0OnMudCt0aGlzLnZvaWNlRGVsYXktKHQtdGhpcy5vZmZzZXQpfSkpO3JldHVybiB0aGlzLmhlYXJkPVtdLGV9bG9vayh0KXtsZXQgZT10LXRoaXMub2Zmc2V0LHM9bD0+ZS1sLGk9e2ZhY2U6cyh0aGlzLmZhY2UubmV3ZXN0KTxyZS5mYWNlLHZvaWNlOnModGhpcy52b2ljZU5ld2VzdCk8cmUudm9pY2UsYnJlYXRoOnModGhpcy5icmVhdGgubmV3ZXN0KTxyZS5icmVhdGgscHVsc2U6cyh0aGlzLnB1bHNlTmV3ZXN0KTwodGhpcy5zbG93P1NzOnJlLnB1bHNlKX07dGhpcy5mYWNlLmRlbGF5PWkudm9pY2U/TWF0aC5tYXgodGhpcy5mYWNlTGFnLm1zLHRoaXMudm9pY2VEZWxheSk6dGhpcy5mYWNlTGFnLm1zO2xldCBuPSJ3YWl0aW5nIixyPSExO2lmKHRoaXMuaGVhcmRUIT09bnVsbCl7bj10aGlzLnByZXNlbnQ9PT0hMT8iYXdheSI6cyh0aGlzLmhlYXJkVCk+KHRoaXMuc2xvdz9TczpmaSk/InNpbGVudCI6aS5mYWNlPyJmYWNlIjppLmJyZWF0aD8iYnJlYXRoIjoicHVsc2UiO2xldCBsPXtmYWNlOnRoaXMuZmFjZS5uZXdlc3QsYnJlYXRoOnRoaXMuYnJlYXRoLm5ld2VzdH1bdGhpcy5zaG93bl0saD1uPT09InB1bHNlInx8bj09PSJicmVhdGgiJiZ0aGlzLnNob3duPT09ImZhY2UiLGM9KG49PT0icHVsc2UiP3RoaXMucHVsc2VBdDp0aGlzLmJyZWF0aEF0KS0odGhpcy5zaG93bj09PSJmYWNlIj90aGlzLmZhY2VBdDp0aGlzLmJyZWF0aEF0KTtoJiZsPi0xLzAmJnRoaXMuaGVhcmRULWw8OTAwJiZjPDcwMCYmKG49dGhpcy5zaG93bixyPSEwKSxuPT09InB1bHNlIiYmdGhpcy5zbG93JiZzKHRoaXMuaGVhcmRUKT42NTAwJiYocj0hMCl9dGhpcy5zaG93bj1uO2xldCBhPW49PT0iYXdheSJ8fG49PT0ic2lsZW50Inx8bj09PSJ3YWl0aW5nIjtyZXR1cm57bGV2ZWw6bixsYXllcnM6aSxoZWxkOnIsZmFjZTphfHwhaS5mYWNlP251bGw6Q3ModGhpcy5mYWNlLGUpLGJyZWF0aDphfHwhaS5icmVhdGh8fCF0aGlzLnN0ZWFkeT9udWxsOkNzKHRoaXMuYnJlYXRoLGUpLGJlYXQ6YT9udWxsOnRoaXMuYmVhdEFnZShlKSxoZWFydEtub3duOiFhJiYhdGhpcy5oZWFydEhpZGRlbiYmdGhpcy5iZWF0cy5sZW5ndGg+MCx0YWxraW5nOiFhJiZpLmZhY2UmJnRoaXMudGFsa2luZyxzZWVuQWdvOnRoaXMuc2VlblQ9PT12b2lkIDA/bnVsbDpNYXRoLm1heCgwLHModGhpcy5zZWVuVCkpLGhlYXJkQWdvOnRoaXMuaGVhcmRUPT09bnVsbD9udWxsOk1hdGgubWF4KDAscyh0aGlzLmhlYXJkVCkpfX1iZWF0QWdlKHQpe2xldCBlPXQtdGhpcy5wdWxzZURlbGF5O2Zvcig7dGhpcy5iZWF0cy5sZW5ndGg+MSYmdGhpcy5iZWF0c1sxXTw9ZTspdGhpcy5iZWF0cy5zaGlmdCgpO2xldCBzPWUtdGhpcy5iZWF0c1swXTtyZXR1cm4gcz49MCYmczwyNTAwP3M6bnVsbH19LEV0PWNsYXNze3NpbmNlPW51bGw7ZG9uZT0hMTtlYXNlKHQsZSl7cmV0dXJuIHRoaXMuZG9uZXx8dC5sZXZlbD09PSJ3YWl0aW5nIj90Oih0aGlzLnNpbmNlPz89ZSx0LmxldmVsPT09ImZhY2UifHx0LmxldmVsPT09ImF3YXkifHxlLXRoaXMuc2luY2U+MjYwMD8odGhpcy5kb25lPSEwLHQpOnsuLi50LGxldmVsOiJ3YWl0aW5nIixvcGVuaW5nOiEwLGZhY2U6bnVsbCxicmVhdGg6bnVsbCxiZWF0Om51bGwsaGVhcnRLbm93bjohMX0pfX07ZnVuY3Rpb24gQ3Mobyx0KXtsZXQgZT1vLmFkdmFuY2UodCksW3MsaV09by5pdGVtcztpZighcylyZXR1cm4gbnVsbDtpZighaXx8ZTw9cy50KXJldHVybiBzLnZhbHVlO2xldCBuPU1hdGgubWluKDEsKGUtcy50KS8oaS50LXMudCkpO3JldHVybiB0eXBlb2Ygcy52YWx1ZT09Im51bWJlciI/cy52YWx1ZSsoaS52YWx1ZS1zLnZhbHVlKSpuOnMudmFsdWUubWFwKChyLGEpPT5yKyhpLnZhbHVlW2FdLXIpKm4pfXZhciBEcz17bG9hZGVyOiJsb2FkZXIuanMiLG1vZGVsOiJmYWNlLnRhc2siLHdhc206ImZhY2Uud2FzbSJ9O2FzeW5jIGZ1bmN0aW9uIExzKG8pe2lmKG5hdmlnYXRvci5jb25uZWN0aW9uPy5zYXZlRGF0YSlyZXR1cm4hMTt0cnl7Zm9yKGxldCB0IG9mWyJ3b3JrZXIuanMiLC4uLk9iamVjdC52YWx1ZXMoRHMpXSlhd2FpdChhd2FpdCBmZXRjaChgL2ZhY2UvJHt0fWAse3NpZ25hbDpvLHByaW9yaXR5OiJsb3cifSkpLmFycmF5QnVmZmVyKCk7cmV0dXJuITB9Y2F0Y2h7cmV0dXJuITF9fXZhciBmZT1jbGFzc3tzdGF0ZT0ib2ZmIjtnb3Q9e307ZXZlcnk9NjY7dG9vaz02MDtyYXRlPTEwO3RpbWVzPVtdO3N0b3BwZWQ9ITA7Y29uc3RydWN0b3IodCxlLHM9KCk9Pnt9KXt0aGlzLnZpZGVvPXQsdGhpcy5vbkZhY2U9ZSx0aGlzLm9uU3RhdGU9c310dXJuKHQpe3RoaXMuc3RhdGUhPT10JiYodGhpcy5zdGF0ZT10LHRoaXMub25TdGF0ZSh0KSl9YXN5bmMgbG9hZCgpe2lmKHRoaXMuc3RhdGUhPT0ib2ZmInx8IWdsb2JhbFRoaXMuV29ya2VyfHwhZ2xvYmFsVGhpcy5PZmZzY3JlZW5DYW52YXN8fCFnbG9iYWxUaGlzLmNyZWF0ZUltYWdlQml0bWFwKXJldHVybjt0aGlzLnR1cm4oImxvYWRpbmciKTtsZXQgdD10aGlzLmZldGNoaW5nPW5ldyBBYm9ydENvbnRyb2xsZXI7dHJ5e2ZvcihsZXRbcyxpXW9mIE9iamVjdC5lbnRyaWVzKERzKSl0aGlzLmdvdFtzXT8/PWF3YWl0KGF3YWl0IGZldGNoKGAvZmFjZS8ke2l9YCx7c2lnbmFsOnQuc2lnbmFsLHByaW9yaXR5OiJsb3cifSkudGhlbihuPT57aWYoIW4ub2spdGhyb3cgbmV3IEVycm9yKGAke2l9ICR7bi5zdGF0dXN9YCk7cmV0dXJuIG59KSkuYXJyYXlCdWZmZXIoKX1jYXRjaChzKXt0aGlzLnR1cm4oIm9mZiIpLHMubmFtZSE9PSJBYm9ydEVycm9yIiYmKGNvbnNvbGUud2FybigidHJhY2tlciIscyksdGhpcy5zb3JyeT0odGhpcy5zb3JyeT8/MCkrMSk7cmV0dXJufWxldCBlPShzLGkpPT5VUkwuY3JlYXRlT2JqZWN0VVJMKG5ldyBCbG9iKFtzXSx7dHlwZTppfSkpO3RoaXMud29ya2VyPW5ldyBXb3JrZXIoIi9mYWNlL3dvcmtlci5qcyIse3R5cGU6Im1vZHVsZSJ9KSx0aGlzLndvcmtlci5vbmVycm9yPXM9Pntjb25zb2xlLndhcm4oInRyYWNrZXIiLHMubWVzc2FnZSksdGhpcy50dXJuKCJmYWlsZWQiKX0sdGhpcy53b3JrZXIub25tZXNzYWdlPSh7ZGF0YTpzfSk9PntpZihzLmZhaWxlZCl7Y29uc29sZS53YXJuKCJ0cmFja2VyIixzLmZhaWxlZCksdGhpcy5idXN5PSExLCgrK3RoaXMuYmFkPjV8fHRoaXMuc3RhdGUhPT0icmVhZHkiKSYmdGhpcy50dXJuKCJmYWlsZWQiKTtyZXR1cm59aWYocy5yZWFkeSlyZXR1cm4gdGhpcy5nb3Q9e30sdGhpcy50dXJuKCJyZWFkeSIpLHRoaXMubmV4dCgwKTtsZXQgaT1wZXJmb3JtYW5jZS5ub3coKTt0aGlzLmJ1c3k9ITEsdGhpcy5iYWQ9MCx0aGlzLnRvb2s9dGhpcy50b29rKi45KyhpLXRoaXMuc2VudEF0KSouMSx0aGlzLnRpbWVzLnB1c2goaSksdGhpcy50aW1lcy5sZW5ndGg+MTImJnRoaXMudGltZXMuc2hpZnQoKSx0aGlzLnRpbWVzLmxlbmd0aD41JiYodGhpcy5yYXRlPSh0aGlzLnRpbWVzLmxlbmd0aC0xKSoxZTMvKGktdGhpcy50aW1lc1swXSkpLHRoaXMuc3RvcHBlZHx8dGhpcy5vbkZhY2Uocy5hdCxzLnBvaW50cyksdGhpcy5uZXh0KE1hdGgubWF4KDQsdGhpcy5ldmVyeS0oaS10aGlzLnNlbnRBdCkpKX0sdGhpcy53b3JrZXIucG9zdE1lc3NhZ2Uoe3N0YXJ0OiEwLGxvYWRlcjplKHRoaXMuZ290LmxvYWRlciwidGV4dC9qYXZhc2NyaXB0Iiksd2FzbTplKHRoaXMuZ290Lndhc20sImFwcGxpY2F0aW9uL3dhc20iKSxtb2RlbDpuZXcgVWludDhBcnJheSh0aGlzLmdvdC5tb2RlbCl9KX1wYXVzZSgpe3RoaXMuc3RhdGU9PT0ibG9hZGluZyImJnRoaXMuZmV0Y2hpbmc/LmFib3J0KCl9YmFkPTA7c3RhbXA9MDtzZWVuPS0xO3N0YXJ0KCl7dGhpcy5zdG9wcGVkPSExLHRoaXMudGltZXM9W10sdGhpcy5uZXh0KDApfXN0b3AoKXt0aGlzLnN0b3BwZWQ9ITB9bmV4dCh0KXtjbGVhclRpbWVvdXQodGhpcy50aW1lciksdGhpcy5zdGF0ZT09PSJyZWFkeSImJiF0aGlzLnN0b3BwZWQmJih0aGlzLnRpbWVyPXNldFRpbWVvdXQoKCk9PnRoaXMudGFrZSgpLHQpKX1hc3luYyB0YWtlKCl7bGV0IHQ9dGhpcy52aWRlbztpZih0aGlzLmJ1c3l8fHRoaXMuc3RvcHBlZClyZXR1cm47aWYodC5yZWFkeVN0YXRlPDJ8fCF0LnZpZGVvV2lkdGh8fHQuY3VycmVudFRpbWU9PT10aGlzLnNlZW4pcmV0dXJuIHRoaXMubmV4dCgzMCk7dGhpcy5zZWVuPXQuY3VycmVudFRpbWUsdGhpcy5idXN5PSEwLHRoaXMuc2VudEF0PXBlcmZvcm1hbmNlLm5vdygpO2xldCBlPURhdGUubm93KCk7dHJ5e2xldCBzPU1hdGgubWluKDEsNDgwL01hdGgubWF4KHQudmlkZW9XaWR0aCx0LnZpZGVvSGVpZ2h0KSksaT1hd2FpdCBjcmVhdGVJbWFnZUJpdG1hcCh0LHtyZXNpemVXaWR0aDpNYXRoLnJvdW5kKHQudmlkZW9XaWR0aCpzKSxyZXNpemVIZWlnaHQ6TWF0aC5yb3VuZCh0LnZpZGVvSGVpZ2h0KnMpfSkuY2F0Y2goKCk9PmNyZWF0ZUltYWdlQml0bWFwKHQpKTt0aGlzLnN0YW1wPU1hdGgubWF4KHRoaXMuc3RhbXArMSxNYXRoLnJvdW5kKHRoaXMuc2VudEF0KSksdGhpcy53b3JrZXIucG9zdE1lc3NhZ2Uoe2ltYWdlOmksYXQ6ZSxzdGFtcDp0aGlzLnN0YW1wfSxbaV0pfWNhdGNoe3RoaXMuYnVzeT0hMSx0aGlzLm5leHQoMjAwKX19fTt2YXIgTnM9e2ljZVNlcnZlcnM6W3t1cmxzOiJzdHVuOnN0dW4uY2xvdWRmbGFyZS5jb206MzQ3OCJ9XX0sZGU9OTAsT3M9OTAwLGRpPVtbMTIwMCwxMTBdLFs0NTAwLDMzMF1dLHVpPW89Pm9bMF09PT01JiZvWzFdJjQsdWU9Y2xhc3N7d2FudGVkPSEwO2NhcD0xLzA7bGluZT0iZmFjZSI7c2VuZGluZz0hMTtyZXN0VW50aWw9MDt3YWl0PTVlMztzdGFydGVkQXQ9MDtiYWRTaW5jZT0wO3NlZW49ITE7a2Jwcz0wO2NvbnN0cnVjdG9yKHQsZSxzLGkpe3RoaXMudHJhY2s9dCx0aGlzLnNheT1lLHRoaXMucG9zdD1pLHMmJmp0LmFibGUmJih0aGlzLmZpbG09bmV3IGp0KHMsaSkpLHRoaXMudGltZXI9c2V0SW50ZXJ2YWwoKCk9PnRoaXMudGljaygpLDUwMCl9dHJpcHM9bmV3IE1hcDt0dXJuPTA7YW5zd2Vycz0wO3RyaXAodCl7cmV0dXJuIG5ldyBQcm9taXNlKGU9PntsZXQgcz02ZTQrKHRoaXMudHVybj0odGhpcy50dXJuKzEpJTVlMyksaT1jcnlwdG8uZ2V0UmFuZG9tVmFsdWVzKG5ldyBVaW50OEFycmF5KDYrdCkpLG49cGVyZm9ybWFuY2Uubm93KCk7aS5zZXQoWzUsNCxzPj44LHMmMjU1LDAsMV0pO2xldCByPWw9PntjbGVhclRpbWVvdXQoYSksdGhpcy50cmlwcy5kZWxldGUocyksZShsKX0sYT1zZXRUaW1lb3V0KCgpPT5yKDEvMCksM2UzKTt0aGlzLnRyaXBzLnNldChzLCgpPT57dGhpcy5hbnN3ZXJzKysscihwZXJmb3JtYW5jZS5ub3coKS1uKX0pLHRoaXMucG9zdChpKX0pfWdvdCh0KXtsZXQgZT10WzFdPDw4fHRbMl0scz10aGlzLnRyaXBzLmdldChlKTtzP3MoKTp0aGlzLmZpbG0/LmdvdCh0KX1hc3luYyByb29teSgpe2lmKCF0aGlzLnBvc3QpcmV0dXJuITA7bGV0IHQ9YXdhaXQgdGhpcy50cmlwKDIpO2lmKHQ9PT0xLzApcmV0dXJuIXRoaXMuYW5zd2Vyczt0aGlzLnNtYWxscz1bLi4udGhpcy5zbWFsbHM/P1tdLHRdLnNsaWNlKC0zKTtsZXQgZT1NYXRoLm1pbiguLi50aGlzLnNtYWxscyk7Zm9yKGxldFtzLGldb2YgZGkpaWYoYXdhaXQgdGhpcy50cmlwKHMpLWU+aSlyZXR1cm4hMTtyZXR1cm4hMH1iZWdpbigpe3JldHVybiB0aGlzLmNsb3NlKCksdGhpcy5yZXN0VW50aWw9MCx0aGlzLndhaXQ9NWUzLHRoaXMuZ2FwPTkwMCx0aGlzLmVhZ2VyPXRoaXMucGFya2VkPSEwLHRoaXMuYXBwbHkoKX1hc3luYyByZXRyeSgpe2lmKHRoaXMuYXNraW5nKXJldHVybjt0aGlzLmFza2luZz0hMDtsZXQgdD1hd2FpdCB0aGlzLnJvb215KCk7aWYodGhpcy5hc2tpbmc9ITEsISghdGhpcy5wYXJrZWR8fCEodGhpcy5lYWdlcnx8dGhpcy5hbGxvd2VkKSkpe2lmKHQpcmV0dXJuIHRoaXMub3BlbigpO3RoaXMuZWFnZXI9ITEsdGhpcy5yZXN0VW50aWw9RGF0ZS5ub3coKSt0aGlzLmdhcCx0aGlzLmdhcD1NYXRoLm1pbig5ZTMsTWF0aC5tYXgoM2UzLHRoaXMuZ2FwKjEuMykpfX1hc3luYyBvcGVuKCl7dGhpcy5zdGFsZT0hMSx0aGlzLmJ5UmVsYXk9ITEsdGhpcy5jbG9zZSgpO2xldCB0PXRoaXMucGM9bmV3IFJUQ1BlZXJDb25uZWN0aW9uKE5zKTt0aGlzLmVhcmx5PVtdLHRoaXMudG9wPW51bGwsdGhpcy5zdGFydGVkQXQ9RGF0ZS5ub3coKSx0aGlzLmJhZFNpbmNlPTAsdGhpcy5zZWVuPSExLHRoaXMuc2VuZGluZz0hMSx0aGlzLmxhc3Q9bnVsbCx0Lm9uaWNlY2FuZGlkYXRlPSh7Y2FuZGlkYXRlOnN9KT0+e3MmJnRoaXMuc2F5KHtjYW5kaWRhdGU6cy50b0pTT04oKX0pfSx0Lm9uY29ubmVjdGlvbnN0YXRlY2hhbmdlPSgpPT57dD09PXRoaXMucGMmJih0LmNvbm5lY3Rpb25TdGF0ZT09PSJjb25uZWN0ZWQiP3RoaXMubGlua2VkKCk6dC5jb25uZWN0aW9uU3RhdGU9PT0iZmFpbGVkIiYmIXRoaXMuYnlSZWxheSYmKHRoaXMuZmlsbT90aGlzLmRldG91cigpOnRoaXMucmVzdCgpKSl9O2xldCBlPXQuYWRkVHJhbnNjZWl2ZXIodGhpcy50cmFjayx7ZGlyZWN0aW9uOiJzZW5kb25seSIsc2VuZEVuY29kaW5nczpbe21heEJpdHJhdGU6T3MqMWUzLG1heEZyYW1lcmF0ZToyNH1dfSk7dGhpcy5vdXQ9ZS5zZW5kZXIsYXdhaXQgdC5zZXRMb2NhbERlc2NyaXB0aW9uKCksdD09PXRoaXMucGMmJih0aGlzLnNheSh7c2RwOnQubG9jYWxEZXNjcmlwdGlvbi50b0pTT04oKX0pLHRoaXMudGljaygpKX1kZXRvdXIoKXt0aGlzLmJ5UmVsYXl8fCF0aGlzLmZpbG18fCh0aGlzLmJ5UmVsYXk9ITAsdGhpcy5zZW5kaW5nPSExLHRoaXMudG9wPW51bGwsdGhpcy5zdGFydGVkQXQ9RGF0ZS5ub3coKSx0aGlzLmJhZFNpbmNlPTAsdGhpcy5hcHBseSgpKX1saW5rZWQoKXt0aGlzLmJ5UmVsYXkmJih0aGlzLmZpbG0uc3RvcCgpLHRoaXMuYnlSZWxheT0hMSx0aGlzLnNlbmRpbmc9ITEsdGhpcy50b3A9bnVsbCx0aGlzLmFwcGx5KCkpfXBhcmsoKXt0aGlzLnNheSh7Z29uZTohMH0pLHRoaXMuY2xvc2UoKSx0aGlzLnBhcmtlZD0hMCx0aGlzLmVhZ2VyPSExLHRoaXMuZ2FwPTNlM31jbG9zZSgpe3RoaXMucGFya2VkPSExLHRoaXMubG93U2luY2U9MCx0aGlzLmZpbG0/LnN0b3AoKSx0aGlzLnBjPy5jbG9zZSgpLHRoaXMucGM9bnVsbCx0aGlzLnNlbmRpbmc9ITEsdGhpcy5rYnBzPTB9ZW5kKCl7Y2xlYXJJbnRlcnZhbCh0aGlzLnRpbWVyKSx0aGlzLmNsb3NlKCl9YXN5bmMgaGVhcih0KXtsZXQgZT10aGlzLnBjO2lmKGUpaWYodC5zZHApe2F3YWl0IGUuc2V0UmVtb3RlRGVzY3JpcHRpb24odC5zZHApO2ZvcihsZXQgcyBvZiB0aGlzLmVhcmx5LnNwbGljZSgwKSlhd2FpdCBlLmFkZEljZUNhbmRpZGF0ZShzKX1lbHNlIHQuY2FuZGlkYXRlP2UucmVtb3RlRGVzY3JpcHRpb24/YXdhaXQgZS5hZGRJY2VDYW5kaWRhdGUodC5jYW5kaWRhdGUpLmNhdGNoKCgpPT57fSk6dGhpcy5lYXJseS5wdXNoKHQuY2FuZGlkYXRlKToic2VlaW5nImluIHQmJih0aGlzLnNlZW49dC5zZWVpbmcpfXJlc3QoKXtsZXQgdD1EYXRlLm5vdygpO3Q8dGhpcy5yZXN0VW50aWx8fCh0aGlzLnJlc3RVbnRpbD10K3RoaXMud2FpdCx0aGlzLndhaXQ9TWF0aC5taW4odGhpcy53YWl0KjIsM2U0KSx0aGlzLmJhZFNpbmNlPTAsdGhpcy5zdGFsZT0hMCx0aGlzLnBjJiZ0aGlzLnNlbmRpbmcmJiF0aGlzLmJ5UmVsYXk/KHRoaXMuc2F5KHtwaWN0dXJlOiExfSksdGhpcy5wYXJrKCkpOnRoaXMuYXBwbHkoKSl9Z2V0IGFsbG93ZWQoKXtyZXR1cm4gdGhpcy53YW50ZWQmJnRoaXMuY2FwPj1kZSYmRGF0ZS5ub3coKT49dGhpcy5yZXN0VW50aWwmJnRoaXMubGluZT09PSJmYWNlIn1hc3luYyBhcHBseSgpe2lmKHRoaXMucGFya2VkKXt0aGlzLndhbnRlZCYmdGhpcy5jYXA+PWRlJiYodGhpcy5lYWdlcnx8dGhpcy5hbGxvd2VkKSYmYXdhaXQgdGhpcy5yZXRyeSgpO3JldHVybn1pZighdGhpcy5wY3x8IXRoaXMub3V0KXJldHVybjtsZXQgdD10aGlzLnNlbmRpbmc/dGhpcy53YW50ZWQmJnRoaXMuY2FwPj1kZSYmRGF0ZS5ub3coKT49dGhpcy5yZXN0VW50aWw6dGhpcy5hbGxvd2VkLGU9TWF0aC5yb3VuZChNYXRoLm1pbihPcyx0aGlzLmNhcCkpKjFlMztpZighKHQ9PT10aGlzLnNlbmRpbmcmJmU9PT10aGlzLnRvcCkpe2lmKHQmJiF0aGlzLnNlbmRpbmcmJnRoaXMuc3RhbGUmJiF0aGlzLmJ5UmVsYXkpcmV0dXJuIHRoaXMub3BlbigpO2lmKHQmJiF0aGlzLnNlbmRpbmcmJih0aGlzLnN0YXJ0ZWRBdD1EYXRlLm5vdygpKSx0IT09dGhpcy5zZW5kaW5nJiZ0aGlzLnNheSh7cGljdHVyZTp0fSksdGhpcy5zZW5kaW5nPXQsdGhpcy50b3A9ZSx0aGlzLmJ5UmVsYXkpe3Q/dGhpcy5maWxtLnN0YXJ0KGUvMWUzKTp0aGlzLmZpbG0uc3RvcCgpO3JldHVybn10cnl7bGV0IHM9dGhpcy5vdXQuZ2V0UGFyYW1ldGVycygpO2lmKCFzLmVuY29kaW5ncz8ubGVuZ3RoKXJldHVybjtzLmVuY29kaW5nc1swXS5hY3RpdmU9dCxzLmVuY29kaW5nc1swXS5tYXhCaXRyYXRlPWUscy5kZWdyYWRhdGlvblByZWZlcmVuY2U9ImJhbGFuY2VkIixhd2FpdCB0aGlzLm91dC5zZXRQYXJhbWV0ZXJzKHMpfWNhdGNoe3RoaXMudG9wPW51bGx9fX1hc3luYyB0aWNrKCl7YXdhaXQgdGhpcy5hcHBseSgpO2xldCB0PXRoaXMucGMsZT10JiYhdGhpcy5zZW5kaW5nJiZ0aGlzLmxpbmUhPT0iZmFjZSImJnRoaXMubGluZSE9PSJ2b2ljZSI7aWYodGhpcy5sb3dTaW5jZT1lP3RoaXMubG93U2luY2V8fERhdGUubm93KCk6MCxlJiZEYXRlLm5vdygpLXRoaXMubG93U2luY2U+MmUzKXJldHVybiB0aGlzLnBhcmsoKTtpZih0JiZ0aGlzLmZpbG0mJiF0aGlzLmJ5UmVsYXkmJnRoaXMud2FudGVkJiZEYXRlLm5vdygpLXRoaXMuc3RhcnRlZEF0PjIyMDAmJiFbImNvbm5lY3RlZCIsImRpc2Nvbm5lY3RlZCJdLmluY2x1ZGVzKHQuY29ubmVjdGlvblN0YXRlKSYmdGhpcy5kZXRvdXIoKSx0aGlzLmJ5UmVsYXkmJnRoaXMuc2VuZGluZyl7dGhpcy5rYnBzPXRoaXMuZmlsbS5rYnBzO2xldCBsPURhdGUubm93KCktdGhpcy5zdGFydGVkQXQ7bD42ZTMmJiF0aGlzLnNlZW4/dGhpcy5yZXN0KCk6dGhpcy5zZWVuJiZsPjJlNCYmKHRoaXMud2FpdD01ZTMpO3JldHVybn1pZighdHx8IXRoaXMuc2VuZGluZyl7dGhpcy5rYnBzPTA7cmV0dXJufWxldCBzPTEvMCxpPTAsbj1EYXRlLm5vdygpO2ZvcihsZXQgbCBvZihhd2FpdCB0LmdldFN0YXRzKCkpLnZhbHVlcygpKWwudHlwZT09PSJjYW5kaWRhdGUtcGFpciImJmwubm9taW5hdGVkJiZsLmF2YWlsYWJsZU91dGdvaW5nQml0cmF0ZSYmKHM9bC5hdmFpbGFibGVPdXRnb2luZ0JpdHJhdGUvMWUzKSxsLnR5cGU9PT0ib3V0Ym91bmQtcnRwIiYmKGkrPWwuYnl0ZXNTZW50LHRoaXMucmF0ZT1sLmZyYW1lc1BlclNlY29uZCx0aGlzLmxpbWl0PWwucXVhbGl0eUxpbWl0YXRpb25SZWFzb24sdGhpcy5oaWdoPWwuZnJhbWVIZWlnaHQpO3RoaXMubGFzdCYmKHRoaXMua2Jwcz0oaS10aGlzLmxhc3QuYnl0ZXMpKjgvTWF0aC5tYXgoMSxuLXRoaXMubGFzdC5ub3cpKSx0aGlzLmxhc3Q9e2J5dGVzOmksbm93Om59LHRoaXMucm9vbT1NYXRoLnJvdW5kKHMpO2xldCByPW4tdGhpcy5zdGFydGVkQXQ7cj4zNTAwJiZzPGRlfHxyPjVlMyYmIXRoaXMuc2Vlbj90aGlzLmJhZFNpbmNlP24tdGhpcy5iYWRTaW5jZT4xNDAwJiZ0aGlzLnJlc3QoKTp0aGlzLmJhZFNpbmNlPW46dGhpcy5iYWRTaW5jZT0wLHRoaXMuc2VlbiYmcj4yZTQmJih0aGlzLndhaXQ9NWUzKX19LHBlPWNsYXNze3Nob3dpbmc9ITE7dGltZXM9W107YWxsb3dlZD0hMDtnb29kU2luY2U9MDtwYz1udWxsO2NvbnN0cnVjdG9yKHQsZSxzKXt0aGlzLmVsPXQsdGhpcy5zYXk9ZSx0aGlzLmZpbG09bmV3IGhlKHMsaT0+eyF0aGlzLmFsbG93ZWR8fHRoaXMuZWwuc3JjT2JqZWN0PT09aXx8KHRoaXMuZWwuc3JjT2JqZWN0PWksdGhpcy5lbC5wbGF5KCkuY2F0Y2goKCk9Pnt9KSx0aGlzLndhdGNoKHRoaXMucGMpKX0pfXRha2UodCl7dWkodCk/dGhpcy5maWxtLnNlbmQoVWludDhBcnJheS5vZig2LHRbMl0sdFszXSkpOnRoaXMucGMmJnRoaXMuZmlsbS50YWtlKHQpfWFzeW5jIGhlYXIodCl7aWYodC5zZHApe3RoaXMuY2xvc2UoKTtsZXQgZT10aGlzLnBjPW5ldyBSVENQZWVyQ29ubmVjdGlvbihOcyk7aWYodGhpcy5lYXJseT1bXSx0aGlzLmFsbG93ZWQ9ITAsZS5vbmljZWNhbmRpZGF0ZT0oe2NhbmRpZGF0ZTpzfSk9PntzJiZ0aGlzLnNheSh7Y2FuZGlkYXRlOnMudG9KU09OKCl9KX0sZS5vbnRyYWNrPSh7dHJhY2s6cyxyZWNlaXZlcjppfSk9Pnt0cnl7aS5qaXR0ZXJCdWZmZXJUYXJnZXQ9MjAwfWNhdGNoe310aGlzLmVsLnNyY09iamVjdD1uZXcgTWVkaWFTdHJlYW0oW3NdKSx0aGlzLmVsLnBsYXkoKS5jYXRjaCgoKT0+e30pLHRoaXMud2F0Y2goZSl9LGF3YWl0IGUuc2V0UmVtb3RlRGVzY3JpcHRpb24odC5zZHApLGF3YWl0IGUuc2V0TG9jYWxEZXNjcmlwdGlvbigpLGUhPT10aGlzLnBjKXJldHVybjt0aGlzLnNheSh7c2RwOmUubG9jYWxEZXNjcmlwdGlvbi50b0pTT04oKX0pO2ZvcihsZXQgcyBvZiB0aGlzLmVhcmx5LnNwbGljZSgwKSlhd2FpdCBlLmFkZEljZUNhbmRpZGF0ZShzKS5jYXRjaCgoKT0+e30pfWVsc2UgdC5jYW5kaWRhdGU/dGhpcy5wYz8ucmVtb3RlRGVzY3JpcHRpb24/YXdhaXQgdGhpcy5wYy5hZGRJY2VDYW5kaWRhdGUodC5jYW5kaWRhdGUpLmNhdGNoKCgpPT57fSk6dGhpcy5lYXJseT8ucHVzaCh0LmNhbmRpZGF0ZSk6InBpY3R1cmUiaW4gdD90aGlzLmFsbG93ZWQ9dC5waWN0dXJlOnQuZ29uZSYmdGhpcy5jbG9zZSghMCl9d2F0Y2godCl7bGV0IGU9dGhpcy50dXJuTm93PXt9O2lmKHRoaXMuZWwucmVxdWVzdFZpZGVvRnJhbWVDYWxsYmFjayl7bGV0IG49KCk9Pnt0IT09dGhpcy5wY3x8ZSE9PXRoaXMudHVybk5vd3x8KHRoaXMudGltZXMucHVzaChwZXJmb3JtYW5jZS5ub3coKSksdGhpcy5lbC5yZXF1ZXN0VmlkZW9GcmFtZUNhbGxiYWNrKG4pKX07dGhpcy5lbC5yZXF1ZXN0VmlkZW9GcmFtZUNhbGxiYWNrKG4pO3JldHVybn1sZXQgcz0wLGk9c2V0SW50ZXJ2YWwoKCk9PntpZih0IT09dGhpcy5wYylyZXR1cm4gY2xlYXJJbnRlcnZhbChpKTtsZXQgbj10aGlzLmVsLmdldFZpZGVvUGxheWJhY2tRdWFsaXR5Py4oKS50b3RhbFZpZGVvRnJhbWVzPz90aGlzLmVsLndlYmtpdERlY29kZWRGcmFtZUNvdW50Pz8wO2Zvcig7czxuO3MrKyl0aGlzLnRpbWVzLnB1c2gocGVyZm9ybWFuY2Uubm93KCkpO3M9bn0sNjApfWxvb2soKXtsZXQgdD1wZXJmb3JtYW5jZS5ub3coKTt0aGlzLnRpbWVzPXRoaXMudGltZXMuZmlsdGVyKGk9PnQtaTwxNTAwKTtsZXQgZT10LSh0aGlzLnRpbWVzLmF0KC0xKT8/LTEvMCkscz10aGlzLnRpbWVzLmxlbmd0aC8xLjU7cmV0dXJuIHRoaXMuc2hvd2luZz8oIXRoaXMuYWxsb3dlZHx8ZT42NTB8fHM8NCkmJnRoaXMudHVybighMSk6dGhpcy5hbGxvd2VkJiZlPDMwMCYmcz43Pyh0aGlzLmdvb2RTaW5jZXx8PXQsdC10aGlzLmdvb2RTaW5jZT4yNTAmJnRoaXMudHVybighMCkpOnRoaXMuZ29vZFNpbmNlPTAsdGhpcy5zaG93aW5nfXR1cm4odCl7dGhpcy5zaG93aW5nPXQsdGhpcy5nb29kU2luY2U9MCx0aGlzLnNheSh7c2VlaW5nOnR9KX1jbG9zZSh0PSExKXt0aGlzLmZpbG0uY2xvc2UoKTtsZXQgZT10aGlzLnNob3dpbmc7dGhpcy5wYz8uY2xvc2UoKSx0aGlzLnBjPW51bGwsY2xlYXJUaW1lb3V0KHRoaXMud2lwZSksdD90aGlzLndpcGU9c2V0VGltZW91dCgoKT0+e3RoaXMucGN8fCh0aGlzLmVsLnNyY09iamVjdD1udWxsKX0sMWUzKTp0aGlzLmVsLnNyY09iamVjdD1udWxsLHRoaXMudGltZXM9W10sdGhpcy5zaG93aW5nPSExLGUmJnRoaXMuc2F5KHtzZWVpbmc6ITF9KX19O2Z1bmN0aW9uIGdlKG8sdCxlLHMsaSl7bGV0e1M6bixveDpyLG95OmF9PWUuc2V0dGxlZChzLncscy5oKSxsPWUuaG9tZT8/e3g6dC8yLHk6LjQ1LGg6LjR9LGg9dDwxJiZpLnc+aS5oLGM9TWF0aC5tYXgoaD8wOm4vbC5oLGkuaCxoPzA6aS53L3QpLGY9KHAsZyk9Pk1hdGgubWluKE1hdGgubWF4KDAsZyksTWF0aC5tYXgoTWF0aC5taW4oMCxnKSxwKSksZD1mKHMueCtyLWwueCpjLGkudy1jKnQpLHU9ZihzLnkrYS1sLnkqYyxpLmgtYyk7ZS5vbkZhY2U9e1M6bC5oKmMsb3g6ZCtsLngqYy1zLngsb3k6dStsLnkqYy1zLnl9LG8uc3R5bGUud2lkdGg9YCR7Yyp0fXB4YCxvLnN0eWxlLmhlaWdodD1gJHtjfXB4YCxvLnN0eWxlLnRyYW5zZm9ybT1gdHJhbnNsYXRlKCR7ZH1weCwke3V9cHgpYH12YXIgQnQ9bz0+e2xldCB0PU1hdGgubWF4KDEsTWF0aC5yb3VuZChvLzFlMykpO2lmKHQ8NjApcmV0dXJuYCR7dH0gc2Vjb25kJHt0PT09MT8iIjoicyJ9IGFnb2A7bGV0IGU9TWF0aC5mbG9vcih0LzYwKTtyZXR1cm4gZTw2MD9gJHtlfSBtaW51dGUke2U9PT0xPyIiOiJzIn0gYWdvYDpgJHtNYXRoLmZsb29yKGUvNjApfSBoICR7ZSU2MH0gbWluIGFnb2B9LFR0PSJTdGlsbCBIZXJlIixwaT1vPT5vPT09VHQ/by5zcGxpdCgiICIpOm8ubWF0Y2goL14oLipcZCkgKFxEKyBhZ28pJC8pPy5zbGljZSgxKT8/bnVsbDtmdW5jdGlvbiB3ZShvLHQpe2lmKG8udGV4dENvbnRlbnQ9PT10KXJldHVybjtsZXQgZT1waSh0KTtpZihvLmNsYXNzTGlzdC50b2dnbGUoInR3byIsISFlKSwhZSl7by50ZXh0Q29udGVudD10O3JldHVybn1sZXRbcyxpXT1lLm1hcCgobixyKT0+e2xldCBhPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoInNwYW4iKTtyZXR1cm4gYS5jbGFzc05hbWU9cj8iYiI6bi5sZW5ndGg+MyYmdCE9PVR0PyJhIGxvbmciOiJhIixhLnRleHRDb250ZW50PW4sYX0pO28ucmVwbGFjZUNoaWxkcmVuKHMsIiAiLGkpfXZhciBtaT1tYXRjaE1lZGlhKCIocHJlZmVycy1yZWR1Y2VkLW1vdGlvbjpyZWR1Y2UpIikubWF0Y2hlcyx5ZT1jbGFzc3tsaXQ9IiI7ZmlndXJlPW5ldyBIO2NvbnN0cnVjdG9yKHQsZT10LnF1ZXJ5U2VsZWN0b3IoIi5yZWFsIHZpZGVvIikpe3RoaXMucm9vdD10LHRoaXMudmlkZW89ZSx0aGlzLmNhbnZhcz10LnF1ZXJ5U2VsZWN0b3IoImNhbnZhcyIpLHRoaXMud29yZHM9dC5xdWVyeVNlbGVjdG9yKCIud29yZHMiKX1sb29rKHQpe3RoaXMuZmlndXJlLmxvb2s9ey4uLnRoaXMuZmlndXJlLmxvb2ssLi4udH19ZnJlc2godD10aGlzLmZpZ3VyZS5sb29rKXt0aGlzLmZpZ3VyZT1uZXcgSCh0KX1kcmF3KHQsZSx7cmVhbDpzPSExLHNheTppPW51bGwsc2hhcnA6bj0yLG91dGxpbmU6cj0hMX09e30pe2xldCBhPXRoaXMuY2FudmFzLGw9TWF0aC5taW4obixkZXZpY2VQaXhlbFJhdGlvfHwxKSxoPWEuY2xpZW50V2lkdGgsYz1hLmNsaWVudEhlaWdodDtpZighaHx8IWMpcmV0dXJuOyhhLndpZHRoIT09TWF0aC5yb3VuZChoKmwpfHxhLmhlaWdodCE9PU1hdGgucm91bmQoYypsKSkmJihhLndpZHRoPU1hdGgucm91bmQoaCpsKSxhLmhlaWdodD1NYXRoLnJvdW5kKGMqbCksdGhpcy5maWd1cmUuZHJhd249IiIsdGhpcy5zaGFwZSYmKHRoaXMuc2hhcGUuZHJhd249IiIpKTtsZXQgZj1hLmdldENvbnRleHQoIjJkIiksZD0hcyYmKHJ8fCF0aGlzLmZpZ3VyZS5ob21lJiZbIndhaXRpbmciLCJhd2F5Iiwic2lsZW50Il0uaW5jbHVkZXModC5sZXZlbCkpO2Yuc2V0VHJhbnNmb3JtKGwsMCwwLGwsMCwwKSxkPyh0aGlzLnNoYXBlPz89bmV3IEgsdGhpcy5zaGFwZS5sb29rPXRoaXMuZmlndXJlLmxvb2ssdGhpcy5zaGFwZS5wb3NlKCExKSk6KHRoaXMuZmlndXJlLnZpZGVvPXMsdGhpcy5maWd1cmUudXBkYXRlKHQsZSkpO2xldCB1PWQ/dGhpcy5zaGFwZTp0aGlzLmZpZ3VyZTt0aGlzLndhcyE9PXUmJih0aGlzLndhcz11LHUuZHJhd249IiIpLHRoaXMuc2VhdCYmKHUuc2VhdD10aGlzLnNlYXQpLHRoaXMuZmxvb3ImJih1LmZsb29yPXRoaXMuZmxvb3IpLHUuY2FsbT1taSx1LnF1aWV0PSEwLHUuZHJhdyhmLGgsYyk7bGV0IHA9dGhpcy52aWRlbztwPy52aWRlb1dpZHRoJiZnZShwLHAudmlkZW9XaWR0aC9wLnZpZGVvSGVpZ2h0LHUse3g6MCx5OjAsdzpoLGg6Y30se3c6aCxoOmN9KTtsZXR7c2t5Omd9PXUuc2NlbmUoKTtpZih0aGlzLmxpdCE9PWcmJih0aGlzLmxpdD1nLHRoaXMucm9vdC5zdHlsZS5zZXRQcm9wZXJ0eSgiLS1za3kiLGcpKSx0aGlzLnJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgidmlkZW8iLHMpLHRoaXMud29yZHMpe2xldCB3PSFzJiYhIShpPy5iaWd8fGk/LnNtYWxsKTtpZih0aGlzLndvcmRzLmNsYXNzTGlzdC50b2dnbGUoIm9uIix3KSx0aGlzLndvcmRzLmNsYXNzTGlzdC50b2dnbGUoInNpbmNlIiwhIWk/Lm92ZXIpLHcpZm9yKGxldCB5IG9mWyJvdmVyIiwiYmlnIiwic21hbGwiXSl3ZSh0aGlzLndvcmRzLnF1ZXJ5U2VsZWN0b3IoYC4ke3l9YCksaVt5XT8/IiIpfX19O3ZhciBnaT1gcmVnaXN0ZXJQcm9jZXNzb3IoJ2xpc3RlbicsIGNsYXNzIGV4dGVuZHMgQXVkaW9Xb3JrbGV0UHJvY2Vzc29yIHsKICBjb25zdHJ1Y3RvcigpIHsgc3VwZXIoKTsgdGhpcy5idWYgPSBuZXcgRmxvYXQzMkFycmF5KCR7NDgqVn0pOyB0aGlzLm4gPSAwOyB9CiAgcHJvY2VzcyhpbnB1dHMpIHsgY29uc3QgeCA9IGlucHV0c1swXVswXTsgaWYgKCF4KSByZXR1cm4gdHJ1ZTsKICAgIGZvciAobGV0IGkgPSAwOyBpIDwgeC5sZW5ndGg7IGkrKykgeyB0aGlzLmJ1Zlt0aGlzLm4rK10gPSB4W2ldOyBpZiAodGhpcy5uID09PSB0aGlzLmJ1Zi5sZW5ndGgpIHsgdGhpcy5wb3J0LnBvc3RNZXNzYWdlKHRoaXMuYnVmLnNsaWNlKCkpOyB0aGlzLm4gPSAwOyB9IH0gcmV0dXJuIHRydWU7IH0gfSlgLHFzPSgpPT4hIShnbG9iYWxUaGlzLmlzU2VjdXJlQ29udGV4dCYmZ2xvYmFsVGhpcy5BdWRpb1dvcmtsZXROb2RlJiZuYXZpZ2F0b3IubWVkaWFEZXZpY2VzPy5nZXRVc2VyTWVkaWEpLGtlPXtjaGFubmVsQ291bnQ6MSxlY2hvQ2FuY2VsbGF0aW9uOiEwLG5vaXNlU3VwcHJlc3Npb246ITAsYXV0b0dhaW5Db250cm9sOiEwfSxScz17Y29kZWM6Im9wdXMiLHNhbXBsZVJhdGU6NDhlMyxudW1iZXJPZkNoYW5uZWxzOjEsYml0cmF0ZTo4ZTMsYml0cmF0ZU1vZGU6InZhcmlhYmxlIixvcHVzOnthcHBsaWNhdGlvbjoidm9pcCIsc2lnbmFsOiJ2b2ljZSIsZnJhbWVEdXJhdGlvbjpWKjFlMyxjb21wbGV4aXR5OjksdXNlZHR4OiExfX0sYmU9Y2xhc3N7bXV0ZWQ9ITE7bG91ZD0wO3F1ZXVlPVtdO2NvbnN0cnVjdG9yKHQsZT1udWxsKXt0aGlzLm9uUGllY2U9dCx0aGlzLnNwYXJlPWV9YXN5bmMgc3RhcnQodD1udWxsKXt0aGlzLnN0cmVhbT10Pz9hd2FpdCBuYXZpZ2F0b3IubWVkaWFEZXZpY2VzLmdldFVzZXJNZWRpYSh7YXVkaW86a2V9KSx0aGlzLmN0eD1uZXcgQXVkaW9Db250ZXh0KHtzYW1wbGVSYXRlOjQ4ZTN9KTtsZXQgZT1VUkwuY3JlYXRlT2JqZWN0VVJMKG5ldyBCbG9iKFtnaV0se3R5cGU6InRleHQvamF2YXNjcmlwdCJ9KSk7aWYoYXdhaXQgdGhpcy5jdHguYXVkaW9Xb3JrbGV0LmFkZE1vZHVsZShlKSxVUkwucmV2b2tlT2JqZWN0VVJMKGUpLGdsb2JhbFRoaXMuQXVkaW9FbmNvZGVyJiZhd2FpdCBBdWRpb0VuY29kZXIuaXNDb25maWdTdXBwb3J0ZWQoUnMpLnRoZW4oYT0+YS5zdXBwb3J0ZWQsKCk9PiExKSl0aGlzLmVuY29kZXI9bmV3IEF1ZGlvRW5jb2Rlcih7b3V0cHV0OmE9PntsZXQgbD10aGlzLndoZW4oYS50aW1lc3RhbXApLGg9bmV3IFVpbnQ4QXJyYXkoYS5ieXRlTGVuZ3RoKTthLmNvcHlUbyhoKSxsIT1udWxsJiZoLmxlbmd0aD4zJiZ0aGlzLm9uUGllY2UobCxoKX0sZXJyb3I6YT0+e2NvbnNvbGUuZXJyb3IoYSksdGhpcy5zdG9wKCksdGhpcy5vbkZhaWw/LihhKX19KTtlbHNle2lmKCF0aGlzLnNwYXJlKXRocm93IG5ldyBFcnJvcigiVGhpcyBicm93c2VyIGNhbid0IHNlbmQgYSB2b2ljZS4iKTt0aGlzLm93bj1hd2FpdCB0aGlzLnNwYXJlKCl9dGhpcy5lbmNvZGVyPy5jb25maWd1cmUoUnMpO2xldCBpPW5ldyBBdWRpb1dvcmtsZXROb2RlKHRoaXMuY3R4LCJsaXN0ZW4iLHtudW1iZXJPZk91dHB1dHM6MH0pO3RoaXMuY3R4LmNyZWF0ZU1lZGlhU3RyZWFtU291cmNlKHRoaXMuc3RyZWFtKS5jb25uZWN0KGkpO2xldCBuPTAscj05OTtpLnBvcnQub25tZXNzYWdlPSh7ZGF0YTphfSk9PntpZighdGhpcy5vd24mJnRoaXMuZW5jb2Rlci5zdGF0ZSE9PSJjb25maWd1cmVkIilyZXR1cm47bGV0IGw9MDtmb3IobGV0IGQgb2YgYSlsKz1kKmQ7bGV0IGg9TWF0aC5zcXJ0KGwvYS5sZW5ndGgpO3RoaXMubG91ZD1NYXRoLm1heChoLHRoaXMubG91ZCouOCkscj1oPi4wMDY/MDpyKzE7bGV0IGM9dGhpcy5tdXRlZHx8cj44P251bGw6RGF0ZS5ub3coKS1WO2lmKHRoaXMub3duKXtsZXQgZD10aGlzLm93bihhKTtjIT09bnVsbCYmZC5sZW5ndGg+MyYmdGhpcy5vblBpZWNlKGMsZCk7cmV0dXJufXRoaXMucXVldWUucHVzaCh7c3RhbXA6bixhdDpjfSk7bGV0IGY9bmV3IEF1ZGlvRGF0YSh7Zm9ybWF0OiJmMzIiLHNhbXBsZVJhdGU6NDhlMyxudW1iZXJPZkZyYW1lczphLmxlbmd0aCxudW1iZXJPZkNoYW5uZWxzOjEsdGltZXN0YW1wOm4sZGF0YTphfSk7bis9VioxZTMsdGhpcy5lbmNvZGVyLmVuY29kZShmKSxmLmNsb3NlKCl9fXdoZW4odCl7bGV0IGU9dGhpcy5xdWV1ZTtmb3IoO2UubGVuZ3RoPjEmJk1hdGguYWJzKGVbMV0uc3RhbXAtdCk8PU1hdGguYWJzKGVbMF0uc3RhbXAtdCk7KWUuc2hpZnQoKTtyZXR1cm4gZS5zaGlmdCgpPy5hdH1zdG9wKCl7dGhpcy5zdHJlYW0/LmdldFRyYWNrcygpLmZvckVhY2godD0+dC5zdG9wKCkpLHRoaXMuZW5jb2Rlcj8uc3RhdGU9PT0iY29uZmlndXJlZCImJnRoaXMuZW5jb2Rlci5jbG9zZSgpLHRoaXMuY3R4Py5zdGF0ZSE9PSJjbG9zZWQiJiZ0aGlzLmN0eD8uY2xvc2UoKSx0aGlzLnN0cmVhbT1udWxsfX0sU3Q9Y2xhc3N7ZW5kPTA7bmV4dD1udWxsO3BsYXlpbmc9bmV3IFNldDtjb25zdHJ1Y3Rvcigpe3RoaXMuY3R4PW5ldyhnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dD8/Z2xvYmFsVGhpcy53ZWJraXRBdWRpb0NvbnRleHQpLHRoaXMucm91dGUoITEpLHRoaXMuY3R4LnJlc3VtZSgpfXJvdXRlKHQpe3RyeXtuYXZpZ2F0b3IuYXVkaW9TZXNzaW9uLnR5cGU9dD8icGxheS1hbmQtcmVjb3JkIjoicGxheWJhY2sifWNhdGNoe319YXN5bmMgbG9hZCh0KXtsZXQgZT1uZXcgdCh7Y2hhbm5lbHM6MSxzdHJlYW1Db3VudDoxLGNvdXBsZWRTdHJlYW1Db3VudDowLGNoYW5uZWxNYXBwaW5nVGFibGU6WzBdfSk7cmV0dXJuIGF3YWl0IGUucmVhZHksdGhpcy5kZWNvZGVyPWUsdGhpc31wbGF5KHt0LHBpZWNlczplLHdhaXQ6c30pe2lmKCF0aGlzLmRlY29kZXJ8fHRoaXMuY3R4LnN0YXRlIT09InJ1bm5pbmciKXJldHVybjtsZXQgaT10aGlzLmN0eC5jdXJyZW50VGltZTtlLmZvckVhY2goKG4scik9PntsZXR7Y2hhbm5lbERhdGE6YSxzYW1wbGVzRGVjb2RlZDpsfT10aGlzLmRlY29kZXIuZGVjb2RlRnJhbWUobik7aWYoIWwpcmV0dXJuO2xldCBoPXQrcipWLGM9aSsocytyKlYpLzFlMztpZih0aGlzLm5leHQhPT1udWxsJiZNYXRoLmFicyhoLXRoaXMubmV4dCk8NSYmTWF0aC5hYnModGhpcy5lbmQtYyk8LjI1JiZ0aGlzLmVuZD5pKWM9dGhpcy5lbmQ7ZWxzZXtpZih0aGlzLmVuZD5NYXRoLm1heChpLGMpKy4wMilyZXR1cm47Yz1NYXRoLm1heChjLHRoaXMuZW5kKX1pZih0aGlzLm5leHQ9aCtWLGM8aS0uMDIpe2lmKGM8aS0uMylyZXR1cm47Yz1pfWxldCBmPXRoaXMuY3R4LmNyZWF0ZUJ1ZmZlcigxLGwsNDhlMyk7Zi5jb3B5VG9DaGFubmVsKGFbMF0uc3ViYXJyYXkoMCxsKSwwKTtsZXQgZD10aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtkLmJ1ZmZlcj1mLGQuY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbiksZC5zdGFydChjKSx0aGlzLnBsYXlpbmcuYWRkKGQpLGQub25lbmRlZD0oKT0+dGhpcy5wbGF5aW5nLmRlbGV0ZShkKSx0aGlzLmVuZD1jK2wvNDhlMyx0aGlzLmhlYXJkPSh0aGlzLmhlYXJkPz8wKSsxfSl9aHVzaCgpe2ZvcihsZXQgdCBvZiB0aGlzLnBsYXlpbmcpdHJ5e3Quc3RvcCgpfWNhdGNoe310aGlzLnBsYXlpbmcuY2xlYXIoKSx0aGlzLm5leHQ9bnVsbCx0aGlzLmVuZD0wfX07dmFyIEplPWNsYXNze2xhc3Q9bnVsbDthbGl2ZT0wO3doZXJlPW51bGw7c2VlbkF0PS0xLzA7cHJlc2VudD0hMTtmYWNlKHQsZSl7bGV0IHM9dGhpcy5sYXN0O2lmKHRoaXMubGFzdD17dCxwb2ludHM6ZX0sIXN8fHQtcy50PjQwMClyZXR1cm4gdGhpcy5hbGl2ZT0wLCExO2xldCBpPTAsbj0wLHI9MCxhPTAsbD0wO2ZvcihsZXQgZD0wO2Q8ZS5sZW5ndGg7ZCsrKXtsZXQgdT1lW2RdLXMucG9pbnRzW2RdO2k9TWF0aC5tYXgoaSxNYXRoLmFicyh1KSksZCUyPyhyKz11LGwrPWVbZF0pOihuKz11LGErPWVbZF0pfWxldCBoPWUubGVuZ3RoLzIsYz1bYS9oLGwvaF07aWYoTWF0aC5oeXBvdChuLHIpL2g+LjEyKXJldHVybiB0aGlzLmFsaXZlPTAsITE7dGhpcy5hbGl2ZT1pPjFlLTU/TWF0aC5taW4oMjQsdGhpcy5hbGl2ZSsxKTpNYXRoLm1heCgwLHRoaXMuYWxpdmUtMik7bGV0IGY9dC10aGlzLnNlZW5BdDw1ZTMmJk1hdGguaHlwb3QoY1swXS10aGlzLndoZXJlWzBdLGNbMV0tdGhpcy53aGVyZVsxXSk8LjE1O3JldHVybiB0aGlzLmFsaXZlPChmPzQ6MTIpPyExOih0aGlzLnNlZW5BdD10LHRoaXMud2hlcmU9Yyx0aGlzLnByZXNlbnQ9ITAsITApfWNoZWNrKHQpe3JldHVybiB0aGlzLnByZXNlbnQmJnQtdGhpcy5zZWVuQXQ+M2UzJiYodGhpcy5wcmVzZW50PSExLHRoaXMuYWxpdmU9MCksdGhpcy5wcmVzZW50fX0sWWU9Y2xhc3N7Y29uc3RydWN0b3IoKXt0aGlzLnJlc2V0KCl9cmVzZXQoKXt0aGlzLnQ9bnVsbCx0aGlzLnk9bnVsbCx0aGlzLmhlbGQ9MCx0aGlzLmxvdz1bMCwwXSx0aGlzLnNsb3c9bnVsbCx0aGlzLnNpemU9MCx0aGlzLmNhbG1Gcm9tPW51bGwsdGhpcy5iYWRBdD0tMS8wLHRoaXMuc2luY2U9bnVsbH1kaXN0dXJiKHQpe3RoaXMuYmFkQXQ9TWF0aC5tYXgodGhpcy5iYWRBdCx0KX1hZGQodCxlKXtpZih0aGlzLnQ9PT1udWxsfHx0LXRoaXMudD43MDB8fHQ8PXRoaXMudCl7bGV0IGg9dGhpcy5iYWRBdDtyZXR1cm4gdGhpcy5yZXNldCgpLHRoaXMuYmFkQXQ9aCx0aGlzLnQ9dGhpcy5zaW5jZT10LHRoaXMueT1lLHRoaXMuc2xvdz0wLG51bGx9bGV0IHM9KHQtdGhpcy50KS8xZTMsaT1lLXRoaXMueTt0aGlzLnQ9dCx0aGlzLnk9ZSxNYXRoLmFicyhpKS9zPjQ1JiZ0aGlzLmRpc3R1cmIodCksdGhpcy5oZWxkKz1NYXRoLm1heCgtMjAqcyxNYXRoLm1pbigyMCpzLGkpKSx0aGlzLnNsb3crPSh0aGlzLmhlbGQtdGhpcy5zbG93KSooMS1NYXRoLmV4cCgtcy8yLjIpKTtsZXQgbj0xLU1hdGguZXhwKC1zLy4xNik7dGhpcy5sb3dbMF0rPSh0aGlzLmhlbGQtdGhpcy5zbG93LXRoaXMubG93WzBdKSpuLHRoaXMubG93WzFdKz0odGhpcy5sb3dbMF0tdGhpcy5sb3dbMV0pKm47bGV0IHI9dGhpcy5sb3dbMV07dGhpcy5zaXplKz0ocipyLXRoaXMuc2l6ZSkqKDEtTWF0aC5leHAoLXMvNSkpO2xldCBhPU1hdGguc3FydCh0aGlzLnNpemUpLGw9dC10aGlzLnNpbmNlPjVlMyYmdC10aGlzLmJhZEF0PjI1MDAmJmE+LjQ1JiZhPDY7cmV0dXJue3ZhbHVlOk1hdGgubWF4KDAsTWF0aC5taW4oMSwuNStyLyhNYXRoLm1heChhLC44KSozLjIpKSksc3RlYWR5Omx9fX0sWGU9Y2xhc3N7cmF0ZT1udWxsO3JhdGVBdD0tMS8wO3dhdmU9W107cmF3PVtdO2xhc3Q9LTEvMDtwdWxzZSh0LGUscyl7cyYmKHRoaXMucmF0ZT1lLHRoaXMucmF0ZUF0PXQpfWtub3duKHQpe3JldHVybiB0aGlzLnJhdGUhPT1udWxsJiZ0LXRoaXMucmF0ZUF0PDhlM31hZGQodCxlKXtsZXQgcz10aGlzLndhdmUsaT10aGlzLnJhdztpZihpLmxlbmd0aCYmdDw9aS5hdCgtMSlbMF18fChpLmxlbmd0aCYmdC1pLmF0KC0xKVswXT41MDAmJihzLmxlbmd0aD1pLmxlbmd0aD0wKSxpLnB1c2goW3QsZV0pLGkubGVuZ3RoPjMmJmkuc2hpZnQoKSxpLmxlbmd0aDwzKSlyZXR1cm4gbnVsbDtmb3Iocy5wdXNoKFtpWzFdWzBdLChpWzBdWzFdK2lbMV1bMV0raVsyXVsxXSkvM10pO3MuYXQoLTEpWzBdLXNbMF1bMF0+M2UzOylzLnNoaWZ0KCk7aWYoIXRoaXMua25vd24odCl8fHMubGVuZ3RoPDQwKXJldHVybiBudWxsO2xldCBuPTZlNC90aGlzLnJhdGUscj1uKi4yLGE9cy5hdCgtMSlbMF0sbD1zLmZpbmRJbmRleChwPT5wWzBdPj1hLXIpO2lmKGw8MSlyZXR1cm4gbnVsbDtsZXRbaCxjXT1zW2xdO2lmKGgtdGhpcy5sYXN0PG4qLjcpcmV0dXJuIG51bGw7bGV0IGY9YyxkPS0xLzAsdT0xLzA7Zm9yKGxldFtwLGddb2Ygcyl7aWYoTWF0aC5hYnMocC1oKTw9ciYmZz5jKXJldHVybiBudWxsO3A8aCYmaC1wPG4mJihmPU1hdGgubWluKGYsZykpLGQ9TWF0aC5tYXgoZCxnKSx1PU1hdGgubWluKHUsZyl9cmV0dXJuIGMtZjwoZC11KSouMTU/bnVsbDoodGhpcy5sYXN0PWgsaCl9fSx2ZT1jbGFzc3twcmVzZW5jZT1uZXcgSmU7YnJlYXRoPW5ldyBZZTtiZWF0cz1uZXcgWGU7YnJlYXRoQXQ9LTEvMDtzYWlkPW51bGw7dGFsa2luZz0hMTtjb25zdHJ1Y3Rvcih0KXt0aGlzLmVtaXQ9dH1ub3c9LTEvMDtzYXkodCl7dGhpcy5ub3c9TWF0aC5tYXgodGhpcy5ub3csdCk7bGV0IGU9dGhpcy5wcmVzZW5jZS5jaGVjayh0KTtyZXR1cm4gZSE9PXRoaXMuc2FpZCYmKHRoaXMuc2FpZD1lLGV8fCh0aGlzLmJyZWF0aC5yZXNldCgpLHRoaXMuYmVhdHMud2F2ZT1bXSx0aGlzLmJlYXRzLnJhdz1bXSksdGhpcy5lbWl0KHtraW5kOiJzdGF0dXMiLHQscHJlc2VudDplfSkpLGV9ZmFjZSh0LGUpe2xldCBzPXRoaXMucHJlc2VuY2UuZmFjZSh0LGUpO3RoaXMuc2F5KHQpJiZzJiZ0aGlzLmVtaXQoe2tpbmQ6ImZhY2UiLHQscG9pbnRzOmUsdGFsa2luZzp0aGlzLnRhbGtpbmd9KX1jaGVzdCh0LGUpe2xldCBzPXRoaXMuYnJlYXRoLmFkZCh0LGUpOyF0aGlzLnNheSh0KXx8IXN8fCF0aGlzLnN1cmUodCl8fHQtdGhpcy5icmVhdGhBdDwxMjB8fCh0aGlzLmJyZWF0aEF0PXQsdGhpcy5lbWl0KHtraW5kOiJicmVhdGgiLHQsdmFsdWU6cy52YWx1ZSxzdGVhZHk6cy5zdGVhZHl9KSl9d2F2ZSh0LGUpe2xldCBzPXRoaXMuYmVhdHMuYWRkKHQsZSk7cyE9PW51bGwmJnRoaXMucHJlc2VuY2UucHJlc2VudCYmdGhpcy5zdXJlKHQpJiZ0aGlzLmVtaXQoe2tpbmQ6ImJlYXQiLHQ6c30pfXB1bHNlKHQsZSxzKXt0aGlzLmJlYXRzLnB1bHNlKHQsZSxzKX1zdXJlKHQpe3JldHVybiBNYXRoLm1heCh0LHRoaXMubm93KS10aGlzLnByZXNlbmNlLnNlZW5BdDw3MDB9aGludCh0LGUpeyhlPT09IkV4Y2Vzc2l2ZU1vdGlvbiJ8fGU9PT0iQ2hlc3ROb3RWaXNpYmxlIikmJnRoaXMuYnJlYXRoLmRpc3R1cmIodCksdGhpcy53YXJuaW5nPWUsdGhpcy5zYXkodCl9fTt2YXIgUHM9KG89MTQpPT5BcnJheS5mcm9tKGNyeXB0by5nZXRSYW5kb21WYWx1ZXMobmV3IFVpbnQ4QXJyYXkobykpLHQ9PiJhYmNkZWZnaGprbW5wcXJzdHV2d3h5ejIzNDU2Nzg5Ilt0JTMxXSkuam9pbigiIik7dmFyIFFlPXtmYWNpbmdNb2RlOiJ1c2VyIix3aWR0aDp7aWRlYWw6NjQwfSxoZWlnaHQ6e2lkZWFsOjQ4MH0sZnJhbWVSYXRlOntpZGVhbDozMH19LHdpPWFzeW5jKCk9Pihhd2FpdCBpbXBvcnQobmV3IFVSTCgiL3NwYXJlLmpzIixsb2NhdGlvbi5ocmVmKS5ocmVmKSkuc3BhcmUoKSxNZT1jbGFzc3t0MD1EYXRlLm5vdygpO3Nlc3Npb249UHMoKTtjYW1lcmE9Im9mZiI7bWljPSJvZmYiO3N0cmVhbT1udWxsO2VjaG89bmV3IHR0O2pvaW5lZD0hMTthc2tlZEF0PTA7d2Vha1NpbmNlPTA7Y29uc3RydWN0b3IodCxlLHMpe3RoaXMucHJldmlldz10LHRoaXMuc2VuZD1lLHRoaXMuY2hhbmdlZD1zLHRoaXMubGluZT1uZXcgYWUoaT0+e2ZvcihsZXQgbiBvZiBvZShpKS5wYWNrZXRzKXRyeXt0aGlzLmVjaG8uYWNjZXB0KG4sRGF0ZS5ub3coKSl9Y2F0Y2h7fXRoaXMuam9pbmVkJiZlKGkpfSksdGhpcy5saW5lLnNlbmRlci5oZWFydEhpZGRlbj0hMCx0aGlzLmxpbmUuc2VuZGVyLm93bj0hMCx0aGlzLmxpbmUuY3Jvd2RlZD0oKT0+dGhpcy52aWRlbz8ucmVzdCgpLHRoaXMucmVhZGluZ3M9bmV3IHZlKGk9PntpLnQ+PTAmJnRoaXMubGluZS50YWtlKGkpfSksdGhpcy50cmFja2VyPW5ldyBmZSh0LChpLG4pPT57dGhpcy5saW5lLnNlbmRlci5yYXRlPXRoaXMudHJhY2tlci5yYXRlLG4/dGhpcy5yZWFkaW5ncy5mYWNlKGktdGhpcy50MCxuKTp0aGlzLnJlYWRpbmdzLnNheShpLXRoaXMudDApfSwoKT0+cygpKSx0aGlzLnRpbWVyPXNldEludGVydmFsKCgpPT50aGlzLnRpY2soKSwzMCl9Z2V0IG5vdygpe3JldHVybiBEYXRlLm5vdygpLXRoaXMudDB9Z2V0IGFibGUoKXtyZXR1cm4hIShnbG9iYWxUaGlzLmlzU2VjdXJlQ29udGV4dCYmbmF2aWdhdG9yLm1lZGlhRGV2aWNlcz8uZ2V0VXNlck1lZGlhKX1hYm91dCgpe3JldHVybnt0eXBlOiJtZSIsc2Vzc2lvbjp0aGlzLnNlc3Npb24sY2FtZXJhOnRoaXMuY2FtZXJhLG1pYzp0aGlzLm1pYyx0cmFja2VyOnRoaXMudHJhY2tlci5zdGF0ZSxsb29rOnRoaXMubG9va319YXN5bmMgb3Blbigpe2lmKCF0aGlzLmFibGUpcmV0dXJuIHRoaXMuY2FtZXJhPXRoaXMubWljPSJub25lIix0aGlzLmNoYW5nZWQoKTt0aGlzLmNhbWVyYT10aGlzLm1pYz0iYXNraW5nIix0aGlzLmNoYW5nZWQoKTtsZXQgdD1yPT5uYXZpZ2F0b3IubWVkaWFEZXZpY2VzLmdldFVzZXJNZWRpYShyKSxlPW51bGwscz0hMTt0cnl7ZT1hd2FpdCB0KHt2aWRlbzpRZSxhdWRpbzprZX0pfWNhdGNoKHIpe3M9ci5uYW1lPT09Ik5vdEFsbG93ZWRFcnJvciJ9aWYoZXx8KGU9YXdhaXQgdCh7YXVkaW86a2V9KS5jYXRjaCgoKT0+bnVsbCk/P2F3YWl0IHQoe3ZpZGVvOlFlfSkuY2F0Y2goKCk9Pm51bGwpKSx0aGlzLm92ZXIpe2U/LmdldFRyYWNrcygpLmZvckVhY2gocj0+ci5zdG9wKCkpO3JldHVybn1sZXQgaT1lPy5nZXRWaWRlb1RyYWNrcygpWzBdLG49ZT8uZ2V0QXVkaW9UcmFja3MoKVswXTt0aGlzLmNhbWVyYT1pPyJvbiI6cz8iYmxvY2tlZCI6Im5vbmUiLHRoaXMubWljPW4/Im9uIjpzPyJibG9ja2VkIjoibm9uZSIsaSYmdGhpcy5zaG93KGkpLG4mJmF3YWl0IHRoaXMubGlzdGVuKG5ldyBNZWRpYVN0cmVhbShbbl0pKS5jYXRjaChyPT57Y29uc29sZS53YXJuKCJtaWMiLHIpLHRoaXMubWljPSJub25lIn0pLHRoaXMuY2hhbmdlZCgpLHRoaXMudGljaygpfXNob3codCl7dGhpcy5leWU9dCx0aGlzLnByZXZpZXcuc3JjT2JqZWN0PW5ldyBNZWRpYVN0cmVhbShbdF0pLHRoaXMucHJldmlldy5wbGF5KCkuY2F0Y2goKCk9Pnt9KSx0Lm9uZW5kZWQ9KCk9Pnt0aGlzLmV5ZT09PXQmJih0aGlzLnNodXQoImJsb2NrZWQiKSx0aGlzLmNoYW5nZWQoKSl9LHRoaXMudmlkZW8/dGhpcy52aWRlby50cmFjaz10OnRoaXMudmlkZW89bmV3IHVlKHQsZT0+eyJwaWN0dXJlImluIGUmJih0aGlzLmxpbmUuc2hhcmluZz1lLnBpY3R1cmUpLHRoaXMuc2VuZCh7Li4uZSx0eXBlOiJydGMiLHdheToidXAifSl9LCgpPT50aGlzLnByZXZpZXcsZT0+e3RoaXMuam9pbmVkJiZ0aGlzLnNlbmQoZSl9KSx0aGlzLnZpZGVvLndhbnRlZD0hMCx0aGlzLnRyYWNrZXIuc3RhcnQoKSx0aGlzLmpvaW5lZCYmdGhpcy52aWRlby5iZWdpbigpLmNhdGNoKGU9PmNvbnNvbGUud2FybigidmlkZW8iLGUpKX1zaHV0KHQ9Im9mZiIpe2xldCBlPXRoaXMuZXllO3RoaXMuZXllPW51bGwsZSYmKGUub25lbmRlZD1udWxsLGUuc3RvcCgpKSx0aGlzLnByZXZpZXcuc3JjT2JqZWN0PW51bGwsdGhpcy5jYW1lcmE9dCx0aGlzLnRyYWNrZXIuc3RvcCgpLHRoaXMudmlkZW8mJih0aGlzLnZpZGVvLndhbnRlZD0hMSx0aGlzLnZpZGVvLmNsb3NlKCksdGhpcy5zZW5kKHt0eXBlOiJydGMiLHdheToidXAiLHBpY3R1cmU6ITF9KSksdGhpcy5saW5lLnNoYXJpbmc9ITF9YXN5bmMgbGlzdGVuKHQpe3RoaXMubWljcm9waG9uZT1uZXcgYmUoKGUscyk9Pnt0aGlzLmpvaW5lZCYmdGhpcy5saW5lLnRha2Uoe2tpbmQ6InZvaWNlIix0OmUtdGhpcy50MCxwaWVjZTpzfSl9LHdpKSxhd2FpdCB0aGlzLm1pY3JvcGhvbmUuc3RhcnQodCl9YXN5bmMgZmxpcE1pYygpe2lmKHRoaXMubWljPT09Im9uIil0aGlzLm1pYz0ib2ZmIix0aGlzLm1pY3JvcGhvbmUmJih0aGlzLm1pY3JvcGhvbmUubXV0ZWQ9ITApO2Vsc2UgaWYodGhpcy5taWNyb3Bob25lKXRoaXMubWljPSJvbiIsdGhpcy5taWNyb3Bob25lLm11dGVkPSExO2Vsc2UgaWYocXMoKSl0cnl7YXdhaXQgdGhpcy5saXN0ZW4obnVsbCksdGhpcy5taWM9Im9uIn1jYXRjaCh0KXt0aGlzLm1pYz10Lm5hbWU9PT0iTm90QWxsb3dlZEVycm9yIj8iYmxvY2tlZCI6Im5vbmUifXRoaXMuY2hhbmdlZCgpfWFzeW5jIGZsaXBDYW1lcmEoKXtpZih0aGlzLmNhbWVyYT09PSJvbiIpdGhpcy5zaHV0KCk7ZWxzZSBpZih0aGlzLmFibGUpdHJ5e2xldCB0PWF3YWl0IG5hdmlnYXRvci5tZWRpYURldmljZXMuZ2V0VXNlck1lZGlhKHt2aWRlbzpRZX0pO3RoaXMuY2FtZXJhPSJvbiIsdGhpcy5zaG93KHQuZ2V0VmlkZW9UcmFja3MoKVswXSl9Y2F0Y2godCl7dGhpcy5jYW1lcmE9dC5uYW1lPT09Ik5vdEFsbG93ZWRFcnJvciI/ImJsb2NrZWQiOiJub25lIn10aGlzLmNoYW5nZWQoKX1qb2luKCl7dGhpcy5qb2luZWQ9ITAsdGhpcy5qb2luZWRBdD1EYXRlLm5vdygpLHRoaXMubGluZS5ub3c9dGhpcy5ub3csdGhpcy5saW5lLmpvaW4oKSx0aGlzLmV5ZSYmdGhpcy52aWRlby5iZWdpbigpLmNhdGNoKHQ9PmNvbnNvbGUud2FybigidmlkZW8iLHQpKX1sZWF2ZSgpe3RoaXMuam9pbmVkPSExLHRoaXMubGluZS5sZWF2ZSgpLHRoaXMudmlkZW8/LmNsb3NlKCl9aGVhcih0KXtyZXR1cm4ic2VlaW5nImluIHQmJnQuc2VlaW5nJiYodGhpcy5saW5lLnNoYXJpbmc9ITApLHRoaXMudmlkZW8/LmhlYXIodCl9ZW5kKCl7dGhpcy5vdmVyPSEwLGNsZWFySW50ZXJ2YWwodGhpcy50aW1lciksdGhpcy5sZWF2ZSgpLHRoaXMudmlkZW8/LmVuZCgpLHRoaXMudHJhY2tlci5zdG9wKCksdGhpcy50cmFja2VyLnBhdXNlKCksdGhpcy50cmFja2VyLndvcmtlcj8udGVybWluYXRlKCksdGhpcy5taWNyb3Bob25lPy5zdG9wKCksdGhpcy5zaHV0KCl9dGljayh0PXRoaXMuZG93bil7bGV0IGU9dGhpcy5ub3c7aWYodGhpcy5jYW1lcmE9PT0ib24iJiZ0aGlzLnRyYWNrZXIuc3RhdGU9PT0icmVhZHkiJiZ0aGlzLnJlYWRpbmdzLnNheShlKSx0aGlzLmxpbmUudGljayhlKSx0aGlzLnZpZGVvJiYodGhpcy52aWRlby5saW5lPXRoaXMubGluZS5iYWNrbG9nKCk+MWUzPyJidXN5Ijp0aGlzLmxpbmUubGV2ZWwsdGhpcy52aWRlby5hcHBseSgpKSx0aGlzLmNhbWVyYSE9PSJvbiJ8fCF0aGlzLmpvaW5lZHx8RGF0ZS5ub3coKS10aGlzLmFza2VkQXQ8MWUzKXJldHVybjt0aGlzLmFza2VkQXQ9RGF0ZS5ub3coKTtsZXQgcz1EYXRlLm5vdygpLGk9cy10aGlzLmpvaW5lZEF0LG49dCE9PSJ3ZWFrIiYmdGhpcy5saW5lLmxldmVsPT09ImZhY2UiO3RoaXMuZ29vZEF0PW4/dGhpcy5nb29kQXR8fHM6MCx0aGlzLnZpZGVvQXQ9dGhpcy52aWRlbz8uc2VlbiYmbj90aGlzLnZpZGVvQXR8fHM6MCx0aGlzLnRyYWNrZXIuc3RhdGU9PT0ibG9hZGluZyImJmk+MzUwMCYmIW4mJiEodGhpcy53YXJtZWQmJmk8OWUzKSYmKHRoaXMud2FybWVkPSExLHRoaXMudHJhY2tlci5wYXVzZSgpLHRoaXMucGF0aWVuY2U9TWF0aC5taW4oMTJlNCwodGhpcy5wYXRpZW5jZT8/MWU0KSoyKSx0aGlzLnBhdXNlZEF0PXMpO2xldCByPXRoaXMudmlkZW9BdCYmcy10aGlzLnZpZGVvQXQ+M2UzJiZ0aGlzLnZpZGVvLnNlbmRpbmcmJnRoaXMudmlkZW8ua2Jwcz4zNTA7dGhpcy50cmFja2VyLnN0YXRlPT09Im9mZiImJih0aGlzLnRyYWNrZXIuc29ycnk/PzApPDQmJihyfHxzLSh0aGlzLnBhdXNlZEF0Pz8wKT4odGhpcy5wYXVzZWRBdD90aGlzLnBhdGllbmNlOjApKSYmKHRoaXMud2FybWVkfHx0aGlzLnZpZGVvQXQmJnMtdGhpcy52aWRlb0F0PjJlM3x8dGhpcy5nb29kQXQmJnMtdGhpcy5nb29kQXQ+MTVlMykmJnRoaXMudHJhY2tlci5sb2FkKCl9Z2V0IHJlYWNoaW5nKCl7cmV0dXJuIHRoaXMuam9pbmVkP3RoaXMudmlkZW8/LnNlZW4mJnRoaXMudmlkZW8uc2VuZGluZz8idmlkZW8iOnRoaXMubGluZS5iYWNrbG9nKCk+NmUzPyJub3RoaW5nIjp0aGlzLmVjaG8ubG9vayhEYXRlLm5vdygpKS5sYXllcnMuZmFjZT8iZmFjZSI6dGhpcy5saW5lLnNlbmRlci5jYXJyaWVzKCJ2b2ljZSIpPyJ2b2ljZSI6ImhlcmUiOiJub3RoaW5nIn19O3ZhciBiPW89PmRvY3VtZW50LmdldEVsZW1lbnRCeUlkKG8pLFU9KG8sdCk9PntiKG8pLnRleHRDb250ZW50IT09dCYmKGIobykudGV4dENvbnRlbnQ9dCl9LEh0PW1hdGNoTWVkaWEoIihwcmVmZXJzLXJlZHVjZWQtbW90aW9uOnJlZHVjZSkiKS5tYXRjaGVzLEVlPWIoInBpY3R1cmUiKS5nZXRDb250ZXh0KCIyZCIpLEl0PWRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LGx0PTAsc3Q9MCxydD1udWxsLFVzPSIiLEFlPWlubmVyV2lkdGg8ODAwPzI6MztmdW5jdGlvbiBWdCgpe2xldCBvPWIoInBpY3R1cmUiKS5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKSx0PU1hdGgubWluKEFlLGRldmljZVBpeGVsUmF0aW98fDEpO2x0PW8ud2lkdGgsc3Q9by5oZWlnaHQsYigicGljdHVyZSIpLndpZHRoPU1hdGgucm91bmQobHQqdCksYigicGljdHVyZSIpLmhlaWdodD1NYXRoLnJvdW5kKHN0KnQpLEVlLnNldFRyYW5zZm9ybSh0LDAsMCx0LDAsMCkscnQmJihydC5kcmF3bj0iIil9bmV3IFJlc2l6ZU9ic2VydmVyKCgpPT57VnQoKSxydCYmKEZzKHJ0KSxydC5kcmF3KEVlLGx0LHN0KSl9KS5vYnNlcnZlKGIoInBpY3R1cmUiKSk7ZnVuY3Rpb24gRnMobyl7bGV0IHQ9SXQuY29udGFpbnMoImZyb250IiksZT1sdD49ODAwfHxsdD5zdDtvLmNhbG09SHQsby5mbG9vcj1lP1suODYsMS4wMV06dD9bMS0zNzAvc3QsMS0zMTgvc3RdOlsuNjYsLjc3XTtsZXQgcz10JiZlP2IoInJlcGxheSIpLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpOm51bGwsaT1zJiZiKCJwaWN0dXJlIikuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7by5iYXk9cyYme3g6cy5sZWZ0LWkubGVmdC0xNCx5OnMudG9wLWkudG9wLTZ9LG8uc2VhdD0obixyKT0+ZT97UzpNYXRoLm1pbihyKi40MyxuKi4zKSxveDpuKi41LG95OnIqLjQxfTp0P3tTOk1hdGgubWluKChyLTI1MCkqLjM0NSxuKi41Niksb3g6biouNSxveTooci0yNTApKi40MSxoeTooci0yNTApKi41Nn06by5wb3N0ZXI/e1M6TWF0aC5taW4ociouMzIsbiouNjQpLG94Om4qLjUsb3k6ciouNDV9OntTOk1hdGgubWluKHIqLjMzLG4qLjY2KSxveDpuKi40OCxveTpyKi4zNyxoeTpyKi40M319dmFyICRzPSIiLHhlPTAsWmU9MCx0cz0wO2Z1bmN0aW9uIGpzKG8sdD0hMSl7bGV0IGU9cGVyZm9ybWFuY2Uubm93KCk7aWYodHx8byE9PXJ0fHxlLVplPnhlKi44KXtvIT09cnQmJihvLmRyYXduPSIiKSxydD1vLEZzKG8pLG8uZHJhdyhFZSxsdCxzdCksWmU9cGVyZm9ybWFuY2Uubm93KCk7bGV0IGk9WmUtZTtpPjEmJih4ZSs9KE1hdGgubWluKDkwLGkpLXhlKSouMTUsdHMrKyksdHM+MTImJnhlPjE4JiZNYXRoLm1pbihBZSxkZXZpY2VQaXhlbFJhdGlvfHwxKT4xJiYoQWU9TWF0aC5tYXgoMSxNYXRoLm1pbihBZSxkZXZpY2VQaXhlbFJhdGlvKS0uNSksdHM9MCxWdCgpLG8uZHJhdyhFZSxsdCxzdCkpfWxldHtza3k6c309by5zY2VuZSgpOyRzIT09cyYmKCRzPXMsZG9jdW1lbnQuZG9jdW1lbnRFbGVtZW50LnN0eWxlLnNldFByb3BlcnR5KCItLXNreSIscyksZG9jdW1lbnQucXVlcnlTZWxlY3RvcigibWV0YVtuYW1lPXRoZW1lLWNvbG9yXSIpLmNvbnRlbnQ9cyl9ZnVuY3Rpb24gVGUobyx0KXtsZXQgZT1uZXcgSChvKTtlLnBvc2UodCksVnQoKSxqcyhlLCEwKX1mdW5jdGlvbiBTZShvLHQsZSxzLGksbj0hMSl7dC52aWRlbz1uLHQudXBkYXRlKG8scyksanModCk7bGV0IHI9YigidmlkZW8iKSxhPUl0LmNvbnRhaW5zKCJmcm9udCIpO3IudmlkZW9XaWR0aCYmZ2UocixyLnZpZGVvV2lkdGgvci52aWRlb0hlaWdodCx0LHt4OjAseTowLHc6bHQsaDpzdH0se3c6aW5uZXJXaWR0aCxoOmlubmVySGVpZ2h0fSksSXQudG9nZ2xlKCJ2aWRlbyIsbik7bGV0IGw9by5sZXZlbD09PSJhd2F5Inx8by5sZXZlbD09PSJzaWxlbnQifHxvLmxldmVsPT09IndhaXRpbmciLGg9YSYmIWw/VHQ6IiIsYz0iIixmPSIiO2lmKCFuKWlmKG8ubGV2ZWw9PT0iYXdheSIpe2xldCB1PW8ubGF5ZXJzLnZvaWNlO2Y9YCR7dT8iTGFzdCBzYXciOiJMYXN0IGhlYXJkIGZyb20ifSAke2V9YCxoPUJ0KHU/by5zZWVuQWdvOm8uaGVhcmRBZ28pLGM9dT8iWW91IGNhbiBzdGlsbCBoZWFyIHRoZW0uIjoiVGhlaXIgY2FtZXJhIGNhblx1MjAxOXQgc2VlIHRoZW0uIn1lbHNlIG8ubGV2ZWw9PT0ic2lsZW50Ij8oZj1gTGFzdCBoZWFyZCBmcm9tICR7ZX1gLGg9QnQoby5oZWFyZEFnbyksYz0iTm90aGluZyBpcyBnZXR0aW5nIHRocm91Z2guIik6by5sZXZlbD09PSJ3YWl0aW5nIj8oaD1vLm9wZW5pbmc/Ik9uZSBtb21lbnQiOiJXYWl0aW5nIixjPW8ub3BlbmluZz9gJHtlfSBpcyBjb21pbmcgdGhyb3VnaC5gOmBOb3RoaW5nIGhhcyBhcnJpdmVkIGZyb20gJHtlfSB5ZXQuYCk6by5oZWxkPyhjPW8ubGV2ZWw9PT0icHVsc2UiP2Ake2V9J3MgbmV4dCBoZWFydGJlYXQgaXMgbGF0ZS5gOiJUaGUgbmV0d29yayBqdXN0IGRyb3BwZWQuIixvLmxldmVsPT09InB1bHNlIiYmKGg9VHQpKTpvLmxldmVsPT09InB1bHNlIj8oaD1UdCxjPW8uaGVhcnRLbm93bj9gVGhhdCdzICR7ZX0ncyBoZWFydGJlYXQuJHthPyIgTm90aGluZyBlbHNlIGZpdHMuIjoiIn1gOiJUaGVpciBoZWFydGJlYXQgaXNuJ3QgcmVhZGFibGUgcmlnaHQgbm93LiIpOm8ubGV2ZWw9PT0iYnJlYXRoIj9jPW8uYnJlYXRoPT09bnVsbD8iVGhlIG5ldHdvcmsgaXMgdG9vIHdlYWsgZm9yIGEgZmFjZS4iOmAke2kmJiFvLmxheWVycy52b2ljZT8iVG9vIHdlYWsgZm9yIGEgZmFjZSBvciBhIHZvaWNlLiI6IlRvbyB3ZWFrIGZvciBhIGZhY2UuIn0gVGhhdCdzICR7ZX0gYnJlYXRoaW5nLmA6YSYmKGM9YFRvbyB3ZWFrIGZvciB2aWRlby4gVGhlc2UgZG90cyBtb3ZlIGJlY2F1c2UgJHtlfSBtb3Zlcy5gKTtVKCJvdmVyIixmKSx3ZShiKCJiaWciKSxoKSxVKCJzbWFsbCIsYyk7bGV0IGQ9YCR7bn0ke28ubGV2ZWx9JHshIW8uaGVsZH0ke28ubGV2ZWw9PT0iYnJlYXRoIiYmby5icmVhdGg9PT1udWxsfWA7ZCE9PVVzJiYoVXM9ZCxVKCJzcG9rZW4iLG4/YFlvdSBjYW4gc2VlICR7ZX0gb24gdmlkZW8uYDpvLmxldmVsPT09ImZhY2UiJiYhby5oZWxkP2BUaGUgZHJhd2luZyBpcyBtb3ZpbmcgYXMgJHtlfSBtb3Zlcy5gOltmLGgsY10uZmlsdGVyKEJvb2xlYW4pLmpvaW4oIi4gIikpKSxJdC50b2dnbGUoImxvc3QiLGwmJiFuKSxhfHxVKCJuYW1lIixlKSxiKCJ6b25lcyIpLmRhdGFzZXQubm93PW8uaGVsZD8iIjpvLmxldmVsLGIoInBpY3R1cmUiKS5zZXRBdHRyaWJ1dGUoImFyaWEtbGFiZWwiLGx8fG8uaGVsZD9gJHtlfSwgbm90IG1vdmluZ2A6e2ZhY2U6YEEgZHJhd2luZyBvZiAke2V9IG1hZGUgb2YgZG90cywgbW92aW5nIGFzIHRoZXkgbW92ZWAsYnJlYXRoOmAke2V9J3Mgc2hvdWxkZXJzLCBicmVhdGhpbmdgLHB1bHNlOmAke2V9J3MgaGVhcnRiZWF0YH1bby5sZXZlbF0pfWZ1bmN0aW9uIEN0KHtiaWc6byxzbWFsbDp0PSIiLGJ1dHRvbjplPSIiLG5vdGU6cz0iIn0pe1UoImNhbGxlciIsbyksYigiY2FsbGVyIikuY2xhc3NMaXN0LnRvZ2dsZSgibG9uZyIsby5sZW5ndGg+NiksVSgicmluZ3NtYWxsIix0KSxVKCJhbnN3ZXIiLGUpLFUoInJpbmdsYWJlbCIscyksYigiYW5zd2VyIikuaGlkZGVuPSFlLGIoInJpbmciKS5oaWRkZW49ITEsSXQuYWRkKCJjb3ZlcmVkIil9dmFyIEllPSgpPT57YigicmluZyIpLmhpZGRlbj0hMCxJdC5yZW1vdmUoImNvdmVyZWQiKX07ZnVuY3Rpb24gRHQobyx0LGUpe1UoImVuZGJpZyIsbyksVSgiZW5kc21hbGwiLHQpLGIoImFnYWluIikudGV4dENvbnRlbnQ9ZSxiKCJhZ2FpbiIpLmhpZGRlbj0hZSxiKCJlbmQiKS5oaWRkZW49ITEsZSYmYigiYWdhaW4iKS5mb2N1cyh7cHJldmVudFNjcm9sbDohMH0pfXZhciB6cz17aGFpcjoic2hvcnQiLHNraW46MixnbGFzc2VzOiExLGJlYXJkOiExfSxCcz17Z2V0OigpPT57dHJ5e3JldHVybnsuLi56cywuLi5KU09OLnBhcnNlKGxvY2FsU3RvcmFnZS5nZXRJdGVtKCJzdGlsbC1oZXJlLWxvb2siKSl9fWNhdGNoe3JldHVybnsuLi56c319fSxwdXQ6bz0+e3RyeXtsb2NhbFN0b3JhZ2Uuc2V0SXRlbSgic3RpbGwtaGVyZS1sb29rIixKU09OLnN0cmluZ2lmeShvKSl9Y2F0Y2h7fX19LHlpPXtsZXZlbDoid2FpdGluZyIsbGF5ZXJzOnt9LGZhY2U6bnVsbCxicmVhdGg6bnVsbCxiZWF0Om51bGwsaGVhcnRLbm93bjohMX07ZnVuY3Rpb24gSHMobyl7bGV0IHQ9bnVsbCxlPW51bGwscz0hMSxpPSExLG49ITEscj0wLGE9RGF0ZS5ub3coKSxsPW51bGwsaD1udWxsLGM9IiIsZj0wLGQ9bmV3IHR0LHU9bmV3IEV0LHA9bmV3IEgsZz1udWxsLHc9bnVsbCx5PSExLG09bnVsbCxrPTAsTT0wLHg9QnMuZ2V0KCksQT1pbXBvcnQobmV3IFVSTCgiL3NvdW5kLmpzIixsb2NhdGlvbi5ocmVmKS5ocmVmKS5jYXRjaCgoKT0+bnVsbCksUz1uZXcgeWUoYigibWluZSIpLGIoInByZXZpZXciKSk7ZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QuYWRkKCJjYWxsIiksUy5sb29rKHgpLGIoImxhYmVsIikudGV4dENvbnRlbnQ9IkNvbm5lY3RpbmciO2xldCBDPXY9Pnt0Py5yZWFkeVN0YXRlPT09MSYmdC5zZW5kKHR5cGVvZiB2PT0ic3RyaW5nInx8diBpbnN0YW5jZW9mIFVpbnQ4QXJyYXk/djpKU09OLnN0cmluZ2lmeSh2KSl9LEU9bmV3IHBlKGIoInZpZGVvIiksdj0+Qyh7Li4udix0eXBlOiJydGMifSksQyksUj0oKT0+e2lmKGl8fG58fCFiKCJlbmQiKS5oaWRkZW4pcmV0dXJuO1RlKGU/Lmxvb2ssISEoZSYmcykpO2xldCB2PWdsb2JhbFRoaXMuaXNTZWN1cmVDb250ZXh0JiZuYXZpZ2F0b3IubWVkaWFEZXZpY2VzPy5nZXRVc2VyTWVkaWE7ZSYmcyYmdiYmIWUubWFkZVVwJiYhdyYmTHMoKHc9bmV3IEFib3J0Q29udHJvbGxlcikuc2lnbmFsKS50aGVuKEQ9Pnt5PUR9KSxlJiZzP0N0KHtiaWc6ZS5uYW1lLHNtYWxsOiJpcyBjYWxsaW5nIixidXR0b246IkFuc3dlciIsbm90ZTplLm1hZGVVcD8iUHJhY3RpY2UgY2FsbCB3aXRoIG1hZGUtdXAgbW92ZW1lbnQuIE5vYm9keSBpcyByZWFsbHkgY2FsbGluZy4iOnY/IllvdXIgcGhvbmUgd2lsbCBhc2sgdG8gdXNlIHRoZSBjYW1lcmEgYW5kIG1pY3JvcGhvbmUuIElmIHRoZSBuZXR3b3JrIGdldHMgd2VhaywgZHJhd2luZ3MgdGhhdCBtb3ZlIGFzIHlvdSBib3RoIGRvIHRha2Ugb3Zlci4iOiJZb3UnbGwgc2VlIHRoZW0gb24gdmlkZW8uIElmIHlvdXIgbmV0d29yayBnZXRzIHdlYWssIGEgZHJhd2luZyB0aGF0IG1vdmVzIGFzIHRoZXkgZG8gdGFrZXMgb3Zlci4ifSk6Q3Qoe2JpZzoiTm90IGNhbGxpbmcgeWV0Iixub3RlOiJLZWVwIHRoaXMgcGFnZSBvcGVuLiBJdCB3aWxsIGNoYW5nZSB3aGVuIHRoZXkgY2FsbC4ifSl9O2Z1bmN0aW9uIEwoKXtpZihuKXJldHVybjt0PW5ldyBXZWJTb2NrZXQoYCR7bG9jYXRpb24ucHJvdG9jb2w9PT0iaHR0cHM6Ij8id3NzIjoid3MifTovLyR7bG9jYXRpb24uaG9zdH0vbGluZT9yb29tPSR7b30mYXM9cGhvbmVgKSx0LmJpbmFyeVR5cGU9ImFycmF5YnVmZmVyIjtsZXQgdj10O3Qub25vcGVuPSgpPT57cj0wLGE9RGF0ZS5ub3coKSxpJiZfKCl9LHQub25tZXNzYWdlPSh7ZGF0YTpEfSk9PntpZih2IT09dClyZXR1cm47aWYoYT1EYXRlLm5vdygpLHR5cGVvZiBEPT0ic3RyaW5nIilyZXR1cm4gRD09PSJwb25nIj9udWxsOlcoSlNPTi5wYXJzZShEKSk7bGV0IEk9bmV3IFVpbnQ4QXJyYXkoRCk7aWYoIWkpcmV0dXJuO2lmKElbMF09PT1IZSl7aD8uam9pbmVkJiZJLmxlbmd0aD09PTQmJihoLmxpbmUubm93PWgubm93LGgubGluZS5hY2soLi4ueHMoSSkpKTtyZXR1cm59aWYoSVswXT09PTUpcmV0dXJuIEUudGFrZShJKTtpZihJWzBdPT09NilyZXR1cm4gaD8udmlkZW8/LmdvdChJKTtpZihJWzBdIT09QmUpcmV0dXJuO2xldHtzZXE6SixwYWNrZXRzOkd9PW9lKEkpO2ZvcihsZXQgUSBvZiBHKXRyeXtkLmFjY2VwdChRLERhdGUubm93KCkpfWNhdGNoKFJlKXtjb25zb2xlLndhcm4oUmUpfW09SixrPURhdGUubm93KCkscSgpfSx0Lm9uY2xvc2U9KHtjb2RlOkR9KT0+e2lmKCEodiE9PXR8fG4pKXtpZihoPy5sZWF2ZSgpLEQ9PT00MDAxKXJldHVybiBuPSEwLG50KCksRHQoIk9wZW4gc29tZXdoZXJlIGVsc2UiLCJUaGlzIGNhbGwgd2FzIG9wZW5lZCBpbiBhbm90aGVyIHBsYWNlLCBzbyBpdCBzdG9wcGVkIGhlcmUuIiwiQnJpbmcgaXQgYmFjayBoZXJlIik7c2V0VGltZW91dChMLE1hdGgubWluKDhlMyw1MDAqMS43KipyKyspKX19fWZ1bmN0aW9uIHEoKXtsZXQgdj17ZmFjZToyNDAsdm9pY2U6MjQwLGJyZWF0aDo2MDB9W2g/LmxpbmUubGV2ZWw/PyJmYWNlIl0/PzEyMDA7bT09PW51bGx8fERhdGUubm93KCktTTx2fHwoQyhNcyhtLERhdGUubm93KCktaykpLG09bnVsbCxNPURhdGUubm93KCkpfWZ1bmN0aW9uIF8oKXtjPUpTT04uc3RyaW5naWZ5KGguYWJvdXQoKSksQyh7dHlwZToiYW5zd2VyIixtZTpoLmFib3V0KCl9KSxzJiZoLmpvaW4oKX1mdW5jdGlvbiBXKHYpe2lmKHYudHlwZT09PSJoZWxsbyIpdi5zZXNzaW9uIT09ZT8uc2Vzc2lvbj8oZD1uZXcgdHQsdT1uZXcgRXQscD1uZXcgSCh2Lmxvb2spKTpKU09OLnN0cmluZ2lmeSh2Lmxvb2spIT09SlNPTi5zdHJpbmdpZnkoZS5sb29rKSYmKHAubG9vaz17Li4ucC5sb29rLC4uLnYubG9va30pLGU9dixzPSEwLFUoIm5hbWUiLHYubmFtZSksYigibGFiZWwiKS50ZXh0Q29udGVudD12Lm1hZGVVcD8iTWFkZS11cCBtb3ZlbWVudCI6IkxpdmUiLGRvY3VtZW50LnRpdGxlPWAke3YubmFtZX0gaXMgY2FsbGluZ2AsaXx8KGIoImVuZCIpLmhpZGRlbj0hMCksUigpO2Vsc2UgaWYodi50eXBlPT09InJ0YyIpaSYmKHYud2F5PT09InVwIj9oLmhlYXIodik6RS5oZWFyKHYpKT8uY2F0Y2goRD0+Y29uc29sZS53YXJuKCJ2aWRlbyIsRCkpO2Vsc2UgaWYodi50eXBlPT09ImNhbGxlciIpe2xldCBEPXM7cz12LmhlcmUsaSYmKHMmJiFEP18oKTpzfHxoLmxlYXZlKCkpLFIoKX1lbHNlIHYudHlwZT09PSJieWUiJiYoaSYmKG50KCksRHQoIkNhbGwgZW5kZWQiLGAke2U/Lm5hbWU/PyJUaGV5In0gZW5kZWQgdGhlIGNhbGwuYCwiIikpLGk9ITEsZT1udWxsLHM9ITEsUigpKX1sZXQgbnQ9KCk9PntpPSExLEUuY2xvc2UoKSxkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5yZW1vdmUoInZpZGVvIiwiaW5jYWxsIiwibG9zdCIpLGIoImxvb2tzIikuaGlkZGVuPSEwLGg/LmVuZCgpLGg9bnVsbCxnPy5odXNoKCksbmF2aWdhdG9yLnZpYnJhdGU/LigwKX07ZnVuY3Rpb24gbXQoKXtpZighaClyZXR1cm47aC5sb29rPXg7bGV0IHY9SlNPTi5zdHJpbmdpZnkoaC5hYm91dCgpKTtpJiZ2IT09YyYmKGM9dixDKGguYWJvdXQoKSkpO2xldCBEPWguYWJsZSxJPWgubWljPT09Im9uIixKPWguY2FtZXJhPT09Im9uIjtnPy5yb3V0ZShJKSxiKCJ0YWxrIikuaGlkZGVuPWIoImxvb2siKS5oaWRkZW49YigiY2FtZXJhIikuaGlkZGVuPSFELGIoIm1pbmUiKS5oaWRkZW49IUR8fGguY2FtZXJhPT09ImFza2luZyIsYigidGFsayIpLnNldEF0dHJpYnV0ZSgiYXJpYS1wcmVzc2VkIiwhSSksVSgidGFsa3RleHQiLHtibG9ja2VkOiJNaWMgYmxvY2tlZCIsbm9uZToiTm8gbWljIixvZmY6IlVubXV0ZSJ9W2gubWljXT8/Ik11dGUiKSxiKCJjYW1lcmEiKS5zZXRBdHRyaWJ1dGUoImFyaWEtcHJlc3NlZCIsIUopLFUoImNhbWVyYXRleHQiLHtibG9ja2VkOiJDYW1lcmEgYmxvY2tlZCIsbm9uZToiTm8gY2FtZXJhIixvZmY6IkNhbWVyYSBvbiJ9W2guY2FtZXJhXT8/IkNhbWVyYSBvZmYiKX1iKCJhbnN3ZXIiKS5vbmNsaWNrPWFzeW5jKCk9Pnt3Py5hYm9ydCgpLGk9ITAsSWUoKSxkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5hZGQoImluY2FsbCIpLGQ9bmV3IHR0LHU9bmV3IEV0LGIoImVuZCIpLmhpZGRlbj0hMCxnPz89bmV3IFN0LGcuY3R4LnJlc3VtZSgpLGg9bmV3IE1lKGIoInByZXZpZXciKSxDLG10KSxoLmxvb2s9eCxoLndhcm1lZD15LFMuZnJlc2goeCksaC5vcGVuKCksXygpLG10KCksbmF2aWdhdG9yLndha2VMb2NrPy5yZXF1ZXN0KCJzY3JlZW4iKS5jYXRjaCgoKT0+e30pO2xldCB2PWF3YWl0IEE7diYmIWcuZGVjb2RlciYmZy5sb2FkKHYuT3B1c0RlY29kZXIpfSxiKCJoYW5nIikub25jbGljaz0oKT0+e0Moe3R5cGU6Imh1bmcifSksbnQoKSxEdCgiQ2FsbCBlbmRlZCIsIllvdSBlbmRlZCB0aGUgY2FsbC4iLCJSZWpvaW4iKX0sYigiYWdhaW4iKS5vbmNsaWNrPSgpPT57YigiZW5kIikuaGlkZGVuPSEwLG4mJihuPSExLEwoKSksaT0hMSxSKCl9LGIoInRhbGsiKS5vbmNsaWNrPSgpPT5oPy5mbGlwTWljKCksYigiY2FtZXJhIikub25jbGljaz0oKT0+aD8uZmxpcENhbWVyYSgpO2xldCBPdD1UcyhiKCJoYWlyIiksYigieW91Iiksdj0+e3g9ey4uLngsLi4udn0sQnMucHV0KHgpLFMubG9vayh4KSxPdCh4KSxtdCgpfSk7YigibG9vayIpLm9uY2xpY2s9KCk9PntPdCh4KSxiKCJsb29rcyIpLmhpZGRlbj0hMSxiKCJkb25lIikuZm9jdXMoKX0sYigiZG9uZSIpLm9uY2xpY2s9KCk9PntiKCJsb29rcyIpLmhpZGRlbj0hMCxiKCJsb29rIikuZm9jdXMoKX0sYWRkRXZlbnRMaXN0ZW5lcigib25saW5lIiwoKT0+e3Q/LnJlYWR5U3RhdGUhPT0xJiYocj0wLHQ/LmNsb3NlKCksTCgpKX0pLGFkZEV2ZW50TGlzdGVuZXIoInBhZ2VoaWRlIiwoKT0+e2kmJkMoe3R5cGU6Imh1bmcifSl9KSxhZGRFdmVudExpc3RlbmVyKCJwYWdlc2hvdyIsdj0+e3YucGVyc2lzdGVkJiZsb2NhdGlvbi5yZWxvYWQoKX0pLGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoInZpc2liaWxpdHljaGFuZ2UiLCgpPT57ZG9jdW1lbnQuaGlkZGVufHwoZz8uY3R4LnJlc3VtZSgpLGg/Lm1pY3JvcGhvbmU/LmN0eD8ucmVzdW1lKCksaSYmbmF2aWdhdG9yLndha2VMb2NrPy5yZXF1ZXN0KCJzY3JlZW4iKS5jYXRjaCgoKT0+e30pKX0pLHNldEludGVydmFsKCgpPT57aWYocSgpLHQ/LnJlYWR5U3RhdGUhPT0xKXJldHVybjtsZXQgdj1EYXRlLm5vdygpLWE7aWYodj4yNGUzKXthPURhdGUubm93KCk7bGV0IEQ9dDt0PW51bGwsRC5jbG9zZSgpLGg/LmxlYXZlKCksTCgpfWVsc2Ugdj4xMWUzJiZ2JTRlMzwyNjAmJkMoInBpbmciKX0sMjUwKTtsZXQgTnQ9e3ZpZGVvOiIiLGZhY2U6IlRoZXkgc2VlIHlvdXIgZHJhd2luZyIsdm9pY2U6IlRoZXkgY2FuIG9ubHkgaGVhciB5b3UiLGhlcmU6IlRoZXkga25vdyB5b3UncmUgaGVyZSIsbm90aGluZzoiTm90IHJlYWNoaW5nIHRoZW0ifTtmdW5jdGlvbiBSdCh2LEQpe2lmKCFofHxiKCJtaW5lIikuaGlkZGVuKXJldHVybjtsZXQgST1oLnJlYWNoaW5nLEo9aC5qb2luZWQmJkQtaC5qb2luZWRBdDw1ZTMsRz1oLmNhbWVyYT09PSJvbiIsUT1HJiYoST09PSJ2aWRlbyJ8fEp8fGgudHJhY2tlci5zdGF0ZSE9PSJyZWFkeSImJkkhPT0ibm90aGluZyIpO1MuZHJhdyhHP2guZWNoby5sb29rKEQpOnlpLHYse3JlYWw6USxvdXRsaW5lOiFHfSksYigibWluZSIpLmNsYXNzTGlzdC50b2dnbGUoImZhaW50IixHJiYhSiYmKEk9PT0ibm90aGluZyJ8fFEmJkkhPT0idmlkZW8iKSksVSgibWluZXdvcmQiLEc/SiYmSSE9PSJ2aWRlbyI/IiI6ST09PSJmYWNlInx8ST09PSJ2aWRlbyJ8fGgubWljPT09Im9uInx8SSE9PSJ2b2ljZSI/TnRbSV06TnQuaGVyZToiQ2FtZXJhIGlzIG9mZiIpfWxldCBKdD12PT57bGV0IEQ9TWF0aC5taW4oMTAwLHYtKGw/P3YpKTtpZihsPXYsaSYmZSl7bGV0IEk9RGF0ZS5ub3coKSxKPXUuZWFzZShkLmxvb2soSSksSSksRz1FLmxvb2soKTtmb3IobGV0IFEgb2YgZC50YWtlVm9pY2UoSSkpZz8ucGxheShRKTtTZShKLHAsZS5uYW1lLEQsITAsRyksR3x8Si5sZXZlbD09PSJmYWNlIj9mPTA6Znx8PUksaCYmKGguZG93bj1mJiZJLWY+MTUwMD8id2VhayI6ImZpbmUiKSxSdChELEkpfXJlcXVlc3RBbmltYXRpb25GcmFtZShKdCl9O0woKSxSKCkscmVxdWVzdEFuaW1hdGlvbkZyYW1lKEp0KSxsb2NhdGlvbi5zZWFyY2guaW5jbHVkZXMoInRlc3QiKSYmKGdsb2JhbFRoaXMuc3RpbGxIZXJlPXtnZXQgc2Vlbigpe3JldHVybiBkLmxvb2soRGF0ZS5ub3coKSl9LGdldCBsYXRlKCl7cmV0dXJuIE1hdGgucm91bmQoZC52b2ljZURlbGF5KX0sZ2V0IGhlYXJkKCl7cmV0dXJuIGc/LmhlYXJkPz8wfSxnZXQgYW5zd2VyZWQoKXtyZXR1cm4gaX0sZ2V0IHBhY2tldHMoKXtyZXR1cm4gZC5wYWNrZXRzfSxnZXQgdmlkZW8oKXtyZXR1cm4gRS5zaG93aW5nfSxnZXQgZnJhbWVzKCl7cmV0dXJuIEUudGltZXMubGVuZ3RofSxnZXQgbWUoKXtyZXR1cm4gaCYme2NhbWVyYTpoLmNhbWVyYSxtaWM6aC5taWMsdHJhY2tlcjpoLnRyYWNrZXIuc3RhdGUscmF0ZTpNYXRoLnJvdW5kKGgudHJhY2tlci5yYXRlKSx0b29rOk1hdGgucm91bmQoaC50cmFja2VyLnRvb2spLGxldmVsOmgubGluZS5sZXZlbCxrYnBzOk1hdGgucm91bmQoaC5saW5lLmticHMqMTApLzEwLHJlYWNoaW5nOmgucmVhY2hpbmcsdmlkZW86aC52aWRlbyYme3NlbmRpbmc6aC52aWRlby5zZW5kaW5nLHNlZW46aC52aWRlby5zZWVuLGticHM6TWF0aC5yb3VuZChoLnZpZGVvLmticHMpLHJlc3Q6TWF0aC5tYXgoMCxoLnZpZGVvLnJlc3RVbnRpbC1EYXRlLm5vdygpKX19fX0pfXZhciBDZT1jbGFzc3trYnBzPTEvMDtxdWV1ZT1bXTtmbHlpbmc9W107Ynl0ZXM9MDtsYXN0PW51bGw7cmVjZW50PVtdO2NvbnN0cnVjdG9yKHQsZT0xODApe3RoaXMuZGVsaXZlcj10LHRoaXMubGF0ZW5jeT1lfXNldE5ldHdvcmsodCl7dGhpcy5rYnBzPXR9c2VuZD0odCxlKT0+e2xldCBzPXtieXRlczp0LGxheWVyOmUsbGVmdDoodC5sZW5ndGgraWUpKjh9O2U9PT0ic3RhdHVzIj90aGlzLnF1ZXVlLnVuc2hpZnQocyk6dGhpcy5xdWV1ZS5wdXNoKHMpfTtkcm9wPXQ9Pnt0aGlzLnF1ZXVlPXRoaXMucXVldWUuZmlsdGVyKGU9PiF0LmluY2x1ZGVzKGUubGF5ZXIpKX07dGljayh0KXtsZXQgZT10aGlzLmticHM9PT0xLzA/MS8wOih0LSh0aGlzLmxhc3Q/P3QpKSp0aGlzLmticHM7Zm9yKHRoaXMubGFzdD10O3RoaXMucXVldWUubGVuZ3RoJiZlPjA7KXtsZXQgcz10aGlzLnF1ZXVlWzBdLGk9TWF0aC5taW4ocy5sZWZ0LGUpO2lmKHMubGVmdC09aSxlLT1pLHMubGVmdD4wKWJyZWFrO3RoaXMucXVldWUuc2hpZnQoKSx0aGlzLmJ5dGVzKz1zLmJ5dGVzLmxlbmd0aCtpZSx0aGlzLnJlY2VudC5wdXNoKHtub3c6dCxzaXplOnMuYnl0ZXMubGVuZ3RoK2llfSksdGhpcy5mbHlpbmcucHVzaCh7YXQ6dCt0aGlzLmxhdGVuY3ksYnl0ZXM6cy5ieXRlc30pfWZvcih0aGlzLnJlY2VudD10aGlzLnJlY2VudC5maWx0ZXIocz0+dC1zLm5vdzw0ZTMpO3RoaXMuZmx5aW5nLmxlbmd0aCYmdGhpcy5mbHlpbmdbMF0uYXQ8PXQ7KXRoaXMuZGVsaXZlcih0aGlzLmZseWluZy5zaGlmdCgpLmJ5dGVzLHQpfWJhY2tsb2c9KCk9PnRoaXMucXVldWUucmVkdWNlKCh0LGUpPT50K2UubGVmdCwwKS9NYXRoLm1heCh0aGlzLmticHMsLjAwMSk7Z2V0IHJhdGUoKXtyZXR1cm4gdGhpcy5yZWNlbnQucmVkdWNlKCh0LGUpPT50K2Uuc2l6ZSwwKSo4LzRlM319O3ZhciBiaT1bODMsNzIsNDldO2Z1bmN0aW9uIFZzKG8pe2lmKGJpLnNvbWUoKHIsYSk9Pm9bYV0hPT1yKSl0aHJvdyBuZXcgRXJyb3IoIlRoaXMgaXMgbm90IGEgU3RpbGwgSGVyZSByZWNvcmRpbmcuIik7bGV0IHQ9b1szXXxvWzRdPDw4LGU9SlNPTi5wYXJzZShuZXcgVGV4dERlY29kZXIoKS5kZWNvZGUoby5zdWJhcnJheSg1LDUrdCkpKSxzPW5ldyB4dCxpPVtdLG49NSt0O2Zvcig7bisyPD1vLmxlbmd0aDspe2xldCByPW9bbl18b1tuKzFdPDw4LGE9cy5kZWNvZGUoby5zdWJhcnJheShuKzIsbisyK3IpKTtuKz0yK3IsYSYmKGEua2luZD09PU8uc3RhdHVzP2kucHVzaCh7a2luZDoic3RhdHVzIix0OmEudCxwcmVzZW50OmEucHJlc2VudH0pOmEua2luZD09PU8ucHVsc2U/YS5iZWF0cy5mb3JFYWNoKGw9PmkucHVzaCh7a2luZDoiYmVhdCIsdDpsfSkpOmEua2luZD09PU8uYnJlYXRoP2EudmFsdWVzLmZvckVhY2goKGwsaCk9PmkucHVzaCh7a2luZDoiYnJlYXRoIix0OmEudC0oYS52YWx1ZXMubGVuZ3RoLTEtaCkqQXQsdmFsdWU6bCxzdGVhZHk6YS5zdGVhZHl9KSk6YS5raW5kPT09Ty52b2ljZT9hLnBpZWNlcy5mb3JFYWNoKChsLGgpPT5pLnB1c2goe2tpbmQ6InZvaWNlIix0OmEudCtoKlYscGllY2U6bH0pKTphLmZyYW1lcy5mb3JFYWNoKChsLGgpPT5pLnB1c2goe2tpbmQ6ImZhY2UiLHQ6YS50LShhLmZyYW1lcy5sZW5ndGgtMS1oKSphLnN0ZXAscG9pbnRzOmwsdGFsa2luZzphLnRhbGtpbmd9KSkpfXJldHVybiBpLnNvcnQoKHIsYSk9PnIudC1hLnQpLHsuLi5lLGV2ZW50czppfX12YXIgTHQ9MzAsa2k9Ik02IDRoNHYxNkg2ek0xNCA0aDR2MTZoLTR6Iix2aT0iTTcgNGwxMyA4LTEzIDh6Iixlcz0iQSBjYWxsIHRoYXQgc2hvd3MgeW91J3JlIHRoZXJlIHdoZW4gdGhlIG5ldHdvcmsgY2FuJ3QgY2FycnkgdmlkZW8uIixOLFgsT2U9W10scHQ9bnVsbCwkPTAsX3Q9MCxHdD0hMSxzcz0hMSxEZT0hMSxLdD0hMSx1dD1MdCxpcz1udWxsLExlPWNsYXNze2luZGV4PTA7cGhvbmU9bmV3IHR0O2NvbnN0cnVjdG9yKHQpe2lmKHRoaXMubGluaz1uZXcgQ2UoKGUscyk9PnRoaXMucGhvbmUuYWNjZXB0KGUscykpLHRoaXMuc2VuZGVyPW5ldyBmdCh0aGlzLmxpbmsuc2VuZCx0aGlzLmxpbmsuZHJvcCx0aGlzLmxpbmsuYmFja2xvZyksdGhpcy5zZW5kZXIudXNlVm9pY2UoTi52b2ljZSksdGhpcy5maWd1cmU9bmV3IEgoTi5sb29rKSx0aGlzLmZpZ3VyZS5jYWxtPUh0LHQpZm9yKHRoaXMuc2VuZGVyLnRha2Uoe2tpbmQ6InN0YXR1cyIsdCxwcmVzZW50OiEwfSk7Ti5ldmVudHNbdGhpcy5pbmRleF0udDx0Oyl0aGlzLmluZGV4Kyt9c3RlcCh0LGUpe3RoaXMuc2VuZGVyLnNldE5ldHdvcmsoZSksdGhpcy5saW5rLnNldE5ldHdvcmsoZSk7bGV0e2V2ZW50czpzfT1OO2Zvcig7dGhpcy5pbmRleDxzLmxlbmd0aCYmc1t0aGlzLmluZGV4XS50PD10Oyl0aGlzLnNlbmRlci50YWtlKHNbdGhpcy5pbmRleCsrXSk7dGhpcy5saW5rLnRpY2sodCl9fTtmdW5jdGlvbiBNaShvKXtsZXQgdD1YLnNlbmRlci5uZWVkcyxlPVtbMCwwXSxbLjIsMF0sWy4yMSx0LnB1bHNlXSxbLjQ2LHQuYnJlYXRoKi45OF0sWy40Nyx0LmJyZWF0aF0sWy43Myx0LmZhY2UqLjk4XSxbLjc0LHQuZmFjZV0sWzEsTHRdXTtmb3IobGV0IHM9MTtzPGUubGVuZ3RoO3MrKylpZihvPD1lW3NdWzBdKXtsZXRbaSxuXT1lW3MtMV0sW3IsYV09ZVtzXSxsPShvLWkpLyhyLWkpO3JldHVybiBuPjA/biooYS9uKSoqbDpsPDE/MDphfXJldHVybiBMdH12YXIgV3Q9W1swLDFlM10sWzZlMywxZTNdLFs2ODAwLDYwMF0sWzExNDAwLDYwMF0sWzEyMTAwLDMzMF0sWzE2MzAwLDMzMF0sWzE3MTAwLDFlM10sWzE5NzAwLDFlM10sWzIwMTAwLDYwXSxbMjg0MDAsNjBdLFsyOWUzLDFlM11dO2Z1bmN0aW9uIF9zKCl7bGV0IG89JC1fdCx0PTFlMztmb3IobGV0IGU9MTtlPFd0Lmxlbmd0aDtlKyspaWYobzw9V3RbZV1bMF0pe2xldFtzLGldPVd0W2UtMV0sW24scl09V3RbZV07dD1pKyhyLWkpKihvLXMpLyhuLXMpO2JyZWFrfW8+V3QuYXQoLTEpWzBdJiYoS3Q9ITEpLE1hdGgucm91bmQodCkhPT1OdW1iZXIoYigibmV0d29yayIpLnZhbHVlKSYmKGIoIm5ldHdvcmsiKS52YWx1ZT10LGFzKCkpfWZ1bmN0aW9uIFdzKCl7X3Q9RGUmJk4ubWFkZVVwPzgzMDA6Ti52b2ljZT8wOjkwMDtsZXQgbz1NYXRoLm1heCgwLF90LTM2MDApOyQ9byxwdD8uaHVzaCgpLFg9bmV3IExlKG8pO2ZvcihsZXQgdCBvZiBPZSl0LmZlZWQ9bmV3IExlKG8pO2lmKCFOLnZvaWNlKWZvcig7JDxfdDspb3MoMWUzLzYwKX1mdW5jdGlvbiBvcyhvKXskKz1vLFguc3RlcCgkLHV0KSxYLmZpZ3VyZS51cGRhdGUoWC5waG9uZS5sb29rKCQpLG8pO2ZvcihsZXQgdCBvZiBPZSl0LmZlZWQuc3RlcCgkLHQuc3BlZWQoJC1fdCkpLHQuZmVlZC5maWd1cmUudXBkYXRlKHQuZmVlZC5waG9uZS5sb29rKCQpLG8pfWZ1bmN0aW9uIG5zKG8pe2xldCB0PVgucGhvbmUubG9vaygkKTskPDI2MDAmJk4udm9pY2UmJnQubGV2ZWw9PT0id2FpdGluZyI/WC5maWd1cmUuZmFkZS5ib2R5PTE6U2UodCxYLmZpZ3VyZSxOLm5hbWUsbyxOLnZvaWNlKTtmb3IobGV0IGUgb2YgT2UpZS52aXNpYmxlJiZlLmRyYXcoKX1mdW5jdGlvbiBHcyhvKXtsZXQgdD1NYXRoLm1pbigxMDAsby0oaXM/P28pKTtpZihpcz1vLEd0KXtLdCYmX3MoKSxvcyh0KTtmb3IobGV0IHMgb2YgWC5waG9uZS50YWtlVm9pY2UoJCkpcHQ/LnBsYXkocyk7bnMoMCk7bGV0IGU9TWF0aC5taW4oJCxOLmxlbmd0aCk7YigiYmFyIikuZmlyc3RFbGVtZW50Q2hpbGQuc3R5bGUud2lkdGg9YCR7ZS9OLmxlbmd0aCoxMDB9JWAsVSgiY2xvY2siLGAke01hdGguZmxvb3IoZS82ZTQpfToke1N0cmluZyhNYXRoLmZsb29yKGUvMWUzKSU2MCkucGFkU3RhcnQoMiwiMCIpfWApLCQ+PU4ubGVuZ3RoJiYoaXQoITEpLER0KCJUaGF0IHdhcyB0aGUgbWludXRlIixOLm1hZGVVcD8iSW4gYSByZWFsIGNhbGwsIGV2ZXJ5IG1vdmVtZW50IGNvbWVzIGZyb20gdGhlIHBlcnNvbidzIGNhbWVyYS4gVGhpcyBtaW51dGUgd2FzIG1hZGUgdXAgdG8gc2hvdyB0aGUgZHJhd2luZy4iOmBUaGlzIHdhcyBhIHJlY29yZGluZywgbm90IGEgbGl2ZSBjYWxsLiR7RGU/IiI6YCBTdGlsbCBIZXJlIGlzICR7ZXNbMF0udG9Mb3dlckNhc2UoKX0ke2VzLnNsaWNlKDEpfWB9YCwiUGxheSBhZ2FpbiIpKX1yZXF1ZXN0QW5pbWF0aW9uRnJhbWUoR3MpfWZ1bmN0aW9uIGl0KG8pe0d0PW8sc3M9ITEsaXM9bnVsbCxvP3B0Py5jdHgucmVzdW1lKCk6cHQ/Lmh1c2goKSxiKCJpY29uIikuc2V0QXR0cmlidXRlKCJkIixvP2tpOnZpKSxiKCJ0b2dnbGUiKS5zZXRBdHRyaWJ1dGUoImFyaWEtbGFiZWwiLG8/IlBhdXNlIjoiUGxheSIpfWZ1bmN0aW9uIGFzKCl7bGV0IG89YigibmV0d29yayIpLnZhbHVlLzFlMzt1dD1NaShvKSxiKCJ0cmFjayIpLnN0eWxlLnNldFByb3BlcnR5KCItLWF0IixgJHtvKjEwMH0lYCk7bGV0IHQ9dXQ9PT0wPyJubyBzaWduYWwiOmAke3V0PDE/dXQudG9GaXhlZCgxKTpNYXRoLnJvdW5kKHV0KX0ga2JpdC9zYDtVKCJzcGVlZCIsdCksYigibmV0d29yayIpLnNldEF0dHJpYnV0ZSgiYXJpYS12YWx1ZXRleHQiLHQpfWZ1bmN0aW9uIHhpKCl7bGV0IG89Ti5uYW1lLHQ9ZT0+KCk9PmU7Zm9yKGxldFtlLHMsaV1vZltbdChMdCksIjMwIGtiaXQvcyIsYEEgZmFjZSB0aGF0IG1vdmVzIHdoZW4gJHtvfSBtb3Zlcy5gXSxbdCgyKSwiMiBrYml0L3MiLGAke299J3MgYnJlYXRoaW5nLmBdLFt0KC4zKSwiMC4zIGtiaXQvcyIsYCR7b30ncyBoZWFydGJlYXQuYF0sW249Pm48MTUwMD9MdDowLCJOb3RoaW5nIiwiVGhlIGxhc3QgcGljdHVyZSwgaGVsZCBzdGlsbCwgYW5kIGhvdyBsb25nIGFnbyBpdCB3YXMuIl1dKXtsZXQgbj1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJsaSIpLHI9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiZGl2IiksYT1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJjYW52YXMiKSxsPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoInNwYW4iKSxoPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImgzIiksYz1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJwIik7ci5jbGFzc05hbWU9InZpZXciLGwuY2xhc3NOYW1lPSJzaW5jZSIsaC50ZXh0Q29udGVudD1zLGMudGV4dENvbnRlbnQ9aSxhLnNldEF0dHJpYnV0ZSgiYXJpYS1oaWRkZW4iLCJ0cnVlIiksci5hcHBlbmQoYSxsKSxuLmFwcGVuZChyLGgsYyksYigiZm91ciIpLmFwcGVuZChuKTtsZXQgZj17c3BlZWQ6ZSx2aXNpYmxlOiExLGRyYXcoKXtsZXQgZD1NYXRoLm1pbigyLGRldmljZVBpeGVsUmF0aW98fDEpLHU9YS5jbGllbnRXaWR0aCxwPWEuY2xpZW50SGVpZ2h0LGc9Zi5mZWVkLmZpZ3VyZSx3PWEuZ2V0Q29udGV4dCgiMmQiKTsoYS53aWR0aCE9PU1hdGgucm91bmQodSpkKXx8YS5oZWlnaHQhPT1NYXRoLnJvdW5kKHAqZCkpJiYoYS53aWR0aD1NYXRoLnJvdW5kKHUqZCksYS5oZWlnaHQ9TWF0aC5yb3VuZChwKmQpLGcuZHJhd249IiIpLGYubGFzdCE9PWcmJihmLmxhc3Q9ZyxnLmRyYXduPSIiLGcuZmxvb3I9Wy44NSwxLjA1XSxnLnNlYXQ9KGssTSk9Pih7UzpNYXRoLm1pbihNKi40NCxrKi42Miksb3g6ayouNSxveTpNKi40MixoeTpNKi40NX0pKSx3LnNldFRyYW5zZm9ybShkLDAsMCxkLDAsMCksZy5kcmF3KHcsdSxwKSxyLnN0eWxlLnNldFByb3BlcnR5KCItLXNreSIsZy5zY2VuZSgpLnNreSk7bGV0IHk9Zi5mZWVkLnBob25lLmxvb2soJCksbT15LmxldmVsPT09InNpbGVudCJ8fHkubGV2ZWw9PT0iYXdheSI/QnQoeS5oZWFyZEFnbyk6IiI7bC50ZXh0Q29udGVudCE9PW0mJihsLnRleHRDb250ZW50PW0pfX07T2UucHVzaChmKSxuZXcgSW50ZXJzZWN0aW9uT2JzZXJ2ZXIoKFtkXSk9PntmLnZpc2libGU9ZC5pc0ludGVyc2VjdGluZyxmLnZpc2libGUmJmYuZmVlZCYmZi5kcmF3KCl9KS5vYnNlcnZlKHIpfX1hc3luYyBmdW5jdGlvbiBLcyhvLHQ9ITEpe3QmJmRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LmFkZCgiZnJvbnQiKSxEZT10LE49VnMobyk7bGV0IGU9bmV3IERhdGUoYCR7Ti5tYWRlQXR9VDEyOjAwYCkudG9Mb2NhbGVEYXRlU3RyaW5nKHZvaWQgMCx7ZGF5OiJudW1lcmljIixtb250aDoibG9uZyIseWVhcjoibnVtZXJpYyJ9KTtiKCJsYWJlbCIpLnRleHRDb250ZW50PU4ubWFkZVVwPyJNYWRlLXVwIG1vdmVtZW50LiBOb2JvZHkgd2FzIGZpbG1lZC4iOmBSZWNvcmRpbmcsICR7ZX1gO2xldCBzPSgpPT57S3Q9ITEsYXMoKSwhR3QmJmIoInJpbmciKS5oaWRkZW4mJmIoImVuZCIpLmhpZGRlbiYmaXQoITApfTtiKCJuZXR3b3JrIikuYWRkRXZlbnRMaXN0ZW5lcigiaW5wdXQiLHMpO2ZvcihsZXQgbiBvZiBiKCJ6b25lcyIpLmNoaWxkcmVuKW4ub25jbGljaz0oKT0+e2IoIm5ldHdvcmsiKS52YWx1ZT1uLmRhdGFzZXQudG8scygpfTtiKCJ0b2dnbGUiKS5hZGRFdmVudExpc3RlbmVyKCJjbGljayIsKCk9Pml0KCFHdCkpO2xldCBpPSgpPT57S3Q9RGUmJiFOLnZvaWNlJiYhSHQsYigibmV0d29yayIpLnZhbHVlPTFlMyxhcygpfTtpZihiKCJhZ2FpbiIpLmFkZEV2ZW50TGlzdGVuZXIoImNsaWNrIiwoKT0+e2IoImVuZCIpLmhpZGRlbj0hMCx1dD1MdCxXcygpLGkoKSxpdCghMCl9KSxkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCJ2aXNpYmlsaXR5Y2hhbmdlIiwoKT0+e2RvY3VtZW50LmhpZGRlbj9HdCYmKGl0KCExKSxzcz0hTi52b2ljZSk6c3MmJml0KCEwKX0pLHQmJnhpKCksV3MoKSxpKCksdHx8VSgibmFtZSIsTi5uYW1lKSxyZXF1ZXN0QW5pbWF0aW9uRnJhbWUoR3MpLE4udm9pY2Upe2xldCBuPWltcG9ydChuZXcgVVJMKCIvc291bmQuanMiLGxvY2F0aW9uLmhyZWYpLmhyZWYpLmNhdGNoKCgpPT5udWxsKTtUZShOLmxvb2ssITApLHQ/Q3Qoe2JpZzoiU3RpbGwgSGVyZSIsc21hbGw6ZXMsYnV0dG9uOiJQbGF5Iixub3RlOmBPbmUgcmVhbCBtaW51dGUsIHJlY29yZGVkIG9uICR7ZX0uIEl0IGlzbid0IGxpdmUuIERyYWcgdGhlIHNsaWRlciB0byB3ZWFrZW4gdGhlIG5ldHdvcmsuYH0pOkN0KHtiaWc6Ti5uYW1lLHNtYWxsOiJvbmUgbWludXRlLCBrZXB0IGZyb20gYSBjYWxsIixidXR0b246IlBsYXkiLG5vdGU6YFRoaXMgaXMgYSByZWNvcmRpbmcgZnJvbSAke2V9LiBJdCBpc24ndCBsaXZlLiBWaWRlbyBpcyBuZXZlciBrZXB0LCBvbmx5IHRoZWlyIHZvaWNlIGFuZCB3aGF0IHRoZSBjYW1lcmEgcmVhZC5gfSksYigiYW5zd2VyIikub25jbGljaz1hc3luYygpPT57SWUoKSxwdD1uZXcgU3Q7bGV0IHI9YXdhaXQgbjtyJiZhd2FpdCBwdC5sb2FkKHIuT3B1c0RlY29kZXIpLGl0KCEwKX19ZWxzZSBucygwKSxpdCghSHQpO2xvY2F0aW9uLnNlYXJjaC5pbmNsdWRlcygidGVzdCIpJiYoZ2xvYmFsVGhpcy5zdGlsbEhlcmU9e2dldCBzZWVuKCl7cmV0dXJuIFgucGhvbmUubG9vaygkKX0sZ2V0IGNsb2NrKCl7cmV0dXJuICR9LGdldCBmaWd1cmUoKXtyZXR1cm4gWC5maWd1cmV9LGdldCBoZWFyZCgpe3JldHVybiBwdD8uaGVhcmR9LGp1bXAobil7Zm9yKDskPG47KUt0JiZfcygpLG9zKDFlMy82MCk7bnMoMCl9LHBsYXk6aXR9KX12YXJbLGhzLE5lXT1sb2NhdGlvbi5wYXRobmFtZS5zcGxpdCgiLyIpO3RyeXtpZihWdCgpLGhzPT09ImMiJiZOZSlIcyhOZSk7ZWxzZXtsZXQgbztpZihocz09PSJtIiYmTmUpe2xldCB0PWF3YWl0IGZldGNoKGAvbWludXRlLyR7TmV9YCk7aWYodC5zdGF0dXM9PT00MDQpdGhyb3cgbmV3IEVycm9yKCJUaGlzIG1pbnV0ZSB3YXMgZGVsZXRlZCwgb3IgdGhlIGxpbmsgaXMgaW5jb21wbGV0ZS4iKTtpZighdC5vayl0aHJvdyBuZXcgRXJyb3IoIlRoZSByZWNvcmRpbmcgZGlkbid0IGxvYWQuIENoZWNrIHlvdXIgY29ubmVjdGlvbiBhbmQgcmVmcmVzaC4iKTtvPW5ldyBVaW50OEFycmF5KGF3YWl0IHQuYXJyYXlCdWZmZXIoKSl9ZWxzZSBnbG9iYWxUaGlzLlNUSUxMX0hFUkVfRklMRT9vPVVpbnQ4QXJyYXkuZnJvbShhdG9iKGdsb2JhbFRoaXMuU1RJTExfSEVSRV9GSUxFKSx0PT50LmNoYXJDb2RlQXQoMCkpOm89bmV3IFVpbnQ4QXJyYXkoYXdhaXQoYXdhaXQgZmV0Y2goIi9kZW1vLnN0aWxsIikpLmFycmF5QnVmZmVyKCkpO2F3YWl0IEtzKG8sZ2xvYmFsVGhpcy5TVElMTF9IRVJFX0ZST05UPz8oIWhzJiYhZ2xvYmFsVGhpcy5TVElMTF9IRVJFX0ZJTEUpKX19Y2F0Y2gobyl7Y29uc29sZS5lcnJvcihvKSxiKCJsYWJlbCIpLmhpZGRlbj0hMCxkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCJmb290ZXIiKS5oaWRkZW49ITAsYigiYmlnIikudGV4dENvbnRlbnQ9IkNhbid0IG9wZW4gdGhpcyIsYigic21hbGwiKS50ZXh0Q29udGVudD1vLm1lc3NhZ2V9Cjwvc2NyaXB0Pgo8L2JvZHk+CjwvaHRtbD4K", "base64") }, "sound.js": { type: "text/javascript; charset=utf-8", body: Buffer.from("dmFyIGllPU9iamVjdC5jcmVhdGU7dmFyIEI9T2JqZWN0LmRlZmluZVByb3BlcnR5O3ZhciByZT1PYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yO3ZhciBzZT1PYmplY3QuZ2V0T3duUHJvcGVydHlOYW1lczt2YXIgb2U9T2JqZWN0LmdldFByb3RvdHlwZU9mLG5lPU9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHk7dmFyIGFlPShuLGgpPT4oKT0+KGh8fG4oKGg9e2V4cG9ydHM6e319KS5leHBvcnRzLGgpLGguZXhwb3J0cyk7dmFyIGhlPShuLGgsZSxzKT0+e2lmKGgmJnR5cGVvZiBoPT0ib2JqZWN0Inx8dHlwZW9mIGg9PSJmdW5jdGlvbiIpZm9yKGxldCB0IG9mIHNlKGgpKSFuZS5jYWxsKG4sdCkmJnQhPT1lJiZCKG4sdCx7Z2V0OigpPT5oW3RdLGVudW1lcmFibGU6IShzPXJlKGgsdCkpfHxzLmVudW1lcmFibGV9KTtyZXR1cm4gbn07dmFyIEhlPShuLGgsZSk9PihlPW4hPW51bGw/aWUob2UobikpOnt9LGhlKGh8fCFufHwhbi5fX2VzTW9kdWxlP0IoZSwiZGVmYXVsdCIse3ZhbHVlOm4sZW51bWVyYWJsZTohMH0pOmUsbikpO3ZhciBHPWFlKChNZSwkKT0+eyQuZXhwb3J0cz1Xb3JrZXJ9KTt2YXIgY2U9KG4saD00Mjk0OTY3Mjk1LGU9Nzk3NjQ5MTkpPT57bGV0IHM9bmV3IEludDMyQXJyYXkoMjU2KSx0LG8scix1PWg7Zm9yKHQ9MDt0PDI1Njt0Kyspe2ZvcihyPXQ8PDI0LG89ODtvPjA7LS1vKXI9MjE0NzQ4MzY0OCZyP3I8PDFeZTpyPDwxO3NbdF09cn1mb3IodD0wO3Q8bi5sZW5ndGg7dCsrKXU9dTw8OF5zWzI1NSYodT4+MjReblt0XSldO3JldHVybiB1fTt2YXIgTj0obixoPWNlKT0+e2xldCBlPUg9Pm5ldyBVaW50OEFycmF5KEgubGVuZ3RoLzIpLm1hcCgoKHAsYik9PnBhcnNlSW50KEguc3Vic3RyaW5nKDIqYiwyKihiKzEpKSwxNikpKSxzPUg9PmUoSClbMF0sdD1uZXcgTWFwO1ssODM2NCwsODIxOCw0MDIsODIyMiw4MjMwLDgyMjQsODIyNSw3MTAsODI0MCwzNTIsODI0OSwzMzgsLDM4MSwsLDgyMTYsODIxNyw4MjIwLDgyMjEsODIyNiw4MjExLDgyMTIsNzMyLDg0ODIsMzUzLDgyNTAsMzM5LCwzODIsMzc2XS5mb3JFYWNoKCgoSCxwKT0+dC5zZXQoSCxwKSkpO2xldCBvPW5ldyBVaW50OEFycmF5KG4ubGVuZ3RoKSxyLHUsTSxtPSExLGM9MCxhPTQyLGQ9bi5sZW5ndGg+MTMmJm4uc3Vic3RyaW5nKDAsOSk9PT0iZHluRW5jb2RlIixmPTA7ZCYmKGY9MTEsdT1zKG4uc3Vic3RyaW5nKDksZikpLHU8PTEmJihmKz0yLGE9cyhuLnN1YnN0cmluZygxMSxmKSkpLHU9PT0xJiYoZis9OCxNPShIPT5uZXcgRGF0YVZpZXcoZShIKS5idWZmZXIpLmdldEludDMyKDAsITApKShuLnN1YnN0cmluZygxMyxmKSkpKTtsZXQgeT0yNTYtYTtmb3IobGV0IEg9ZjtIPG4ubGVuZ3RoO0grKylpZihyPW4uY2hhckNvZGVBdChIKSxyIT09NjF8fG0pe2lmKHI9PT05MiYmSDxuLmxlbmd0aC01JiZkKXtsZXQgcD1uLmNoYXJDb2RlQXQoSCsxKTtwIT09MTE3JiZwIT09ODV8fChyPXBhcnNlSW50KG4uc3Vic3RyaW5nKEgrMixIKzYpLDE2KSxIKz01KX1pZihyPjI1NSl7bGV0IHA9dC5nZXQocik7cCYmKHI9cCsxMjcpfW0mJihtPSExLHItPTY0KSxvW2MrK109cjxhJiZyPjA/cit5OnItYX1lbHNlIG09ITA7bGV0IF89by5zdWJhcnJheSgwLGMpO2lmKGQmJnU9PT0xKXtsZXQgSD1oKF8pO2lmKEghPT1NKXtsZXQgcD0iRGVjb2RlIGZhaWxlZCBjcmMzMiB2YWxpZGF0aW9uIjt0aHJvdyBjb25zb2xlLmVycm9yKCJgc2ltcGxlLXllbmNgXG4iLHArYApgLCJFeHBlY3RlZDogIitNKyI7IEdvdDogIitIK2AKYCwiVmlzaXQgaHR0cHM6Ly9naXRodWIuY29tL2VzaGF6L3NpbXBsZS15ZW5jIGZvciBtb3JlIGluZm9ybWF0aW9uIiksRXJyb3IocCl9fXJldHVybiBffTtmdW5jdGlvbiBsKCl7bGV0IG49VWludDhBcnJheSxoPUZsb2F0MzJBcnJheTtsLm1vZHVsZXN8fE9iamVjdC5kZWZpbmVQcm9wZXJ0aWVzKGwse21vZHVsZXM6e3ZhbHVlOm5ldyBXZWFrTWFwfSxzZXRNb2R1bGU6e3ZhbHVlKGUscyl7bC5tb2R1bGVzLnNldChlLFByb21pc2UucmVzb2x2ZShzKSl9fSxnZXRNb2R1bGU6e3ZhbHVlKGUscyl7bGV0IHQ9bC5tb2R1bGVzLmdldChlKTtyZXR1cm4gdHx8KHM/dD1XZWJBc3NlbWJseS5jb21waWxlKE4ocykpOihzPWUud2FzbSx0PWwuaW5mbGF0ZUR5bkVuY29kZVN0cmluZyhzKS50aGVuKG89PldlYkFzc2VtYmx5LmNvbXBpbGUobykpKSxsLm1vZHVsZXMuc2V0KGUsdCkpLHR9fSxjb25jYXRGbG9hdDMyOnt2YWx1ZShlLHMpe2xldCB0PW5ldyBoKHMpLG89MCxyPTA7Zm9yKDtvPGUubGVuZ3RoOyl0LnNldChlW29dLHIpLHIrPWVbbysrXS5sZW5ndGg7cmV0dXJuIHR9fSxnZXREZWNvZGVkQXVkaW86e3ZhbHVlOihlLHMsdCxvLHIpPT4oe2Vycm9yczplLGNoYW5uZWxEYXRhOnMsc2FtcGxlc0RlY29kZWQ6dCxzYW1wbGVSYXRlOm8sYml0RGVwdGg6cn0pfSxnZXREZWNvZGVkQXVkaW9NdWx0aUNoYW5uZWw6e3ZhbHVlKGUscyx0LG8scix1KXtsZXQgTT1bXSxtLGM7Zm9yKG09MDttPHQ7bSsrKXtsZXQgYT1bXTtmb3IoYz0wO2M8cy5sZW5ndGg7KWEucHVzaChzW2MrK11bbV18fFtdKTtNLnB1c2gobC5jb25jYXRGbG9hdDMyKGEsbykpfXJldHVybiBsLmdldERlY29kZWRBdWRpbyhlLE0sbyxyLHUpfX0saW5mbGF0ZUR5bkVuY29kZVN0cmluZzp7dmFsdWUoZSl7cmV0dXJuIGU9TihlKSxuZXcgUHJvbWlzZShzPT57bGV0IHQ9U3RyaW5nLnJhd2BkeW5FbmNvZGUwMTI4MDRjNzg4NmQowonCm8KVKSgoKCk+K8KIKsKnwqcpwqfCiCzCp8KnwqfCpynCp8KIK8KnwqfCpynCpysuLSgpKCopLSspKMKILjcqwqcpacK4wrgsM8KnKGnCuMK4LDMvRysuwpXCjcKVwpfCmsKhKigswpjCncKOwo4oLDPCh8KHwpDCjcKJwpjCh8KKwonCm8KNKykyw6U6LcKcKSzCp0goUCpESSpIKFAqQEkrK2hIKUgqcixoSChIKFAqPEosaSnCkl4qPEgsSChQKjTCklUoKEktSChIKmkwwpJKLF4qREgrSC1IKsKcwppJK0gsSSo0KTMzSChIKkgpwpNeKkRIKEgrSCnCnV4qQEgracKnSCnCnGnCp8Kbwpkzw6YqKS7Cp0soaUjCk0kvK8KnSCxpSG4swqdIK2koSCtpKHJDSjBJLEgqSS0raEgsLGhIKEgtVikoaSnCnMKSSi5ILlcpKGkpwpJjKShILGkpwpNJLEgtaSrCkkktNCkzM2koSS4qaEgoVikoSCtuNShIKGkqwpJJLWkoSSxpKUkuK2hILGkqwpJKK2lIbixoaShJLWkqSSwraEgsSC/CkkgtYykoSCxpRm4saGkoSSwraEgsSDBuNS1IKlYpKEooLGhIL0goaSnCnMKSSihIKFYpKEooaSnCkmMpKEgpSChpKcKcwpJILGMpKDNIKmkqwpJJKkgsaSnCkkksNCgzKC1IKEgswpJXKShILcKSSS1ILGkqwpJJLDQpMygzKDNILEgtwpJJMUgrSSxILmkpwpxIMVYpKMKTSi5pKHY1KDMzSC4tSChILMKSaShjKShILGkqwpJJLDQpMzMzwpYpLcKnaSpJKivCp0gqaUhuLGhpwp43M0gsSChpKTgoSCvCmkorSClQKihIKsKSVikoSi3Ck3IswqdIKVAqLEguaSnCnMKSSCtILMKTaSnCnMKSVikoLUgqaSrCkkkqSCtpKcKcSStILUguwpJJLkgsSC3CkmkpwpxJLDQpMzMzw4MrKS3Cp2nDuDdpKF4qKGnDvDdJLCpoK2hIK2lEbixoKmhpbEkraSlJLCtoSCssaEgracO0N8KSSCxjKShpKUgracK0OMKSVykowpxILMKSSSxIK2kqwpJJKzQpLStoSChIKTgqSi1pKHA1LipoKmgqaEgtaScpdSxoSChQKihKKyxoSChQKjBKLEgoUCosbjUwSCtILMKSSC1iKCgzSChQKjBpKcKSSS40KTNILWnCqCpuNSpILWnDhSpzLGhpwp43M0gtaSnCnEorVikmK0ksSChIK1Ypw6YsOChJLkgoSCo4KkotaShwNTFILWkpwpxKK2nCuDfCklYpKEgoSCtpw7g3wpJWKSg4KMKSSi9IKFAqMEorcyxoacKdNzNIK0gsSC7CkkoswpJJLkgoUCoobTUoSC5IKFAqLHM1LitoSCxtNSpIKFAqKEouSCvCkkguSCtIL8KTwpJVKChiKChIKEgoUCowaSnCkkorXiowSCxpKcKTSSw0KDMoM0goSC5eKjAzSC1pwqgqbzUpMzNpKDczKDMoMy1ILEgraSnCnmMpKEgsaSrCkkksSCtpKcKSSSs0KTMzaSlJLTNILTMhMikwwqdLKGkYMsKTSixMKEgsSCheKihILEgqXio0SCxpKF4qMEgsaSheKkRILGooXyo8SCxIKVAqKF4qLEgsSCtQKiheKjgqaCpoK2hILGkpOChJM2nCp0kqKmgqaCpoKmgqaCpoKmhILGkqOCg2KygpLDAzSCxqKF8qQGkqSS1ILFAqPEouaSzCkkooSCxQKjhKL3M1MEgsSC5pK8KSSjBeKjxpwqZJKkguSCxQKjRKMcKSSi5VKCpILlUoKEoywptpJylvNS9ILlUoKUkuSCxIKF4qPEgwSDHCklUoKEguaTDCnEouacKnwptpMMKeaScpwplvNS9IL0guSDLCmkoqSCjCkkoucTUwSCxQKjBKL0gqwpJJLUgsUCooSjAsaEgsUCosSC1xLGhpKUktNDIzK2hIKm01K0gvSDDCkkgoSDHCklUoKGIoKEgvaSnCkkkvSChpKcKSSShIKmkpwpNJKjQoMygzSCxILl4qPEgsSC1eKjA0KjNpw5gxVSgoNStpKEkoacKoN2kIMV4qKGkkNmnDqDFeKihpwrA3acOoNl4qKGnCrDdpw4g2XiooK2hIKGnDiCpuLGhpw4gqSSgraEgoacKoLG4saGnCqCxJKCtoSChpw5gsbixoacOYLEkoK2hIKGnDqCxvLGhILGkYLcKSSCjCkmkwYykoSChpKsKSSSg0KTMzacOoMWkIMUgsaRgtwpJpw4gqOClCaShJKCtoSChpZG8saEgsaRgtwpJIKMKSaS1jKShIKGkqwpJJKDQpMzNpw4g2acOoNkgsaRgtwpJpRjgpQmnDmDFpKWIoKDQxLUgsaRgtwpJIKMKSaS9jKShIKGkqwpJJKDQpMygzKC1ILGkYLcKSSCjCkmkxYykoSChpKsKSSSg0KTMoMygtSCxpGC3CkkgowpJpMGMpKEgoaSrCkkkoNCkzKDMoM0gsSC9eKjBILEgoXio8M2koSSo0KjNILEgsacK4KcKSXipUSCxILGnDuC3Ckl4qUEgsSCxpWMKSXipMSCxILGkYKMKSXipISCxpLTgoSShILGktOChJLWnCpUkqSCxpLDgoSS5IKGlFckgtaUVywpo1KUgoacKpKsKSSTFILWkpwpJJMGkoaTtILmkswpJKKGkoSChpKHJDSijCk0oqSCppO3NDSSppwqgxSS1IKEkvK2hILyxoSCxpGC3CkkgtVikoaSnCnMKSSCxpKzgoYykoSC9pKcKTSS9ILWkqwpJJLUgqaSnCkkkqNCktSChpKcKcacKoMcKSSS8raEgoSCpvLGhILGkYLcKSSC9WKShpKcKcwpJpKGMpKEgvaSrCkkkvSChpKcKSSSg0KTMzacKkSSpILGnDuC3CkkgsacK4KcKSSCxpGC3Ckmk7OCk1K0gwSDHCkkkyaShJLStoSC1IMnAsaEgsSCxpUMKSOCpKKmkocDUtSCppN3UsaEgsaRgtwpJILWkpwpzCkkgqYykoSC1pKcKSSS00KjNpKEkvaStJLmkrSSgqaCpoKmhIKmk4wpM2KigqKTNILW0saGnCo0kqNDAzSC1pKcKcSCzCklcpFi1JL2kqSSg0KTNpM0kuaS9JKDNIMkgsSCg4KEguwpJKKEgtwpJKLnAsaGnCokkqNC4zSCxpGC3CkkgtaSnCnMKSSSoraEgoLGhIKkgvYykoSCppKsKSSSpIKGkpwpNJKDQpLUguSS00KzMoMygzM0gsVykYMW0saGnCn0kqNCwzSCxpw7gtwpJILGnCuCnCkkgsaRgtwpJIMTgpSigsaGnCoUkqSChpKHA1LEgxSCxWKcO6LUgsVinDuC3Ckm81LDNILGkYKMKSSCxpWMKSSCxpGC3CkkgxaSnCnMKSSDA4KUooLGhpwqBJKkgoaShwNSxIMEgsVinCmkgsVinCmMKSbzUsM0gsSCxpUMKSSCxpSMKSOCtJKjQrMygzKDNILGkkNmnCrDc4K0kqM0gqSDPCmm01KDNpKUktSCppKHI1KTNIKUgsUCowXiooSCtILFAqPF4qKEgqSS0zSCxpGDLCkkwoSC0zM8OBKSsoacKoMDNiKygsKC0oLigvKDAoMSgyKDMoNSg3KDkoOyg/KEMoRyhLKFMoWyhjKGsoeyjCiyjCmyjCqyjDiyjDqygLKCopKGnDuDAzTykoKSgpKCkoKigqKCooKigrKCsoKygrKCwoLCgsKCwoLSgtKC0oLShpwqgxM004KDkoOigoKDAoLygxKC4oMigtKDMoLCg0KCsoNSgqKDYoKSg3KFQ3wpzCicKawo/CjcKcwofCjsKNwonCnMKdwprCjcKbKlM3wpXCncKcwonCisKUwo1Vwo/ClMKXworCicKUwptTMMKbwpHCj8KWVcKNwqDCnGA7bC5nZXRNb2R1bGUobCx0KS50aGVuKG89PldlYkFzc2VtYmx5Lmluc3RhbnRpYXRlKG8se30pKS50aGVuKCh7ZXhwb3J0czpvfSk9PntsZXQgcj1uZXcgTWFwKE9iamVjdC5lbnRyaWVzKG8pKSx1PXIuZ2V0KCJwdWZmIiksTT1yLmdldCgibWVtb3J5IikuYnVmZmVyLG09bmV3IG4oTSksYz1uZXcgRGF0YVZpZXcoTSksYT1yLmdldCgiX19oZWFwX2Jhc2UiKSxkPWUubGVuZ3RoLGY9YTthKz00LGMuc2V0SW50MzIoZixkLCEwKTtsZXQgeT1hO2ErPWQsbS5zZXQoZSx5KTtsZXQgXz1hO2ErPTQsYy5zZXRJbnQzMihfLG0uYnl0ZUxlbmd0aC1hLCEwKSx1KGEsXyx5LGYpLHMobS5zbGljZShhLGErYy5nZXRJbnQzMihfLCEwKSkpfSl9KX19fSksT2JqZWN0LmRlZmluZVByb3BlcnR5KHRoaXMsIndhc20iLHtlbnVtZXJhYmxlOiEwLGdldDooKT0+dGhpcy5fd2FzbX0pLHRoaXMuZ2V0T3V0cHV0Q2hhbm5lbHM9KGUscyx0KT0+e2xldCBvPVtdLHI9MDtmb3IoO3I8czspby5wdXNoKGUuc2xpY2Uocip0LHIrKyp0K3QpKTtyZXR1cm4gb30sdGhpcy5hbGxvY2F0ZVR5cGVkQXJyYXk9KGUscyx0PSEwKT0+e2xldCBvPXRoaXMuX3dhc20ubWFsbG9jKHMuQllURVNfUEVSX0VMRU1FTlQqZSk7cmV0dXJuIHQmJnRoaXMuX3BvaW50ZXJzLmFkZChvKSx7cHRyOm8sbGVuOmUsYnVmOm5ldyBzKHRoaXMuX3dhc20uSEVBUCxvLGUpfX0sdGhpcy5mcmVlPSgpPT57dGhpcy5fcG9pbnRlcnMuZm9yRWFjaChlPT57dGhpcy5fd2FzbS5mcmVlKGUpfSksdGhpcy5fcG9pbnRlcnMuY2xlYXIoKX0sdGhpcy5jb2RlVG9TdHJpbmc9ZT0+e2xldCBzPVtdLHQ9bmV3IFVpbnQ4QXJyYXkodGhpcy5fd2FzbS5IRUFQKTtmb3IobGV0IG89dFtlXTtvIT09MDtvPXRbKytlXSlzLnB1c2gobyk7cmV0dXJuIFN0cmluZy5mcm9tQ2hhckNvZGUuYXBwbHkobnVsbCxzKX0sdGhpcy5hZGRFcnJvcj0oZSxzLHQsbyxyLHUpPT57ZS5wdXNoKHttZXNzYWdlOnMsZnJhbWVMZW5ndGg6dCxmcmFtZU51bWJlcjpvLGlucHV0Qnl0ZXM6cixvdXRwdXRTYW1wbGVzOnV9KX0sdGhpcy5pbnN0YW50aWF0ZT0oZSxzKT0+KHMmJmwuc2V0TW9kdWxlKGUscyksdGhpcy5fd2FzbT1uZXcgZShsKS5pbnN0YW50aWF0ZSgpLHRoaXMuX3BvaW50ZXJzPW5ldyBTZXQsdGhpcy5fd2FzbS5yZWFkeS50aGVuKCgpPT50aGlzKSl9dmFyIEw9SGUoRygpLDEpO3ZhciB1ZT0oKT0+Z2xvYmFsVGhpcy5Xb3JrZXJ8fEwuZGVmYXVsdCxTPWNsYXNzIGV4dGVuZHMgdWUoKXtjb25zdHJ1Y3RvcihoLGUscyx0KXtsLm1vZHVsZXN8fG5ldyBsO2xldCBvPWwubW9kdWxlcy5nZXQocyk7aWYoIW8pe2xldCByPSJ0ZXh0L2phdmFzY3JpcHQiLHUsTT1gJ3VzZSBzdHJpY3QnOygkeygobSxjLGEpPT57bGV0IGQsZix5PW5ldyBQcm9taXNlKF89PntmPV99KTtzZWxmLm9ubWVzc2FnZT0oe2RhdGE6e2lkOl8sY29tbWFuZDpILGRhdGE6cH19KT0+e2xldCBiPXksQT17aWQ6X30sejtIPT09ImluaXQiPyhPYmplY3QuZGVmaW5lUHJvcGVydGllcyhtLHtXQVNNQXVkaW9EZWNvZGVyQ29tbW9uOnt2YWx1ZTpjfSxFbXNjcmlwdGVuV0FTTTp7dmFsdWU6YX0sbW9kdWxlOnt2YWx1ZTpwLm1vZHVsZX0saXNXZWJXb3JrZXI6e3ZhbHVlOiEwfX0pLGQ9bmV3IG0ocC5vcHRpb25zKSxmKCkpOkg9PT0iZnJlZSI/ZC5mcmVlKCk6SD09PSJyZWFkeSI/Yj1iLnRoZW4oKCk9PmQucmVhZHkpOkg9PT0icmVzZXQiP2I9Yi50aGVuKCgpPT5kLnJlc2V0KCkpOihPYmplY3QuYXNzaWduKEEsZFtIXShBcnJheS5pc0FycmF5KHApP3AubWFwKFQ9Pm5ldyBVaW50OEFycmF5KFQpKTpuZXcgVWludDhBcnJheShwKSkpLHo9QS5jaGFubmVsRGF0YT9BLmNoYW5uZWxEYXRhLm1hcChUPT5ULmJ1ZmZlcik6W10pLGIudGhlbigoKT0+c2VsZi5wb3N0TWVzc2FnZShBLHopKX19KS50b1N0cmluZygpfSkoJHtzfSwgJHtsfSwgJHt0fSlgO3RyeXt1PXR5cGVvZiBwcm9jZXNzLnZlcnNpb25zLm5vZGU8InUifWNhdGNoe31vPXU/YGRhdGE6JHtyfTtiYXNlNjQsJHtCdWZmZXIuZnJvbShNKS50b1N0cmluZygiYmFzZTY0Iil9YDpVUkwuY3JlYXRlT2JqZWN0VVJMKG5ldyBCbG9iKFtNXSx7dHlwZTpyfSkpLGwubW9kdWxlcy5zZXQocyxvKX1zdXBlcihvLHtuYW1lOmV9KSx0aGlzLl9pZD1OdW1iZXIuTUlOX1NBRkVfSU5URUdFUix0aGlzLl9lbnF1ZXVlZE9wZXJhdGlvbnM9bmV3IE1hcCx0aGlzLm9ubWVzc2FnZT0oe2RhdGE6cn0pPT57bGV0e2lkOnUsLi4uTX09cjt0aGlzLl9lbnF1ZXVlZE9wZXJhdGlvbnMuZ2V0KHUpKE0pLHRoaXMuX2VucXVldWVkT3BlcmF0aW9ucy5kZWxldGUodSl9LG5ldyB0KGwpLmdldE1vZHVsZSgpLnRoZW4ocj0+e3RoaXMucG9zdFRvRGVjb2RlcigiaW5pdCIse21vZHVsZTpyLG9wdGlvbnM6aH0pfSl9YXN5bmMgcG9zdFRvRGVjb2RlcihoLGUpe3JldHVybiBuZXcgUHJvbWlzZShzPT57dGhpcy5wb3N0TWVzc2FnZSh7Y29tbWFuZDpoLGlkOnRoaXMuX2lkLGRhdGE6ZX0pLHRoaXMuX2VucXVldWVkT3BlcmF0aW9ucy5zZXQodGhpcy5faWQrKyxzKX0pfWdldCByZWFkeSgpe3JldHVybiB0aGlzLnBvc3RUb0RlY29kZXIoInJlYWR5Iil9YXN5bmMgZnJlZSgpe2F3YWl0IHRoaXMucG9zdFRvRGVjb2RlcigiZnJlZSIpLmZpbmFsbHkoKCk9Pnt0aGlzLnRlcm1pbmF0ZSgpfSl9YXN5bmMgcmVzZXQoKXthd2FpdCB0aGlzLnBvc3RUb0RlY29kZXIoInJlc2V0Iil9fTt2YXIgRD0obixoKT0+e09iamVjdC5kZWZpbmVQcm9wZXJ0eShuLCJuYW1lIix7dmFsdWU6aH0pfTtmdW5jdGlvbiBKKG4pe3ZhciBoPWg7ZnVuY3Rpb24gZSgpe31oPXt9O2Z1bmN0aW9uIHMoaSl7dGhyb3cgaX12YXIgdCxvLHIsdSxNLG0sYyxhLGQsZix5O2Z1bmN0aW9uIF8oKXt2YXIgaT15LmJ1ZmZlcjt0PW5ldyBJbnQ4QXJyYXkoaSksbz1uZXcgSW50MTZBcnJheShpKSx1PW5ldyBVaW50OEFycmF5KGkpLE09bmV3IFVpbnQxNkFycmF5KGkpLHI9bmV3IEludDMyQXJyYXkoaSksbT1uZXcgVWludDMyQXJyYXkoaSksYz1uZXcgRmxvYXQzMkFycmF5KGkpLGE9bmV3IEZsb2F0NjRBcnJheShpKSxkPW5ldyBCaWdJbnQ2NEFycmF5KGkpLGY9bmV3IEJpZ1VpbnQ2NEFycmF5KGkpfWZvcih2YXIgSD1pPT57Zm9yKHZhciBnLHgsUD0wLGo9MCxFPWkubGVuZ3RoLFU9bmV3IFVpbnQ4QXJyYXkoKEUqMz4+MiktKGlbRS0yXT09Ij0iKS0oaVtFLTFdPT0iPSIpKTtQPEU7UCs9NCxqKz0zKWc9d1tpLmNoYXJDb2RlQXQoUCsxKV0seD13W2kuY2hhckNvZGVBdChQKzIpXSxVW2pdPXdbaS5jaGFyQ29kZUF0KFApXTw8MnxnPj40LFVbaisxXT1nPDw0fHg+PjIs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dGVkIGluIHRoZSBidWZmZXIiXSxbLTMsIk9QVVNfSU5URVJOQUxfRVJST1I6IEFuIGludGVybmFsIGVycm9yIHdhcyBkZXRlY3RlZCJdLFstNCwiT1BVU19JTlZBTElEX1BBQ0tFVDogVGhlIGNvbXByZXNzZWQgZGF0YSBwYXNzZWQgaXMgY29ycnVwdGVkIl0sWy01LCJPUFVTX1VOSU1QTEVNRU5URUQ6IEludmFsaWQvdW5zdXBwb3J0ZWQgcmVxdWVzdCBudW1iZXIiXSxbLTYsIk9QVVNfSU5WQUxJRF9TVEFURTogQW4gZW5jb2RlciBvciBkZWNvZGVyIHN0cnVjdHVyZSBpcyBpbnZhbGlkIG9yIGFscmVhZHkgZnJlZWQiXSxbLTcsIk9QVVNfQUxMT0NfRkFJTDogTWVtb3J5IGFsbG9jYXRpb24gaGFzIGZhaWxlZCJdXSl9fSksdGhpcy5faW5pdD0oKT0+bmV3IHRoaXMuX1dBU01BdWRpb0RlY29kZXJDb21tb24odGhpcykuaW5zdGFudGlhdGUodGhpcy5fRW1zY3JpcHRlbldBU00sdGhpcy5fbW9kdWxlKS50aGVuKGM9Pnt0aGlzLl9jb21tb249Yyx0aGlzLl9pbnB1dEJ5dGVzPTAsdGhpcy5fb3V0cHV0U2FtcGxlcz0wLHRoaXMuX2ZyYW1lTnVtYmVyPTAsdGhpcy5faW5wdXQ9dGhpcy5fY29tbW9uLmFsbG9jYXRlVHlwZWRBcnJheSh0aGlzLl9pbnB1dFNpemUsVWludDhBcnJheSksdGhpcy5fb3V0cHV0PXRoaXMuX2NvbW1vbi5hbGxvY2F0ZVR5cGVkQXJyYXkodGhpcy5fb3V0cHV0Q2hhbm5lbHMqdGhpcy5fb3V0cHV0Q2hhbm5lbFNpemUsRmxvYXQzMkFycmF5KTtsZXQgYT10aGlzLl9jb21tb24uYWxsb2NhdGVUeXBlZEFycmF5KHRoaXMuX2NoYW5uZWxzLFVpbnQ4QXJyYXkpO2EuYnVmLnNldCh0aGlzLl9jaGFubmVsTWFwcGluZ1RhYmxlKSx0aGlzLl9kZWNvZGVyPXRoaXMuX2NvbW1vbi53YXNtLm9wdXNfZnJhbWVfZGVjb2Rlcl9jcmVhdGUodGhpcy5fc2FtcGxlUmF0ZSx0aGlzLl9jaGFubmVscyx0aGlzLl9zdHJlYW1Db3VudCx0aGlzLl9jb3VwbGVkU3RyZWFtQ291bnQsYS5wdHIsdGhpcy5fcHJlU2tpcCx0aGlzLl9mb3JjZVN0ZXJlbyl9KSxPYmplY3QuZGVmaW5lUHJvcGVydHkodGhpcywicmVhZHkiLHtlbnVtZXJhYmxlOiEwLGdldDooKT0+dGhpcy5fcmVhZHl9KSx0aGlzLnJlc2V0PSgpPT4odGhpcy5mcmVlKCksdGhpcy5faW5pdCgpKSx0aGlzLmZyZWU9KCk9Pnt0aGlzLl9jb21tb24uZnJlZSgpLHRoaXMuX2NvbW1vbi53YXNtLm9wdXNfZnJhbWVfZGVjb2Rlcl9kZXN0cm95KHRoaXMuX2RlY29kZXIpLHRoaXMuX2NvbW1vbi53YXNtLmZyZWUodGhpcy5fZGVjb2Rlcil9LHRoaXMuX2RlY29kZT1jPT57aWYoIShjIGluc3RhbmNlb2YgVWludDhBcnJheSkpdGhyb3cgRXJyb3IoIkRhdGEgdG8gZGVjb2RlIG11c3QgYmUgVWludDhBcnJheS4gSW5zdGVhZCBnb3QgIit0eXBlb2YgYyk7dGhpcy5faW5wdXQuYnVmLnNldChjKTtsZXQgYT10aGlzLl9jb21tb24ud2FzbS5vcHVzX2ZyYW1lX2RlY29kZV9mbG9hdF9kZWludGVybGVhdmVkKHRoaXMuX2RlY29kZXIsdGhpcy5faW5wdXQucHRyLGMubGVuZ3RoLHRoaXMuX291dHB1dC5wdHIpLGQ7cmV0dXJuIGE8MCYmKGQ9ImxpYm9wdXMgIithKyIgIisoSS5lcnJvcnMuZ2V0KGEpfHwiVW5rbm93biBFcnJvciIpLGNvbnNvbGUuZXJyb3IoZCksYT0wKSx7b3V0cHV0QnVmZmVyOnRoaXMuX2NvbW1vbi5nZXRPdXRwdXRDaGFubmVscyh0aGlzLl9vdXRwdXQuYnVmLHRoaXMuX291dHB1dENoYW5uZWxzLGEpLHNhbXBsZXNEZWNvZGVkOmEsZXJyb3I6ZH19LHRoaXMuZGVjb2RlRnJhbWU9Yz0+e2xldCBhPVtdLGQ9dGhpcy5fZGVjb2RlKGMpO3JldHVybiBkLmVycm9yJiZ0aGlzLl9jb21tb24uYWRkRXJyb3IoYSxkLmVycm9yLGMubGVuZ3RoLHRoaXMuX2ZyYW1lTnVtYmVyLHRoaXMuX2lucHV0Qnl0ZXMsdGhpcy5fb3V0cHV0U2FtcGxlcyksdGhpcy5fZnJhbWVOdW1iZXIrKyx0aGlzLl9pbnB1dEJ5dGVzKz1jLmxlbmd0aCx0aGlzLl9vdXRwdXRTYW1wbGVzKz1kLnNhbXBsZXNEZWNvZGVkLHRoaXMuX1dBU01BdWRpb0RlY29kZXJDb21tb24uZ2V0RGVjb2RlZEF1ZGlvTXVsdGlDaGFubmVsKGEsW2Qub3V0cHV0QnVmZmVyXSx0aGlzLl9vdXRwdXRDaGFubmVscyxkLnNhbXBsZXNEZWNvZGVkLHRoaXMuX3NhbXBsZVJhdGUpfSx0aGlzLmRlY29kZUZyYW1lcz1jPT57bGV0IGE9W10sZD1bXSxmPTAseT0wO2Zvcig7eTxjLmxlbmd0aDspe2xldCBfPWNbeSsrXSxIPXRoaXMuX2RlY29kZShfKTthLnB1c2goSC5vdXRwdXRCdWZmZXIpLGYrPUguc2FtcGxlc0RlY29kZWQsSC5lcnJvciYmdGhpcy5fY29tbW9uLmFkZEVycm9yKGQsSC5lcnJvcixfLmxlbmd0aCx0aGlzLl9mcmFtZU51bWJlcix0aGlzLl9pbnB1dEJ5dGVzLHRoaXMuX291dHB1dFNhbXBsZXMpLHRoaXMuX2ZyYW1lTnVtYmVyKyssdGhpcy5faW5wdXRCeXRlcys9Xy5sZW5ndGgsdGhpcy5fb3V0cHV0U2FtcGxlcys9SC5zYW1wbGVzRGVjb2RlZH1yZXR1cm4gdGhpcy5fV0FTTUF1ZGlvRGVjb2RlckNvbW1vbi5nZXREZWNvZGVkQXVkaW9NdWx0aUNoYW5uZWwoZCxhLHRoaXMuX291dHB1dENoYW5uZWxzLGYsdGhpcy5fc2FtcGxlUmF0ZSl9LHRoaXMuX2lzV2ViV29ya2VyPUkuaXNXZWJXb3JrZXIsdGhpcy5fV0FTTUF1ZGlvRGVjb2RlckNvbW1vbj1JLldBU01BdWRpb0RlY29kZXJDb21tb258fGwsdGhpcy5fRW1zY3JpcHRlbldBU009SS5FbXNjcmlwdGVuV0FTTXx8Six0aGlzLl9tb2R1bGU9SS5tb2R1bGU7bGV0IGg9OCxlPWM9PnR5cGVvZiBjPT0ibnVtYmVyIixzPW4uc2FtcGxlUmF0ZSx0PW4uY2hhbm5lbHMsbz1uLnN0cmVhbUNvdW50LHI9bi5jb3VwbGVkU3RyZWFtQ291bnQsdT1uLmNoYW5uZWxNYXBwaW5nVGFibGUsTT1uLnByZVNraXAsbT1uLmZvcmNlU3RlcmVvPzE6MDtpZih0PjImJighZShvKXx8IWUocil8fCFBcnJheS5pc0FycmF5KHUpKSl0aHJvdyBuZXcgRXJyb3IoIkludmFsaWQgT3B1cyBEZWNvZGVyIE9wdGlvbnMgZm9yIG11bHRpY2hhbm5lbCBkZWNvZGluZy4iKTtyZXR1cm4gdGhpcy5fc2FtcGxlUmF0ZT1bOGUzLDEyZTMsMTZlMywyNGUzLDQ4ZTNdLmluY2x1ZGVzKHMpP3M6NDhlMyx0aGlzLl9jaGFubmVscz1lKHQpP3Q6Mix0aGlzLl9zdHJlYW1Db3VudD1lKG8pP286MSx0aGlzLl9jb3VwbGVkU3RyZWFtQ291bnQ9ZShyKT9yOnRoaXMuX2NoYW5uZWxzLTEsdGhpcy5fY2hhbm5lbE1hcHBpbmdUYWJsZT11fHwodGhpcy5fY2hhbm5lbHM9PT0yP1swLDFdOlswXSksdGhpcy5fcHJlU2tpcD1NfHwwLHRoaXMuX2ZvcmNlU3RlcmVvPXQ8PWgmJnQhPTI/bTowLHRoaXMuX2lucHV0U2l6ZT0zMmUzKi4xMip0aGlzLl9jaGFubmVscyx0aGlzLl9vdXRwdXRDaGFubmVsU2l6ZT01NzYwLHRoaXMuX291dHB1dENoYW5uZWxzPXRoaXMuX2ZvcmNlU3RlcmVvPzI6dGhpcy5fY2hhbm5lbHMsdGhpcy5fcmVhZHk9dGhpcy5faW5pdCgpLHRoaXN9dmFyIHY9Y2xhc3MgZXh0ZW5kcyBTe2NvbnN0cnVjdG9yKGgpe3N1cGVyKGgsIm9wdXMtZGVjb2RlciIsSSxKKX1hc3luYyBkZWNvZGVGcmFtZShoKXtyZXR1cm4gdGhpcy5wb3N0VG9EZWNvZGVyKCJkZWNvZGVGcmFtZSIsaCl9YXN5bmMgZGVjb2RlRnJhbWVzKGgpe3JldHVybiB0aGlzLnBvc3RUb0RlY29kZXIoImRlY29kZUZyYW1lcyIsaCl9fTtEKEksIk9wdXNEZWNvZGVyIik7RCh2LCJPcHVzRGVjb2RlcldlYldvcmtlciIpO2V4cG9ydHtJIGFzIE9wdXNEZWNvZGVyfTsK", "base64") }, "demo.still": { type: "application/octet-stream", body: Buffer.from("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", "base64") } }, caller: { "index.html": { type: "text/html; charset=utf-8", body: Buffer.from("PCFkb2N0eXBlIGh0bWw+CjxodG1sIGxhbmc9ImVuIj4KPGhlYWQ+CjxtZXRhIGNoYXJzZXQ9InV0Zi04Ij48dGl0bGU+U3RpbGwgSGVyZTwvdGl0bGU+CjxtZXRhIG5hbWU9InZpZXdwb3J0IiBjb250ZW50PSJ3aWR0aD1kZXZpY2Utd2lkdGgsIGluaXRpYWwtc2NhbGU9MSI+CjxsaW5rIHJlbD0iaWNvbiIgaHJlZj0iZGF0YTppbWFnZS9zdmcreG1sLCUzQ3N2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCclM0UlM0NyZWN0IHdpZHRoPScyNCcgaGVpZ2h0PScyNCcgcng9JzUnIGZpbGw9JyUyMzIzMzhjNCcvJTNFJTNDY2lyY2xlIGN4PScxMicgY3k9JzEyJyByPSc2LjUwMCcgZmlsbD0nJTIzZmY2YTJiJy8lM0UlM0Mvc3ZnJTNFIj4KPHN0eWxlPgpAZm9udC1mYWNle2ZvbnQtZmFtaWx5OkRpc3BsYXk7c3JjOnVybChkYXRhOmZvbnQvd29mZjI7YmFzZTY0LGQwOUdNZ0FCQUFBQUFGSXNBQkFBQUFBQXJrUUFBRkhIQUFFQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFHb0V3RzRHSlZoeUVUQVpnUDFOVVFWUXFBSVlBRVFnS2diRklnWkpmQVRZQ0pBT0lZQXVFTWdBRUlBV0RUZ2NnREFjYmtac2x5clpkamFDOHdhaVZNMzIvVWlTS1lPTkFDQ0IvSmtjaFNTVjBLUG4vcndseWpCSE11b0hwV3g4NHlNYmtxdTdPTGx6RXJLWWVlbmxPYjZKL2MrNjB3OCttNkpnb0J3SUdDQ1JjdEJQU3V1d28wbGxxMjhxdm5WWlFkV0pGUjNjNnNUdnNUNnhQSXYrMG1QSElUZ2dTZ2pRRnBhM2YrM244dTJCeGwvLzQ0V09VUkNaenpTSXdidUdqYXM3TDgwOXJqNTc3WnJNL0JGUmtkazExZkFsY2JDV1RRNGVxbWhTT1FieHUvZXdyYVNTaGlCV080NlNLV0s2MFdENjJocVhTWXFuQXlVZXVvSGRSckxFVGY3NWlvYW94emRLd0pQWlFSQlJ6UVVLN0NEa1BiQ0FYUXlTeE1rUnoxa1EybTgxdWlBa3hCVUpDQ01GREVwSVFBUktTb0FGUE1DOEZDbGNxVURteFhzVlBLaVpuM3ZaNlluODlzOXJkZmUyRUlINnZiYkt2Ly9SeUIxMmlCTVpqUFVLWlFKVWpXcy9NN3Q0ZGtJUlBJenpxSzQ4UjJGYzRoVEVVd21MSjBMYjZEK1dIK212Vy9FTlZxK0oyZDA5WFJOaEZGcmNCQmdhZE84cVp6dVorTytlaTRTRGhBd3EzZFlGQThyYW5rb3Y0K0t5KzBsZXlMUVBLbkxDQkVqWUVXRkRnSDh6aG5zZEJ3VUpqamVuUU9DMmpzLzkvZFF1MkcwWGZmdU44MjN4ZFlhMm1RVXdEM2pyNFR6NXdBVkFBLy96VC84WGUvTE1yRWtHWVVHQlF5bGt3ZDBMWFhOYU92VzRkdVU3bWhua3dsemZOcXlqUUZNQy8vNTgvSzFOZFBmMHpVcmVoNjJpcE4yb3R5eXhqQ3B3dGNHUklrcStxUDkxVC82cEdPNjJsVW8wV2VreC92blhhUFZyU3lOUmphZ05nUkJGd05MMnMwMHRzUW9nSUltZDI2Tmg1NmlEMmNlUThzSzlVelJaUStCajVjazZmcG5kS2xidHFzUWVDaHdQQkFGSWFFZFRMRUtSUDVBY3FQcCtPZ1BTMktEcmx3RTh4dWdxNURDSDNjWHJYdGR2WTJrWFgya1ZyMnpMQ216RzR6VjJ4eUNCR1JMNElmZnhOc20vTGIyWCt0U1VNUTVBZ25vaklReVRraXU5OHkrYkowL2JyRHNZSUlZd1F3cGhnc3RrcnZjeHN2dGJXM3Z3aXEwbHZwNFlTSkpoMnBuL3YvQnRiL2JtRDE3VUdLUFNqQmZUSHYxQkJFUU80RjU0MzRqczRQNmlHRXljR1Iyb2VuRXhMRVhKeXhBNTdFTmtLRUMrOFFMUnBRM2g0RU8rOVIvc1lDblFZd2dNZEx5SUNqYURCWE1CNndGWTRYTzk5MUUxbWhDSU1ZVUdROEVCaHZQY2UvQmNLSkF6aGdrc0RyNDhFVERmWlkraFR2NVJHQWZ1T2pFUVBVTjI3ZUxRZm1CQ0IzajJ1emJSZW1LRDJCWVBzUFQrRys0SHNKOUdsNmIrL1U0RDF2dFJiQndvQUZRZ1FKQTFCa2RZay83Y2ZoemlSNzQ4TzJ6ZUdOK1l6OEhnSUh1b1l3QURIVEFmMUJBUndyYWZ3SFZPTTQ0cmpoS0lWSzc1TGl1dXk0bWxXbEE3SHVrS3JrMU1FYzF3Vy83Y1BBL2FWZ0pyaGVWN2tiTjkycFIzeEN6K1MxQ1FqZVRHbEl1OHFzR3cxV3RYbGFBRTd0SzA5Mk1xKzJwK0d4MG1iSFpNOTE2ZDZYQzJHbVRBZmRzS0RLQlBlRFIrRlQ4T1hZQ2Naa00za0tmSjc1QnJ5VThRSHNTSDF5SGJrSlBJYThnQnBRbG9vSEVvQnBadHlsdklhS2tTWktCODFvMXZSM2VoM0dJWFJNUTgyaWsxaXk3SEhzSlBZVzVoU3oxOThXb3pJYjVVdTZmcHBiVjQ3bG5MbExmVTZ0NHlyZEZXdW10VzRudS93SGRvWmUrM2VzUGRzNVQ2MHoreXJ1M283OXFmVDV5aE96bkdlUlNmbHBKOWQ1OUJSbjZ1bi9OZ2hzdUJRK0FTRVJNUjhzZkVKQ0NVVEVWTlNVZFBRMHRGTGs4VXFSNjQ4K1FyWkZISHpLT0hsRTFDcVhJV3dLdFZxeGRScjBLaEppM1lkT25YcDFtL0lzRkh6ekRkK0x3RFcrWVBNZWxua2JXOUhPOXZWN3JKVHRDOWwveStuZ3gzcWNFZktMYS84Q2l2cWFNYzZucW9UcWRPa1RaYytRN2N5VmQ3ZDdsWFovYXA2V0hYV2FxdlAxdU9hYXM3ZVA3WFdrU05ubmJuejlEWmYzcDMxSVJDd2F5SmdLaUFwdEZwdm1ZQ2NnUHdBTlVqTHFXTzM4TnVaVzNqY3VFUlNpT0tETCttaGw0RHRSMFZWb21vQkRhZVdUTWVvWjdCZzJobGI2SVZHQU1ZQlpBUGJCSlQxa0IrZ2lrc2RvSmNzbFhRS3VNZ29zb09XTCtja2NqUWZhaGtOVDNIOUtmWGlGbkk3S3c4QitPQ1NBUTZSRCtyNDNhUndCVWJOK1JPTEJsNlFYUmtsbTVwZGc2MWwxaEdJOE1hQUs4T3dvN1l3dVpBNWZFQk5RMUIrV0ltWFFob1BBQUsvb2UvSHpxNGI4YUZTQjl3TWVCeGdaK1B6NlE3c1R1ckpEbENMbFNyK25pbWRKQzUwd29lSWtHL0hTTURpU3NZMjhnNWFkRFFtNVRLMW5YWUxqUi9ualdDQUdFd0V3UUVMTk5lbVY1cE1OeVloVldMcU9Gb0VpUENVVGZRTjNGbmZiWUZmaFcrTC92ZklieWRPeFY2Um5rNXVTbXVTWFZEQTkwWUFJNTRiK2QvTUxobWcwQ2sxdDRaT2k2Z2oxSk9aNnErVTlsN1JLZ01zek5hdFVCdlcvdFphN0RrekY3a2JwK2VLeHBqUC92U3kyVUllay9zT2pwQ2RhaEgzcFp2cW81V0pMd0FRRFpaQU1YbzBJYldrUlo5UlBhSE1sL2o0aWRMWXQ4eGFwcjBZV2cyRERrL1A3QXZMMjBKMmRlaE9mQmNpVDRiUEhjNlBuS25EOVZXd1psbk5KZlBoVGRiR280TFhQNXdBTFkrT1d5OWhGMmh6NkNzQVR3aEFBaGdIR0ErSTQyMHhrV1RBYW9QSUVQSTRzZ01VOFNuckdlU0YrS2dENXRydXF3QkdZT0s3RXB1MXVHWlo3aXBBU21QcVFOcVFRdU4yc3luWWxRNFBnd0NqTTdrSlpwak9XZFhKNlpMbjlqb1k5QjNTem1UaWdJN2NSdzllWW9hbDlZdjdVNDI3WTRmb1I5NnJveTFsZEpLN01GZ0IzNDRITEI1UzhLc2xlQUs2VlZLOTBFSlFFN2RnakVOeURlaEphVmFDaGp6a3JFbTdidHRzUG10dEFxU2ZZMythZFVuNnZleEhoVUdESEdQQU5iblgvZlJDQUpHQVZZSFJ4QmNUb09IUXNiUlF1WFJZS0JZTFNCeGhaZGdybzhSNExYVXByNFcyRmxBZnNIMG1tekJidU53RWxGcU5OczFFMGhoTEM5UXhXNnhadldwaDVzbWNsazI3aHdyNG5iTlR5RVhseHFkRmYrazRPZHlZUXJIcEM0WVMwaFBEcE1HVmFjblphZG5yRW1WcDJjUUtYRDhycHBNbk1xWitIZW9OdTNMUEFLVU9sRjhxcXR2SVpUaVZBV2E0UjdCV2EzWFdiTGI5SmZZbmpjcjkzeXR5S0VBdG8wWFZNWmlZN0tGWnFJUjhyZElmalA1dXNtT25oaTZkQ1NSQ2IyR21ZSGxHZlZ5Y0RVMWdQaUNwSzkxL1dxVlJwYVBLL0RteHZWVHBodlFhaG5DR1BTMWZDQ3RpdWRCRUV1akJhdjVPTmdVSHVXVC9aK1dONVF4eWs5VkhLN1RhM2svaVpqQ3BjMFg4VUxzcnZsYjJNdVZJYXpGMU9DWmRwYlFXamliNEZsTk9GcGVkTHQxdUhJYlZyVnJQNnhYWTNLWHBOYVdXN3F6Z1F3Wi9EVmVnRUx0em5wV284Y3oyaFRPaDFJWUJ4NkJPSkxFeWV0cGV1N0trREdjNTE2U0hvYjJyajhITzdpL1ZyaGZqS3RqMWdTeksxUWhzazZSUmpkVW5PNE5OMnZERjJNb1FZcGQxYW5haENFTkxHdkRwSENUOWo3V3FpRWJOcmFxZGZCcVRHcC9ialByU1owa1R5YVhMc05tTVNvSm1VdVhLV2l4YlBhMVZXSy9RNW51VFBvYkJUYXhrMEpPZVlRNlZoRnA4RGJDOUdqSUdoSGoxNllCNXc5TFF3c0N5V3ZKb0t0Sk9tekdVV1NPMURFMWdPM2JxdUdTS0dQdlFtQlByY0FKSGdnRWhRdWQ4MjU3WnZzMGZ5bithWlUwc3NTNjNyK3dQT25ZcEZhTlRadzRVbUFjYkx1M0Z3T0tpZ0NiTXdHSlJvNkJyOGZFdlIwcXoycStGdFlHSkxPMEVjNVE2Tk5ydm0zaGdZdER0bEhDcFI1a2JDTDFwUHJqMk9NTk1hejNvcFdVTzllVldETkx4TUlHWk9GYmVGREpaYUwxNWxmOWdWTVFqTTJURXNvaWJpMlN1dzJ4cFRhTmc0ZlBMakl1SVBSMWY2L2t5cEZKKzg1K3BsQVVEc29xaE1rRGFwNWtWU0RoOW9pV2tWbGIyR05tdk5yYXV5R1JTN2RSaFJXc2Niazk1N0RFeTRKS2dsM3B5eVYwMGk3Q05YcGttTUs3dUpJckVLSVhha3JSQnUwNHJHa2hGQ2xCQVNDZ2hFUmY0NUxlQ20yWVVFN25qYzcyUnJnczdMZTZ5YjZEdmNMOTFBWnNqREpGMkFMTG9mMzJIN0lkTmtrMFlWNWVJUzdkaHpSRzJ1dVNkRVhjbWwyVnF0clowSGJKZHRMejJEcFZ4S1N0dUxwWEkwbmN5ejdaSCtraklUay96QmlSYUhZaDFQMW41K2p1ZmxYaHRaYTljY0h1QWtvbXlza2N1ekJIN1k5d1hDVDlKdjFqNW0reGJydGhYNHA1T2VGWDY5TW8zWmMvdjhvQW1YWkN5UkluSmtmaUw5T2VVd0c3ekNrQStnS285SHNaT1NFbkJ1RzhMVGZ6U29jU0ZNZ3U1UXQ0YmQzUDhuWWxwY2FtWlNUbElsSkFxeVN0RTNHcU9rSCtPUzU5d2IyS2hJdS9LSVJ5YTVLMFJEOGdwYUNGcng1V0R4REtGc3h5eGFTWG56N1d5OFRHY0pQNmJ2MkxDcFluQnVDdS81bVplcDR5b2QwN3pieVYrOTJWKy8xN08zeisyUXgyTmorLzY0VDh2MVJLcmtZTVhnVnBqRFhaUllhTFF2YlJuVlRFWkxDS2JSaFo1cmVmKzdmTzlOU2FBUGF4UVRmYlNtb3d3SFU1d0l5K094bGJKUXdxZlhwYTR0YWFvbnNtbFh0SWJDQlBlWUJHVnM5a2NDNEVlRldESm9ZSml2YklmaDVBQlBaQXpvMFQ3NHVFYU1DQXN5U29WNjBaa1NmNU5iYjVhYVpRc3liSXJxb3NTc2tkanZYOU1tZlhIK3Q5Zi9mc3RQNUtCMnF0SlFlaVBXMHMremt5RGdSN1NTRVhWbUtsNEhpS2lQK3krczM4bEo1L00vMmY3L3lFMnNPSVVUbURVbUt6a0lpaVBkUXNBMHk0Z1VWeWNnV2VrVkxwSXQ2dmpKbEJHalJSY2lRR0ZjMDk3OVpaZ05UVUZEbFcyTmxLTjFIbDQ2dmFubGViazBHbFM2cGVoYWtrd2lxaU9wdE55c0o1VlQ3SUg2dUo1RjdISHc4NFdranVWN2hIL2E3eTVlTzBwLzJybkRhQThjMDYyL2lCTmV0ZDdpSzY4cmZsRVdHRGVCOHVGVm1OOExlaU80UHZGdWhnWFBqVHY4MDlRWmp3dFBiWjNwVXJWWGs0Yi9XbXJzTk9vRGI2R3I4THM2SzYyeFM1MmFqN3puYWpMWHU0OG53djZNUCtUUC93cWlwaGZSRno3cEFHRmF4dHladVhvbkthU2RQejA3cW1pK0ZNeXY4cDdXNm1rbHlrKzVwODFtcG9WRmZhSDRiTG13UlRpeGhScVk5NUdmTjRENDhqa0NhbkNzcklyMmdZdjVUTkRzbHJhbkZ0KzBxMDJNR2phc0R0ZUJ4MjN5dlhSZWVuUjYrSDJaUCtvZENOQkMyNXdWc0FWWFduMldsa01McjFxU3I2QXUyWmxRN092MktkRktMVWc0K244YWlDNFhZbHptS3hrTENHSmtITm9ocWFFdk9kNUNiVVhiWVFzVXRNVlZNM0oxN0xxUUt4REVZMmo0U0s4YnRXbXg3bm1hdExGcDRRRFg0WmpHSnRzWjI4RldQQndsSnQ0Nnk3aWMxcVZ0azNmZnE3TXVOS3Y2RlFGMzlBblNMMWthV2dpOVRJOUcyR3p6RURkdHNDNnJZQVkvMjVSK3NOelhrakd3bmRiSjN3d3RPWXhMeW5HU0UwSWRhc3RBanVKYUY2dTJtcXNyVnBrNWlnZ3JtY09XbFlzTG0xUlBydytCZ2VtRzM5MDNhcUcyVHRYOER6V3R0MzQ1WUVsYnY3dGhCLzE0MXJMZWxwMm1CdWVad0NYYXVRT1hSd1gwcExyTEszV3BUVS8vMkpBYTl6aDhISlFuVFRXRjNzc3ZOMkszNW9aOUVod1d6eE5mZXJUWDdDRldRcXprSUw4UENJRFNocVpxTklLUGRyWnh5MHpBRkdPUk9PSU5jS0xSaUpYaVBYS080eG8vYkFhMmpTbmNya0ZxZGIyQ0ZISi9KeGNyYmkrblBpQTRBQkhBZlhHUTduWVRkeXEzME1HaHdSVEYrUkJDTVBiN1ZjRnF0NjJLN0tyQ1ZvSkt5TjRkQ1Z5ZTNsRWJHYWY3TlZIOVlNWlYxaVg4NVpuREV2Z2JaaFFxV2g3bVpmQWUrOW8wUjVkaUd3NkY0azhhVURnc0FETktLVEswQ01MRXd0b0l5QThwQ3VMb3h4aXJyeVNaakNPdFpia2g1azI2cy9NZ0crTTlsY2JaODNDZEZqbkovaWhxT084NGt4dFV6cFNMY01vMytzS3E2Mnd6UGVsVkZlUXk3UGxlNzJUbFNtaEVOWnJCZWdiM21kSktWMU1uVDhlVEx1RFdUcW1tOWJ5YmplKzkrcmxxUkIyUUZOOTBwb1BndHJ6NVNpc0ZESWR6N09zSWpacWFQWFM2TWo1Yk1sbysxUDFycWpkKzhLYjdYY0gxTlFwcmlaVk42ZlZuNWdtZGRLcWZpNlpGUHRLWE81cVlnM3llQnZQM2szYjA4MXhOMmQyOHZYNVZzazlqTjFkOER2Y3BDN0x6dXpXbXZPdUZocXFJOVlaZ29GNkZkRGVCL0RPd0s2dXB0TkNQVlU4eWp3Q0NudXJVc1lydlZSdkRxTUEvMXU5aUUrV3Z6dWxncGY3b3VPR2pMTFh1aTl6Ky9IU3YvTlROYkdkTHFVZXhoZ01KUkRlYXZxazRBU0VlMjFrWHRjOVY2Y2pNMmhySGFiTGVGbWlIZHlsNzJFUVROSld3eXJMWGhvRmp4cGIyejM4RDJoNjNhT0UwbVh1bVVvZVpHalFZMkZQZHQ3ZVEvazhYYzFoaFYybFFydkFwVSs4MTZuZXpHQ2Z4N2VWZk5SMmgvdjUvV3hMdFBOT2pmT0l6QWxXdC8wNDAxMld0ZE9SdEoxVjQ5ZXA5dWxaNVRGWDFXRWlmWFNSeWt1dDRPbURzWlhjM3lsNWFQM0xDbXVXV2YvaE9XeC81VStsTmNtb1VOWnhxZGp0UzVxenZRNUFVYkoySXEzQ29HTkNybWNHdjdBbGRlNVJCUmUwTExEREpTOFhlaUgxSk5WbUtxK0s0UjAzdnV4SkxtOW1oWGl0WW40ZlBReW05U28ybThLamMyTC9XS2dSMlQrVjgvbUtiWVV6SG1kNVE0QjVZc2dRNVJ0ZEdQUnlLbTVqZ3EwQTc1UkxXcmxxKysvMnl1SzA5bGhYWmdQMnpBeFRhVFFvVGszQmpMZWNKbUNOVDk5WlRhK1JXRlg2NkdSUzRiTHMzOTM3TU1PSzJYcHdjdjIrc3NxQTJ3eEs0ZWFFZWJDMTlYVXE0S0NQUFBPd3pTZWxkVWNxTkdGSXFkaXc0ekdjdXYxRU11ajlmWDg4THBlRzQxN3E0eFlqV1d0MlhZVC9VcDd5N3VFZTgxcnZ2S0JMSWlKai95NmQyekxFeW5qekR1WG41c0MxbUVzYnd3R3RCTFNBQ2dPbUN4VUhkZ2Z0b1dBYjBsQkhXMnlGTmZyVG5QUEh1UlphZDg0WmpxQ3ltcGZEcSs1YXpVR3g4ZUR0eG1hSXVlYi9NejNOSitUSDJhNEk4cXR1OThobHByV2U5ZnBEL2tZSTRXQ0ZxdUw3S0xhRnQvNzJGbms5T2tmek1OTE1MRzYxY0V0RDdUeGhWeGhMWnNJRGFUeTNtVGVtK3A1V0tqVVpib0d3dVFuK0pkamIrb0U1U0ZrSzRRbW1nNDFxWjNEdURRL2Y1S2VacmQ2c2liOHhFeTNVNU11Y3V4NjlZUTJkZVVlZFhYTjQwb3gwajl3ckRSNHpJTGV6UTdweFVGa1QwYWNmM3ArZmMxR0pPdHg3dHBCZXFDZ0JWN24xbkd2bkhSZG1tUVFPdXdjVFg1Z3JPSHd0aWpiSnh1TXVGQ3VTSTlNMDVlS20vdlNhWnVNNmw0WFhyNDd1YTloV3JlYjV4UHhYU054VkFwSnYvbDg4cE84djl5NHVCNXg4Yi8rUmc0T3FRd3dPOXF1dDdiT2ZmUEJqNmg1eDZaeG91cVB0MFBXZmQ3bkZYMmxOd3crU1czKzRmQTJOLzYxSGVIQjI2Ykt2ZHA2YzY2SHFRRXZBVm4rM3F5OWJuOXkrN3M1VjNmK1kyNDFRMHRaZFg5KzllLzIvR0pEVTZPNVVpWUJLTWhXaVZqQU5QNGFubm4yUTVxbHRSbnlrK0MvU2lsNDY2My9waThkRmFIc0J2WGdwQWZMVDd5V05sTk9rbHFNK2FHdXVsQjhnbU90UFd3bXZEOVM4QnZFSisxRkd0c3dCeDJicWdYbmtobHYrM2IvL1FKNnJKYjViUFRlR3VYdytSenN2eVNlM1pUU0pCNFhTYVVNNm1tVzZEc3B6YXZMUEJiS0Myd1Z3TkZOcHp4N1dvMVFMMGlaQTlaekd0SWJ0OHUxUUpodDNUM01RT1YyOG1YU2t6OFhuOU15YU9vK2t4dFhVbG9PbEpIY3o3T292SzZ3Q1dNellyUFlJYkFOTHh1R3BFUG80VHljVEdmZHlmZEpOSFdqV0ZCRmpMOExESXF5M3c4bXZiM2orb2hHSWRuTW01c2lrS2l0cE9Gam43OHJjSEVCTmlzdHptZU5Ldlk1Y3VqeVdFWUM3UmsyNnRKdjFTbk8rY0o0eDlVang1UkNVTktMT1JJZWg1RDI0N2YzdCttWi9lSFZ5SnFMWFVtUjM2VkIzeU55QjVLY2lXNkhmUitrNTl0ZldLMHRxUnJCV2hJWDBWbGkvTmNJYml1RnRMMlJDb0FYRm9xL0ZDM2lKNUhodzhxQlhoOU9rQkpVYnJRY240YVBTWE5yT0pwNmNna1pnWE9CaGR3cEJJT3FYb09IRDloLy8rcWNwSXJXRkRseTg5WFM3MUszcVRWZzIyeThsa0xsbWZyZitVakF0TjNlajkzZGFlS2Q1WnpOWEhnZHBYaVRLYmI1TVpqQnM1WDcvTS9neHlFRHQwKzN3TjR5QjdIZlJaWFQ5RWgvOGI0bm9RVTN5OHlicGNZME1yNWNIZmhua1Z0dTF4bU1wQ1pESHhYcjZFSGJCcWtYWFlUcVRJNE4xcWVWSW50cGFWUWk3YVIzblhsbXRKalF6dmlSdE5BSjZ1MEFRMHhVb1BSb0wzU3hqdG93R1l3T01pNGR6LzY3aFl0WkJNdnFlVWowQ1FLRTJ3alJ3YVZPODJXbFE1emdZWDJ0Z0l3ZmNqRmNhQytya1luRDYxQ0VMZXQ1aXNjUnN1cUJINjhSOXZTQWdMVVF2eWhFendUK1ROZzZGdmEwRjJJRmUzajA5NEJuVVZ6WXQvZThxSFRUcXo2UVA2bHNTYzIzZXY2NVluS3YvdXJEQ2RpUWZiLzg1SUpDR0g3NS9XdnoycU1zMGNUaUhpUG9tVkV3YzAvcHM1dnBrQldJOGQ0ZVpha2JiZEN0UXk1NGwyV0tyaitFTW5nVUhndDc3VGloeDdvaWJyYWVscTYzc2d1eWJEWEpWVmxVWEo4M2NoTjhodHZCMmhJT3Zaa1c2aDBudnRrZGRSMktLUGdnR2tRNWtLVXBNMXFXNXNKZjlzdXJLaXk3ZGpudFB2Tzk3RXFNaWJxcjk4LzNuYTdIZnZLMFVIMFFZSU1Ka1lhWktNSWxVaGppL2tKZG1SMGZhVkg0RjdlOW8rbkl5ZExlaTd0WFkyV3c5N2s3TjJTdXB0ZGJLNnFpajhwdzV1NXM3VHhVUmhLZlJscjZvU0NMd0JiMXIzT0VCQkJBaWc4OHNodnZ6RWdJV3RoVGlybE01VndqVEREOTljRkFqMG5Bb01UV2FMNCtIRmJock9NWGpDNG5qSFBIaysxblVTekFSQ1E0OEVxVStDckFaYTFjcDR2MnlZa0RhWVJEWVFvNkxPeTNFZ3pNQjduOG9Ca3JqNHhjQXNKWU13QzRPSG00Rjhya1V5MUhrdXU5aHpNQ1RQNXlpazljZGxSOHFFNzZ0akllTGIrb0xsRVpDU01TTHVKSHdKWURUejZGcjRRTXBSaTVrblVJcTNKUzNKUjZiVGZ2RFZVUS9OdUpJRktBcmJHU3djU0VicHlROEtsbUpIcGZ4QVZSVGxlRXJGNEkzRTQxU1laWHc1bzJUcVZhREprNGRnZGpUaUNlVlFMRkNLWFVvdkZVeHhpWHJ3ZGFyRDBlL2dhd0dEZGxoS3BYUlJwVjV4bkROSDJRYXR3QXlUKzd4TmtCQnNocWxabXpEa2l1KzdjcmJEa1haMmNpM3l4NDlQTmJZMitNTzRNaFJZZGFvUUdzSGgxZ25qM2hUK242ZWd4cmdlVFhRTmhYcHFCcnNtSXAybklPMnJOQkNnNDZoSWx4WFVlNXVETDhkb1R3MWZOTFdmMGNlNTNwQWRzdXJlVnFsMzdWVkJUcWx5M3F1NTZhb1FEdTl5TC9aSGdFZC9IS2NEazlhYktuUDVweUtLYlk4WWZNMXZNWlhZcVhVMmpMV3JUckswMkpJMXJNNnNaZjAyczV1Nk1iMlRQakV6Sms1emRPSHdJZndoK2lIcng3MlBFeWgrRHFhUHVCOGx4TXdaTXpIOVc3azUxYW0vSlZWWGgrVm1ldkgwcU9DV1dzc2hLM0hEZENjdllGYWFtMlFGNzFvaUxZNkdzcFJaOTk0azZjZnZPdGR3ekdxM0xOUU9UamR4RjR1QW9wVlhaSi9XWG01Q2d1UkErczFpaFBYamVyeGpjT0VZcUZ6RURycDNkZ2VDRnFWeHhaS0J6R2ozRlNWWHhaTERpcEdsV3N2bU5zSUhVQktsWHNPUWc1amdNbDRsUk1PNkRmRWJpVzBLdmN0S0E1VVNwVXpGanloODBXNlVDUkRnREhndHJuS0FET1YxYnRhWDJZWCtYbUd6M0VVbHR4R3Y2T2ZQWU9xS2Ftb3loc2FzdVhUNVU2WW9zVTJqYUo2K1AzYmptaHpsVEZSZitmbHZlOXNmNUU3UHRkaXN4cXhuNk1CeHd6SG9jSUpxS0dCRmpyb1VZeEx1SXdTVk9JK0hzQU1LMnBSaDNvMG9CRTJQTzRLVkZhVUFXWEc0LzJha292SFpkMWwrTEtLRThEQzRtMyt2VTVCcDc3MmlGdXN4QjBLeGpHRTQzQmFIV1lkWEtVV3FweDdZYXpOVGp1eTA4UmJzM3dsM3BkN1V1V0IxWWRhUDh6ZmNZTWhtNitDTm5FSGY4S3lzcVpGdEMwUEdUZmxqWThLeHNudStHZHR0ZUk3a2FoQzc4VVljSWZTcEtPVXVJYXlHZGVPLzRUaUg2b1hkdHBZMmtHdlJCeTZYaHQwV3Vxa2RpbC9ROXVsMmkzWEEwZXhvSGxRV0FZZVkxaC91OEt3UURzUGwrSTZEZE16eVM0MjJ2TVpISDhMZTRvekxjUUtsemR1QnFyK0ZOVVlqWTQzNjNPNDZsVGljc3k5enRGYlhobWNIaXI2ckJzSzdLVkExNU1TckRNczIyTVIrei9vVnJXOUdrMU1QMjNOMUFsamdvSmI4VVpWdWJVYXMxbHZHN2lqeXB6K3VkUzZvNTV5Qjh4NWVzS014dmFsajZqMWN2TTk2WXZaUk5zNzJDcHBzTEVYZm9SSWoxRWVoMVhSbkxDaUp0TWc2T0QxQkFiVld3NkFWTnY3YWg5RU11R1lxd080VzJ3dFZYN1U4ZWtrREtTMU5ILzArdmQ3ak9BNHVvcmlCRkJOcU1IU1l1aVE5T2dHdTJYUUhNY1lqdU9kUUF2djJ3SmFNUDYwSkJYWkNVSTFzWVpLYTFDSG9VZlpxZDYzK2hKUHl5eWJWVnFVUDlKcGRiTFc2ZTJoR3NGNGEydGVmQnZLSzJzZFpEekhrQndoQUgrY1FHdk9yTnNxaHgxRk5LdHNzZXduUkExNFlNUGU1eHNBL1JpMzlNaXdWVkd0c2pwRnZYWmZpMkpXM2tsQ0hHTmNVOS9XeTREczc2dHdZM2lHUmovV1d2VTZDRDJTQWRzWWNOUHFiUlVsenBZWmU0aGg5dStSaHEyYWpBVnZyUXRnbUFlMnp6STR1OXB4ZCtZU3EyVktwdnN2dm85aWk1Zk1YclpwQ0xzMXlNUGdUWXpiWnBhRnl1UENtQUFBa0RFZVlSaEcvSFNkb3Y3Y0dxdzEyckpaNnNGM2lHaUdRNFNjTGlrVTNtQWhZT25EZCtqSFZFMnFJNVZVNkc3di9kdHU0ZjdsNkdiZVNkSHN2OFZYNTltN2s4ZmprMlQreS9hMXZxZnZDMEZZS3g0MmUvbjRFQm5HNmdkZytvQWJIeTgvanl4YTRyRGE2US9aTDU2VnZsaFM3Z3VuTVErTkpLSEhyb1ZWZnA0aUYzNFpmQ21vRnVTdDFjRmgxOHVGQ1B1SFE3bzdmNndSbXJ0RHRwWDZQTGt1ZmNsTTRWRnQxM3FpaWN6WHdGeDhrVXJ2c09WbWY5YTg2eC8rdXhMNFdIdzhOQW9YQjhHZ2lCMTFGUDJIbmZDOW1Pb3FrUk9LUzYwNE5FcElxN3pvRkV2ZnlIUGVCVVNyWW5Rb2dYY3hGQVBrL1FIK3BrWEMrOFhoRzRvam5oZWlJaWUrQTI1NUZpdXE3RkRLUjh6VGQrT3pwTXNHeVpLdGNrQnlsaDdralV5T1dGUVVxYU5TbkZwM3dXT3lXdTFWNEdaOUtZZHFqNWRnRmRMd0MzN0hSc2lQVVhvMHJzQ3FFbEo2bjV0VHZ1N0xHSHpvR3B0Y2tVNzhGQVlWTjhJZW5ycWRnelAxeUdOcEFlMFRia1I1SlRjelBoS2lQeUxENEZnSU1kblVMTWdzN0MzTnNzcFlMU1hwK1MyeVpHZnpneDNjYnhNRFIxQVUxRG1WY01GZGxmUEsvSm5hUDVCM3RpSFAweEhYbkpvTGRrcmVGWFNvT0l5UUdWcE9nQWwra0pTS1E0cTNWa0ZlYldMRjFweUtyNThxZzFqRUZmQWJhaTFxVzZ1NGRtRWZjcENIWTlEaXpEaGozYTd5ZWxEVlV6VHFxbjhPMkRTU0pyUGlDdE9DbDhGUlhaejkwSkdTTDQ5L0MxdldtazVyYzRjQVUyN3VId3dqTVphVGVYVTVBSW5acXY2bDB6RCs5OTdZOHQ3VHlqN1VCVjNURHgrb1hHTUpQYzZGeTMyZGc0a1ZzdGFOcy9mVGJuLzRwWjN0NlUvakV5Y3lISUVPRFhkRTR4a0owQitSWWZCWU9NU01uenF6WnNGSVo5bWtUUHBzbmgzQWI1U1ZmdjlrSXozU3Z1NzlLbUI4QTVKSnZpNXFSZEtyazVLSkZhNDNLMHVncUU0Q0ZGSVdhaWdBcGw2RkFWZ08za29xOFc1d1hxa3FnVlJLaEVRd3lZTXhyaEtqdnJ2em5GakNrdTUzZ0dScU9Bd3lUSllVbDgvcnhMeVBWaE0rbG4zVVpCU2wrNU9nYlZ0ZlZSb1REdlZUWHdMRVgzcEtnUlMwSk5sRVdqcUFFdDFjVk0rRUZpUkJFbVNBSktRSmlHM2k2Z0JUeVMvQUx5UXBZaEdZbHFreVFEMjYyVmtOWTl1VkFCaUpCUjRzOXBaaXlSVkd5QVdVTHNrbWdFbmRIUUNtbERxcGEvbTdZS3lJZzJTMFVvUE5nOUtFVVV6N0JhUEx3YXBNZDlQWldibWF0bElIQUxmVjgwQ2Q5Sk9TQTJaYktlV05KZ2FtK3dXR1M3TGlCYk9LcmxrcW5wa0EybXJDM1dtZTA2RkkvejFLa29kd3B5RDhkeDM1YW12OGlTNjV6ZENkdmhkZ1BJcXBIZWRaWlRwWHVSN3E1Tlk4b3BDLytKZHQ5MkhJVEp0eWlxZThGZDJuYVFoTWVpTkNGN28wQ2IxRnIrbUFFcGNsbmVsSjNRbXFLZkExSzNYZDVtT2dwQzlHbXZvN1d2K0MwRnZWUk9XN051VWQzNm5sWGF0Q01SbHdSdGxEMGI2UUFNZ01kWjhIR0luVVNqb2FDUjllZUtsMWJNMUNTeUFZK01ta1NGNUlOaUJUbjU4NmJUZ2ZyM29CUWlVa1ZINkNGQWxaQVJ3bGc1UXBUdmlpYWgzMTBrZFNudjRCY1Y4Q2lGa2krcDhlM1lwejcveGlYTW5yNVF5bks2NVByc3NNdVNoMzVJRGtvUGlHaVFWUlNXRmlWY0RKcTF4VW5XYnRlZzByVmREZFZWcFVXaXhYbDdJNkZOZFpwQ2VjSnVwWXBZNVFvYkJOMUxzRUJxYjlNYTI0SlkzQ2RPbGVRSjFzd3FRelRSU1RlYWU3d1NkOWRjdmdQOFVScGJLZU1tdmFmNDZqYnVyOFVsZlhmcW1EVlplR0F5TkE3MFlnQjlXdWgzVnRyV0J1K2RZM0NJVDMvcmV0RnlpUzZIcnBnRW92cEVrWWNxZDVmdDR4VjdVSDVIQzV0RURaZjNMWjJOd28xb2RDQWR6V1Q2aXc5NVBCdTA3akVmTVBDa28zV1lEeU1TSlFZVURoRUlZckZhdXhTRTZHYWJPallvR0xXNGFKUzRNQVR1WnMwVk9TcjhMSjBBT2wzdk5hZ2NmWmg3bDJIT0ZSc3c0eHdDRXh4TEJwelFoZ1FkcWt4TW01am43NlhuQXk0VEpDMzR1QXd3dkRhQWIvWmRiQ3ZYUFRZQXc4Z2NDb2l2aE00S2F5ZDVZNlI3cUsxQWV6T2o1QzFpWldlR1JBVVB1OUFPQ2NQQWU1SHZOT1AvZHkzNi9CRGZUL1ZiNVRjRkh3V2cyeCsvOXZJTWt2eXdZZ2YvazYxKzVJamtUZ3duVGVLK0dmK05VNWlnT29DaldoZzVOeFFzUENwT283azFqdHdKbnNJRHhENUhySTNoRFNRd0tsS2tObG1xM0ZTdFZhYmRBbTdaSlNoMVhzMlo0Zmh1YlJRanJrblR0b2FaQWhxQ3FvTmRoZkpwU0paWnIvdXNGYUpubTJPaE0vOFpXaURKVnFsaFlwUld1MTNxeDZTQmNqWEp3cmFFblExYURLb0piZ0hqSytUSFM1L1dkOXlFdmIvaVArLzcrSjZQNy8yYVl5MUdudTk2VEF4OS9Icm8rdGFaYnNIN0IvZjlFUUV3SEx0QStEMjYyNm1zQTZVVnRkOVFFQmNtSXVBaFVKR21xc0JWZ2FBaHZyU2plelZWcGI3N0wzdUllWks2a2pZNVVaS3V0YTEzUGxyTFBiTlVjSUNJbjVuaVVERGk3ZFMvZDRMOTJQYjZycXludVVwNnJ4QnJId1NrK084V2FjR0FPdXlrK0t3WHZwaEppL1l2bjkyZE1zdWJ2YXJWN1Uzc3RlOWF3bkl3Yi9WRmhEWGJXTUw2Mjk2VktYNTVtMy9aMXAvQ2l1cU1ZdWRMNkwzWWxGb2ZFd3VQaEVldkhUZzc4dmZDYkk1M3dNOUtWQkJ2dkdFSTYrTnNaL3hCaGxrdS90YlpicFpwaHJwam5taWJmVVFvc3NsaTdWVDFaTDhvZE5yYmZCMXJLOGJrdjcyd2ZwZjVTTzJDNFh4Mnc4Y1h3SkNrUE1GdnZXckdFZU50WXpwdGtzM0ppQWpmdVR6SnlmMkNpVENqeWlwMVl5QTB4bWpQYTBPdlZxRUtUZjhnWkpId0MxRitCSFdQNGNzUFpGWVB3RURBc0JvUHFMZ0JaMHY4V2ljYisxa3JTWDJmRFNJb20yeHZqZ2VuVVRIRTNrWEJDYnhtaVYyTlZOYTNoQ0ZsdDNWN3dhUjh4bTZwTkJmU0N2OVFtV1hwcXR4cVExc0hiRkZkN1Z5V3BleGRDaXo4bVZTQXJwaDhvVVRqWHlrdXpVZTJsRG5yVnhkRFYrK043dG05OFVrQStWSzRKS3NWS2lrTWhLOG94ZWMxcFFXdUdsMDROMHVUaE5MS2VicFNrS1hYSlpUbVo2R21hbXdpYk1oc2xNV0NHbVQwb1NrcVZaVkZzcStRNlVrdUtyTnRibDB2L0FYNHdNeklKRlduMUtVSk9YN0xCazZWSXdRcGN1SlMwbkt6Y2pTU1JoMGlXTlBsMmp6NkNRZVhUeWJVRFdsaTRXRVNrVWpHaDc1SEl0Rm8yR3kzSFNFZzNObVA5bHQ3SHBkUEhaSVlXUFlVSlRnV201S2dJbzRDdGdxN0FzclJMUkNqQU01U0lpa1VyZHVEMVR5VTRTNXBOcjhOQ3RMWmpIbm1XUnloS1JrLzZJMm5Lb0FnM05xMUhnSENUVmJaY0RVYzJuS3NHVk9ZaGVab0dCUjZINzlFSnppTzQvdTE5UWhvUnozZDZ6UWhZb2pSb3ZqMStEa1ZOU2lMZWNYWU9DVFVkMWNBalRjakllOTBlS285MmNLZXZFdklzS2NGM2xEa2Z6WFIzWDFMREFNTlRCNTUyUVIrWEFUd3hXbW1kWnliSm9TRVdxRWJtTEFuRW1PWkhlWjdOdElrS0V5SUxHYnY5dWdrVVZRV1JFbFE4WGdRaGJVWWlSOGxXNWZZNFlaTUYzWmRVamp3VXJGWThLWUs1Rm14Q1JnRkt4R0hERFNKQ3NCTzcyZm1Ia3RCUTZ5YmpqcWZHMit4cU14SG1yQU5oeFl5dXVROE9Ub0FPM2Q0VVZJV0NOZW1POExKUHE4R01TZkdBMlhDd2p3NmNUTVVaam5BTTNGZ2hoTzlIclZJNm41OUNDYkRLV3AzSzJTQk9WQUlyMXJsbm5lZ2pjTUdhUkZBZW9Qc2lKVVkzRU5RQ0k3UzhRRDVSYVQwbDVSU1VVVUIwdFExQXJoVmttTTZXNkh2c0FjSjFaWklLTXNpUWlhaUE2SWRUNlpRTGRPcitpNVNLOTBtejJZOXpsTFpwMW1haW9VYUxrVGE4cWdDN204MHlUeEtua3RrRmhlSFhYSGVPSzZFTDVLVU4zZFMyUjhTaUlhMW11amd3T041Z0orOXdRdFdCa0xZR1d2SHo4VzBVMkN4TjlVY1RLT2Iwd3hVK21zdTR6S2lvRGNCbWFyV3lPRVJFN2IwT1VuWElnRnBjSG03bEU5ZGZlWmw1aWxVWkl4WE1XVzJpRER1aXNaK3d4UFo2UnBUbmJPUWlMT0c4MUVNd2V2dFRwaEVRRzhCMmYyN2lNbFJmMFRxSWhONmlXTTJKbkpSV1h5elZvMVNYblkvMmxSYzJUbUJHTXBoVGJ5M0djT2J5b1hPMXd0aEJqT2oxNXNEbXZXcXphcnhvc2JtSGZNVEhueU9TUkNZYVBxdHNQZkNjYkc1T1NDVlk3a2MxM252dytrTXR4dzZMUVNpSnhDdm5KMERVMnhYaHZSdVRnc2FzVVR4cHVjV2llOVN1djJNc2c1dDRqektETEdsbXk4TVRZNVpmSi9UQnlsQ3ZkMUVIZnhLd2VCeDRJUmkzVmxieXZuOG5rV3dJTVlSbUx6aU9FQnE5c05zcGluUE1sTU5INVVPZ200RGpOdC96ZG1BcUV0K21Hb1FFWWF3bHNGYlJpMXk5Q2xnTzUvQTdNZ3JYVEFxM2hwT01SaE9SWWNnMDF6VExDc3pSVmtSeGYxVzNYaUl3RGRkeHp6NUtLY0tmczFMT21IbHJaMi9zMW92djI1bkxYK29IcHZMRDF3a3pLeDY0UlRSVjJBSi9MYjQzUjdKR1ZnV2Zua3pJU3ZiVUJKbE1pc3VyN0F1K09FZytZbHZzNk9HR1dWVURMQlRGeWgvMnV6eVVUaUp5Y1E1NjJMazA3QjlTWlVKREVHVzA4Q2FsSVpCdEFEeVJ6bzZ5TkdJZUZhUzJRdHRZQ2U0K0RKd1RUeG1jVzRXdlFTR1YrTmQwN0FBSk04UjNVYU9CckQ3Wm9XQWw2ZmtYZERIaHFsbm9EMFJRQTJTcVpqN0pya0xZd0VjWUNSbG1BSWVmV3owWE13U0tVRXFmK3JhVjkzbjUrTWwydkZpTm1jZkxnSXFUc2NBYzRhRzVsSEFEVFVoTlNhUTB2TlZOVjh2MW5VMUJpNTBrbVBNQUxVb2NvcFRieE9uQXZVdXN0OVp5VFVxTHlkN3I4NE5FUXh2WFY2ZFRlMHJQMTYvckQ4VXo1dEFJdnNqaDRlRnF2QklUb2EyQmEwbG9EZHdBbFNsQ1dKbmFwMTMxUXNzZGhkMmI0SHlEUVQwUkZMTUVTSWpYbERZRkVFSEUxWlpNcEo3S0ozQUV0YmVoTUkyT3AyRTVjTGpkTE03bE1WaFNMSFNBQmg4dnRna21nckFpWEQyQTJvUkt2ekNqMGdzK1ZxTXdYVklSUHkvNkMvWURBTXVwSTVOUCs0bnhTU0tKZ0Q1Z0pWWVpMM3RGVzBUSC9pOUVhSXdIbUxEaGl1dTBrQ3llT2VFM3JNcUkrNjZBMUdwRTAySjlKQ1RDV1dyTDdUSHFxa0wwb2RYRzdJUll2SnhQSVplMml2SEJrQzBCWktlU2VhSjVnak9veHl5ejJ6OHpxN2xjcm9WVStwMGRUR2VLc0Nhb0dSNkFtUDBNNnA1eUw3TzBEcDFvN2ZMRFA1YUl6dUZ4NmtNYWN2bDhkSkVrMEkxSlkwekNEMUo3TkowWE5ZQUZGSTluYUYwdlgwOGRKMEUzaHdhZHdtRVpSelQzUEVwaUVzK3RrSzFsT0Q1anJheU9Nc0JCd0drQUxSaDFjTGlIYWVzd1JGeGZwWXc4WFlaU0pkMjYrTXVSSHc1aklsUUNWc0RDZjZOMVQ3TERPcjFUS3dLdXIrdnhrQWFJN1MwU1cwU09ScTcxaUZDMk5zUTBJNmgxMkJOcldFMHNac0dSZkpKa3VPK01wd1JBS0NOVHZBYnBoYkhCRG1pbCtqVVNOTkkrQVJ2MHNrQ3Jhdkp6cHNYeitvblN5b0V4U01wdWdrMzFOZTV0UjZVdnE4eG5zTWR1ckRzSUVLejdDQlRPNi9mY2t5WXRJeVNNc1VMM2tIb0F1UmJ3UU42THlQSXRJd0k3cGJOb2YyWXRYbzltdElpbUtwSk9TVzAva2lUeG9lL0RVUHp1VGhSUDVuWWJWM2EvR1NISW5pRTVZN3BBQWR4TmxTNEFzdlFIeE82TVNUVkdUcU1sNUFWeklCWnluWHBsSjRHZzVOMGliWkV2NHNLazlGTGI5Y2pVb2lZQkV6cDF6V1JzRVF1Z2lJRXdSTG41OTRsV0tFOXhDVm5DREVJeTlKV1RFMFVPUGtLR0JGWlIzT3JkNjBPbkNrNGdQeGpTcFkvVVJ0QXR2WDE5b2hYR2pybUlESmxabUJHWkt5Z0tWMEpwS0NFOVN0WmRNZWFCVjdJdVgyQk9aOWdpMFJ5cmp3Yjk3N2FDL0hBdkJKZkJWWjgxSlQ4ZDNuZDN4SkpGVDh3WDMxdnViRE9VYnQzYm14RkFIWmFoUHRkYktzSDZJTEV4NVlGQkJPV1Yvc1hQQm5nRXUrbmh6SHNIYzFZYVpWUjRNcHJwbGtKeGR6Z1JlSExJaUpuWTlXa3RFaWN6YWU0VXVDVi84SFh1WGtRQ2VuRUg0OWtxSDRlRFM5Mnk1Z1VtS1ZENVZ2eFlzbDZMbTJzRjZoTFJkUU9USVpLSFJSNlMyTVpZQkV6VkNLS24zWk42dFBmQmVac1g5a1RoeWRRMlZHTE1TeVNMT2FrRElVUFlXOHhLV0JhWU11RUJBb3FCQUlzMlk1YTFHR1B0cEZiMlZDRi9WNTZFTE41b0tjMzFWelBpTm50R1Y4a3k2RU9veEh1ZXlkR2h3WjR0c1ZaZ2lTLzhNK0p5eml4WlFsbXlaK2hMT0lZVGtWQ0lRWmN0bDVtbTJsbDVnTFdndG5PZm5xZm1jeGxiN2poZk1jY3dCam1WYkxHUHA3bkk1bTVkTGtKOWpOQ2xiUU5oOVMyemJmQkZ1SEY4NXVpb2NhMGI4RVplT2xZOXNoT3F0NkM0dEtoL2xHSSt4SzNZQ0E5T0RrQXNZSlcrTlVXZ010QUZsc3RRMW5uSC8veS9qdFc3L0NHSHFQUDRMb1gzL1YzUmxKbVJUOHNEMDIzQVplUkFXRDl3WExnVU9vNUZyeTNBWmNrM0Vma1VrNHhZZXVuMWZKVVhmNWp3d0NYT0ZobEpvOW9ZYzNZNXFqUURTamNjVHVEZHhuTTVDY1FMQWpZamhGa09MbkFnV3NlWFNkT2tta1lXb0U3aWtpcGpjUllsdW8wb1ovSzVubUdZdzFlWnZSeGhocHN5VlpGclFjcWxzVXI3WVJKR29JOVdHTXdVNWRlQ3VXbkdwUmNrdURza2dVTFZ0UDJ2UXNJQVhRZWRRcjZmYzFNS1pnL0VGbXJTMkM2Nk04M3YwYTY0WTlrRmF1MXowaytqMjNqcWVnSmdtL0RJM1RGYmp6aUdzbmkvNFFEdC9lNFdleGtSVTJzU1BnV1FLZENTOE15bEJGMmJxWU10T0Z5N01hMXpGeXNKU0NDZTk5c0tGR3p3WG1OWVNKQ1lDcGNFeUllS3VoamtzSUhXTXBlMk9uaW1KN0hpQnlOMkxhemRqQkRGMXdlcFJYaU5WRlJ1d3lYM01HT3pYSmk4czFpcFdqSDJrZGJ3ZXFNZlZ3clhhaGhKRmJPdFpQemRpemdLYk1WT0pzWVBVMnZpZ2ZNbWpNem9pWnhqcXRXRzRET0pjSlpsbEZQR1k1S25HWEcya21pOWh5VEdaSnp1a3FpUmZnNlhGcVIyR1RDQ1pad1ROeFNhL0EvejJJOTJEQm0ySmlLbVU2SWd0dFpaYTRpNkQxbTBHRE9SSzY3VU9wTTZsOG5XQzVGeGVpRTZoTVBrUzgvQVI1U2RBSWpTdVZ3RE15eGpNRnpPcEJFY3M3akpzejVySzZ4V2Zac2EwQ3hHUTdBZjVnWFdrVklLY1M0ZS9zaFFNeUZmcjg5ME9YVUFqNVVBMlI4Skp1QWZISlBmUkNBSkZCd0c5UVFPcVBac05zRVh0Qm51V0hTdGxlL09oNThUeXFLZ2NNbnRHTURyQU44U25RNlpWQnRabUJRV1dNZXhjVWVJOVcza0h0dlNPb3BSS0EvT3lEZUJKcndlK0c5cE5kV2NOUXZybGw2VmlLY1h1blpETVpKRHlBMFJUYkExTGs4cVpqVWRJYzdEZmNlM2xkaERPcEpUV0tueEVMQnpoRnU3RzdGN3RhZGcxUHBhZFc5YnI2L1hhOGJubnhNR3NVbG1wZER6WVlHY1h0ZHBhcmVPYnp6NDNYMWVycTlYemNPWVpJbEw2VURjL3huMDlBVXNnYmVRV1Q1VUVnakZpdjhISU5XOWhaaDZSdTZ2K1I2RnZzcUd0a3N4VU14Uk9PUk9teE9xV1RNZENLa3RBajhpTXpJNzVXcG11UmFxYVVXdWd0d2FNeWF4ZUVTd0ZsTVRya29TZjBGT2JXaElLVmM0L2Y4NHNrRW9uQ1VwMEFKK1h3R1p6aTBDcFF5eEJPY1pOc1RuemZweUl6b3NRSG9iTmV4eERkUUs4OHdYM0ZyOWdLTFFDa2RaWWsxYzZXclVTM1B6MWRkZnFGMkx5eDZJSlBLV2FUQ3ZxUU9VdHF1RndSQ1pCdnZxQ0RHMFZGUzNUWW9xa1dNaGlPSjhXUllrWlFLMHdvWVdkU2lXSTZFVlJpWG9WM251aXN3SmUyQVROeHBZbGpFSFFUSktZc0t6NVIvdUM2VmJqSjRzMGt5Wk0yV2Y2Ukp5ZkZlczRWemRtNmVaUzY3blJNaUM2cVR1ZHNQMituNzNPZnJPanRVTzd2M25BY2pZNEgxRlRLeWdzaXFEelovTjNjVCsrcU1pUGozOW4vblJjME5uY1BtMVVIZnJ1M25KWEhnV0NPUmJHbmhRLzNtajA0NFZuR0JZT0RGSDhsdVgzdmpzRUpLa2JvbUh0TzVmeGJpSzRkSTFSRWdDY2hGekRJZUJKR25QODZoQ0h4cm0yMWVRM2JiMm1uZ0wyby9NaTlRaWs5NWhuZi9EaVN4alhidEtKOXpiUVFlR3k5blU3Ymp1ZGR2eU9YZEhCdURlVituVUQxL241YmtZV0I0WWdtSlBGMlBPTGs4TnhmbmJteDFWTkNWaVdmeHB0QVhtZ0JER2h3U2hYR05OUkVJTm5hSDlIYlpPY1UzdnRyU2VTUFFhbm9iSkI1Mi80eFdySHNhR0k4ekVxSmI5ZEhvSFlzMnc5YzZyUzh2WjhDcExma1RuVnFGSTI1anR3ZDlvVk9UQ2NvMmovdjVienJYOFBQNHd4VkZ3STRxb1lZejg2Y01BUmNNWlBENUJsMjdic1BYTnErLzY5bWxMS2Z4dzNiNDVlNDZpbUwzN3dOWS83ellQRjFYUkh6UnlEQy9LQUJ6R3ZkS05DYmpSZ0lJYVN6ODB1VW1UMEU1V0RQdFRTVEI5V09UNFppYnBJWnVpZXl3MkozbnlnNUFtVTl6NU5kcEZjamhKYzFjK2pHeDBDRmt2ZzJEajZVM1VKVGx5SjRKcW44SGRDbDU0d3FETGQ0TkJXbHp3TEloSWhpeUl4R3NTNVdNa21PNWlaTW1NSHBtU1dxd3hVeXMyNVBBS1JsNTJaR0h1dUdHUnFqRnN2aCs3aGJVYnFlVnlMRC9pNzc2NUJuU3pUaFR1NkxLb28wWk1nZllsaXJyT2NjREhYZmtMKytnNi9VQWQxNW9NVi9KbjFwYTR0QzZZQ216ZVZUcWdEeUQrYyswcXBuK0FTYzV6cUpzNDVLYWc0aFJ6UkVjTDRDSWhFMllycGZoams0VXJ3TVF5akJBUW9NRDZGWVppQWNsZ0ljOXRFRk8vM1IvRVQyNWdJaTRNUzRQRG9SUmtsWWlRbUMxWHVISTVBUGw4RUd0NnBSRmxNRWtZRWVYZWI1VlRScTZPakR4ZExCUUpwOGNOcGNLK0txTEtXdTB2dVZzaVN1azNpR3hwdWlMOVRTZkxRWGZETm5VQ1lycGZRTDZWTE9KZ2lOaDZKejNvUEhCdU5qTWNVR0dlclQxN2xVbWVtMTVHMTh2TnpGcEdOazlGWitqWExxajM0dkh3M3ZuclpHajJMcnRFcHNBYTRuam5Ici9jOXNjV2JWSUpQcmkybXZTR1NsdEZjeVViU3NjNVpocnZGV0JnU3RXU3dyK283TjViSnFiQklTd1hYank3eTNwaVA2eVhzeHZYUXFjNTU4WVE4SGIzb0JSZFJWa1lWUVFpU2hraUI2ZTBmVXdRZmI1OVdZSUJacDNia0lwMk45K0tYbVdsc1czZTBuU01RcUQ1ZisrQTZZejQxMFlnbG1QT3YvN3J6YlpWUUFJMUZ1MjFzbXZuNFhZUDNnanpRaEhHNFE1a0l3bFFCTjhiUjlQb2swMEg4NU9KYnZaOWVUT2FYZEdXVk1OZ0NXSmZGcmJwYWhCcVdYUnhydlB2cGxZay82dFg2djUwQ1RSS2ZSU1BqblJ4UXgrK2I4eFZzWGpoVHVHblcxOWZYUVBwbUZscUNqdnUzcm9OMVRxczdLenFxcSsxa25kVnB6NVVHTG43N0FsL095RHprYkpyeUpjcDdVOFFNSFhRVjd3YnBpM1R5OUp1TG9pNkdQMHdyTTJIeDRtd01QdGc2TkdEYUN2Z01td2VveHhTWHM2NnNyR3E5bHE1TWFWNEU3bjBFUlRMRXZTbUtEdTJqamF5S2NBUHJVYTN1RWZhRks0eVVqL0QrWXlXTmo0NE9oQXJqRHhuYUFuN1NsdzkzRGNzd0ZHaTRoOHoyVW9vbW04cGtVck8xcFloZGROdjE2cEpYYnNVeExIN3oxVmVXdlFBS2FFblU4Z1lyeXcwaUpBbzhiQVNtVVVuMDhybUlsdFNLcnlJOEhuOEErbTFCVndHRFJNVklNRVRnTkdnV2VIZUFYdXNxTzFXYzBXallIY1pjNmJXa2VTVzVhOVhweTFsalQwSWQzT28ySjVjUE9oakUybmJXdTFyZE82S2oycG9PMWpzNjdidlZBR2tMa1JZM3AxcmFvdVhlNm9kVkhmcXdkQzFQWFpya0ZBUUpXaGVXN1J0MUZpK29aSDNRTlhGdVNzNFE1T0VPK3UxbHNQcnE5VllLcGZYR0IwZTJmWnVxZVg3MjVaZi8rK25YL2Q5WFhwNTlIdGlGc1BSUmxpZnpPVHI3OVdVQjJwQ3UwTzlzbnExNVNGTUszMk1UdmF5RmlGNzNKZXBEN3ltbmR4dXN2c0tXVFltVjZqTDRQdWdVZ1FUcGpLZndPeXhEWHd1UjVCYkhQNnAvTW9hU0VlSFhRNVlPZmtvYzE0bExZTUNLbEhlSThqejhxU2F0TlJNNEVVZlpYSndidjlJamY4WVJnSnpPVXNqeGpOeURYNGx6VjRKeXRLUDQyMnhkVERoZTRHNFhnMG0vSGFtMW9sTU5JbUlEM0VtdXF5a2FjQk45ZmhkeG9iR213TldBR3JDR3dKYWRVc3ZhQWZyWXFxVDlTSFZkMGdoOWRGMkRGT29sdFdTSUxFMVR4VHVpTk5yc1c0bjlLeDlGZkZnUE9kQkhEbUE5aU8vUmxmc1RuODJqMGVKcmlxZWFYRmdHcVFYcWxUYXNvSThtalhRajFVbjdvYXI3VUpBOFJIYlkvU0gvV3dZa3NnYjlKTjkzUW9VZ3ltZllidFdRcUxwdEh5dGlXZ05mbGtndXd3ZE43TWltdHVScTlSRGIvWXdTUVZRbitENzlwS3loalIwVlZadlA2SWJTMG9iNGI1dEYxZXdvME45OFlWc2x3eXovUlFtbitnZVR3b3c2L2hpak1xeHJlcWh4WUl1YjZQVzZpUWVhR2g5cTBvV3BMazRmdlk0YXBQZzlqRWV2UFpZUm55OHF6Z3FqSU9XTGhhNjBRS1kzWTgzUDkxa01JcDdRMW54VG41eGhNb3QrL2U2TGhjVnB2c3dTMDlpbnE1ZXhpY1FsWHp0eVZkazU2bC9CVGJndk1iNTBhV0p4bitsSTJZR0xYMEU4TVJWbE1yd29Dc3FtaVVVQjRPT2hYZ1lUcFlySjBGY1g5NWNmNFo1cUNvbzBtcUNrS1JhVmFEUlJFZmdWWHR3YkNhUVpIVTVzelVKOHJLN1ZTVE1uRnlNTytzb3RrOVdZcnJWZFAvQjJqU0V2M0dqUlQzU01uUW56Z21tVjZONkxBanZaOEZMZVNPLzN5OTFCZWZxK3NpbzlWeHJUcUxoN0tNd1p5WmlSWHlsMzJhTnlrQStianRqT1gvd0s0aHFvcUFMbkJRbk13QmZPUkJDbUJ2Z3dnOFJFRUNMOXdCMUtvaHBnNkt1TEZ3cVBtUHJqMDB1WHhxZm56c2VpSW8wbUtvazFCU1VhVFZBRUxHSXdLU3RFbUNpdUFSZGg3RkFBSzZQTnZLelZTVUdrbHlZR002a01DaEZITGNTVjNNL0VPZTQ4ampsZUFkZU81R1FQVjFVMWtKTlltMTZLL1hMcXlDYytrc3hXUmpHSVJJWXkxQ1l6eW4xeStNaHZwVWtxNTZmM1AvMG9TU3JnSnYwZ0pKNVYvZ2Q2UHBrNnBrNFQva2Rnb1BKc0xnbGpQcSt2N0JObWhaYUR3b1ZUdU1rYjQwUlhOUTBPOWFSbkphTFJuUFoyZzF1T21WYlB2a3Jra01rZmI4anJlcXFhVm9KblhzN3ZVeEJpenZLalZjSVl0VFdyb1dDZ0o4Tjd4aFhFSkVLaFJNUzQyb01TclphZW81bXl5SzZzaDlkckYwUjJxVGVzekFZdWJtbS8xRnVrYUhhVVo0MjBGNVZFNDVtcEU1MXpqUysvL1lyV1dJTytjL0VuTzZKVDhXdmxKUVlQYllJT0JsaEY5ZVZxQ0NGbWtzTllpZFF1ZHQ4Nk1Wc2pGTUpvR2c2UE8zSDVCS1FBTjk3SmJxQjkvTjR4bDRldThkZG9IbElpOGhpTDdZaXhyNzFyZW43OXlIemprY0tMV1pSUVVRYkRTOE1OdDZoWk1nR3lidjY2c1VlZHBWU01MUzJUdHJZMldTclBBc3hhNk1CU0EvOHZ6T0lUU1RSUWhlZ0lLRWtHUSs5ZXViRDR4MVJUV0pMcHlUZlZnQURzRk42THNBR0hpVW1XM1Bneko5dE92TEZFUXVNbUNRbEE4aXlRYzBWL1JZdnJKVFF5R1VnYmlxT3ZjdGszNVpmZWdFU1FLbGtDOHh1TG85dEVUUG5OWjQvYldyM2UxZ2F2ZDJJM3NFM1NUeFhUMTFaSjUvSFhoT0NJajY4U3lQM202THp1UTlxclNTSkVuU1pMenJkN05HNVo0SGNqNitWaDhPK0UxQ2tlOTFPS0RtODFSbE8ycjAwVTZoMy9ieCtMVU5Fa0JzM3BvVWNiZHo4UWxZNXcvTFBUSWtORnN1S0RwY3VleG9xaUJmb09HMzE1VlFFQnBkQ1lOQVNrRFRGRktJakE3N3ZHT3MzT2NUM3B2L1RPSkJMNS9sNWNESnlTNVJqTUFUVW5QeVVsbjZzcE5VZGZ1VnFDbDk4QmJzUmdIKzdQVm1YU2xRRno5SHNlKy9MTlo0RVpnYTFvSGw5Y0JzcThVQzllUlRYNXhybjUwaWJUY3IxMnZINi90b2NJYmZydzhFZS9xTlA5aWpSL3Zxa0srRVE0dkpkSzVNTktURTg0NVhTOFNSaEFTeWZRd2MvN2UzUGt3SXpDd0RkRkxDNEhaWUlscW9jVXZJRW5XenA4SXI2WlBqTnJzS0hCT3RSakRvYTZ6UkkwV0dEWERycWY2OHNwT2VWMUxqeFQyaWQxRjhtYUhlWG1rVGIvYk9HbXJYaTRqUGRBSFViaERMR04yOGhrb0ZSRDlCd09NUXY0NGVmQ081ZUVHelVXZnI0Z2dlazlNaGtFUTJ0eXlUWVFRemU2VU92bG8ySWlyRkJDTGNNYWhONklZUzdNQnJqL25yZUhBODdidDhUNGlLbnViQXhtMUsyc0JFNk0vS3NON0dwVG9MYzFua05IcFJxbjRUWi9mL21JbmgxVjNSd3BnVnpxWCtNNlEvMlhXM2Z1VmlOVnBicEhJYi9UUCtGa0JCWHNWTytnczQvcEdpdCtiV1U1SWxOK1RCRU9ZRGZjbWdOU1czdHhmWDRWR2VSaEZFcGV2dGhQaUMzbzZuekRHWlRtRmJlcXJJRmMwMWYyVmd1S3VtWStDWCtrTGZZRUo1UmxkTVh0dDdnajNJd1AxWXlGSHloWVlHamswQ0tXOUlsNkp1dk1nSTczZVp1VFN3Z1hLdTB3UUFCQWtRS1BLcnQvUEoxUEZRaDRhUFhsYXNLc2l6Qzc3L0krR0NPaHd2SEp5VE5jenYySmwyNS9EYTdBMGVVU0l3d2RCRmluaUJ1NXNNcHNmdUhDQ0ZheEFVOERYajQ1QjgzbHlzcEJnSTk2bVVScUVoMkd2dmhnUDdNVFZISWMzTWNVQndWRGxUMUlHTEdITXBkcTlDbmNWY29ReFk2RVk1WGVCbEFjNUQ1R2NnQUh4NDRtS0RYVUtscnpua29lMFFjNW5CWHFxUktScUxwWDNaWWdPVWhlWloyUzVDVTVFbTNvTjBDRkUzSVFmYnpLUGJSbWFoV2xCazJRN0ZlZzBlU2F1UTF2SVB3M05zeVJheUFuQUtLSXZQbUdoVXhXZlpGY0p5aUxsRDJ5Zi9JODBXZ2tubCs1K1pHeUNMOU1WUGVGaWt5MjNKQTNpeUtSRmE4ZVduR2ViVFN5ejArOCtPb0t3TG53MWxLT2o1R3E5M0tEYytkSXlYWktOS21WdTR6UkZsWkEzdGFLbEtBeG1wM2pLaXBLcVdpRnZJb3dOY2hhUUcwa2V5bzVMcXA3Y1NjN0ljb3plRkFnZk1HZlZwNjIvTVJzRmhFNmNqQkRwRkNLRHkxNklaRFdJSm9iV0tCTjdLSkpaRWdYSFFMYnQ3a2lrVmdzVXVzeWY3bi9rZlZFU0lDUThTSXJERnNzYkpiWlRDUmJSVGd5SW9DSTZ4OCs4S1Zzb2JNdFdaaHcycllKazU4SHg3YUdvNVhOTGRHeWNLVDVXcHAxbXZBaVZ5STVPZTRxamw5SG13Q1pTSHpDbDcxNTRVejJwa2xmRzRGMHpDek0zaHpmOW0rd25qV3QxVTBsT1hoMVRPbTAwNFVnNzYvNis1bnZvZ3M1bUxKaFBESzZqVWNkYlBua0p4MitDWGVrU3Nod2JZeEhYaEFreVVOL2dWSGJqQTgxVnFjR2hlLy9RQkJnLzZibzIxQWZnK2pHRWlSSjJiQzZLR2d2eUM2cDFUdGEzampVUzRhaUZYeE9NUWlUV3R6V3YwQWU0Mk5Nb3JxQ0RYVEt5OVR2VTF3NHMyT29FcS9VQlo2RXFjUWMzUkRpWTVIaWtIcytLTEg1SGFicjBQK2JRN0lBQVN2N29Ed051K25hSjJvM3U0SlVrL3FwUlI0dTlLZU5kcENJQkpYRDdzQjVrcFJKVkNhRFJLQ0VLQVFTZzBsdCtxT0pyZUVsa3dFRGtTd2d1VEhZeHhwR0JOWVFUS0Y2L25YSVhjU3F3OE43LzdvMGN6QlRWOUM4S2tNRlF6QUZaZ0c2aVFCZGFsWW9CSnpRc0xHZ3hoWndOWStsQStxN2tURmVmbllrZWNsTzNNRjZDQ1lSZjM2MlZscFczS2R4MUpUVzVRL095NndwcUJQL3FxNVpRVmV6K1FWczJLR3FweTB0akVoRHFDakxSK2JzM0s2SUNucThVVW9lVnhVVjlwWkVLZm1nYmFwaDNOc1U4VGZzeUlkZ2w5MEVEZzVtWk5ZQ0J2bnM3UkdmUDZkVjluZ25TS1hWanFmbXh6d0d0dk5DK25aTmFaN1RHaDNRVlliN2RkbVZ6bHgxNmVyMEMyeW53Wk1mbTU5YTg3MnpGQ0Z6R0x4SG5aQTV3d2xOOHhnY2NnQnhITGQrdEI5RDkzNXZ0ZjYxRjhYTy94K01laDZaejh2TGpvZ1c3OFFkYkNDSzA4alpmNHl4L0lHWFRMS3JHNUptRFZGcEVCVmY1RVFvUGg0OGJZWm9IbEQ1aFU0ZitmenlEZXRKTUkvUG5iZnl5ZllsZEh1Wk1VdnhJL2ZOcWFKSkVuRVJHOU5jcEE4dUI1OHhxUmp0NWFuV0t0Z2htOURlZWZyVE5nNEJoNWZMMUZveWkwd2lZMlRJQ0ludmgwaFp5N0pvWWpFZVNLM0xMNXBnR3NFYzhiRllORnlxMnp6TGcza1h4eGR4T2FCdEtJdGRWMno2Tm9sSHY3Z2NLSzJNVENLMzhNa1ZMaEpYL2hCQ05obDR6Um1xYTdkWWl1dWpqbFFwOS9zR1Zhc1dkVUNiTFh4cTF3aVpNck5kTGN1dVRMZlQzUkNJait0NSt0WWp0M0o3V3J3OXEyNnR1SlhUQTFieCswS2h2cTYyd2NEWU1RV2JkL1JkVlBTSHhuUmNwVnBsc1ZzODVtaC80eWdZK29jUEJVZ2xzSjhTUW10SEQ0K2l0WlFRN0NlVkVBTTZ4ZTg0Ym5Wb28wZEhIQW5qZmhWM2s5eTFPUTk4dU9Lci8rVHZmUE82Rlh0WUsvNVJYVVo0WDl3VmVlVTdhTkE3N1NhUDR1My85M1JVaGpSMFVKazhmZnNOelBXL1pUWGtmdGsyam5xUFVEcnlOQ0FsdGxjMWMybUE4aTFiZ2lQQ0dvYUNSSkoyQ1N1UC9hS1JqMUFndGVyQ3BYUGVUSkR4ZUdiMUNFUmNVcTNjSXFkN004OWRlcCt0aGlnamNzMHZ4d1NWSzJna2tvS2hnWWs0Q1J1TUI0eTB2dndFdC8zcGw4NndSN3lpa1FIUlN6S1NlR25WZXM2YWw4K3lacm1mTTFKZ25jZHBId1h6dzhZcnNES3FkSDVZTzcrQ0dzQ2s0NkFwSWt5Z3dBQ1RoajN3SWJKS3dZSUVUU0p5TGZ4OThKbzg0ZFVtb3RjcXZpKzdwa2dBWHZWVHcwOEJYc1cvN2YrQzNyOGxEaWJBUWw0OUdXaFBSZDl5NU9YRWxadUdoaHBJMEduZWlyNFBUYzgyOUZaV0praVZJY0E3OVQ2bi9DZWdjK2E4UDJjMWcra3JoUmEzU2hGeVRMT1ViQ2VYd0dPeHVRU3VreEZoVGhiSmd5NjF0ZkNsb2R0ODdxNlR2RG4xKzh1V3ZhZFp5ZDYxaDhlL1BRUjRKMTV4ZDgvZnNJdTlVdlBlSHQ5WHovRk83dUp1ZWk4Vld0MXFXYkJva2hsaE9Fa3NMcHZGWTVHY2JDVnIycUVJdVZSWmdIM2lVeXBxVVl1WU5NUGNDR0tvUlkzbzA3ZUZnMWY5WFoyVGJxWkRyM013TEF0cXVtTlhaNFNBZCtJd0Z6TlhZOTAxQ3l3TWgwN3ZZTG9uTzd2OFZ3ZUZiMzlLUlEyaEp1YU16NWxhRWZoaitaTzNtZEtWZE94bFpkcXdYTzR3NVpuczZXV0p5dTRIOGR2TEJPNHNQelhVRmpXU1RUWk9YVHpwTkdOcG9xb2JiSEhCaGd1aTRyMzVleWUrL3RMMnYydVRlOVI5SUNxK1lQaWNkSjhINWlaMXZXZnkydjlzWDM0OXNmY2ZQMkQ0aGs2TTA0bmc5Uk5qbjBvbGhlOVhUWS9ON3FIVmJIWmY3b0hEbXA1b1ZrRDg1KzNSNmp0U1dRR3QvWG5SdHN0dml2OUdLbFM5bFZrUkVSdTgvTkxzbVhqckc4L0VDOWIzZEQyZUZTbWVaSFZabDQ3SSs0b3pKZTA1MGFBNVF5QTNzS2dLQk5xemJ6LzhoYXk4TnRKczEzYVVGK1pydjlxNVlQTjZJc21QOEF0UjM0SXJXeHI1S2RjVjR0NytWVHd4My9NcUpPYzdRbE9HcW9paDM2RmpsemY5R2pQMU1MTnltckIvS21qYk5nelNmajhyL2IvYjg1RlU4ckhIZlFjY1pZaGtvdEVqOHA0TzhEMGtkbTR6dzZQVE9FMWliTkhPTmEyWktHcHB0YitkbWFrb2RtanI2Ym1TQk9MR2lGN1dDS0pYMWwxQytRZDlHbFFYQkN2UWkwS08vY2pUVDU5SElaNG5rZkhhQzJJaVRQVGdqYy84NEVoazh5SDBzYWQvWEdyTWZQVXBKdlBKMTBDSG5BeHdUdUNITzBEUXRIZjlhWEd3MVdwb0xtcWFQMzlNQXFMb1I4bDMyVHBkamhXVW9BK1ZrMEFsK2xFK3RxSWczRUVSNWlnc0NqS3NjQ2x5aEpTT2NFR0ZDNVNqSDVXSTlUTSsvY2k3cnk3WFZTOHBIMUdWa040a1BIVXptc2hhNFVmblVNci85dFRPdXg4VlZSclRuMzdraU5WVlVMMjRmRlRwSGJmSnNKLytmNHlNL205djdlalBsYUtxRmdQcmtTVmZyS0lLK3hzNHJBMUxmbDJWeEcrTWdjSWx0ZE51eCtKWXJXUGh0S3UyZHNybFdGUlg1NWlaY3RmVUJ6cFRzNnZ0anV3cTZRZ0V1bElkRG50MjlhYzJrbEZjNGk0TitOMGUzaWZQeDYrMEs2M2lONW1VM3FqTm9teS8wa3FDOFdaUDg5TWlMb0V5dStRY3plZXN5dE5FaE14ak1IaGtoTGhlbjJzeHVSUzVwRGVyTU43dmIvWU0vOGt6dkdOQjhaNnNqQ1FTekNON1Z3anhyY09kSkZMbmNDdGV5TDhpNkRqUmNUUHRGYkMwUEsvSDVlck95K3RPNldKNXJZWUNPajNmWU1nL3BDZzQySzF6eHJmdlZoUmVaQUl2d3NTQmhsQ2NBNFRoOVN0NTFmdHpHTG14NWt3TC9GajdobkpCUUo5TDNhanZKeEcxbVpQeHVwK3R5ZUNEZUd5eXVjMzJYM0xBZnpZSjE1allCeURaK3JQZmE3S3AxVWFqdERSYlU4aXVGb2xVZHJ0S3JFNDFvQjl2WC9ob01uWFAzb1h5T2wxMllVV1h3VjdkeDFZbmZkL0sxTkwrL1AwK2w3YXJiL285RnYvV1JNWHJYOFpCczQrRXh4UFRtNEgzbVJQemtyR0JDZC9WckFRbnp1LzVOWkxUOThnQlorT1NrcS9MSTlPNnlBVldOVE5NRDlFcUZxeXo0QjdIbDFYaHkzQ1BXL2JFNmMyRGJEcWRQZGhNeitsU2J6MFREeFI5WURCWUpoQzA4Q0RZY0JwQ3NrSVd1clpqRE1ENDMwdzhETEs2REQ3RmpSejB3Q1FBeGQ2TWVXc3JHWXpLRmRXczNqNzU3SEw5T2FHWXY5eHo2MnZTaFBQdlhwL3YydjE3a3U1MHo0dm5kN3ZXM2ZqdGt4R2dYWHA0NzV6cENaYjNkSlFIMitjOUxqS3dyK0xOSmJsemVVN3grUUdYeUo1Y0xIRjRmZEtvTWlDcDhiamxjd1V6V1c4QXhSdHIzd0F3V0Q1UGpRYytSQXh2aFZNU2h6MWpHRGp2RUMvTFc1SUxGTCtBb1pBMWk1VkQ0T25QUU5kZldYRnR1d1NhU2dYN201a3FGS0RzSkNxVFRjbWtFZkJKRlByZzFtUU9oZzBFMWhUSnZnRHYvc0lRbjljY0xKVkVMaHRrbjkzNjhqNWRmRUY5TUNDSlhnSGFxWGJiV3gyMnBzc2EzaXNJLzJwMkZRNm9YZ2Z5UzB0ckI2MmtndVFsNFp4T2RtMlpYcEtFY3Iwb0VpZ1ZTMHBMNTV3U09wNHhxVjllMmNmcTFJdW4rdkdmZy9OSjRmSndVMnN3VWhGdTN4bXRUY0Z3eFdUT3J3clJqem5XT3lMRmc1eFBuS0ZIRHoxeWJPbWhuRkJQWGMvNVcwZHZsZmJzUWFaeEQ3THVURHI0SXlKYUpIc29MV1d6VExvUVBCUFdOenZ1bWdWYXRVdG05T1U3WmxjOUJ1ZmIwTDZLREw4dzl6Ym9XazNqZW52dUJaaThxbjJEVHk5MXNPYXpRazI2UVZObzR4clN1YmF3OWpTTW5OQ3FQMGE0bjRHN2V1N1I5WjMva3FtUDhadjl4VExlQyt2SHIvZWo4cm1BMWxadFlralpISWxjVnMyYnNZVERsdEtCOXAwMnduT29aSWhDSGVleTVxSG9zYW5vL2M4SVRBaUZSN2E5OXJoTTZ5ak1wNzBFQmgrcFRaTDBuTURyRzZ0bnVNZzVPbVhIUjhIZ2wwQ2JiUW41Z1ZyakIvWnZIQUdOdWhUa3h2REFoZDA1UjB1bFRpQndMbVg3dnZrbzJXb0gya21HblowaWNycUZ6eWtaVnVVeWpRb2wwK2JHMWxxQmRUTGJ1bk5zamthbXNEWExsRmFHOGptUDBDRktaWUYxa3Z6MTA2Vlo2NHNLMXk5WVRxZ2N6bVlJZ0t2N2JSV3FtZTJDQXdlMmovQ2gyY0pNeFFOOW1BbXY1R043Y2VSQVlNZUJDZUQ4RkJIa2pMa2lFRGdhd0FuM3IxNkVOUVFZdzRIRmpsTmNLdGJ2eXcyUkVWRWNFVVAyUkl4b2NudWtnRWt3L3BmTUpJRmxhOFJZbVlXYWdQd0djQ0kza1VjaW1SU0pTdHhKN3lPUmJJcEVNaW9TeVhDbnRKY1NVZGQ2NmpmZzlFYThTVTdmTjI0bmwxYnJPcGtrbG1paXROTHl5Y1JGYWRJY3BVbGhsTlkrZ3NWUnhRcUlWUVphNW1GWENsc1NVN2ttTnRVTnM0RUpKWXJJRmsyVFVaRk5ia1EyMlI3WlpMUHoycnZIbEJoR3d3cERPQWltZi9LZUt3MHJtVkxlNzRaSkVQUGdNVVJhNXB2OXZUTEliSVdQNW1RZkw2Y0RoWjE1Yi9UdkU4eENWenUwM09UdUd2M1VIZjZsUmlhbEJKTXIvSjIzSnVtREhEQVZNVlpjVmozSnpsZy9rc29QaE4zS2llNXBwcXlHdkVnODVFQkZia3lWRExndUo1bFc2aTcrV3VxdWtLRFdpSFZ4a0p1bzZ1ekhtRVNtRVdkWTFxTGNMc21LOVNWWjZTSGlTQ2I3UzdMaXV5UmJFU3gzNGYxcHpvKzdNSWxQWFc4bUNVNFJSUFFsQlQyVVFLN0pQSkZDTnBRVWZJa0ppcm51c0swVXRRNWJsZjZ1ZzAvR1RDMjlwNWxmdndjKzQyM05uMzZPWlkyUkh3d2dQVG1JV2hDVHlxdW5rbldqQS85Rk5jTnlNSTQ0YmJISUdaenRobk5LbzNGcUxxMElMYkFkU0h0anMvY0xBZXBqSTlGbHRRZ3c2TkgybG1lRnNhRWUvanN3dzBreDZnUEk1OVcvMkNhK25MSDQyUDlockt2K0hKUzg3blAvcW1PWm5uSUFqbDFGOTNkM2xRdGEvMnpjNmU1RnNmdVBLZjQxSWVqV2ZNUlNxMjZzMFJZcFZtZXpjSDhMM1E1YlV2SEpMaDhkQXQ1d0dCRFhCdS95TUpxczJEMUoyQUwvd2s1NCt0YjJsOTk3Qko1NXRmeUR0Q0w5SmZFLzVBRTh1ZklMdXlDUzBGcS9KWVYyWURWUWorYVgreWVYeGtYUzZPemFhOENnemFLdUU5V2o3WFQ1cGJEbzRlNGJVQStqZ3VUZ2pzOW9vYi9jeCt4WVl4dTdLRnFCdkR0TE1MYStybzI1WTAzTXJhcnUwVHN1MXVNU1lwMWVVMk5vNlJwU2VwZjNZQWRBV21ITXMzTzVCS2xWd2ZXQldvUEREcDVZeHlZYUxPT1dwY1NTNDNxeVRJcVpDYnZIazZza0w2Yk5oOVZPQTdWcmc0U3ZUdTlkU1UrdUZLWGlHNGZGM2IyamRVNGZYdHd6M3dhTWhURTcxa0RmK2xhYUJyS3Y1VXVUOTMxbkJNMFdtaHhmbTZTOCtEcHUvaG1GOWl2WXZ6ZEpudDd3MkdUS2xsTVNwV0pxT1JuWVVuTVRhT29Hd2Nmb0tKc3NqR2x1Q3FGbG1YY0VHQXRqbnAxYzBsSTk2SU4xalFrVmphdDR2ZDdRRDhqclhIMGUwQ1pVQ2NGQXZRMzQ3L3dqM3lFNGEzblRRbEU5bDBzL1JnNHZUeWtxQ25TOWkwOTUrYWdVZWYyeWgvZXVTRmxONkxFbldYK0piV1l6UFBaL3d2TzVYSDVGaktMOHFKTkU1bHY1K3llQ3VvcmM4SGdjM2FRR2g0OU9keTZvbnNqUzZSV3I3MnVIU3huL3RWQWdOZTAxaWxTWFdSanFZN2pVWCtSUHNnOHlCQW93RGQxSjlpeXowdHlEK2I1T1VVSmw1M3duOUdoK2hCUHZ0bzl6S3JoUEgzYWxLZllQRmR4bktidi9QYlcwYVpsKzNJSG1WN0pGVXVCQTRPS0g5eGdMdllmL0k5UDBjOEN2djR0M0FmeDJzZlppOThaUHY4MC9hZ3pBaUFJRS90V1pmWDVRTUdoYTl2SmpuS1dlSmFxZUltZ3B0N1BuV0t1UXRDeXdXa0hLeFc2c1VQVG16N3R2dklROG9NNHUzUldPYjhvZDRITzV3eUZwUGVxS2lhcjBHNWFqMG95V29paFkrUXdkcHVORWJScVNZYmZPM1FzMWRndFB0dUpZc3VGZzlWK2k3eWtOWUdhT29GWldxYU16VVlTMVVxZEtZOWhxYWpyVVVpVGwxbmVBTW1BdTR4NzVraUREeGNpbU1KWE1BRVB5bEdIRXdFS202YWJNV1dVSUkxT3I4TzFjTTVlQS9MeFA2QWJ5UmZVRlVjMXVvZFZpdHBrajdRL0hVeW5EY1cxWC9CZ3d4VGpqODN5VlV3UmpiUG5KU3h3c25ZUVdpbEI5TEppNWN1ODdaMC9WZ25MTnIrUW4vRkQ5Z240ekk5Q3lPcC9MV29Va2Z5Q3BPSTZLSWFXR01WVXo1Z29oS1Y3UG1hUWNhcUtvVWs5eU9NZ3U3NFFkWHZKdUhwMU1WUjBudUQ3Q1h6YmRoN1NIYkVhWFRHZHV0dlVNVDBnZEtvMjgwanJYQ1ZOZWJUL0xWMW1PUUw2NDVqSWxEMnlpVDZYRGI5ZVV5OWxEN0ZoakQ2MW1tQUZDQmdvQTZDTkRWeUpnU1RoZGk1MGFaZ29kamxtMDJXZlZEV2czSUt0L0dWNHpTS3FHK2xJVFZrdlJSU2p3OXdvSmQ0eU1EelZZTUkvdjZndWcxekNTdkU5SUxoRnZWVDhqc25xWmtOS2xjcmtYOGpPUmEvSjJtaFlKWUN1TzY2L3pVczNqRDB6RGRMVTF2MFZVTEFhdE1IVmJEcE9rQ2QwMlZjTjZaS2N4UDZoZjNGYnNIc1NCMjI2YURBUmtzTWRyU2JrdkVXenJ2aFN4Mi92U3Z2UGVTa2EzTDZ0ZmlQdHdCRWR5T2dMTXpFaDg2TG53aTU5aUF3Wk5HTmFsUTZkUk1tWW1aaFl5VVowU1pJSzZ6VnRpMUVLR0RZU0V0Z3JyYVB5b1R2ZkRSaXJxalB5b3dkZm5NZDdRb1VzVlQ3Tlc2ZHFPN1d0c3Q5cld3SWp0Wnp5cDd6S2loWEhXOFVuMTdoZmtObTdVc0JhbGdYMVlJdmw1ZXB2QllSblNtVjZ6Zk9XQzU0WGQ4bTN1dGdGVk9qNjd3cXlRR1QxKzFhaWV4V05vclBNYjZCVkg4UEtBZWg2K3N1MGI2WDc3SExNWEFBQUEpIGZvcm1hdCgid29mZjIiKX0KQGZvbnQtZmFjZXtmb250LWZhbWlseTpUZXh0O3NyYzp1cmwoZGF0YTpmb250L3dvZmYyO2Jhc2U2NCxkMDlHTWdBQkFBQUFBRS93QUJNQUFBQUF1MlFBQUUrREFBTURWQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBR29GU0c0R0RIaHlIR2o5SVZrRlNnbkVHWUQ5VFZFRlVaQUNGTmk4OEVRZ0s4empiTFREWFNnRTJBaVFEaUNnTGhCWUFCQ0FGaEh3SElBd0hHL1NyRjlpMjVQQmgwQjBRc0xwNmhTdVlicE40Ym9maVpQeTl5OGhBYmllaVpOc0I1Zi8vazVMS0dKcEVUVnNRZERqL24reklRaDIzZFp3anJHeWFOREowcCtwa2t6R0V4OFllbUNxdXdHMGV5REdwc256MTg3TmF0NlhSbmk4S1ZYZ3BFZ09kM3A5ZmFUUzFXbWJ5elJkYi9wR0Z5Y0pkRjVYcDdaSG1sUWk2bjZSRWd5dVJ1VHhkZUFMTGFkKytBdWRZRnlyUGN5SlZ2S2tNcXpqUTBMSERQTXJMTDQrd3hRUFBORGxzOGMrbEhuaW5wdTRlcXJ4L1ZLZ09iNTZ6ZlRDb3FncWRxcVF0YldsdlBRUGNZVVdNdThIenV0Vzg5NU9RQm9RWUljUUlBVUlNVVdraUc4R05uYlljZWhGWkxEMkhEVFd5TVhxeFJacHUxZ3ZsRUR2bllVT1A1VHdPa1dDbjJiQjI3RmhRRnJPS2pmRFBmMlA4YjU4NzM3TUxXcHA2L3BWRXBtbmpwWWlHd2lKRUNNMmFpSXdmdW4zTkpLdnp5SWxMWlZKdGR3cUVEMzlGL2RLRzlzeDBhV3doSGlIU3l1ZUs1UHFsSWJxZDduYm4rS2JtNTRPVWZNbCt0M2R6bk5PbmFJcmxlcFAvaTZaT2JqOVpsc1FMQUVIQ3dyV2NBTjdsQ2FuYWJvRmxoVkw5Y2E3M2txWjQ4SUdwQTZJTUVPU0VtVVFKcktabi9GZ1JmcUsyeVRWNXJ3RUJGQVFlNnZ5dklZM0FNc1J4WVBjQW9DaXErT2RmVVRUYkhWY0w5QjdiTEYwNnM0VkxTQWhKckZaQ2hNTWgxdjdQN2RlTk5keTRxTnBQR1lNUGd5NzM4SWFFQVBSVnFPL1UxSXlZMisxbWpPNFF6ZG4vVklOcTFEYW14RGJaS0NGc0hOVkFFRzBkYWYyb0dDMDlLbUpYcUFxYzlOVC92Nm8vNi9iK2ZaKzBPWE83bGZURmFnR1U3YU5RQVAvenV1V3ZIZWJWcHZhN1RQZEN4U3lJeTRYQUVURFdGdXJkRnNxYkJNVm9GTXlDV2dVM1RaZWlmT3hZa3ZXOWh0TDZ0SERzTUt3TEZQRDM1aGhkZWY5NklZbHA0aDZrOWZ0TjYxL3RRa1dZazhrV1I5bkM4K2hCZVY0R0NRSWx1RFpialRpcEZrS25tVzFHS2hVaStQeVRxN1VOb1NSYWhVb29ieWFvN2QxYk5WVXErZE5lVGxzaml4bkd6SUl3aEgxSmV6MUsra25wcUZiRktNSElyYUNISHZNZ0VBSURJSWpmLzlRM2FxVzBEa05nS1FVRmhTQmxacXhyK1Z0MlQ2bmw4S2Q1bzMxZjIwb0ZyUE5GY0NGYXhQNEpvQXNYS2wzTXNobWhKdVNEUnNnVERpdEpEV2tRNkUrRlFpSVE5WkpVdmRENC96KzFwUC82NlIrclRkR1U5cmRKbXFiZE5KOEFsQUhJRE1xU0hQbVA5YWZhMjV4c3E5T1ZYbjRXcGFEU0VOeUNVaG9zSFlZR3dMQUFGa0JZQ0FoZ21jK21mdTJNREpLVGcxVncvVkhINjBQbHFMMnpydnBYTVpiWDRXaG1wU1VwZnpXV1kya1ZXSzhDOG9aV0srZS9sUjBDeFFsM0g3REtYZVhraUdhdG9BUGtEd1QxSVZRZnFrTnN5NnU2SzdHaW9pelBhcGxKOTBpVzloNkpJZ1RQYWpFWkUzeDhYcWtNL1p4Kzd1UkN1Mm5OUWx3NHFvZzROa3NFd2hvWFhJVFkrZmZHOU52S3IvK3E0UGRwSnJ1TmlFZ2gwb2cwSWs0U0ovZWtjRnIybk9MKzd2ay9XL0QxbmhNOEdBUkJFQVRCSUFpQ1lEQVlEQWJCZndtQ0lVYjl6M3BBUG9XUFNFT2t5OFBXdVlMZHQ5UDEwRUZYQjlicEVuVStJWjJld3JSYUdBUUZDQUZpSVQ0elBIVWdEbHQ1UVpTaFJrTnFJUUFoQXZBV0FzTU5oMUJBNERDaGI3U3g1SGhaZllncEkzR1IyaFNKeGFqMVhUL1lJTG5DVTZiVkJ3SEFoOW80ZFBUdkhEL3d5UHpiMlF3OHdBSUExMDYrNzhtQy8rM05RQ0sxVXlCN3VYUGVBUXBMYzdYeVNVemxQd01XK0ZHL1RyeC9JaFJjVVBCNVZTQ29OUnFRNWh1WHJkc1JFNE5lbXpEZjRKY1p6ZjE4SjVYNlY1VzMwenZMc3l5Zk5MSFdhLzJ4OUdWYmVXL0xKcXZEdTk2ekMzeUZhRVMzOTVsMmpteXN0SHN1WTNubnl0ZFVTbHZqNW80TUNnRUlwSUFnU2xJYVVXU2l4UWcyVXFLdHJ6ZExwTVdNUmxtRFVjZklZUmVuVUJHOWpVcWw0b1BOY09iNitWSE5YV0dLcXVERDB3K2k5cjlQd2tPV2ltMlE4M1Y5eWZSOFJ6ZzR2ZHhEMFowL2hudWZtVVF1emFJSDBFZ0dLM0FqK0RveHZFYktwMnRYanNGV0tTdlRWdGtkWUE2dXpjaUlyMTlKQThNMzBzdzExRGtxcXN1UUNYYUtGYkRNaXFtNHlQSWRHeFdaUDlnUTd0bmRyWHdURjdscU14ZWozNmpHMWRFeklmTzFKdnRacmxidGJpb29SOFBiOEthU1ZkZllYVndhejBJUjZxUDNyTUoxTGtscVRGeEI5M0RpWEJxKzIxZlJOa2NMdGE0VUt3Y2FsNjVsOTJIcW5HbHlaMGxwbEhTb1ZyUHRaYmY3SHBubkF1OXdPK1VkblBaWFBaaTVESTJrMm5tVW5nYllQQWdZczN3bG03aGNQMml0RUFXbnZjR2R6alhrY2hOWFczZjVzYmhSb1p3NDdYWnBXYlh5RzBQU0Zkb2wySGdaRjRIWGNLMGV6MXpMN1dIdTFidExYYThuOUUrQXZXYWQ5em5sSTFVMHdDRkxqZkw3akNIdnFydmE3bTd2bWZMak1GVStCQ2JCcXUwbVR6QnAyRkFpcU1EZytZekhROVFsQnFsOFlMZEJZWng3blF2SGVnNmVkdjZpK0NpcUthSjF4VHN2cjhhZmRqUVZiaHF3blhsRUpiQU1uZXZDRDhxUGVOd1NubVdYVlNJN042aGxFQ2JaS2k2aEx1Qk1qRk1CVlNmWWR1WHZHZTU5VnBpNG1qeHU1bnJJMFZRMjYraVd3TDRpNmJXdWRvdThHQk04T2VHMjNnUGFuSS9Xei9oNW83bXJUZzNWVDB0VFVtQ3J4a3UxUmpwNEEvR3FKRnJwZVV4VHFycElQZGZVQ1dZSDI4VUtvdFR4MWJpN2tkMWl2RkRLZEtzS3FxWlZYVkU1VWViMjBZdXpmcllGWVVUbVJSbmZ1RU5kRzRrcXUxcjR4OWlJZXVNNE1uR1JFaG52OTl3cHAyYWxFc3pqNm0rem1zQWoxRTdGcjJlQlIyNXZSVitZdU1LSTRwN1lWUjdTYkJCbklsZGJpSTgzUm5kRTJ2RTZ0a29mNXlKNUVDYWxIelkxM2NGMytmb0FHOU5oNENBQ0lXb3VDcis2eGZvc2dxRUZYc2dIUTc2cDZxdlVlbDljTVhWRHJLeERyWFphYUVYN2JWd2ZZSDMvWGdNeWlVdmpabk1YOFZwK2lBYlZEOFJsZmt3TDE4dHZvUjZId3RXSGozKytHd2FkTUtTTGdONGZQN2JjTHFSTU5wNDk4RmRyRVRkSEc2bDIrRVhMYVYrdGhGNmlQdXlZWmtvNjMzbGRjSEdraHhDNFdSYUp5eldzVTFtL3NnbzBybG04NHFGOXZLcTIxSlJoN0wrcURYUFhwb3dreitTcFg1bG90THJYY0EzRWZrTU1VdDdlM1plNUorZXIxNjRmVnpQWEhzM0MreXphVHJ1OVNHUkJqYVRhdVQ1enZhMHB2aW5KcitjcXZSTXV6RlpLMDVnbTdaVTg5QzFkSFdDVk5SRWUyRXpEcVdrdjlwUnRRbUlIbFpQby9SdXFVbkZEWm5odXd5R1lwaUNUSlVTam5zb05QektKRU9Ma1JzNkpJNFljcExXK2sxUGczN0kzU0JXaXlvMWlFRmFRRlFKdHlFOFhteW5jb2tSTE1hN0tYby9lYmxzWFp6dGNLK0ZvV29yOS9HbGJjWXhiYzMzdUlGVkwwa3BEQnpJeGtRd204L2s1eWxYZk01ZFNSZW9ZdVdyVG11NUVQeWxMVXpIaUdTL3pYS1Z0eU9kbWtyQ2IyT1Y4aW5aOUVmZ2x5V0JCQUJhWlNCazAybHlRMXRwcUYvSDRFNmhXdXRSYVpBMFFPY1Ixd3VZcHUzY1ZFalpETm52bmoxRW5hbDNsdGM5UHlHcDBIQzNrK3h1bHptY09BM1BaNHNjbmV1alI5eExuaHZ3aXlDZHBRcGxBMVRZQVgxNy9CMFVzNEdqek1lUnV0L3F5d3p3STlHVlJvZGltblc4NnUxcExxM2N2amlnc0hpWmNiUmZJWFcwUzNlRmExWUZyUEtiL3FxRFhNSVkvYTUwSDVTenhIRVU3WTd0OCtMclJ0U3FFVEx2Q0xPdHgzNzRVd0ZTbDFtczRrdmZBNTkvb1JrWTk5dmx3Zkk1aXJhY2ZINkhyWjRobkErOEtXQ2JsMlpUZEdOS0VKcDhSWUlJTDEybGp1RVNMT1I4YndjRDZnazBKbnVxWG5BVzFEM2J2VFNpdDZkUmJGRGhhMCtBcDdaTHNkK2FuZmpOOWFYMDNXc1FCVUwrRjQwV1JJbkg4ZUdoVGpPMEFPaWd2N0xUMWZXNmRyNmJmdUFGdjF6L04vOEhDMHBaZjhaWGFTT1lTaGZ1NVMzeE5MWjMxaG9qbFBKWjA1cldPanZsb2tSazExSzBualFyT2RDWWx1U0xQQ3BFWEFpblZMd25BSVFyTVIwZjJlaVhEYldPYUl3VC9rN013OUFhSWQ0R2IrbDZqWUkxSnlwWFJTNTJxbUNMMS9GTU5XNVF2UzNvbEtYeWhpRHBNWkQyODNTVmE2ZENhS2FadTBkWFU0RG8xNUcxQmd6N1B4S2ltd1lJN25EYWRBY3Y1ZzlnZXNwODIzcHMzSGEzTThvRWFSeWVHdzZmT0V0NUN2SVR4TW1sYWtCN21xNnVGWUJjcEt6cVBma05qYVV0YmZuck95cU5EOWdLc1AxenhRMlRmMXk0UG9BN1BBRXNSTEhvNnV0TVN5TUh6WUs0ODBpeHBNREhVS3RLekRyU09Yb3pqVnRwYVg2aFI1cVprWWx5U1pxcWNzRldoT2h1ZkUzekg1Q0dabWVqaWc5TFpUbEZhNmNTOFg1TlQxRzZ3RjhzSlI2Nzlsb29xMTJ3cTdRc0NBanRRU3d6VFBNdlBPcklDRlh2U2tDMmlwV3RVRkpScFFMU3hHRm5QSlVid211Z3hhWEhjaU9GVFRaSXBETFg3V3YvYXdpaFdMRlA0MHd2eTFpZnlJK3JMRjk1TUQrN2sxWG1iei82WHptblorbUdIYnE4elhsMlVLUTZDdnRMSUhZU2NnNEE4cVoxT0V2dDlxSmQ5ZTFFQnNKV0Z6S25KOW9ZNUpsaVZmU1E2ZTJmUkwyUnhQM29NMWU2MDZsU1J4bU9ZR1ZwZGdQMCtwelp2OXA0SUtCRjRYcTd4Wmdld1Jpa0xKOHViZGZRS0V1dllYdlp1b1Z4djVkV2ZvdmhndjF0bUhkekJaNnNmU3lKbWcyVUNMcXhyRlJtMVY0Q2VpOForUHkvUERsTDVTWlRoMTM2UHFQNk1tS2d4dkZiN1U3N0UwbFl2cHZ6aldyQytoN2E2YnlNT1phYVVRM1JpdTZqYTFXaEQ4R0JRSDluTzBQL3A3TThnWGxJczZ1SklEdnA0UGY3Tk1rR2VXWkFsS2c2Qm9ZUWlqanh6blJTRFpCMGV3Y1YrWVhTOWJqV2ZkemFacGMyZW41VGZxd2dMVHkwS3NWMjFVcGhQd1VFc1Eyb25IYjh3UG52VTAyRUhNNUVOWThhUHRUeWt0Tmw2QXlKdjBnZHVGbGVPbWFxWmNhalZSR3BycHJvMHd3Uk9ZdXBHcUJ4cmQxcWlxS01NbnhpeHplRmM4ekdKY09DenBWZkxKdmFZL1JLYnpjbWx2TEZiSlBBcVJBS2tFNk9PcVF3YW4wMHlSWHhQWEltOG9FQ3pQVmp2NlEzV2thV0tMaXZTMDdSTFRlNExVcUt4Zk1oZXdRNzJ5UEdmeCt5eis2VmJMeDZNRlQwWC82cE1La0tDRGNNS1hPQ3IyOW44SldVUDhDek9aMmVRaDE2d0VUV1ZzYzJKOG9PbDRRVTNudFhmaWd0MGR3RmRnMjVnb0dUZ205NllLUmV5dkxEVkhhUHorVDA2ZHB1NmtMZlZZR3BkS2Z2SHhSOFViL29uVXdJQXByL0VEYlRreXE4SkV5YzNiNkJIa25MY0MxK3hSNmxvS3BQRWVTTUNwd1J6M2ZPVkgyK25ySFVRQ1UrVm8wVGtoVm9XUGFBWGxtSWI3VjZnci9TUDN6eVZ1NXFHMkVFQmQxQ3lqV3ZPcjdOZW9ZREc2YTZHcmtDL2VMVmVXSW1DUkFQMW9JT2tyVXN1SFgzUWQ2THcwVmRTdlRBRE81TXVpMVNIcHcxcC93cTllU2ZCdmgxajNTYS9iNk1zTDlHNG40d2RMdCsrQUFILzVNVUovRDNOcFF6aHJmcEh1cFI1T0lKVnpNUm5lR1plZERVZHJQK0tkamVKdlpBRHZjZUFkNUJKbXJ4cWFCbXQyeW8waDNQR3BucFJ2dWJESExNSG5VaXhZdEZySFZOSkszMGMwOTV6eU9NNisrTnc1ZnkwYVVGbUhGdUcyUXlqbjNLQTVEVlAzR2hRK29Xdm5jOG1pVkl3U3AvM1lhYU1rc3laZ2V2eXdEY3RHdVBsWmhjZ3ZKMWYxdkNWNmZJdmsyVy9KclNxSGFROHBKYnU2WXdhdFR2eVgrYmRzL2RtTFVmeU9qOHBSbmFHVThRem8raE4veS9nT1JYL1R6bW96YUxKU3pEWjh4VWxZYnVOTktPK0szTE13WGxFTEl3bkxKbFN5Ujg1bTBqbncwcFlpQTJhUDlwdDVBSHBxWC84UmlaZGJWcjFPVFNhT25YOW54Z3JmZk5icDArZy8xUzg0cldxQkZPOEdtbnhab084aVU2bDB4VHZjLzNqQS9TT2ZNekcraXovSE5CdTBNKzJicTUwN25PVk1SZXN2aU9Ebjl5b08yWGhYNE1JQ0dkM0hpUThlZGZkQnlwSnEwQ0FRRzZDREtDc0locVJPQWJKRW1Xd2FGVitxREphUTdpTHFiM0ZHZ0ZqcEN5alREVDZpRzBNbXlnSkhOTG9nMU9NUCtaSUZSQW5UUjZTZEdYb015RFZUQ1BNRW1lMmVJc2xNOVo0Wm5OTnNzWXByUGEzVmthMmNqbTFyMXg1eFBMVldGZWwxck1qQ3VRcHRKZWk5VURGU3ZCc1ZNcTNTZndZRUo5VDRxTkRsR0YwRjl4OHJiMDF3MWRmbEQ4RnlwRytRMUFhaERrUFJtR2dDUEZnS2t6aWIxbVhKRWxKSG1VbU5FWUMwUWdRUnZTclRhd3NYU0tZQXhQZzBnc0NGeThHSXNHTklIZ1ozSXNQcjMvMnR2ZTJZOVBIUWIzOVQ1bHFmZjNmUVdyMGRzaSthdlZ6V0g5MUt0U3JkdFFveHd4eHZQWngwaWw5TkJxaHlVak5hclRZMzJrSE9LZmNlUU8xS25laEJycnNpZ0QzVjJ5QTRIVUFCaWc4SUxBWVNERDlVVVBSd0NFRUJqZjRzSEVQZDdDNk5nRzMzVXdnUkNpS2NmSS9CUnNkT2lYUUpjRHdpZVNnSndJQllRZ0RUMUdDdFBaOUxOTElwZVI3SXhFSU51dzVKYVpoTHJMMGJCZWxoM2FDOEp1T0NjTVJBd2VlWElQU21jU0ROQUFtck1aNkZHTTc5dDZxbmsyOHpvZnNZbnNJdjRuRGlQeGlaVWdHSlVKajYybGxnaDVUUHQwb2kzSmwxMmFWcDBiM1ZBblVzcE1OZUdPNmpvZFh1cExEZk1QOVdLTEVKamRsdGZxMHB6Nk5PUVVaZm0yZVN3dHlZWS9oYmM1eVZDWWVuUHoyMS9OaHZzdHVVN2FRTFRmVEltZlo3SFNuc0hhV00xM2lvemJEQ2x0TXI4d1ZxUDcwRmwvMlhUL3pPM2NYNWFncUJzRDdvakpYako5U1paV09XY2lFR1ZiWVVIS3JpcXJ1YzNXMExsZEx1Tm5kZWxidk9xcjE5UzVZUFJFeE1ieTBKb01MMmFmYlc5OVRPcU83MnRpYisyUmJnRnpZcTV0UGxIY2xVSHYxWExmM2RlRGhrVjM5YllSYzcxcnljRWMyM3RFaHdkODhsVE1GR1RERzhDeVRDM3ZpUWZtM1B6b3RjM25hNXZVNHAyZTVQT2xTbDdmd1JyTTJhVk0zZXcrc0FZdXdQS2EzWVV1eDgyWnZ0MzZiOXVMZTNpZm16Qkh0RzFwbnFvODlna1AvZE5VeG5lU1RCb1lNNCtpMEFZV2ZyVHp3cndIOVhpZVUxRGN0VzRGREMrWW9ZS0xub1UyRDVPZE14ZDRzTCtWeldXaHhyczJha2oyRENNQzFBUnVuNklDRXUwQU9CWldVSE4xRmdBQjRCamJQWlYrTXhYRlRPT241TzFYKzFLVmsvRVFqdytYSzYveTlnOVczWEc0M3haVTdQZk1lSDJmUFBRYm5ZVUtZZUlPY3VidmUxems2bDBIbkFXNEx0UWFnNC9tYUFOZ3pwazEwdEZ3QWJtSTUvb25pSm5vQWgwczRzZkxhanNOWHJyWHVtWXdZcnAyUnpmMjZickxZN3VUNmcyVGZITnQ1WUxlbUJocU9Ub1pGRnJhdlVpZ0h1RU9YZGUxV2RSVi9FeXR0MjB4OGNzZ1R1UnVGV1JNQU8xT21vSmlGL2NwemVyRENLY050K0RSYTFyVW9adTlTclMxNWI2QzRja3NjZWJ5NEhDNkw2c0xFUWJLZGZmUWlIWDZOWUlYYnVxb0hzSnRibzh1T0pkTnlWR0FSQWF0TzBPaFZLaHd5SkVVT0VqT3IweXBtYlo0cFQ4SFJsQm9WY1ptczR6VEVVbmlabU14Z2J3Unp0SGFTQURpbHJkL2dWSG81UVd2cmRtMUhYQmtYRzkyaWlTS1BWNzJwZEFNL0VDVFgzcW9WQUdjN0VxbENKZ3FWc1VjZE82a0x0Tllhd1E2bEpBRHFJVU45dXIrODVJb21aU3ZVOXR3QXZnU3c2dzdMZFZXalJic1JURnREY1R3dS92S0VLeVFxNWlsL2REM0VsYmNkWE1sT3llLzFiYmVYUjNPcDYxenNYRHZ2Smk5Q0JHRFhBeHMxMGVFRFdvTjVydzcxay82Z1lpbjBhWE1vZXI3clczZm9NRlNxUUpKV3FqaDVNK3JGVTA2empIazF6K0tnOUhGVHRsVmNob3Jrb05laDF1K0x4MVpHQUxZTVlQdnNyRi9GVm1RTDAyTFIwZWhIOW5vZG5zamFIblRvNkhCSkhZelpxQm1IYWpreWg2aks1V3lKUzNsa2M0cjVQeGJlelZJS3JOR1QxUUtJczVYRlRyeldSQjNSMWpxRWpxWTRZdE5hMlM5Rm5OMWx6Nld2S0V3WTdhZ3c4WnREYlJ0bDBaRXBtZ0JZbzZWUWloanNwNDRNOTQrbFNtZWs1eE9VRUJyb29HNXZBRTloM0twRkxDN2k1ajJPb2NNMDBkWlZoVC9vaFhyOWRERWV3dy9CZVVoV2VWNjcwdnNZdWVZZHZBYWtZTUZOUUpRY2Y4L0hkV3hvNDdGR2FnSmd0RkpWRVV2ZThiTnA0cFdPMXhIWllBRmt1V3p2RmQ3WU53NEpCVEEwckt1RHVjdE5kVWtWanFNamJwYmQ2U0hFVFJVQ0I0YUNJQjJJbk4vcmNhaExXVUZyeTJYRFlkUUt5ZHpLNDBrZXNnRmFzMkdPRHE2bVN3QTFMV0FuUGtJQTVLMWsrMHZaajVwbW9oRWdxSU56NTVjL3I0c29YRUZIejBhK2hZNWlwWFlla0VVSUlObFdGSUJwejBNWHFaTUFrcUljaUJEdzIrUVQ1amFCV09CZkF5UytNb1BaQU9td3lOSnZ2VG40RUFGa3IzT3BKcTVLUG15bzFyOFdnS2ZLM0lNT0NkRHJzMXlZbWZVWUVjRURiTThzd2VCTUhaSDhDaFoxb0c3NTJwSlJvUHlyQzVxRkZCZHhRUkxtNk9DaXRHOGNnUmdXUHZZOG9mam9mbXVkQk9ubXlyTFNodFBldldxMWVqSXBsZ2kxOHJSUTVkNnp5eC9sTXF1SmNVQzVYSHhXSzMyUG9jU0VYMUpoNHhBVzBaYnBnNkYzREVhNTdiMCszREZXS00wNHY5Wml1QkRDZDcrd2JwWmRzZURGMVlqaU9RQ3B2WjFkeitpRnozWnRyVUNTUGs5clpKblBYWjNtZHhvNHNkVTQzenZpajRVTUNROFkvU21zZjhETFQzbkNXTWhuUEdXMHQxcWVRbk80cDNQTTNjYm5VWmRSWHd6dzJTOXlaLzhONE5vRnlMaVFBT2dRWklLc0lEdk5pUWdpNk5hZkM5N3NmMDJ0UUt2SXY2Zk9PUndHS1pSS2syZ0daVkJta1RWZmdBRW41WFRvRWJneENZbExQUElrL200QnZDanQzYnpyUlkwWGh1M1paZEZHVUFXREdVLzNnRUtxRE14d3BBcEJGRUxNZFFrSytTM29BWFNiWXJiTSsvRkdicmZTZFFNRTEvZUdBUUlHWXRWZ2VSVDBORUdpS0xuNGZBazNHQ3dNY0JWNllqS1NtZG45dXUwVXNVSlhqVlJFc1V3QlJLT1BtYXZ2RVRnM2orQ1RSMENUVDhaRVFOcWM1NzBpZEJwZ2FjbWV6aTcxYmhGMklaMWRock1lUVNEVk11RENBeElkM2dmanN1c2tLVUdXbmZHREJKelVHWitOYzUwUENuSDdQb1dTRWF3eWhRUEJVb2YxRzVub1Y2Y3k1Q1ZlL3BjTUwrdXJqdHBReFBMaWJSUVN1Snozb3NSNndFL2VWRkovdUlObXI0V3dtcjFQR1RxL2JhL08zN00wbnNyL215WTBvU2xKeEtjYUFJUGsvNVY5MktRb20yNFlUODd1WmxQaStvWjY3aW1OSWlJNXpqYWxNQWlHWkVhb203MFhuc2NzcTdOTWZMNW9obVo4MjBiUFNjWmFvOHdiNWtsWkdYMm1ocGhzUVdtYnNyUnRkNWExMEh3ZTFldXByZ3NMVWxLQ3VmZmV3ZjZlUVY3RmFMUE1QVjc2S3RpYjRRdnY1UEJ3ZDNkblI3b3Vpbzk0YVBnR2Q4YVZwanIzeEtQZWt1UFNlQ050Nm5adEFPWk1qMmdsTnRDRFNRZncwLzNnNUE1MmJPQWRkOEpZdDF2Q2c2UEc0aExGVlJWejczOFdZTDRzREVBQUlOK05BNkRBSUFvL0dVQ0NCVkNpcjd3MDEwUUEvRzNvRHNKdjExWktLUnl6TEkxRkNvRit5SFBHWWVKa2FFZm1TdXp4MUFRQUJwQUNoa0xTUmh6enEyVEtBVm9LTEZKaGhsZ2RJYjNLREVxY3EvSE5iRUhMVzEzeFlqRmNSc2dFWFI3ajV5QmVxUDQyaFFxWm9xOUM1VUtBUXJnWU94T1hFVGR4T2VtYjBmeVd0NnJpQlE1N0h1MVhSenhYL1drS0ZGS0YvS3BySG1xOFN5clRjNmtFOEtMZjI3K24zeVdBVE50NzhkamViN09EMEFKUy9WSlpPeXVIOEdMdGJtOFZnSUVQZWJ2S3Fxb0JpT0IvUzFVT3VleUloOTY2N29wR1Rlbzk5ai9ISFhSVXRmOTc0Wm5uRHJ1RzRCTnc1OG1IbEMrWkFFR1VWUHJSaUJMdEIxb3hZbzJFTUxPd3UrbVlNMTVyaUlNa1BuNUIrY3BWcUZRbHJFV3JkaDI2OWNxV0k5YzY2eFVvVktUWVJzM3VhdEh1djJyZDk4Z0RiZTY1R1J1M2JITFJLeWZjam9zN1hxcjBlMjU0NHdaSFBQekhacGZzVitHQU9td1VnNHZGRFkrUWhJZ1hNWDk5eVBYbElVU1kvZ2FJTk5BVEVZYlQrcEZPSExsOEtaeHllTGk0ZVFXVUtGQ29TSU1hdGVyazZUTExOTlBOTmNQZlZsbm1WemEvK2FlMVNuQ01sV3FhTk5PUkxTQ3lrdFFhYW5sR1dDN1JZRXpEMTdlZW1rbXlLWWptRWJBdzJLRFZCV2NSZ0FoRlNEQzQxZ0VLY1pubyt6d1E1QkF6UXc0VC9wbyswbVpTZ3V3a0Fad1lPVUJQQWx3QUhtOUJyMDltWVAwTnpFM1VXZWttY2xUSmZXaDM0andHYnJDZEhDZW1CQk1CMGM1QU93SGo5NG9ubFY5c2prQkp5MGVGbFY4WWtZWjZHREtDWjBPQmtLeUpwV1JpdTlPbkFRVDRFQkNERUxHMkE5blZKQzVpMVFsb0Q4SHhUTUtqRDIyVUZ1Z3owVU5pLzVNYUJLelNsVGE0MlVYd0FjQVJGSEdOMGFRRnhJSTVVb0ZpMU9qV1Y3aUpwWW1sZEtIaTlFZ1FJaEFGY2hpTHhEdi9udVRvczVDc0NSVVdKSko0MkYyYTFVNGtxaENLcERJcjNBVlRIY0YyMnVBMDJFSi9MQWltU2FuZVQ2U09WT0F2NjY5Y0FjSkRHRlNCQ09zb2ZhUjl2bmwwSENPK0xaYTZVaWpMSEpXQWFNYUJPWjMweHdrbU5JMHJTTDBobUpITUV1OW5DOUF1TlVWckVYSGVYQXBneXBRdERVTVIyTWdSZ0kzYnR6ckZwV1BsTUFsbjdZLzRlbzhibWFYWjFvL0NEdzk1cUFGVWY4c3RKeEV3bDJSdjVNWS80ak9xempiQ0pNWkdVbjdlYWhONVB4R290V1B4d1lHcmxkRW9FUjBvcVNpSlBENjJIUXpVd1RFZC9WRnd3cTBZS2ozRnBMWTVZNGo1YXFtOVhsNjYrSkpmczNTeURiZExxZHdSbDU4Q25uRzJka3hJTTZHY2IxWERKQ1QzTU5sR1dxY2hTazlGYzJBS3FEWklLeFcyOEtqbFFuT0RRSW1yeU1ZOHZMUWpVU2ExaFJhNElLck9uSklMVnU3ZjV2U05yYkcraDFuMFYySHlGeDNvNnB1M1MxaGF0dkJja21YT1JBMGxVYTFaVVFDdVF5eTVOdFJrdGZhelhwVGlVRVZrS1FvWmtvS2tpZEhrQ1N0dzUvSVlZcWpOT3hZbWpkMlBQT3g0VHdndndGTFhsdHVQSDFqcWdjU1dqcFNRNERtZWZrejBTWTg4RzVkTkpzVSt4c3g0RytuZ2tkdktjaDJRTGNLRk9hWTlsWThhL1MyN0ZMVU5tZUVKSnk5NFBwaXJ2S1ZnMENVc3hlK3dQaFlKRzJxTDhLOHgzQnEvVDVoVDZNNHY4QUhsM0w4LzRDNnZEcVBjUzllbjgrWE52TUVrb25UMW16dHZsZnJ4eGlNWldVUUxoaitXSXhsMDZZczFWWDBuc0g1OWhhQ2kvT0lxZ2M0UGRKRXA3NGtWYUdFTTVPeFV5a2JEcitoSHR3c0JRalZXenhIdFA0ZjRTellBR1pEUWRpVFdQc0dWeCtCLzIxWGpBaXUrZWdyVnd3RE96UmRiSmw2NEczeFBUdHRUajB4cWs4eHNHRis3WmJJaE1GQ1J6OGZJUm0wNnFJT2xLTG40NGVLUUxjSkNZRmZhcjFxMlBucU1kanhLUnk2U2Z5WEI1R2pUQm1VUHh5VjlxNEYxaVJVaWdUdDFiQklxZS9uNlRjclNkamdxQmUxUUw5YUpqMWpwZzlUazFxKzZIQXJpQXUvbXdzN3U5SGJlcDBZcUQ3RjVvSlNyT0dkVVlXVndxYVY1Vk9ucktHR2h5S3hNK1g3M2hzN2Y2T3JNMnU2Yng0Q09YOGRzanIwOVA3RGNxM3V1NmJCNk41ZGkzcFl1L2FXQzdVa1FQWWszNjlUZW95Ulk4UEY0TXBtOHlPRjZ1YTZVU3dVc2V6enROb013Vnp2eU53dHFXM0xSMjN6am5NMThFaGFNeDBBQTNFc1k3NEJaS0xrak5GM1NGNWFORVZtRWtjUmhKaXpGTm5DckJZZWFaS25NbDlXRDI3YVY5ZVRMaVJoYjlJVWtzT2J6Ky9SNnB2MTRXYUI2VVJuL1AzOWJDYlJOSU1xclZDUkZVaVJYSUZNUDVNcHpwYnVKNkJwZ0EveXpZd3JOb3FzbktCUENZK3JQbmJHNkl0dXg2UFgwT0RQM2NINzJHcyt3dGNrRFhXa1QzVDdYeUo2cjN6ekFzQndIM0FvRkVqVElZcG5GL1ZsRGVUc21sTnp5YjJBbU9ObFFNT3hVZFZIdy9JOWt5WjR6UFdrdTA2ZUwwczBqQVFxc2M3c0xUT3ppcmo4L05raUtpbmoxb3B0R1Q0QVFOOVV2eUdLVlM3bHp4TExGT3crMHNlY1pUcVR2N2dMamx4SUNQVi9xT3VLVTRrU0l4VGR3QUlod3R0SStzU3lhTEw1Z3Rvc1hHcXBTcmxybGQ0MEJuZHpRUDQ5d1UxdUNFSFk3c3FmU3g2TmNKOXB1Q0N3bkJGYUxKRGdZRFVvMERRWmpSUERBNE9DOWRaOUFvM3Fpc2ZGblhkVjd2N0hHR0JSTlJwTGwyb1FCalRJSEVMcWRWTUZ3bUd5aVpKYUVXSFpKMEt0azRwbTZma3RNTHAvTHBZTjZwRnZwQ1crWWhzS1NIRlRtaDhjYlNSYVRsN1l4a0liUXJ2ZFBPQmdVV09IeWFJU2pTVUppTXhsbTl5VEc2bVVDQXlCQ1k4d0hjcmgwbFg1UC9ZSi8yOU9yUGh2Z3YxM2VUUHVNL3pxRUkxczFPMTR6UnZZNXdrSk1mdFFGbVpmajhRU3plZ2MxZWxjZG9IYjc4UWw3K3o5VG42Q0M0TStwUi9ISTVFRVg0YWo4aVJTbm0xSWVpUVRqU0FmM0RTS0N5c2JZVWpnaEpFc2JKL3djc3lHZ0o5TlFFSHhmRVhGK3QyS01JZHFpazdCN1M3VVJabnNYSVZSaHJhUFdUbTRHNU8ybWdHblBwbGtCaFFFQ0NCTGxnZzdHZXYrSTI4QkJvU2tEMC9pNldHMXVuN1VJRW9VcVBYOW42b0had2xrMGFib3g0aVNKOUJCblFMTnRjNzBlM2tRWnlxTmNmMDQvVys5TDcwYWNVMXo3QkJlY3MzT1E1MWY3S2QyeFZrK2hQREltMW5HajBJdVhqK01QczdVNzk0eVZzTUJ6cDBkM1hSY3V4ZkJhbnptcFpkNE5MeEtidktQZmNSQU9jNjUwOVp2eUVNUDBZOTFRT3lQd1R1REhRbGFRTjNKWk5VbjJaZm81TjN2cWUyd1BUOVE2S2tlWjhwUmlmRkk5ZzJvMkpjbGdpaWZIZlFja1kzaUhlV3gzN3FUdlIvZCtjVmllb2Q0S1pXNTNLaTl5ZGpOb0ltN0c0aE9rd1YvZjNsanVtbWJnaHB5ZXd3ZWhSOGdsZFFvZ1d5TFlYRjlxSk4wRUtseE9oaWlEQkVDejlTa3dUTDJOTDBqcFhCaWRqZXV3b1RvMWRVUlM4alYwQUdkVEE2bW4zbGtycUZ1QkIyNDNWS090TmhnMDVFTzRpWnVWWHE5TzZ0NC8wQWZPL0wwMlEwRlNKTkZzcW90UjNrbi9rMmJ1RmRBRGRoZXdBTUY4OWJkbVU1N2IwUnNiWldkWmk1QTJQa1owdGJ5dVVaQTNXNkx2RGl6UDFIS1dHOTFqdHJjM0RBcGlvQlozazNoZ09wcG9yYzhZYU9CZEdINDY2RFAzbTRQT0pwOG15QitPb2psTHV3dFgxRk1nVUcrOEZuYTUvV3k1b2kzc2NzWjZzaHdPc2pqNStRa2VGL3E5MEFYQjhRa2xmaFJZZGpNKzhObEY1RmdjWkI2cldBcVpvcmltbDUydjBaeVhSd2dTaVFWTElxakRocmlWRnl6OUhLdFp0Mi95MWhuRjRGSmtyOXVWZXVyOHdHWmk1SWgxOXk4ZnovbzBTN0lEbS9zZmZDNzQ4WDlVQ3JUbC8yQTNmTGNGdlJWVy9kYkkzWUZ6LytNQjZPanZWYTFGWGhuZnRlYVN2c0JTMmxuYnVOazl0R0s2R3RackRxTHJKR05TaVZHcFdRUTZvc3RYRnJpM2g4UHViU3NMeWtORGRaUWlEekVUYWN4MjJVS0lhbVlnb0pvVlFteXVSbWVteVVPZ0ZBNkZBRHA2K2NEWmtYMjdSNDhlcm5PWEY4eVd3WjFsWlhEM2RHV2dIcUNqNDJqSDd4N1U4N2dEQmVqb2JiVHRkeGlGdGFBNXVuUjVBU3JzNnRDZHljK1pRVVNxdVliK3J6azNldEVERXFMSnh3TjBOQi9hdU5GOExYNTRjNDJDRHdpenVxYldCaU1tT3gwMnZRMHV5VzlPUWNOWFBMS09LaDFZODJ0cllVTjM2c2dWZDhHamJxTTI4VVJuMnFDYW1Obi9Fek5obC92T3EzM2wzNmNGZjBncjkzM2ZZMG0xTmNXV1AxcFdhVXV4eTJYc3RuQlRwbktWaVRTRlBkdFdlWHlPZWtROXl4K0lLTHNkdHBCSk5TczQrMzJhd05EaGthTzc5NTBaT1NDVHdRRTU3ckwwdXNBTXBhRzdyQXp1bkMzRDc1NTMycnFyS2lxbTFiYk80TTFzdGJ1ejlMcGNkWFlyNkJ2MVZDMnFiYTh0THAwZGF1NGFUK2x5dVBWNjJHT3dkODNvYzNPTEVvZFJ4RWVWR3FlR2hmNDFkTmNJeEhtNnZLcnEwb2cvdUNsdW9lQ2t1aURxb25uMTdCWUJrbDRGOFNyTmFmd1dRSXNLTFdpS0t3eWtSRm1LN1FqclZ3V04wV09sL2JrdUtCWGE1WEtwcDBTZ045Vm9IbGk0OVVZdVJIWDhTaVJyRWNyekczbHlVYlpTb3k2cWtZSDM4eCtnUFBSK0E3Qkd6KzVmMEg4Ky80U0JISEJBV20wMmp4SXdITThibWQrL0dMQlNSeXIrZG1YKzRhcElIZ0YvajQ4VWI1VnVqczNmbzdkSWk4ZEg4dlp6NHBnZzlVbkp3OExRUmZ3RmZDai9MZlcwSkhTVmNJVUFKcnEvMWxhZjhWM3dWYjg4RUF2SXpxM3FNK3ZRUDdPSGhFZU9vV0JnU3VWWDZzZDZ0b1U4OWVxS0VNOVFFYW9xbGovRHFMeE1ua1hBaWRpeTBoVEQyQXF2VFh1THYvMDRoYlZKekRFeDJDWXV6Uy8xdUhuZ1QweWdLSUJBOURtL2VCT21wYW4vcTJIYlNOOS8vWGN0MjJBS1NKNTk1SllwTlc1NmZKcWJGeHVkV1REUlluYWJlUCs2Y09MT1NWTXN4MUpxem9uQ213cjFDanZIUk9ZaTBvZzJsNUhIcEdWbi9CZ2ZjL0dPaE1NZklScUJHaVBNcGt1TVl5TnIvS1Arc2ptN1NRNkdVRitqMDdUbDJwVWQxU2EzaTIvbU1WR1pMQ0wwOFBrSWoyRVFFWmtnQmFQMHM5UldRcEZNQ2dSa2prbHByVWN5TE5uNEg3OFdpMThTUFVJaDBmdWkwTC82NllDT3Y1TDFacENBUWFwTnlnNTdycWF0UnFjWE91aUN3WjR5LzZoL3pjaVkxT2lnazEzRDFQS0gvM2NWd0dQTVZTcFp0ZEhBcWN2T3JtQ3JLVFVMdGpaTXJWVE03N2VFSnhUVVRWNGlSUXNwY3owZSttSmJUYVBTYUZmNnBKSThTK2JZcEI2T3NVRERLMU1KR1lpUmx2VHp2Snp5ZVNBZGt4VmtxaXo0UXFrVVY2eXcrVGdxdFpjcFF6SjkvTWt4MktxSk5oZUtRUCsrc09QZ1NWTmlJRDQ5UGlJamZpcVRCbjFQTWJLRW9QVkFyYWtPVnRIZ0J5emNFT2ZpcnNFNDhsMEczR0hxT0FEaXJqZk1jbG1teEtmTnpMOXFDVTZhT29udFkrcVZOaUl0cGY3UWtPeUdQN09DUTR0czk2WWZUVS9ldzVPOThjWERlQkhMM0dKdmFsYm5RU0tYUkNiSkRVSnlXUUNTb2dxcDBPbmpxTXlTTUU4NEpCU2Q0Zk9IUHo5MnF5NndFOWhIQTNMYnQ2a0ludTBwS2kxUkI3Qk9oVldsTXdYTDNnRGJZLzlqSVAwNnNWdWUvYW9EazdHVXF2RG42S2FCRFR2K1cxN1g5TmY5cHFPbnhoU25SZ09qWUQrR1AwMlg0OWNTWnFSRStrN1lwd2FCL1hHZ0o3SC9yNVh4T0Q1Q2djeWRMLzdpVzgxMGtjNmhvQlFxZWY0TVFZcnhLcE5PdzlvVmtRR1NUV3FSMEdVNG15S3k5K0FoeGJldkVEeG5Xc2ZBV1VCd0c5NEFNc1lTaG5VZDJkbmE5cHl6V2hzTWFFZVIxV2cwWnd2TlBJWmJvUXdsTXlRVVdjQ2hTZ1dTSVlGdGZOUy9adnNZejBFU21zdFQyaDB1VGZ2SGlvTGIxVjIySXNFWTcrVzY4UVdCMG9uanM1eEVqckVRRWJRN2NtVnRoVm9OMTBsdUhQeXViRldzOEJISnJWQVMzWStFWW91UTVwRks2QjZ6RUJ3ZUwrdGVCemtvQmg5cGR6bVU3ZDh4aU5CQjRvMXRYK01mL1R2QkpQSGkveVdkNzIrVXdWWWFOWDJvaU9NOGhZblArRE93UlpmRHVnc2VZQ1Fvb1M5Nkd5TmJKQk5PbytKSkhaaFA1djE2a2FZcnpYYXBpZ1diOHlRd2tjVXk0Rk5uL0puK3o4dXl5VndCMytKamdNMFlzWmY2OFRXRXVJR1RUeE54eWRqZlhtemU5dC9mR2V3N0Q4VlB2MDlONDdjUUpmOHdIa0dKNC9uamd1U2cxRnJCeWRXVlVPU3dnUDdyUThsZlA2V25mdisvUTZ2Lzl6V2I5U01EVGdJUE1iU2wveGErREFoak9jUFVxSk12VGN5YWw4ZE5BaE40akpHN3VHeWZYdVhIaWpOZ0lvT3prSUFhWHZzZiswT3AxaUkxK1BQMm81SVZQU3Q3aW04OUFvZFhQU3FzQ25lRm5WME4xUTJGcXgvbFR1K2UzZzF3Ujk4ZWZWWGZlNmIvVE8yeFY4ZmUxdmVlNno4SHBvK1YvSFh4R3c0UFNkeHB3TkFxZXlRQzgyeFkzc2RSV3NDM1JYS3pXaXpQRWF1YkpzVk5rWi9tTVA0WDBYRExTT0VoRG9meGEzNjAwQVFMS0lZNHZqcTJnWDBZajkwQ3BzNlE1QWdoVkNTR2NsMUNzVGhIWUlEWUYzVUtTQXpLZmhwOVA0V1JieUk2YmFNWVpHS3kzRnlwQTFzY1ZTMFNSbFpoaXlSMmxKdWx5bVZMcmZqQzZCcXBMTXI0Nm05Y3E0dXQ4TWkwdHN4WkxnOTJ0czRtNXhZUmNtS3FWSXFZU3FJekRHaVNqKytZWnhEdmsrV0JVU0N5UXNWSUtlb3VFRmZKTlVZSExIeEF6STczVGhFVGdtcVRuNmswbE1oa3BiQ0tYV2N2S2ZHRkhNMGwwMUNRaEhHMktIU1ZKdDlrVTFGT2pzUkdhbVF6bm9VZDBWeUV0UC8rQVFybCtVeW0zb0pNOWs3T1V1WlhpbUZkc1VEdVVSQ0prL1pPKzI3RzZCRFRvQzlybG9QaTNUbUk5NHZjYTYxbzYrNkM3NXBpYWdaQktrWlhLelVWN2ZmRzFTdzMwU0NKUlVCM1FseXEyY1FXODJ5c2RkNDB1TDRWOVZ3VnhYWTJCV2tRVXF0WGh3d1NXcjdSWE1BRTlTUEg4TVBOcEV4anZVNWJCeVBHVUZpTG1KcTF4cENKbWdKSDM4bWZwT0ZhV1Z3TG44ZXhVSWNnSW1ER1RXMWhnWHJmb3FiVDZDdWpZeHBJeCtpYkJlWmlpMTVmc3M3THQ0czFHazhKSkZNVjh4VytMREhQVXJtdTF2VVc3MWV0U2FCSElTdnhJSjg3MjBvV0NLemtBUzcvbkkwSVpjdE1HcEVVMWlzcElVQ1RJbHB3L0JoK3VGUTR0MGlUMW9RMDJmVUlGWTBoUmtHV1YrSnp6TURxcEFyWFdLUW0vWTkvdkpnVUZRM0hqb3FjeHlLWmZ1Q3JiQllOaDVhdE0rWXFCLy8vRndYNHVmb0svMmFDUEFKUklOVmo4LzJETjZwQlh4cEttQ3UwSkJ0U0NacnQ0SFNpMmVmUWJtZG91TkJiS2djbVNJUVpHei9Pd0plVGFJR1kxWEtuS1V0cDA0bXBvYUd1MERSQ2x0Y0dqcXdhMGEwYUFTdnVvbmU3R0FpRFF1RnRCdXE3SEFZcXQ4RjhPNGMybTQxdjBNVjl6U0xDbjBBcUs2eGhNeHkvTytTeXJTOGhNUDRueDBRSWNhNUNoM21jTXh4cTIwd3NoZmpaN0F6YXQyVDYzWWxYRk5rNkdYVUptWkpPZmNOYys5RVNBcXZiaEFmV3p1cE9rRDVVekN2dDR3RkxSVmQxVjFYRkZZL1pVb0xMNDVML1BmbUEvNW9LT2hNNjh6dm5ad2ZJdXgzNUpMQlQ3KzNXVzYrblByd0ZmN3lwWnMrditieGxLVWx1VlJwTWRyUGVDV0JGUWJsQXJ5bGh5bEU5dEdUYStUbUxTVkwvelc2UFM2RS9jUW01bDFGWlVDWXdFR2ZoTGFaaDZ1Mys1aXlkRzZ5YlIzaytSeHE1VUJheGNNNzkyVS81ZHJ6TDdSMmdsM2RudW00QmRXOFBQTUM5Yk9aZUcrWmNJMnVHYmlGOWI3OXVPZThPc2g3dkp1NGRkZXd3WmU4dzRIeVY1aHN3cFZVTmdQdGZHY1ZyQXF4NHd6c0RTR2RER0x5NEtZM0dkVWF3ZlB3V0ZDWk1qNXVwOUdKM3l0YlV1ODZwMW1PM3VsVHhNOGpUaGVIN0lIYzg5NzBnYkpEVlZhNGFPYVZ6cnVuU05SM2RxK3lpUHJyanRnV0gzc2lWSnQwSDdCL2JLWHJxdGo4eVAraVZScmxPU2FXTlVEN3dTWTh3RHhONGdESkNveW9CL0tiK0JRRXY0U0htRVluL1FkZkpSOWRKL3lIemoyTkorc1RqZjJBLzZKUW1vSDd6ODFYMW5OQWNOYmo1NXNGVnZnckVRd1c0eW40YytISlRMellySDV2VWoxVVhZTUYzbXdzeUsvb3k3eWZrek13RTFFMjFrSW1aOWE5ci9yNzA5OFdpdWRWemEzNHJySEQyVlBmVWdMTkZRSlZjOU1wTnZsU2s5dERLZ1dRVHpvNHJpaUlXTEJEOHhTZzljMFErR29DM2Y3OGc1b0NlZHFQMnV5ZkVlTEtPbTlVRDkxd0tOWmFEVXcyNWk1VzExVm1MM0Y3VjB0cmF4U3EzWjdHcXBscTVDTlVTQ3Y2UzBMUE9Za2tSMWp5SldPb1JDWU5aR21HZVJ5UVZaNHY0Q3lOUTQxdmFGaUtMYW9YTmdsYWZyNTF2TnJVTC9INWhoeFVSdFFaOGJRSmpNRmR3WTJNMU51c2xWZmdEay9XamtFcUJmMlF5ZmtSQmNpUmN4Vks1bEh5NithU2RLeDIwQ05ZenlGdUYvTFVRdGl6NjVXY3FxMk1UUXl5eStWZ1NkNEhicEZLNzg3VVB1bTM4NzlraXUxTFh2T1RqaklIc3FNU3VzaTByM0YrbUt4cE5iR0VaaUY1K1VGM0ROK1RwOUlaZ0RWOHRrVFJKeEJLQXUybW9WK0R0dkJEQzRsQTR2eERvbjFsSUxyeUZkSkJtRkhFSWxpVk5nNmxaU25jeHBEVFZLYVBzUEt1Unl5ZXJQeVhTUGpNVFhUd0wrU0RWS0dUanJSdDc1cWVwbE41aXlLNGQ1cko2cmJRNzZTczZpWjlkVHlKdS9HTDZ3elB2d2FiSmpsNUZlYm1pMStGUTlKU1g5eW9jamg0VDlvQmVaTzRhV3krY3ArTlhhN09nMmlCczBoZnJaeG96dnpuTWhwWmpIUndPMWpZQWNZWjN2bFVYd3ZxZ3NWWGs5NHZhWUtPb05TTVlScmlONVZhaUNnRVpCbEJkc0hVYXpSMU9aMFNjWnJOMUVJTFh5dEpXS05VVkJsZ1E4bHB0cFlSZ0E4Sk5rMmluNUVrZU1zbk1iNTE5a0hVMmR3N1lBdUhvV0N3ZEI0RTdPMWd3a3dteldKS0RHU3cyTWRqTVVFYXdOajJqSnBDUlhsT0RYeGhyYTBINWYrL0I5MEM1WXl1ODFXQWJnb2RBaExGTjI2WXBDV3ZEMkZjSmVQK3Vha0srR0orYmFxVXkwNjFGWTAvUFg4eWxXZEsrUC9ka2ZIYWFuVVpOczgwZCsvMno3eTFwZEtZbDQ5dkZpUUlIaitmazhYbU83RGVGTCtGc2dlRGhsQXYrczdoVjJ6cnBLcWRGMjVKeTlRRDRVSlhrT2crbUV6Tm8wNnJ0Z2RveGdscFVYQ2pYWjRmUUpMTXg0N0pkeW1jZHc3SHhZd3MrdDEvdW9oQ1lHM2FsOUw5YllnZFBtZzZaRCtVZHNpeSszbGgycXVCMFFkblZ4Z1dXL1huN3pmdWJ3R3Z1WjU4aHUyWitYUTNtc0tVYk5neHRsRVo5U0RZak02eDA0d1lBZjRzY1JpSSs2YTd1cnNweTQrVWVMYklNR2ZpY3h3QnFiWmRPWVMrZHREOGJkNEFJenJPTTR6ZlpmbzVlL0U2QjE4djJmbWYrYnJkNWQ3b0w5bWF1TXo4emcrWmh5dnJqbGFmVHNGYzRack1wb0tLZXZscTFQZ1VielVjY1NCRllIM2R6Rm5JaENoQit1dlJydzNwVEZlNDltYm5uSkREdUhmVFRXY1ZKa0xBeUxhaDg0SC9zZCtXN0lBbjVoNUd2UWVlbEVYMWdoVEdRbWMyeEM0VnNXK1loeU1KbDgzbHN1eG5haDl1L25FRGNOTEd3KzRaSnBNTWp5bHpJY3FYVkpoQnhBbHpPem9laUVPNCs3TVpsZUZJSmk5MjdpWHpWTVFKRTFNSDFHMmQxdXdZYnJyVXRzT1l2cUl1Z3J2SGEvR1pieHVKcFgrM1ZXek1mVlF3a3A4a0Z6Nldmc1RLaVY4NktUeFNJRTZYRDRMNmxvN3FERUNrUTBZWUZ4NkcrZ2NLNkFTQ0N3Z05GaXdmNms3ZHRDS3g4ZHo2NGlSLzhHUEVGc0Q4RURLWVRmajZNd3g5NmlNZi9mSDc1a3I3dzA0WDBEK2taVHpJeW5xYW5md0NrSU5wV0xFcEs3cVpKZEZJVEg4ZmVzaUVwY1FaZHBwT1lnU2hIR2k4Rm9rT2g2aEJZUHA3QWZIcm04cys0aEpRdmsrTmhka2VTUGlEL05yQ0t4ajREUGhwbkZMSUpoenV5VEJQdU1tTWt5U2xWaVFsdTB2b0FIWWltcUlscUlBNDVvWkFUaUo3TWs3ZTY4MUZUZEhkd0daSDVCbkxSM1BIYS9JVlcyOEk2eE54d3JRM04rUzBXenc4d3NERUQzemM3UGluRjhOenlNME02bTNSd25iOE4vc2tBOVd3NFBua2FYYUtSd3Z5ME95R1ZPejV4RmtPbWxTQUtodmluZytnOEVDblpnTnU1Z044TC8zRStqYUxTSTJseTE3SHR2bHpsbmFnVm9vaWlnbkNBWDlVRDBOc0l3TTBIdk5OcW5MNXhQOEhSczB6d09tRjlFUFZkeUt6clJ2NWpvdGpQbERRVWswa0Mvd3RPUTl0OWp2ZnRXcXp5ektkbmhtZGxJZmRrNXB6RHo3Z0tXUm1heFQzMWxmQy9rckdBa3VXdy9qbnFuYTZhOFU3WHNVOXdmUFlOMTNlNTlnOTN1eHBWUURTN3c1RFNkeFFQVUQvdkQ3eEpLRzJpc3FMUXNFbVVPWVU5K0IyeVE2WmFRK01RTWRkUU9kZW9vMGh5QmxnRFYyTjhnTFREZjBKZnhGWnc4SW5Ia3BYSDBxOUdySVBuUEphVzhsZ3FVR09TOVFmNmNDY1dxNFFTTkpVblBYd0s4QWtPWjVJeDBEbStUdGV3Z2U2SmRUNnVhSC95VXFyOVpaVktuMFVualhTVlNBazB2VnovR1ljR3VuUjF1dE9IdjZLUURHLzZ3NE1HUGlqcU9QZS9ZMmYxbEZRaHNmam5ORnNySTd1N2poWU8vT0Y1eUljQVFHRmNNSWVOLzZMMjYya25sU0hLM0FOZE5zemFSTVB0bkpXQmpodG1MUVhqM1hNeC9qMjQ5UFJQS1FEOXBQY3JiRFBLdGY5VXFQVWw2S2l4WGh0RGJtZEtCanBvck5kaVlIZW5xdEtMRStrMUZkdWREOVBHaVQ5dkFkaHpvWjk5M1pKcnUvSy9wRDI4dXpTK2wyZXhmUmNvQjhkbi9CU0pZUWYvMTdzL2M5NW9XYXluL2NtVnZmb0RhRU93YmJId2FDK2dDNVEzOHFLRjhuZ3lUNy96QWtSdW4wTnNCZ3Y0ZWEwY2kxR1pGbWlyVEhQemwvYkpuSHJFcDg0a1N2T0ZLNlRYT1BJcUlBS1daS0xLZk5vcTloRklNbWpKaTI2MHBTbHBPcCt3T0tGZTdKbDBORWU5eUdUODdkaE1Sbkx1N2w0QTFRN29CaVFzeDQ5NmtjbjQyOUZCODVNaEJHaEtUbEFnK080Ulc4UmRPbTdRVERtNGxUL0RzZXQrL0JwL1l2R05QeVc5bVJoL2FSK3NiZC8xbHdGMmJjUW5EMERPOVJraHgyanovbHRDeXNsb2J4N1pOR0FiMGlkMlUrdU9OODl1SkRERFJzUnRFWlBuRWdEeVJWTDNoS0NJR2VuWFRjYmZydGVFWHJ4VmVLUXBxekw1ek4rS3ZYSmtydDdWbTVueGdUb3k3TFR5MlhONmpoeCtNSkFQbUhjZi9UZ0JVL3hQeEtBZlVaY1FPWlI0cktXTUF3RVFCT2k5UlFFQXZSOEFlUEVWSUVTRUlVYktWbVdSY2djME9PK2VwOTc0Z0srRUlYd2lqbEp1MDVyVDRwYTFwblZGY0VGc2l1cW9qL054S3g3R0I3S29rRXJJb1loSzZtbGhNc2R6RW1mU3lxMDh6T3ZzVnFnVVFqUk5HVm9rczFZclgzWnRVNVZPNllydXFFMGY5RFVIcFNhUi9Dbkg1K1NjblF2eVdMNnhCOXZiWnE5MnRldmQ0SE8rNnJ0KzR0ZkY1OHlzVlpWWDlpcXRzdHBiVlhXNFR0VHB1bFF2NjMzRHphZEo3ZTNGdmF6WGRGbnY3YXF1N2VQZDBoZjdWai9xbDlON1RHTWMrNXlhczl0N0pldlppVHR6NSsyUy9mdXUzWC9zdi9hL2UyeWI5OEsyYmZ1Um5xelRlRmFlM2VmQjZmb0NQdWMzOFN2NmpuMVB2aytYSjR5K2htdS9mNzBUNy94cnY0MDczNjMxM3JvUDhiR2ptRndhZE5GU3N0SjdPcWNIWWtrTi85RUJGVFF3OHNZL3IrTzMvSnNCbnpQTk9zZE1yTFNGbmUxdGQ5dkl0bElWVTZwekd4aTFTMzN2bXRhVXJkTU9oaWhZT2ZpWXpTOFV3K0RTdWRqSnhkM1R2NWl1VWJ2di9lRzVocUcxODBZem5iT3VwUStVMFJoZHpOM0szYzg5eWIzS3Zma0RFdzZVUWdMeDBwOVBvbmpGZXQ1QmFYZ3puMkJjOWVFdXdqNUI1RjNRMzNtaDNJWE1oVWcxbjFsL01VY2tETmRvZ1doV2NTRkVvTnNNZnhoUlhENWVscGN1T1hwMWthZmdCNHZYcjJFUXh1MERiTEMyeCtaTWhFd0lpK2ttek1kaFY3WE95UEJqWSt6WWkrMk82ODcyR25zQ2FxUzNaZVd6UDhYbG4wNGFxNTVJbEdEc1lSUWsrdkRQM0dKWklEeHRHOUl3T1VpWmxHaFovNlZPdnBmbU9FWVpNTlljUVg1QUJhL1JpZms4aFhjUWhpbnRERm4zRmNxQ0lOL2lOdit6N1FiTm5HWVhrMEZPMFNnU2ZsQ2Q1THpxcHZKSkRGYnZYNGZaWXdTc2tobEx4NXFPRlFiSG9UblFpeFNjQWVtc05wVnpXZzR6dFhQVW5TQWY3UURtTHF5VVFHanpVa2dSMmc1RW44eHRJMDNBc1BJYnhEZzh2SzYxKzJUZTFHK3ZMNHdxNUdrUFUyTnE0dGp0dVgvdHoveUdxc2Y3RlhRL3RacndUSkRxUDhsWFpwQWF5R1hHZ2xnMFZqYVlncDJzWEp5a2ZIU01sa201aGdQYk10QStobVkxMUpjUWxhWi94VXFvdHFJbGpVY2dXR3FIdW43N1pnMUhIT3lsaElMQXhMY1BiTEw3aUNWMlNONkpxRGs0MHh1dUFkcHErZ0xXZWRNRC9wendkeDNsWW5rYm5tVlMvd1dyMjA1OS8xK1AvdmYvYlJkWUJrTFYyeHpqUzk2ZjJ0QWR2T21xWTUvL3ZaMXIyQUJYWWo2UlBGQjhKM2hQU0lhRkRiSmZpVFoyR1VjTkFUaE44OWN3K0RBR3JRVHBJdEhiUy91cC9kNytyYjIySDVvWTFNOU5hMkJFaFpId1JBbTVtVWplKzYvZHQzbHczOVFkNmEvcjRFUTVLUHVJV1N6YmcrV24yaDAydHdzRnVXQTdicjNjOVZjUHA5bS9WWm9SSVRqdzZ5MzhtOUFxN1BVVS80VlRWQ1BnS0orNEhOOG56Um9oZEM4dDVRQktDRnArbS9HVzRBQnFoMHhXUU1neUl5S0p0RnR1QWVkaVRwdGFxalNwckdOdVp0TXkyU2JtQzVjRm1rcWNTd0p4cHNYN0s3emt0Tjc4WFkwb3ZXYXJYejJJcEJBVEJDNklBcFh0UU9WcEVZU0FKN3FYNjh5UFdGeHl0c3FTd3NxaXpHYkZGbkhBMW9VanlqeG1WYVBGRlMwNC9YeVg1OHFEaytvOG9TMnVhOENycWxtdnFlNUc4VnZqcWxnWHZGTVJBdk1mYjRNRGtwcnlGUHNrZWE2bVRQWXJHT3lkeTh4SEd3bzRDNlRCM2QvQVZLQkFlZzZDejlid2JiR0xtTkFIcGtFREpwbXhXQ3daUzhjS2dqYk04M01iZjhOaDZsbUNoMEw5K1FNTHJMcHh5WjAvaXVXOG1qN2dzQWxueU9sZnVITnV2M1RzMi8rMjdNeXdKdjZPejkvdS9lTWdmUXNDUVhJNGhOdlV0eENXNkg3UnFtK1Q5N056a1BNSkNQeDRQYkxRYzF1UUU3QmhMWTFsN2pWeTVGK3g4VHJrd3VDaTM3N29Vc090OTd6R3B5QVhuc25KMTBWWnlVMGtFeEJyRWZpOUNjdVNHSlRYdFdoUnR3UXo1WlI4OW54VkVhU25QMC9hZVVTRThtRFJGeWlnQW9sWXB3Rzh1Z0l5U0tITVhlTHRQNVZWWmJFa0Ztc3ZBd1hNQm51TitRWWVwSDYwTEU1VHZjb3JXMWZFdVZnRFduSExpZXFYc1JQc3pwcGhMOFdYWVNwRDZuTmFCdnJ1ck1jcjNCZWYzNEJhN1QxazNSTXFpYWlhd05Gd2pWQXdRRnJMaTZUb1RDRmlqT1lvUURWTFU5YnJQeGowWkdYMmEyQlJGK0tKK1lLR01hU2laaUQzR1NYMUVkR1lrVzRveTNYbUZCY0gyVFcrMzBTZ2N6R2hPUW1PSUp4Q1hjcDJ1TlRjdFpNNHF3TWk2bExvTFdUbi94WnhUOUNta0R0b3pXWXh2WmlLVEppbWlnaWxqUmFTbnh6dS9ZdHNPNlhiZXVCMkFhS3NnSnUvcXVlemM0TEJpYUVoVGQzOHRVUWlLNjN6dXdDNDNYNFlVWGJjNVNmZmtBSmJhMWNlMjJZTXdnWFVJQ3ZZZzlCeXVPZkM3Y3BUaC9kMkRDNDRzRDFpQ2p5UkdNTTZ3bDBvTk84aFdzeXQ3VkM5MGxFUmM4bGwzcFF5UktDdnY0Z1IzdDE2RFNVRXFJS3JZdU81Mm80aGJvV1FPSldxSjB1YTZUSkIySU91VmhzNzJEMk1EWStVejZPZGtDaTZxa0ZXQ3oyZFZVS3E3bzNTQTZqUG5vMnBqcVlIN0tjcjZ3Rm9nSWdHbFVPTzBYWnRVYzFjbFhnUTgvaVhFTlM1WUNVeWc2QTFSa2FpQUpYTEdBSzZTZ05NaU5KYkIyWm9NVzNaVFkyQ3FBWjdNNnF6UE1KMzcrRkw2MmtSQm1NMldsREt1Q2NYV1JIYVMyc3pFZ3h2amZ0SGlCalFsQVhjRkkyekxZTjh3a2tVYkNTOGh1NnRITURxQlNwazkwUnlrdHJhcml4TGoxc0tUbUtHUkEwdUZFVlJUZWhxTURmR3pFWGFUTkJNS1I0OEx2NnFTNDdmMlBpcHM2T1lZWTlhZkpSazJreFVCeFF3OEdyQ0VXZEVaVTZwQ01MU1hpcysyL0dNZldCYXdwVXRNOFZLdDA4UDVERmpZZEFJT0pRTnRQVUhzRGJHRW95VkNsTFl6T0pPc1kraDFrSUt6cmhiT1VQdGRiSEhaNDZxNXpibkM2WXVaWDk5eHUzUmpOK1dUbFk1eUErc0hKdStEa2ovaDZDVVJpRkFxRndxSWQrY2FMT3pNamluTHVRdHBDNTZLUWNJNDR5dmdnQWVVaGY4ajBIRXFzRmNWRWRhY1ZHSFdCOEkrbmxZZTF1cHhtcGJYeVBndFRuaVFrQVZJdW4rdHVNNzdBY1RMMWZwYlVOeUJnSXRnWXRCSDBWSjJDVU1rbEYxbDYvUjQxdlhZTGExQ1ExRXN2cWdvelpZREE2UWlubkg5K1RWVldxZXFMU2VBZWNycTNSU2RwY2dDS2hudGZ5NGxIbytuY1VTVnJCTHpKZEhORllVSzQ0MUUyVEowK0dwc2h0WnRhQVB3Ny9EaTZjbVlhVU5vbktXTEZSWC9wYVNEWm5FWXI5WWJ6Q1FZbjhpR3l6bjNmZ1JJT1RtQTloK1ZlQ0c5S3pUNEEyUWV3VWFpQ3RpbzBkL3ZhdEFKYXE3eXJJN0RBSmVzY21VVzhQZGRYYktnTnB1REI3Zk9MaFRIY1VUaDlDOEp0SjVjWm4vdTBlWlZTV1hNbkxSQWZmWDF0U2NjYUxnTUh4SXZzSDhwV1lDNFlCYWRwN2hyWkV4bHZWaG84SWFXeks3Q0tTZmhHajZaQ25YdndDVms1UVNrUm9zbmRYWUF3RWtuaXF5SkEwR0Z4cit6SDgwRjJJYUFxV0pRcXRvN0lUVkhESm5qRG9nUDFvVUVnOEhSTUdERDgzd3NNeHoyb2NRdkdUSThwb0l2SzJXVTJxUCtkUnI1aUJVQVJZVjlmN1dNSDRZVXhlcmc2RUFSbUZSRGZXNWl0VDdrN01Md1dsYld0UTBDL3BlM1VkRjVuZ2dWQWpKbEZQQzh5S0xVUEtqd082VVplOWRiU2FKSnJXUnBIVXlKcEFhNTUycUZVQVZLZXd0cFJKTlNQREt5TFZXVlZVV3ZVZ1VNZ20vRWpXKzJSUEJSUVBEc2NkM1dvYit6UEpNR01RYzBscVBFMzhYZlRNRHBrQVFlNGxLd3IwMXlwTnpycms0NndSWlNPODQyVGQ0TDNHWTA4Y3U1ZXZONjFOOVBNN0NMeko5V0JGS0pKMVBpMmVhNlpQdGdLMkx3ZThEZnQvaG4wUkR5WWhpK1hvM3ZKV20zMTBoMDc5Q2M4QnpPMWd3dzczbVlSU0srT05xSHJ3YnRJVHhENURhWC9JdEJuOVl4QVFZK0p5WC8rUWJUVDVjaXZFR0lGaTRrMW9OaE9tWldCSVAzSndvU0Qvb1V3aVROZG9qU2ZOWUptSytHa3U1MisvTENNVlkxVDNvUVhNejJRNm1Tc0tJK3dyRzBWb3daZ3N4R244aUR6eEliUjk4UUpZb1RKTGdibDNDY1pCTmkvSEJwOEtXdkU4OVJGNWdud2ZqaFZNTVNSa3hKZ0dOWlF3aEtzYkNaQWwzWWE0Z29XcHM2ZmsrMXVlckk0eEpxaUppS2l6R3FLSDh0VGNNeEcxZXdvUUNwdXE4NmNBeWIvVHFPY2FSdlVRL2xIZXk4bVo3V1hGcWdHczk3V09oTU44TXJBWlNSaGNubFFZb2loTUlEWkV1dG5xblEyN21EVzFVdEx1Q2dnb2h0ODhlaFFWWWZYSDFCL0F0ZHM2QVlXK3NBVWdaNXFTWUtGRW5TN2VXZURNUXIyTmdReUNYc1pPUGd4MzY2aFpWYVlTMStyTmw2eHJ2elhhTzRlQ2RlZnMzSUpzMFdjSUVlL0lhek0wb09JdWpucVQvZHAwM1ltTDk3ZU0wdjBMSkF0WGxCMEs0cTk1d0VVejRxaHptWkh0Y1ROTDI1VWc3eXdmaVFZRWExYUxnUFgva29hNTV5ckFONTgxallSOFVseHo4S2h5cjh2STVERE1UT0Nub20xYjJjUGJYUWJJUjhTMkI3bnozNC9PMkZrMmU4NDgrZmFvcWw4aWFVdmxVekJ5bGM0YXlOZXBnS205ODZ6MnVJWEllUC83Mkx6dE9xZTNvVEJZWS9mZ1JyTTYyVDQxNk11VWNrN2xmeXZJUWY3NGxmenFGOEE0NnJMRUErZkpVV1JGbFh4YW9hMXE4QjRvL1hYcFFRQk9iVmg2a0pWUHkxNEtHWGJ6dTBvS1VYMmVqandXZlNpaEUzcW9NL2E1ZlFMMlpFSzFYcHZPcm55aHVxaGF6cjl6MHJXRWtwWmxVQ2lIVWZzMlRvRGQ0L21DNUI4MjVDYVVJV1Q2RVBzWk5Lc2dHdjcxZExJdG1ZNEQyVkh0T0tFbWE1M21KWExoK3RpQU55TmhHSDZBVGpMSEZuZ1ZCVU9BZXdUazF1SmxCWHNGYWNOeEhnZGd1M0VyaWdXNVNCWU9tcUV0WWx4TzFKaHRBS01FbnM1endMUUlJMHQ5WjViaGFrZGlvWU15dHhFenRaS09ORVlqelVnU1NJUVFBeHRyUFRKTDVLVUt0aEpYUG9EK0hScWtHMWt2djg4OVVPMno0Z0dXZStDM2tsSmFnMUNBMnNGVGxQRnVSRlM0dHk0NlUvQ3JYQ0d1enhreElVdXRuUzAwb1hWYVlIZFdPT2xXR0kwSlo5dFF1Qm9CRWZZenlCY2NNTENjdmFHME1xSUpaSmhWZlJlNjY2RVJucXF6U25ObFpKN2x5RnhoZERjT3ZiZ3NWS3VNdTB2RVFjM2dza1ZTOXg5aXNFQUkwQzZnWEFhZTlIekdBMUI0aDhPbngwQW1tS3UzUDlvckQ2QU10MDI0OElHR2gxK1FwTnYvQ3NjQm5KejFqN3c3dmwySzZELzdnLy9QeGcxNEgyR3I2SW44ckVPVHFKYitNVHc3cy90TEFRSkhxOFBnMEE5azBnTDZwcFFLc1h1R1lNRVZNTjRrdS8vV085TXQ4NzlsbUxKWlYxZmtRM28vNXcyNlJUbmdmVFVqTkVLakNqQ2dZYk1tam40QVBSU3h6c2lhL3FzKzBjNkdFY0F3cmFxRllILzRlT25Jcm9LVUM1NTg2UWtoL1BRbEVqS3JUQlRNTTZZdU9pYzlFZXI5MkQyUldHQk0yM2dGQkp4YlljQzlncWxzZHNGZVIyZEtXZTIzb0lHWThjWkxvZ1VxWlZRN0xQWWIwV0w2RnZXV1d3S3o2c2c1RlBjeDcwSTZza3NmcWFlNjRaNVI2UStscGZxdzJjVm9KTk5ucWdwTm5tM2M4T3FCU3pia3ZhL3BtNDlQaWs2ZDZlYjZzcCsyTmVZSGtlYlhaMjlMMS9QMDlHNVdLcllYRUtXVmI5NU8yd1pBL3dxWTlnYWJ3ckNBVmlMQTNoQm1nS243c0xqZWphQitLb3ZCV2Y0Ukx0TjFEanlXNU5tQ2VzYUhOQWkwTlFtNE1tZGVtUzhnWUVocXlQU2RyaWxhdHVxcnFlNzB3aDJPRHFsQkJGVHV5TU8xVTFNL0ZFRHhuVnJ6RjAxdVF2SzlxSkowR2JEMU95QzV4UWUrQ010TzlZQVhuT25Kd2xiWDNkVWtySjZnS0RuWE1ydHdvelpXcHVHbGRDTXdSVmpxb3FKMVpPTytFZjAwcVYvMnQxcTZtWm8xUHp3dTA0UjI2OCtuNStaY0JHVCtvOVRxSkFBNnlKeUFzWmprcjNmVVI5NTlDSGpVeWkyMUE3ZDRuUDM2c250OW5wY2hmeVU5QXRySkcwbk45RThEcWtZYmZGcmUzcjIvMThxeGJEYjBoQ3FCNGhOemJSUHRBVmU2enovNTMvcWJVdnQ0YlZ1ZURaNWdvQUE3NGNlbmZrdlVsdnBwN29XRUhNRE51ZlJGTkdxNmMxMWgwcHhRUENZdXJOVHBSQXhPVkk0cjdsYnRoVisrSXZ0dFZRT0FRQVpqSW1xVTZpU2x6TGtOd3BYQjRCZEYzSENNdFZ5S05wSTEwNFpobWxoN2wyMDRxejlaWVZZNmdDSzZDakRtVDEzcGVSKzVsampFckdoODlFSEF0cDdGL2VQV3NpTzVDaUtyczVmTEJwcXlaSXRLMXNLSEVzL1BTZzBDdU5qUTZCNnpmc08vNUd0NjByaEdvOGVQSzRUcnhwVzBib1NyRGU4NEpGNGMxQlp5cnU0TnpYSHgrakVyWlhoQzgvcHczcFN5Q1M1d29qUFN2RmNSWG5LVld3TURNUkRsNG4ycFhuTUkrbERlWU5VVmI2VEZDK050bWV2MndnY3J3Vnd0ZjFFczRSM2dsNVhuTnoyUi91NzBvWjVzUXk5Wk1yUythc2hXK3NvU0FSbUhPeTVBd3VoaTE5ZG41NXFDbDFkTHMwSVZkRUpIMzhaTEp5S1o1Ry8ySUZ4OVRKbTZHa1NTVGxtNnFZcXozT2NQNnl0aVh0V0NLTDRLL0RmNEJKM0VYTG1JekxEYmV2MUhXQ3JkVHhIcUVpbWVQVVdMenlVQWJUcXR1MC93N0JHZzBUUDlaTTk2ZVZwNC9sYnpnRElTWTUvK3UxN2IvMFY0bm9ZQlp0dUtBTjZ6VHNUQUZTa0RRTC9LMXRDTmdxVllvcEIyeGFoSlkyZFppdVExRFZSWUxvV3ZpaFRUOEtHRW9nS1loS0FLeW9WY3JvSWE3eE9ZNlhLUUVqTTdCSkRsNmdJSWZyWE5nc1JVVU5nNkI0c3U2T2NTYURUYWc1a3Z0NTFqTFl3VXVUS3V1SmxGYjg0dnJyVC9yVnNzV0tFSUtzUSt3dW1kZklBTWRFVW9Ec1YvMnluZmlVZy8vK3RhLzR2VW8xRGxaL1AwODVoek81WUt4QkM3WjJPM21kREVZVDh5ZFNHN01lZU1NYXh4MDVQUGV0RmlYSTdKeXFLVzhFQUMza1QwRHNLSnVTMFFJVEFCS2RrNGtRakY5b0prSDRCTTNteEFPTm5iMkx0SUlpRm1EMURoaVRJdmQzNDYvNkkvRGNVM3hXVzloL0sxSVRvamNXZmNTV0xXVFBzWVEzQy9jREYrOXVFeSt0SnhzWHNWWFRJampnK00yRnBOZ0p0aFp3VGlHbGdwaTVTa1VNR1ZMUmRMaWhEelhrTEg0YURqVUgvTk5MaU9QZHplQUhMTkVDT2N3ZGFmYXlUbHFtTFdMOVIwN2FPM2M0UUo0SlQrU01LbDZyZHVrLy95cTRBOTl1cTRPczczR2x5TGdoMEdXeE8wRWF6TS93dGozVU5NZ3dRd0RoMEh5RlQvSjNvNXozb0VjR2o1L2lhSXR5RVBEWnRCeHZuQXlsKzN6MDdackpnejZlc0xNRWptSU8vQmg2aDZodWJDbDZGdnJ4VXp0WmNQSDR3OUliSk1vczJwcTIrZWNGbktTM29IOG1kWWlVWStBSGN3dzVBSHpMcjN5ZHQ2RzkxL2NpS2MzMGF2L3hCQ1ZTUVNLSVhYR0VJUkR1V0NPS0VhdGo5Rko4bm4yRjdVMERBS0xIeDF5enUvdm5OMDMwQjh3T2hubEVISXVpdVNobnE2Y21sU2t1bTEvT0tIRElHeVgzWjU5M1hSbUZqWG45M0ZZQXB1bURhNGcvSVNZNDRyZlo5RWdYSnVpUExMMXEvK3ozWUFUUUVERmJhS09WUjNOeUV5b3N3ZnhmK3QyTERUaHBRME5tdmRyMXRzOFIyQTNRNm8rQlFSemhhS0JYMms5NXQwczhOMTJtdnhlNzFyQkp1OXYwd1B2ckcveVpkbWlkQ2tJU0VMc0FFa3hNOVYySDJhdktqcmxBcHMzMUhLaFhtWnRFYmJPL3c2MG4wQWlOMTQ4UHA1YndIU0NpVmRiWVFJK05IK3dIYkpERHRMN041NzVxeFRtcHRSOGxyZ3IxVzl5ZjdQQWRIMjUwV203YmJFNGhIOUFVRjRaRjJBb3FlNWNLOFNDNWo2QXJvWlZ1VmlnTUZZd3RVN3NOYWlmbGxKd2NrL3o4ZllucjE0S2M3RjJoZ1JwTlppZUprenJQSWVrMlRpR2VJbVhKV2EvcjNrck5EcG1sWVpTNHIrUmt6K3NlM3lNQVp2WnRZOWNuazlRZUZQMHRaMFJKakRmS290a3lyQzN1N0FGaVlvY0RqRVdiNFozUWxVajc4OUgwMXFER2ZqNHBCVGNoUkNjZnNTVVRqMUhmb0pKajVobjZlK0V5eVo4RWZQSzllZmI3akJyZnNpTVNPNDZ1Q3BXdUx5eHJtNGJPN0pxUktmRXRTa2t3ZUFOcFV1OXV5dzBsRk1FQ1d2SGlkRlBmQ0hlOFFMMUVxOUtnU0g4U2NXU2JOZHcyODJtazhETEQ1d2VjMXhSbW1ZTk1RTGszWjlWektjZjhmc25OR2MrUTkzTExaREJPandkTWowcE5XS3dMZVFDeVNzTk5rdXcrNzBqSDZQeHhFY2FJM0U2ekN3ZUVtSTVoTkkvTDNoU2djbWxqQ3p1TWxRVGowQnpmMkt5clJxVnFBeWNjZHhYQUxOU1A3MnlncWQ3RHYxdGlXSGFBWGgwNE04RkFGNCt2N2ZSNVlITnp2b1R3RUVCQUlIZm1LNnpIMmlGOUZQblJsRGZ3ZVFFK1M1eTVrZ3NoMWJ2QzB3QmRFNktETzgzOWoxblRTSVVEbGJ1eVl6QTdpbmVvTVgxWEhsbllCSzhPOWRKTlRraU02RzlEODNmUWl2K0ZXYTMxK3F0eU5ENmQyYTQ4cVJsK2haSENiSVFSVVh2WGFmNEtaU3diNjkxbnMvMDZUMkZZbFpqNDVCZlk3eUl6S3BDeE1rK0hBTG92RkNONE9rRGhvb2FpcENoU2ZDWFlXaU1iOWsvYVg4N0JDMzdDM2kvK2U2d0k1RVFEM0ZWaUZ0REpTUkplSzFHRUhldVhkV05YOVRYMWxzdlZqZjVjMlptbW8vZEpGRVRaQ1RxOGVBemo4Z25BbjJRUUdyUkQ0TDlsNmFNaHhkdU1CWWlEREtJb0lRWDVGREZvOSs3QktWT21WRjQxNDVzeWQ1QjMvT2VNZDRMUjFFOE5HMFgweVpEbWd4Z0VwMklVOUp4bUR2YlUvemdZYUYvZnNSeU5XVVhNbWNOYnZ1V09tbFU4ZGlyUThPa2g2ZzFyUU04NUJzUTc3RW1vNGo1ZEhZS2taMFUyQ2Y2aFVGUWlQRkhmSXZwR21GNlVsVUdqY2pQYXo3ZEhQYkQ2QXdjSThuU0dEcnRWRzAzTW9xWmFQaWJjZk0zeG1PWGtRU0RFQ1JpQlBUb0J5a1VHSDI5NzdENWRmOXYrOFlnUUFTc2VrQUhGMjBNK3BzUUlDZGd4VFBibE9kSm0yVittYnR5REhLSUI2QUJqQmxDcm1HRzh2Qndoakhjb3htV0FmRm0yR1RsVDNOb2FyOGJBWVJ0MTFocHE0UmQ4NG9aRGtTZEJKODMvWmtFNEhmWktDMWF6ZEF1cEU2OVRtU1J3a1dLb0pDcVhnMnlCQldhTmFyUmpDeGV1eGFkYW5Sb1JEYU8wYUNxVmFYa1IraVNmTDBXVVRwRVU2ZWpSV2t0ODFuQ3RzSWNJVEhkOWYrMFBTMmFDR09oUXJ1dWhBSHJCdS9TUVdodWlWZm1tN1B4bklxS044K3QweVU4bzF3cVZMZ0k5SStWd0F5QkRsTEt5dFlEOGJINmJheHNRZ21XdUFVbEpEZ2tWVmhidVhKZUtaMGR4V1dVYXZaMGFlSURiTkpNamVXck9UeWxvckJEcW5nN0piTTZKdGwrZDY1RlVIUFg1Zm85bVA4QUFBPT0pIGZvcm1hdCgid29mZjIiKTtmb250LXdlaWdodDo0MDAgNjAwfQovKiBUaGUgc2FtZSBibHVlLCBpbmsgYW5kIHdoaXRlIGFzIHRoZSBwaG9uZS4gT3JhbmdlIG1lYW5zIG9uZSB0aGluZyBvbmx5OiBhIGhlYXJ0YmVhdCB0aGF0J3MgYmVpbmcgcmVhZC4gKi8KOnJvb3R7Y29sb3Itc2NoZW1lOmRhcms7LS1pbms6IzBiMTAzMDstLWRlZXA6IzA2MGEyMDstLWxpbmU6IzU0NjhjZjstLXdoaXRlOiNmZmY7LS1zb2Z0OiNjM2NkZmI7LS1za3k6IzIzMzhjNH0KKntib3gtc2l6aW5nOmJvcmRlci1ib3g7bWluLXdpZHRoOjB9W2hpZGRlbl17ZGlzcGxheTpub25lIWltcG9ydGFudH0KYm9keXttYXJnaW46MDtoZWlnaHQ6MTAwdmg7YmFja2dyb3VuZDp2YXIoLS1pbmspO2NvbG9yOnZhcigtLXdoaXRlKTtmb250OjUwMCAxOHB4LzEuNDUgVGV4dCxzeXN0ZW0tdWksc2Fucy1zZXJpZjtkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOm1pbm1heCgwLDEuMDhmcikgbWlubWF4KDQ0MHB4LC45MmZyKTtvdmVyZmxvdzpoaWRkZW59CnB7bWFyZ2luOjA7dGV4dC13cmFwOnByZXR0eX0uZGlte2NvbG9yOnZhcigtLXNvZnQpfQovKiB0aGVpciBwaWN0dXJlLCBvciB5b3VyczogZG90cywgd2l0aCByZWFsIHZpZGVvIGxhaWQgb3ZlciB0aGVtIHdoZW4gaXQgZ2V0cyB0aHJvdWdoICovCiNwaWN0dXJle3Bvc2l0aW9uOnJlbGF0aXZlO292ZXJmbG93OmhpZGRlbjtiYWNrZ3JvdW5kOnZhcigtLXNreSk7Y29udGFpbmVyLXR5cGU6c2l6ZX0KI3BpY3R1cmUgY2FudmFze3Bvc2l0aW9uOmFic29sdXRlO2luc2V0OjA7d2lkdGg6MTAwJTtoZWlnaHQ6MTAwJX0KI3JlYWx7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6MDtvdmVyZmxvdzpoaWRkZW47b3BhY2l0eTowO3RyYW5zaXRpb246b3BhY2l0eSAuOHN9I3BpY3R1cmUudmlkZW8gI3JlYWx7b3BhY2l0eToxfSNwaWN0dXJlICNjYW17aW5zZXQ6MCBhdXRvIGF1dG8gMDt0cmFuc2Zvcm0tb3JpZ2luOjAgMH0jcmVhbDo6YWZ0ZXJ7Y29udGVudDoiIjtwb3NpdGlvbjphYnNvbHV0ZTtpbnNldDowO2JhY2tncm91bmQ6bGluZWFyLWdyYWRpZW50KCMwYjEwMzBhNix0cmFuc3BhcmVudCAyMCUpfQojdGFne3Bvc2l0aW9uOmFic29sdXRlO2xlZnQ6MzRweDt0b3A6MjhweDttYXJnaW46MDttYXgtd2lkdGg6NDRjaDtmb250LXNpemU6MTlweDtsaW5lLWhlaWdodDoxLjN9CiN3b3JkcyBie2ZvbnQtd2VpZ2h0OjQwMH0KI3dvcmRzIGIsLndvcmRzIGJ7Zm9udC1mYW1pbHk6RGlzcGxheSxzeXN0ZW0tdWk7bGV0dGVyLXNwYWNpbmc6LS4wMjVlbTtsaW5lLWhlaWdodDouOH0KLnR3byAuYSwudHdvIC5ie3Bvc2l0aW9uOmFic29sdXRlO3doaXRlLXNwYWNlOm5vd3JhcH0KI3dvcmRzICNiaWcudHdvIC5he2xlZnQ6MzRweDt0b3A6ODZweDtmb250LXNpemU6bWluKDI3Y3F3LDE5Y3FoKX0jd29yZHMgI2JpZy50d28gLmJ7cmlnaHQ6MzRweDtib3R0b206MTEwcHg7Zm9udC1zaXplOm1pbigyN2NxdywxOWNxaCl9CiN3b3Jkcy5sb3N0ICNiaWcudHdvIC5he3RvcDoxMjhweDtmb250LXNpemU6bWluKDM2Y3F3LDI2Y3FoKX0jd29yZHMubG9zdCAjYmlnLnR3byAuYS5sb25ne2ZvbnQtc2l6ZTptaW4oMjRjcXcsMjBjcWgpfSN3b3Jkcy5sb3N0ICNiaWcudHdvIC5ie3JpZ2h0OmF1dG87bGVmdDozNHB4O2ZvbnQtc2l6ZTptaW4oMTVjcXcsMTJjcWgpfQojd29yZHMgI292ZXJ7cG9zaXRpb246YWJzb2x1dGU7bGVmdDozNHB4O3RvcDo4OHB4O2ZvbnQtc2l6ZToyMnB4O2ZvbnQtd2VpZ2h0OjYwMH0jd29yZHMgI3NtYWxse3Bvc2l0aW9uOmFic29sdXRlO2xlZnQ6MzRweDtyaWdodDozNHB4O2JvdHRvbTo0NHB4O2ZvbnQtc2l6ZToyMXB4O2xpbmUtaGVpZ2h0OjEuM30KbWFpbntvdmVyZmxvdzphdXRvO3BhZGRpbmc6NDRweCBjbGFtcCgzNnB4LDQuNTAwdncsODRweCk7ZGlzcGxheTpmbGV4O2ZsZXgtZGlyZWN0aW9uOmNvbHVtbjtqdXN0aWZ5LWNvbnRlbnQ6c2FmZSBjZW50ZXI7Z2FwOjI4cHg7c2Nyb2xsYmFyLWNvbG9yOnZhcigtLWxpbmUpIHRyYW5zcGFyZW50fQpoMXtmb250OmNsYW1wKDQ0cHgsNS4yMDB2dyw5MnB4KS8uOSBEaXNwbGF5LHN5c3RlbS11aTtsZXR0ZXItc3BhY2luZzotLjAyNWVtO21hcmdpbjowO3BhZGRpbmctYm90dG9tOi4xMmVtO3RleHQtd3JhcDpiYWxhbmNlfQpoMntmb250OmluaGVyaXQ7Zm9udC1zaXplOjE5cHg7Zm9udC13ZWlnaHQ6NjAwO21hcmdpbjowfQpzZWN0aW9ue2Rpc3BsYXk6Z3JpZDtnYXA6MTZweH0jc2V0dXB7Z2FwOjIycHh9I3NldHVwPnA6Zmlyc3Qtb2YtdHlwZXtmb250LXNpemU6MjBweH0KbGFiZWwuZmllbGR7ZGlzcGxheTpncmlkO2dhcDo4cHh9CmlucHV0W3R5cGU9dGV4dF0saW5wdXRbdHlwZT1wYXNzd29yZF17Zm9udDppbmhlcml0O2ZvbnQtc2l6ZToxOXB4O2NvbG9yOnZhcigtLXdoaXRlKTtiYWNrZ3JvdW5kOnZhcigtLWRlZXApO2JvcmRlcjowO2JveC1zaGFkb3c6aW5zZXQgMCAwIDAgMnB4IHZhcigtLWxpbmUpO2JvcmRlci1yYWRpdXM6OHB4O3BhZGRpbmc6MTNweCAxNnB4O3dpZHRoOjEwMCV9CmlucHV0OjpwbGFjZWhvbGRlcntjb2xvcjojYTZiMmVjfQpidXR0b257Zm9udDppbmhlcml0O2NvbG9yOmluaGVyaXQ7Ym9yZGVyOjA7YmFja2dyb3VuZDpub25lO2N1cnNvcjpwb2ludGVyfQpzdW1tYXJ5e2N1cnNvcjpwb2ludGVyO2NvbG9yOnZhcigtLXNvZnQpfWRldGFpbHNbb3Blbl0gc3VtbWFyeXttYXJnaW4tYm90dG9tOjEycHh9CiNoYWlye2Rpc3BsYXk6Z3JpZDtncmlkLXRlbXBsYXRlLWNvbHVtbnM6cmVwZWF0KDcsbWlubWF4KDAsODhweCkpO2dhcDo4cHh9Ci5oZWFke3BhZGRpbmc6MDthc3BlY3QtcmF0aW86MTtib3JkZXItcmFkaXVzOjUwJTtiYWNrZ3JvdW5kOiMyMzM4YzQ7b3ZlcmZsb3c6aGlkZGVufS5oZWFkIGNhbnZhc3tkaXNwbGF5OmJsb2NrO3dpZHRoOjEwMCU7aGVpZ2h0OjEwMCV9LmhlYWQ6aG92ZXJ7b3V0bGluZToycHggc29saWQgdmFyKC0tbGluZSl9LmhlYWRbYXJpYS1wcmVzc2VkPXRydWVde291dGxpbmU6NHB4IHNvbGlkIHZhcigtLXdoaXRlKTtvdXRsaW5lLW9mZnNldDotMXB4fQojeW91e2Rpc3BsYXk6ZmxleDtmbGV4LXdyYXA6d3JhcDtnYXA6MTBweDthbGlnbi1pdGVtczpjZW50ZXJ9LnRvbmV7d2lkdGg6NDBweDtoZWlnaHQ6NDBweDtib3JkZXItcmFkaXVzOjUwJTtwYWRkaW5nOjB9LnRvbmVbYXJpYS1wcmVzc2VkPXRydWVde291dGxpbmU6NHB4IHNvbGlkIHZhcigtLXdoaXRlKTtvdXRsaW5lLW9mZnNldDozcHh9LnRvbmU6bGFzdC1vZi10eXBle21hcmdpbi1yaWdodDoxMHB4fQouY2hpcHtib3JkZXItcmFkaXVzOjk5cHg7cGFkZGluZzo5cHggMThweDtib3gtc2hhZG93Omluc2V0IDAgMCAwIDJweCB2YXIoLS1saW5lKX0uY2hpcFthcmlhLXByZXNzZWQ9dHJ1ZV17YmFja2dyb3VuZDp2YXIoLS13aGl0ZSk7Y29sb3I6dmFyKC0taW5rKTtib3gtc2hhZG93Om5vbmV9Ci5waWxse2JhY2tncm91bmQ6dmFyKC0td2hpdGUpO2NvbG9yOnZhcigtLWluayk7Ym9yZGVyLXJhZGl1czo5OXB4O21pbi1oZWlnaHQ6NjZweDtwYWRkaW5nOjAgNDBweDtmb250LXNpemU6MjJweDtmb250LXdlaWdodDo2MDA7anVzdGlmeS1zZWxmOnN0YXJ0fQoucGlsbDpkaXNhYmxlZHtvcGFjaXR5Oi40NTtjdXJzb3I6ZGVmYXVsdH0ucXVpZXQsLmVuZHtib3gtc2hhZG93Omluc2V0IDAgMCAwIDJweCB2YXIoLS1saW5lKTtib3JkZXItcmFkaXVzOjk5cHg7bWluLWhlaWdodDo0NnB4O3BhZGRpbmc6MCAyMnB4fS5lbmR7YmFja2dyb3VuZDp2YXIoLS13aGl0ZSk7Y29sb3I6dmFyKC0taW5rKTtmb250LXdlaWdodDo2MDA7Ym94LXNoYWRvdzpub25lfQo6Zm9jdXMtdmlzaWJsZXtvdXRsaW5lOjNweCBzb2xpZCB2YXIoLS13aGl0ZSk7b3V0bGluZS1vZmZzZXQ6M3B4O2JvcmRlci1yYWRpdXM6OHB4fS5oZWFkOmZvY3VzLXZpc2libGUsLnRvbmU6Zm9jdXMtdmlzaWJsZXtib3JkZXItcmFkaXVzOjUwJX0ucGlsbDpmb2N1cy12aXNpYmxlLC5xdWlldDpmb2N1cy12aXNpYmxlLC5lbmQ6Zm9jdXMtdmlzaWJsZSwuY2hpcDpmb2N1cy12aXNpYmxle2JvcmRlci1yYWRpdXM6OTlweH0KI2JhZHtiYWNrZ3JvdW5kOnZhcigtLXdoaXRlKTtjb2xvcjp2YXIoLS1pbmspO2JvcmRlci1yYWRpdXM6OHB4O3BhZGRpbmc6MTRweCAxOHB4fQojaGludCwjaGludDF7Zm9udC1zaXplOjIwcHg7Zm9udC13ZWlnaHQ6NjAwfQojc2hhcmV7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczoxNDhweCBtaW5tYXgoMCwxZnIpO2dhcDoyMnB4O2FsaWduLWl0ZW1zOmNlbnRlcn0KI3Fye3dpZHRoOjE0OHB4O2hlaWdodDoxNDhweDtiYWNrZ3JvdW5kOnZhcigtLXdoaXRlKTtib3JkZXItcmFkaXVzOjhweDtwYWRkaW5nOjEycHh9I3FyIHN2Z3tkaXNwbGF5OmJsb2NrO3dpZHRoOjEwMCU7aGVpZ2h0OjEwMCV9CiNsaW5re292ZXJmbG93LXdyYXA6YW55d2hlcmU7dXNlci1zZWxlY3Q6YWxsO2ZvbnQtc2l6ZToxNnB4O2NvbG9yOnZhcigtLXNvZnQpfQoucm93e2Rpc3BsYXk6ZmxleDtmbGV4LXdyYXA6d3JhcDtnYXA6MTBweDthbGlnbi1pdGVtczpjZW50ZXJ9CiNzZW50e2xpc3Qtc3R5bGU6bm9uZTttYXJnaW46MDtwYWRkaW5nOjB9CiNzZW50IGxpe2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjE0cHg7Y29sb3I6I2E2YjJlYzttaW4taGVpZ2h0OjQ2cHh9CiNzZW50IGxpOjpiZWZvcmV7Y29udGVudDoiIjt3aWR0aDoxNHB4O2hlaWdodDoxNHB4O2ZsZXg6bm9uZTtib3JkZXItcmFkaXVzOjUwJTtib3gtc2hhZG93Omluc2V0IDAgMCAwIDJweCB2YXIoLS1saW5lKX0KI3NlbnQgbGkub257Y29sb3I6dmFyKC0td2hpdGUpfSNzZW50IGxpLm9uOjpiZWZvcmV7YmFja2dyb3VuZDp2YXIoLS13aGl0ZSk7Ym94LXNoYWRvdzpub25lfSNzZW50ICNzLXB1bHNlLm9uOjpiZWZvcmV7YmFja2dyb3VuZDojZmY2YTJifQojc2VudCBidXR0b257bWFyZ2luLWxlZnQ6YXV0bztjb2xvcjp2YXIoLS13aGl0ZSk7cGFkZGluZzo4cHggMnB4O3RleHQtZGVjb3JhdGlvbjp1bmRlcmxpbmU7dGV4dC11bmRlcmxpbmUtb2Zmc2V0OjVweDt0ZXh0LWRlY29yYXRpb24tY29sb3I6dmFyKC0tbGluZSl9CmlucHV0W3R5cGU9cmFuZ2Vdey13ZWJraXQtYXBwZWFyYW5jZTpub25lO2FwcGVhcmFuY2U6bm9uZTt3aWR0aDoxMDAlO2hlaWdodDozNnB4O21hcmdpbjowO2JhY2tncm91bmQ6bm9uZTtjdXJzb3I6Z3JhYn0KaW5wdXRbdHlwZT1yYW5nZV06Oi13ZWJraXQtc2xpZGVyLXJ1bm5hYmxlLXRyYWNre2hlaWdodDoyOHB4O2JhY2tncm91bmQ6cmFkaWFsLWdyYWRpZW50KGNpcmNsZSBjbG9zZXN0LXNpZGUsI2ZmZiA5MiUsdHJhbnNwYXJlbnQpIDAgNTAlLzEycHggOHB4IHJlcGVhdC14Oy13ZWJraXQtbWFzazpsaW5lYXItZ3JhZGllbnQoOTBkZWcsIzAwMCB2YXIoLS1hdCwxMDAlKSwjMDAwNSB2YXIoLS1hdCwxMDAlKSl9CmlucHV0W3R5cGU9cmFuZ2VdOjotbW96LXJhbmdlLXRyYWNre2hlaWdodDoyOHB4O2JhY2tncm91bmQ6cmFkaWFsLWdyYWRpZW50KGNpcmNsZSBjbG9zZXN0LXNpZGUsI2ZmZiA5MiUsdHJhbnNwYXJlbnQpIDAgNTAlLzEycHggOHB4IHJlcGVhdC14fQppbnB1dFt0eXBlPXJhbmdlXTo6LXdlYmtpdC1zbGlkZXItdGh1bWJ7LXdlYmtpdC1hcHBlYXJhbmNlOm5vbmU7d2lkdGg6MjhweDtoZWlnaHQ6MjhweDtib3JkZXItcmFkaXVzOjUwJTtiYWNrZ3JvdW5kOnZhcigtLXdoaXRlKX0KaW5wdXRbdHlwZT1yYW5nZV06Oi1tb3otcmFuZ2UtdGh1bWJ7d2lkdGg6MjhweDtoZWlnaHQ6MjhweDtib3JkZXI6MDtib3JkZXItcmFkaXVzOjUwJTtiYWNrZ3JvdW5kOnZhcigtLXdoaXRlKX0KLm5ldHtkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47Z2FwOjE2cHh9I3JhdGV7Zm9udC12YXJpYW50LW51bWVyaWM6dGFidWxhci1udW1zO2NvbG9yOnZhcigtLXNvZnQpO3doaXRlLXNwYWNlOm5vd3JhcH0KI2tlcHR7bGlzdC1zdHlsZTpub25lO21hcmdpbjowO3BhZGRpbmc6MDtkaXNwbGF5OmdyaWQ7Z2FwOjEwcHh9I2tlcHQgbGl7ZGlzcGxheTpmbGV4O2dhcDoxNnB4O2FsaWduLWl0ZW1zOmJhc2VsaW5lfSNrZXB0IHNwYW57bWFyZ2luLXJpZ2h0OmF1dG99I2tlcHQgYnV0dG9uLCNrZXB0IGF7Y29sb3I6dmFyKC0td2hpdGUpfQojdG9hc3R7cG9zaXRpb246Zml4ZWQ7bGVmdDo1MCU7Ym90dG9tOjI4cHg7dHJhbnNmb3JtOnRyYW5zbGF0ZVgoLTUwJSk7YmFja2dyb3VuZDp2YXIoLS13aGl0ZSk7Y29sb3I6dmFyKC0taW5rKTtib3JkZXItcmFkaXVzOjk5cHg7cGFkZGluZzoxMnB4IDIycHg7ei1pbmRleDo1fQovKiBpbiBhIGNhbGw6IHRoZXkgZmlsbCB0aGUgd2luZG93LCB5b3Ugc2l0IGluIHRoZSBjb3JuZXIsIHRoZSBkZXRhaWxzIHNsaWRlIGluICovCiN0aGVte3Bvc2l0aW9uOmZpeGVkO2luc2V0OjA7b3ZlcmZsb3c6aGlkZGVuO2JhY2tncm91bmQ6dmFyKC0tc2t5KX0jdGhlbT5jYW52YXN7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6MDt3aWR0aDoxMDAlO2hlaWdodDoxMDAlfQojdGhlbSAuc29mdCwjdGhlbSAucmVhbHtwb3NpdGlvbjphYnNvbHV0ZTtpbnNldDowO292ZXJmbG93OmhpZGRlbjtvcGFjaXR5OjA7dHJhbnNpdGlvbjpvcGFjaXR5IC44c30jdGhlbS52aWRlbyAuc29mdCwjdGhlbS52aWRlbyAucmVhbHtvcGFjaXR5OjF9CiN0aGVtIC5zb2Z0IGNhbnZhc3twb3NpdGlvbjphYnNvbHV0ZTtpbnNldDotOCU7d2lkdGg6MTE2JTtoZWlnaHQ6MTE2JTtmaWx0ZXI6Ymx1cigyOHB4KSBicmlnaHRuZXNzKC41NSl9CiN0aGVtIC5yZWFsIHZpZGVve3Bvc2l0aW9uOmFic29sdXRlO2xlZnQ6MDt0b3A6MDttYXgtd2lkdGg6bm9uZTtvYmplY3QtZml0OmZpbGw7dHJhbnNmb3JtLW9yaWdpbjowIDB9CiN0aGVtOjphZnRlcntjb250ZW50OiIiO3Bvc2l0aW9uOmFic29sdXRlO2luc2V0OjA7cG9pbnRlci1ldmVudHM6bm9uZTtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgjMGIxMDMwYTYsdHJhbnNwYXJlbnQgMjAlLHRyYW5zcGFyZW50IDcyJSwjMGIxMDMwY2MpO29wYWNpdHk6MDt0cmFuc2l0aW9uOm9wYWNpdHkgLjhzfSN0aGVtLnZpZGVvOjphZnRlcntvcGFjaXR5OjF9CiN0aGVtIGhlYWRlcntwb3NpdGlvbjphYnNvbHV0ZTtsZWZ0OjMuMzAwdnc7dG9wOjI4cHg7ei1pbmRleDoyO21heC13aWR0aDo0NnZ3fQojdGhlbSBoMXtmb250LXNpemU6MzZweDtsaW5lLWhlaWdodDoxO292ZXJmbG93LXdyYXA6YW55d2hlcmV9I3RoZW0gaGVhZGVyIHB7bWFyZ2luOjhweCAwIDA7Zm9udC1zaXplOjE4cHh9CiN0aGVtIC53b3Jkc3twb3NpdGlvbjphYnNvbHV0ZTtpbnNldDowO29wYWNpdHk6MDtwb2ludGVyLWV2ZW50czpub25lfSN0aGVtIC53b3Jkcy5vbntvcGFjaXR5OjF9CiN0aGVtIC50d28gLmEsI3RoZW0gLnR3byAuYnt0b3A6NDElO3RyYW5zbGF0ZTowIC01MCU7Zm9udC1zaXplOm1pbigxNS4yMDB2dywzNHZoKX0jdGhlbSAudHdvIC5he2xlZnQ6My4zMDB2d30jdGhlbSAudHdvIC5ie3JpZ2h0OjMuMzAwdnd9CiN0aGVtIC53b3Jkcy5zaW5jZSAuYXtmb250LXNpemU6bWluKDI0dncsNTB2aCl9I3RoZW0gLndvcmRzLnNpbmNlIC5hLmxvbmd7Zm9udC1zaXplOm1pbigxMXZ3LDMwdmgpfSN0aGVtIC53b3Jkcy5zaW5jZSAuYntmb250LXNpemU6bWluKDguMjAwdncsMjB2aCk7bGluZS1oZWlnaHQ6Ljg2O3doaXRlLXNwYWNlOm5vcm1hbDt3aWR0aDptaW4tY29udGVudH0KI3RoZW0gLndvcmRzIC5vdmVye3Bvc2l0aW9uOmFic29sdXRlO2xlZnQ6My4zMDB2dzt0b3A6Y2FsYyg0MSUgLSBtaW4oMTQuNTAwdncsMzF2aCkpO2ZvbnQtc2l6ZToyMnB4O2ZvbnQtd2VpZ2h0OjYwMH0KI3RoZW0gLndvcmRzIGI6bm90KC50d28pe3Bvc2l0aW9uOmFic29sdXRlO2xlZnQ6My4zMDB2dztib3R0b206MTkwcHg7Zm9udC1zaXplOm1pbig4dncsMTEwcHgpO2xpbmUtaGVpZ2h0Oi45fQojdGhlbSAud29yZHMgLnNtYWxse3Bvc2l0aW9uOmFic29sdXRlO2xlZnQ6My4zMDB2dztib3R0b206MTI0cHg7Zm9udC1zaXplOjIxcHg7bWF4LXdpZHRoOjMwY2g7bGluZS1oZWlnaHQ6MS4zfQojYmFye3Bvc2l0aW9uOmZpeGVkO2xlZnQ6NTAlO2JvdHRvbToyNnB4O3RyYW5zZm9ybTp0cmFuc2xhdGVYKC01MCUpO3otaW5kZXg6NDt0cmFuc2l0aW9uOmxlZnQgLjM1cztkaXNwbGF5OmZsZXg7Z2FwOjEycHh9CiNiYXIgYnV0dG9ue2Rpc3BsYXk6Z3JpZDtqdXN0aWZ5LWl0ZW1zOmNlbnRlcjtnYXA6NnB4O21pbi13aWR0aDo4NHB4O2ZvbnQtc2l6ZToxNXB4O3doaXRlLXNwYWNlOm5vd3JhcH0KI2JhciBzdmd7d2lkdGg6NThweDtoZWlnaHQ6NThweDtwYWRkaW5nOjE2cHg7Ym9yZGVyLXJhZGl1czo1MCU7YmFja2dyb3VuZDojMGIxMDMwYTY7ZmlsbDpub25lO3N0cm9rZTpjdXJyZW50Q29sb3I7c3Ryb2tlLXdpZHRoOjI7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kfS5zbGFzaHtvcGFjaXR5OjB9W2FyaWEtcHJlc3NlZD10cnVlXT5zdmcgLnNsYXNoe29wYWNpdHk6MX0KI2JhciBidXR0b25bYXJpYS1wcmVzc2VkPXRydWVdIHN2Z3tiYWNrZ3JvdW5kOnZhcigtLXdoaXRlKTtjb2xvcjp2YXIoLS1pbmspfSNiYXIgI2JhcmVuZCBzdmd7YmFja2dyb3VuZDp2YXIoLS1pbmspO2JveC1zaGFkb3c6aW5zZXQgMCAwIDAgMnB4ICNmZmZmZmY4MH0jYmFyIGJ1dHRvbjpmb2N1cy12aXNpYmxle291dGxpbmU6MH0jYmFyIGJ1dHRvbjpmb2N1cy12aXNpYmxlIHN2Z3tvdXRsaW5lOjNweCBzb2xpZCB2YXIoLS13aGl0ZSk7b3V0bGluZS1vZmZzZXQ6M3B4fQpib2R5LmluY2FsbHtkaXNwbGF5OmJsb2NrfQouaW5jYWxsICNwaWN0dXJle3Bvc2l0aW9uOmZpeGVkO3otaW5kZXg6MztyaWdodDoyNHB4O3RvcDoyNHB4O3dpZHRoOmNsYW1wKDE4MHB4LDE3dncsMjkwcHgpO2FzcGVjdC1yYXRpbzo0LzM7Ym9yZGVyLXJhZGl1czoxNHB4O2JveC1zaGFkb3c6MCAwIDAgMnB4ICNmZmZmZmZiMzt0cmFuc2l0aW9uOnJpZ2h0IC4zNXN9Ci5pbmNhbGwgI3BpY3R1cmU+Y2FudmFzLC5pbmNhbGwgI3BpY3R1cmUgI3JlYWx7dHJhbnNmb3JtOnNjYWxlWCgtMSl9Ci5pbmNhbGwgI3RhZ3tsZWZ0OjA7cmlnaHQ6MDt0b3A6YXV0bztib3R0b206MDttYXgtd2lkdGg6bm9uZTtmb250LXNpemU6MTVweDtsaW5lLWhlaWdodDoxLjI7dGV4dC1hbGlnbjpjZW50ZXI7cGFkZGluZzoyMnB4IDEycHggMTBweDtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCh0cmFuc3BhcmVudCwjMGIxMDMwZDkgNTAlKX0uaW5jYWxsICN0YWc6ZW1wdHl7ZGlzcGxheTpub25lfQouaW5jYWxsICN3b3Jkc3tkaXNwbGF5Om5vbmV9LmluY2FsbCAjcGljdHVyZS5mYWludD5jYW52YXMsLmluY2FsbCAjcGljdHVyZS5mYWludCAjcmVhbHtmaWx0ZXI6c2F0dXJhdGUoLjI1KSBicmlnaHRuZXNzKC42KX0KLmluY2FsbCBtYWlue3Bvc2l0aW9uOmZpeGVkO3otaW5kZXg6MztyaWdodDowO3RvcDowO2JvdHRvbTowO3dpZHRoOm1pbig0ODBweCwxMDB2dyk7YmFja2dyb3VuZDp2YXIoLS1pbmspO3BhZGRpbmc6MzRweCAzMHB4IDQwcHg7dHJhbnNmb3JtOnRyYW5zbGF0ZVgoMTAwJSk7dmlzaWJpbGl0eTpoaWRkZW47dHJhbnNpdGlvbjp0cmFuc2Zvcm0gLjM1cyx2aXNpYmlsaXR5IC4zNXM7YWxpZ24tY29udGVudDpzdGFydH0KLmluY2FsbC5kZXRhaWxzIG1haW57dHJhbnNmb3JtOm5vbmU7dmlzaWJpbGl0eTp2aXNpYmxlfS5pbmNhbGwuZGV0YWlscyAjYmFye2xlZnQ6Y2FsYyg1MCUgLSAyNDBweCl9LmluY2FsbC5kZXRhaWxzICNwaWN0dXJle3JpZ2h0OjUwNHB4fQpAbWVkaWEgKHByZWZlcnMtcmVkdWNlZC1tb3Rpb246cmVkdWNlKXsqe3RyYW5zaXRpb24tZHVyYXRpb246LjAxcyFpbXBvcnRhbnR9fQpAbWVkaWEgKG1heC13aWR0aDo5MDBweCl7Ym9keXtncmlkLXRlbXBsYXRlLWNvbHVtbnM6MWZyO2dyaWQtdGVtcGxhdGUtcm93czo0NHZoIG1pbm1heCgwLDFmcil9bWFpbntwYWRkaW5nOjI0cHh9I3BpY3R1cmV7bWluLWhlaWdodDowfX0KQG1lZGlhIChtYXgtaGVpZ2h0Ojc2MHB4KXttYWlue3BhZGRpbmctYmxvY2s6MjZweDtnYXA6MThweH19Cjwvc3R5bGU+CjwvaGVhZD4KPGJvZHk+CjxkaXYgaWQ9InRoZW0iIGhpZGRlbj48ZGl2IGNsYXNzPSJ3b3JkcyI+PHAgY2xhc3M9Im92ZXIiPjwvcD48YiBjbGFzcz0iYmlnIj48L2I+PHNwYW4gY2xhc3M9InNtYWxsIj48L3NwYW4+PC9kaXY+PGNhbnZhcyByb2xlPSJpbWciIGFyaWEtbGFiZWw9IlRoZSBwZXJzb24geW91J3JlIGNhbGxpbmciPjwvY2FudmFzPjxkaXYgY2xhc3M9InNvZnQiPjxjYW52YXMgaWQ9InNvZnQiIHdpZHRoPSIzMiIgaGVpZ2h0PSIyNCI+PC9jYW52YXM+PC9kaXY+PGRpdiBjbGFzcz0icmVhbCI+PHZpZGVvIGlkPSJ0aGVtdiIgYXV0b3BsYXkgbXV0ZWQgcGxheXNpbmxpbmU+PC92aWRlbz48L2Rpdj48aGVhZGVyPjxoMSBpZD0idGhlbW5hbWUiPjwvaDE+PHAgaWQ9InRoZW1saW5lIj48L3A+PC9oZWFkZXI+PC9kaXY+CjxkaXYgaWQ9InBpY3R1cmUiPjxjYW52YXMgaWQ9ImNhbnZhcyIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJUaGUgZHJhd2luZyB0aGV5IHNlZSI+PC9jYW52YXM+PGRpdiBpZD0icmVhbCI+PGNhbnZhcyBpZD0iY2FtIj48L2NhbnZhcz48L2Rpdj48cCBpZD0idGFnIj48L3A+PGRpdiBpZD0id29yZHMiIGhpZGRlbj48cCBpZD0ib3ZlciI+PC9wPjxiIGlkPSJiaWciPjwvYj48c3BhbiBpZD0ic21hbGwiPjwvc3Bhbj48L2Rpdj48L2Rpdj4KPG1haW4+CiAgPGRpdiBpZD0iYmFkIiByb2xlPSJhbGVydCIgaGlkZGVuPjxwIGlkPSJiYWR0ZXh0Ij48L3A+PHAgaWQ9ImJhZG1vcmUiIHN0eWxlPSJmb250LXNpemU6MTRweCI+PC9wPjwvZGl2PgogIDxzZWN0aW9uIGlkPSJzZXR1cCI+CiAgICA8aDE+QmUgdGhlcmUgd2hlbiB2aWRlbyBjYW4ndDwvaDE+CiAgICA8cD5BIHZpZGVvIGNhbGwgdGhhdCBkb2Vzbid0IGRyb3AuIFdoZW4gdGhlaXIgbmV0d29yayBnZXRzIHRvbyB3ZWFrIGZvciB5b3VyIGZhY2UsIGEgZHJhd2luZyB0aGF0IG1vdmVzIGFzIHlvdSBkbyB0YWtlcyBvdmVyLjwvcD4KICAgIDxsYWJlbCBjbGFzcz0iZmllbGQiPllvdXIgbmFtZTxpbnB1dCBpZD0ibmFtZSIgdHlwZT0idGV4dCIgbWF4bGVuZ3RoPSIyNCIgYXV0b2NvbXBsZXRlPSJvZmYiIHBsYWNlaG9sZGVyPSJXaGF0IHRoZXkgY2FsbCB5b3UiPjwvbGFiZWw+CiAgICA8ZGl2IGlkPSJoYWlyIiByb2xlPSJncm91cCIgYXJpYS1sYWJlbD0iSGFpciI+PC9kaXY+CiAgICA8ZGl2IGlkPSJ5b3UiPjwvZGl2PgogICAgPGxhYmVsIGNsYXNzPSJmaWVsZCIgaWQ9ImtleWZpZWxkIj5Zb3VyIFByZXNhZ2Uga2V5PGlucHV0IGlkPSJrZXkiIHR5cGU9InBhc3N3b3JkIiBhdXRvY29tcGxldGU9Im9mZiIgcGxhY2Vob2xkZXI9IlBhc3RlIGl0IGhlcmUuIEl0IHN0YXlzIG9uIHRoaXMgY29tcHV0ZXIuIj48L2xhYmVsPgogICAgPGRldGFpbHMgaWQ9IndoZXJlIj48c3VtbWFyeSBpZD0id2hlcmVzdW0iPjwvc3VtbWFyeT48bGFiZWwgY2xhc3M9ImZpZWxkIj5Zb3VyIFN0aWxsIEhlcmUgd2ViIGFkZHJlc3M8aW5wdXQgaWQ9InJlbGF5IiB0eXBlPSJ0ZXh0IiBhdXRvY29tcGxldGU9Im9mZiIgc3BlbGxjaGVjaz0iZmFsc2UiIHBsYWNlaG9sZGVyPSJzdGlsbC1oZXJlLnlvdXJuYW1lLndvcmtlcnMuZGV2Ij48L2xhYmVsPjxwIGNsYXNzPSJkaW0iPldpdGggdGhpcywgeW91ciBsaW5rIG9wZW5zIG9uIGFueSBwaG9uZSwgYW55d2hlcmUuIFdpdGhvdXQgaXQsIG9ubHkgb24gdGhpcyBXaS1GaS48L3A+PC9kZXRhaWxzPgogICAgPGJ1dHRvbiBjbGFzcz0icGlsbCIgaWQ9InN0YXJ0Ij5UdXJuIG9uIHRoZSBjYW1lcmE8L2J1dHRvbj4KICAgIDxwIGNsYXNzPSJkaW0iIGlkPSJjb3N0Ij5Vc2VzIGFib3V0IDIgUHJlc2FnZSBjcmVkaXRzIGEgbWludXRlIHdoaWxlIHRoZSBjYW1lcmEgaXMgb24uPC9wPgogIDwvc2VjdGlvbj4KICA8c2VjdGlvbiBpZD0ic3RhcnRpbmciIGhpZGRlbj4KICAgIDxoMT5HZXR0aW5nIHJlYWR5PC9oMT48cCBpZD0ic3RhcnRzbWFsbCI+UHJlc2FnZSBpcyBzdGFydGluZy4gSXQgY2FuIHRha2UgaGFsZiBhIG1pbnV0ZS4gU2l0IGJhY2sgc28geW91ciBmYWNlIGFuZCB1cHBlciBjaGVzdCBhcmUgaW4gdmlldywgd2l0aCBsaWdodCBpbiBmcm9udCBvZiB5b3UuPC9wPgogICAgPHAgaWQ9ImhpbnQxIj48L3A+PGJ1dHRvbiBjbGFzcz0icXVpZXQiIGlkPSJjYW5jZWwiIHN0eWxlPSJqdXN0aWZ5LXNlbGY6c3RhcnQiPkNhbmNlbDwvYnV0dG9uPgogIDwvc2VjdGlvbj4KICA8c2VjdGlvbiBpZD0ib24iIGhpZGRlbiBzdHlsZT0iZ2FwOjI2cHgiPgogICAgPHNlY3Rpb24+PGgxIGlkPSJ3aG8iPjwvaDE+PHAgaWQ9ImhpbnQiPjwvcD48L3NlY3Rpb24+CiAgICA8bGFiZWwgY2xhc3M9ImZpZWxkIiBpZD0idGhlbWZpZWxkIj5XaG8gYXJlIHlvdSBjYWxsaW5nPzxpbnB1dCBpZD0idGhlbWluIiB0eXBlPSJ0ZXh0IiBtYXhsZW5ndGg9IjI0IiBhdXRvY29tcGxldGU9Im9mZiIgcGxhY2Vob2xkZXI9IlRoZWlyIG5hbWUsIGp1c3QgZm9yIHlvdXIgc2NyZWVuIj48L2xhYmVsPgogICAgPHNlY3Rpb24gaWQ9InNoYXJlIj48ZGl2IGlkPSJxciIgYXJpYS1oaWRkZW49InRydWUiPjwvZGl2PjxzZWN0aW9uPjxwIGlkPSJsaW5rIj48L3A+PGRpdiBjbGFzcz0icm93Ij48YnV0dG9uIGNsYXNzPSJxdWlldCIgaWQ9ImNvcHkiPkNvcHkgbGluazwvYnV0dG9uPjxidXR0b24gY2xhc3M9InF1aWV0IiBpZD0id2hhdHNhcHAiPldoYXRzQXBwPC9idXR0b24+PC9kaXY+PHAgY2xhc3M9ImRpbSIgaWQ9Im5lYXJieSI+PC9wPjwvc2VjdGlvbj48L3NlY3Rpb24+CiAgICA8c2VjdGlvbj48aDIgaWQ9InNlbnRoZWFkIj5XaGF0IGxlYXZlcyB0aGlzIGxhcHRvcDwvaDI+CiAgICAgIDx1bCBpZD0ic2VudCI+CiAgICAgICAgPGxpIGlkPSJzLXZpZGVvIj48c3BhbiBpZD0idmlkZW90ZXh0Ij5WaWRlbzwvc3Bhbj48YnV0dG9uIGlkPSJ2aWRlb2J1dHRvbiI+VHVybiBvZmY8L2J1dHRvbj48L2xpPgogICAgICAgIDxsaSBpZD0icy1mYWNlIj48c3Bhbj43NiBmYWNlIHBvaW50czwvc3Bhbj48L2xpPgogICAgICAgIDxsaSBpZD0icy12b2ljZSI+PHNwYW4gaWQ9InZvaWNldGV4dCI+Vm9pY2U8L3NwYW4+PGJ1dHRvbiBpZD0ibXV0ZSI+TXV0ZTwvYnV0dG9uPjwvbGk+CiAgICAgICAgPGxpIGlkPSJzLWJyZWF0aCI+PHNwYW4gaWQ9ImJyZWF0aHRleHQiPkJyZWF0aGluZzwvc3Bhbj48L2xpPgogICAgICAgIDxsaSBpZD0icy1wdWxzZSI+PHNwYW4+SGVhcnRiZWF0PC9zcGFuPjxidXR0b24gaWQ9ImhlYXJ0Ij5IaWRlPC9idXR0b24+PC9saT4KICAgICAgPC91bD48L3NlY3Rpb24+CiAgICA8c2VjdGlvbiBpZD0ibmV0d29yayIgaGlkZGVuPjxkaXYgY2xhc3M9Im5ldCI+PGxhYmVsIGZvcj0iY2FwIiBpZD0ibmV0d29yZCI+PC9sYWJlbD48c3BhbiBpZD0icmF0ZSI+PC9zcGFuPjwvZGl2PgogICAgICA8aW5wdXQgdHlwZT0icmFuZ2UiIGlkPSJjYXAiIG1pbj0iMCIgbWF4PSIxMDAwIiB2YWx1ZT0iMTAwMCIgYXJpYS1sYWJlbD0iUHJldGVuZCB0aGVpciBuZXR3b3JrIGlzIHdlYWtlciI+PHAgY2xhc3M9ImRpbSIgaWQ9ImNhcHRpb24iPkRyYWcgdG8gcHJldGVuZCB0aGVpciBuZXR3b3JrIGlzIHdlYWtlci48L3A+PC9zZWN0aW9uPgogICAgPGRpdiBjbGFzcz0icm93Ij48YnV0dG9uIGNsYXNzPSJxdWlldCIgaWQ9ImtlZXAiPktlZXAgdGhlIGxhc3QgbWludXRlPC9idXR0b24+PGJ1dHRvbiBjbGFzcz0iZW5kIiBpZD0ic3RvcCI+RW5kIGNhbGw8L2J1dHRvbj48L2Rpdj4KICAgIDxwIGNsYXNzPSJkaW0iPkEga2VwdCBtaW51dGUgaG9sZHMgb25seSB5b3VyIHZvaWNlIGFuZCByZWFkaW5ncy4gTm90aGluZyBvZiB0aGVpcnMgaXMgZXZlciBrZXB0LjwvcD4KICA8L3NlY3Rpb24+CiAgPHNlY3Rpb24gaWQ9ImtlcHRib3giIGhpZGRlbj48aDI+S2VwdCBtaW51dGVzPC9oMj48cCBjbGFzcz0iZGltIiBpZD0ia2VwdG5vdGUiPjwvcD48dWwgaWQ9ImtlcHQiPjwvdWw+PC9zZWN0aW9uPgo8L21haW4+CjxuYXYgaWQ9ImJhciIgYXJpYS1sYWJlbD0iQ2FsbCIgaGlkZGVuPgogIDxidXR0b24gaWQ9ImJhcm1pYyIgYXJpYS1wcmVzc2VkPSJmYWxzZSI+PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIGFyaWEtaGlkZGVuPSJ0cnVlIj48cmVjdCB4PSI5IiB5PSIzIiB3aWR0aD0iNiIgaGVpZ2h0PSIxMSIgcng9IjMiLz48cGF0aCBkPSJNNSAxMWE3IDcgMCAwIDAgMTQgME0xMiAxOHYzIi8+PHBhdGggY2xhc3M9InNsYXNoIiBkPSJNNCA0bDE2IDE2Ii8+PC9zdmc+PHNwYW4gaWQ9ImJhcm1pY3RleHQiPk11dGU8L3NwYW4+PC9idXR0b24+CiAgPGJ1dHRvbiBpZD0iYmFyY2FtIiBhcmlhLXByZXNzZWQ9ImZhbHNlIj48c3ZnIHZpZXdCb3g9IjAgMCAyNCAyNCIgYXJpYS1oaWRkZW49InRydWUiPjxyZWN0IHg9IjMiIHk9IjYiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMiIgcng9IjMiLz48cGF0aCBkPSJNMTUgMTFsNi0zLjUwMHY5TDE1IDEzeiIvPjxwYXRoIGNsYXNzPSJzbGFzaCIgZD0iTTQgNGwxNiAxNiIvPjwvc3ZnPjxzcGFuIGlkPSJiYXJjYW10ZXh0Ij5WaWRlbyBvZmY8L3NwYW4+PC9idXR0b24+CiAgPGJ1dHRvbiBpZD0iYmFybW9yZSIgYXJpYS1wcmVzc2VkPSJmYWxzZSI+PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIGFyaWEtaGlkZGVuPSJ0cnVlIj48cGF0aCBkPSJNNCA3aDlNMTcgN2gzTTQgMTdoM00xMSAxN2g5Ii8+PGNpcmNsZSBjeD0iMTUiIGN5PSI3IiByPSIyIi8+PGNpcmNsZSBjeD0iOSIgY3k9IjE3IiByPSIyIi8+PC9zdmc+PHNwYW4+RGV0YWlsczwvc3Bhbj48L2J1dHRvbj4KICA8YnV0dG9uIGlkPSJiYXJlbmQiPjxzdmcgdmlld0JveD0iMCAwIDI0IDI0IiBhcmlhLWhpZGRlbj0idHJ1ZSI+PHBhdGggZD0iTTMgMTRjNS01IDEzLTUgMTggMGwtMiAzLTQtMS41MDB2LTIuNTAwYTExIDExIDAgMCAwLTYgMHYyLjUwMEw1IDE3eiIvPjwvc3ZnPjxzcGFuPkVuZCBjYWxsPC9zcGFuPjwvYnV0dG9uPgo8L25hdj4KPGRpdiBpZD0idG9hc3QiIHJvbGU9InN0YXR1cyIgaGlkZGVuPjwvZGl2PjxwIGlkPSJzcG9rZW4iIHJvbGU9InN0YXR1cyIgc3R5bGU9InBvc2l0aW9uOmZpeGVkO3dpZHRoOjFweDtoZWlnaHQ6MXB4O21hcmdpbjowO292ZXJmbG93OmhpZGRlbjtjbGlwLXBhdGg6aW5zZXQoNTAlKTt3aGl0ZS1zcGFjZTpub3dyYXAiPjwvcD4KPHNjcmlwdCB0eXBlPSJtb2R1bGUiIHNyYz0id2luZG93LmpzIj48L3NjcmlwdD4KPC9ib2R5PjwvaHRtbD4K", "base64") }, "window.js": { type: "text/javascript; charset=utf-8", body: Buffer.from("dmFyIGtzPU9iamVjdC5jcmVhdGU7dmFyIFJlPU9iamVjdC5kZWZpbmVQcm9wZXJ0eTt2YXIgeHM9T2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcjt2YXIgQXM9T2JqZWN0LmdldE93blByb3BlcnR5TmFtZXM7dmFyIEhzPU9iamVjdC5nZXRQcm90b3R5cGVPZix2cz1PYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5O3ZhciBUcz0oaCx0KT0+KCk9Pih0fHxoKCh0PXtleHBvcnRzOnt9fSkuZXhwb3J0cyx0KSx0LmV4cG9ydHMpO3ZhciBJcz0oaCx0LGUscyk9PntpZih0JiZ0eXBlb2YgdD09Im9iamVjdCJ8fHR5cGVvZiB0PT0iZnVuY3Rpb24iKWZvcihsZXQgbiBvZiBBcyh0KSkhdnMuY2FsbChoLG4pJiZuIT09ZSYmUmUoaCxuLHtnZXQ6KCk9PnRbbl0sZW51bWVyYWJsZTohKHM9eHModCxuKSl8fHMuZW51bWVyYWJsZX0pO3JldHVybiBofTt2YXIgX3M9KGgsdCxlKT0+KGU9aCE9bnVsbD9rcyhIcyhoKSk6e30sSXModHx8IWh8fCFoLl9fZXNNb2R1bGU/UmUoZSwiZGVmYXVsdCIse3ZhbHVlOmgsZW51bWVyYWJsZTohMH0pOmUsaCkpO3ZhciBxZT1UcygoVGksRmUpPT57RmUuZXhwb3J0cz1Xb3JrZXJ9KTt2YXIgUHQ9ZnVuY3Rpb24oaCx0KXtsZXQgbj1oLHI9V3RbdF0sbz1udWxsLGk9MCxhPW51bGwsbD1bXSx1PXt9LGM9ZnVuY3Rpb24obSxiKXtpPW4qNCsxNyxvPShmdW5jdGlvbihwKXtsZXQgeT1uZXcgQXJyYXkocCk7Zm9yKGxldCBnPTA7ZzxwO2crPTEpe3lbZ109bmV3IEFycmF5KHApO2ZvcihsZXQgVD0wO1Q8cDtUKz0xKXlbZ11bVF09bnVsbH1yZXR1cm4geX0pKGkpLGYoMCwwKSxmKGktNywwKSxmKDAsaS03KSxNKCksdygpLEgobSxiKSxuPj03JiZrKG0pLGE9PW51bGwmJihhPUMobixyLGwpKSxBKGEsYil9LGY9ZnVuY3Rpb24obSxiKXtmb3IobGV0IHA9LTE7cDw9NztwKz0xKWlmKCEobStwPD0tMXx8aTw9bStwKSlmb3IobGV0IHk9LTE7eTw9Nzt5Kz0xKWIreTw9LTF8fGk8PWIreXx8KDA8PXAmJnA8PTYmJih5PT0wfHx5PT02KXx8MDw9eSYmeTw9NiYmKHA9PTB8fHA9PTYpfHwyPD1wJiZwPD00JiYyPD15JiZ5PD00P29bbStwXVtiK3ldPSEwOm9bbStwXVtiK3ldPSExKX0sZD1mdW5jdGlvbigpe2xldCBtPTAsYj0wO2ZvcihsZXQgcD0wO3A8ODtwKz0xKXtjKCEwLHApO2xldCB5PWJ0LmdldExvc3RQb2ludCh1KTsocD09MHx8bT55KSYmKG09eSxiPXApfXJldHVybiBifSx3PWZ1bmN0aW9uKCl7Zm9yKGxldCBtPTg7bTxpLTg7bSs9MSlvW21dWzZdPT1udWxsJiYob1ttXVs2XT1tJTI9PTApO2ZvcihsZXQgbT04O208aS04O20rPTEpb1s2XVttXT09bnVsbCYmKG9bNl1bbV09bSUyPT0wKX0sTT1mdW5jdGlvbigpe2xldCBtPWJ0LmdldFBhdHRlcm5Qb3NpdGlvbihuKTtmb3IobGV0IGI9MDtiPG0ubGVuZ3RoO2IrPTEpZm9yKGxldCBwPTA7cDxtLmxlbmd0aDtwKz0xKXtsZXQgeT1tW2JdLGc9bVtwXTtpZihvW3ldW2ddPT1udWxsKWZvcihsZXQgVD0tMjtUPD0yO1QrPTEpZm9yKGxldCBfPS0yO188PTI7Xys9MSlUPT0tMnx8VD09Mnx8Xz09LTJ8fF89PTJ8fFQ9PTAmJl89PTA/b1t5K1RdW2crX109ITA6b1t5K1RdW2crX109ITF9fSxrPWZ1bmN0aW9uKG0pe2xldCBiPWJ0LmdldEJDSFR5cGVOdW1iZXIobik7Zm9yKGxldCBwPTA7cDwxODtwKz0xKXtsZXQgeT0hbSYmKGI+PnAmMSk9PTE7b1tNYXRoLmZsb29yKHAvMyldW3AlMytpLTgtM109eX1mb3IobGV0IHA9MDtwPDE4O3ArPTEpe2xldCB5PSFtJiYoYj4+cCYxKT09MTtvW3AlMytpLTgtM11bTWF0aC5mbG9vcihwLzMpXT15fX0sSD1mdW5jdGlvbihtLGIpe2xldCBwPXI8PDN8Yix5PWJ0LmdldEJDSFR5cGVJbmZvKHApO2ZvcihsZXQgZz0wO2c8MTU7Zys9MSl7bGV0IFQ9IW0mJih5Pj5nJjEpPT0xO2c8Nj9vW2ddWzhdPVQ6Zzw4P29bZysxXVs4XT1UOm9baS0xNStnXVs4XT1UfWZvcihsZXQgZz0wO2c8MTU7Zys9MSl7bGV0IFQ9IW0mJih5Pj5nJjEpPT0xO2c8OD9vWzhdW2ktZy0xXT1UOmc8OT9vWzhdWzE1LWctMSsxXT1UOm9bOF1bMTUtZy0xXT1UfW9baS04XVs4XT0hbX0sQT1mdW5jdGlvbihtLGIpe2xldCBwPS0xLHk9aS0xLGc9NyxUPTAsXz1idC5nZXRNYXNrRnVuY3Rpb24oYik7Zm9yKGxldCBQPWktMTtQPjA7UC09Milmb3IoUD09NiYmKFAtPTEpOzspe2ZvcihsZXQgTz0wO088MjtPKz0xKWlmKG9beV1bUC1PXT09bnVsbCl7bGV0IFU9ITE7VDxtLmxlbmd0aCYmKFU9KG1bVF0+Pj5nJjEpPT0xKSxfKHksUC1PKSYmKFU9IVUpLG9beV1bUC1PXT1VLGctPTEsZz09LTEmJihUKz0xLGc9Nyl9aWYoeSs9cCx5PDB8fGk8PXkpe3ktPXAscD0tcDticmVha319fSxJPWZ1bmN0aW9uKG0sYil7bGV0IHA9MCx5PTAsZz0wLFQ9bmV3IEFycmF5KGIubGVuZ3RoKSxfPW5ldyBBcnJheShiLmxlbmd0aCk7Zm9yKGxldCBTPTA7UzxiLmxlbmd0aDtTKz0xKXtsZXQgUj1iW1NdLmRhdGFDb3VudCxGPWJbU10udG90YWxDb3VudC1SO3k9TWF0aC5tYXgoeSxSKSxnPU1hdGgubWF4KGcsRiksVFtTXT1uZXcgQXJyYXkoUik7Zm9yKGxldCBKPTA7SjxUW1NdLmxlbmd0aDtKKz0xKVRbU11bSl09MjU1Jm0uZ2V0QnVmZmVyKClbSitwXTtwKz1SO2xldCB2dD1idC5nZXRFcnJvckNvcnJlY3RQb2x5bm9taWFsKEYpLEU9SnQoVFtTXSx2dC5nZXRMZW5ndGgoKS0xKS5tb2QodnQpO19bU109bmV3IEFycmF5KHZ0LmdldExlbmd0aCgpLTEpO2ZvcihsZXQgSj0wO0o8X1tTXS5sZW5ndGg7Sis9MSl7bGV0IHJ0PUorRS5nZXRMZW5ndGgoKS1fW1NdLmxlbmd0aDtfW1NdW0pdPXJ0Pj0wP0UuZ2V0QXQocnQpOjB9fWxldCBQPTA7Zm9yKGxldCBTPTA7UzxiLmxlbmd0aDtTKz0xKVArPWJbU10udG90YWxDb3VudDtsZXQgTz1uZXcgQXJyYXkoUCksVT0wO2ZvcihsZXQgUz0wO1M8eTtTKz0xKWZvcihsZXQgUj0wO1I8Yi5sZW5ndGg7Uis9MSlTPFRbUl0ubGVuZ3RoJiYoT1tVXT1UW1JdW1NdLFUrPTEpO2ZvcihsZXQgUz0wO1M8ZztTKz0xKWZvcihsZXQgUj0wO1I8Yi5sZW5ndGg7Uis9MSlTPF9bUl0ubGVuZ3RoJiYoT1tVXT1fW1JdW1NdLFUrPTEpO3JldHVybiBPfSxDPWZ1bmN0aW9uKG0sYixwKXtsZXQgeT1VZS5nZXRSU0Jsb2NrcyhtLGIpLGc9V2UoKTtmb3IobGV0IF89MDtfPHAubGVuZ3RoO18rPTEpe2xldCBQPXBbX107Zy5wdXQoUC5nZXRNb2RlKCksNCksZy5wdXQoUC5nZXRMZW5ndGgoKSxidC5nZXRMZW5ndGhJbkJpdHMoUC5nZXRNb2RlKCksbSkpLFAud3JpdGUoZyl9bGV0IFQ9MDtmb3IobGV0IF89MDtfPHkubGVuZ3RoO18rPTEpVCs9eVtfXS5kYXRhQ291bnQ7aWYoZy5nZXRMZW5ndGhJbkJpdHMoKT5UKjgpdGhyb3ciY29kZSBsZW5ndGggb3ZlcmZsb3cuICgiK2cuZ2V0TGVuZ3RoSW5CaXRzKCkrIj4iK1QqOCsiKSI7Zm9yKGcuZ2V0TGVuZ3RoSW5CaXRzKCkrNDw9VCo4JiZnLnB1dCgwLDQpO2cuZ2V0TGVuZ3RoSW5CaXRzKCklOCE9MDspZy5wdXRCaXQoITEpO2Zvcig7IShnLmdldExlbmd0aEluQml0cygpPj1UKjh8fChnLnB1dCgyMzYsOCksZy5nZXRMZW5ndGhJbkJpdHMoKT49VCo4KSk7KWcucHV0KDE3LDgpO3JldHVybiBJKGcseSl9O3UuYWRkRGF0YT1mdW5jdGlvbihtLGIpe2I9Ynx8IkJ5dGUiO2xldCBwPW51bGw7c3dpdGNoKGIpe2Nhc2UiTnVtZXJpYyI6cD1FcyhtKTticmVhaztjYXNlIkFscGhhbnVtZXJpYyI6cD1TcyhtKTticmVhaztjYXNlIkJ5dGUiOnA9Q3MobSk7YnJlYWs7Y2FzZSJLYW5qaSI6cD1EcyhtKTticmVhaztkZWZhdWx0OnRocm93Im1vZGU6IitifWwucHVzaChwKSxhPW51bGx9LHUuaXNEYXJrPWZ1bmN0aW9uKG0sYil7aWYobTwwfHxpPD1tfHxiPDB8fGk8PWIpdGhyb3cgbSsiLCIrYjtyZXR1cm4gb1ttXVtiXX0sdS5nZXRNb2R1bGVDb3VudD1mdW5jdGlvbigpe3JldHVybiBpfSx1Lm1ha2U9ZnVuY3Rpb24oKXtpZihuPDEpe2xldCBtPTE7Zm9yKDttPDQwO20rKyl7bGV0IGI9VWUuZ2V0UlNCbG9ja3MobSxyKSxwPVdlKCk7Zm9yKGxldCBnPTA7ZzxsLmxlbmd0aDtnKyspe2xldCBUPWxbZ107cC5wdXQoVC5nZXRNb2RlKCksNCkscC5wdXQoVC5nZXRMZW5ndGgoKSxidC5nZXRMZW5ndGhJbkJpdHMoVC5nZXRNb2RlKCksbSkpLFQud3JpdGUocCl9bGV0IHk9MDtmb3IobGV0IGc9MDtnPGIubGVuZ3RoO2crKyl5Kz1iW2ddLmRhdGFDb3VudDtpZihwLmdldExlbmd0aEluQml0cygpPD15KjgpYnJlYWt9bj1tfWMoITEsZCgpKX0sdS5jcmVhdGVUYWJsZVRhZz1mdW5jdGlvbihtLGIpe209bXx8MixiPXR5cGVvZiBiPiJ1Ij9tKjQ6YjtsZXQgcD0iIjtwKz0nPHRhYmxlIHN0eWxlPSInLHArPSIgYm9yZGVyLXdpZHRoOiAwcHg7IGJvcmRlci1zdHlsZTogbm9uZTsiLHArPSIgYm9yZGVyLWNvbGxhcHNlOiBjb2xsYXBzZTsiLHArPSIgcGFkZGluZzogMHB4OyBtYXJnaW46ICIrYisicHg7IixwKz0nIj4nLHArPSI8dGJvZHk+Ijtmb3IobGV0IHk9MDt5PHUuZ2V0TW9kdWxlQ291bnQoKTt5Kz0xKXtwKz0iPHRyPiI7Zm9yKGxldCBnPTA7Zzx1LmdldE1vZHVsZUNvdW50KCk7Zys9MSlwKz0nPHRkIHN0eWxlPSInLHArPSIgYm9yZGVyLXdpZHRoOiAwcHg7IGJvcmRlci1zdHlsZTogbm9uZTsiLHArPSIgYm9yZGVyLWNvbGxhcHNlOiBjb2xsYXBzZTsiLHArPSIgcGFkZGluZzogMHB4OyBtYXJnaW46IDBweDsiLHArPSIgd2lkdGg6ICIrbSsicHg7IixwKz0iIGhlaWdodDogIittKyJweDsiLHArPSIgYmFja2dyb3VuZC1jb2xvcjogIixwKz11LmlzRGFyayh5LGcpPyIjMDAwMDAwIjoiI2ZmZmZmZiIscCs9IjsiLHArPSciLz4nO3ArPSI8L3RyPiJ9cmV0dXJuIHArPSI8L3Rib2R5PiIscCs9IjwvdGFibGU+IixwfSx1LmNyZWF0ZVN2Z1RhZz1mdW5jdGlvbihtLGIscCx5KXtsZXQgZz17fTt0eXBlb2YgYXJndW1lbnRzWzBdPT0ib2JqZWN0IiYmKGc9YXJndW1lbnRzWzBdLG09Zy5jZWxsU2l6ZSxiPWcubWFyZ2luLHA9Zy5hbHQseT1nLnRpdGxlKSxtPW18fDIsYj10eXBlb2YgYj4idSI/bSo0OmIscD10eXBlb2YgcD09InN0cmluZyI/e3RleHQ6cH06cHx8e30scC50ZXh0PXAudGV4dHx8bnVsbCxwLmlkPXAudGV4dD9wLmlkfHwicXJjb2RlLWRlc2NyaXB0aW9uIjpudWxsLHk9dHlwZW9mIHk9PSJzdHJpbmciP3t0ZXh0Onl9Onl8fHt9LHkudGV4dD15LnRleHR8fG51bGwseS5pZD15LnRleHQ/eS5pZHx8InFyY29kZS10aXRsZSI6bnVsbDtsZXQgVD11LmdldE1vZHVsZUNvdW50KCkqbStiKjIsXyxQLE8sVSxTPSIiLFI7Zm9yKFI9ImwiK20rIiwwIDAsIittKyIgLSIrbSsiLDAgMCwtIittKyJ6ICIsUys9JzxzdmcgdmVyc2lvbj0iMS4xIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciJyxTKz1nLnNjYWxhYmxlPyIiOicgd2lkdGg9IicrVCsncHgiIGhlaWdodD0iJytUKydweCInLFMrPScgdmlld0JveD0iMCAwICcrVCsiICIrVCsnIiAnLFMrPScgcHJlc2VydmVBc3BlY3RSYXRpbz0ieE1pbllNaW4gbWVldCInLFMrPXkudGV4dHx8cC50ZXh0Pycgcm9sZT0iaW1nIiBhcmlhLWxhYmVsbGVkYnk9IicrRChbeS5pZCxwLmlkXS5qb2luKCIgIikudHJpbSgpKSsnIic6IiIsUys9Ij4iLFMrPXkudGV4dD8nPHRpdGxlIGlkPSInK0QoeS5pZCkrJyI+JytEKHkudGV4dCkrIjwvdGl0bGU+IjoiIixTKz1wLnRleHQ/JzxkZXNjcmlwdGlvbiBpZD0iJytEKHAuaWQpKyciPicrRChwLnRleHQpKyI8L2Rlc2NyaXB0aW9uPiI6IiIsUys9JzxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IndoaXRlIiBjeD0iMCIgY3k9IjAiLz4nLFMrPSc8cGF0aCBkPSInLE89MDtPPHUuZ2V0TW9kdWxlQ291bnQoKTtPKz0xKWZvcihVPU8qbStiLF89MDtfPHUuZ2V0TW9kdWxlQ291bnQoKTtfKz0xKXUuaXNEYXJrKE8sXykmJihQPV8qbStiLFMrPSJNIitQKyIsIitVK1IpO3JldHVybiBTKz0nIiBzdHJva2U9InRyYW5zcGFyZW50IiBmaWxsPSJibGFjayIvPicsUys9Ijwvc3ZnPiIsU30sdS5jcmVhdGVEYXRhVVJMPWZ1bmN0aW9uKG0sYil7bT1tfHwyLGI9dHlwZW9mIGI+InUiP20qNDpiO2xldCBwPXUuZ2V0TW9kdWxlQ291bnQoKSptK2IqMix5PWIsZz1wLWI7cmV0dXJuIE5zKHAscCxmdW5jdGlvbihULF8pe2lmKHk8PVQmJlQ8ZyYmeTw9XyYmXzxnKXtsZXQgUD1NYXRoLmZsb29yKChULXkpL20pLE89TWF0aC5mbG9vcigoXy15KS9tKTtyZXR1cm4gdS5pc0RhcmsoTyxQKT8wOjF9ZWxzZSByZXR1cm4gMX0pfSx1LmNyZWF0ZUltZ1RhZz1mdW5jdGlvbihtLGIscCl7bT1tfHwyLGI9dHlwZW9mIGI+InUiP20qNDpiO2xldCB5PXUuZ2V0TW9kdWxlQ291bnQoKSptK2IqMixnPSIiO3JldHVybiBnKz0iPGltZyIsZys9JyBzcmM9IicsZys9dS5jcmVhdGVEYXRhVVJMKG0sYiksZys9JyInLGcrPScgd2lkdGg9IicsZys9eSxnKz0nIicsZys9JyBoZWlnaHQ9IicsZys9eSxnKz0nIicscCYmKGcrPScgYWx0PSInLGcrPUQocCksZys9JyInKSxnKz0iLz4iLGd9O2xldCBEPWZ1bmN0aW9uKG0pe2xldCBiPSIiO2ZvcihsZXQgcD0wO3A8bS5sZW5ndGg7cCs9MSl7bGV0IHk9bS5jaGFyQXQocCk7c3dpdGNoKHkpe2Nhc2UiPCI6Yis9IiZsdDsiO2JyZWFrO2Nhc2UiPiI6Yis9IiZndDsiO2JyZWFrO2Nhc2UiJiI6Yis9IiZhbXA7IjticmVhaztjYXNlJyInOmIrPSImcXVvdDsiO2JyZWFrO2RlZmF1bHQ6Yis9eTticmVha319cmV0dXJuIGJ9LEw9ZnVuY3Rpb24obSl7bT10eXBlb2YgbT4idSI/MjptO2xldCBwPXUuZ2V0TW9kdWxlQ291bnQoKSoxK20qMix5PW0sZz1wLW0sVCxfLFAsTyxVLFM9eyJcdTI1ODhcdTI1ODgiOiJcdTI1ODgiLCJcdTI1ODggIjoiXHUyNTgwIiwiIFx1MjU4OCI6Ilx1MjU4NCIsIiAgIjoiICJ9LFI9eyJcdTI1ODhcdTI1ODgiOiJcdTI1ODAiLCJcdTI1ODggIjoiXHUyNTgwIiwiIFx1MjU4OCI6IiAiLCIgICI6IiAifSxGPSIiO2ZvcihUPTA7VDxwO1QrPTIpe2ZvcihQPU1hdGguZmxvb3IoKFQteSkvMSksTz1NYXRoLmZsb29yKChUKzEteSkvMSksXz0wO188cDtfKz0xKVU9Ilx1MjU4OCIseTw9XyYmXzxnJiZ5PD1UJiZUPGcmJnUuaXNEYXJrKFAsTWF0aC5mbG9vcigoXy15KS8xKSkmJihVPSIgIikseTw9XyYmXzxnJiZ5PD1UKzEmJlQrMTxnJiZ1LmlzRGFyayhPLE1hdGguZmxvb3IoKF8teSkvMSkpP1UrPSIgIjpVKz0iXHUyNTg4IixGKz1tPDEmJlQrMT49Zz9SW1VdOlNbVV07Ris9YApgfXJldHVybiBwJTImJm0+MD9GLnN1YnN0cmluZygwLEYubGVuZ3RoLXAtMSkrQXJyYXkocCsxKS5qb2luKCJcdTI1ODAiKTpGLnN1YnN0cmluZygwLEYubGVuZ3RoLTEpfTtyZXR1cm4gdS5jcmVhdGVBU0NJST1mdW5jdGlvbihtLGIpe2lmKG09bXx8MSxtPDIpcmV0dXJuIEwoYik7bS09MSxiPXR5cGVvZiBiPiJ1Ij9tKjI6YjtsZXQgcD11LmdldE1vZHVsZUNvdW50KCkqbStiKjIseT1iLGc9cC1iLFQsXyxQLE8sVT1BcnJheShtKzEpLmpvaW4oIlx1MjU4OFx1MjU4OCIpLFM9QXJyYXkobSsxKS5qb2luKCIgICIpLFI9IiIsRj0iIjtmb3IoVD0wO1Q8cDtUKz0xKXtmb3IoUD1NYXRoLmZsb29yKChULXkpL20pLEY9IiIsXz0wO188cDtfKz0xKU89MSx5PD1fJiZfPGcmJnk8PVQmJlQ8ZyYmdS5pc0RhcmsoUCxNYXRoLmZsb29yKChfLXkpL20pKSYmKE89MCksRis9Tz9VOlM7Zm9yKFA9MDtQPG07UCs9MSlSKz1GK2AKYH1yZXR1cm4gUi5zdWJzdHJpbmcoMCxSLmxlbmd0aC0xKX0sdS5yZW5kZXJUbzJkQ29udGV4dD1mdW5jdGlvbihtLGIpe2I9Ynx8MjtsZXQgcD11LmdldE1vZHVsZUNvdW50KCk7Zm9yKGxldCB5PTA7eTxwO3krKylmb3IobGV0IGc9MDtnPHA7ZysrKW0uZmlsbFN0eWxlPXUuaXNEYXJrKHksZyk/ImJsYWNrIjoid2hpdGUiLG0uZmlsbFJlY3QoZypiLHkqYixiLGIpfSx1fTtQdC5zdHJpbmdUb0J5dGVzPWZ1bmN0aW9uKGgpe2xldCB0PVtdO2ZvcihsZXQgZT0wO2U8aC5sZW5ndGg7ZSs9MSl7bGV0IHM9aC5jaGFyQ29kZUF0KGUpO3QucHVzaChzJjI1NSl9cmV0dXJuIHR9O1B0LmNyZWF0ZVN0cmluZ1RvQnl0ZXM9ZnVuY3Rpb24oaCx0KXtsZXQgZT0oZnVuY3Rpb24oKXtsZXQgbj1McyhoKSxyPWZ1bmN0aW9uKCl7bGV0IGE9bi5yZWFkKCk7aWYoYT09LTEpdGhyb3ciZW9mIjtyZXR1cm4gYX0sbz0wLGk9e307Zm9yKDs7KXtsZXQgYT1uLnJlYWQoKTtpZihhPT0tMSlicmVhaztsZXQgbD1yKCksdT1yKCksYz1yKCksZj1TdHJpbmcuZnJvbUNoYXJDb2RlKGE8PDh8bCksZD11PDw4fGM7aVtmXT1kLG8rPTF9aWYobyE9dCl0aHJvdyBvKyIgIT0gIit0O3JldHVybiBpfSkoKSxzPTYzO3JldHVybiBmdW5jdGlvbihuKXtsZXQgcj1bXTtmb3IobGV0IG89MDtvPG4ubGVuZ3RoO28rPTEpe2xldCBpPW4uY2hhckNvZGVBdChvKTtpZihpPDEyOClyLnB1c2goaSk7ZWxzZXtsZXQgYT1lW24uY2hhckF0KG8pXTt0eXBlb2YgYT09Im51bWJlciI/KGEmMjU1KT09YT9yLnB1c2goYSk6KHIucHVzaChhPj4+OCksci5wdXNoKGEmMjU1KSk6ci5wdXNoKHMpfX1yZXR1cm4gcn19O3ZhciB6PXtNT0RFX05VTUJFUjoxLE1PREVfQUxQSEFfTlVNOjIsTU9ERV84QklUX0JZVEU6NCxNT0RFX0tBTkpJOjh9LFd0PXtMOjEsTTowLFE6MyxIOjJ9LHl0PXtQQVRURVJOMDAwOjAsUEFUVEVSTjAwMToxLFBBVFRFUk4wMTA6MixQQVRURVJOMDExOjMsUEFUVEVSTjEwMDo0LFBBVFRFUk4xMDE6NSxQQVRURVJOMTEwOjYsUEFUVEVSTjExMTo3fSxidD0oZnVuY3Rpb24oKXtsZXQgaD1bW10sWzYsMThdLFs2LDIyXSxbNiwyNl0sWzYsMzBdLFs2LDM0XSxbNiwyMiwzOF0sWzYsMjQsNDJdLFs2LDI2LDQ2XSxbNiwyOCw1MF0sWzYsMzAsNTRdLFs2LDMyLDU4XSxbNiwzNCw2Ml0sWzYsMjYsNDYsNjZdLFs2LDI2LDQ4LDcwXSxbNiwyNiw1MCw3NF0sWzYsMzAsNTQsNzhdLFs2LDMwLDU2LDgyXSxbNiwzMCw1OCw4Nl0sWzYsMzQsNjIsOTBdLFs2LDI4LDUwLDcyLDk0XSxbNiwyNiw1MCw3NCw5OF0sWzYsMzAsNTQsNzgsMTAyXSxbNiwyOCw1NCw4MCwxMDZdLFs2LDMyLDU4LDg0LDExMF0sWzYsMzAsNTgsODYsMTE0XSxbNiwzNCw2Miw5MCwxMThdLFs2LDI2LDUwLDc0LDk4LDEyMl0sWzYsMzAsNTQsNzgsMTAyLDEyNl0sWzYsMjYsNTIsNzgsMTA0LDEzMF0sWzYsMzAsNTYsODIsMTA4LDEzNF0sWzYsMzQsNjAsODYsMTEyLDEzOF0sWzYsMzAsNTgsODYsMTE0LDE0Ml0sWzYsMzQsNjIsOTAsMTE4LDE0Nl0sWzYsMzAsNTQsNzgsMTAyLDEyNiwxNTBdLFs2LDI0LDUwLDc2LDEwMiwxMjgsMTU0XSxbNiwyOCw1NCw4MCwxMDYsMTMyLDE1OF0sWzYsMzIsNTgsODQsMTEwLDEzNiwxNjJdLFs2LDI2LDU0LDgyLDExMCwxMzgsMTY2XSxbNiwzMCw1OCw4NiwxMTQsMTQyLDE3MF1dLHQ9MTMzNSxlPTc5NzMscz0yMTUyMixuPXt9LHI9ZnVuY3Rpb24obyl7bGV0IGk9MDtmb3IoO28hPTA7KWkrPTEsbz4+Pj0xO3JldHVybiBpfTtyZXR1cm4gbi5nZXRCQ0hUeXBlSW5mbz1mdW5jdGlvbihvKXtsZXQgaT1vPDwxMDtmb3IoO3IoaSktcih0KT49MDspaV49dDw8cihpKS1yKHQpO3JldHVybihvPDwxMHxpKV5zfSxuLmdldEJDSFR5cGVOdW1iZXI9ZnVuY3Rpb24obyl7bGV0IGk9bzw8MTI7Zm9yKDtyKGkpLXIoZSk+PTA7KWlePWU8PHIoaSktcihlKTtyZXR1cm4gbzw8MTJ8aX0sbi5nZXRQYXR0ZXJuUG9zaXRpb249ZnVuY3Rpb24obyl7cmV0dXJuIGhbby0xXX0sbi5nZXRNYXNrRnVuY3Rpb249ZnVuY3Rpb24obyl7c3dpdGNoKG8pe2Nhc2UgeXQuUEFUVEVSTjAwMDpyZXR1cm4gZnVuY3Rpb24oaSxhKXtyZXR1cm4oaSthKSUyPT0wfTtjYXNlIHl0LlBBVFRFUk4wMDE6cmV0dXJuIGZ1bmN0aW9uKGksYSl7cmV0dXJuIGklMj09MH07Y2FzZSB5dC5QQVRURVJOMDEwOnJldHVybiBmdW5jdGlvbihpLGEpe3JldHVybiBhJTM9PTB9O2Nhc2UgeXQuUEFUVEVSTjAxMTpyZXR1cm4gZnVuY3Rpb24oaSxhKXtyZXR1cm4oaSthKSUzPT0wfTtjYXNlIHl0LlBBVFRFUk4xMDA6cmV0dXJuIGZ1bmN0aW9uKGksYSl7cmV0dXJuKE1hdGguZmxvb3IoaS8yKStNYXRoLmZsb29yKGEvMykpJTI9PTB9O2Nhc2UgeXQuUEFUVEVSTjEwMTpyZXR1cm4gZnVuY3Rpb24oaSxhKXtyZXR1cm4gaSphJTIraSphJTM9PTB9O2Nhc2UgeXQuUEFUVEVSTjExMDpyZXR1cm4gZnVuY3Rpb24oaSxhKXtyZXR1cm4oaSphJTIraSphJTMpJTI9PTB9O2Nhc2UgeXQuUEFUVEVSTjExMTpyZXR1cm4gZnVuY3Rpb24oaSxhKXtyZXR1cm4oaSphJTMrKGkrYSklMiklMj09MH07ZGVmYXVsdDp0aHJvdyJiYWQgbWFza1BhdHRlcm46IitvfX0sbi5nZXRFcnJvckNvcnJlY3RQb2x5bm9taWFsPWZ1bmN0aW9uKG8pe2xldCBpPUp0KFsxXSwwKTtmb3IobGV0IGE9MDthPG87YSs9MSlpPWkubXVsdGlwbHkoSnQoWzEsd3QuZ2V4cChhKV0sMCkpO3JldHVybiBpfSxuLmdldExlbmd0aEluQml0cz1mdW5jdGlvbihvLGkpe2lmKDE8PWkmJmk8MTApc3dpdGNoKG8pe2Nhc2Ugei5NT0RFX05VTUJFUjpyZXR1cm4gMTA7Y2FzZSB6Lk1PREVfQUxQSEFfTlVNOnJldHVybiA5O2Nhc2Ugei5NT0RFXzhCSVRfQllURTpyZXR1cm4gODtjYXNlIHouTU9ERV9LQU5KSTpyZXR1cm4gODtkZWZhdWx0OnRocm93Im1vZGU6IitvfWVsc2UgaWYoaTwyNylzd2l0Y2gobyl7Y2FzZSB6Lk1PREVfTlVNQkVSOnJldHVybiAxMjtjYXNlIHouTU9ERV9BTFBIQV9OVU06cmV0dXJuIDExO2Nhc2Ugei5NT0RFXzhCSVRfQllURTpyZXR1cm4gMTY7Y2FzZSB6Lk1PREVfS0FOSkk6cmV0dXJuIDEwO2RlZmF1bHQ6dGhyb3cibW9kZToiK299ZWxzZSBpZihpPDQxKXN3aXRjaChvKXtjYXNlIHouTU9ERV9OVU1CRVI6cmV0dXJuIDE0O2Nhc2Ugei5NT0RFX0FMUEhBX05VTTpyZXR1cm4gMTM7Y2FzZSB6Lk1PREVfOEJJVF9CWVRFOnJldHVybiAxNjtjYXNlIHouTU9ERV9LQU5KSTpyZXR1cm4gMTI7ZGVmYXVsdDp0aHJvdyJtb2RlOiIrb31lbHNlIHRocm93InR5cGU6IitpfSxuLmdldExvc3RQb2ludD1mdW5jdGlvbihvKXtsZXQgaT1vLmdldE1vZHVsZUNvdW50KCksYT0wO2ZvcihsZXQgYz0wO2M8aTtjKz0xKWZvcihsZXQgZj0wO2Y8aTtmKz0xKXtsZXQgZD0wLHc9by5pc0RhcmsoYyxmKTtmb3IobGV0IE09LTE7TTw9MTtNKz0xKWlmKCEoYytNPDB8fGk8PWMrTSkpZm9yKGxldCBrPS0xO2s8PTE7ays9MSlmK2s8MHx8aTw9ZitrfHxNPT0wJiZrPT0wfHx3PT1vLmlzRGFyayhjK00sZitrKSYmKGQrPTEpO2Q+NSYmKGErPTMrZC01KX1mb3IobGV0IGM9MDtjPGktMTtjKz0xKWZvcihsZXQgZj0wO2Y8aS0xO2YrPTEpe2xldCBkPTA7by5pc0RhcmsoYyxmKSYmKGQrPTEpLG8uaXNEYXJrKGMrMSxmKSYmKGQrPTEpLG8uaXNEYXJrKGMsZisxKSYmKGQrPTEpLG8uaXNEYXJrKGMrMSxmKzEpJiYoZCs9MSksKGQ9PTB8fGQ9PTQpJiYoYSs9Myl9Zm9yKGxldCBjPTA7YzxpO2MrPTEpZm9yKGxldCBmPTA7ZjxpLTY7Zis9MSlvLmlzRGFyayhjLGYpJiYhby5pc0RhcmsoYyxmKzEpJiZvLmlzRGFyayhjLGYrMikmJm8uaXNEYXJrKGMsZiszKSYmby5pc0RhcmsoYyxmKzQpJiYhby5pc0RhcmsoYyxmKzUpJiZvLmlzRGFyayhjLGYrNikmJihhKz00MCk7Zm9yKGxldCBjPTA7YzxpO2MrPTEpZm9yKGxldCBmPTA7ZjxpLTY7Zis9MSlvLmlzRGFyayhmLGMpJiYhby5pc0RhcmsoZisxLGMpJiZvLmlzRGFyayhmKzIsYykmJm8uaXNEYXJrKGYrMyxjKSYmby5pc0RhcmsoZis0LGMpJiYhby5pc0RhcmsoZis1LGMpJiZvLmlzRGFyayhmKzYsYykmJihhKz00MCk7bGV0IGw9MDtmb3IobGV0IGM9MDtjPGk7Yys9MSlmb3IobGV0IGY9MDtmPGk7Zis9MSlvLmlzRGFyayhmLGMpJiYobCs9MSk7bGV0IHU9TWF0aC5hYnMoMTAwKmwvaS9pLTUwKS81O3JldHVybiBhKz11KjEwLGF9LG59KSgpLHd0PShmdW5jdGlvbigpe2xldCBoPW5ldyBBcnJheSgyNTYpLHQ9bmV3IEFycmF5KDI1Nik7Zm9yKGxldCBzPTA7czw4O3MrPTEpaFtzXT0xPDxzO2ZvcihsZXQgcz04O3M8MjU2O3MrPTEpaFtzXT1oW3MtNF1eaFtzLTVdXmhbcy02XV5oW3MtOF07Zm9yKGxldCBzPTA7czwyNTU7cys9MSl0W2hbc11dPXM7bGV0IGU9e307cmV0dXJuIGUuZ2xvZz1mdW5jdGlvbihzKXtpZihzPDEpdGhyb3ciZ2xvZygiK3MrIikiO3JldHVybiB0W3NdfSxlLmdleHA9ZnVuY3Rpb24ocyl7Zm9yKDtzPDA7KXMrPTI1NTtmb3IoO3M+PTI1Njspcy09MjU1O3JldHVybiBoW3NdfSxlfSkoKSxKdD1mdW5jdGlvbihoLHQpe2lmKHR5cGVvZiBoLmxlbmd0aD4idSIpdGhyb3cgaC5sZW5ndGgrIi8iK3Q7bGV0IGU9KGZ1bmN0aW9uKCl7bGV0IG49MDtmb3IoO248aC5sZW5ndGgmJmhbbl09PTA7KW4rPTE7bGV0IHI9bmV3IEFycmF5KGgubGVuZ3RoLW4rdCk7Zm9yKGxldCBvPTA7bzxoLmxlbmd0aC1uO28rPTEpcltvXT1oW28rbl07cmV0dXJuIHJ9KSgpLHM9e307cmV0dXJuIHMuZ2V0QXQ9ZnVuY3Rpb24obil7cmV0dXJuIGVbbl19LHMuZ2V0TGVuZ3RoPWZ1bmN0aW9uKCl7cmV0dXJuIGUubGVuZ3RofSxzLm11bHRpcGx5PWZ1bmN0aW9uKG4pe2xldCByPW5ldyBBcnJheShzLmdldExlbmd0aCgpK24uZ2V0TGVuZ3RoKCktMSk7Zm9yKGxldCBvPTA7bzxzLmdldExlbmd0aCgpO28rPTEpZm9yKGxldCBpPTA7aTxuLmdldExlbmd0aCgpO2krPTEpcltvK2ldXj13dC5nZXhwKHd0Lmdsb2cocy5nZXRBdChvKSkrd3QuZ2xvZyhuLmdldEF0KGkpKSk7cmV0dXJuIEp0KHIsMCl9LHMubW9kPWZ1bmN0aW9uKG4pe2lmKHMuZ2V0TGVuZ3RoKCktbi5nZXRMZW5ndGgoKTwwKXJldHVybiBzO2xldCByPXd0Lmdsb2cocy5nZXRBdCgwKSktd3QuZ2xvZyhuLmdldEF0KDApKSxvPW5ldyBBcnJheShzLmdldExlbmd0aCgpKTtmb3IobGV0IGk9MDtpPHMuZ2V0TGVuZ3RoKCk7aSs9MSlvW2ldPXMuZ2V0QXQoaSk7Zm9yKGxldCBpPTA7aTxuLmdldExlbmd0aCgpO2krPTEpb1tpXV49d3QuZ2V4cCh3dC5nbG9nKG4uZ2V0QXQoaSkpK3IpO3JldHVybiBKdChvLDApLm1vZChuKX0sc30sVWU9KGZ1bmN0aW9uKCl7bGV0IGg9W1sxLDI2LDE5XSxbMSwyNiwxNl0sWzEsMjYsMTNdLFsxLDI2LDldLFsxLDQ0LDM0XSxbMSw0NCwyOF0sWzEsNDQsMjJdLFsxLDQ0LDE2XSxbMSw3MCw1NV0sWzEsNzAsNDRdLFsyLDM1LDE3XSxbMiwzNSwxM10sWzEsMTAwLDgwXSxbMiw1MCwzMl0sWzIsNTAsMjRdLFs0LDI1LDldLFsxLDEzNCwxMDhdLFsyLDY3LDQzXSxbMiwzMywxNSwyLDM0LDE2XSxbMiwzMywxMSwyLDM0LDEyXSxbMiw4Niw2OF0sWzQsNDMsMjddLFs0LDQzLDE5XSxbNCw0MywxNV0sWzIsOTgsNzhdLFs0LDQ5LDMxXSxbMiwzMiwxNCw0LDMzLDE1XSxbNCwzOSwxMywxLDQwLDE0XSxbMiwxMjEsOTddLFsyLDYwLDM4LDIsNjEsMzldLFs0LDQwLDE4LDIsNDEsMTldLFs0LDQwLDE0LDIsNDEsMTVdLFsyLDE0NiwxMTZdLFszLDU4LDM2LDIsNTksMzddLFs0LDM2LDE2LDQsMzcsMTddLFs0LDM2LDEyLDQsMzcsMTNdLFsyLDg2LDY4LDIsODcsNjldLFs0LDY5LDQzLDEsNzAsNDRdLFs2LDQzLDE5LDIsNDQsMjBdLFs2LDQzLDE1LDIsNDQsMTZdLFs0LDEwMSw4MV0sWzEsODAsNTAsNCw4MSw1MV0sWzQsNTAsMjIsNCw1MSwyM10sWzMsMzYsMTIsOCwzNywxM10sWzIsMTE2LDkyLDIsMTE3LDkzXSxbNiw1OCwzNiwyLDU5LDM3XSxbNCw0NiwyMCw2LDQ3LDIxXSxbNyw0MiwxNCw0LDQzLDE1XSxbNCwxMzMsMTA3XSxbOCw1OSwzNywxLDYwLDM4XSxbOCw0NCwyMCw0LDQ1LDIxXSxbMTIsMzMsMTEsNCwzNCwxMl0sWzMsMTQ1LDExNSwxLDE0NiwxMTZdLFs0LDY0LDQwLDUsNjUsNDFdLFsxMSwzNiwxNiw1LDM3LDE3XSxbMTEsMzYsMTIsNSwzNywxM10sWzUsMTA5LDg3LDEsMTEwLDg4XSxbNSw2NSw0MSw1LDY2LDQyXSxbNSw1NCwyNCw3LDU1LDI1XSxbMTEsMzYsMTIsNywzNywxM10sWzUsMTIyLDk4LDEsMTIzLDk5XSxbNyw3Myw0NSwzLDc0LDQ2XSxbMTUsNDMsMTksMiw0NCwyMF0sWzMsNDUsMTUsMTMsNDYsMTZdLFsxLDEzNSwxMDcsNSwxMzYsMTA4XSxbMTAsNzQsNDYsMSw3NSw0N10sWzEsNTAsMjIsMTUsNTEsMjNdLFsyLDQyLDE0LDE3LDQzLDE1XSxbNSwxNTAsMTIwLDEsMTUxLDEyMV0sWzksNjksNDMsNCw3MCw0NF0sWzE3LDUwLDIyLDEsNTEsMjNdLFsyLDQyLDE0LDE5LDQzLDE1XSxbMywxNDEsMTEzLDQsMTQyLDExNF0sWzMsNzAsNDQsMTEsNzEsNDVdLFsxNyw0NywyMSw0LDQ4LDIyXSxbOSwzOSwxMywxNiw0MCwxNF0sWzMsMTM1LDEwNyw1LDEzNiwxMDhdLFszLDY3LDQxLDEzLDY4LDQyXSxbMTUsNTQsMjQsNSw1NSwyNV0sWzE1LDQzLDE1LDEwLDQ0LDE2XSxbNCwxNDQsMTE2LDQsMTQ1LDExN10sWzE3LDY4LDQyXSxbMTcsNTAsMjIsNiw1MSwyM10sWzE5LDQ2LDE2LDYsNDcsMTddLFsyLDEzOSwxMTEsNywxNDAsMTEyXSxbMTcsNzQsNDZdLFs3LDU0LDI0LDE2LDU1LDI1XSxbMzQsMzcsMTNdLFs0LDE1MSwxMjEsNSwxNTIsMTIyXSxbNCw3NSw0NywxNCw3Niw0OF0sWzExLDU0LDI0LDE0LDU1LDI1XSxbMTYsNDUsMTUsMTQsNDYsMTZdLFs2LDE0NywxMTcsNCwxNDgsMTE4XSxbNiw3Myw0NSwxNCw3NCw0Nl0sWzExLDU0LDI0LDE2LDU1LDI1XSxbMzAsNDYsMTYsMiw0NywxN10sWzgsMTMyLDEwNiw0LDEzMywxMDddLFs4LDc1LDQ3LDEzLDc2LDQ4XSxbNyw1NCwyNCwyMiw1NSwyNV0sWzIyLDQ1LDE1LDEzLDQ2LDE2XSxbMTAsMTQyLDExNCwyLDE0MywxMTVdLFsxOSw3NCw0Niw0LDc1LDQ3XSxbMjgsNTAsMjIsNiw1MSwyM10sWzMzLDQ2LDE2LDQsNDcsMTddLFs4LDE1MiwxMjIsNCwxNTMsMTIzXSxbMjIsNzMsNDUsMyw3NCw0Nl0sWzgsNTMsMjMsMjYsNTQsMjRdLFsxMiw0NSwxNSwyOCw0NiwxNl0sWzMsMTQ3LDExNywxMCwxNDgsMTE4XSxbMyw3Myw0NSwyMyw3NCw0Nl0sWzQsNTQsMjQsMzEsNTUsMjVdLFsxMSw0NSwxNSwzMSw0NiwxNl0sWzcsMTQ2LDExNiw3LDE0NywxMTddLFsyMSw3Myw0NSw3LDc0LDQ2XSxbMSw1MywyMywzNyw1NCwyNF0sWzE5LDQ1LDE1LDI2LDQ2LDE2XSxbNSwxNDUsMTE1LDEwLDE0NiwxMTZdLFsxOSw3NSw0NywxMCw3Niw0OF0sWzE1LDU0LDI0LDI1LDU1LDI1XSxbMjMsNDUsMTUsMjUsNDYsMTZdLFsxMywxNDUsMTE1LDMsMTQ2LDExNl0sWzIsNzQsNDYsMjksNzUsNDddLFs0Miw1NCwyNCwxLDU1LDI1XSxbMjMsNDUsMTUsMjgsNDYsMTZdLFsxNywxNDUsMTE1XSxbMTAsNzQsNDYsMjMsNzUsNDddLFsxMCw1NCwyNCwzNSw1NSwyNV0sWzE5LDQ1LDE1LDM1LDQ2LDE2XSxbMTcsMTQ1LDExNSwxLDE0NiwxMTZdLFsxNCw3NCw0NiwyMSw3NSw0N10sWzI5LDU0LDI0LDE5LDU1LDI1XSxbMTEsNDUsMTUsNDYsNDYsMTZdLFsxMywxNDUsMTE1LDYsMTQ2LDExNl0sWzE0LDc0LDQ2LDIzLDc1LDQ3XSxbNDQsNTQsMjQsNyw1NSwyNV0sWzU5LDQ2LDE2LDEsNDcsMTddLFsxMiwxNTEsMTIxLDcsMTUyLDEyMl0sWzEyLDc1LDQ3LDI2LDc2LDQ4XSxbMzksNTQsMjQsMTQsNTUsMjVdLFsyMiw0NSwxNSw0MSw0NiwxNl0sWzYsMTUxLDEyMSwxNCwxNTIsMTIyXSxbNiw3NSw0NywzNCw3Niw0OF0sWzQ2LDU0LDI0LDEwLDU1LDI1XSxbMiw0NSwxNSw2NCw0NiwxNl0sWzE3LDE1MiwxMjIsNCwxNTMsMTIzXSxbMjksNzQsNDYsMTQsNzUsNDddLFs0OSw1NCwyNCwxMCw1NSwyNV0sWzI0LDQ1LDE1LDQ2LDQ2LDE2XSxbNCwxNTIsMTIyLDE4LDE1MywxMjNdLFsxMyw3NCw0NiwzMiw3NSw0N10sWzQ4LDU0LDI0LDE0LDU1LDI1XSxbNDIsNDUsMTUsMzIsNDYsMTZdLFsyMCwxNDcsMTE3LDQsMTQ4LDExOF0sWzQwLDc1LDQ3LDcsNzYsNDhdLFs0Myw1NCwyNCwyMiw1NSwyNV0sWzEwLDQ1LDE1LDY3LDQ2LDE2XSxbMTksMTQ4LDExOCw2LDE0OSwxMTldLFsxOCw3NSw0NywzMSw3Niw0OF0sWzM0LDU0LDI0LDM0LDU1LDI1XSxbMjAsNDUsMTUsNjEsNDYsMTZdXSx0PWZ1bmN0aW9uKG4scil7bGV0IG89e307cmV0dXJuIG8udG90YWxDb3VudD1uLG8uZGF0YUNvdW50PXIsb30sZT17fSxzPWZ1bmN0aW9uKG4scil7c3dpdGNoKHIpe2Nhc2UgV3QuTDpyZXR1cm4gaFsobi0xKSo0KzBdO2Nhc2UgV3QuTTpyZXR1cm4gaFsobi0xKSo0KzFdO2Nhc2UgV3QuUTpyZXR1cm4gaFsobi0xKSo0KzJdO2Nhc2UgV3QuSDpyZXR1cm4gaFsobi0xKSo0KzNdO2RlZmF1bHQ6cmV0dXJufX07cmV0dXJuIGUuZ2V0UlNCbG9ja3M9ZnVuY3Rpb24obixyKXtsZXQgbz1zKG4scik7aWYodHlwZW9mIG8+InUiKXRocm93ImJhZCBycyBibG9jayBAIHR5cGVOdW1iZXI6IituKyIvZXJyb3JDb3JyZWN0aW9uTGV2ZWw6IityO2xldCBpPW8ubGVuZ3RoLzMsYT1bXTtmb3IobGV0IGw9MDtsPGk7bCs9MSl7bGV0IHU9b1tsKjMrMF0sYz1vW2wqMysxXSxmPW9bbCozKzJdO2ZvcihsZXQgZD0wO2Q8dTtkKz0xKWEucHVzaCh0KGMsZikpfXJldHVybiBhfSxlfSkoKSxXZT1mdW5jdGlvbigpe2xldCBoPVtdLHQ9MCxlPXt9O3JldHVybiBlLmdldEJ1ZmZlcj1mdW5jdGlvbigpe3JldHVybiBofSxlLmdldEF0PWZ1bmN0aW9uKHMpe2xldCBuPU1hdGguZmxvb3Iocy84KTtyZXR1cm4oaFtuXT4+PjctcyU4JjEpPT0xfSxlLnB1dD1mdW5jdGlvbihzLG4pe2ZvcihsZXQgcj0wO3I8bjtyKz0xKWUucHV0Qml0KChzPj4+bi1yLTEmMSk9PTEpfSxlLmdldExlbmd0aEluQml0cz1mdW5jdGlvbigpe3JldHVybiB0fSxlLnB1dEJpdD1mdW5jdGlvbihzKXtsZXQgbj1NYXRoLmZsb29yKHQvOCk7aC5sZW5ndGg8PW4mJmgucHVzaCgwKSxzJiYoaFtuXXw9MTI4Pj4+dCU4KSx0Kz0xfSxlfSxFcz1mdW5jdGlvbihoKXtsZXQgdD16Lk1PREVfTlVNQkVSLGU9aCxzPXt9O3MuZ2V0TW9kZT1mdW5jdGlvbigpe3JldHVybiB0fSxzLmdldExlbmd0aD1mdW5jdGlvbihvKXtyZXR1cm4gZS5sZW5ndGh9LHMud3JpdGU9ZnVuY3Rpb24obyl7bGV0IGk9ZSxhPTA7Zm9yKDthKzI8aS5sZW5ndGg7KW8ucHV0KG4oaS5zdWJzdHJpbmcoYSxhKzMpKSwxMCksYSs9MzthPGkubGVuZ3RoJiYoaS5sZW5ndGgtYT09MT9vLnB1dChuKGkuc3Vic3RyaW5nKGEsYSsxKSksNCk6aS5sZW5ndGgtYT09MiYmby5wdXQobihpLnN1YnN0cmluZyhhLGErMikpLDcpKX07bGV0IG49ZnVuY3Rpb24obyl7bGV0IGk9MDtmb3IobGV0IGE9MDthPG8ubGVuZ3RoO2ErPTEpaT1pKjEwK3Ioby5jaGFyQXQoYSkpO3JldHVybiBpfSxyPWZ1bmN0aW9uKG8pe2lmKCIwIjw9byYmbzw9IjkiKXJldHVybiBvLmNoYXJDb2RlQXQoMCktNDg7dGhyb3ciaWxsZWdhbCBjaGFyIDoiK299O3JldHVybiBzfSxTcz1mdW5jdGlvbihoKXtsZXQgdD16Lk1PREVfQUxQSEFfTlVNLGU9aCxzPXt9O3MuZ2V0TW9kZT1mdW5jdGlvbigpe3JldHVybiB0fSxzLmdldExlbmd0aD1mdW5jdGlvbihyKXtyZXR1cm4gZS5sZW5ndGh9LHMud3JpdGU9ZnVuY3Rpb24ocil7bGV0IG89ZSxpPTA7Zm9yKDtpKzE8by5sZW5ndGg7KXIucHV0KG4oby5jaGFyQXQoaSkpKjQ1K24oby5jaGFyQXQoaSsxKSksMTEpLGkrPTI7aTxvLmxlbmd0aCYmci5wdXQobihvLmNoYXJBdChpKSksNil9O2xldCBuPWZ1bmN0aW9uKHIpe2lmKCIwIjw9ciYmcjw9IjkiKXJldHVybiByLmNoYXJDb2RlQXQoMCktNDg7aWYoIkEiPD1yJiZyPD0iWiIpcmV0dXJuIHIuY2hhckNvZGVBdCgwKS02NSsxMDtzd2l0Y2gocil7Y2FzZSIgIjpyZXR1cm4gMzY7Y2FzZSIkIjpyZXR1cm4gMzc7Y2FzZSIlIjpyZXR1cm4gMzg7Y2FzZSIqIjpyZXR1cm4gMzk7Y2FzZSIrIjpyZXR1cm4gNDA7Y2FzZSItIjpyZXR1cm4gNDE7Y2FzZSIuIjpyZXR1cm4gNDI7Y2FzZSIvIjpyZXR1cm4gNDM7Y2FzZSI6IjpyZXR1cm4gNDQ7ZGVmYXVsdDp0aHJvdyJpbGxlZ2FsIGNoYXIgOiIrcn19O3JldHVybiBzfSxDcz1mdW5jdGlvbihoKXtsZXQgdD16Lk1PREVfOEJJVF9CWVRFLGU9aCxzPVB0LnN0cmluZ1RvQnl0ZXMoaCksbj17fTtyZXR1cm4gbi5nZXRNb2RlPWZ1bmN0aW9uKCl7cmV0dXJuIHR9LG4uZ2V0TGVuZ3RoPWZ1bmN0aW9uKHIpe3JldHVybiBzLmxlbmd0aH0sbi53cml0ZT1mdW5jdGlvbihyKXtmb3IobGV0IG89MDtvPHMubGVuZ3RoO28rPTEpci5wdXQoc1tvXSw4KX0sbn0sRHM9ZnVuY3Rpb24oaCl7bGV0IHQ9ei5NT0RFX0tBTkpJLGU9aCxzPVB0LnN0cmluZ1RvQnl0ZXM7KGZ1bmN0aW9uKG8saSl7bGV0IGE9cyhvKTtpZihhLmxlbmd0aCE9Mnx8KGFbMF08PDh8YVsxXSkhPWkpdGhyb3cic2ppcyBub3Qgc3VwcG9ydGVkLiJ9KSgiXHU1M0NCIiwzODcyNik7bGV0IG49cyhoKSxyPXt9O3JldHVybiByLmdldE1vZGU9ZnVuY3Rpb24oKXtyZXR1cm4gdH0sci5nZXRMZW5ndGg9ZnVuY3Rpb24obyl7cmV0dXJufn4obi5sZW5ndGgvMil9LHIud3JpdGU9ZnVuY3Rpb24obyl7bGV0IGk9bixhPTA7Zm9yKDthKzE8aS5sZW5ndGg7KXtsZXQgbD0oMjU1JmlbYV0pPDw4fDI1NSZpW2ErMV07aWYoMzMwODg8PWwmJmw8PTQwOTU2KWwtPTMzMDg4O2Vsc2UgaWYoNTc0MDg8PWwmJmw8PTYwMzUxKWwtPTQ5NDcyO2Vsc2UgdGhyb3ciaWxsZWdhbCBjaGFyIGF0ICIrKGErMSkrIi8iK2w7bD0obD4+PjgmMjU1KSoxOTIrKGwmMjU1KSxvLnB1dChsLDEzKSxhKz0yfWlmKGE8aS5sZW5ndGgpdGhyb3ciaWxsZWdhbCBjaGFyIGF0ICIrKGErMSl9LHJ9LEplPWZ1bmN0aW9uKCl7bGV0IGg9W10sdD17fTtyZXR1cm4gdC53cml0ZUJ5dGU9ZnVuY3Rpb24oZSl7aC5wdXNoKGUmMjU1KX0sdC53cml0ZVNob3J0PWZ1bmN0aW9uKGUpe3Qud3JpdGVCeXRlKGUpLHQud3JpdGVCeXRlKGU+Pj44KX0sdC53cml0ZUJ5dGVzPWZ1bmN0aW9uKGUscyxuKXtzPXN8fDAsbj1ufHxlLmxlbmd0aDtmb3IobGV0IHI9MDtyPG47cis9MSl0LndyaXRlQnl0ZShlW3Irc10pfSx0LndyaXRlU3RyaW5nPWZ1bmN0aW9uKGUpe2ZvcihsZXQgcz0wO3M8ZS5sZW5ndGg7cys9MSl0LndyaXRlQnl0ZShlLmNoYXJDb2RlQXQocykpfSx0LnRvQnl0ZUFycmF5PWZ1bmN0aW9uKCl7cmV0dXJuIGh9LHQudG9TdHJpbmc9ZnVuY3Rpb24oKXtsZXQgZT0iIjtlKz0iWyI7Zm9yKGxldCBzPTA7czxoLmxlbmd0aDtzKz0xKXM+MCYmKGUrPSIsIiksZSs9aFtzXTtyZXR1cm4gZSs9Il0iLGV9LHR9LFBzPWZ1bmN0aW9uKCl7bGV0IGg9MCx0PTAsZT0wLHM9IiIsbj17fSxyPWZ1bmN0aW9uKGkpe3MrPVN0cmluZy5mcm9tQ2hhckNvZGUobyhpJjYzKSl9LG89ZnVuY3Rpb24oaSl7aWYoaTwwKXRocm93Im46IitpO2lmKGk8MjYpcmV0dXJuIDY1K2k7aWYoaTw1MilyZXR1cm4gOTcrKGktMjYpO2lmKGk8NjIpcmV0dXJuIDQ4KyhpLTUyKTtpZihpPT02MilyZXR1cm4gNDM7aWYoaT09NjMpcmV0dXJuIDQ3O3Rocm93Im46IitpfTtyZXR1cm4gbi53cml0ZUJ5dGU9ZnVuY3Rpb24oaSl7Zm9yKGg9aDw8OHxpJjI1NSx0Kz04LGUrPTE7dD49NjspcihoPj4+dC02KSx0LT02fSxuLmZsdXNoPWZ1bmN0aW9uKCl7aWYodD4wJiYocihoPDw2LXQpLGg9MCx0PTApLGUlMyE9MCl7bGV0IGk9My1lJTM7Zm9yKGxldCBhPTA7YTxpO2ErPTEpcys9Ij0ifX0sbi50b1N0cmluZz1mdW5jdGlvbigpe3JldHVybiBzfSxufSxMcz1mdW5jdGlvbihoKXtsZXQgdD1oLGU9MCxzPTAsbj0wLHI9e307ci5yZWFkPWZ1bmN0aW9uKCl7Zm9yKDtuPDg7KXtpZihlPj10Lmxlbmd0aCl7aWYobj09MClyZXR1cm4tMTt0aHJvdyJ1bmV4cGVjdGVkIGVuZCBvZiBmaWxlLi8iK259bGV0IGE9dC5jaGFyQXQoZSk7aWYoZSs9MSxhPT0iPSIpcmV0dXJuIG49MCwtMTtpZihhLm1hdGNoKC9eXHMkLykpY29udGludWU7cz1zPDw2fG8oYS5jaGFyQ29kZUF0KDApKSxuKz02fWxldCBpPXM+Pj5uLTgmMjU1O3JldHVybiBuLT04LGl9O2xldCBvPWZ1bmN0aW9uKGkpe2lmKDY1PD1pJiZpPD05MClyZXR1cm4gaS02NTtpZig5Nzw9aSYmaTw9MTIyKXJldHVybiBpLTk3KzI2O2lmKDQ4PD1pJiZpPD01NylyZXR1cm4gaS00OCs1MjtpZihpPT00MylyZXR1cm4gNjI7aWYoaT09NDcpcmV0dXJuIDYzO3Rocm93ImM6IitpfTtyZXR1cm4gcn0sQnM9ZnVuY3Rpb24oaCx0KXtsZXQgZT1oLHM9dCxuPW5ldyBBcnJheShoKnQpLHI9e307ci5zZXRQaXhlbD1mdW5jdGlvbihsLHUsYyl7blt1KmUrbF09Y30sci53cml0ZT1mdW5jdGlvbihsKXtsLndyaXRlU3RyaW5nKCJHSUY4N2EiKSxsLndyaXRlU2hvcnQoZSksbC53cml0ZVNob3J0KHMpLGwud3JpdGVCeXRlKDEyOCksbC53cml0ZUJ5dGUoMCksbC53cml0ZUJ5dGUoMCksbC53cml0ZUJ5dGUoMCksbC53cml0ZUJ5dGUoMCksbC53cml0ZUJ5dGUoMCksbC53cml0ZUJ5dGUoMjU1KSxsLndyaXRlQnl0ZSgyNTUpLGwud3JpdGVCeXRlKDI1NSksbC53cml0ZVN0cmluZygiLCIpLGwud3JpdGVTaG9ydCgwKSxsLndyaXRlU2hvcnQoMCksbC53cml0ZVNob3J0KGUpLGwud3JpdGVTaG9ydChzKSxsLndyaXRlQnl0ZSgwKTtsZXQgdT0yLGM9aSh1KTtsLndyaXRlQnl0ZSh1KTtsZXQgZj0wO2Zvcig7Yy5sZW5ndGgtZj4yNTU7KWwud3JpdGVCeXRlKDI1NSksbC53cml0ZUJ5dGVzKGMsZiwyNTUpLGYrPTI1NTtsLndyaXRlQnl0ZShjLmxlbmd0aC1mKSxsLndyaXRlQnl0ZXMoYyxmLGMubGVuZ3RoLWYpLGwud3JpdGVCeXRlKDApLGwud3JpdGVTdHJpbmcoIjsiKX07bGV0IG89ZnVuY3Rpb24obCl7bGV0IHU9bCxjPTAsZj0wLGQ9e307cmV0dXJuIGQud3JpdGU9ZnVuY3Rpb24odyxNKXtpZih3Pj4+TSl0aHJvdyJsZW5ndGggb3ZlciI7Zm9yKDtjK00+PTg7KXUud3JpdGVCeXRlKDI1NSYodzw8Y3xmKSksTS09OC1jLHc+Pj49OC1jLGY9MCxjPTA7Zj13PDxjfGYsYz1jK019LGQuZmx1c2g9ZnVuY3Rpb24oKXtjPjAmJnUud3JpdGVCeXRlKGYpfSxkfSxpPWZ1bmN0aW9uKGwpe2xldCB1PTE8PGwsYz0oMTw8bCkrMSxmPWwrMSxkPWEoKTtmb3IobGV0IEE9MDtBPHU7QSs9MSlkLmFkZChTdHJpbmcuZnJvbUNoYXJDb2RlKEEpKTtkLmFkZChTdHJpbmcuZnJvbUNoYXJDb2RlKHUpKSxkLmFkZChTdHJpbmcuZnJvbUNoYXJDb2RlKGMpKTtsZXQgdz1KZSgpLE09byh3KTtNLndyaXRlKHUsZik7bGV0IGs9MCxIPVN0cmluZy5mcm9tQ2hhckNvZGUobltrXSk7Zm9yKGsrPTE7azxuLmxlbmd0aDspe2xldCBBPVN0cmluZy5mcm9tQ2hhckNvZGUobltrXSk7ays9MSxkLmNvbnRhaW5zKEgrQSk/SD1IK0E6KE0ud3JpdGUoZC5pbmRleE9mKEgpLGYpLGQuc2l6ZSgpPDQwOTUmJihkLnNpemUoKT09MTw8ZiYmKGYrPTEpLGQuYWRkKEgrQSkpLEg9QSl9cmV0dXJuIE0ud3JpdGUoZC5pbmRleE9mKEgpLGYpLE0ud3JpdGUoYyxmKSxNLmZsdXNoKCksdy50b0J5dGVBcnJheSgpfSxhPWZ1bmN0aW9uKCl7bGV0IGw9e30sdT0wLGM9e307cmV0dXJuIGMuYWRkPWZ1bmN0aW9uKGYpe2lmKGMuY29udGFpbnMoZikpdGhyb3ciZHVwIGtleToiK2Y7bFtmXT11LHUrPTF9LGMuc2l6ZT1mdW5jdGlvbigpe3JldHVybiB1fSxjLmluZGV4T2Y9ZnVuY3Rpb24oZil7cmV0dXJuIGxbZl19LGMuY29udGFpbnM9ZnVuY3Rpb24oZil7cmV0dXJuIHR5cGVvZiBsW2ZdPCJ1In0sY307cmV0dXJuIHJ9LE5zPWZ1bmN0aW9uKGgsdCxlKXtsZXQgcz1CcyhoLHQpO2ZvcihsZXQgaT0wO2k8dDtpKz0xKWZvcihsZXQgYT0wO2E8aDthKz0xKXMuc2V0UGl4ZWwoYSxpLGUoYSxpKSk7bGV0IG49SmUoKTtzLndyaXRlKG4pO2xldCByPVBzKCksbz1uLnRvQnl0ZUFycmF5KCk7Zm9yKGxldCBpPTA7aTxvLmxlbmd0aDtpKz0xKXIud3JpdGVCeXRlKG9baV0pO3JldHVybiByLmZsdXNoKCksImRhdGE6aW1hZ2UvZ2lmO2Jhc2U2NCwiK3J9LGplPVB0LGtpPVB0LnN0cmluZ1RvQnl0ZXM7dmFyIE9zPShoLHQ9NDI5NDk2NzI5NSxlPTc5NzY0OTE5KT0+e2xldCBzPW5ldyBJbnQzMkFycmF5KDI1NiksbixyLG8saT10O2ZvcihuPTA7bjwyNTY7bisrKXtmb3Iobz1uPDwyNCxyPTg7cj4wOy0tcilvPTIxNDc0ODM2NDgmbz9vPDwxXmU6bzw8MTtzW25dPW99Zm9yKG49MDtuPGgubGVuZ3RoO24rKylpPWk8PDhec1syNTUmKGk+PjI0Xmhbbl0pXTtyZXR1cm4gaX07dmFyIFRlPShoLHQ9T3MpPT57bGV0IGU9az0+bmV3IFVpbnQ4QXJyYXkoay5sZW5ndGgvMikubWFwKCgoSCxBKT0+cGFyc2VJbnQoay5zdWJzdHJpbmcoMipBLDIqKEErMSkpLDE2KSkpLHM9az0+ZShrKVswXSxuPW5ldyBNYXA7Wyw4MzY0LCw4MjE4LDQwMiw4MjIyLDgyMzAsODIyNCw4MjI1LDcxMCw4MjQwLDM1Miw4MjQ5LDMzOCwsMzgxLCwsODIxNiw4MjE3LDgyMjAsODIyMSw4MjI2LDgyMTEsODIxMiw3MzIsODQ4MiwzNTMsODI1MCwzMzksLDM4MiwzNzZdLmZvckVhY2goKChrLEgpPT5uLnNldChrLEgpKSk7bGV0IHI9bmV3IFVpbnQ4QXJyYXkoaC5sZW5ndGgpLG8saSxhLGw9ITEsdT0wLGM9NDIsZj1oLmxlbmd0aD4xMyYmaC5zdWJzdHJpbmcoMCw5KT09PSJkeW5FbmNvZGUiLGQ9MDtmJiYoZD0xMSxpPXMoaC5zdWJzdHJpbmcoOSxkKSksaTw9MSYmKGQrPTIsYz1zKGguc3Vic3RyaW5nKDExLGQpKSksaT09PTEmJihkKz04LGE9KGs9Pm5ldyBEYXRhVmlldyhlKGspLmJ1ZmZlcikuZ2V0SW50MzIoMCwhMCkpKGguc3Vic3RyaW5nKDEzLGQpKSkpO2xldCB3PTI1Ni1jO2ZvcihsZXQgaz1kO2s8aC5sZW5ndGg7aysrKWlmKG89aC5jaGFyQ29kZUF0KGspLG8hPT02MXx8bCl7aWYobz09PTkyJiZrPGgubGVuZ3RoLTUmJmYpe2xldCBIPWguY2hhckNvZGVBdChrKzEpO0ghPT0xMTcmJkghPT04NXx8KG89cGFyc2VJbnQoaC5zdWJzdHJpbmcoaysyLGsrNiksMTYpLGsrPTUpfWlmKG8+MjU1KXtsZXQgSD1uLmdldChvKTtIJiYobz1IKzEyNyl9bCYmKGw9ITEsby09NjQpLHJbdSsrXT1vPGMmJm8+MD9vK3c6by1jfWVsc2UgbD0hMDtsZXQgTT1yLnN1YmFycmF5KDAsdSk7aWYoZiYmaT09PTEpe2xldCBrPXQoTSk7aWYoayE9PWEpe2xldCBIPSJEZWNvZGUgZmFpbGVkIGNyYzMyIHZhbGlkYXRpb24iO3Rocm93IGNvbnNvbGUuZXJyb3IoImBzaW1wbGUteWVuY2BcbiIsSCtgCmAsIkV4cGVjdGVkOiAiK2ErIjsgR290OiAiK2srYApgLCJWaXNpdCBodHRwczovL2dpdGh1Yi5jb20vZXNoYXovc2ltcGxlLXllbmMgZm9yIG1vcmUgaW5mb3JtYXRpb24iKSxFcnJvcihIKX19cmV0dXJuIE19O2Z1bmN0aW9uIGooKXtsZXQgaD1VaW50OEFycmF5LHQ9RmxvYXQzMkFycmF5O2oubW9kdWxlc3x8T2JqZWN0LmRlZmluZVByb3BlcnRpZXMoaix7bW9kdWxlczp7dmFsdWU6bmV3IFdlYWtNYXB9LHNldE1vZHVsZTp7dmFsdWUoZSxzKXtqLm1vZHVsZXMuc2V0KGUsUHJvbWlzZS5yZXNvbHZlKHMpKX19LGdldE1vZHVsZTp7dmFsdWUoZSxzKXtsZXQgbj1qLm1vZHVsZXMuZ2V0KGUpO3JldHVybiBufHwocz9uPVdlYkFzc2VtYmx5LmNvbXBpbGUoVGUocykpOihzPWUud2FzbSxuPWouaW5mbGF0ZUR5bkVuY29kZVN0cmluZyhzKS50aGVuKHI9PldlYkFzc2VtYmx5LmNvbXBpbGUocikpKSxqLm1vZHVsZXMuc2V0KGUsbikpLG59fSxjb25jYXRGbG9hdDMyOnt2YWx1ZShlLHMpe2xldCBuPW5ldyB0KHMpLHI9MCxvPTA7Zm9yKDtyPGUubGVuZ3RoOyluLnNldChlW3JdLG8pLG8rPWVbcisrXS5sZW5ndGg7cmV0dXJuIG59fSxnZXREZWNvZGVkQXVkaW86e3ZhbHVlOihlLHMsbixyLG8pPT4oe2Vycm9yczplLGNoYW5uZWxEYXRhOnMsc2FtcGxlc0RlY29kZWQ6bixzYW1wbGVSYXRlOnIsYml0RGVwdGg6b30pfSxnZXREZWNvZGVkQXVkaW9NdWx0aUNoYW5uZWw6e3ZhbHVlKGUscyxuLHIsbyxpKXtsZXQgYT1bXSxsLHU7Zm9yKGw9MDtsPG47bCsrKXtsZXQgYz1bXTtmb3IodT0wO3U8cy5sZW5ndGg7KWMucHVzaChzW3UrK11bbF18fFtdKTthLnB1c2goai5jb25jYXRGbG9hdDMyKGMscikpfXJldHVybiBqLmdldERlY29kZWRBdWRpbyhlLGEscixvLGkpfX0saW5mbGF0ZUR5bkVuY29kZVN0cmluZzp7dmFsdWUoZSl7cmV0dXJuIGU9VGUoZSksbmV3IFByb21pc2Uocz0+e2xldCBuPVN0cmluZy5yYXdgZHluRW5jb2RlMDEyODA0Yzc4ODZkKMKJwpvClSkoKCgpPivCiCrCp8KnKcKnwogswqfCp8KnwqcpwqfCiCvCp8KnwqcpwqcrLi0oKSgqKS0rKSjCiC43KsKnKWnCuMK4LDPCpyhpwrjCuCwzL0crLsKVwo3ClcKXwprCoSooLMKYwp3CjsKOKCwzwofCh8KQwo3CicKYwofCisKJwpvCjSspMsOlOi3CnCkswqdIKFAqREkqSChQKkBJKytoSClIKnIsaEgoSChQKjxKLGkpwpJeKjxILEgoUCo0wpJVKChJLUgoSCppMMKSSixeKkRIK0gtSCrCnMKaSStILEkqNCkzM0goSCpIKcKTXipESChIK0gpwp1eKkBIK2nCp0gpwpxpwqfCm8KZM8OmKikuwqdLKGlIwpNJLyvCp0gsaUhuLMKnSCtpKEgraShyQ0owSSxIKkktK2hILCxoSChILVYpKGkpwpzCkkouSC5XKShpKcKSYykoSCxpKcKTSSxILWkqwpJJLTQpMzNpKEkuKmhIKFYpKEgrbjUoSChpKsKSSS1pKEksaSlJLitoSCxpKsKSSitpSG4saGkoSS1pKkksK2hILEgvwpJILWMpKEgsaUZuLGhpKEksK2hILEgwbjUtSCpWKShKKCxoSC9IKGkpwpzCkkooSChWKShKKGkpwpJjKShIKUgoaSnCnMKSSCxjKSgzSCppKsKSSSpILGkpwpJJLDQoMygtSChILMKSVykoSC3CkkktSCxpKsKSSSw0KTMoMygzSCxILcKSSTFIK0ksSC5pKcKcSDFWKSjCk0ouaSh2NSgzM0guLUgoSCzCkmkoYykoSCxpKsKSSSw0KTMzM8KWKS3Cp2kqSSorwqdIKmlIbixoacKeNzNILEgoaSk4KEgrwppKK0gpUCooSCrCklYpKEotwpNyLMKnSClQKixILmkpwpzCkkgrSCzCk2kpwpzCklYpKC1IKmkqwpJJKkgraSnCnEkrSC1ILsKSSS5ILEgtwpJpKcKcSSw0KTMzM8ODKyktwqdpw7g3aSheKihpw7w3SSwqaCtoSCtpRG4saCpoaWxJK2kpSSwraEgrLGhIK2nDtDfCkkgsYykoaSlIK2nCtDjCklcpKMKcSCzCkkksSCtpKsKSSSs0KS0raEgoSCk4KkotaShwNS4qaCpoKmhILWknKXUsaEgoUCooSissaEgoUCowSixIKFAqLG41MEgrSCzCkkgtYigoM0goUCowaSnCkkkuNCkzSC1pwqgqbjUqSC1pw4UqcyxoacKeNzNILWkpwpxKK1YpJitJLEgoSCtWKcOmLDgoSS5IKEgqOCpKLWkocDUxSC1pKcKcSitpwrg3wpJWKShIKEgracO4N8KSVikoOCjCkkovSChQKjBKK3MsaGnCnTczSCtILEguwpJKLMKSSS5IKFAqKG01KEguSChQKixzNS4raEgsbTUqSChQKihKLkgrwpJILkgrSC/Ck8KSVSgoYigoSChIKFAqMGkpwpJKK14qMEgsaSnCk0ksNCgzKDNIKEguXiowM0gtacKoKm81KTMzaSg3MygzKDMtSCxIK2kpwp5jKShILGkqwpJJLEgraSnCkkkrNCkzM2kpSS0zSC0zITIpMMKnSyhpGDLCk0osTChILEgoXiooSCxIKl4qNEgsaSheKjBILGkoXipESCxqKF8qPEgsSClQKiheKixILEgrUCooXio4KmgqaCtoSCxpKTgoSTNpwqdJKipoKmgqaCpoKmgqaCpoSCxpKjgoNisoKSwwM0gsaihfKkBpKkktSCxQKjxKLmkswpJKKEgsUCo4Si9zNTBILEguaSvCkkowXio8acKmSSpILkgsUCo0SjHCkkouVSgqSC5VKChKMsKbaScpbzUvSC5VKClJLkgsSCheKjxIMEgxwpJVKChILmkwwpxKLmnCp8KbaTDCnmknKcKZbzUvSC9ILkgywppKKkgowpJKLnE1MEgsUCowSi9IKsKSSS1ILFAqKEowLGhILFAqLEgtcSxoaSlJLTQyMytoSCptNStIL0gwwpJIKEgxwpJVKChiKChIL2kpwpJJL0goaSnCkkkoSCppKcKTSSo0KDMoM0gsSC5eKjxILEgtXiowNCozacOYMVUoKDUraShJKGnCqDdpCDFeKihpJDZpw6gxXiooacKwN2nDqDZeKihpwqw3acOINl4qKCtoSChpw4gqbixoacOIKkkoK2hIKGnCqCxuLGhpwqgsSSgraEgoacOYLG4saGnDmCxJKCtoSChpw6gsbyxoSCxpGC3CkkgowpJpMGMpKEgoaSrCkkkoNCkzM2nDqDFpCDFILGkYLcKSacOIKjgpQmkoSSgraEgoaWRvLGhILGkYLcKSSCjCkmktYykoSChpKsKSSSg0KTMzacOINmnDqDZILGkYLcKSaUY4KUJpw5gxaSliKCg0MS1ILGkYLcKSSCjCkmkvYykoSChpKsKSSSg0KTMoMygtSCxpGC3CkkgowpJpMWMpKEgoaSrCkkkoNCkzKDMoLUgsaRgtwpJIKMKSaTBjKShIKGkqwpJJKDQpMygzKDNILEgvXiowSCxIKF4qPDNpKEkqNCozSCxILGnCuCnCkl4qVEgsSCxpw7gtwpJeKlBILEgsaVjCkl4qTEgsSCxpGCjCkl4qSEgsaS04KEkoSCxpLTgoSS1pwqVJKkgsaSw4KEkuSChpRXJILWlFcsKaNSlIKGnCqSrCkkkxSC1pKcKSSTBpKGk7SC5pLMKSSihpKEgoaShyQ0oowpNKKkgqaTtzQ0kqacKoMUktSChJLytoSC8saEgsaRgtwpJILVYpKGkpwpzCkkgsaSs4KGMpKEgvaSnCk0kvSC1pKsKSSS1IKmkpwpJJKjQpLUgoaSnCnGnCqDHCkkkvK2hIKEgqbyxoSCxpGC3CkkgvVikoaSnCnMKSaShjKShIL2kqwpJJL0goaSnCkkkoNCkzM2nCpEkqSCxpw7gtwpJILGnCuCnCkkgsaRgtwpJpOzgpNStIMEgxwpJJMmkoSS0raEgtSDJwLGhILEgsaVDCkjgqSippKHA1LUgqaTd1LGhILGkYLcKSSC1pKcKcwpJIKmMpKEgtaSnCkkktNCozaShJL2krSS5pK0koKmgqaCpoSCppOMKTNiooKikzSC1tLGhpwqNJKjQwM0gtaSnCnEgswpJXKRYtSS9pKkkoNCkzaTNJLmkvSSgzSDJILEgoOChILsKSSihILcKSSi5wLGhpwqJJKjQuM0gsaRgtwpJILWkpwpzCkkkqK2hIKCxoSCpIL2MpKEgqaSrCkkkqSChpKcKTSSg0KS1ILkktNCszKDMoMzNILFcpGDFtLGhpwp9JKjQsM0gsacO4LcKSSCxpwrgpwpJILGkYLcKSSDE4KUooLGhpwqFJKkgoaShwNSxIMUgsVinDui1ILFYpw7gtwpJvNSwzSCxpGCjCkkgsaVjCkkgsaRgtwpJIMWkpwpzCkkgwOClKKCxoacKgSSpIKGkocDUsSDBILFYpwppILFYpwpjCkm81LDNILEgsaVDCkkgsaUjCkjgrSSo0KzMoMygzSCxpJDZpwqw3OCtJKjNIKkgzwpptNSgzaSlJLUgqaShyNSkzSClILFAqMF4qKEgrSCxQKjxeKihIKkktM0gsaRgywpJMKEgtMzPDgSkrKGnCqDAzYisoLCgtKC4oLygwKDEoMigzKDUoNyg5KDsoPyhDKEcoSyhTKFsoYyhrKHsowosowpsowqsow4sow6soCygqKShpw7gwM08pKCkoKSgpKCooKigqKCooKygrKCsoKygsKCwoLCgsKC0oLSgtKC0oacKoMTNNOCg5KDooKCgwKC8oMSguKDIoLSgzKCwoNCgrKDUoKig2KCkoNyhUN8KcwonCmsKPwo3CnMKHwo7CjcKJwpzCncKawo3CmypTN8KVwp3CnMKJworClMKNVcKPwpTCl8KKwonClMKbUzDCm8KRwo/CllXCjcKgwpxgO2ouZ2V0TW9kdWxlKGosbikudGhlbihyPT5XZWJBc3NlbWJseS5pbnN0YW50aWF0ZShyLHt9KSkudGhlbigoe2V4cG9ydHM6cn0pPT57bGV0IG89bmV3IE1hcChPYmplY3QuZW50cmllcyhyKSksaT1vLmdldCgicHVmZiIpLGE9by5nZXQoIm1lbW9yeSIpLmJ1ZmZlcixsPW5ldyBoKGEpLHU9bmV3IERhdGFWaWV3KGEpLGM9by5nZXQoIl9faGVhcF9iYXNlIiksZj1lLmxlbmd0aCxkPWM7Yys9NCx1LnNldEludDMyKGQsZiwhMCk7bGV0IHc9YztjKz1mLGwuc2V0KGUsdyk7bGV0IE09YztjKz00LHUuc2V0SW50MzIoTSxsLmJ5dGVMZW5ndGgtYywhMCksaShjLE0sdyxkKSxzKGwuc2xpY2UoYyxjK3UuZ2V0SW50MzIoTSwhMCkpKX0pfSl9fX0pLE9iamVjdC5kZWZpbmVQcm9wZXJ0eSh0aGlzLCJ3YXNtIix7ZW51bWVyYWJsZTohMCxnZXQ6KCk9PnRoaXMuX3dhc219KSx0aGlzLmdldE91dHB1dENoYW5uZWxzPShlLHMsbik9PntsZXQgcj1bXSxvPTA7Zm9yKDtvPHM7KXIucHVzaChlLnNsaWNlKG8qbixvKysqbituKSk7cmV0dXJuIHJ9LHRoaXMuYWxsb2NhdGVUeXBlZEFycmF5PShlLHMsbj0hMCk9PntsZXQgcj10aGlzLl93YXNtLm1hbGxvYyhzLkJZVEVTX1BFUl9FTEVNRU5UKmUpO3JldHVybiBuJiZ0aGlzLl9wb2ludGVycy5hZGQocikse3B0cjpyLGxlbjplLGJ1ZjpuZXcgcyh0aGlzLl93YXNtLkhFQVAscixlKX19LHRoaXMuZnJlZT0oKT0+e3RoaXMuX3BvaW50ZXJzLmZvckVhY2goZT0+e3RoaXMuX3dhc20uZnJlZShlKX0pLHRoaXMuX3BvaW50ZXJzLmNsZWFyKCl9LHRoaXMuY29kZVRvU3RyaW5nPWU9PntsZXQgcz1bXSxuPW5ldyBVaW50OEFycmF5KHRoaXMuX3dhc20uSEVBUCk7Zm9yKGxldCByPW5bZV07ciE9PTA7cj1uWysrZV0pcy5wdXNoKHIpO3JldHVybiBTdHJpbmcuZnJvbUNoYXJDb2RlLmFwcGx5KG51bGwscyl9LHRoaXMuYWRkRXJyb3I9KGUscyxuLHIsbyxpKT0+e2UucHVzaCh7bWVzc2FnZTpzLGZyYW1lTGVuZ3RoOm4sZnJhbWVOdW1iZXI6cixpbnB1dEJ5dGVzOm8sb3V0cHV0U2FtcGxlczppfSl9LHRoaXMuaW5zdGFudGlhdGU9KGUscyk9PihzJiZqLnNldE1vZHVsZShlLHMpLHRoaXMuX3dhc209bmV3IGUoaikuaW5zdGFudGlhdGUoKSx0aGlzLl9wb2ludGVycz1uZXcgU2V0LHRoaXMuX3dhc20ucmVhZHkudGhlbigoKT0+dGhpcykpfXZhciBWZT1fcyhxZSgpLDEpO3ZhciBScz0oKT0+Z2xvYmFsVGhpcy5Xb3JrZXJ8fFZlLmRlZmF1bHQsTHQ9Y2xhc3MgZXh0ZW5kcyBScygpe2NvbnN0cnVjdG9yKHQsZSxzLG4pe2oubW9kdWxlc3x8bmV3IGo7bGV0IHI9ai5tb2R1bGVzLmdldChzKTtpZighcil7bGV0IG89InRleHQvamF2YXNjcmlwdCIsaSxhPWAndXNlIHN0cmljdCc7KCR7KChsLHUsYyk9PntsZXQgZixkLHc9bmV3IFByb21pc2UoTT0+e2Q9TX0pO3NlbGYub25tZXNzYWdlPSh7ZGF0YTp7aWQ6TSxjb21tYW5kOmssZGF0YTpIfX0pPT57bGV0IEE9dyxJPXtpZDpNfSxDO2s9PT0iaW5pdCI/KE9iamVjdC5kZWZpbmVQcm9wZXJ0aWVzKGwse1dBU01BdWRpb0RlY29kZXJDb21tb246e3ZhbHVlOnV9LEVtc2NyaXB0ZW5XQVNNOnt2YWx1ZTpjfSxtb2R1bGU6e3ZhbHVlOkgubW9kdWxlfSxpc1dlYldvcmtlcjp7dmFsdWU6ITB9fSksZj1uZXcgbChILm9wdGlvbnMpLGQoKSk6az09PSJmcmVlIj9mLmZyZWUoKTprPT09InJlYWR5Ij9BPUEudGhlbigoKT0+Zi5yZWFkeSk6az09PSJyZXNldCI/QT1BLnRoZW4oKCk9PmYucmVzZXQoKSk6KE9iamVjdC5hc3NpZ24oSSxmW2tdKEFycmF5LmlzQXJyYXkoSCk/SC5tYXAoRD0+bmV3IFVpbnQ4QXJyYXkoRCkpOm5ldyBVaW50OEFycmF5KEgpKSksQz1JLmNoYW5uZWxEYXRhP0kuY2hhbm5lbERhdGEubWFwKEQ9PkQuYnVmZmVyKTpbXSksQS50aGVuKCgpPT5zZWxmLnBvc3RNZXNzYWdlKEksQykpfX0pLnRvU3RyaW5nKCl9KSgke3N9LCAke2p9LCAke259KWA7dHJ5e2k9dHlwZW9mIHByb2Nlc3MudmVyc2lvbnMubm9kZTwidSJ9Y2F0Y2h7fXI9aT9gZGF0YToke299O2Jhc2U2NCwke0J1ZmZlci5mcm9tKGEpLnRvU3RyaW5nKCJiYXNlNjQiKX1gOlVSTC5jcmVhdGVPYmplY3RVUkwobmV3IEJsb2IoW2FdLHt0eXBlOm99KSksai5tb2R1bGVzLnNldChzLHIpfXN1cGVyKHIse25hbWU6ZX0pLHRoaXMuX2lkPU51bWJlci5NSU5fU0FGRV9JTlRFR0VSLHRoaXMuX2VucXVldWVkT3BlcmF0aW9ucz1uZXcgTWFwLHRoaXMub25tZXNzYWdlPSh7ZGF0YTpvfSk9PntsZXR7aWQ6aSwuLi5hfT1vO3RoaXMuX2VucXVldWVkT3BlcmF0aW9ucy5nZXQoaSkoYSksdGhpcy5fZW5xdWV1ZWRPcGVyYXRpb25zLmRlbGV0ZShpKX0sbmV3IG4oaikuZ2V0TW9kdWxlKCkudGhlbihvPT57dGhpcy5wb3N0VG9EZWNvZGVyKCJpbml0Iix7bW9kdWxlOm8sb3B0aW9uczp0fSl9KX1hc3luYyBwb3N0VG9EZWNvZGVyKHQsZSl7cmV0dXJuIG5ldyBQcm9taXNlKHM9Pnt0aGlzLnBvc3RNZXNzYWdlKHtjb21tYW5kOnQsaWQ6dGhpcy5faWQsZGF0YTplfSksdGhpcy5fZW5xdWV1ZWRPcGVyYXRpb25zLnNldCh0aGlzLl9pZCsrLHMpfSl9Z2V0IHJlYWR5KCl7cmV0dXJuIHRoaXMucG9zdFRvRGVjb2RlcigicmVhZHkiKX1hc3luYyBmcmVlKCl7YXdhaXQgdGhpcy5wb3N0VG9EZWNvZGVyKCJmcmVlIikuZmluYWxseSgoKT0+e3RoaXMudGVybWluYXRlKCl9KX1hc3luYyByZXNldCgpe2F3YWl0IHRoaXMucG9zdFRvRGVjb2RlcigicmVzZXQiKX19O3ZhciBlZT0oaCx0KT0+e09iamVjdC5kZWZpbmVQcm9wZXJ0eShoLCJuYW1lIix7dmFsdWU6dH0pfTtmdW5jdGlvbiBmdChoKXt2YXIgdD10O2Z1bmN0aW9uIGUoKXt9dD17fTtmdW5jdGlvbiBzKEUpe3Rocm93IEV9dmFyIG4scixvLGksYSxsLHUsYyxmLGQsdztmdW5jdGlvbiBNKCl7dmFyIEU9dy5idWZmZXI7bj1uZXcgSW50OEFycmF5KEUpLHI9bmV3IEludDE2QXJyYXkoRSksaT1uZXcgVWludDhBcnJheShFKSxhPW5ldyBVaW50MTZBcnJheShFKSxvPW5ldyBJbnQzMkFycmF5KEUpLGw9bmV3IFVpbnQzMkFycmF5KEUpLHU9bmV3IEZsb2F0MzJBcnJheShFKSxjPW5ldyBGbG9hdDY0QXJyYXkoRSksZj1uZXcgQmlnSW50NjRBcnJheShFKSxkPW5ldyBCaWdVaW50NjRBcnJheShFKX1mb3IodmFyIGs9RT0+e2Zvcih2YXIgSixydCxjdD0wLHB0PTAsX3Q9RS5sZW5ndGgsaXQ9bmV3IFVpbnQ4QXJyYXkoKF90KjM+PjIpLShFW190LTJdPT0iPSIpLShFW190LTFdPT0iPSIpKTtjdDxfdDtjdCs9NCxwdCs9MylKPXlbRS5jaGFyQ29kZUF0KGN0KzEpXSxydD15W0UuY2hhckNvZGVBdChjdCsyKV0saXRbcHRdPXlbRS5jaGFyQ29kZUF0KGN0KV08PDJ8Sj4+NCxpdFtwdCsxXT1KPDw0fHJ0Pj4yLGl0W3B0KzJdPXJ0PDw2fHlbRS5jaGFyQ29kZUF0KGN0KzMpXTtyZXR1cm4gaXR9LEg9KCk9PnMoIiIpLEE9KCk9Pnt9LEk9e30sQz1FPT5FKCksRD0oKT0+cGVyZm9ybWFuY2Uubm93KCksTD0oRSxKKT0+e2lmKElbRV0mJihjbGVhclRpbWVvdXQoSVtFXS5pZCksZGVsZXRlIElbRV0pLCFKKXJldHVybiAwO3ZhciBydD1zZXRUaW1lb3V0KCgpPT57ZGVsZXRlIElbRV0sQygoKT0+RihFLEQoKSkpfSxKKTtyZXR1cm4gSVtFXT17aWQ6cnQsdGltZW91dF9tczpKfSwwfSxtPU1hdGguY29zLGI9RT0+e3ZhciBKPWkubGVuZ3RoO3JldHVybiBFPj4+PTAsITF9LHA9RT0+e3Rocm93YGV4aXQoJHtFfSlgfSx5PW5ldyBVaW50OEFycmF5KDEyMyksZz0yNTtnPj0wOy0tZyl5WzQ4K2ddPTUyK2cseVs2NStnXT1nLHlbOTcrZ109MjYrZzt5WzQzXT02Mix5WzQ3XT02Mzt2YXIgVD17ZDpILGM6QSxlOkwsYTptLGY6YixiOnB9O2Z1bmN0aW9uIF8oRSl7UD1FLmksTz1FLmosVT1FLmssUz1FLmwsUj1FLm0sRj1FLm99dmFyIFAsTyxVLFMsUixGO2Z1bmN0aW9uIHZ0KEUpe0UuaCgpfWZ0Lndhc218fE9iamVjdC5kZWZpbmVQcm9wZXJ0eShmdCwid2FzbSIse2dldDooKT0+U3RyaW5nLnJhd2BkeW5FbmNvZGUwMTNiYzU4MzUwYzHCn8OJw7B8QHxPwoAqWMKWAsOYM1J9QMKzw7nDhsO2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ZWludGVybGVhdmVkPVUsdGhpcy5vcHVzX2ZyYW1lX2RlY29kZXJfZGVzdHJveT1TfSksdGhpcyl9ZnVuY3Rpb24gSyhoPXt9KXtLLmVycm9yc3x8T2JqZWN0LmRlZmluZVByb3BlcnRpZXMoSyx7ZXJyb3JzOnt2YWx1ZTpuZXcgTWFwKFtbLTEsIk9QVVNfQkFEX0FSRzogT25lIG9yIG1vcmUgaW52YWxpZC9vdXQgb2YgcmFuZ2UgYXJndW1lbnRzIl0sWy0yLCJPUFVTX0JVRkZFUl9UT09fU01BTEw6IE5vdCBlbm91Z2ggYnl0ZXMgYWxsb2NhdGVkIGluIHRoZSBidWZmZXIiXSxbLTMsIk9QVVNfSU5URVJOQUxfRVJST1I6IEFuIGludGVybmFsIGVycm9yIHdhcyBkZXRlY3RlZCJdLFstNCwiT1BVU19JTlZBTElEX1BBQ0tFVDogVGhlIGNvbXByZXNzZWQgZGF0YSBwYXNzZWQgaXMgY29ycnVwdGVkIl0sWy01LCJPUFVTX1VOSU1QTEVNRU5URUQ6IEludmFsaWQvdW5zdXBwb3J0ZWQgcmVxdWVzdCBudW1iZXIiXSxbLTYsIk9QVVNfSU5WQUxJRF9TVEFURTogQW4gZW5jb2RlciBvciBkZWNvZGVyIHN0cnVjdHVyZSBpcyBpbnZhbGlkIG9yIGFscmVhZHkgZnJlZWQiXSxbLTcsIk9QVVNfQUxMT0NfRkFJTDogTWVtb3J5IGFsbG9jYXRpb24gaGFzIGZhaWxlZCJdXSl9fSksdGhpcy5faW5pdD0oKT0+bmV3IHRoaXMuX1dBU01BdWRpb0RlY29kZXJDb21tb24odGhpcykuaW5zdGFudGlhdGUodGhpcy5fRW1zY3JpcHRlbldBU00sdGhpcy5fbW9kdWxlKS50aGVuKHU9Pnt0aGlzLl9jb21tb249dSx0aGlzLl9pbnB1dEJ5dGVzPTAsdGhpcy5fb3V0cHV0U2FtcGxlcz0wLHRoaXMuX2ZyYW1lTnVtYmVyPTAsdGhpcy5faW5wdXQ9dGhpcy5fY29tbW9uLmFsbG9jYXRlVHlwZWRBcnJheSh0aGlzLl9pbnB1dFNpemUsVWludDhBcnJheSksdGhpcy5fb3V0cHV0PXRoaXMuX2NvbW1vbi5hbGxvY2F0ZVR5cGVkQXJyYXkodGhpcy5fb3V0cHV0Q2hhbm5lbHMqdGhpcy5fb3V0cHV0Q2hhbm5lbFNpemUsRmxvYXQzMkFycmF5KTtsZXQgYz10aGlzLl9jb21tb24uYWxsb2NhdGVUeXBlZEFycmF5KHRoaXMuX2NoYW5uZWxzLFVpbnQ4QXJyYXkpO2MuYnVmLnNldCh0aGlzLl9jaGFubmVsTWFwcGluZ1RhYmxlKSx0aGlzLl9kZWNvZGVyPXRoaXMuX2NvbW1vbi53YXNtLm9wdXNfZnJhbWVfZGVjb2Rlcl9jcmVhdGUodGhpcy5fc2FtcGxlUmF0ZSx0aGlzLl9jaGFubmVscyx0aGlzLl9zdHJlYW1Db3VudCx0aGlzLl9jb3VwbGVkU3RyZWFtQ291bnQsYy5wdHIsdGhpcy5fcHJlU2tpcCx0aGlzLl9mb3JjZVN0ZXJlbyl9KSxPYmplY3QuZGVmaW5lUHJvcGVydHkodGhpcywicmVhZHkiLHtlbnVtZXJhYmxlOiEwLGdldDooKT0+dGhpcy5fcmVhZHl9KSx0aGlzLnJlc2V0PSgpPT4odGhpcy5mcmVlKCksdGhpcy5faW5pdCgpKSx0aGlzLmZyZWU9KCk9Pnt0aGlzLl9jb21tb24uZnJlZSgpLHRoaXMuX2NvbW1vbi53YXNtLm9wdXNfZnJhbWVfZGVjb2Rlcl9kZXN0cm95KHRoaXMuX2RlY29kZXIpLHRoaXMuX2NvbW1vbi53YXNtLmZyZWUodGhpcy5fZGVjb2Rlcil9LHRoaXMuX2RlY29kZT11PT57aWYoISh1IGluc3RhbmNlb2YgVWludDhBcnJheSkpdGhyb3cgRXJyb3IoIkRhdGEgdG8gZGVjb2RlIG11c3QgYmUgVWludDhBcnJheS4gSW5zdGVhZCBnb3QgIit0eXBlb2YgdSk7dGhpcy5faW5wdXQuYnVmLnNldCh1KTtsZXQgYz10aGlzLl9jb21tb24ud2FzbS5vcHVzX2ZyYW1lX2RlY29kZV9mbG9hdF9kZWludGVybGVhdmVkKHRoaXMuX2RlY29kZXIsdGhpcy5faW5wdXQucHRyLHUubGVuZ3RoLHRoaXMuX291dHB1dC5wdHIpLGY7cmV0dXJuIGM8MCYmKGY9ImxpYm9wdXMgIitjKyIgIisoSy5lcnJvcnMuZ2V0KGMpfHwiVW5rbm93biBFcnJvciIpLGNvbnNvbGUuZXJyb3IoZiksYz0wKSx7b3V0cHV0QnVmZmVyOnRoaXMuX2NvbW1vbi5nZXRPdXRwdXRDaGFubmVscyh0aGlzLl9vdXRwdXQuYnVmLHRoaXMuX291dHB1dENoYW5uZWxzLGMpLHNhbXBsZXNEZWNvZGVkOmMsZXJyb3I6Zn19LHRoaXMuZGVjb2RlRnJhbWU9dT0+e2xldCBjPVtdLGY9dGhpcy5fZGVjb2RlKHUpO3JldHVybiBmLmVycm9yJiZ0aGlzLl9jb21tb24uYWRkRXJyb3IoYyxmLmVycm9yLHUubGVuZ3RoLHRoaXMuX2ZyYW1lTnVtYmVyLHRoaXMuX2lucHV0Qnl0ZXMsdGhpcy5fb3V0cHV0U2FtcGxlcyksdGhpcy5fZnJhbWVOdW1iZXIrKyx0aGlzLl9pbnB1dEJ5dGVzKz11Lmxlbmd0aCx0aGlzLl9vdXRwdXRTYW1wbGVzKz1mLnNhbXBsZXNEZWNvZGVkLHRoaXMuX1dBU01BdWRpb0RlY29kZXJDb21tb24uZ2V0RGVjb2RlZEF1ZGlvTXVsdGlDaGFubmVsKGMsW2Yub3V0cHV0QnVmZmVyXSx0aGlzLl9vdXRwdXRDaGFubmVscyxmLnNhbXBsZXNEZWNvZGVkLHRoaXMuX3NhbXBsZVJhdGUpfSx0aGlzLmRlY29kZUZyYW1lcz11PT57bGV0IGM9W10sZj1bXSxkPTAsdz0wO2Zvcig7dzx1Lmxlbmd0aDspe2xldCBNPXVbdysrXSxrPXRoaXMuX2RlY29kZShNKTtjLnB1c2goay5vdXRwdXRCdWZmZXIpLGQrPWsuc2FtcGxlc0RlY29kZWQsay5lcnJvciYmdGhpcy5fY29tbW9uLmFkZEVycm9yKGYsay5lcnJvcixNLmxlbmd0aCx0aGlzLl9mcmFtZU51bWJlcix0aGlzLl9pbnB1dEJ5dGVzLHRoaXMuX291dHB1dFNhbXBsZXMpLHRoaXMuX2ZyYW1lTnVtYmVyKyssdGhpcy5faW5wdXRCeXRlcys9TS5sZW5ndGgsdGhpcy5fb3V0cHV0U2FtcGxlcys9ay5zYW1wbGVzRGVjb2RlZH1yZXR1cm4gdGhpcy5fV0FTTUF1ZGlvRGVjb2RlckNvbW1vbi5nZXREZWNvZGVkQXVkaW9NdWx0aUNoYW5uZWwoZixjLHRoaXMuX291dHB1dENoYW5uZWxzLGQsdGhpcy5fc2FtcGxlUmF0ZSl9LHRoaXMuX2lzV2ViV29ya2VyPUsuaXNXZWJXb3JrZXIsdGhpcy5fV0FTTUF1ZGlvRGVjb2RlckNvbW1vbj1LLldBU01BdWRpb0RlY29kZXJDb21tb258fGosdGhpcy5fRW1zY3JpcHRlbldBU009Sy5FbXNjcmlwdGVuV0FTTXx8ZnQsdGhpcy5fbW9kdWxlPUsubW9kdWxlO2xldCB0PTgsZT11PT50eXBlb2YgdT09Im51bWJlciIscz1oLnNhbXBsZVJhdGUsbj1oLmNoYW5uZWxzLHI9aC5zdHJlYW1Db3VudCxvPWguY291cGxlZFN0cmVhbUNvdW50LGk9aC5jaGFubmVsTWFwcGluZ1RhYmxlLGE9aC5wcmVTa2lwLGw9aC5mb3JjZVN0ZXJlbz8xOjA7aWYobj4yJiYoIWUocil8fCFlKG8pfHwhQXJyYXkuaXNBcnJheShpKSkpdGhyb3cgbmV3IEVycm9yKCJJbnZhbGlkIE9wdXMgRGVjb2RlciBPcHRpb25zIGZvciBtdWx0aWNoYW5uZWwgZGVjb2RpbmcuIik7cmV0dXJuIHRoaXMuX3NhbXBsZVJhdGU9WzhlMywxMmUzLDE2ZTMsMjRlMyw0OGUzXS5pbmNsdWRlcyhzKT9zOjQ4ZTMsdGhpcy5fY2hhbm5lbHM9ZShuKT9uOjIsdGhpcy5fc3RyZWFtQ291bnQ9ZShyKT9yOjEsdGhpcy5fY291cGxlZFN0cmVhbUNvdW50PWUobyk/bzp0aGlzLl9jaGFubmVscy0xLHRoaXMuX2NoYW5uZWxNYXBwaW5nVGFibGU9aXx8KHRoaXMuX2NoYW5uZWxzPT09Mj9bMCwxXTpbMF0pLHRoaXMuX3ByZVNraXA9YXx8MCx0aGlzLl9mb3JjZVN0ZXJlbz1uPD10JiZuIT0yP2w6MCx0aGlzLl9pbnB1dFNpemU9MzJlMyouMTIqdGhpcy5fY2hhbm5lbHMsdGhpcy5fb3V0cHV0Q2hhbm5lbFNpemU9NTc2MCx0aGlzLl9vdXRwdXRDaGFubmVscz10aGlzLl9mb3JjZVN0ZXJlbz8yOnRoaXMuX2NoYW5uZWxzLHRoaXMuX3JlYWR5PXRoaXMuX2luaXQoKSx0aGlzfXZhciBqdD1jbGFzcyBleHRlbmRzIEx0e2NvbnN0cnVjdG9yKHQpe3N1cGVyKHQsIm9wdXMtZGVjb2RlciIsSyxmdCl9YXN5bmMgZGVjb2RlRnJhbWUodCl7cmV0dXJuIHRoaXMucG9zdFRvRGVjb2RlcigiZGVjb2RlRnJhbWUiLHQpfWFzeW5jIGRlY29kZUZyYW1lcyh0KXtyZXR1cm4gdGhpcy5wb3N0VG9EZWNvZGVyKCJkZWNvZGVGcmFtZXMiLHQpfX07ZWUoSywiT3B1c0RlY29kZXIiKTtlZShqdCwiT3B1c0RlY29kZXJXZWJXb3JrZXIiKTt2YXIgVXM9e291dGxpbmU6WzEwLDI5NywyODQsMzg5LDQ1NCwzNjEsMzk3LDM3OSw0MDAsMTUyLDE3NiwxNTAsMTcyLDEzMiwyMzQsMTYyLDU0LDY3XSxsaXBzT3V0Ols2MSw0MCwzNywwLDI2NywyNzAsMjkxLDMyMSwzMTQsMTcsODQsOTFdLGxpcHNJbjpbNzgsODAsODIsMTMsMzEyLDMxMCwzMDgsMzE4LDMxNywxNCw4Nyw4OF0sZXllQTpbMzMsMTYxLDE1OSwxNTcsMTMzLDE1NCwxNDUsMTYzXSxleWVCOlsyNjMsMzg4LDM4NiwzODQsMzYyLDM4MSwzNzQsMzkwXSxicm93QTpbNzAsNjMsMTA1LDY2LDEwN10sYnJvd0I6WzMwMCwyOTMsMzM0LDI5NiwzMzZdLG5vc2U6WzYsMTk1LDQsMiwxMjksMzU4XSxpcmlzOls0NjgsNDczXX0sWT17fSxzZT1bXTtmb3IobGV0W2gsdF1vZiBPYmplY3QuZW50cmllcyhVcykpWVtoXT1bc2UubGVuZ3RoLHNlLmxlbmd0aCt0Lmxlbmd0aF0sc2UucHVzaCguLi50KTt2YXIgYXQ9c2UubGVuZ3RoO3ZhciBodD17ZGF5OiIjMjMzOGM0IixkdXNrOiIjMWIyYTg2IixuaWdodDoiIzEwMTg0MiIsZ29uZToiIzFjMjE0MCIsaW5rOiIjMGIxMDMwIixjbG90aDoiIzdkOTVmZiIsZmFpbnQ6IiM5M2EwZGMiLGhlYXJ0OiIjZmY2YTJiIn0sJHQ9WyIjN2E0MjI2IiwiIzljNWEzMCIsIiNiZDdhNDgiLCIjZGJhNDc0IiwiI2YyY2JhYiJdLFFlPVsic2hvcnQiLCJjdXJscyIsImxvY3MiLCJidW4iLCJsb25nIiwid3JhcCIsIm5vbmUiXSx1dD1NYXRoLlBJKjIsJGU9TWF0aC5QSSooMy1NYXRoLnNxcnQoNSkpLGllPS41Nix6ZT0iIzEyMGQyYyIsTXQ9IiMxMjA4MTIiLEZ0PSIjZmZmMGRhIixCPShoLHQsZSk9PmgrKHQtaCkqZSxuZT1oPT5oWzBdPT09IiMiP1sxLDMsNV0ubWFwKHQ9PnBhcnNlSW50KGguc2xpY2UodCx0KzIpLDE2KSk6aC5tYXRjaCgvXGQrL2cpLm1hcChOdW1iZXIpLHE9KGgsdCxlKT0+e2xldCBzPW5lKGgpLG49bmUodCk7cmV0dXJuYHJnYigke3MubWFwKChyLG8pPT5NYXRoLnJvdW5kKEIocixuW29dLGUpKSkuam9pbigpfSlgfSxYPShoLHQpPT5gcmdiYSgke25lKGgpLmpvaW4oKX0sJHt0fSlgLHF0PW5ldyBGbG9hdDMyQXJyYXkoMCk7ZnVuY3Rpb24gV3MoaCl7aWYocXQubGVuZ3RoPGgqMil7bGV0IHQ9cXQubGVuZ3RoLzIsZT1uZXcgRmxvYXQzMkFycmF5KE1hdGguY2VpbChoKjEuMykqMik7ZS5zZXQocXQpO2ZvcihsZXQgcz10O3M8ZS5sZW5ndGgvMjtzKyspe2xldCBuPWllKk1hdGguc3FydChzKTtlW3MqMl09bipNYXRoLmNvcyhzKiRlKSxlW3MqMisxXT1uKk1hdGguc2luKHMqJGUpfXF0PWV9cmV0dXJuIHF0fXZhciBCdD1udWxsLFZ0PW51bGw7ZnVuY3Rpb24gSnMoaCx0KXtyZXR1cm4hQnR8fEJ0LndpZHRoIT09aHx8QnQuaGVpZ2h0IT09dD8oQnQ9bmV3IEltYWdlRGF0YShoLHQpLFZ0PW5ldyBVaW50MzJBcnJheShCdC5kYXRhLmJ1ZmZlcikpOlZ0LmZpbGwoMCksQnR9ZnVuY3Rpb24ganMoaCx0LGUscyxuLHIsbyl7bGV0IGk9KG4rLjUpKioyLGE9bj4uNT8obi0uNSkqKjI6MCxsPXJ8bzw8MjQsdT1NYXRoLm1pbih0LTEsTWF0aC5mbG9vcihzK24pKSxjPU1hdGgubWF4KDAsTWF0aC5mbG9vcihzLW4pKTtmb3IobGV0IGY9YztmPD11O2YrKyl7bGV0IGQ9ZisuNS1zLHc9aS1kKmQ7aWYodzw9MCljb250aW51ZTtsZXQgTT1NYXRoLnNxcnQodyksaz1NYXRoLm1heCgwLE1hdGguZmxvb3IoZS1NKSksSD1NYXRoLm1pbihoLTEsTWF0aC5mbG9vcihlK00pKTtmb3IobGV0IEE9ayxJPWYqaCtrO0E8PUg7QSsrLEkrKyl7bGV0IEM9QSsuNS1lLEQ9QypDK2QqZDtpZihEPj1pKWNvbnRpbnVlO2lmKEQ8YSl7VnRbSV09bDtjb250aW51ZX1sZXQgTD0obisuNS1NYXRoLnNxcnQoRCkpKm8qKG48LjU/bioyOjEpfDA7TD5WdFtJXT4+PjI0JiYoVnRbSV09cnxMPDwyNCl9fX1mdW5jdGlvbiBRKGgsdCxlPSExLHM9ITApe2xldCBuPXQubGVuZ3RoLHI9bz0+ZT90WyhvK24pJW5dOnRbTWF0aC5tYXgoMCxNYXRoLm1pbihuLTEsbykpXTtzJiZoLm1vdmVUbyh0WzBdWzBdLHRbMF1bMV0pO2ZvcihsZXQgbz0wO288KGU/bjpuLTEpO28rKyl7bGV0IGk9cihvLTEpLGE9cihvKSxsPXIobysxKSx1PXIobysyKTtoLmJlemllckN1cnZlVG8oYVswXSsobFswXS1pWzBdKS82LGFbMV0rKGxbMV0taVsxXSkvNixsWzBdLSh1WzBdLWFbMF0pLzYsbFsxXS0odVsxXS1hWzFdKS82LGxbMF0sbFsxXSl9ZSYmaC5jbG9zZVBhdGgoKX12YXIgWj1jbGFzc3twb2ludHM9bnVsbDtob21lPW51bGw7Z2xpZGU9MDtvbkZhY2U9bnVsbDt2aWRlbz0hMTtjaGVzdD0wO2ZhZGU9e2ZlYXR1cmVzOjAsYm9keTowLGhlYXJ0OjAsYmlnOjAsZGltOjB9O3NlYXQ9bnVsbDtmbG9vcj1bLjg0LDEuMDJdO2JheT1udWxsO3F1aWV0PSExO2NhbG09ITE7Y29uc3RydWN0b3IodD17fSl7dGhpcy5sb29rPXtoYWlyOiJzaG9ydCIsc2tpbjoxLGdsYXNzZXM6ITEsYmVhcmQ6ITEsLi4udH19dXBkYXRlKHQsZSl7aWYodGhpcy5wb3N0ZXI9ITEsdC5mYWNlKXt0aGlzLnBvaW50cz10LmZhY2U7bGV0IG89SWUodC5mYWNlKSxpPXRoaXMuaG9tZT8xLU1hdGguZXhwKC1lLzRlMyk6MTt0aGlzLmhvbWU/Pz17eDpvLngseTpvLnksaDpvLmgsYnJvdzpvLmJyb3d9O2ZvcihsZXQgYSBvZlsieCIsInkiLCJoIiwiYnJvdyJdKXRoaXMuaG9tZVthXT1CKHRoaXMuaG9tZVthXSxvW2FdLGkpfXQuYnJlYXRoIT09bnVsbCYmKHRoaXMuY2hlc3QrPSh0LmJyZWF0aC10aGlzLmNoZXN0KSooMS1NYXRoLmV4cCgtZS8xNDApKSk7bGV0IHM9dC5sZXZlbD09PSJhd2F5Inx8dC5sZXZlbD09PSJzaWxlbnQifHx0LmxldmVsPT09IndhaXRpbmciO3N8fCh0aGlzLmtlcHQ9dC5sZXZlbCk7bGV0IG49cz90aGlzLmtlcHQ6dC5sZXZlbCxyPXtmZWF0dXJlczpuPT09ImZhY2UiPzE6MCxib2R5Om49PT0iZmFjZSJ8fG49PT0iYnJlYXRoIj8xOjAsaGVhcnQ6dC5oZWFydEtub3duPzE6MCxiaWc6bj09PSJwdWxzZSI/MTowLGRpbTpzPzE6dC5oZWxkPy41OjB9O2ZvcihsZXQgbyBpbiByKXtsZXQgaT1yW29dLXRoaXMuZmFkZVtvXSxhPWUvNzAwO3RoaXMuZmFkZVtvXT1NYXRoLmFicyhpKTw9YT9yW29dOnRoaXMuZmFkZVtvXStNYXRoLnNpZ24oaSkqYX10aGlzLmJlYXQ9dC5iZWF0LHRoaXMuZ2xpZGU9TWF0aC5tYXgoMCxNYXRoLm1pbigxLHRoaXMuZ2xpZGUrKHRoaXMudmlkZW8/ZTotZSkvOTAwKSl9bWlkZGxlKHQpe3JldHVybiBJZSh0KS54fXNldHRsZWQodCxlKXtyZXR1cm4gdGhpcy5zZWF0Py4odCxlKT8/e1M6TWF0aC5taW4oZSouNDMsdCouNjYpLG94OnQqLjUsb3k6ZSouNDF9fWFuY2hvcih0LGUpe2xldCBzPXRoaXMuc2V0dGxlZCh0LGUpLG49dGhpcy5vbkZhY2Uscj1ldCh0aGlzLmdsaWRlKTtyZXR1cm4hbnx8IXI/czp7UzpCKHMuUyxuLlMsciksb3g6QihzLm94LG4ub3gsciksb3k6QihzLm95LG4ub3kscil9fXBvc2UodD0hMCl7dGhpcy5wb3N0ZXI9ITAsdGhpcy5wb2ludHM9WWUoKSx0aGlzLmhvbWU9bnVsbCx0aGlzLmNoZXN0PS4zLHRoaXMuYmVhdD1udWxsLHRoaXMuZmFkZT17ZmVhdHVyZXM6MCxib2R5OjEsaGVhcnQ6MCxiaWc6MCxkaW06dD8wOjF9fXNjZW5lKCl7bGV0e2ZlYXR1cmVzOnQsYmlnOmUsZGltOnN9PXRoaXMuZmFkZSxuPXRoaXMucG9zdGVyPzE6ZXQodCk7cmV0dXJue3NreTpxKHEocShodC5kdXNrLGh0LmRheSxuKSxodC5uaWdodCxldChlKSksaHQuZ29uZSxldChzKSouOTIpfX1kcmF3KHQsZSxzKXtsZXR7ZmVhdHVyZXM6bixiaWc6cixkaW06byxib2R5Oml9PXRoaXMuZmFkZSxhPWV0KG4pLGw9ZXQociksdT1ldChvKSxjPXRoaXMuYmVhdCxmPWM/P251bGwsZD1mPT09bnVsbD8wOmY8OTA/Zi85MDpNYXRoLm1heCgwLDEtKGYtOTApLzMzMCkqKjIse1M6d309dGhpcy5hbmNob3IoZSxzKSxNPWYhPT1udWxsJiZmPDcyMCYmIXRoaXMuY2FsbSYmdTwuNCYmbDwuNT9mOm51bGwsaz1bZSxzLHRoaXMucG9pbnRzPy5bMF0sdGhpcy5wb2ludHM/LlszN10sdGhpcy5wb2ludHM/LlsxNTBdLHRoaXMuY2hlc3QudG9GaXhlZCgzKSxhLGwsdSxpLHRoaXMuZmFkZS5oZWFydCxkLE0sdyx0aGlzLmdsaWRlLEpTT04uc3RyaW5naWZ5KHRoaXMubG9vayldLmpvaW4oKTtpZihrPT09dGhpcy5kcmF3bilyZXR1cm47dGhpcy5kcmF3bj1rLHQuY2xlYXJSZWN0KDAsMCxlLHMpLCF0aGlzLnBvaW50cyYmaT4wJiYodGhpcy5wb2ludHM9WWUoKSk7bGV0IEg9TWF0aC5tYXgoMS43LHcvNjYpLEE9dGhpcy5jYWxtPzMuNDpCKDMuNCwxLGEpLEk9KHRoaXMuY2FsbSYmYT4wP0g6SCpBKSoodGhpcy5jYWxtPzE6OSoqbCksQz1ldChpKSooMS1sKSoqKHRoaXMuY2FsbT8xOjMpO2lmKHRoaXMucG9pbnRzKXtsZXQgRD10aGlzLnBsYWNlKGUscyx3KSxMPXRoaXMudHJ1bmsoRCk7dGhpcy5zcG90PVtMLngrdyouMjcqTC53aWRlLEwuc3krdyouMl0sQz4wJiZ0aGlzLmRvdHModCxlLHMsdyxELHtmaW5lOkgscGl0Y2g6SSxzaG93bjpDLGY6YSxkOnUscmlwcGxlOk19KX10aGlzLmhlYXJ0KHQsZSxzLHcse2ZpbmU6SCxmOmEsazpsLGQ6dSxwdXNoOmR9KX1kb3RzKHQsZSxzLG4scix7ZmluZTpvLHBpdGNoOmksc2hvd246YSxmOmwsZDp1LHJpcHBsZTpjfSl7bGV0IGY9MS8oTWF0aC5taW4oaSxvKjQpKi42KSxkPXRoaXMuc21hbGw/Pz1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJjYW52YXMiKSx3PU1hdGguY2VpbChlKmYpLE09TWF0aC5jZWlsKHMqZik7KGQud2lkdGghPT13fHxkLmhlaWdodCE9PU0pJiYoZC53aWR0aD13LGQuaGVpZ2h0PU0pO2xldCBrPWQuZ2V0Q29udGV4dCgiMmQiLHt3aWxsUmVhZEZyZXF1ZW50bHk6ITB9KTtrLnNldFRyYW5zZm9ybSgxLDAsMCwxLDAsMCksay5jbGVhclJlY3QoMCwwLHcsTSksay5zZXRUcmFuc2Zvcm0oZiwwLDAsZiwwLDApLHRoaXMucGFpbnQoayxyLGUscyxsKTtsZXQgSD1rLmdldEltYWdlRGF0YSgwLDAsdyxNKS5kYXRhLFtBLEldPXRoaXMuc3BvdCxbQyxEXT10aGlzLmZsb29yLm1hcChpdD0+aXQqcyksTD10LmdldFRyYW5zZm9ybSgpLmEsbT1NYXRoLm1heCgwLHIub3gtbioxLjQ1KSxiPU1hdGgubWluKGUsci5veCtuKjEuNDUpLHA9TWF0aC5tYXgoMCxyLm95LW4qMS40KSx5PU1hdGgubWluKHMsRCksZz1NYXRoLmNlaWwoKGItbSkqTCksVD1NYXRoLmNlaWwoKHktcCkqTCk7aWYoZzwxfHxUPDEpcmV0dXJuO2xldCBfPU1hdGgucm91bmQobSpMKSxQPU1hdGgucm91bmQocCpMKSxPPUpzKGcsVCksVT1NYXRoLmh5cG90KE1hdGgubWF4KEEtbSxiLUEpLE1hdGgubWF4KEktcCx5LUkpKS8oaSppZSksUz1NYXRoLm1pbig5ZTQsVSpVfDApLFI9V3MoUykse2JheTpGfT10aGlzLFt2dCxYdCxFXT1uZShodC5mYWludCksSj1jPT09bnVsbD8wOmMvNzIwKm4qMS41LHJ0PWM9PT1udWxsPzA6KDEtYy83MjApKi41LGN0PW4qLjEzLHB0PU1hdGgubWluKDEsdSoxLjEpLF90PWEqMjU1fDA7Zm9yKGxldCBpdD0xO2l0PFM7aXQrKyl7bGV0IEV0PUErUltpdCoyXSppLG10PUkrUltpdCoyKzFdKmk7aWYoRXQ8bS1pfHxtdDxwLWl8fEV0PmIraXx8bXQ+eSljb250aW51ZTtsZXQgWnQ9KE1hdGgubWluKE0tMSxNYXRoLm1heCgwLG10KmZ8MCkpKncrTWF0aC5taW4ody0xLE1hdGgubWF4KDAsRXQqZnwwKSkpKjQsT2U9SFtadCszXS8yNTU7aWYoT2U8LjEyKWNvbnRpbnVlO2xldCBTdD1IW1p0XSxVdD1IW1p0KzFdLEN0PUhbWnQrMl0sdGU9TWF0aC5tYXgoU3QsVXQsQ3QpLzI1NSxIZT1NYXRoLm1heCgwLE1hdGgubWluKDEsKHRlLS4zKS8uMTYpKSx2ZT1CKDEsLjkyL01hdGgubWF4KC4zLHRlKSwuNDIqSGUpLGd0PWkqaWUqQiguOTQtdGUqLjgsdGUqKi41NSxIZSkqTWF0aC5taW4oMSxPZSoxLjQpO2lmKFN0Kj12ZSxVdCo9dmUsQ3QqPXZlLFN0PkN0KjEuMTImJihndD1NYXRoLm1heChndCxpKmllKi44NCkpLG10PkMmJihndCo9TWF0aC5tYXgoMCwxLShtdC1DKS8oRC1DKSkpLEYmJihndCo9TWF0aC5taW4oMSxNYXRoLmh5cG90KE1hdGgubWF4KDAsRi54LUV0KSxNYXRoLm1heCgwLEYueS1tdCkpLyhuKi4zNCkpKSxKKXtsZXQgRHQ9TWF0aC5hYnMoTWF0aC5oeXBvdChFdC1BLG10LUkpLUopO0R0PGN0JiYoZ3QqPTErcnQqKDEtRHQvY3QpKX1pZihwdCl7bGV0IER0PXB0KkhlO2d0Kj1CKDEsLjU4LHB0KSxTdD1CKFN0LHZ0LER0KSxVdD1CKFV0LFh0LER0KSxDdD1CKEN0LEUsRHQpfWd0Pi4yJiZqcyhnLFQsRXQqTC1fLG10KkwtUCxndCpMLE1hdGgubWluKDI1NSxDdCk8PDE2fE1hdGgubWluKDI1NSxVdCk8PDh8TWF0aC5taW4oMjU1LFN0KSxfdCl9dC5wdXRJbWFnZURhdGEoTyxfLFApfWhlYXJ0KHQsZSxzLG4se2ZpbmU6cixmOm8sazppLGQ6YSxwdXNoOmx9KXtsZXR7aGVhcnQ6dSxiaWc6Yyxib2R5OmZ9PXRoaXMuZmFkZTtpZih0aGlzLnBvc3Rlcnx8IWMmJiFmKXJldHVybjtsZXQgZD10aGlzLnNwb3Q/P1tlLzIscyouNDFdLHc9dGhpcy5zZXR0bGVkKGUscyksTT1CKGRbMF0sdy5veCxpKSxrPUIoZFsxXSx3Lmh5Pz93Lm95LGkpLEg9TWF0aC5tYXgoMy41LEIobiouMDg1LG4qLjA1LG8pKSxBPUIoSCxNYXRoLm1pbihuKi40MyxlKi4yOSksaSkqKDErbCpCKC40NSwuMTIsaSkpLEk9ZXQodSkqKDEtYSk7aWYodC5nbG9iYWxBbHBoYT10aGlzLnF1aWV0P2k6TWF0aC5tYXgoZXQoZiksaSksdGhpcy5xdWlldCYmYTwxKXJldHVybiB0LmJlZ2luUGF0aCgpLHQuYXJjKE0sayxBLDAsdXQpLHQuZmlsbFN0eWxlPXEoaHQuY2xvdGgsdGhpcy5zY2VuZSgpLnNreSxhKSx0LmZpbGwoKSx2b2lkKHQuZ2xvYmFsQWxwaGE9MSk7aWYoaTwxJiZvPjAmJih0LmJlZ2luUGF0aCgpLHQuYXJjKE0sayxBK3IqLjksMCx1dCksdC5maWxsU3R5bGU9dGhpcy5zY2VuZSgpLnNreSx0LmZpbGwoKSksSTwxKXtsZXQgQz1NYXRoLm1heCgxLjIsQSouMDcpO3QuYmVnaW5QYXRoKCksdC5hcmMoTSxrLEEtQy8yLDAsdXQpLHQuc3Ryb2tlU3R5bGU9aHQuZmFpbnQsdC5saW5lV2lkdGg9QyxpPDEmJih0LmZpbGxTdHlsZT10aGlzLnNjZW5lKCkuc2t5LHQuZmlsbCgpKSx0LnN0cm9rZSgpfUk+MCYmKHQuYmVnaW5QYXRoKCksdC5hcmMoTSxrLEEsMCx1dCksdC5nbG9iYWxBbHBoYSo9SSx0LmZpbGxTdHlsZT1odC5oZWFydCx0LmZpbGwoKSksdC5nbG9iYWxBbHBoYT0xfXBsYWNlKHQsZSxzKXtsZXQgbj10aGlzLmhvbWU/P0llKHRoaXMucG9pbnRzKSxyPXMvbi5oLG89ZXQodGhpcy5jaGVzdCkse294Omksb3k6YX09dGhpcy5hbmNob3IodCxlKSxsPVtdO2ZvcihsZXQgZz0wO2c8YXQ7ZysrKWwucHVzaChbaSsodGhpcy5wb2ludHNbZyoyXS1uLngpKnIsYSsodGhpcy5wb2ludHNbZyoyKzFdLW4ueSkqcl0pO2xldCB1PWc9Pmwuc2xpY2UoLi4uWVtnXSksYz11KCJvdXRsaW5lIiksZj1jWzBdLGQ9Y1s5XSx3PWNbNF0sTT1jWzE0XSxrPVsoZlswXStkWzBdKS8yLChmWzFdK2RbMV0pLzJdLEg9TWF0aC5oeXBvdChmWzBdLWRbMF0sZlsxXS1kWzFdKS8yLEE9TWF0aC5hdGFuMihmWzBdLWRbMF0sZFsxXS1mWzFdKSxJPXMqLjQwNSxDPXUoIm5vc2UiKVsyXSxEPSgoQ1swXS1NWzBdKS9NYXRoLm1heCgxLHdbMF0tTVswXSktLjUpKjIsTD1NYXRoLmNvcyhBKSxtPU1hdGguc2luKEEpLGI9cyouNSxwPU1hdGgubWluKC4zLE1hdGgubWF4KDAsKHRoaXMuaG9tZT8uYnJvdz8/LjUpKy4yLS44KSk7cmV0dXJue1M6cyxwOmwscGFydDp1LG86YyxtaWQ6ayxoaWdoOkgsbGVhbjpBLHR1cm46RCxhdDooZyxULF89MCk9PntUPi41JiYoVCs9cCpNYXRoLm1pbigxLChULS41KS8uMjUpKTtsZXQgUD1nKkkqKDEtTWF0aC5hYnMoRCkqLjEpLV8qRCpJKi41NSxPPS1UKmI7cmV0dXJuW2tbMF0rUCpMLU8qbSxrWzFdK1AqbStPKkxdfSxjaGluOmQsYnJlYXRoOm8sb3g6aSxveTphLHdpZGU6SX19dHJ1bmsodCl7bGV0e1M6ZSxicmVhdGg6cyxveDpuLG95OnJ9PXQsbz1CKDEuNCwxLGV0KHRoaXMuZmFkZS5mZWF0dXJlcykpLGk9cyplKi4wODUqbyxhPTErcyouMDYqbztyZXR1cm57eDpCKG4sdC5taWRbMF0sLjgpLG55OnIrZSouNjY1LWkqLjQ1LHN5OnIrZSouODgtaSxzaWRlOmUqLjg0KmEsbnc6ZSouMix3aWRlOmF9fXBhaW50KHQsZSxzLG4scil7bGV0e1M6byxhdDppLG86YSxsZWFuOmwsY2hpbjp1fT1lLGM9JHRbdGhpcy5sb29rLnNraW5dPz8kdFsxXTt0aGlzLmx3PU1hdGgubWF4KDIsbyouMDE5KSx0LmxpbmVDYXA9dC5saW5lSm9pbj0icm91bmQiLHRoaXMuc2tpbj1jLHRoaXMubGl0PXEoYywiI2ZmZTBiZCIsLjQ1KSx0aGlzLmRlZXA9cShjLE10LC43KSx0aGlzLmluaz16ZSx0aGlzLnNoZWVuPSIjN2Y4NmZmIjtsZXQgZj0oZCx3LE0sayxILEE9MSxJPWwpPT57dC5zYXZlKCksdC50cmFuc2xhdGUoZCx3KSx0LnJvdGF0ZShJKSx0LnNjYWxlKDEsQSk7bGV0IEM9dC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLDAsMCwwLDAsTSk7Qy5hZGRDb2xvclN0b3AoMCxYKGssSCkpLEMuYWRkQ29sb3JTdG9wKC41LFgoayxIKi41NSkpLEMuYWRkQ29sb3JTdG9wKDEsWChrLDApKSx0LmZpbGxTdHlsZT1DLHQuZmlsbFJlY3QoLU0sLU0sMipNLDIqTSksdC5yZXN0b3JlKCl9O3RoaXMuYmFja0hhaXIodCxlKSx0aGlzLm5lY2sodCxlLHIsZiksdGhpcy50b3Jzbyh0LGUsbixmKSx0aGlzLmhlYWQodCxlLHIsZiksdGhpcy5mcm9udEhhaXIodCxlLGYpLHI+MCYmKHQuZ2xvYmFsQWxwaGE9cix0aGlzLmJyb3dzKHQsZSksdC5nbG9iYWxBbHBoYT0xKSx0aGlzLmxvb2suZ2xhc3NlcyYmcj4wJiYodC5nbG9iYWxBbHBoYT1yLHRoaXMuZ2xhc3Nlcyh0LGUpLHQuZ2xvYmFsQWxwaGE9MSl9ZmlsbCh0LGUpe3QuZmlsbFN0eWxlPWUsdC5maWxsKCl9c2hhcGUodCxlLHMpe3QuYmVnaW5QYXRoKCksUSh0LGUsITApLHRoaXMuZmlsbCh0LHMpfWxpbmUodCxlLHMsbil7dC5iZWdpblBhdGgoKSxRKHQsZSksdC5saW5lV2lkdGg9cyx0LnN0cm9rZVN0eWxlPW4sdC5zdHJva2UoKX1icnVzaCh0LGUscyxuPXRoaXMuaW5rLHI9LjI1LG89LjI1KXtsZXQgaT1lLmxlbmd0aCxhPVtdLGw9W107ZS5mb3JFYWNoKChbdSxjXSxmKT0+e2xldCBkPWVbTWF0aC5tYXgoMCxmLTEpXSx3PWVbTWF0aC5taW4oaS0xLGYrMSldLE09TWF0aC5oeXBvdCh3WzBdLWRbMF0sd1sxXS1kWzFdKXx8MSxrPWYvKGktMSksSD10aGlzLmx3KnMqLjUqQihrPC41P3I6bywxLE1hdGguc2luKGsqTWF0aC5QSSkpLEE9LSh3WzFdLWRbMV0pL00qSCxJPSh3WzBdLWRbMF0pL00qSDthLnB1c2goW3UrQSxjK0ldKSxsLnVuc2hpZnQoW3UtQSxjLUldKX0pLHRoaXMuc2hhcGUodCxbLi4uYSwuLi5sXSxuKX1uZWNrKHQsZSxzLG4pe2xldHtTOnIsb3k6byxjaGluOml9PWUse3g6YX09dGhpcy50cnVuayhlKSxsPShlLm1pZFswXSthKS8yLHU9ciouMTksYz1vK3IqLjg2O3Quc2F2ZSgpLHQuYmVnaW5QYXRoKCksUSh0LFtbbC11LG8rciouMl0sW2EtdSxvK3IqLjUyXSxbYS11KjEuNixjXSxbYSt1KjEuNixjXSxbYSt1LG8rciouNTJdLFtsK3UsbytyKi4yXV0sITApLHRoaXMuZmlsbCh0LHEodGhpcy5za2luLHRoaXMuZGVlcCwuMjUpKSx0LmNsaXAoKSxuKGEtciouMTMsbytyKi42OCxyKi4yLHRoaXMubGl0LC43LDEuMiksbihhK3IqLjIsbytyKi42LHIqLjIyLE10LC43LDEuNiksbihpWzBdK3IqLjA2LGlbMV0sciouMzQsTXQsQiguNiwxLHMpLC42MiksdC5yZXN0b3JlKCl9dG9yc28odCxlLHMsbil7bGV0e1M6cixicmVhdGg6b309ZSx7eDppLG55OmEsc3k6bCxzaWRlOnUsbnc6Yyx3aWRlOmZ9PXRoaXMudHJ1bmsoZSksZD1odC5jbG90aCx3PVtbaS1jKjEuMyxhK3IqLjAwNF0sW2ktYyoxLjYyLGErciouMDA2XSxbaS1yKi41KmYsbC1yKi4wNzVdLFtpLXUqLjkyLGwrciouMDZdLFtpLXUqMS4wOCxsK3IqLjQyXSxbaS11KjEuMTYsbCtyXSxbaS11KjEuMixzKzgwXV0sTT13Lm1hcCgoW0EsSV0pPT5bMippLUEsSV0pLnJldmVyc2UoKSxrPVtbaStjKjEuMyxhK3IqLjAwNF0sW2krYyouOTgsYStyKi4xMl0sW2ksYStyKi4xNzhdLFtpLWMqLjk4LGErciouMTJdLFtpLWMqMS4zLGErciouMDA0XV07dC5zYXZlKCksdC5iZWdpblBhdGgoKSxRKHQsdyksdC5saW5lVG8oLi4uTVswXSksUSh0LE0sITEsITEpLFEodCxrLCExLCExKSx0LmNsb3NlUGF0aCgpO2xldCBIPXQuY3JlYXRlTGluZWFyR3JhZGllbnQoaS11LGwsaSt1LGwrciouNSk7SC5hZGRDb2xvclN0b3AoMCxkKSxILmFkZENvbG9yU3RvcCguNSxxKGQsIiMwMDAwMDAiLC40MikpLEguYWRkQ29sb3JTdG9wKDEscShkLCIjMDAwMDAwIiwuOCkpLHRoaXMuZmlsbCh0LEgpLHQuY2xpcCgpLG4oaS1yKi41LGwrciouMSxyKi41LCIjZTRlOWZmIiwuNStvKi4zLC42LDApLG4oaS1yKi4xOCxsK3IqLjQyLHIqLjM2LCIjZTRlOWZmIiwuMTIrbyouNDUsMSwwKSxuKGkrciouMDIsbCtyKi41LHIqLjE0LCIjMDAwMDAwIiwuMywyLjQsMCksbihpK3IqLjYyLGwtciouMDIsciouMjQsIiNlNGU5ZmYiLC4zNSwuNSwuMyksdC5yZXN0b3JlKCksdGhpcy5saW5lKHQsay5tYXAoKFtBLEldKT0+W0IoaSxBLDEuMTMpLEkrciouMDI2XSksciouMDIsIiNjZGQ2ZmYiKX1oZWFkKHQsZSxzLG4pe2xldHthdDpyLG8sUzppLHBhcnQ6YSx0dXJuOmwsY2hpbjp1fT1lLHtza2luOmMsbGl0OmYsZGVlcDpkfT10aGlzLHc9KEEsSSxDLEQsTCxtPTEpPT5uKC4uLnIoQSxJKSxpKkMsRCxMLG0pO2ZvcihsZXQgQSBvZlstMSwxXSl7bGV0IEk9bT0+W0IobVswXSxlLm1pZFswXSwuMyksQihtWzFdLGUubWlkWzFdLC4xKV0sW0MsRF09QT4wP1tvWzNdLG9bNV1dOltvWzE1XSxvWzEzXV0sTD1BPDA7dGhpcy5zaGFwZSh0LFtJKEMpLC4uLltbMS4wNywuMjcsLjZdLFsxLjEyLC4xLC42Ml0sWzEuMDUsLS4xLC41OF0sWy45NSwtLjE1LC41XV0ubWFwKChbbSxiLHBdKT0+cihBKm0sYixwKSksSShEKV0sTD9xKGMsZiwuMjUpOnEoYyxkLC41NSkpLHRoaXMubGluZSh0LFtbMSwuMTgsLjU1XSxbMS4wNiwuMTQsLjU4XSxbMS4wMywwLC41Nl1dLm1hcCgoW20sYixwXSk9PnIoQSptLGIscCkpLGkqLjAxNixkKX1sZXQgTT1vLnNsaWNlKDMsMTYpLGs9W1stLjg2LC44NCwuMjVdLFstLjUsMS4xMiwuNF0sWzAsMS4yLC40NV0sWy41LDEuMTIsLjRdLFsuODYsLjg0LC4yNV1dLm1hcChBPT5yKC4uLkEpKTt0LnNhdmUoKSx0LmJlZ2luUGF0aCgpLFEodCxbLi4uTSwuLi5rXSwhMCk7bGV0IEg9dC5jcmVhdGVMaW5lYXJHcmFkaWVudCguLi5yKC0xLC40NSksLi4ucigxLC0uMTUpKTtpZihILmFkZENvbG9yU3RvcCgwLHEoYyxmLC43NSkpLEguYWRkQ29sb3JTdG9wKC4zNixxKGMsZiwuMykpLEguYWRkQ29sb3JTdG9wKC43MixxKGMsZCwuMzUpKSxILmFkZENvbG9yU3RvcCgxLHEoYyxkLC44MikpLHRoaXMuZmlsbCh0LEgpLHQuY2xpcCgpLHcoLS4yNCwuNjIsLjMsRnQsLjUsLjYpLHcoLS41LC0uMTQsLjE5LEZ0LC40Ky4yKnMsLjc1KSx3KC41LC0uMTIsLjE2LGYsLjUsLjc1KSx0aGlzLmxvb2suYmVhcmQmJnRoaXMuYmVhcmQodCxlLHMsbikscz4wKXt0Lmdsb2JhbEFscGhhPXM7bGV0IEE9YSgibm9zZSIpLFtJLCxDLERdPUEsTD1bImV5ZUEiLCJleWVCIl0ubWFwKGEpLG09cD0+WyhwWzBdWzBdK3BbNF1bMF0pLzIsKHBbMF1bMV0rcFs0XVsxXSkvMl0sYj1hKCJsaXBzT3V0Iik7TC5mb3JFYWNoKChwLHkpPT57bGV0W2csVF09bShwKTtuKGcraSooeT8tLjAzOi4wMyksVC1pKi4wMzUsaSouMTMsZCx5Py44Oi42MiwuNTUpLG4oZyxUK2kqLjA3NSxpKi4xLGYseT8uMjU6LjUsLjQpfSksdGhpcy5zaGFwZSh0LFtJLEFbMV0sQyxBWzVdLFtCKElbMF0sTFsxXVs0XVswXSwuOCksSVsxXStpKi4wM11dLFgoZCwuMykpLHRoaXMubGluZSh0LFtJLEFbMV0sQ10ubWFwKChbcCx5XSk9PltwLWkqLjAxMix5XSksaSouMDMsWChGdCwuNDIpKSxuKENbMF0taSouMDEyLENbMV0saSouMDU1LEZ0LC44NSksbihEWzBdLERbMV0raSouMDIyLGkqLjExLGQsLjk1LC4zNik7Zm9yKGxldCBwIG9mWzQsNV0pbihCKEFbcF1bMF0sRFswXSwuNCksRFsxXStpKi4wMDIsaSouMDMsTXQsMSwuNzUpO24oYls5XVswXSxiWzldWzFdK2kqLjAzLGkqLjEsZCwuOCwuNCksdGhpcy5sb29rLmJlYXJkfHxuKHVbMF0taSouMDMsdVsxXS1pKi4wNyxpKi4xLGYsLjcsLjcpO2ZvcihsZXRbcCx5XW9mW1swLC0xXSxbNiwxXV0pbihiW3BdWzBdK3kqaSouMDMsYltwXVsxXS1pKi4wMixpKi4wNTUsZCwuNiwxLjQpO3RoaXMubW91dGgodCxiLGEoImxpcHNJbiIpLGkpLEwuZm9yRWFjaCgocCx5KT0+dGhpcy5leWUodCxwLGEoImlyaXMiKVt5XSxpLHkpKSx0Lmdsb2JhbEFscGhhPTF9dC5yZXN0b3JlKCl9YmVhcmQodCxlLHMsbil7bGV0e286cixwYXJ0Om8sUzppLGF0OmEsY2hpbjpsLG1pZDp1fT1lLGM9bygibGlwc091dCIpLGY9bygibm9zZSIpWzNdLGQ9W0IoZlswXSxjWzNdWzBdLC41KSxCKGZbMV0sY1szXVsxXSwuNSldLHc9KE0sayxIKT0+YShNKmssSCwuMSk7dC5zYXZlKCksdC5iZWdpblBhdGgoKSxRKHQsWy4uLnIuc2xpY2UoNCwxNSkubWFwKChbTSxrXSk9PltCKHVbMF0sTSwxLjA1KSxCKHVbMV0saywxLjA1KV0pLHcoLTEsLjk1LDApLHcoLTEsLjgsLS4zNCksW2NbMF1bMF0taSouMDM1LGNbMF1bMV0taSouMDNdLFtjWzFdWzBdLEIoY1sxXVsxXSxkWzFdLC44KV0sZCxbY1s1XVswXSxCKGNbNV1bMV0sZFsxXSwuOCldLFtjWzZdWzBdK2kqLjAzNSxjWzZdWzFdLWkqLjAzXSx3KDEsLjgsLS4zNCksdygxLC45NSwwKV0sITApLHRoaXMuZmlsbCh0LHEodGhpcy5za2luLHplLEIoLjUsLjg2LHMpKSksdC5jbGlwKCksbiguLi5hKC0uNywtLjYpLGkqLjEzLHRoaXMuc2hlZW4sLjM0LDEuNSwuNSksbihsWzBdLWkqLjEsbFsxXS1pKi4wNSxpKi4xMyx0aGlzLnNoZWVuLC4zNCwuNSksdC5yZXN0b3JlKCl9YnJvd3ModCx7UzplLHBhcnQ6c30pe2ZvcihsZXQgbiBvZlsiYnJvd0EiLCJicm93QiJdKXRoaXMuYnJ1c2godCxzKG4pLm1hcCgoW3Isb10pPT5bcixvLWUqLjAxNF0pLDIuMyxNdCwuMywuOCl9ZXllKHQsZSxzLG4scil7bGV0IG89KGVbMF1bMF0rZVs0XVswXSkvMixpPShlWzBdWzFdK2VbNF1bMV0pLzIsYT0oTWF0aC5oeXBvdChlWzFdWzBdLWVbN11bMF0sZVsxXVsxXS1lWzddWzFdKStNYXRoLmh5cG90KGVbMl1bMF0tZVs2XVswXSxlWzJdWzFdLWVbNl1bMV0pK01hdGguaHlwb3QoZVszXVswXS1lWzVdWzBdLGVbM11bMV0tZVs1XVsxXSkpLzMvKE1hdGguaHlwb3QoZVs0XVswXS1lWzBdWzBdLGVbNF1bMV0tZVswXVsxXSl8fDEpLGw9MS41NSsuOTUqTWF0aC5tYXgoMCxNYXRoLm1pbigxLChhLS4wOCkvLjA1KSkqTWF0aC5tYXgoMCxNYXRoLm1pbigxLCguMy1hKS8uMTQpKTtlPWUubWFwKChbRCxMXSk9PltvKyhELW8pKjEuMzIsaSsoTC1pKSpsXSk7bGV0W3UsYyxmLGQsdyxNLGssSF09ZSxBPU1hdGguaHlwb3Qod1swXS11WzBdLHdbMV0tdVsxXSksST0oTWF0aC5oeXBvdChjWzBdLUhbMF0sY1sxXS1IWzFdKStNYXRoLmh5cG90KGZbMF0ta1swXSxmWzFdLWtbMV0pK01hdGguaHlwb3QoZFswXS1NWzBdLGRbMV0tTVsxXSkpLzM7aWYoTWF0aC5tYXgoMCxNYXRoLm1pbigxLChJL0EtLjA5KS8uMikpPi4wNil7dC5zYXZlKCksdC5iZWdpblBhdGgoKSxRKHQsW3UsYyxmLGQsdyxNLGssSF0sITApLHRoaXMuZmlsbCh0LHI/IiNkY2Q2ZWEiOiIjZmZmZmZmIiksdC5jbGlwKCk7bGV0IEQ9biouMDM3LEw9bysoc1swXS1vKSoxLjE1LG09aSsoc1sxXS1pKSoxLjEtbiouMDA0O3QuYmVnaW5QYXRoKCksdC5hcmMoTCxtLEQsMCx1dCksdGhpcy5maWxsKHQsIiMwNzAzMGEiKSx0LnJlc3RvcmUoKSx0aGlzLmxpbmUodCxbdSxjLGYsZCx3XSxuKi4wMTksIiMwNzAzMGEiKX1lbHNlIHRoaXMubGluZSh0LFt1LEgsayxNLHddLG4qLjAyMiwiIzA3MDMwYSIpO3RoaXMubGluZSh0LFt1LGMsZixkLHddLm1hcCgoW0QsTF0pPT5bRCxMLW4qLjAzNF0pLG4qLjAxNixYKHRoaXMubGl0LHI/LjQ6Ljc1KSl9bW91dGgodCxlLHMsbil7bGV0WyxyLG8saSxhLGwsLHUsYyxmLGQsd109cyxNPWVbMF0saz1lWzZdLEg9TWF0aC5oeXBvdChpWzBdLWZbMF0saVsxXS1mWzFdKS9uLEE9cSh0aGlzLnNraW4sIiNkMjNmNTIiLC40Mik7aWYodGhpcy5zaGFwZSh0LGUscShBLE10LC4xMikpLHRoaXMubGluZSh0LFtlWzhdLGVbOV0sZVsxMF1dLm1hcCgoW0MsRF0pPT5bQy1uKi4wMDgsRC1uKi4wMThdKSxuKi4wMjQscShBLCIjZmZlM2Q2IiwuNTUpKSxIPD0uMDM2KXJldHVybiB0aGlzLmxpbmUodCxbTSxvLGksYSxrXSxuKi4wMTUsIiMwNzAzMGEiKTtsZXQgST1bTSxyLG8saSxhLGwsa107dC5zYXZlKCksdC5iZWdpblBhdGgoKSxRKHQsWy4uLkksdSxjLGYsZCx3XSwhMCksdGhpcy5maWxsKHQsIiMwNzAzMGEiKSx0LmNsaXAoKSxIPi4wOSYmKHQuYmVnaW5QYXRoKCksdC5lbGxpcHNlKGZbMF0sZlsxXStuKi4wMSxuKi4wNzUsbiouMDQsMCwwLHV0KSx0aGlzLmZpbGwodCwiI2E4NDM0ZiIpKSx0LmJlZ2luUGF0aCgpLFEodCxJKSxRKHQsW2wsYSxpLG8scl0ubWFwKChbQyxEXSk9PltDLEQrbipNYXRoLm1pbiguMDUsSCouNildKSwhMSwhMSksdC5jbG9zZVBhdGgoKSx0aGlzLmZpbGwodCxYKCIjZmZmZmZmIixNYXRoLm1pbigxLChILS4wMykvLjAyNSkpKSx0LnJlc3RvcmUoKX1nbGFzc2VzKHQsZSl7bGV0e3BhcnQ6cyxTOm4sYXQ6cn09ZSxvPW4qLjE0NSxpPVsiZXllQSIsImV5ZUIiXS5tYXAoZD0+e2xldCB3PXMoZCk7cmV0dXJuWyh3WzBdWzBdK3dbNF1bMF0pLzIsKHdbMF1bMV0rd1s0XVsxXSkvMituKi4wMTJdfSksW2EsbF09aSx1PU1hdGguaHlwb3QobFswXS1hWzBdLGxbMV0tYVsxXSl8fDEsYz0obFswXS1hWzBdKS91LGY9KGxbMV0tYVsxXSkvdTtmb3IobGV0W2Qsd11vZltbbiouMDUsTXRdLFtuKi4wMiwiI2VlZjFmZiJdXSl7dC5iZWdpblBhdGgoKTtmb3IobGV0W00sa11vZiBpKXQubW92ZVRvKE0rbyxrKSx0LmFyYyhNLGssbywwLHV0KTtRKHQsW1thWzBdK2MqbyxhWzFdK2Yqb10sWyhhWzBdK2xbMF0pLzIsKGFbMV0rbFsxXSkvMi1uKi4wMl0sW2xbMF0tYypvLGxbMV0tZipvXV0pLFEodCxbW2FbMF0tYypvLGFbMV0tZipvXSxyKC0xLC4yLC40NSldKSxRKHQsW1tsWzBdK2MqbyxsWzFdK2Yqb10scigxLC4yLC40NSldKSx0LmxpbmVXaWR0aD1kLHQuc3Ryb2tlU3R5bGU9dyx0LnN0cm9rZSgpfX1iYWNrSGFpcih0LGUpe2xldHthdDpzLFM6bn09ZSxyPXRoaXMubG9vay5oYWlyLG89aT0+aS5tYXAoYT0+cyguLi5hKSk7aWYocj09PSJsb25nIil7dGhpcy5zaGFwZSh0LG8oW1stLjYsMS4xNCwuNF0sWy0xLjEyLC43NSwuN10sWy0xLjI0LDAsLjldLFstMS4yOCwtLjcsMV0sWy0xLjM0LC0xLjM1LDFdLFstLjk1LC0xLjYyLDFdLFswLC0xLjQsMV0sWy45NSwtMS42MiwxXSxbMS4zNCwtMS4zNSwxXSxbMS4yOCwtLjcsMV0sWzEuMjQsMCwuOV0sWzEuMTIsLjc1LC43XSxbLjYsMS4xNCwuNF1dKSx0aGlzLmluayk7Zm9yKGxldFtpLGFdb2ZbWy0xLjE2LC45XSxbLTEuMDIsLjZdLFsxLjE0LC40NV1dKXRoaXMubGluZSh0LG8oW1tpKi45MiwuNSwuOF0sW2ksLS4yLC45XSxbaSoxLjAzLC0uOCwxXSxbaSwtMS40LDFdXSksbiouMDI0LFgodGhpcy5zaGVlbixhKSl9aWYocj09PSJidW4iJiYodGhpcy5zaGFwZSh0LG8oW1stLjQyLDEuMzIsLjhdLFstLjUsMS42NiwuOV0sWy0uMiwxLjk0LC45NV0sWy4yLDEuOTQsLjk1XSxbLjUsMS42NiwuOV0sWy40MiwxLjMyLC44XSxbMCwxLjIsLjddXSksdGhpcy5pbmspLHRoaXMubGluZSh0LG8oW1stLjQsMS41LC44NV0sWy0uMzYsMS43NCwuOV0sWy0uMTIsMS44NiwuOTVdLFsuMTQsMS44NCwuOTVdXSksbiouMDMsdGhpcy5zaGVlbiksdGhpcy5saW5lKHQsbyhbWy0uMzQsMS4zNiwuOF0sWzAsMS4zLC43NV0sWy4zNCwxLjM2LC44XV0pLG4qLjA1LGh0LmhlYXJ0KSkscj09PSJsb2NzIilmb3IobGV0IGkgb2ZbMSwtMV0pZm9yKGxldFthLGwsdSxjXW9mW1suNDUsMS4xNSwtLjk1LDEuNjJdLFsuNiwxLjEsLTEuMywxLjQ0XSxbLjc2LDEsLTEuMTIsMS4yNl0sWy45LC44LC0xLjM4LDEuMDldXSl7bGV0IGY9byhbW2kqYSxsLC42XSxbaSooYy0uMTIpLC41NSwuOF0sW2kqKGMtLjAyKSwtLjMsLjldLFtpKihjLS4wNCksdSwuOV1dKTt0aGlzLmxpbmUodCxmLG4qLjEsTXQpLHRoaXMubGluZSh0LGYsbiouMDc2LHRoaXMuaW5rKSx0aGlzLmxpbmUodCxmLm1hcCgoW2Qsd10pPT5bZC1uKi4wMTYsd10pLG4qLjAxOCxYKHRoaXMuc2hlZW4saTwwPy45NTouNSkpfWlmKHI9PT0iY3VybHMiKXtsZXQgaT1BcnJheS5mcm9tKHtsZW5ndGg6MTR9LChhLGwpPT57bGV0IHU9QigtLjQyLE1hdGguUEkrLjQyLGwvMTMpO3JldHVybltNYXRoLmNvcyh1KSoxLjEyLC40NCtNYXRoLnNpbih1KSouOTRdfSk7dGhpcy5zaGFwZSh0LGkubWFwKChbYSxsXSk9PnMoYSxsLC41KSksdGhpcy5pbmspO2ZvcihsZXRbYSxbbCx1XV1vZiBpLmVudHJpZXMoKSl0aGlzLmN1cmwodCxzKGwsdSwuNTUpLG4qKC4xMjUrYSUzKi4wMTMpLGw8LjM/Ljg6LjM1KX19Y3VybCh0LFtlLHNdLG4scil7dC5iZWdpblBhdGgoKSx0LmFyYyhlLHMsbiwwLHV0KSx0aGlzLmZpbGwodCx0aGlzLmluayksdC5iZWdpblBhdGgoKSx0LmFyYyhlLHMsbiouNzIsTWF0aC5QSSouOTUsTWF0aC5QSSoxLjY1KSx0LmxpbmVXaWR0aD1uKi4yNix0LnN0cm9rZVN0eWxlPVgodGhpcy5zaGVlbixyKi44KSx0LnN0cm9rZSgpfWZyb250SGFpcih0LGUscyl7bGV0e2F0Om4sbzpyLFM6byxtaWQ6aX09ZSxhPXRoaXMubG9vay5oYWlyLGw9QT0+QS5tYXAoST0+biguLi5JKSksdT1yWzE1XSxjPXJbM10se3NoZWVuOmZ9PXRoaXMsZD0oQSxJPS45NSk9PnRoaXMubGluZSh0LGwoQSksbyouMDIsWChmLEkpKSx3PShBLEksQyk9Pnt0LnNhdmUoKSx0LmJlZ2luUGF0aCgpLFEodCxBLCEwKSx0aGlzLmZpbGwodCxJKSx0LmNsaXAoKSxDKCksdC5yZXN0b3JlKCl9O2lmKGE9PT0ibm9uZSIpcmV0dXJuIHMoLi4ubigtLjMsLjksLjIpLG8qLjIsRnQsLjQ1LC42KTtpZihhPT09InNob3J0Iil7bGV0IEE9ST0+W0IoSVswXSxpWzBdLC4yKSxJWzFdK28qLjAyXTtyZXR1cm4gdyhbQShyWzE1XSksLi4ubChbWy0xLC4zLC4yMl0sWy0xLjAyLC42OCwuMzVdLFstLjg0LDEuMDcsLjQyXSxbLS4zNiwxLjI4LC40NV0sWy4zNiwxLjI4LC40NV0sWy44NCwxLjA3LC40Ml0sWzEuMDIsLjY4LC4zNV0sWzEsLjMsLjIyXV0pLEEoclszXSksLi4ubChbWy44NiwuNSwuMDhdLFsuNzksLjczLC4wNF0sWy40LC44MSwwXSxbMCwuODMsMF0sWy0uNCwuODEsMF0sWy0uNzksLjczLC4wNF0sWy0uODYsLjUsLjA4XV0pXSx0aGlzLmluaywoKT0+e3MoLi4ubigtLjQyLDEuMSwuNCksbyouMixmLC40MiwuNSl9KSxkKFtbLS45OSwuNDUsLjI0XSxbLTEsLjcsLjM1XSxbLS44MywxLjA1LC40Ml0sWy0uMzYsMS4yNiwuNDVdLFsuMSwxLjI3LC40NV1dKX1pZihhPT09ImN1cmxzIil7bGV0IEE9W1stLjk4LC40NV0sWy0uNzYsLjc0XSxbLS40LC44NF0sWzAsLjg4XSxbLjQsLjg0XSxbLjc2LC43NF0sWy45OCwuNDVdXTt0aGlzLnNoYXBlKHQsW3UsLi4ubChbWy0xLjA2LC44LC40XSxbLS43LDEuMiwuNDVdLFswLDEuMzYsLjVdLFsuNywxLjIsLjQ1XSxbMS4wNiwuOCwuNF1dKSxjLC4uLmwoQS5zbGljZSgxLC0xKS5yZXZlcnNlKCkubWFwKEk9PlsuLi5JLC4wMl0pKV0sdGhpcy5pbmspO2ZvcihsZXRbSSxDLERdb2ZbWy0uNSwxLjI0LC40XSxbLjA1LDEuMzIsLjRdLFsuNiwxLjE4LC40XSxbLS45MiwuOTUsLjRdLFstLjI1LDEuMDgsLjNdLFsuMzIsMS4wNiwuM10sWy45LC45LC40XSwuLi5BLm1hcCgoW0wsbV0pPT5bTCxtKy4wNywuMDNdKV0pdGhpcy5jdXJsKHQsbihJLEMsRCksbyouMDg4LEk8LjI/Ljg1Oi40KTtyZXR1cm59aWYoYT09PSJ3cmFwIil7bGV0IEE9IiNmZjVmN2UiLEk9IiM3YTE0MzYiO3coW24oLS45OCwuNDIsLjEpLC4uLmwoW1stMS4xNCwuODUsLjRdLFstMS4wMiwxLjM4LC41NV0sWy0uMzYsMS43LC42XSxbLjUsMS42NCwuNl0sWzEuMDgsMS4yNiwuNTVdLFsxLjE0LC44LC40XV0pLG4oLjk4LC40MiwuMSksLi4ubChbWy43MiwuNzIsLjAyXSxbMCwuODIsMF0sWy0uNzIsLjcyLC4wMl1dKV0sQSwoKT0+e3MoLi4ubigtLjUsMS4yLC40KSxvKi4zNiwiI2ZmZjFmMCIsLjYsLjcpLHMoLi4ubiguOTUsMSwuNCksbyouNCwiIzNkMDcxOCIsLjgsMS4yKX0pO2ZvcihsZXQgQyBvZltbWy0xLC42MiwuMV0sWy0uMywxLC4xXSxbLjUsMS4zNCwuNF0sWy44NiwxLjQ4LC41XV0sW1stMS4wNiwuOTUsLjNdLFstLjUsMS4yLC4zXSxbLjEsMS41NCwuNV1dLFtbMSwuNjIsLjFdLFsuNSwxLC4xXSxbLjMsMS4xNCwuMV1dXSl0aGlzLmxpbmUodCxsKEMpLG8qLjAyLEkpO3RoaXMuc2hhcGUodCxsKFtbLjA1LDEuMSwwXSxbLS4yLDEuMzQsMF0sWy4wOCwxLjQ4LDBdLFsuMzgsMS4zMiwwXSxbLjI4LDEuMDgsMF1dKSwiI2ZmYjNhZSIpLHRoaXMubGluZSh0LGwoW1suMDIsMS4xOCwwXSxbLjEsMS4zLDBdLFsuMjgsMS40LDBdXSksbyouMDE4LEkpO3JldHVybn1sZXQgTT1sKFtbLTEuMDMsLjcyLC40XSxbLS43MiwxLjE0LC41XSxbMCwxLjMyLC41NV0sWy43MiwxLjE0LC41XSxbMS4wMywuNzIsLjRdXSksaz1sKGE9PT0ibG9uZyI/W1suOSwuNSwuMV0sWy42MiwuODIsLjAyXSxbLjE0LDEsMF0sWy0uNDIsLjg0LDBdLFstLjg2LC41LC4wNV1dOltbLjgyLC42OCwuMDVdLFsuNCwuODYsMF0sWzAsLjksMF0sWy0uNCwuODYsMF0sWy0uODIsLjY4LC4wNV1dKTt3KFt1LC4uLk0sYywuLi5rXSx0aGlzLmluaywoKT0+e3MoLi4ubigtLjQ1LDEuMSwuNCksbyouMixmLC40MiwuNSl9KTtsZXQgSD1hPT09ImxvY3MiP1stLjY2LC0uMzQsMCwuMzQsLjY2XTphPT09ImJ1biI/Wy0uNiwtLjMsMCwuMywuNl06W107Zm9yKGxldCBBIG9mIEgpdGhpcy5saW5lKHQsbChbW0EsLjk0LUEqQSouMywwXSxbQSouOCwxLjA4LUEqQSouMiwuM10sW0EqLjU1LDEuMjQsLjVdXSksbyouMDE2LFgoZixBPC4zPy43Oi40KSk7YT09PSJsb25nIiYmdGhpcy5saW5lKHQsbChbWy4xNCwxLjAyLDBdLFsuMiwxLjE2LC4zXSxbLjE0LDEuMywuNV1dKSxvKi4wMTYsWChmLC43KSksZChbWy0xLjAyLC43LC40XSxbLS43MSwxLjEyLC41XSxbLS4yLDEuMjksLjU0XV0pfX0sZXQ9aD0+aCpoKigzLTIqaCk7ZnVuY3Rpb24gSWUoaCl7bGV0IHQ9bD0+W2hbbCoyXSxoW2wqMisxXV0sZT10KDApLHM9dCg5KSxuPXQoMTQpLHI9dCg0KSxvPWw9PntsZXQgdT10KGwpLGM9ZVswXS1zWzBdLGY9ZVsxXS1zWzFdO3JldHVybiAyKigodVswXS1zWzBdKSpjKyh1WzFdLXNbMV0pKmYpLyhjKmMrZipmfHwxKS0xfSxbaV09WS5icm93QSxbYV09WS5icm93QjtyZXR1cm57YnJvdzpNYXRoLm1heChvKGkrMiksbyhhKzIpKSx4OihuWzBdK3JbMF0pLzIseTooZVsxXStzWzFdKS8yLGg6TWF0aC5oeXBvdChlWzBdLXNbMF0sZVsxXS1zWzFdKX19ZnVuY3Rpb24gWWUoKXtsZXQgaD1uZXcgRmxvYXQzMkFycmF5KGF0KjIpO2ZvcihsZXQgZT0wO2U8MTg7ZSsrKXtsZXQgcz1lLzE4KnV0O2hbZSoyXT0uNjY3K01hdGguc2luKHMpKi4xNDUsaFtlKjIrMV09LjQyLU1hdGguY29zKHMpKi4xOH1mb3IobGV0IGUgb2ZbWS5icm93QSxZLmJyb3dCXSlmb3IobGV0IHM9ZVswXTtzPGVbMV07cysrKWhbcyoyXT0uNjY3LGhbcyoyKzFdPS4zMjtsZXRbdF09WS5ub3NlO3JldHVybiBoWyh0KzIpKjJdPS42NjcsaFsodCsyKSoyKzFdPS40NCxofXZhciB0dD17c3RhdHVzOjAscHVsc2U6MSxicmVhdGg6MixmYWNlOjMsdm9pY2U6NCxlbXB0eToxNX0sbnQ9NjAscmU9MTI1LEZzPTEyMDAscXM9ODt2YXIgX2U9Y2xhc3N7YXQ9MDt1c2VkPTA7Y29uc3RydWN0b3IodCl7dGhpcy5ieXRlcz10fWJpdCgpe2lmKHRoaXMuYXQ+PXRoaXMuYnl0ZXMubGVuZ3RoKXRocm93IG5ldyBFcnJvcigicGFja2V0IHRvbyBzaG9ydCIpO2xldCB0PXRoaXMuYnl0ZXNbdGhpcy5hdF0+PjctdGhpcy51c2VkJjE7cmV0dXJuKyt0aGlzLnVzZWQ9PT04JiYodGhpcy51c2VkPTAsdGhpcy5hdCsrKSx0fWJpdHModCl7bGV0IGU9MDtmb3IoO3QtLTspZT1lPDwxfHRoaXMuYml0KCk7cmV0dXJuIGV9Zmx1c2goKXt0aGlzLnVzZWQmJih0aGlzLnVzZWQ9MCx0aGlzLmF0KyspfWJ5dGUoKXtpZih0aGlzLmZsdXNoKCksdGhpcy5hdD49dGhpcy5ieXRlcy5sZW5ndGgpdGhyb3cgbmV3IEVycm9yKCJwYWNrZXQgdG9vIHNob3J0Iik7cmV0dXJuIHRoaXMuYnl0ZXNbdGhpcy5hdCsrXX12YXJpbnQoKXtsZXQgdD0wLGU9MSxzO2RvIHM9dGhpcy5ieXRlKCksdCs9KHMmMTI3KSplLGUqPTEyODt3aGlsZShzPjEyNyk7cmV0dXJuIHR9cmljZSh0KXtsZXQgZT0wO2Zvcig7ZTxHZSYmdGhpcy5iaXQoKTspZSsrO3JldHVybiBWcyhlPT09R2U/dGhpcy5iaXRzKDEzKTplPDx0fHRoaXMuYml0cyh0KSl9fSxHZT0xMjt2YXIgVnM9aD0+aCYxPy0oaCsxKS8yOmgvMjt2YXIgS2U9NTEyLCRzPSgpPT4oe2N4OjAsY3k6MCxyZWw6bmV3IEludDMyQXJyYXkoYXQqMil9KTtmdW5jdGlvbiB6cyhoLHQpe2xldCBlPW5ldyBJbnQzMkFycmF5KGF0KjIpO2ZvcihsZXQgcz0wO3M8YXQ7cysrKXtsZXQgbj1oW3MqMl0scj1oW3MqMisxXTtlW3MqMl09bitNYXRoLnJvdW5kKCh0WzBdKm4rdFsxXSpyKS9LZSksZVtzKjIrMV09citNYXRoLnJvdW5kKCh0WzJdKm4rdFszXSpyKS9LZSl9cmV0dXJuIGV9dmFyIG9lPWNsYXNze2ZhY2U9bnVsbDtkZWNvZGUodCl7aWYodFswXT09PXR0LmVtcHR5KXJldHVybiBudWxsO2xldCBlPW5ldyBfZSh0KSxzPWUuYnl0ZSgpLG49ZS52YXJpbnQoKTtpZihzPT09dHQuc3RhdHVzKXtsZXQgcj1lLmJ5dGUoKTtyZXR1cm57a2luZDpzLHQ6bixwcmVzZW50OiEhKHImMSksaGVhcnRIaWRkZW46ISEociYyKX19aWYocz09PXR0LnB1bHNlKXtsZXQgcj1lLmJ5dGUoKSxvPVtdLGk9bjtmb3IobGV0IGE9MDthPChyJjYzKTthKyspaS09ZS52YXJpbnQoKSpxcyxvLnVuc2hpZnQoaSk7cmV0dXJue2tpbmQ6cyx0Om4sYmVhdHM6byxoZWFydEhpZGRlbjohIShyJjEyOCksc2xvdzohIShyJjY0KX19aWYocz09PXR0LmJyZWF0aCl7bGV0IHI9ZS5ieXRlKCksbz1bXTtmb3IobGV0IGk9MDtpPChyJjEyNyk7aSsrKW8ucHVzaChlLmJ5dGUoKS8yNTUpO3JldHVybntraW5kOnMsdDpuLHZhbHVlczpvLHN0ZWFkeTohIShyJjEyOCl9fWlmKHM9PT10dC5mYWNlKXtsZXQgcj1lLmJ5dGUoKSoyLG89ZS5ieXRlKCksaT1bXTtpZihvJjEyOCYmKHRoaXMuZmFjZT0kcygpKSwhdGhpcy5mYWNlKXJldHVybiBudWxsO2ZvcihsZXQgYT0wO2E8KG8mNjMpO2ErKyl7bGV0IGw9ZS5iaXRzKDMpLHU9dGhpcy5mYWNlLmN4K2UucmljZSgzKSxjPXRoaXMuZmFjZS5jeStlLnJpY2UoMyksZD16cyh0aGlzLmZhY2UucmVsLFtlLnJpY2UoMiksZS5yaWNlKDIpLGUucmljZSgyKSxlLnJpY2UoMildKS5tYXAodz0+dytlLnJpY2UobCkpO3RoaXMuZmFjZT17Y3g6dSxjeTpjLHJlbDpkfSxpLnB1c2goRmxvYXQzMkFycmF5LmZyb20oZCwodyxNKT0+KHcrKE0lMj9jOnUpKS9GcykpfXJldHVybntraW5kOnMsdDpuLHN0ZXA6cixmcmFtZXM6aSx0YWxraW5nOiEhKG8mNjQpfX1pZihzPT09dHQudm9pY2Upe2xldCByPVtdO2ZvcihsZXQgbz1lLmJ5dGUoKTtvPjA7by0tKXtsZXQgaT1lLnZhcmludCgpO2lmKGUuYXQraT50Lmxlbmd0aCl0aHJvdyBuZXcgRXJyb3IoInBhY2tldCB0b28gc2hvcnQiKTtyLnB1c2godC5zbGljZShlLmF0LGUuYXQraSkpLGUuYXQrPWl9cmV0dXJue2tpbmQ6cyx0Om4scGllY2VzOnJ9fXRocm93IG5ldyBFcnJvcihgdW5rbm93biBwYWNrZXQgJHtzfWApfX07dmFyIGt0PXtwdWxzZTouMyxicmVhdGg6MS41LHZvaWNlOjEwLGZhY2U6MTQsc21vb3RoRmFjZToyMH07dmFyIFhlPTE7dmFyIFplPTQ7ZnVuY3Rpb24gRWUoaCl7bGV0IHQ9W10sZT0zO2Zvcig7ZTxoLmxlbmd0aDspe2xldCBzPWhbZSsrXTtpZihzJjEyOCYmKHM9cyYxMjd8aFtlKytdPDw3KSxlK3M+aC5sZW5ndGgpYnJlYWs7dC5wdXNoKGguc3ViYXJyYXkoZSxlK3MpKSxlKz1zfXJldHVybntzZXE6aFsxXTw8OHxoWzJdLHBhY2tldHM6dH19dmFyIHRzPVsidnA4IiwiYXZjMS40MjAwMWYiXSx6dD1jbGFzc3tvbj0hMTtzZXE9MDt3YWl0aW5nPW5ldyBNYXA7c2VudD0wO2ticHM9MDtiaXRzPTE4MDtuPTA7c2luY2U9MDtjb25zdHJ1Y3Rvcih0LGUpe3RoaXMuc291cmNlPXQsdGhpcy5zZW5kPWV9c3RhdGljIGdldCBhYmxlKCl7cmV0dXJuISEoZ2xvYmFsVGhpcy5WaWRlb0VuY29kZXImJmdsb2JhbFRoaXMuVmlkZW9GcmFtZSl9c3RhcnQodCl7dGhpcy5iaXRzPU1hdGgubWluKDI2MCx0KSwhdGhpcy5vbiYmKHRoaXMub249ITAsdGhpcy53YWl0aW5nLmNsZWFyKCksdGhpcy5rZXk9ITAsdGhpcy5zaW5jZT1wZXJmb3JtYW5jZS5ub3coKSx0aGlzLnNlbnQ9MCx0aGlzLnRpbWVyPXNldEludGVydmFsKCgpPT50aGlzLnRha2UoKS5jYXRjaChlPT57Y29uc29sZS53YXJuKCJmaWxtIixlKSx0aGlzLnN0b3AoKX0pLDY2KSl9c3RvcCgpe3RoaXMub249ITEsY2xlYXJJbnRlcnZhbCh0aGlzLnRpbWVyKSx0aGlzLmVuY29kZXImJnRoaXMuZW5jb2Rlci5zdGF0ZSE9PSJjbG9zZWQiJiZ0aGlzLmVuY29kZXIuY2xvc2UoKSx0aGlzLmVuY29kZXI9bnVsbCx0aGlzLmticHM9MH1hc3luYyByZWFkeSh0LGUpe2xldCBzPWAke3R9eCR7ZX06JHtNYXRoLnJvdW5kKHRoaXMuYml0cy80MCl9YDtpZih0aGlzLmVuY29kZXImJnM9PT10aGlzLnNoYXBlKXJldHVybiEwO2lmKCF0aGlzLmNvZGVjKXtmb3IobGV0IG4gb2YgdHMpaWYoYXdhaXQgVmlkZW9FbmNvZGVyLmlzQ29uZmlnU3VwcG9ydGVkKHRoaXMuc2V0dXAobix0LGUpKS50aGVuKHI9PnIuc3VwcG9ydGVkLCgpPT4hMSkpe3RoaXMuY29kZWM9bjticmVha319cmV0dXJuIXRoaXMuY29kZWN8fCF0aGlzLm9uPyExOih0aGlzLmVuY29kZXJ8fCh0aGlzLmVuY29kZXI9bmV3IFZpZGVvRW5jb2Rlcih7b3V0cHV0Om49PnRoaXMub3V0KG4pLGVycm9yOm49Pntjb25zb2xlLndhcm4oImZpbG0iLG4pLHRoaXMuZW5jb2Rlcj1udWxsfX0pKSx0aGlzLmVuY29kZXIuY29uZmlndXJlKHRoaXMuc2V0dXAodGhpcy5jb2RlYyx0LGUpKSx0aGlzLnNoYXBlPXMsdGhpcy5rZXk9ITAsITApfXNldHVwKHQsZSxzKXtyZXR1cm57Y29kZWM6dCx3aWR0aDplLGhlaWdodDpzLGJpdHJhdGU6dGhpcy5iaXRzKjFlMyxmcmFtZXJhdGU6MTUsbGF0ZW5jeU1vZGU6InJlYWx0aW1lIiwuLi50PT09InZwOCI/e306e2F2Yzp7Zm9ybWF0OiJhbm5leGIifX19fWFzeW5jIHRha2UoKXtpZih0aGlzLnRha2luZ3x8dGhpcy53YWl0aW5nLnNpemU+Nyl7dGhpcy53YWl0aW5nLnNpemU+NyYmKHRoaXMuaGVsZD0hMCk7cmV0dXJufWxldCB0PXRoaXMuc291cmNlKCksZT10Py52aWRlb1dpZHRofHx0Py53aWR0aCxzPXQ/LnZpZGVvSGVpZ2h0fHx0Py5oZWlnaHQ7aWYoISghZXx8IXN8fHQucmVhZHlTdGF0ZTwyKSl7dGhpcy50YWtpbmc9ITA7dHJ5e2xldCBuPTMyMC9NYXRoLm1heChlLHMpLHI9TWF0aC5yb3VuZChlKm4vMikqMixvPU1hdGgucm91bmQocypuLzIpKjI7aWYoIWF3YWl0IHRoaXMucmVhZHkocixvKXx8IXRoaXMuZW5jb2RlcilyZXR1cm47dGhpcy5jYW52YXM/Pz1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJjYW52YXMiKSwodGhpcy5jYW52YXMud2lkdGghPT1yfHx0aGlzLmNhbnZhcy5oZWlnaHQhPT1vKSYmKHRoaXMuY2FudmFzLndpZHRoPXIsdGhpcy5jYW52YXMuaGVpZ2h0PW8pLHRoaXMuY2FudmFzLmdldENvbnRleHQoIjJkIix7YWxwaGE6ITF9KS5kcmF3SW1hZ2UodCwwLDAscixvKTtsZXQgaT1uZXcgVmlkZW9GcmFtZSh0aGlzLmNhbnZhcyx7dGltZXN0YW1wOk1hdGgucm91bmQocGVyZm9ybWFuY2Uubm93KCkqMWUzKX0pO3RoaXMuZW5jb2Rlci5lbmNvZGUoaSx7a2V5RnJhbWU6dGhpcy5rZXl8fHRoaXMubiU5MD09PTB9KSx0aGlzLmtleT0hMSx0aGlzLm4rKyxpLmNsb3NlKCl9ZmluYWxseXt0aGlzLnRha2luZz0hMX19fW91dCh0KXtsZXQgZT1uZXcgVWludDhBcnJheSh0LmJ5dGVMZW5ndGgpO3QuY29weVRvKGUpLHRoaXMuc2VxPXRoaXMuc2VxKzEmNjU1MzUsdGhpcy53YWl0aW5nLnNldCh0aGlzLnNlcSxwZXJmb3JtYW5jZS5ub3coKSk7bGV0IHM9TWF0aC5jZWlsKGUubGVuZ3RoLzE1ZTMpO2ZvcihsZXQgcj0wO3I8cztyKyspe2xldCBvPWUuc3ViYXJyYXkocioxNWUzLChyKzEpKjE1ZTMpLGk9bmV3IFVpbnQ4QXJyYXkoNitvLmxlbmd0aCk7aVswXT01LGlbMV09KHQudHlwZT09PSJrZXkiPzE6MCl8KHRoaXMuY29kZWM9PT0idnA4Ij8wOjIpLGlbMl09dGhpcy5zZXE+PjgsaVszXT10aGlzLnNlcSYyNTUsaVs0XT1yLGlbNV09cyxpLnNldChvLDYpLHRoaXMuc2VuZChpKSx0aGlzLnNlbnQrPWkubGVuZ3RofWxldCBuPXBlcmZvcm1hbmNlLm5vdygpO24tdGhpcy5zaW5jZT4yZTMmJih0aGlzLmticHM9dGhpcy5zZW50KjgvKG4tdGhpcy5zaW5jZSksdGhpcy5zZW50PTAsdGhpcy5zaW5jZT1uKX1nb3QodCl7bGV0IGU9dFsxXTw8OHx0WzJdO2ZvcihsZXQgcyBvZiB0aGlzLndhaXRpbmcua2V5cygpKWlmKHRoaXMud2FpdGluZy5kZWxldGUocykscz09PWUpYnJlYWt9fSxhZT1jbGFzc3twYXJ0cz1bXTtzZXE9LTE7d2FudD0hMDtjb25zdHJ1Y3Rvcih0LGUpe3RoaXMuc2VuZD10LHRoaXMuc2hvdz1lfXRha2UodCl7bGV0IGU9dFsyXTw8OHx0WzNdLHM9ISEodFsxXSYxKSxuPXRzW3RbMV0mMj8xOjBdO2lmKGUhPT10aGlzLnNlcSYmKHRoaXMucGFydHM9W10sdGhpcy5zZXE9ZSksdGhpcy5wYXJ0cy5wdXNoKHQuc3ViYXJyYXkoNikpLHRoaXMucGFydHMubGVuZ3RoPHRbNV18fCh0aGlzLnNlbmQoVWludDhBcnJheS5vZig2LHRbMl0sdFszXSkpLCFnbG9iYWxUaGlzLlZpZGVvRGVjb2Rlcnx8dGhpcy53YW50JiYhcykpcmV0dXJuO2lmKCF0aGlzLmRlY29kZXJ8fHRoaXMuZGVjb2Rlci5zdGF0ZT09PSJjbG9zZWQifHx0aGlzLmNvZGVjIT09bil7aWYoIXMpe3RoaXMud2FudD0hMDtyZXR1cm59dGhpcy5jb2RlYz1uLHRoaXMuZGVjb2Rlcj1uZXcgVmlkZW9EZWNvZGVyKHtvdXRwdXQ6aT0+dGhpcy5kcmF3KGkpLGVycm9yOmk9Pntjb25zb2xlLndhcm4oImZpbG0iLGkpLHRoaXMud2FudD0hMCx0aGlzLmRlY29kZXI9bnVsbH19KSx0aGlzLmRlY29kZXIuY29uZmlndXJlKHtjb2RlYzpuLG9wdGltaXplRm9yTGF0ZW5jeTohMH0pfXRoaXMud2FudD0hMTtsZXQgcj1uZXcgVWludDhBcnJheSh0aGlzLnBhcnRzLnJlZHVjZSgoaSxhKT0+aSthLmxlbmd0aCwwKSksbz0wO2ZvcihsZXQgaSBvZiB0aGlzLnBhcnRzKXIuc2V0KGksbyksbys9aS5sZW5ndGg7dGhpcy5kZWNvZGVyLmRlY29kZShuZXcgRW5jb2RlZFZpZGVvQ2h1bmsoe3R5cGU6cz8ia2V5IjoiZGVsdGEiLHRpbWVzdGFtcDpNYXRoLnJvdW5kKHBlcmZvcm1hbmNlLm5vdygpKjFlMyksZGF0YTpyfSkpfWRyYXcodCl7bGV0IGU9dC5kaXNwbGF5V2lkdGgscz10LmRpc3BsYXlIZWlnaHQ7dGhpcy5jYW52YXN8fCh0aGlzLmNhbnZhcz1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJjYW52YXMiKSx0aGlzLmNhbnZhcy53aWR0aD1lLHRoaXMuY2FudmFzLmhlaWdodD1zLHRoaXMuY3R4PXRoaXMuY2FudmFzLmdldENvbnRleHQoIjJkIix7YWxwaGE6ITF9KSx0aGlzLnN0cmVhbT10aGlzLmNhbnZhcy5jYXB0dXJlU3RyZWFtKCkpLCh0aGlzLmNhbnZhcy53aWR0aCE9PWV8fHRoaXMuY2FudmFzLmhlaWdodCE9PXMpJiYodGhpcy5jYW52YXMud2lkdGg9ZSx0aGlzLmNhbnZhcy5oZWlnaHQ9cyksdGhpcy5jdHguZHJhd0ltYWdlKHQsMCwwKSx0LmNsb3NlKCksdGhpcy5zaG93KHRoaXMuc3RyZWFtKX1jbG9zZSgpe3RoaXMuZGVjb2RlciYmdGhpcy5kZWNvZGVyLnN0YXRlIT09ImNsb3NlZCImJnRoaXMuZGVjb2Rlci5jbG9zZSgpLHRoaXMuZGVjb2Rlcj1udWxsLHRoaXMud2FudD0hMCx0aGlzLnN0cmVhbT10aGlzLmNhbnZhcz1udWxsfX07dmFyIFNlPVtbMCw4LjI2Miw0LjQ4Ml0sWzMuNTI0LDguMDA2LDMuNzI5XSxbNi4yNzksNi42MTUsMS40MjZdLFs3LjU1Niw0LjEwNywtLjk5Ml0sWzcuNjY0LC42NzMsLTIuNDM2XSxbNy4yNzEsLTIuODkxLC0yLjI1Ml0sWzUuOTQxLC02LjIyNCwtLjYzMV0sWzQuMDY5LC03Ljk5MywxLjkyNV0sWzIuMzA5LC04Ljk3NCwzLjYwOV0sWzAsLTkuNDAzLDQuMjY0XSxbLTIuMzA5LC04Ljk3NCwzLjYwOV0sWy00LjA2OSwtNy45OTMsMS45MjVdLFstNS45NDEsLTYuMjI0LC0uNjMxXSxbLTcuMjcxLC0yLjg5MSwtMi4yNTJdLFstNy42NjQsLjY3MywtMi40MzZdLFstNy41NTYsNC4xMDcsLS45OTJdLFstNi4yNzksNi42MTUsMS40MjZdLFstMy41MjQsOC4wMDYsMy43MjldLFstMi40NTYsLTQuMzQzLDQuMjg0XSxbLTEuOTE1LC0zLjgwMyw1LjAyOV0sWy0uNzExLC0zLjMyOSw1Ljg3N10sWzAsLTMuNDA2LDUuOThdLFsuNzExLC0zLjMyOSw1Ljg3N10sWzEuOTE1LC0zLjgwMyw1LjAyOV0sWzIuNDU2LC00LjM0Myw0LjI4NF0sWzEuODM5LC00LjgyOSw0LjgyNF0sWy43LC01LjI5Miw1LjQ0OF0sWzAsLTUuMzY1LDUuNTM1XSxbLS43LC01LjI5Miw1LjQ0OF0sWy0xLjgzOSwtNC44MjksNC44MjRdLFstMi4xNTMsLTQuMjc2LDQuMDM4XSxbLTEuNDY5LC00LjAzNiw0LjYwNV0sWy0uNTMzLC0zLjk5Myw1LjEzOF0sWzAsLTMuOTk0LDUuMjE5XSxbLjUzMywtMy45OTMsNS4xMzhdLFsxLjQ2OSwtNC4wMzYsNC42MDVdLFsyLjE1MywtNC4yNzYsNC4wMzhdLFsxLjUzNywtNC40MjMsNC43NDVdLFsuNTgzLC00LjUxOCw1LjM0XSxbMCwtNC41NDIsNS40MDVdLFstLjU4MywtNC41MTgsNS4zNF0sWy0xLjUzNywtNC40MjMsNC43NDVdLFstNC40NDYsMi42NjQsMy4xNzNdLFstNC4wMTgsMi44NTcsMy40ODNdLFstMy4xNzcsMi45NjQsMy44NzddLFstMi4yODgsMi44ODcsMy43NzVdLFstMS44NTYsMi41ODUsMy43NThdLFstMi4yODgsMi4zOTksMy42OThdLFstMy4xNzcsMi4yOTQsMy43NzZdLFstNC4wMTgsMi40ODQsMy40NDFdLFs0LjQ0NiwyLjY2NCwzLjE3M10sWzQuMDE4LDIuODU3LDMuNDgzXSxbMy4xNzcsMi45NjQsMy44NzddLFsyLjI4OCwyLjg4NywzLjc3NV0sWzEuODU2LDIuNTg1LDMuNzU4XSxbMi4yODgsMi4zOTksMy42OThdLFszLjE3NywyLjI5NCwzLjc3Nl0sWzQuMDE4LDIuNDg0LDMuNDQxXSxbLTUuNzIxLDQuMjU1LDIuODMxXSxbLTQuOTg2LDQuODAyLDMuNzUyXSxbLTMuOTg3LDUuMTA5LDQuNDY2XSxbLTIuNzYsNS4xMDEsNS4wMTZdLFstMS4zOTYsNS4wMTIsNS4zMTZdLFs1LjcyMSw0LjI1NSwyLjgzMV0sWzQuOTg2LDQuODAyLDMuNzUyXSxbMy45ODcsNS4xMDksNC40NjZdLFsyLjc2LDUuMTAxLDUuMDE2XSxbMS4zOTYsNS4wMTIsNS4zMTZdLFswLDIuNDczLDUuNzg5XSxbMCwxLjA1OSw2Ljc3NV0sWzAsLS40NjMsNy41ODddLFswLC0yLjA4OSw2LjA1OF0sWy0xLjc4NiwtLjk3OCw0Ljg1XSxbMS43ODYsLS45NzgsNC44NV0sWy0zLjE2NCwyLjYyNywzLjY0Nl0sWzMuMTY0LDIuNjI3LDMuNjQ2XV07dmFyIFlzPVtbNjAwLDUyMDBdLFs2ZTMsODIwMF0sWzEwMjAwLDE0NjAwXSxbMzE1MDAsMzYyMDBdLFszNzIwMCw0MWUzXSxbNTUyMDAsNTg2MDBdXSxRcz1bWzQyMDAsNjYwMCwuNV0sWzgzMDAsMTA2MDAsMV0sWzE0ZTMsMTZlMywuNDVdLFs0MDIwMCw0MzUwMCwuN10sWzU0MjAwLDZlNCwuNzVdXSxHcz1bWzE0MDAsMTkwMCwuOF0sWzMzMDAsMzcwMCwuNl0sWzdlMyw3NjAwLC45XSxbMTE4MDAsMTIzMDAsLjddLFszMzIwMCwzMzgwMCwuOV0sWzM4NjAwLDM5MTAwLC43XSxbNTQzMDAsNTVlMywxXV0sS3M9W1syMzAwLDM1MDBdLFsxMjYwMCwxNGUzXSxbMzQ0MDAsMzU4MDBdLFszOTQwMCw0MDQwMF1dLFhzPVs5MDAsMzkwMCw2OTAwLDk5MDAsMTI5MDAsMTU4MDAsMTkyMDAsMjI5MDAsMjMyNTAsMjcxMDAsMzA2MDAsMzM5MDAsMzdlMyw0MDcwMCw0MjkwMCw1NDYwMCw1NzQwMCw1OWUzXSxDZT1bNDM4MDAsNTM2MDBdLFl0PWg9PihoPU1hdGgubWF4KDAsTWF0aC5taW4oMSxoKSksaCpoKigzLTIqaCkpLFBlPShoLFt0LGVdLHM9MjUwKT0+WXQoKGgtdCkvcykqWXQoKGUtaCkvcyksRGU9KGgsdCxlKT0+TWF0aC5taW4oMSx0LnJlZHVjZSgocyxuKT0+cytQZShoLG4sZSkqKG5bMl0/PzEpLDApKSxUdD0oaCx0KT0+TWF0aC5zaW4oaC8xNzAwK3QpKi41K01hdGguc2luKGgvMjkwMCt0KjIuMykqLjM1K01hdGguc2luKGgvODMwK3QqNC4xKSouMTUsJD0oaCx0KT0+WVtoXVswXSt0LFpzPXtbJCgibGlwc091dCIsNyldOi43NSxbJCgibGlwc091dCIsOCldOjEsWyQoImxpcHNPdXQiLDkpXToxLFskKCJsaXBzT3V0IiwxMCldOjEsWyQoImxpcHNPdXQiLDExKV06Ljc1LFskKCJsaXBzSW4iLDcpXTouOCxbJCgibGlwc0luIiw4KV06MSxbJCgibGlwc0luIiw5KV06MSxbJCgibGlwc0luIiwxMCldOjEsWyQoImxpcHNJbiIsMTEpXTouOCxbJCgib3V0bGluZSIsOSldOi45NSxbJCgib3V0bGluZSIsOCldOi45LFskKCJvdXRsaW5lIiwxMCldOi45LFskKCJvdXRsaW5lIiw3KV06LjY1LFskKCJvdXRsaW5lIiwxMSldOi42NSxbJCgib3V0bGluZSIsNildOi4zLFskKCJvdXRsaW5lIiwxMildOi4zfTtmdW5jdGlvbiBlcyhoKXtsZXQgdD1EZShoLFlzLDEyMCksZT1NYXRoLm1pbigxLC4xNitEZShoLFFzLDQ1MCkpLHM9RGUoaCxHcywxNjApLG49TWF0aC5zaW4oaC81OCkqLjUrTWF0aC5zaW4oaC85MSsxKSouMzUrTWF0aC5zaW4oaC8zNysyKSouMjUscj1QZShoLFs4NTAwLDEwMjAwXSwyMDApKiguNTUrLjM1Kk1hdGguc2luKGgvNjIpKSxvPU1hdGgubWF4KHQqTWF0aC5tYXgoMCwuNDIrbiouNjIpLHIpLGk9dCpNYXRoLm1heCgwLE1hdGguc2luKGgvMTQzKy43KSkqLjgqKDEtZSouNyksYT0wO2ZvcihsZXQgSCBvZiBYcylhPU1hdGgubWF4KGEsWXQoMS1NYXRoLmFicyhoLUgpLzExNSkqMS4xNSk7YT1NYXRoLm1pbigxLGEpO2xldCBsPUtzLnJlZHVjZSgoSCxBKT0+SCtQZShoLEEpKk1hdGguc2luKChoLUFbMF0pLzExOCksMCksdT0uMzUrLjY1KnQsYz0uMTcqVHQoaCwxKSp1Ky4wNSplLGY9LjA3KlR0KGgsNSkqdStsKi4wODUtciouMSxkPS4wNipUdChoLDkpKnUrZSouMDQ1LHc9WXQoKGgtKENlWzBdLTcwMCkpLzkwMCkrWXQoKENlWzFdKzcwMC1oKS85MDApKihoPkNlWzFdPzE6MCksTT1uZXcgRmxvYXQzMkFycmF5KGF0KjIpLGs9W1siZXllQSIsLTFdLFsiZXllQiIsMV1dO2ZvcihsZXQgSD0wO0g8YXQ7SCsrKXtsZXRbQSxJLENdPVNlW0hdO2lmKEktPShac1tIXT8/MCkqbyoxLjksSD49WS5saXBzT3V0WzBdJiZIPFkubGlwc0luWzFdKXtsZXQgVD1NYXRoLm1pbigxLE1hdGguYWJzKEEpLzIuNCksXz1NYXRoLnNpZ24oQSk7QSs9XypUKihlKi44NS1pKi45NS1vKi4xNSksSSs9VCoqMiplKi43NS0oMS1UKSplKi4xMixDKz1pKi41fUg+PVkuYnJvd0FbMF0mJkg8WS5icm93QlsxXSYmKEkrPXMqLjc1K2UqLjA4KTtmb3IobGV0W1Rdb2Ygayl7bGV0W19dPVlbVF0sUD1ILV87UD49MSYmUDw9MyYmKEkrPShTZVtfKyhQPT09MT83OlA9PT0yPzY6NSldWzFdLUkpKk1hdGgubWluKDEsYStlKi4yMikrcyouMTIpLFA+PTUmJlA8PTcmJihJKz1lKi4xNCooMS1hKSl9SD49WS5pcmlzWzBdJiYoQSs9LjEyKlR0KGgsMykqKDEtdCouNSksSSs9LjA1KlR0KGgsNykpO2xldCBMPUEqTWF0aC5jb3MoYykrQypNYXRoLnNpbihjKSxtPS1BKk1hdGguc2luKGMpK0MqTWF0aC5jb3MoYyksYj1JKk1hdGguY29zKGYpK20qTWF0aC5zaW4oZik7bT0tSSpNYXRoLnNpbihmKSttKk1hdGguY29zKGYpO2xldCBwPUwqTWF0aC5jb3MoZCktYipNYXRoLnNpbihkKSx5PUwqTWF0aC5zaW4oZCkrYipNYXRoLmNvcyhkKSxnPTYwLyg2MC1tKTtNW0gqMl09LjY2NytwKi4wMjE1KmcrLjAxMipUdChoLDEyKSp1K3cqLjM0LE1bSCoyKzFdPS40Mi15Ki4wMjE1KmcrLjAwNipUdChoLDE1KSp1K3cqLjA1fXJldHVybntwb2ludHM6TSx0YWxraW5nOnQ+LjN9fXZhciBoZT1lcygxNWUzKS5wb2ludHMsdGk9e25vbmU6Im5vIGhhaXIiLHdyYXA6ImhlYWR3cmFwIixzaG9ydDoic2hvcnQgaGFpciIsbG9uZzoibG9uZyBoYWlyIn07ZnVuY3Rpb24gc3MoaCx0LGUpe2xldCBzPXt9LG49IiIscj0oaSxhKT0+e2kudHlwZT0iYnV0dG9uIixpLm9uY2xpY2s9YX07Zm9yKGxldCBpIG9mIFFlKXtsZXQgYT1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJidXR0b24iKSxsPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImNhbnZhcyIpO2EuY2xhc3NOYW1lPSJoZWFkIixhLmRhdGFzZXQuaGFpcj1pLGwud2lkdGg9bC5oZWlnaHQ9MTY4LGEuYXBwZW5kKGwpLGEuc2V0QXR0cmlidXRlKCJhcmlhLWxhYmVsIix0aVtpXT8/aSkscihhLCgpPT5lKHtoYWlyOml9KSksaC5hcHBlbmQoYSl9JHQuZm9yRWFjaCgoaSxhKT0+e2xldCBsPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImJ1dHRvbiIpO2wuY2xhc3NOYW1lPSJ0b25lIixsLnN0eWxlLmJhY2tncm91bmQ9aSxsLmRhdGFzZXQuc2tpbj1hLGwuc2V0QXR0cmlidXRlKCJhcmlhLWxhYmVsIixgc2tpbiAke2ErMX0gb2YgJHskdC5sZW5ndGh9YCkscihsLCgpPT5lKHtza2luOmF9KSksdC5hcHBlbmQobCl9KTtsZXQgbz1bImdsYXNzZXMiLCJiZWFyZCJdLm1hcChpPT57bGV0IGE9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiYnV0dG9uIik7cmV0dXJuIGEuY2xhc3NOYW1lPSJjaGlwIixhLmRhdGFzZXQucGFydD1pLGEudGV4dENvbnRlbnQ9aSxyKGEsKCk9PmUoe1tpXTohc1tpXX0pKSx0LmFwcGVuZChhKSxhfSk7cmV0dXJuIGk9PntzPWk7Zm9yKGxldCBsIG9mIGguY2hpbGRyZW4pbC5zZXRBdHRyaWJ1dGUoImFyaWEtcHJlc3NlZCIsbC5kYXRhc2V0LmhhaXI9PT1zLmhhaXIpO2ZvcihsZXQgbCBvZiB0LnF1ZXJ5U2VsZWN0b3JBbGwoIi50b25lIikpbC5zZXRBdHRyaWJ1dGUoImFyaWEtcHJlc3NlZCIsTnVtYmVyKGwuZGF0YXNldC5za2luKT09PXMuc2tpbik7Zm9yKGxldCBsIG9mIG8pbC5zZXRBdHRyaWJ1dGUoImFyaWEtcHJlc3NlZCIsISFzW2wuZGF0YXNldC5wYXJ0XSk7bGV0IGE9SlNPTi5zdHJpbmdpZnkoW3Muc2tpbixzLmdsYXNzZXMscy5iZWFyZF0pO2lmKGEhPT1uKXtuPWE7Zm9yKGxldCBsIG9mIGguY2hpbGRyZW4pe2xldCB1PW5ldyBaKHsuLi5zLGhhaXI6bC5kYXRhc2V0LmhhaXJ9KSxjPWwuZmlyc3RDaGlsZC5nZXRDb250ZXh0KCIyZCIpO3UudXBkYXRlKHtsZXZlbDoiZmFjZSIsZmFjZTpoZSxicmVhdGg6bnVsbCxiZWF0Om51bGwsaGVhcnRLbm93bjohMX0sNWUzKSxjLnNldFRyYW5zZm9ybSgxLDAsMCwxLDAsMCksYy5jbGVhclJlY3QoMCwwLDE2OCwxNjgpLHUuZmxvb3I9Wy44LDEuMV0sdS5zZWF0PSgpPT4oe1M6MTAwLG94Ojg0LG95OjkwfSksdS5kcmF3KGMsMTY4LDE2OCl9fX19dmFyIGxlPXtmYWNlOjEzMDAsdm9pY2U6MTUwMCxicmVhdGg6MjkwMCxwdWxzZTo0NTAwfSxlaT0zODAwLGlzPTEwNTAwLGNlPWNsYXNze2l0ZW1zPVtdO2RlbGF5PTA7cGxheVQ9LTEvMDtuZXdlc3Q9LTEvMDthZGQodCxlKXt0aGlzLml0ZW1zLnB1c2goe3QsdmFsdWU6ZX0pLHRoaXMubmV3ZXN0PU1hdGgubWF4KHRoaXMubmV3ZXN0LHQpfWFycml2ZWQodCxlKXt0aGlzLmRlbGF5PU1hdGgubWF4KGUtdCs0MCx0aGlzLmRlbGF5Ki45ODUpfWNsZWFyKCl7dGhpcy5pdGVtcz1bXSx0aGlzLmRlbGF5PTB9YWR2YW5jZSh0KXtmb3IodGhpcy5wbGF5VD1NYXRoLm1heCh0aGlzLnBsYXlULHQtdGhpcy5kZWxheSk7dGhpcy5pdGVtcy5sZW5ndGg+MSYmdGhpcy5pdGVtc1sxXS50PD10aGlzLnBsYXlUOyl0aGlzLml0ZW1zLnNoaWZ0KCk7cmV0dXJuIHRoaXMucGxheVR9fSxucz0xNTAwLGZlPWNsYXNze21zPTA7cmVjZW50PVtdO2Fycml2ZWQodCxlKXt0aGlzLnJlY2VudD10aGlzLnJlY2VudC5maWx0ZXIocz0+ZT49cy5ub3cmJmUtcy5ub3c8M2UzKSwhdGhpcy5yZWNlbnQubGVuZ3RoJiZ0PG5zJiYodGhpcy5tcz0wKSx0PG5zJiZ0aGlzLnJlY2VudC5wdXNoKHtsYXRlOnQsbm93OmV9KSx0aGlzLm1zPU1hdGgubWF4KHRoaXMubXMqLjk1LC4uLnRoaXMucmVjZW50Lm1hcChzPT5zLmxhdGUpKX19LHh0PWNsYXNze2RlY29kZXI9bmV3IG9lO2ZhY2U9bmV3IGNlO2JyZWF0aD1uZXcgY2U7YmVhdHM9W107aGVhcmQ9W107dm9pY2VMYWc9bmV3IGZlO3ZvaWNlTmV3ZXN0PS0xLzA7cHVsc2VEZWxheT0wO3B1bHNlTmV3ZXN0PS0xLzA7ZmFjZUxhZz1uZXcgZmU7b2Zmc2V0PTEvMDtsb3c9MS8wO2xvd0Zyb209bnVsbDtmYWNlQXQ9MDticmVhdGhBdD0wO3B1bHNlQXQ9MDtoZWFyZFQ9bnVsbDtwcmVzZW50PW51bGw7c3RlYWR5PSExO3RhbGtpbmc9ITE7aGVhcnRIaWRkZW49ITE7cGFja2V0cz0wO3Nsb3c9ITE7c2hvd249IndhaXRpbmciO2FjY2VwdCh0LGUpe2xldCBzPXRoaXMuZGVjb2Rlci5kZWNvZGUodCk7aWYoIXMpcmV0dXJuO3RoaXMucGFja2V0cysrLHRoaXMub2Zmc2V0PU1hdGgubWluKHRoaXMub2Zmc2V0LGUtcy50KSx0aGlzLmxvdz1NYXRoLm1pbih0aGlzLmxvdyxlLXMudCksdGhpcy5sb3dGcm9tPz89ZSwoZTx0aGlzLmxvd0Zyb218fGUtdGhpcy5sb3dGcm9tPjEyZTMpJiYodGhpcy5sb3ctdGhpcy5vZmZzZXQ+M2UzJiYodGhpcy5vZmZzZXQ9dGhpcy5sb3cpLHRoaXMubG93PTEvMCx0aGlzLmxvd0Zyb209ZSk7bGV0IG49ZS10aGlzLm9mZnNldDtpZihzLmtpbmQ9PT10dC5zdGF0dXMpe3RoaXMuaGVhcnRIaWRkZW49cy5oZWFydEhpZGRlbixzLnByZXNlbnQhPT10aGlzLnByZXNlbnQmJnRoaXMuc3RvcEV2ZXJ5dGhpbmcoKSx0aGlzLnByZXNlbnQ9cy5wcmVzZW50LHRoaXMuc2xvdz0hMSxzLnByZXNlbnQmJih0aGlzLnNlZW5UPXRoaXMuaGVhcmRUPU1hdGgubWF4KHRoaXMuaGVhcmRUPz8wLHMudCkpLHRoaXMuc2VlblQ/Pz1zLnQ7cmV0dXJufWlmKHMua2luZD09PXR0LnZvaWNlKXt0aGlzLnZvaWNlTmV3ZXN0PXMudCtzLnBpZWNlcy5sZW5ndGgqbnQsdGhpcy52b2ljZUxhZy5hcnJpdmVkKG4tcy50KzYwLGUpLHRoaXMuaGVhcmQucHVzaCh7dDpzLnQscGllY2VzOnMucGllY2VzfSksdGhpcy5oZWFyZC5sZW5ndGg+NTAmJnRoaXMuaGVhcmQuc2hpZnQoKSx0aGlzLmhlYXJkVD1NYXRoLm1heCh0aGlzLmhlYXJkVD8/MCxzLnQpO3JldHVybn1pZighKHRoaXMucHJlc2VudD09PSExJiZzLnQ8PXRoaXMuYXdheVQpKWlmKHRoaXMucHJlc2VudD0hMCx0aGlzLnNlZW5UPXMudCx0aGlzLmhlYXJkVD1NYXRoLm1heCh0aGlzLmhlYXJkVD8/MCxzLnQpLHMua2luZD09PXR0LmZhY2Upe2xldCByPXMudC0ocy5mcmFtZXMubGVuZ3RoLTEpKnMuc3RlcDt0aGlzLmZhY2VMYWcuYXJyaXZlZChuLShyLXMuc3RlcCkrNDAsZSksdGhpcy5mYWNlLmRlbGF5PXRoaXMuZmFjZUxhZy5tcyxzLmZyYW1lcy5mb3JFYWNoKChvLGkpPT50aGlzLmZhY2UuYWRkKHIraSpzLnN0ZXAsbykpLHRoaXMudGFsa2luZz1zLnRhbGtpbmcsdGhpcy5mYWNlQXQ9ZX1lbHNlIGlmKHMua2luZD09PXR0LmJyZWF0aCl7bGV0IHI9cy50LShzLnZhbHVlcy5sZW5ndGgtMSkqcmU7dGhpcy5icmVhdGguYXJyaXZlZChyLXJlLG4pLHMudmFsdWVzLmZvckVhY2goKG8saSk9PnRoaXMuYnJlYXRoLmFkZChyK2kqcmUsbykpLHRoaXMuc3RlYWR5PXMuc3RlYWR5LHRoaXMuYnJlYXRoQXQ9ZX1lbHNlIHMua2luZD09PXR0LnB1bHNlJiYodGhpcy5oZWFydEhpZGRlbj1zLmhlYXJ0SGlkZGVuLHRoaXMucHVsc2VEZWxheT1NYXRoLm1heCh0aGlzLnB1bHNlRGVsYXkqLjksbi0ocy5iZWF0c1swXT8/cy50KSs2MCksdGhpcy5wdWxzZUF0PWUsdGhpcy5wdWxzZU5ld2VzdD1zLnQsdGhpcy5zbG93PXMuc2xvdyx0aGlzLmJlYXRzLnB1c2goLi4ucy5iZWF0cykpfXN0b3BFdmVyeXRoaW5nKCl7dGhpcy5hd2F5VD10aGlzLnNlZW5UPz90aGlzLmhlYXJkVD8/MCx0aGlzLmZhY2UuY2xlYXIoKSx0aGlzLmJyZWF0aC5jbGVhcigpLHRoaXMuYmVhdHM9W10sdGhpcy5wdWxzZURlbGF5PTAsdGhpcy5wdWxzZU5ld2VzdD0tMS8wLHRoaXMuZmFjZS5uZXdlc3Q9dGhpcy5icmVhdGgubmV3ZXN0PS0xLzAsdGhpcy5zdGVhZHk9ITEsdGhpcy50YWxraW5nPSExfWdldCB2b2ljZURlbGF5KCl7cmV0dXJuIHRoaXMudm9pY2VMYWcubXN9dGFrZVZvaWNlKHQpe2xldCBlPXRoaXMuaGVhcmQubWFwKHM9Pih7Li4ucyx3YWl0OnMudCt0aGlzLnZvaWNlRGVsYXktKHQtdGhpcy5vZmZzZXQpfSkpO3JldHVybiB0aGlzLmhlYXJkPVtdLGV9bG9vayh0KXtsZXQgZT10LXRoaXMub2Zmc2V0LHM9YT0+ZS1hLG49e2ZhY2U6cyh0aGlzLmZhY2UubmV3ZXN0KTxsZS5mYWNlLHZvaWNlOnModGhpcy52b2ljZU5ld2VzdCk8bGUudm9pY2UsYnJlYXRoOnModGhpcy5icmVhdGgubmV3ZXN0KTxsZS5icmVhdGgscHVsc2U6cyh0aGlzLnB1bHNlTmV3ZXN0KTwodGhpcy5zbG93P2lzOmxlLnB1bHNlKX07dGhpcy5mYWNlLmRlbGF5PW4udm9pY2U/TWF0aC5tYXgodGhpcy5mYWNlTGFnLm1zLHRoaXMudm9pY2VEZWxheSk6dGhpcy5mYWNlTGFnLm1zO2xldCByPSJ3YWl0aW5nIixvPSExO2lmKHRoaXMuaGVhcmRUIT09bnVsbCl7cj10aGlzLnByZXNlbnQ9PT0hMT8iYXdheSI6cyh0aGlzLmhlYXJkVCk+KHRoaXMuc2xvdz9pczplaSk/InNpbGVudCI6bi5mYWNlPyJmYWNlIjpuLmJyZWF0aD8iYnJlYXRoIjoicHVsc2UiO2xldCBhPXtmYWNlOnRoaXMuZmFjZS5uZXdlc3QsYnJlYXRoOnRoaXMuYnJlYXRoLm5ld2VzdH1bdGhpcy5zaG93bl0sbD1yPT09InB1bHNlInx8cj09PSJicmVhdGgiJiZ0aGlzLnNob3duPT09ImZhY2UiLHU9KHI9PT0icHVsc2UiP3RoaXMucHVsc2VBdDp0aGlzLmJyZWF0aEF0KS0odGhpcy5zaG93bj09PSJmYWNlIj90aGlzLmZhY2VBdDp0aGlzLmJyZWF0aEF0KTtsJiZhPi0xLzAmJnRoaXMuaGVhcmRULWE8OTAwJiZ1PDcwMCYmKHI9dGhpcy5zaG93bixvPSEwKSxyPT09InB1bHNlIiYmdGhpcy5zbG93JiZzKHRoaXMuaGVhcmRUKT42NTAwJiYobz0hMCl9dGhpcy5zaG93bj1yO2xldCBpPXI9PT0iYXdheSJ8fHI9PT0ic2lsZW50Inx8cj09PSJ3YWl0aW5nIjtyZXR1cm57bGV2ZWw6cixsYXllcnM6bixoZWxkOm8sZmFjZTppfHwhbi5mYWNlP251bGw6b3ModGhpcy5mYWNlLGUpLGJyZWF0aDppfHwhbi5icmVhdGh8fCF0aGlzLnN0ZWFkeT9udWxsOm9zKHRoaXMuYnJlYXRoLGUpLGJlYXQ6aT9udWxsOnRoaXMuYmVhdEFnZShlKSxoZWFydEtub3duOiFpJiYhdGhpcy5oZWFydEhpZGRlbiYmdGhpcy5iZWF0cy5sZW5ndGg+MCx0YWxraW5nOiFpJiZuLmZhY2UmJnRoaXMudGFsa2luZyxzZWVuQWdvOnRoaXMuc2VlblQ9PT12b2lkIDA/bnVsbDpNYXRoLm1heCgwLHModGhpcy5zZWVuVCkpLGhlYXJkQWdvOnRoaXMuaGVhcmRUPT09bnVsbD9udWxsOk1hdGgubWF4KDAscyh0aGlzLmhlYXJkVCkpfX1iZWF0QWdlKHQpe2xldCBlPXQtdGhpcy5wdWxzZURlbGF5O2Zvcig7dGhpcy5iZWF0cy5sZW5ndGg+MSYmdGhpcy5iZWF0c1sxXTw9ZTspdGhpcy5iZWF0cy5zaGlmdCgpO2xldCBzPWUtdGhpcy5iZWF0c1swXTtyZXR1cm4gcz49MCYmczwyNTAwP3M6bnVsbH19LEF0PWNsYXNze3NpbmNlPW51bGw7ZG9uZT0hMTtlYXNlKHQsZSl7cmV0dXJuIHRoaXMuZG9uZXx8dC5sZXZlbD09PSJ3YWl0aW5nIj90Oih0aGlzLnNpbmNlPz89ZSx0LmxldmVsPT09ImZhY2UifHx0LmxldmVsPT09ImF3YXkifHxlLXRoaXMuc2luY2U+MjYwMD8odGhpcy5kb25lPSEwLHQpOnsuLi50LGxldmVsOiJ3YWl0aW5nIixvcGVuaW5nOiEwLGZhY2U6bnVsbCxicmVhdGg6bnVsbCxiZWF0Om51bGwsaGVhcnRLbm93bjohMX0pfX07ZnVuY3Rpb24gb3MoaCx0KXtsZXQgZT1oLmFkdmFuY2UodCksW3Msbl09aC5pdGVtcztpZighcylyZXR1cm4gbnVsbDtpZighbnx8ZTw9cy50KXJldHVybiBzLnZhbHVlO2xldCByPU1hdGgubWluKDEsKGUtcy50KS8obi50LXMudCkpO3JldHVybiB0eXBlb2Ygcy52YWx1ZT09Im51bWJlciI/cy52YWx1ZSsobi52YWx1ZS1zLnZhbHVlKSpyOnMudmFsdWUubWFwKChvLGkpPT5vKyhuLnZhbHVlW2ldLW8pKnIpfXZhciBycz17aWNlU2VydmVyczpbe3VybHM6InN0dW46c3R1bi5jbG91ZGZsYXJlLmNvbTozNDc4In1dfSxOdD05MCx1ZT05MDAsc2k9W1sxMjAwLDExMF0sWzQ1MDAsMzMwXV0saWk9aD0+aFswXT09PTUmJmhbMV0mNCxkZT1jbGFzc3t3YW50ZWQ9ITA7Y2FwPTEvMDtsaW5lPSJmYWNlIjtzZW5kaW5nPSExO3Jlc3RVbnRpbD0wO3dhaXQ9NWUzO3N0YXJ0ZWRBdD0wO2JhZFNpbmNlPTA7c2Vlbj0hMTtrYnBzPTA7Y29uc3RydWN0b3IodCxlLHMsbil7dGhpcy50cmFjaz10LHRoaXMuc2F5PWUsdGhpcy5wb3N0PW4scyYmenQuYWJsZSYmKHRoaXMuZmlsbT1uZXcgenQocyxuKSksdGhpcy50aW1lcj1zZXRJbnRlcnZhbCgoKT0+dGhpcy50aWNrKCksNTAwKX10cmlwcz1uZXcgTWFwO3R1cm49MDthbnN3ZXJzPTA7dHJpcCh0KXtyZXR1cm4gbmV3IFByb21pc2UoZT0+e2xldCBzPTZlNCsodGhpcy50dXJuPSh0aGlzLnR1cm4rMSklNWUzKSxuPWNyeXB0by5nZXRSYW5kb21WYWx1ZXMobmV3IFVpbnQ4QXJyYXkoNit0KSkscj1wZXJmb3JtYW5jZS5ub3coKTtuLnNldChbNSw0LHM+PjgscyYyNTUsMCwxXSk7bGV0IG89YT0+e2NsZWFyVGltZW91dChpKSx0aGlzLnRyaXBzLmRlbGV0ZShzKSxlKGEpfSxpPXNldFRpbWVvdXQoKCk9Pm8oMS8wKSwzZTMpO3RoaXMudHJpcHMuc2V0KHMsKCk9Pnt0aGlzLmFuc3dlcnMrKyxvKHBlcmZvcm1hbmNlLm5vdygpLXIpfSksdGhpcy5wb3N0KG4pfSl9Z290KHQpe2xldCBlPXRbMV08PDh8dFsyXSxzPXRoaXMudHJpcHMuZ2V0KGUpO3M/cygpOnRoaXMuZmlsbT8uZ290KHQpfWFzeW5jIHJvb215KCl7aWYoIXRoaXMucG9zdClyZXR1cm4hMDtsZXQgdD1hd2FpdCB0aGlzLnRyaXAoMik7aWYodD09PTEvMClyZXR1cm4hdGhpcy5hbnN3ZXJzO3RoaXMuc21hbGxzPVsuLi50aGlzLnNtYWxscz8/W10sdF0uc2xpY2UoLTMpO2xldCBlPU1hdGgubWluKC4uLnRoaXMuc21hbGxzKTtmb3IobGV0W3Msbl1vZiBzaSlpZihhd2FpdCB0aGlzLnRyaXAocyktZT5uKXJldHVybiExO3JldHVybiEwfWJlZ2luKCl7cmV0dXJuIHRoaXMuY2xvc2UoKSx0aGlzLnJlc3RVbnRpbD0wLHRoaXMud2FpdD01ZTMsdGhpcy5nYXA9OTAwLHRoaXMuZWFnZXI9dGhpcy5wYXJrZWQ9ITAsdGhpcy5hcHBseSgpfWFzeW5jIHJldHJ5KCl7aWYodGhpcy5hc2tpbmcpcmV0dXJuO3RoaXMuYXNraW5nPSEwO2xldCB0PWF3YWl0IHRoaXMucm9vbXkoKTtpZih0aGlzLmFza2luZz0hMSwhKCF0aGlzLnBhcmtlZHx8ISh0aGlzLmVhZ2VyfHx0aGlzLmFsbG93ZWQpKSl7aWYodClyZXR1cm4gdGhpcy5vcGVuKCk7dGhpcy5lYWdlcj0hMSx0aGlzLnJlc3RVbnRpbD1EYXRlLm5vdygpK3RoaXMuZ2FwLHRoaXMuZ2FwPU1hdGgubWluKDllMyxNYXRoLm1heCgzZTMsdGhpcy5nYXAqMS4zKSl9fWFzeW5jIG9wZW4oKXt0aGlzLnN0YWxlPSExLHRoaXMuYnlSZWxheT0hMSx0aGlzLmNsb3NlKCk7bGV0IHQ9dGhpcy5wYz1uZXcgUlRDUGVlckNvbm5lY3Rpb24ocnMpO3RoaXMuZWFybHk9W10sdGhpcy50b3A9bnVsbCx0aGlzLnN0YXJ0ZWRBdD1EYXRlLm5vdygpLHRoaXMuYmFkU2luY2U9MCx0aGlzLnNlZW49ITEsdGhpcy5zZW5kaW5nPSExLHRoaXMubGFzdD1udWxsLHQub25pY2VjYW5kaWRhdGU9KHtjYW5kaWRhdGU6c30pPT57cyYmdGhpcy5zYXkoe2NhbmRpZGF0ZTpzLnRvSlNPTigpfSl9LHQub25jb25uZWN0aW9uc3RhdGVjaGFuZ2U9KCk9Pnt0PT09dGhpcy5wYyYmKHQuY29ubmVjdGlvblN0YXRlPT09ImNvbm5lY3RlZCI/dGhpcy5saW5rZWQoKTp0LmNvbm5lY3Rpb25TdGF0ZT09PSJmYWlsZWQiJiYhdGhpcy5ieVJlbGF5JiYodGhpcy5maWxtP3RoaXMuZGV0b3VyKCk6dGhpcy5yZXN0KCkpKX07bGV0IGU9dC5hZGRUcmFuc2NlaXZlcih0aGlzLnRyYWNrLHtkaXJlY3Rpb246InNlbmRvbmx5IixzZW5kRW5jb2RpbmdzOlt7bWF4Qml0cmF0ZTp1ZSoxZTMsbWF4RnJhbWVyYXRlOjI0fV19KTt0aGlzLm91dD1lLnNlbmRlcixhd2FpdCB0LnNldExvY2FsRGVzY3JpcHRpb24oKSx0PT09dGhpcy5wYyYmKHRoaXMuc2F5KHtzZHA6dC5sb2NhbERlc2NyaXB0aW9uLnRvSlNPTigpfSksdGhpcy50aWNrKCkpfWRldG91cigpe3RoaXMuYnlSZWxheXx8IXRoaXMuZmlsbXx8KHRoaXMuYnlSZWxheT0hMCx0aGlzLnNlbmRpbmc9ITEsdGhpcy50b3A9bnVsbCx0aGlzLnN0YXJ0ZWRBdD1EYXRlLm5vdygpLHRoaXMuYmFkU2luY2U9MCx0aGlzLmFwcGx5KCkpfWxpbmtlZCgpe3RoaXMuYnlSZWxheSYmKHRoaXMuZmlsbS5zdG9wKCksdGhpcy5ieVJlbGF5PSExLHRoaXMuc2VuZGluZz0hMSx0aGlzLnRvcD1udWxsLHRoaXMuYXBwbHkoKSl9cGFyaygpe3RoaXMuc2F5KHtnb25lOiEwfSksdGhpcy5jbG9zZSgpLHRoaXMucGFya2VkPSEwLHRoaXMuZWFnZXI9ITEsdGhpcy5nYXA9M2UzfWNsb3NlKCl7dGhpcy5wYXJrZWQ9ITEsdGhpcy5sb3dTaW5jZT0wLHRoaXMuZmlsbT8uc3RvcCgpLHRoaXMucGM/LmNsb3NlKCksdGhpcy5wYz1udWxsLHRoaXMuc2VuZGluZz0hMSx0aGlzLmticHM9MH1lbmQoKXtjbGVhckludGVydmFsKHRoaXMudGltZXIpLHRoaXMuY2xvc2UoKX1hc3luYyBoZWFyKHQpe2xldCBlPXRoaXMucGM7aWYoZSlpZih0LnNkcCl7YXdhaXQgZS5zZXRSZW1vdGVEZXNjcmlwdGlvbih0LnNkcCk7Zm9yKGxldCBzIG9mIHRoaXMuZWFybHkuc3BsaWNlKDApKWF3YWl0IGUuYWRkSWNlQ2FuZGlkYXRlKHMpfWVsc2UgdC5jYW5kaWRhdGU/ZS5yZW1vdGVEZXNjcmlwdGlvbj9hd2FpdCBlLmFkZEljZUNhbmRpZGF0ZSh0LmNhbmRpZGF0ZSkuY2F0Y2goKCk9Pnt9KTp0aGlzLmVhcmx5LnB1c2godC5jYW5kaWRhdGUpOiJzZWVpbmciaW4gdCYmKHRoaXMuc2Vlbj10LnNlZWluZyl9cmVzdCgpe2xldCB0PURhdGUubm93KCk7dDx0aGlzLnJlc3RVbnRpbHx8KHRoaXMucmVzdFVudGlsPXQrdGhpcy53YWl0LHRoaXMud2FpdD1NYXRoLm1pbih0aGlzLndhaXQqMiwzZTQpLHRoaXMuYmFkU2luY2U9MCx0aGlzLnN0YWxlPSEwLHRoaXMucGMmJnRoaXMuc2VuZGluZyYmIXRoaXMuYnlSZWxheT8odGhpcy5zYXkoe3BpY3R1cmU6ITF9KSx0aGlzLnBhcmsoKSk6dGhpcy5hcHBseSgpKX1nZXQgYWxsb3dlZCgpe3JldHVybiB0aGlzLndhbnRlZCYmdGhpcy5jYXA+PU50JiZEYXRlLm5vdygpPj10aGlzLnJlc3RVbnRpbCYmdGhpcy5saW5lPT09ImZhY2UifWFzeW5jIGFwcGx5KCl7aWYodGhpcy5wYXJrZWQpe3RoaXMud2FudGVkJiZ0aGlzLmNhcD49TnQmJih0aGlzLmVhZ2VyfHx0aGlzLmFsbG93ZWQpJiZhd2FpdCB0aGlzLnJldHJ5KCk7cmV0dXJufWlmKCF0aGlzLnBjfHwhdGhpcy5vdXQpcmV0dXJuO2xldCB0PXRoaXMuc2VuZGluZz90aGlzLndhbnRlZCYmdGhpcy5jYXA+PU50JiZEYXRlLm5vdygpPj10aGlzLnJlc3RVbnRpbDp0aGlzLmFsbG93ZWQsZT1NYXRoLnJvdW5kKE1hdGgubWluKHVlLHRoaXMuY2FwKSkqMWUzO2lmKCEodD09PXRoaXMuc2VuZGluZyYmZT09PXRoaXMudG9wKSl7aWYodCYmIXRoaXMuc2VuZGluZyYmdGhpcy5zdGFsZSYmIXRoaXMuYnlSZWxheSlyZXR1cm4gdGhpcy5vcGVuKCk7aWYodCYmIXRoaXMuc2VuZGluZyYmKHRoaXMuc3RhcnRlZEF0PURhdGUubm93KCkpLHQhPT10aGlzLnNlbmRpbmcmJnRoaXMuc2F5KHtwaWN0dXJlOnR9KSx0aGlzLnNlbmRpbmc9dCx0aGlzLnRvcD1lLHRoaXMuYnlSZWxheSl7dD90aGlzLmZpbG0uc3RhcnQoZS8xZTMpOnRoaXMuZmlsbS5zdG9wKCk7cmV0dXJufXRyeXtsZXQgcz10aGlzLm91dC5nZXRQYXJhbWV0ZXJzKCk7aWYoIXMuZW5jb2RpbmdzPy5sZW5ndGgpcmV0dXJuO3MuZW5jb2RpbmdzWzBdLmFjdGl2ZT10LHMuZW5jb2RpbmdzWzBdLm1heEJpdHJhdGU9ZSxzLmRlZ3JhZGF0aW9uUHJlZmVyZW5jZT0iYmFsYW5jZWQiLGF3YWl0IHRoaXMub3V0LnNldFBhcmFtZXRlcnMocyl9Y2F0Y2h7dGhpcy50b3A9bnVsbH19fWFzeW5jIHRpY2soKXthd2FpdCB0aGlzLmFwcGx5KCk7bGV0IHQ9dGhpcy5wYyxlPXQmJiF0aGlzLnNlbmRpbmcmJnRoaXMubGluZSE9PSJmYWNlIiYmdGhpcy5saW5lIT09InZvaWNlIjtpZih0aGlzLmxvd1NpbmNlPWU/dGhpcy5sb3dTaW5jZXx8RGF0ZS5ub3coKTowLGUmJkRhdGUubm93KCktdGhpcy5sb3dTaW5jZT4yZTMpcmV0dXJuIHRoaXMucGFyaygpO2lmKHQmJnRoaXMuZmlsbSYmIXRoaXMuYnlSZWxheSYmdGhpcy53YW50ZWQmJkRhdGUubm93KCktdGhpcy5zdGFydGVkQXQ+MjIwMCYmIVsiY29ubmVjdGVkIiwiZGlzY29ubmVjdGVkIl0uaW5jbHVkZXModC5jb25uZWN0aW9uU3RhdGUpJiZ0aGlzLmRldG91cigpLHRoaXMuYnlSZWxheSYmdGhpcy5zZW5kaW5nKXt0aGlzLmticHM9dGhpcy5maWxtLmticHM7bGV0IGE9RGF0ZS5ub3coKS10aGlzLnN0YXJ0ZWRBdDthPjZlMyYmIXRoaXMuc2Vlbj90aGlzLnJlc3QoKTp0aGlzLnNlZW4mJmE+MmU0JiYodGhpcy53YWl0PTVlMyk7cmV0dXJufWlmKCF0fHwhdGhpcy5zZW5kaW5nKXt0aGlzLmticHM9MDtyZXR1cm59bGV0IHM9MS8wLG49MCxyPURhdGUubm93KCk7Zm9yKGxldCBhIG9mKGF3YWl0IHQuZ2V0U3RhdHMoKSkudmFsdWVzKCkpYS50eXBlPT09ImNhbmRpZGF0ZS1wYWlyIiYmYS5ub21pbmF0ZWQmJmEuYXZhaWxhYmxlT3V0Z29pbmdCaXRyYXRlJiYocz1hLmF2YWlsYWJsZU91dGdvaW5nQml0cmF0ZS8xZTMpLGEudHlwZT09PSJvdXRib3VuZC1ydHAiJiYobis9YS5ieXRlc1NlbnQsdGhpcy5yYXRlPWEuZnJhbWVzUGVyU2Vjb25kLHRoaXMubGltaXQ9YS5xdWFsaXR5TGltaXRhdGlvblJlYXNvbix0aGlzLmhpZ2g9YS5mcmFtZUhlaWdodCk7dGhpcy5sYXN0JiYodGhpcy5rYnBzPShuLXRoaXMubGFzdC5ieXRlcykqOC9NYXRoLm1heCgxLHItdGhpcy5sYXN0Lm5vdykpLHRoaXMubGFzdD17Ynl0ZXM6bixub3c6cn0sdGhpcy5yb29tPU1hdGgucm91bmQocyk7bGV0IG89ci10aGlzLnN0YXJ0ZWRBdDtvPjM1MDAmJnM8TnR8fG8+NWUzJiYhdGhpcy5zZWVuP3RoaXMuYmFkU2luY2U/ci10aGlzLmJhZFNpbmNlPjE0MDAmJnRoaXMucmVzdCgpOnRoaXMuYmFkU2luY2U9cjp0aGlzLmJhZFNpbmNlPTAsdGhpcy5zZWVuJiZvPjJlNCYmKHRoaXMud2FpdD01ZTMpfX0scGU9Y2xhc3N7c2hvd2luZz0hMTt0aW1lcz1bXTthbGxvd2VkPSEwO2dvb2RTaW5jZT0wO3BjPW51bGw7Y29uc3RydWN0b3IodCxlLHMpe3RoaXMuZWw9dCx0aGlzLnNheT1lLHRoaXMuZmlsbT1uZXcgYWUocyxuPT57IXRoaXMuYWxsb3dlZHx8dGhpcy5lbC5zcmNPYmplY3Q9PT1ufHwodGhpcy5lbC5zcmNPYmplY3Q9bix0aGlzLmVsLnBsYXkoKS5jYXRjaCgoKT0+e30pLHRoaXMud2F0Y2godGhpcy5wYykpfSl9dGFrZSh0KXtpaSh0KT90aGlzLmZpbG0uc2VuZChVaW50OEFycmF5Lm9mKDYsdFsyXSx0WzNdKSk6dGhpcy5wYyYmdGhpcy5maWxtLnRha2UodCl9YXN5bmMgaGVhcih0KXtpZih0LnNkcCl7dGhpcy5jbG9zZSgpO2xldCBlPXRoaXMucGM9bmV3IFJUQ1BlZXJDb25uZWN0aW9uKHJzKTtpZih0aGlzLmVhcmx5PVtdLHRoaXMuYWxsb3dlZD0hMCxlLm9uaWNlY2FuZGlkYXRlPSh7Y2FuZGlkYXRlOnN9KT0+e3MmJnRoaXMuc2F5KHtjYW5kaWRhdGU6cy50b0pTT04oKX0pfSxlLm9udHJhY2s9KHt0cmFjazpzLHJlY2VpdmVyOm59KT0+e3RyeXtuLmppdHRlckJ1ZmZlclRhcmdldD0yMDB9Y2F0Y2h7fXRoaXMuZWwuc3JjT2JqZWN0PW5ldyBNZWRpYVN0cmVhbShbc10pLHRoaXMuZWwucGxheSgpLmNhdGNoKCgpPT57fSksdGhpcy53YXRjaChlKX0sYXdhaXQgZS5zZXRSZW1vdGVEZXNjcmlwdGlvbih0LnNkcCksYXdhaXQgZS5zZXRMb2NhbERlc2NyaXB0aW9uKCksZSE9PXRoaXMucGMpcmV0dXJuO3RoaXMuc2F5KHtzZHA6ZS5sb2NhbERlc2NyaXB0aW9uLnRvSlNPTigpfSk7Zm9yKGxldCBzIG9mIHRoaXMuZWFybHkuc3BsaWNlKDApKWF3YWl0IGUuYWRkSWNlQ2FuZGlkYXRlKHMpLmNhdGNoKCgpPT57fSl9ZWxzZSB0LmNhbmRpZGF0ZT90aGlzLnBjPy5yZW1vdGVEZXNjcmlwdGlvbj9hd2FpdCB0aGlzLnBjLmFkZEljZUNhbmRpZGF0ZSh0LmNhbmRpZGF0ZSkuY2F0Y2goKCk9Pnt9KTp0aGlzLmVhcmx5Py5wdXNoKHQuY2FuZGlkYXRlKToicGljdHVyZSJpbiB0P3RoaXMuYWxsb3dlZD10LnBpY3R1cmU6dC5nb25lJiZ0aGlzLmNsb3NlKCEwKX13YXRjaCh0KXtsZXQgZT10aGlzLnR1cm5Ob3c9e307aWYodGhpcy5lbC5yZXF1ZXN0VmlkZW9GcmFtZUNhbGxiYWNrKXtsZXQgcj0oKT0+e3QhPT10aGlzLnBjfHxlIT09dGhpcy50dXJuTm93fHwodGhpcy50aW1lcy5wdXNoKHBlcmZvcm1hbmNlLm5vdygpKSx0aGlzLmVsLnJlcXVlc3RWaWRlb0ZyYW1lQ2FsbGJhY2socikpfTt0aGlzLmVsLnJlcXVlc3RWaWRlb0ZyYW1lQ2FsbGJhY2socik7cmV0dXJufWxldCBzPTAsbj1zZXRJbnRlcnZhbCgoKT0+e2lmKHQhPT10aGlzLnBjKXJldHVybiBjbGVhckludGVydmFsKG4pO2xldCByPXRoaXMuZWwuZ2V0VmlkZW9QbGF5YmFja1F1YWxpdHk/LigpLnRvdGFsVmlkZW9GcmFtZXM/P3RoaXMuZWwud2Via2l0RGVjb2RlZEZyYW1lQ291bnQ/PzA7Zm9yKDtzPHI7cysrKXRoaXMudGltZXMucHVzaChwZXJmb3JtYW5jZS5ub3coKSk7cz1yfSw2MCl9bG9vaygpe2xldCB0PXBlcmZvcm1hbmNlLm5vdygpO3RoaXMudGltZXM9dGhpcy50aW1lcy5maWx0ZXIobj0+dC1uPDE1MDApO2xldCBlPXQtKHRoaXMudGltZXMuYXQoLTEpPz8tMS8wKSxzPXRoaXMudGltZXMubGVuZ3RoLzEuNTtyZXR1cm4gdGhpcy5zaG93aW5nPyghdGhpcy5hbGxvd2VkfHxlPjY1MHx8czw0KSYmdGhpcy50dXJuKCExKTp0aGlzLmFsbG93ZWQmJmU8MzAwJiZzPjc/KHRoaXMuZ29vZFNpbmNlfHw9dCx0LXRoaXMuZ29vZFNpbmNlPjI1MCYmdGhpcy50dXJuKCEwKSk6dGhpcy5nb29kU2luY2U9MCx0aGlzLnNob3dpbmd9dHVybih0KXt0aGlzLnNob3dpbmc9dCx0aGlzLmdvb2RTaW5jZT0wLHRoaXMuc2F5KHtzZWVpbmc6dH0pfWNsb3NlKHQ9ITEpe3RoaXMuZmlsbS5jbG9zZSgpO2xldCBlPXRoaXMuc2hvd2luZzt0aGlzLnBjPy5jbG9zZSgpLHRoaXMucGM9bnVsbCxjbGVhclRpbWVvdXQodGhpcy53aXBlKSx0P3RoaXMud2lwZT1zZXRUaW1lb3V0KCgpPT57dGhpcy5wY3x8KHRoaXMuZWwuc3JjT2JqZWN0PW51bGwpfSwxZTMpOnRoaXMuZWwuc3JjT2JqZWN0PW51bGwsdGhpcy50aW1lcz1bXSx0aGlzLnNob3dpbmc9ITEsZSYmdGhpcy5zYXkoe3NlZWluZzohMX0pfX07ZnVuY3Rpb24gZ2UoaCx0LGUscyxuKXtsZXR7UzpyLG94Om8sb3k6aX09ZS5zZXR0bGVkKHMudyxzLmgpLGE9ZS5ob21lPz97eDp0LzIseTouNDUsaDouNH0sbD10PDEmJm4udz5uLmgsdT1NYXRoLm1heChsPzA6ci9hLmgsbi5oLGw/MDpuLncvdCksYz0odyxNKT0+TWF0aC5taW4oTWF0aC5tYXgoMCxNKSxNYXRoLm1heChNYXRoLm1pbigwLE0pLHcpKSxmPWMocy54K28tYS54KnUsbi53LXUqdCksZD1jKHMueStpLWEueSp1LG4uaC11KTtlLm9uRmFjZT17UzphLmgqdSxveDpmK2EueCp1LXMueCxveTpkK2EueSp1LXMueX0saC5zdHlsZS53aWR0aD1gJHt1KnR9cHhgLGguc3R5bGUuaGVpZ2h0PWAke3V9cHhgLGguc3R5bGUudHJhbnNmb3JtPWB0cmFuc2xhdGUoJHtmfXB4LCR7ZH1weClgfXZhciB5ZT1oPT57bGV0IHQ9TWF0aC5tYXgoMSxNYXRoLnJvdW5kKGgvMWUzKSk7aWYodDw2MClyZXR1cm5gJHt0fSBzZWNvbmQke3Q9PT0xPyIiOiJzIn0gYWdvYDtsZXQgZT1NYXRoLmZsb29yKHQvNjApO3JldHVybiBlPDYwP2Ake2V9IG1pbnV0ZSR7ZT09PTE/IiI6InMifSBhZ29gOmAke01hdGguZmxvb3IoZS82MCl9IGggJHtlJTYwfSBtaW4gYWdvYH0sUXQ9IlN0aWxsIEhlcmUiLG5pPWg9Pmg9PT1RdD9oLnNwbGl0KCIgIik6aC5tYXRjaCgvXiguKlxkKSAoXEQrIGFnbykkLyk/LnNsaWNlKDEpPz9udWxsO2Z1bmN0aW9uIGJlKGgsdCl7aWYoaC50ZXh0Q29udGVudD09PXQpcmV0dXJuO2xldCBlPW5pKHQpO2lmKGguY2xhc3NMaXN0LnRvZ2dsZSgidHdvIiwhIWUpLCFlKXtoLnRleHRDb250ZW50PXQ7cmV0dXJufWxldFtzLG5dPWUubWFwKChyLG8pPT57bGV0IGk9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgic3BhbiIpO3JldHVybiBpLmNsYXNzTmFtZT1vPyJiIjpyLmxlbmd0aD4zJiZ0IT09UXQ/ImEgbG9uZyI6ImEiLGkudGV4dENvbnRlbnQ9cixpfSk7aC5yZXBsYWNlQ2hpbGRyZW4ocywiICIsbil9dmFyIG9pPW1hdGNoTWVkaWEoIihwcmVmZXJzLXJlZHVjZWQtbW90aW9uOnJlZHVjZSkiKS5tYXRjaGVzLHdlPWNsYXNze2xpdD0iIjtmaWd1cmU9bmV3IFo7Y29uc3RydWN0b3IodCxlPXQucXVlcnlTZWxlY3RvcigiLnJlYWwgdmlkZW8iKSl7dGhpcy5yb290PXQsdGhpcy52aWRlbz1lLHRoaXMuY2FudmFzPXQucXVlcnlTZWxlY3RvcigiY2FudmFzIiksdGhpcy53b3Jkcz10LnF1ZXJ5U2VsZWN0b3IoIi53b3JkcyIpfWxvb2sodCl7dGhpcy5maWd1cmUubG9vaz17Li4udGhpcy5maWd1cmUubG9vaywuLi50fX1mcmVzaCh0PXRoaXMuZmlndXJlLmxvb2spe3RoaXMuZmlndXJlPW5ldyBaKHQpfWRyYXcodCxlLHtyZWFsOnM9ITEsc2F5Om49bnVsbCxzaGFycDpyPTIsb3V0bGluZTpvPSExfT17fSl7bGV0IGk9dGhpcy5jYW52YXMsYT1NYXRoLm1pbihyLGRldmljZVBpeGVsUmF0aW98fDEpLGw9aS5jbGllbnRXaWR0aCx1PWkuY2xpZW50SGVpZ2h0O2lmKCFsfHwhdSlyZXR1cm47KGkud2lkdGghPT1NYXRoLnJvdW5kKGwqYSl8fGkuaGVpZ2h0IT09TWF0aC5yb3VuZCh1KmEpKSYmKGkud2lkdGg9TWF0aC5yb3VuZChsKmEpLGkuaGVpZ2h0PU1hdGgucm91bmQodSphKSx0aGlzLmZpZ3VyZS5kcmF3bj0iIix0aGlzLnNoYXBlJiYodGhpcy5zaGFwZS5kcmF3bj0iIikpO2xldCBjPWkuZ2V0Q29udGV4dCgiMmQiKSxmPSFzJiYob3x8IXRoaXMuZmlndXJlLmhvbWUmJlsid2FpdGluZyIsImF3YXkiLCJzaWxlbnQiXS5pbmNsdWRlcyh0LmxldmVsKSk7Yy5zZXRUcmFuc2Zvcm0oYSwwLDAsYSwwLDApLGY/KHRoaXMuc2hhcGU/Pz1uZXcgWix0aGlzLnNoYXBlLmxvb2s9dGhpcy5maWd1cmUubG9vayx0aGlzLnNoYXBlLnBvc2UoITEpKToodGhpcy5maWd1cmUudmlkZW89cyx0aGlzLmZpZ3VyZS51cGRhdGUodCxlKSk7bGV0IGQ9Zj90aGlzLnNoYXBlOnRoaXMuZmlndXJlO3RoaXMud2FzIT09ZCYmKHRoaXMud2FzPWQsZC5kcmF3bj0iIiksdGhpcy5zZWF0JiYoZC5zZWF0PXRoaXMuc2VhdCksdGhpcy5mbG9vciYmKGQuZmxvb3I9dGhpcy5mbG9vciksZC5jYWxtPW9pLGQucXVpZXQ9ITAsZC5kcmF3KGMsbCx1KTtsZXQgdz10aGlzLnZpZGVvO3c/LnZpZGVvV2lkdGgmJmdlKHcsdy52aWRlb1dpZHRoL3cudmlkZW9IZWlnaHQsZCx7eDowLHk6MCx3OmwsaDp1fSx7dzpsLGg6dX0pO2xldHtza3k6TX09ZC5zY2VuZSgpO2lmKHRoaXMubGl0IT09TSYmKHRoaXMubGl0PU0sdGhpcy5yb290LnN0eWxlLnNldFByb3BlcnR5KCItLXNreSIsTSkpLHRoaXMucm9vdC5jbGFzc0xpc3QudG9nZ2xlKCJ2aWRlbyIscyksdGhpcy53b3Jkcyl7bGV0IGs9IXMmJiEhKG4/LmJpZ3x8bj8uc21hbGwpO2lmKHRoaXMud29yZHMuY2xhc3NMaXN0LnRvZ2dsZSgib24iLGspLHRoaXMud29yZHMuY2xhc3NMaXN0LnRvZ2dsZSgic2luY2UiLCEhbj8ub3Zlciksaylmb3IobGV0IEggb2ZbIm92ZXIiLCJiaWciLCJzbWFsbCJdKWJlKHRoaXMud29yZHMucXVlcnlTZWxlY3RvcihgLiR7SH1gKSxuW0hdPz8iIil9fX07dmFyIHJpPWByZWdpc3RlclByb2Nlc3NvcignbGlzdGVuJywgY2xhc3MgZXh0ZW5kcyBBdWRpb1dvcmtsZXRQcm9jZXNzb3IgewogIGNvbnN0cnVjdG9yKCkgeyBzdXBlcigpOyB0aGlzLmJ1ZiA9IG5ldyBGbG9hdDMyQXJyYXkoJHs0OCpudH0pOyB0aGlzLm4gPSAwOyB9CiAgcHJvY2VzcyhpbnB1dHMpIHsgY29uc3QgeCA9IGlucHV0c1swXVswXTsgaWYgKCF4KSByZXR1cm4gdHJ1ZTsKICAgIGZvciAobGV0IGkgPSAwOyBpIDwgeC5sZW5ndGg7IGkrKykgeyB0aGlzLmJ1Zlt0aGlzLm4rK10gPSB4W2ldOyBpZiAodGhpcy5uID09PSB0aGlzLmJ1Zi5sZW5ndGgpIHsgdGhpcy5wb3J0LnBvc3RNZXNzYWdlKHRoaXMuYnVmLnNsaWNlKCkpOyB0aGlzLm4gPSAwOyB9IH0gcmV0dXJuIHRydWU7IH0gfSlgO3ZhciBhaT17Y2hhbm5lbENvdW50OjEsZWNob0NhbmNlbGxhdGlvbjohMCxub2lzZVN1cHByZXNzaW9uOiEwLGF1dG9HYWluQ29udHJvbDohMH0sYXM9e2NvZGVjOiJvcHVzIixzYW1wbGVSYXRlOjQ4ZTMsbnVtYmVyT2ZDaGFubmVsczoxLGJpdHJhdGU6OGUzLGJpdHJhdGVNb2RlOiJ2YXJpYWJsZSIsb3B1czp7YXBwbGljYXRpb246InZvaXAiLHNpZ25hbDoidm9pY2UiLGZyYW1lRHVyYXRpb246bnQqMWUzLGNvbXBsZXhpdHk6OSx1c2VkdHg6ITF9fSxNZT1jbGFzc3ttdXRlZD0hMTtsb3VkPTA7cXVldWU9W107Y29uc3RydWN0b3IodCxlPW51bGwpe3RoaXMub25QaWVjZT10LHRoaXMuc3BhcmU9ZX1hc3luYyBzdGFydCh0PW51bGwpe3RoaXMuc3RyZWFtPXQ/P2F3YWl0IG5hdmlnYXRvci5tZWRpYURldmljZXMuZ2V0VXNlck1lZGlhKHthdWRpbzphaX0pLHRoaXMuY3R4PW5ldyBBdWRpb0NvbnRleHQoe3NhbXBsZVJhdGU6NDhlM30pO2xldCBlPVVSTC5jcmVhdGVPYmplY3RVUkwobmV3IEJsb2IoW3JpXSx7dHlwZToidGV4dC9qYXZhc2NyaXB0In0pKTtpZihhd2FpdCB0aGlzLmN0eC5hdWRpb1dvcmtsZXQuYWRkTW9kdWxlKGUpLFVSTC5yZXZva2VPYmplY3RVUkwoZSksZ2xvYmFsVGhpcy5BdWRpb0VuY29kZXImJmF3YWl0IEF1ZGlvRW5jb2Rlci5pc0NvbmZpZ1N1cHBvcnRlZChhcykudGhlbihpPT5pLnN1cHBvcnRlZCwoKT0+ITEpKXRoaXMuZW5jb2Rlcj1uZXcgQXVkaW9FbmNvZGVyKHtvdXRwdXQ6aT0+e2xldCBhPXRoaXMud2hlbihpLnRpbWVzdGFtcCksbD1uZXcgVWludDhBcnJheShpLmJ5dGVMZW5ndGgpO2kuY29weVRvKGwpLGEhPW51bGwmJmwubGVuZ3RoPjMmJnRoaXMub25QaWVjZShhLGwpfSxlcnJvcjppPT57Y29uc29sZS5lcnJvcihpKSx0aGlzLnN0b3AoKSx0aGlzLm9uRmFpbD8uKGkpfX0pO2Vsc2V7aWYoIXRoaXMuc3BhcmUpdGhyb3cgbmV3IEVycm9yKCJUaGlzIGJyb3dzZXIgY2FuJ3Qgc2VuZCBhIHZvaWNlLiIpO3RoaXMub3duPWF3YWl0IHRoaXMuc3BhcmUoKX10aGlzLmVuY29kZXI/LmNvbmZpZ3VyZShhcyk7bGV0IG49bmV3IEF1ZGlvV29ya2xldE5vZGUodGhpcy5jdHgsImxpc3RlbiIse251bWJlck9mT3V0cHV0czowfSk7dGhpcy5jdHguY3JlYXRlTWVkaWFTdHJlYW1Tb3VyY2UodGhpcy5zdHJlYW0pLmNvbm5lY3Qobik7bGV0IHI9MCxvPTk5O24ucG9ydC5vbm1lc3NhZ2U9KHtkYXRhOml9KT0+e2lmKCF0aGlzLm93biYmdGhpcy5lbmNvZGVyLnN0YXRlIT09ImNvbmZpZ3VyZWQiKXJldHVybjtsZXQgYT0wO2ZvcihsZXQgZiBvZiBpKWErPWYqZjtsZXQgbD1NYXRoLnNxcnQoYS9pLmxlbmd0aCk7dGhpcy5sb3VkPU1hdGgubWF4KGwsdGhpcy5sb3VkKi44KSxvPWw+LjAwNj8wOm8rMTtsZXQgdT10aGlzLm11dGVkfHxvPjg/bnVsbDpEYXRlLm5vdygpLW50O2lmKHRoaXMub3duKXtsZXQgZj10aGlzLm93bihpKTt1IT09bnVsbCYmZi5sZW5ndGg+MyYmdGhpcy5vblBpZWNlKHUsZik7cmV0dXJufXRoaXMucXVldWUucHVzaCh7c3RhbXA6cixhdDp1fSk7bGV0IGM9bmV3IEF1ZGlvRGF0YSh7Zm9ybWF0OiJmMzIiLHNhbXBsZVJhdGU6NDhlMyxudW1iZXJPZkZyYW1lczppLmxlbmd0aCxudW1iZXJPZkNoYW5uZWxzOjEsdGltZXN0YW1wOnIsZGF0YTppfSk7cis9bnQqMWUzLHRoaXMuZW5jb2Rlci5lbmNvZGUoYyksYy5jbG9zZSgpfX13aGVuKHQpe2xldCBlPXRoaXMucXVldWU7Zm9yKDtlLmxlbmd0aD4xJiZNYXRoLmFicyhlWzFdLnN0YW1wLXQpPD1NYXRoLmFicyhlWzBdLnN0YW1wLXQpOyllLnNoaWZ0KCk7cmV0dXJuIGUuc2hpZnQoKT8uYXR9c3RvcCgpe3RoaXMuc3RyZWFtPy5nZXRUcmFja3MoKS5mb3JFYWNoKHQ9PnQuc3RvcCgpKSx0aGlzLmVuY29kZXI/LnN0YXRlPT09ImNvbmZpZ3VyZWQiJiZ0aGlzLmVuY29kZXIuY2xvc2UoKSx0aGlzLmN0eD8uc3RhdGUhPT0iY2xvc2VkIiYmdGhpcy5jdHg/LmNsb3NlKCksdGhpcy5zdHJlYW09bnVsbH19LGtlPWNsYXNze2VuZD0wO25leHQ9bnVsbDtwbGF5aW5nPW5ldyBTZXQ7Y29uc3RydWN0b3IoKXt0aGlzLmN0eD1uZXcoZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQ/P2dsb2JhbFRoaXMud2Via2l0QXVkaW9Db250ZXh0KSx0aGlzLnJvdXRlKCExKSx0aGlzLmN0eC5yZXN1bWUoKX1yb3V0ZSh0KXt0cnl7bmF2aWdhdG9yLmF1ZGlvU2Vzc2lvbi50eXBlPXQ/InBsYXktYW5kLXJlY29yZCI6InBsYXliYWNrIn1jYXRjaHt9fWFzeW5jIGxvYWQodCl7bGV0IGU9bmV3IHQoe2NoYW5uZWxzOjEsc3RyZWFtQ291bnQ6MSxjb3VwbGVkU3RyZWFtQ291bnQ6MCxjaGFubmVsTWFwcGluZ1RhYmxlOlswXX0pO3JldHVybiBhd2FpdCBlLnJlYWR5LHRoaXMuZGVjb2Rlcj1lLHRoaXN9cGxheSh7dCxwaWVjZXM6ZSx3YWl0OnN9KXtpZighdGhpcy5kZWNvZGVyfHx0aGlzLmN0eC5zdGF0ZSE9PSJydW5uaW5nIilyZXR1cm47bGV0IG49dGhpcy5jdHguY3VycmVudFRpbWU7ZS5mb3JFYWNoKChyLG8pPT57bGV0e2NoYW5uZWxEYXRhOmksc2FtcGxlc0RlY29kZWQ6YX09dGhpcy5kZWNvZGVyLmRlY29kZUZyYW1lKHIpO2lmKCFhKXJldHVybjtsZXQgbD10K28qbnQsdT1uKyhzK28qbnQpLzFlMztpZih0aGlzLm5leHQhPT1udWxsJiZNYXRoLmFicyhsLXRoaXMubmV4dCk8NSYmTWF0aC5hYnModGhpcy5lbmQtdSk8LjI1JiZ0aGlzLmVuZD5uKXU9dGhpcy5lbmQ7ZWxzZXtpZih0aGlzLmVuZD5NYXRoLm1heChuLHUpKy4wMilyZXR1cm47dT1NYXRoLm1heCh1LHRoaXMuZW5kKX1pZih0aGlzLm5leHQ9bCtudCx1PG4tLjAyKXtpZih1PG4tLjMpcmV0dXJuO3U9bn1sZXQgYz10aGlzLmN0eC5jcmVhdGVCdWZmZXIoMSxhLDQ4ZTMpO2MuY29weVRvQ2hhbm5lbChpWzBdLnN1YmFycmF5KDAsYSksMCk7bGV0IGY9dGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7Zi5idWZmZXI9YyxmLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pLGYuc3RhcnQodSksdGhpcy5wbGF5aW5nLmFkZChmKSxmLm9uZW5kZWQ9KCk9PnRoaXMucGxheWluZy5kZWxldGUoZiksdGhpcy5lbmQ9dSthLzQ4ZTMsdGhpcy5oZWFyZD0odGhpcy5oZWFyZD8/MCkrMX0pfWh1c2goKXtmb3IobGV0IHQgb2YgdGhpcy5wbGF5aW5nKXRyeXt0LnN0b3AoKX1jYXRjaHt9dGhpcy5wbGF5aW5nLmNsZWFyKCksdGhpcy5uZXh0PW51bGwsdGhpcy5lbmQ9MH19O3ZhciB2PWg9PmRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGgpLE49KGgsdCk9Pnt2KGgpLnRleHRDb250ZW50IT09dCYmKHYoaCkudGV4dENvbnRlbnQ9dCl9LHg9bnVsbCxzdCxSdD1uZXcgeHQsQmU9bmV3IEF0LFY9bmV3IFooe2hhaXI6InNob3J0In0pLGhzPW51bGwsZHQ9bnVsbCxHdD0iIixPdD1udWxsLHBzPSIiLEh0PW5ldyB4dCxtcz1uZXcgQXQ7dmFyIGdzPWg9PntzdD8ucmVhZHlTdGF0ZT09PTEmJnN0LnNlbmQoaCl9LEc9aD0+e3N0Py5yZWFkeVN0YXRlPT09MSYmc3Quc2VuZChKU09OLnN0cmluZ2lmeShoKSl9O2Z1bmN0aW9uIGNpKCl7c3Q9bmV3IFdlYlNvY2tldChgd3M6Ly8ke2xvY2F0aW9uLmhvc3R9L2ApLHN0LmJpbmFyeVR5cGU9ImFycmF5YnVmZmVyIjtsZXQgaD1zdDtzdC5vbm1lc3NhZ2U9KHtkYXRhOnR9KT0+e2lmKHR5cGVvZiB0PT0ic3RyaW5nIilyZXR1cm4gbWkoSlNPTi5wYXJzZSh0KSk7bGV0IGU9bmV3IFVpbnQ4QXJyYXkodCk7aWYoZVswXT09PVhlKXtmb3IobGV0IHMgb2YgRWUoZSkucGFja2V0cylSdC5hY2NlcHQocyxEYXRlLm5vdygpKTtSdC50YWtlVm9pY2UoRGF0ZS5ub3coKSl9ZWxzZSBpZihlWzBdPT09WmUpZm9yKGxldCBzIG9mIEVlKGUpLnBhY2tldHMpdHJ5e0h0LmFjY2VwdChzLERhdGUubm93KCkpfWNhdGNoKG4pe2NvbnNvbGUud2FybihuKX1lbHNlIGVbMF09PT05P2ZpKGUpOmVbMF09PT01P2x0LnRha2UoZSk6ZVswXT09PTYmJlc/LmdvdChlKX0sc3Qub25jbG9zZT0oe2NvZGU6dH0pPT57aWYoaD09PXN0KXtXPy5jbG9zZSgpLGx0LmNsb3NlKCksZHQ/LnN0b3AoKSxkdD1udWxsLGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnJlbW92ZSgiaW5jYWxsIiwiZGV0YWlscyIpLHYoInRoZW0iKS5oaWRkZW49digiYmFyIikuaGlkZGVuPSEwO2ZvcihsZXQgZSBvZlsic2V0dXAiLCJzdGFydGluZyIsIm9uIiwia2VwdGJveCJdKXYoZSkuaGlkZGVuPSEwO3YoImJhZCIpLmhpZGRlbj0hMSxOKCJiYWR0ZXh0Iix0PT09NDAwMT8iU3RpbGwgSGVyZSBpcyBvcGVuIGluIGFub3RoZXIgd2luZG93LiI6IlRoZSBibGFjayB3aW5kb3cgd2FzIGNsb3NlZCwgc28gdGhlIGNhbWVyYSBpcyBvZmYuIiksTigiYmFkbW9yZSIsdD09PTQwMDE/IiI6IlN0YXJ0IGl0IGFnYWluLCB0aGVuIHJlZnJlc2ggdGhpcyBwYWdlLiIpfX19dmFyIFc9bnVsbCxBZT1udWxsLHlzPTAsb3Q9digiY2FtIikuZ2V0Q29udGV4dCgiMmQiLHthbHBoYTohMX0pO2Z1bmN0aW9uIGZpKGgpe2xldCB0PW5ldyBEYXRhVmlldyhoLmJ1ZmZlcixoLmJ5dGVPZmZzZXQpLGU9dC5nZXRVaW50MTYoMiwhMCkscz10LmdldFVpbnQxNig0LCEwKSxuPW5ldyBWaWRlb0ZyYW1lKGguc3ViYXJyYXkoOCkse2Zvcm1hdDoiSTQyMCIsY29kZWRXaWR0aDplLGNvZGVkSGVpZ2h0OnMsdGltZXN0YW1wOk1hdGgucm91bmQocGVyZm9ybWFuY2Uubm93KCkqMWUzKX0pOyhvdC5jYW52YXMud2lkdGghPT1lfHxvdC5jYW52YXMuaGVpZ2h0IT09cykmJihvdC5jYW52YXMud2lkdGg9ZSxvdC5jYW52YXMuaGVpZ2h0PXMpLG90LmRyYXdJbWFnZShuLDAsMCkseXM9RGF0ZS5ub3coKSxBZSYmQWUuZGVzaXJlZFNpemU+MD9BZS53cml0ZShuKS5jYXRjaCgoKT0+e30pOm4uY2xvc2UoKX1mdW5jdGlvbiB1aSgpe2lmKGdsb2JhbFRoaXMuTWVkaWFTdHJlYW1UcmFja0dlbmVyYXRvcil7bGV0IGg9bmV3IE1lZGlhU3RyZWFtVHJhY2tHZW5lcmF0b3Ioe2tpbmQ6InZpZGVvIn0pO3JldHVybiBoLmNvbnRlbnRIaW50PSJtb3Rpb24iLEFlPWgud3JpdGFibGUuZ2V0V3JpdGVyKCksaH1yZXR1cm4gb3QuY2FudmFzLmNhcHR1cmVTdHJlYW0oMjQpLmdldFZpZGVvVHJhY2tzKClbMF19ZnVuY3Rpb24gTmUoKXsheD8udmlkZW98fCFnbG9iYWxUaGlzLlJUQ1BlZXJDb25uZWN0aW9ufHwoVz8/PW5ldyBkZSh1aSgpLGg9Pkcoe2RvOiJydGMiLG1lc3NhZ2U6aH0pLCgpPT5vdC5jYW52YXMsZ3MpLFcuYmVnaW4oKS5jYXRjaChoPT5jb25zb2xlLndhcm4oInZpZGVvIixoKSkpfXZhciBLdD1uZXcgd2UodigidGhlbSIpKSxsdD1uZXcgcGUodigidGhlbXYiKSxoPT5HKHtkbzoicnRjIixtZXNzYWdlOnsuLi5oLHdheToidXAifX0pLGdzKSxkaT12KCJzb2Z0IikuZ2V0Q29udGV4dCgiMmQiLHthbHBoYTohMX0pLGxzPTAsY3M9IiI7ZnVuY3Rpb24gcGkoaCx0KXtsZXQgZT14LnBob25lLHM9ZS5tZT8/e30sbj14LnRoZW18fCJUaGV5IixyPW1zLmVhc2UoSHQubG9vayh0KSx0KSxvPWx0Lmxvb2soKSYmcy5jYW1lcmE9PT0ib24iLGk9eC5xdWlldD42ZTM7Zm9yKGxldCBkIG9mIEh0LnRha2VWb2ljZSh0KSlPdD8ucGxheShkKTtsZXQgYT1udWxsLGw9bz8iIjoiVGhlaXIgbmV0d29yayBjYW4ndCBjYXJyeSB2aWRlbyIsdT0oZCx3LE0pPT4oe292ZXI6ZCxiaWc6eWUodyksc21hbGw6TX0pO2lmKCFlLmFuc3dlcmVkfHxpKWE9dShgTGFzdCBoZWFyZCBmcm9tICR7eC50aGVtfHwidGhlbSJ9YCx4LnF1aWV0LCJOb3RoaW5nIGlzIGdldHRpbmcgdGhyb3VnaC4iKSxsPSJUcnlpbmcgdG8gcmVhY2ggdGhlbSI7ZWxzZSBpZihzLmNhbWVyYT09PSJhc2tpbmciKWE9e2JpZzoiVGhleSBhbnN3ZXJlZCIsc21hbGw6IldhaXRpbmcgZm9yIHRoZW0gdG8gYWxsb3cgdGhlIGNhbWVyYS4ifSxsPSIiO2Vsc2UgaWYocy5jYW1lcmEhPT0ib24iKWE9e2JpZzpuPT09IlRoZXkiPyJPbiB0aGUgY2FsbCI6bixzbWFsbDpzLm1pYz09PSJvbiI/IlRoZWlyIGNhbWVyYSBpcyBvZmYuIFlvdSBjYW4gaGVhciB0aGVtLiI6cy5jYW1lcmE9PT0ibm9uZSImJnMubWljPT09Im5vbmUiPyJUaGV5IGNhbiBzZWUgYW5kIGhlYXIgeW91LiBUaGlzIGxpbmsgY2FuJ3QgdXNlIHRoZWlyIGNhbWVyYS4iOiJUaGVpciBjYW1lcmEgaXMgb2ZmLiJ9LGw9IiI7ZWxzZSBpZihyLmxldmVsPT09ImF3YXkiJiZzLnRyYWNrZXI9PT0icmVhZHkiKXtsZXQgZD1yLmxheWVycy52b2ljZTthPXUoYExhc3Qgc2F3ICR7eC50aGVtfHwidGhlbSJ9YCxyLnNlZW5BZ28/PzAsZD8iWW91IGNhbiBzdGlsbCBoZWFyIHRoZW0uIjoiVGhlaXIgY2FtZXJhIGNhbid0IHNlZSB0aGVtLiIpLGw9IiJ9ZWxzZSByLmxldmVsPT09InNpbGVudCImJnMudHJhY2tlcj09PSJyZWFkeSI/KGE9dShgTGFzdCBoZWFyZCBmcm9tICR7eC50aGVtfHwidGhlbSJ9YCxyLmhlYXJkQWdvLCJOb3RoaW5nIGlzIGdldHRpbmcgdGhyb3VnaC4iKSxsPSJUcnlpbmcgdG8gcmVhY2ggdGhlbSIpOnIuaGVsZD9sPSJUaGVpciBuZXR3b3JrIGp1c3QgZHJvcHBlZCI6ci5sZXZlbD09PSJmYWNlIj9sPSJUaGVpciBuZXR3b3JrIGlzIHdlYWssIHNvIHRoaXMgaXMgYSBkcmF3aW5nIHRoYXQgbW92ZXMgYXMgdGhleSBkbyI6ci5sZXZlbD09PSJwdWxzZSImJkh0LnNlZW5UIT09dm9pZCAwPyhhPXtiaWc6UXQsc21hbGw6YCR7bj09PSJUaGV5Ij8iVGhleSdyZSI6YCR7bn0gaXNgfSB0aGVyZS4gVGhlIG5ldHdvcmsgaXMgdG9vIHdlYWsgZm9yIGEgcGljdHVyZS5gfSxsPSIiKTooYT17YmlnOkRhdGUubm93KCktKGUuc2luY2U/PzApPDZlMz8iT25lIG1vbWVudCI6IkNvbm5lY3RlZCIsc21hbGw6ci5sYXllcnMudm9pY2U/IllvdSBjYW4gaGVhciB0aGVtLiBUaGVpciBwaWN0dXJlIGlzbid0IHRocm91Z2ggeWV0LiI6IlRoZWlyIHBpY3R1cmUgaXNuJ3QgdGhyb3VnaCB5ZXQuIn0sbD0iIik7byYmKGE9bnVsbCk7bGV0IGM9bz8idmlkZW8iOmAke3IubGV2ZWx9JHtsfSR7YT8ub3Zlcj8/YT8uYmlnPz8iIn1gO2MhPT1jcyYmKGNzPWMsTigic3Bva2VuIixvP2BZb3UgY2FuIHNlZSAke3gudGhlbXx8InRoZW0ifSBvbiB2aWRlby5gOlthPy5vdmVyLGE/LmJpZyxhPy5zbWFsbCxsXS5maWx0ZXIoQm9vbGVhbikuam9pbigiLiAiKSkpO2xldCBmPSFlLmFuc3dlcmVkfHxpP3suLi5yLGxldmVsOiJzaWxlbnQiLGZhY2U6bnVsbCxicmVhdGg6bnVsbCxiZWF0Om51bGwsaGVhcnRLbm93bjohMX06cjtLdC5kcmF3KGYsaCx7cmVhbDpvLHNheTphLG91dGxpbmU6cy5jYW1lcmEhPT0ib24ifSksTigidGhlbW5hbWUiLHgudGhlbXx8IiIpLE4oInRoZW1saW5lIixvPyIiOmwpLG8mJnQtbHM+MTYwJiYobHM9dCxkaS5kcmF3SW1hZ2UodigidGhlbXYiKSwwLDAsMzIsMjQpKX1mdW5jdGlvbiBtaShoKXtpZihoLnR5cGU9PT0ic2Vzc2lvbiIpUnQ9bmV3IHh0LEJlPW5ldyBBdCxWPW5ldyBaKHg/Lmxvb2s/P3toYWlyOiJzaG9ydCJ9KTtlbHNlIGlmKGgudHlwZT09PSJhbnN3ZXJlZCIpUnQ9bmV3IHh0LEJlPW5ldyBBdCxoLmJhY2t8fChIdD1uZXcgeHQsbXM9bmV3IEF0LEt0LmZyZXNoKCksSXQoYCR7eD8udGhlbXx8IlRoZXkifSBhbnN3ZXJlZGApKSxOZSgpO2Vsc2UgaWYoaC50eXBlPT09Imh1bmciKWx0LmNsb3NlKCksSXQoYCR7eD8udGhlbXx8IlRoZXkifSBsZWZ0IHRoZSBjYWxsYCk7ZWxzZSBpZihoLnR5cGU9PT0icnRjIikoaC53YXk9PT0idXAiP2x0LmhlYXIoaCk6Vz8uaGVhcihoKSk/LmNhdGNoKHQ9PmNvbnNvbGUud2FybigidmlkZW8iLHQpKTtlbHNlIGlmKGgudHlwZT09PSJjcm93ZGVkIilXPy5yZXN0KCk7ZWxzZSBpZihoLnR5cGU9PT0ib29wcyIpSXQoaC50ZXh0KSx2KCJrZWVwIikuZGlzYWJsZWQ9ITE7ZWxzZSBpZihoLnR5cGU9PT0ic3RhdGUiKXtsZXQgdD14O3g9aCx3cyh0KX19dmFyIGZzO2Z1bmN0aW9uIEl0KGgpe04oInRvYXN0IixoKSx2KCJ0b2FzdCIpLmhpZGRlbj0hMSxjbGVhclRpbWVvdXQoZnMpLGZzPXNldFRpbWVvdXQoKCk9Pnt2KCJ0b2FzdCIpLmhpZGRlbj0hMH0sMzUwMCl9dmFyIGJzPWFzeW5jIGg9Pnt0cnl7YXdhaXQgbmF2aWdhdG9yLmNsaXBib2FyZC53cml0ZVRleHQoaCksSXQoIkxpbmsgY29waWVkIil9Y2F0Y2h7SXQoIlNlbGVjdCB0aGUgbGluayBhbmQgcHJlc3MgQ3RybCtDIil9fSxnaT1oPT57eC5sb29rPXsuLi54Lmxvb2ssLi4uaH0sRyh7ZG86InNldHVwIixsb29rOngubG9va30pLHdzKHgpfSx5aT1zcyh2KCJoYWlyIiksdigieW91IiksZ2kpO3YoInJlbGF5Iikub25jaGFuZ2U9KCk9Pkcoe2RvOiJzZXR1cCIscmVsYXk6digicmVsYXkiKS52YWx1ZX0pO3YoInRoZW1pbiIpLm9uaW5wdXQ9KCk9Pkcoe2RvOiJ0aGVtIixuYW1lOnYoInRoZW1pbiIpLnZhbHVlfSk7digibmFtZSIpLm9uY2hhbmdlPSgpPT5HKHtkbzoic2V0dXAiLG5hbWU6digibmFtZSIpLnZhbHVlfSk7digic3RhcnQiKS5vbmNsaWNrPWFzeW5jKCk9PntpZighdigibmFtZSIpLnZhbHVlLnRyaW0oKSlyZXR1cm4gdigibmFtZSIpLmZvY3VzKCksSXQoIkFkZCB5b3VyIG5hbWUgZmlyc3QiKTtpZih2KCJzdGFydCIpLmRpc2FibGVkPSEwLEcoe2RvOiJzZXR1cCIsbmFtZTp2KCJuYW1lIikudmFsdWUsLi4udigia2V5IikudmFsdWUudHJpbSgpP3trZXk6digia2V5IikudmFsdWV9Ont9fSksdigia2V5IikudmFsdWU9IiIsT3Q/Pz1uZXcga2UsT3QuZGVjb2Rlcnx8T3QubG9hZChLKSwhZHQpe2xldCBoPW5ldyBNZSgodCxlKT0+e2lmKHN0Py5yZWFkeVN0YXRlIT09MSlyZXR1cm47bGV0IHM9bmV3IFVpbnQ4QXJyYXkoOStlLmxlbmd0aCk7bmV3IERhdGFWaWV3KHMuYnVmZmVyKS5zZXRGbG9hdDY0KDEsdCwhMCkscy5zZXQoZSw5KSxzdC5zZW5kKHMpfSk7dHJ5e2F3YWl0IGguc3RhcnQoKSxkdD1oLEd0PSIifWNhdGNoKHQpe0d0PXQubmFtZT09PSJOb3RBbGxvd2VkRXJyb3IiPyJNaWNyb3Bob25lIGJsb2NrZWQiOiJObyBtaWNyb3Bob25lIn19Ryh7ZG86InN0YXJ0In0pLHNldFRpbWVvdXQoKCk9Pnt2KCJzdGFydCIpLmRpc2FibGVkPSExfSwxNTAwKX07digiYmFybW9yZSIpLm9uY2xpY2s9KCk9PntsZXQgaD1kb2N1bWVudC5ib2R5LmNsYXNzTGlzdC50b2dnbGUoImRldGFpbHMiKTt2KCJiYXJtb3JlIikuc2V0QXR0cmlidXRlKCJhcmlhLXByZXNzZWQiLGgpfTt2KCJiYXJtaWMiKS5vbmNsaWNrPSgpPT52KCJtdXRlIikuY2xpY2soKTt2KCJiYXJjYW0iKS5vbmNsaWNrPSgpPT52KCJ2aWRlb2J1dHRvbiIpLmNsaWNrKCk7digiYmFyZW5kIikub25jbGljaz12KCJzdG9wIikub25jbGljaz12KCJjYW5jZWwiKS5vbmNsaWNrPSgpPT57bHQuY2xvc2UoKSxkdD8uc3RvcCgpLGR0PW51bGwsT3Q/Lmh1c2goKSxHKHtkbzoic3RvcCJ9KX07digiY29weSIpLm9uY2xpY2s9KCk9PmJzKHgubGluayk7digid2hhdHNhcHAiKS5vbmNsaWNrPSgpPT5vcGVuKGBodHRwczovL3dhLm1lLz90ZXh0PSR7ZW5jb2RlVVJJQ29tcG9uZW50KGBJJ20gY2FsbGluZyB5b3UuIE9wZW4gdGhpczogJHt4Lmxpbmt9YCl9YCwiX2JsYW5rIiwibm9vcGVuZXIiKTt2KCJ2aWRlb2J1dHRvbiIpLm9uY2xpY2s9KCk9Pkcoe2RvOiJ2aWRlbyIsb246IXgudmlkZW99KTt2KCJtdXRlIikub25jbGljaz0oKT0+Ryh7ZG86Im11dGUiLG9uOiF4Lm11dGVkfSk7digiaGVhcnQiKS5vbmNsaWNrPSgpPT5HKHtkbzoiaGlkZUhlYXJ0IixvbjoheC5oZWFydEhpZGRlbn0pO3YoImtlZXAiKS5vbmNsaWNrPSgpPT57digia2VlcCIpLmRpc2FibGVkPSEwLHBzPXgubGFzdEtlcHQ/PyJub25lIixHKHtkbzoia2VlcCJ9KX07dmFyIHhlPVtbMCxrdC5wdWxzZV0sWy4xOSxrdC5icmVhdGgqLjk4XSxbLjIsa3QuYnJlYXRoXSxbLjM5LGt0LnZvaWNlKi45OF0sWy40LGt0LnZvaWNlXSxbLjU5LGt0LmZhY2UqLjk4XSxbLjYsa3QuZmFjZV0sWy43OSwzMF0sWy44LE50XSxbLjk5LHVlXV07digiY2FwIikub25pbnB1dD0oKT0+e2xldCBoPXYoImNhcCIpLnZhbHVlLzFlMzt2KCJjYXAiKS5zdHlsZS5zZXRQcm9wZXJ0eSgiLS1hdCIsYCR7aCoxMDB9JWApO2xldCB0PW51bGw7Zm9yKGxldCBlPTE7ZTx4ZS5sZW5ndGg7ZSsrKWlmKGg8PXhlW2VdWzBdKXtsZXRbcyxuXT14ZVtlLTFdLFtyLG9dPXhlW2VdO3Q9biooby9uKSoqKChoLXMpLyhyLXMpKTticmVha31HKHtkbzoiY2FwIixrYnBzOnR9KX07ZnVuY3Rpb24gd3MoaCl7Vz8oVy53YW50ZWQ9eC52aWRlbyxXLmNhcD14LmNhcD8/MS8wLFcubGluZT0oeC5uZXQ/LmxhdGU/PzApPjFlMz8iYnVzeSI6eC5uZXQ/LmxldmVsPz8ibm9uZSIseC5zdGFnZSE9PSJvbiJ8fCF4LnBob25lLmFuc3dlcmVkJiYoVy5wY3x8Vy5wYXJrZWQpP1cuY2xvc2UoKTp4LnZpZGVvJiZ4LnBob25lLmFuc3dlcmVkJiYhVy5wYyYmIVcucGFya2VkP05lKCk6Vy5hcHBseSgpKTp4LnN0YWdlPT09Im9uIiYmeC5waG9uZS5hbnN3ZXJlZCYmeC52aWRlbyYmTmUoKTtsZXQgdD14LnN0YWdlPT09Im9uIiYmISF4LnBob25lLmluY2FsbDtpZihkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC50b2dnbGUoImluY2FsbCIsdCksdigidGhlbSIpLmhpZGRlbj12KCJiYXIiKS5oaWRkZW49IXQsdD8oeC5waG9uZS5tZT8ubG9vayYmS3QubG9vayh4LnBob25lLm1lLmxvb2spLHYoImJhcm1pYyIpLmhpZGRlbj0hIUd0LHYoImJhcm1pYyIpLnNldEF0dHJpYnV0ZSgiYXJpYS1wcmVzc2VkIix4Lm11dGVkKSxOKCJiYXJtaWN0ZXh0Iix4Lm11dGVkPyJVbm11dGUiOiJNdXRlIiksdigiYmFyY2FtIikuaGlkZGVuPXgucHJhY3RpY2UsdigiYmFyY2FtIikuc2V0QXR0cmlidXRlKCJhcmlhLXByZXNzZWQiLCF4LnZpZGVvKSxOKCJiYXJjYW10ZXh0Iix4LnZpZGVvPyJWaWRlbyBvZmYiOiJWaWRlbyBvbiIpKTooZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QucmVtb3ZlKCJkZXRhaWxzIiksdigiYmFybW9yZSIpLnNldEF0dHJpYnV0ZSgiYXJpYS1wcmVzc2VkIiwhMSksbHQucGMmJmx0LmNsb3NlKCkpLHguc3RhZ2UhPT0ib24iJiZoPy5zdGFnZT09PSJvbiImJih2KCJ0aGVtaW4iKS52YWx1ZT0iIiksdigic2V0dXAiKS5oaWRkZW49eC5zdGFnZSE9PSJzZXR1cCIsdigic3RhcnRpbmciKS5oaWRkZW49eC5zdGFnZSE9PSJzdGFydGluZyIsdigib24iKS5oaWRkZW49eC5zdGFnZSE9PSJvbiIsdigiYmFkIikuaGlkZGVuPSF4LnRyb3VibGUsTigiYmFkdGV4dCIseC50cm91YmxlKSxOKCJiYWRtb3JlIix4LmRldGFpbD8/IiIpLGh8fCh2KCJuYW1lIikudmFsdWU9eC5uYW1lLHYoInJlbGF5IikudmFsdWU9eC5yZWxheT8/IiIpLE4oIndoZXJlc3VtIix4Lmhvc3RlZD8iWW91ciBsaW5rIG9wZW5zIG9uIGFueSBwaG9uZSI6IllvdXIgbGluayB3b3JrcyBvbiB0aGlzIFdpLUZpIG9ubHkuIENoYW5nZSB0aGF0Iiksdigia2V5ZmllbGQiKS5oaWRkZW49eC5oYXNLZXksTigiY29zdCIseC5wcmFjdGljZT8iUHJhY3RpY2U6IG1hZGUtdXAgbW92ZW1lbnQsIG5vIGNhbWVyYSwgbm8gY3JlZGl0cy4iOiJVc2VzIGFib3V0IDIgUHJlc2FnZSBjcmVkaXRzIGEgbWludXRlIHdoaWxlIHRoZSBjYW1lcmEgaXMgb24uIiksTigic3RhcnQiLHgucHJhY3RpY2U/IlN0YXJ0IHByYWN0aWNlIjoiVHVybiBvbiB0aGUgY2FtZXJhIikseWkoeC5sb29rKSxWLmxvb2s9ey4uLlYubG9vaywuLi54Lmxvb2t9LE4oImhpbnQxIix4LmhpbnQpLHguc3RhZ2U9PT0ic2V0dXAiJiZkdCYmaD8uc3RhZ2UhPT0ic2V0dXAiJiYoZHQuc3RvcCgpLGR0PW51bGwpLHgubGluayYmdigibGluayIpLnRleHRDb250ZW50IT09eC5saW5rKXtOKCJsaW5rIix4LmxpbmspO2xldCBuPWplKDAsIk0iKTtuLmFkZERhdGEoeC5saW5rKSxuLm1ha2UoKSx2KCJxciIpLmlubmVySFRNTD1uLmNyZWF0ZVN2Z1RhZyh7Y2VsbFNpemU6NCxtYXJnaW46MCxzY2FsYWJsZTohMH0pLHYoInFyIikucXVlcnlTZWxlY3RvcigicGF0aCIpLnNldEF0dHJpYnV0ZSgiZmlsbCIsIiMwYjEwMzAiKSx2KCJxciIpLnF1ZXJ5U2VsZWN0b3IoInJlY3QiKT8uc2V0QXR0cmlidXRlKCJmaWxsIiwiI2ZmZmZmZiIpfWxldCBlPXgucGhvbmU7aWYodigic2hhcmUiKS5oaWRkZW49ZS5hbnN3ZXJlZCx2KCJ0aGVtZmllbGQiKS5oaWRkZW49digic3RvcCIpLmhpZGRlbj0hIWUuaW5jYWxsLHYoIm5ldHdvcmsiKS5oaWRkZW49IWUuYW5zd2VyZWQsTigid2hvIixlLmFuc3dlcmVkPyJXaGF0IHRoZXkgZ2V0IjplLmluY2FsbD8iVGhleSBkcm9wcGVkIG9mZiI6ZS5oZXJlPyJSaW5naW5nIjoiU2VuZCB0aGUgbGluayIpLE4oImhpbnQiLHgucmVsYXlQcm9ibGVtfHx4LmhpbnR8fChlLmFuc3dlcmVkPyIiOmUuaW5jYWxsPyJUaGV5IGNhbiBjb21lIGJhY2sgd2l0aCB0aGUgc2FtZSBsaW5rLiI6ZS5oZXJlPyJUaGV5IG9wZW5lZCB0aGUgbGluay4gV2FpdGluZyBmb3IgdGhlbSB0byBhbnN3ZXIuIjoiIikpLE4oIm5lYXJieSIseC5ob3N0ZWQ/Ik9wZW5zIG9uIGFueSBwaG9uZS4iOiJGb3Igbm93IHRoaXMgbGluayBvcGVucyBvbmx5IG9uIHBob25lcyB1c2luZyB0aGUgc2FtZSBXaS1GaSBhcyB0aGlzIGxhcHRvcC4iKSx2KCJtdXRlIikuaGlkZGVuPSEhR3QsTigidm9pY2V0ZXh0IixHdHx8KHgubXV0ZWQ/Ik11dGVkIjoiVm9pY2UiKSksdigicy12aWRlbyIpLmhpZGRlbj14LnByYWN0aWNlLE4oInZpZGVvdGV4dCIseC52aWRlbz9lLmFuc3dlcmVkJiYhZS52aWRlbz8iVmlkZW8sIHdoZW4gdGhlaXIgbmV0d29yayBjYW4gdGFrZSBpdCI6IlZpZGVvIjoiVmlkZW8gaXMgb2ZmIiksTigidmlkZW9idXR0b24iLHgudmlkZW8/IlR1cm4gb2ZmIjoiVHVybiBvbiIpLE4oIm11dGUiLHgubXV0ZWQ/IlVubXV0ZSI6Ik11dGUiKSxOKCJoZWFydCIseC5oZWFydEhpZGRlbj8iU2hvdyI6IkhpZGUiKSxOKCJzZW50aGVhZCIsZS5hbnN3ZXJlZD8iV2hhdCdzIHJlYWNoaW5nIHRoZW0iOiJXaGF0IHRoZXknbGwgZ2V0IikseC5uZXQpe04oIm5ldHdvcmQiLHgucGhvbmUudmlkZW8/IlRoZWlyIG5ldHdvcms6IHN0cm9uZyBlbm91Z2ggZm9yIHZpZGVvIjp7ZmFjZToiVGhlaXIgbmV0d29yazogc3Ryb25nIGVub3VnaCBmb3IgdGhlIGRyYXdpbmciLHZvaWNlOiJUaGVpciBuZXR3b3JrOiB2b2ljZSBhbmQgYnJlYXRoaW5nIixicmVhdGg6IlRoZWlyIG5ldHdvcms6IG9ubHkgeW91ciBicmVhdGhpbmciLHB1bHNlOiJUaGVpciBuZXR3b3JrOiBvbmx5IHlvdXIgaGVhcnRiZWF0Iixub25lOiJUaGVpciBuZXR3b3JrOiBhbG1vc3Qgbm90aGluZyJ9W3gubmV0LmxldmVsXSk7bGV0IG49eC5uZXQudXNpbmcrKFc/LmticHM/PzApO04oInJhdGUiLGAke24udG9GaXhlZChuPDEwPzE6MCl9IGtiaXQvc2ApLE4oImNhcHRpb24iLHguY2FwPT09bnVsbD8iRHJhZyB0byBwcmV0ZW5kIHRoZWlyIG5ldHdvcmsgaXMgd2Vha2VyLiI6IllvdSdyZSBwcmV0ZW5kaW5nIHRoZWlyIG5ldHdvcmsgaXMgd2Vha2VyLiBEcmFnIHJpZ2h0IHRvIHN0b3AuIil9digia2VlcCIpLmRpc2FibGVkJiZ4Lmxhc3RLZXB0JiZ4Lmxhc3RLZXB0IT09cHMmJih2KCJrZWVwIikuZGlzYWJsZWQ9ITEsSXQoIktlcHQuIFRoZSBsaW5rIGlzIGJlbG93LiIpLHYoImtlcHRib3giKS5zY3JvbGxJbnRvVmlldyh7YmVoYXZpb3I6InNtb290aCIsYmxvY2s6ImVuZCJ9KSksdigia2VwdGJveCIpLmhpZGRlbj0heC5taW51dGVzLmxlbmd0aHx8eC5zdGFnZT09PSJzdGFydGluZyIsTigia2VwdG5vdGUiLCJBbnlvbmUgd2l0aCBhIGxpbmsgY2FuIHBsYXkgdGhhdCBtaW51dGUgdW50aWwgeW91IGRlbGV0ZSBpdC4iKTtsZXQgcz14Lm1pbnV0ZXMubWFwKG49Pm4uaWQpLmpvaW4oKTt2KCJrZXB0IikuZGF0YXNldC5pZHMhPT1zJiYodigia2VwdCIpLmRhdGFzZXQuaWRzPXMsdigia2VwdCIpLnJlcGxhY2VDaGlsZHJlbiguLi54Lm1pbnV0ZXMubWFwKG49PntsZXQgcj1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJsaSIpLG89ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgic3BhbiIpLGk9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiYSIpLGE9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiYnV0dG9uIiksbD1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJidXR0b24iKTtyZXR1cm4gby50ZXh0Q29udGVudD1uZXcgRGF0ZShuLmF0KS50b0xvY2FsZVN0cmluZyh2b2lkIDAse2RheToibnVtZXJpYyIsbW9udGg6InNob3J0Iixob3VyOiJudW1lcmljIixtaW51dGU6IjItZGlnaXQifSksaS5ocmVmPW4ubGluayxpLnRhcmdldD0iX2JsYW5rIixpLnJlbD0ibm9vcGVuZXIiLGkudGV4dENvbnRlbnQ9IlBsYXkiLGEudGV4dENvbnRlbnQ9IkNvcHkgbGluayIsYS5vbmNsaWNrPSgpPT5icyhuLmxpbmspLGwudGV4dENvbnRlbnQ9IkRlbGV0ZSIsbC5vbmNsaWNrPSgpPT57bC50ZXh0Q29udGVudD09PSJEZWxldGUiPyhsLnRleHRDb250ZW50PSJEZWxldGUgZm9yIGdvb2Q/IixzZXRUaW1lb3V0KCgpPT57bC50ZXh0Q29udGVudD0iRGVsZXRlIn0sNGUzKSk6Ryh7ZG86ImZvcmdldCIsaWQ6bi5pZH0pfSxyLmFwcGVuZChvLGksYSxsKSxyfSkpKX12YXIgdXM9IiI7ZnVuY3Rpb24gTXMoaCl7bGV0IHQ9TWF0aC5taW4oMTAwLGgtKGhzPz9oKSk7aHM9aDtsZXQgZT12KCJjYW52YXMiKSxzPWRldmljZVBpeGVsUmF0aW98fDEsbj1lLmNsaWVudFdpZHRoLHI9ZS5jbGllbnRIZWlnaHQ7KGUud2lkdGghPT1NYXRoLnJvdW5kKG4qcyl8fGUuaGVpZ2h0IT09TWF0aC5yb3VuZChyKnMpKSYmKGUud2lkdGg9TWF0aC5yb3VuZChuKnMpLGUuaGVpZ2h0PU1hdGgucm91bmQocipzKSxWLmRyYXduPSIiKTtsZXQgbz1lLmdldENvbnRleHQoIjJkIik7aWYoby5zZXRUcmFuc2Zvcm0ocywwLDAscywwLDApLHgpe2xldCBpPSIiLGE9IiIsbD0iIix1PXt9LGM9ITE7aWYoeC5zdGFnZSE9PSJvbiIpVi5ob21lJiZNYXRoLmFicyhWLmhvbWUueC13aSk+LjAyJiYoVj1uZXcgWih4Lmxvb2spKSxWLnVwZGF0ZSh7bGV2ZWw6ImZhY2UiLGZhY2U6aGUsYnJlYXRoOm51bGwsYmVhdDpudWxsLGhlYXJ0S25vd246ITF9LDFlMyksTigidGFnIix4LnN0YWdlPT09InNldHVwIj8iQSBzYW1wbGUuIE1ha2UgaXQgbG9vayBsaWtlIHlvdS4iOiJZb3UnbGwgdGFrZSBvdmVyIHRoaXMgZHJhd2luZyBpbiBhIG1vbWVudC4iKTtlbHNle2xldCBkPUJlLmVhc2UoUnQubG9vayhEYXRlLm5vdygpKSxEYXRlLm5vdygpKTtWLnZpZGVvPXYoInBpY3R1cmUiKS5jbGFzc0xpc3QuY29udGFpbnMoInZpZGVvIiksVi51cGRhdGUoZCx0KSxjPXgudmlkZW8mJkRhdGUubm93KCkteXM8ODAwJiYoeC5waG9uZS5hbnN3ZXJlZD94LnBob25lLnZpZGVvOnguY2FwPT09bnVsbCksdS52aWRlbz1jJiZ4LnBob25lLmFuc3dlcmVkO2xldCB3PVsiYXdheSIsInNpbGVudCIsIndhaXRpbmciXS5pbmNsdWRlcyhkLmxldmVsKSxNPXgucGhvbmUuaW5jYWxsJiYoIXgucGhvbmUuYW5zd2VyZWR8fHgucXVpZXQ+NmUzKTt2KCJwaWN0dXJlIikuY2xhc3NMaXN0LnRvZ2dsZSgiZmFpbnQiLE0pO2xldCBrPU0/Ik5vdCByZWFjaGluZyB0aGVtIjpjfHxkLmhlbGQ/IiI6dz8iTm90IHJlYWNoaW5nIHRoZW0iOntmYWNlOiJUaGV5IHNlZSB5b3VyIGRyYXdpbmciLGJyZWF0aDoiVGhleSBzZWUgeW91IGJyZWF0aGluZyIscHVsc2U6IlRoZXkgc2VlIHlvdXIgaGVhcnRiZWF0In1bZC5sZXZlbF0/PyIiO04oInRhZyIseC5waG9uZS5pbmNhbGw/eC5wcmFjdGljZSYmIU0/Ik1hZGUtdXAgbW92ZW1lbnQiOms6YFdoYXQgdGhleSdsbCBzZWUke3gucHJhY3RpY2U/Ii4gTWFkZS11cCBtb3ZlbWVudC4iOiIifWApLGQubGV2ZWw9PT0iYXdheSI/KGw9Ikxhc3QgaGVhcmQgZnJvbSB5b3UiLGk9eWUoZC5oZWFyZEFnbyksYT0iVGhlIGNhbWVyYSBjYW4ndCBzZWUgeW91LiIpOmQubGV2ZWw9PT0ic2lsZW50Ij8obD0iTGFzdCBoZWFyZCBmcm9tIHlvdSIsaT15ZShkLmhlYXJkQWdvKSxhPSJOb3RoaW5nIGlzIGJlaW5nIHJlYWQuIik6ZC5sZXZlbD09PSJ3YWl0aW5nIj9hPWQub3BlbmluZz8iT25lIG1vbWVudC4iOiJMb29raW5nIGZvciB5b3UuIFNpdCB3aGVyZSB0aGUgY2FtZXJhIGNhbiBzZWUgeW91ciBmYWNlIGFuZCBjaGVzdC4iOmQubGV2ZWw9PT0icHVsc2UiPyhpPVF0LGE9ZC5oZWFydEtub3duPyJUaGF0J3MgeW91ciBoZWFydGJlYXQuIjoiWW91ciBoZWFydGJlYXQgaXNuJ3QgcmVhZGFibGUgcmlnaHQgbm93LiIpOmQubGV2ZWw9PT0iYnJlYXRoIiYmKGE9ZC5icmVhdGg9PT1udWxsPyJUb28gd2VhayBmb3IgeW91ciBmYWNlLiI6IlRvbyB3ZWFrIGZvciB5b3VyIGZhY2UuIFRoYXQncyB5b3VyIGJyZWF0aGluZy4iKSx1PXt2aWRlbzp1LnZpZGVvLGZhY2U6IXcmJmQubGF5ZXJzLmZhY2Usdm9pY2U6ZC5sYXllcnMudm9pY2UsYnJlYXRoOiF3JiZkLmJyZWF0aCE9PW51bGwscHVsc2U6ZC5oZWFydEtub3dufSxOKCJicmVhdGh0ZXh0IiwhdyYmZC5icmVhdGg9PT1udWxsJiZkLmxheWVycy5icmVhdGg/IkJyZWF0aGluZzogc2l0IHN0aWxsIjoiQnJlYXRoaW5nIil9ZHMhPT1WJiYoZHM9VixWLmRyYXduPSIiKSxWLmZsb29yPXI+NTAwP1suOCwuOThdOlsuOSwxLjJdLFYuY2FsbT1iaSxWLmRyYXcobyxuLHIpLG90LmNhbnZhcy53aWR0aD4zMDAmJmdlKG90LmNhbnZhcyxvdC5jYW52YXMud2lkdGgvb3QuY2FudmFzLmhlaWdodCxWLHt4OjAseTowLHc6bixoOnJ9LHt3Om4saDpyfSksdigicGljdHVyZSIpLmNsYXNzTGlzdC50b2dnbGUoInZpZGVvIixjKSxjJiYoaT1hPSIiKTtsZXR7c2t5OmZ9PVYuc2NlbmUoKTt1cyE9PWYmJih1cz1mLHYoInBpY3R1cmUiKS5zdHlsZS5zZXRQcm9wZXJ0eSgiLS1za3kiLGYpKSx2KCJ3b3JkcyIpLmhpZGRlbj0hKGl8fGEpLHYoIndvcmRzIikuY2xhc3NMaXN0LnRvZ2dsZSgibG9zdCIsISFsKSxOKCJvdmVyIixsKSxiZSh2KCJiaWciKSxpKSxOKCJzbWFsbCIsYSk7Zm9yKGxldCBkIG9mWyJ2aWRlbyIsImZhY2UiLCJ2b2ljZSIsImJyZWF0aCIsInB1bHNlIl0pdihgcy0ke2R9YCkuY2xhc3NMaXN0LnRvZ2dsZSgib24iLCEhdVtkXSl9eD8uc3RhZ2U9PT0ib24iJiZ4LnBob25lLmluY2FsbCYmcGkodCxEYXRlLm5vdygpKSxyZXF1ZXN0QW5pbWF0aW9uRnJhbWUoTXMpfXZhciBkcz1udWxsLGJpPW1hdGNoTWVkaWEoIihwcmVmZXJzLXJlZHVjZWQtbW90aW9uOnJlZHVjZSkiKS5tYXRjaGVzO0t0LnNlYXQ9KGgsdCk9Pih7UzpNYXRoLm1pbih0Ki40MyxoKi4zKSxveDpoKi41LG95OnQqLjQxfSk7S3QuZmxvb3I9Wy44LC45Nl07dmFyIHdpPW5ldyBaKCkubWlkZGxlKGhlKTtjaSgpO3JlcXVlc3RBbmltYXRpb25GcmFtZShNcyk7bG9jYXRpb24uc2VhcmNoLmluY2x1ZGVzKCJ0ZXN0IikmJihnbG9iYWxUaGlzLnN0aWxsSGVyZT17Z2V0IGxhdGUoKXtyZXR1cm4gTWF0aC5yb3VuZChIdC52b2ljZURlbGF5KX0sZ2V0IHZpZGVvKCl7cmV0dXJuIFcmJntzZW5kaW5nOlcuc2VuZGluZyxrYnBzOk1hdGgucm91bmQoVy5rYnBzKSxyb29tOlcucm9vbSxmcHM6Vy5yYXRlLGxpbWl0OlcubGltaXQsaGlnaDpXLmhpZ2gsc3RhdGU6Vy5wYz8uY29ubmVjdGlvblN0YXRlLHJlc3Q6TWF0aC5tYXgoMCxXLnJlc3RVbnRpbC1EYXRlLm5vdygpKX19LGdldCBzdGF0ZSgpe3JldHVybiB4fSxnZXQgc2Vlbigpe3JldHVybiBSdC5sb29rKERhdGUubm93KCkpfSxnZXQgdGhlbSgpe3JldHVybntsZXZlbDpIdC5sb29rKERhdGUubm93KCkpLmxldmVsLHZvaWNlOkh0Lmxvb2soRGF0ZS5ub3coKSkubGF5ZXJzLnZvaWNlLHZpZGVvOmx0LnNob3dpbmcsZnJhbWVzOmx0LnRpbWVzLmxlbmd0aCxiaWc6digidGhlbSIpLnF1ZXJ5U2VsZWN0b3IoIi53b3Jkcy5vbiAuYmlnIik/LnRleHRDb250ZW50Pz8iIixsaW5lOnYoInRoZW1saW5lIikudGV4dENvbnRlbnR9fSxnZXQgaGVhcmQoKXtyZXR1cm4gT3Q/LmhlYXJkPz8wfX0pOwo=", "base64") } } };

// app/main.js
var PORT = Number(process.env.STILL_HERE_PORT) || 4310;
var NEAR = PORT + 1;
var folder = process.cwd();
var PRETEND = process.argv.includes("--practice");
var IDLE = 10 * 6e4;
var settingsAt = import_node_path2.default.join(folder, "still-here-settings.json");
var settings = { name: "", look: { hair: "short", skin: 1, glasses: false, beard: false }, relay: "", video: true, minutes: [] };
try {
  settings = { ...settings, ...JSON.parse(import_node_fs2.default.readFileSync(settingsAt, "utf8")) };
} catch {
}
var save = () => import_node_fs2.default.writeFileSync(settingsAt, JSON.stringify(settings, null, 2));
function key() {
  if (settings.key || process.env.PRESAGE_API_KEY) return settings.key || process.env.PRESAGE_API_KEY;
  try {
    const k = import_node_fs2.default.readFileSync(import_node_path2.default.join(folder, "renderer.js"), "utf8").match(/^\s*const API_KEY\s*=\s*['"`]([^'"`]*)['"`]/m)?.[1]?.trim();
    return k && k !== "YOUR_API_KEY_HERE" ? k : "";
  } catch {
    return "";
  }
}
function address(text) {
  const t = text.trim();
  if (!t) return "";
  try {
    const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
    if (!u.hostname.includes(".") && u.hostname !== "localhost") throw 0;
    return u.origin;
  } catch {
    throw new Error("That doesn't look like a web address.");
  }
}
var lan = () => Object.entries(import_node_os.default.networkInterfaces()).flatMap(([n, l]) => (l ?? []).map((i) => ({ ...i, n }))).filter((i) => i.family === "IPv4" && !i.internal && !i.address.startsWith("169.254") && !/virtual|vethernet|vmware|wsl|loopback/i.test(i.n))[0]?.address;
var hosted = () => (process.env.STILL_HERE_RELAY ?? settings.relay ?? "").replace(/\/+$/, "");
var base = () => hosted() || `http://127.0.0.1:${NEAR}`;
var stage = "setup";
var camera = null;
var t0 = 0;
var hint = "";
var trouble = "";
var detail = "";
var startedAt = 0;
var aloneSince = 0;
var ws = null;
var room = "";
var secret = "";
var session = "";
var phone = { here: false, answered: false };
var them = "";
var phoneAt = 0;
var owed = null;
var owedAt = 0;
var ackAt = 0;
var tries = 0;
var relayOk = false;
var relayProblem = "";
var line = null;
var kept = [];
var muted = false;
var heartHidden = false;
var page = null;
var lastKept = null;
var gotAt = 0;
var pictureAt = 0;
var clock = () => Date.now() - t0;
function newLine() {
  const l = new Line((bundle) => {
    page?.send(bundle);
    if (phone.answered && ws?.readyState === 1) ws.send(bundle);
  });
  l.crowded = () => page?.send(JSON.stringify({ type: "crowded" }));
  l.now = clock();
  l.sender.heartHidden = heartHidden;
  l.cap = line?.cap ?? Infinity;
  return l;
}
var firsts = /* @__PURE__ */ new Set();
function first(what, more = "") {
  if (firsts.has(what)) return;
  firsts.add(what);
  console.log(`  ${String(Math.round((Date.now() - startedAt) / 1e3)).padStart(3)} s  ${what}${more}`);
}
function event(e) {
  if (!line || e.t < 0) return;
  if (e.kind === "face") first("your face is being read");
  else if (e.kind === "breath" && e.steady) first("your breathing is steady enough to show");
  else if (e.kind === "beat") first("your heartbeat is being read");
  line.take(e);
  if (e.kind === "beat" && heartHidden) return;
  kept.push(e);
  const oldest = clock() - 62e3;
  if (kept.length > 400 && kept[200].t < oldest) kept = kept.filter((k) => k.t >= oldest || k.kind === "status" && k.t >= oldest - 6e5);
}
async function start() {
  if (camera || stage !== "setup") return;
  if (!PRETEND && !key()) {
    trouble = "Add your Presage key first.";
    return tell();
  }
  t0 = startedAt = aloneSince = Date.now();
  trouble = detail = hint = "";
  kept = [];
  firsts = /* @__PURE__ */ new Set();
  stage = "starting";
  console.log(PRETEND ? "Practice started." : "Camera started.");
  session = newId();
  room ||= newId();
  secret ||= newId(20);
  line = null;
  line = newLine();
  page?.send(JSON.stringify({ type: "session", session }));
  const on = {
    event,
    status(name) {
      if (name === "Running" && stage === "starting") {
        stage = "on";
        first("Presage is running");
      }
      tell();
    },
    hint(text) {
      hint = text;
    },
    picture(buf, w, h, stride, format) {
      first("the camera picture is arriving", `: ${w} x ${h}, format ${format}${format in [0, 1, 2, 3] ? "" : ", which I can't show as video"}`);
      const now = Date.now();
      if (!settings.video || !page || page.waiting() > 1e6 || now - pictureAt < 38) return;
      const small = shrink(buf, w, h, stride, format);
      if (small) {
        pictureAt = now;
        page.send(small);
      }
    },
    error(text, more) {
      stop(text, more);
    }
  };
  tell();
  try {
    camera = PRETEND ? startPretend({ t0, on }) : (await Promise.resolve().then(() => (init_presage(), presage_exports))).startCamera({ apiKey: key(), t0, on });
  } catch (err) {
    return stop("The camera didn't start.", String(err.message).replaceAll(key() || "\0", "[key]"));
  }
  connect();
  tell();
}
async function stop(text = "", more = "") {
  const c = camera;
  camera = null;
  stage = "setup";
  trouble = text;
  detail = more;
  hint = "";
  if (text) console.log(`${text}
  ${more}`);
  if (ws?.readyState === 1) ws.send(JSON.stringify({ type: "bye" }));
  const old = ws;
  ws = null;
  setTimeout(() => old?.close(), 300);
  phone = { here: false, answered: false };
  relayOk = false;
  room = secret = them = "";
  owed = null;
  tell();
  await c?.stop();
}
function connect() {
  if (!camera) return;
  const me = ws = new WebSocket(`${base().replace(/^http/, "ws")}/line?room=${room}&as=caller&key=${secret}`);
  me.binaryType = "arraybuffer";
  me.onopen = () => {
    tries = 0;
    relayOk = true;
    relayProblem = "";
    gotAt = Date.now();
    hello();
    tell();
  };
  me.onmessage = ({ data }) => {
    if (me !== ws) return;
    gotAt = Date.now();
    if (typeof data !== "string") {
      const b = new Uint8Array(data);
      if (!phone.answered) return;
      phoneAt = gotAt;
      if (b[0] === ACK && b.length === 4) {
        line.now = clock();
        line.ack(...readAck(b));
      } else if (b[0] === FILM || b[0] === FILMED) page?.send(b);
      else if (b[0] === BUNDLE && b.length >= 3) {
        owed = b[1] << 8 | b[2];
        owedAt = Date.now();
        const copy = b.slice();
        copy[0] = THEIRS;
        page?.send(copy);
      }
      return;
    }
    if (data === "pong") return;
    let m;
    try {
      m = JSON.parse(data);
    } catch {
      return;
    }
    if (m.type === "phone") {
      phone.here = m.here;
      if (!m.here) {
        phone.answered = phone.video = false;
        line.leave();
      }
    } else if (m.type === "answer") {
      first("they answered");
      const back = phone.incall && phone.me?.session === m.me?.session;
      phoneAt = gotAt;
      owed = null;
      phone = { here: true, answered: true, incall: true, video: false, me: m.me ?? null, since: phone.since ?? Date.now() };
      line.now = clock();
      line.join();
      page?.send(JSON.stringify({ type: "answered", back }));
    } else if (m.type === "me") {
      if (phone.incall) phone.me = m;
      phoneAt = gotAt;
    } else if (m.type === "rtc" && m.way === "up") {
      if (phone.answered) page?.send(JSON.stringify(m));
      return;
    } else if (m.type === "rtc") {
      if ("seeing" in m) {
        phone.video = !!m.seeing;
        if (phone.video) {
          line.sharing = true;
          first("your video is reaching them");
        }
      }
      page?.send(JSON.stringify(m));
      if (!("seeing" in m)) return;
    } else if (m.type === "hung") {
      phone = { here: phone.here, answered: false };
      line.leave();
      page?.send(JSON.stringify({ type: "hung" }));
    }
    tell();
  };
  me.onerror = () => {
    relayProblem = hosted() ? "Can't reach the relay. Trying again." : "The link isn't ready. Trying again.";
  };
  me.onclose = () => {
    if (me !== ws) return;
    relayOk = false;
    phone.here = phone.answered = phone.video = false;
    line?.leave();
    tell();
    if (camera) setTimeout(connect, Math.min(8e3, 500 * 1.7 ** tries++));
  };
}
var hello = () => {
  if (ws?.readyState === 1) ws.send(JSON.stringify({ type: "hello", name: settings.name || "Someone", look: settings.look, session, madeUp: PRETEND }));
};
async function keep() {
  const now = clock(), from = Math.max(0, now - 6e4), here = kept.filter((e) => e.kind === "status" && e.t <= from).at(-1)?.present ?? false;
  const length = now - from;
  if (length < 1e4) throw new Error("Talk for at least 10 seconds first.");
  const list = [{ kind: "status", t: 0, present: here }, ...kept.filter((e) => e.t > from).map((e) => ({ ...e, t: e.t - from }))].sort((a, b) => a.t - b.t);
  const d = /* @__PURE__ */ new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const file = pack({ name: settings.name || "Someone", look: settings.look, madeUp: PRETEND, madeAt: day, length }, list);
  const r = await fetch(`${base()}/minute`, { method: "POST", body: file, signal: AbortSignal.timeout(2e4) });
  if (!r.ok) throw new Error("The minute didn't save. Check the internet and try again.");
  const { id, key: k } = await r.json();
  settings.minutes.unshift({ id, key: k, base: hosted(), at: Date.now(), size: file.length });
  save();
  lastKept = id;
}
async function forget(id) {
  const m = settings.minutes.find((x) => x.id === id);
  if (!m) return;
  const r = await fetch(`${m.base || `http://127.0.0.1:${NEAR}`}/minute/${id}`, { method: "DELETE", headers: { "x-key": m.key }, signal: AbortSignal.timeout(15e3) });
  if (!r.ok && r.status !== 404) throw new Error("It wasn't deleted. Check the internet and try again.");
  settings.minutes = settings.minutes.filter((x) => x !== m);
  save();
}
var linkBase = () => hosted() || `http://${lan() ?? "localhost"}:${NEAR}`;
function state() {
  return {
    type: "state",
    stage,
    hint,
    trouble,
    detail,
    them,
    quiet: phone.incall ? Date.now() - phoneAt : 0,
    practice: PRETEND,
    hasKey: PRETEND || !!key(),
    name: settings.name,
    look: settings.look,
    link: camera ? `${linkBase()}/c/${room}` : "",
    hosted: !!hosted(),
    relay: settings.relay,
    relayOk,
    relayProblem,
    phone,
    muted,
    heartHidden,
    video: settings.video && !PRETEND,
    waited: camera ? Math.round((Date.now() - startedAt) / 1e3) : 0,
    net: line && phone.answered ? { level: line.level, kbps: line.speed, using: line.using, sent: line.sentBytes, late: Math.round(line.backlog()) } : null,
    cap: line && line.cap !== Infinity ? line.cap : null,
    minutes: settings.minutes.map(({ id, at: at2, base: b }) => ({ id, at: at2, link: `${b || `http://${lan() ?? "localhost"}:${NEAR}`}/m/${id}` })),
    lastKept
  };
}
var tell = () => page?.send(JSON.stringify(state()));
async function order(m) {
  if (m.do === "setup") {
    if (typeof m.name === "string") settings.name = m.name.trim().slice(0, 24);
    if (m.look) settings.look = { hair: String(m.look.hair), skin: Number(m.look.skin) || 0, glasses: !!m.look.glasses, beard: !!m.look.beard };
    if (m.key) settings.key = String(m.key).trim();
    if (typeof m.relay === "string") settings.relay = address(m.relay);
    save();
    hello();
  } else if (m.do === "them") them = String(m.name).trim().slice(0, 24);
  else if (m.do === "start") await start();
  else if (m.do === "stop") await stop();
  else if (m.do === "mute") muted = !!m.on;
  else if (m.do === "hideHeart") {
    heartHidden = !!m.on;
    if (line) {
      line.sender.heartHidden = heartHidden;
      line.sender.beats = [];
      line.sender.hurry = true;
    }
    if (heartHidden) kept = kept.filter((e) => e.kind !== "beat");
  } else if (m.do === "video") {
    settings.video = !!m.on;
    save();
  } else if (m.do === "rtc") {
    if (!m.message.way && "picture" in m.message) line.sharing = !!m.message.picture;
    if (ws?.readyState === 1 && phone.answered) ws.send(JSON.stringify({ ...m.message, type: "rtc" }));
    return;
  } else if (m.do === "cap" && line) line.cap = m.kbps === null ? Infinity : Number(m.kbps);
  else if (m.do === "keep") await keep();
  else if (m.do === "forget") await forget(m.id);
  tell();
}
setInterval(() => {
  if (line && camera) line.tick(clock());
  if (owed !== null && Date.now() - ackAt >= 240 && ws?.readyState === 1) {
    ws.send(ackFor(owed, Date.now() - owedAt));
    owed = null;
    ackAt = Date.now();
  }
}, 30);
setInterval(() => {
  tell();
  if (!camera) return;
  if (phone.answered) aloneSince = Date.now();
  else if (Date.now() - aloneSince > IDLE) stop("Stopped after 10 minutes with nobody on the call, to save your Presage credits.");
  if (ws?.readyState === 1) {
    if (Date.now() - gotAt > 25e3) ws.close();
    else if (Date.now() - gotAt > 9e3) ws.send("ping");
  }
}, 500);
var server = import_node_http2.default.createServer((req, res) => {
  if (![`localhost:${PORT}`, `127.0.0.1:${PORT}`].includes(req.headers.host)) {
    res.writeHead(403);
    return res.end();
  }
  const file = pages_default.caller[req.url.split("?")[0].slice(1) || "index.html"];
  res.writeHead(file ? 200 : 404, { "content-type": file?.type ?? "text/plain", "cache-control": "no-store" });
  res.end(file?.body);
});
var sockets = new import_websocket_server.default({ noServer: true, maxPayload: 65536 });
var closing = null;
server.on("upgrade", (req, socket, head) => {
  if (![`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`].includes(req.headers.origin)) return socket.destroy();
  sockets.handleUpgrade(req, socket, head, (s) => {
    page?.close(4001);
    page = { send: (d) => s.readyState === 1 && s.send(d), close: (c) => s.close(c), waiting: () => s.bufferedAmount };
    const me = page;
    clearTimeout(closing);
    if (session) page.send(JSON.stringify({ type: "session", session }));
    if (line) {
      line.sender.again(line.now);
    }
    s.on("message", (data, binary) => {
      if (binary) {
        if (data[0] === FILM || data[0] === FILMED) {
          if (phone.answered && ws?.readyState === 1 && ws.bufferedAmount < 6e4) ws.send(data);
          return;
        }
        if (!camera || muted || data.length < 10) return;
        event({ kind: "voice", t: data.readDoubleLE(1) - t0, piece: new Uint8Array(data.subarray(9)) });
        return;
      }
      let m;
      try {
        m = JSON.parse(data);
      } catch {
        return;
      }
      order(m).catch((err) => {
        page?.send(JSON.stringify({ type: "oops", text: err.message }));
        tell();
      });
    });
    s.on("close", () => {
      if (page !== me) return;
      page = null;
      closing = setTimeout(async () => {
        console.log("The window was closed, so the camera is off.");
        await stop();
        process.exit(0);
      }, 8e3);
    });
    tell();
  });
});
server.on("error", () => {
  console.log(`
Still Here is already open. Go to http://localhost:${PORT}, or close the other black window first.
`);
  process.exit(1);
});
process.on("SIGINT", async () => {
  setTimeout(() => process.exit(0), 6e3).unref();
  await stop();
  process.exit(0);
});
relay({ files: pages_default.phone, folder, port: NEAR }).catch(() => console.log("The same-Wi-Fi link could not start."));
server.listen(PORT, "127.0.0.1", () => {
  const url = `http://localhost:${PORT}`;
  console.log(`
Still Here is open at ${url}
Keep this black window open during the call. Close it to stop everything.${PRETEND ? "\nPractice: made-up movement, no camera, no credits." : ""}
`);
  if (process.env.STILL_HERE_NO_BROWSER) return;
  if (process.platform === "win32") (0, import_node_child_process.spawn)("cmd", ["/c", "start", "", "msedge", `--app=${url}`, "--window-size=1240,820"], { stdio: "ignore", detached: true }).unref();
  else (0, import_node_child_process.spawn)(process.platform === "darwin" ? "open" : "xdg-open", [url], { stdio: "ignore", detached: true }).on("error", () => {
  }).unref();
});
