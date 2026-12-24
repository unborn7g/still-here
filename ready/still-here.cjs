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
var pages_default = { phone: { "index.html": { type: "text/html; charset=utf-8", body: Buffer.from("PCFkb2N0eXBlIGh0bWw+CjxodG1sIGxhbmc9ImVuIj4KPGhlYWQ+CjxtZXRhIGNoYXJzZXQ9InV0Zi04Ij4KPHRpdGxlPlN0aWxsIEhlcmU8L3RpdGxlPgo8bWV0YSBuYW1lPSJjbGF1ZGU6c2VhcmNoIiBjb250ZW50PSJBIHBob25lIHBhZ2Ugc2hvd2luZyBhIHBlcnNvbiBhcyBhIGxpdmluZyBkcmF3aW5nLCB3aXRoIGEgc2xpZGVyIHRoYXQgd2Vha2VucyB0aGUgbmV0d29yayBmcm9tIGZhY2UgdG8gYnJlYXRoIHRvIGhlYXJ0YmVhdC4gTWFyaWdvbGQgc2t5LCBzdW5zZXQgc2lsaG91ZXR0ZSwgY29yYWwgaGVhcnQgYXQgbmlnaHQuIj4KPG1ldGEgbmFtZT0idmlld3BvcnQiIGNvbnRlbnQ9IndpZHRoPWRldmljZS13aWR0aCwgaW5pdGlhbC1zY2FsZT0xLCB2aWV3cG9ydC1maXQ9Y292ZXIiPgo8bWV0YSBuYW1lPSJ0aGVtZS1jb2xvciIgY29udGVudD0iI2ZmYzAyZSI+CjxtZXRhIG5hbWU9ImRlc2NyaXB0aW9uIiBjb250ZW50PSJBIGNhbGwgdGhhdCBzaG93cyB5b3UncmUgdGhlcmUgd2hlbiB0aGUgbmV0d29yayBjYW4ndCBjYXJyeSB2aWRlby4iPgo8bWV0YSBwcm9wZXJ0eT0ib2c6dGl0bGUiIGNvbnRlbnQ9IlN0aWxsIEhlcmUiPgo8bWV0YSBwcm9wZXJ0eT0ib2c6ZGVzY3JpcHRpb24iIGNvbnRlbnQ9IlRhcCB0byBqb2luIHRoZSBjYWxsLiBObyBhcHAgbmVlZGVkLiI+CjxtZXRhIHByb3BlcnR5PSJvZzppbWFnZSIgY29udGVudD0iL2NhcmQucG5nIj4KPG1ldGEgcHJvcGVydHk9Im9nOmltYWdlOndpZHRoIiBjb250ZW50PSIxMjAwIj48bWV0YSBwcm9wZXJ0eT0ib2c6aW1hZ2U6aGVpZ2h0IiBjb250ZW50PSI2MzAiPgo8c3R5bGU+CkBmb250LWZhY2V7Zm9udC1mYW1pbHk6RGlzcGxheTtzcmM6dXJsKGRhdGE6Zm9udC93b2ZmMjtiYXNlNjQsZDA5R01nQUJBQUFBQUQxd0FBMEFBQUFBcUZRQUFEMFpBQVFBUWdBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUdvRWVHNEdQRWh5UGJnWmdBSVI2Q29HTmRQVnVBVFlDSkFPTFZBdUZiQUFFSUFXSUpnY2dHM21ZTld5YlRqMjdIVEROLzkwM1ZzR09lWW5iZ2RwYkxyZU9ETlFUd2JRdi92K1B5UTBaSXUyQXJyMkNtSk13cDZmUnBWMFR4TXplMVdWamtPSXBkeGtQMGNGaE5wTktFK0h2K2dRbXd0NDNqTUQ4SUV5aWdtcmpTY2grTTEyc3NZdWtKTmo2SnFHZnJtNWRqcWkwb24yellZK29YaXI5bkg4M2RYVDF4Q1dpcVNFcVh2UGxzSGRUTFRzTHdzOEFkMWdSb3l2OGY5bnlQZmRCOSt4Sy9NMEFLeGtRUTZDVUlIUTVkRGtpaUFoNWVwQjBLM2R0V1FKaW1TSkNoUUpsbDExMkVTZ0ZTaW1ybExhTVdXWXBVQ2dGTEJVUldRSXkxcGZwUWxSRVJGQWNJT0phRmRIM2ZVUnhJQzVFM0tnVTFhSlcyVDF6YTE0Z0ZNb1RRZUR3R0JTQlJnaVBGdmY4UXh5MTkvZTR1a0FYdURDNndKcjRQRERRSm1yQ3NNZ1dKSkl3a0QyYTI1NkpvVTFzcHFqOUhnMUZtelpTaEZhV1NHUXlKVkQ2OGZ6LzM2Y25sdlU1MDB5UGcvVy92RFBGSTF5T0Yzems5b3NWNWU2ZE9BSDZ2WDB6dFV6MWJtZlQwdUxmMGV1b2pkLzBwT1dMUHJXdGptNUtYMm9OVEJsa05GS1diU29hNDV1a082VjlyNmcxbTZxNHNOZGVNT1ZoQ0VFQThmbW1BQUlpNERDbk5TUFpBV2ttUHNZZkVQNVFsdU80NVRUUUxrRWNmWnplTCtrK25rZk10cGZJLy85dFFwMzJBa1JPWDZpTGRhR1lWUEQ3M3YyQ1RmL1BwdGJ1Tjd6SURpcW9IT3ZsRktvU0Y1VXZ4MXdDRjlYTTdHeG1aOGNicitsRUFVVU9hTzBES1NnSEJZRlZVSWRZRVZYSEc0ZmhnS0M2anFsREtwb1NxYWlMKy9zMTArYk52NTNrRUd5QmpEc0EwQldlTnB1MzkrL201eDkwajFJQWR2enY3MllETkRkSnlpQk1qYWdTWmVWcnF6d0xSNkE2aGYvUHZjMlNkNmtKcmNxVkRFS1kvQTB0ZTJndHRKNUJyUU12U3pNZTZCK1hLYjMxbk56a0x0bHBLTWlFM2dXZ3g2RExrK3YrcEtOU29RbkpzaE1MTkRRUFQydXB2UmVXT2JkMlhPd0pIVWxPNzIzd1p3S0FiVmNXV0JGYU5MYVMyRmRWeWhKVnE2WTc4aDVOSUJSQ0l0eUNrRGoxdkJQRi8yZ0M5YXBUdUh1MEpKQTRqZElvNjREL0lUano4VFZ4ZEVWS2tlUFNhYzRLN1l4eXZLNnRNVUtvUmdobFk0eHozSDJWM28zKy8rOFUyM3YvN2ljclk0eU1KR05rNVZoWnVjdllmQWNHTVF5cWp2OFBnc0NVQVFDdUJFT0R1SUM0RVlBSTdRRnBOQUl5NWpISUUvTWd6NjJCQWhvQWxVcWdxanFnRnFFWjFNNUlRZTBoSUtqOUJRZDFvTkNnamhBZG9tTWtCblVTVGdnUUdHQWNZQllFYWo0SXFpT3dzRVhoQkFFTTBUUkFIditnaEFIdEsyRk9CakM5eTBsS0I2YlBjWHd1Y0lBRW9EVUxBa1BJQ1FHT1BERFkwOThjTHRCdU5lempGUUoyTCtscklIQUZLdldDMGlzcWk3NDFnaUpEbWVubStNZnpMMDJ6cXNoVEFWT2tObEs1eUgvWGIva1pnQjBOWlhKL1FZeTVhV3VGbnFzeGFOcHppMHVnOSt5OE5SZVBLVGFIKzdUSFB2NzRteWZ1RjJTVFoyT1JoR1NVUkdtVVFia1ZwOHlZT1d2Mm5Ma0xGcTYrd2ZDaWtTMjIzR283eUJuUm5HajllRGdoTnc1bUZyUzIwRUdkUjZsS1FKdU9LaFJpb09ZVmV2QWJDZW9xVHV1UW5RVGJTOE16bllXWHd2WFR3eWM3T0pBelZtWktNS04wV0hGYjNERnowUmhFRFVKMElXNUl6SGN6UTFBUWJxamRQZEF5QUZDZURSeE50MUpSYWErR1k4aWxZV0ZabTgvODI5ZzVoRndTN0FEclUzTmNYeHZHN3BzY3hCT0NXd1NjeEdXREZLVDl4WGdQREREQ0hlVkcrREtCVlhCYnFCSVVVTFlHRXcvaEp1cUhtVTN1Qk1sOTZ3Yy9UMGhnL0lvL2VnemNvektKNFpEa2JIaVRSeHhvamw3bzQwY3FBaG9Za2xkNzRQV2kxSy82bDZRdTluRmRVazlYUEFQd2JST2EzclBKcUhQZ0h4OXA1cXFHaWdGUWdRUHhQYTVua25zYmV2cmhRazhFc2R6ZmlRSjBPUVc2TXV4a2NzUUhWRVZGRmE0TFllTEE2WnZDT0tGUWRYYlVLWld5dU5meWNIT0FYaFBKT1RMVDIySlJZZzhpQnNZV0tKUXlXVW12dkM0YThISU5pdW1zTjJvMkR3TkY3TElkbmNSNWpkaytRZkRSc3JGSGMxVllhVW96SG8vSjFxQ0M2UUZQUG1hWGxMUERFbXVlQkJwaTlFbGVtMFh0bytrK1ZpKzJqNDZpM3pKZWdGVjlzbTB6YlRBTXRwWkhvMGRyUCtnK0pGWjYybkFHcDlzK2Z1M2lxOWZ0SDJHRm9jV2x4TmF6OXBwU1pTWi9veHBvWEJPYTFDeFY2alJ0cEcwelhSaGJwa2R1R2w2dkZUeHJkdXdST0hIbXdwWGJSTG5lbDk5ay95aDZKcDIyK09RV3B3UUFzeEEyVTZFS0FFdFNnUVlBbUtFQk1OV3Boc2xiaFV0QlFBV09IYWRnblhYZFBqbUFjZ0NTZ0hVTFVjY2lBUmd3UElsUGl6enJBTVFlV0pRdTFBa2JVcmQ0S1lvblR0T3d4VVlibEVDOUxTcWNvalk2MlRBWkZDNEhVYndrNk5neDhoUW9kUHZrQU9vQktIVHgyY2tkYXlCSWtLZ3FCRXo0dE1pd0RzQVVGaTFLbi9heGNpQXFrR2RuMnJJZWd0aURNNEk2OHYwRzBuMnFJalJJc1lwdmFPdGdHNnkzTDRCcEd5alM0RUNaRXhkVzNERFlZQkdnRXFxV3JzNGVJbzFhYk5lbXpVNGRScFFiODFpdkorWmQ4dHlhNndGb3dNdDhrRm9zVG1KTElJQUNhcnNBUHhRbG1Edmd4WXBiMGxmTHZzN3RFamxvTFh2ZzZ1U0lNbEVqMms1TVhZMkl1ZklkYktvbkVIZW5kMWQvb3luMDZ0bStGSXVmbkl2dStGWllLclp5VWxQVFZHbUR0U2xkWko5em9LWWhHT1ZuWS9nODRHcDF0OG1NODNIMzgvWktlY2Y1ZjYzTTkvbXpTSVFDUXNVMVhPZndDWkN2QnlDcmFPMnRqOEpnSFZxMlJTOU1zRGxIaVYrZ0UvcktHalNrYnFST1FMQ005RTByU0FBVnlxQVlpdGN1aXdqcW1panNvNTJ3SlQ1NzUxaWkxK2JnUXhUQXVIdlNIZHJ6NSsyQ2RBRXNrajJBUFNveFJFV3p1Rk5PbTVPbGV2N2QxY3lNNWo3RXZ0UzEyNFd0UFc5dkNoS00yK2RvMG9LWlFtd0orSHVPWEpTdk9oM1hBejNXNy9xTHY1K1QvSHJWNS9kZmN1enZuc0N6OUZOQkVBckdteUtNTnEwakpsblhGYXlaem00SGM3V3RScFpiYzE4cjFaZ1dabWRsRm91VFpNdElFbXFPRlppSVdtWDExa0tWV0wvMXpaYzVHN1JIS0NNMm5uVlAybVdUMmsyYm1MTkhFMHYyNG14dGxsTzYxOWJHWVlTY0IzUE1LU05zenRSYzJ5eEdiaDVPM0ozZ3J0UFV2ZFg0N005VWl0TXEzZGtlbjBVSzM3bnpUT3lGaUtHV2U1czNrR3NVWSszeUFkOW5yUUdmOGxHR3VueDJ2SGZWYi91TVAvWlhQai95TzdtVjh2MDBjYS9pZjg3OXVrTHlKalJDSi9RRHAyb1owY0ZRSVVYSVBMTUxaMEpVTTJVUzR0bU05cGEwU0hTMU9IaVJQMktvVFZFYUZZTU9VdHUvN29rRGNTUk94YkM3VGhDUFd1UHoweXg5SHRmamJzem1KMW41RUl2dTdPZFpaZmZQQzNLWmxDRnJrUldKRWJUV3huOWkwelR4NlpDdXVUWEpTYzJ3Wkdac0ptZEc1bVJCaW9COHZXd1prRytvTmRjMHQwWU5jdi9hdzBHVWREaERRcVV1YmdheXFwVGFXeCttd2Z6WjQ0bW96RkZ6NDQ4MFNmemlKUFl3K2RtRzN0V29CRWRsVWVrc2NrK1lzRDNweDBTbGdybXViSHh5YnN4aHhlK2F3WGpjaWNaU1BOOHI4Tlh2dmtaWUs4Z2ZrN1ZjMXFnMTF2eXFwVmJSbXZyVnIzUHFsUlJwc0dZa1JWb0hlTUtBV1dXamZ1TVQrUWJlU2NTYWs4NkhHQ1NRWkpNbVdqREpVR0RHUS9KeHl5c0NRMGhKejhLK1hxUVh1OVFTOFg3aVRXN3FSRVFxUWhHS3NNaDl6WHJJSUJsT3k5Z1hoaDFkQnVtZWJzNWZwZy9NY3B1V0lOMDgxRzhzaFhVS0E3d1ZSRXM2M0N4NEp0d2ltMXk0QlVvVWxaallTK29sRFVhY3FFMGl3akJYMUFZTHJVbVNuMmdUOXBRUWw1SVlZanZsbWxJbndkMlBhd3l1SHB6QU9lZEVmUHhnWEtHMGRRM3RpZVVaOUdGQ1VucnNtQ1ZYN25EL0VqMUh4Q1hrN0hZNWhOeFVabUdxSzhNMEVFT0VjNXp4azFvQzZsL1JBY1VYY2JBVXJBQ3IxYTREeER0ekVmTWl4QkJBZ1NHQit2UlhvNFV1V0Q4U2dkd0s4V2tCeGliclYwVVRTT0Nab1J4Yk1manFtaEEvME5oaXpUU3JzZlBsK01BeGE0alFLaUNJWDVDYXppTit2Y0dxK2VlNGgrS2tnTmdCVkVsVmVmY2w2cnUreStMSWhFSGxMWnF2SUwvQUdmY0FCbHJ2ZE1kV3NYMjduZ28yQStGTjdqQTJ5QU1qcUpaQlFqazU1dmFWMTlyVFVLOTIrbWcxN3k1M2Q3dkhnK1dyditJeFdBT21TOStrM3B5MU1ZejVleldPUEtnalk5R1ZvSnFOT2kxWTA3bUV1aytpZy9QbVRLZU5FemxyM3hlYklMWGRqRm5OTTRPMlAzL1FhZGwzQTM3NzQwUXdCZlo0Y2xKQmpTNVRVR1BMRlU1TitZTFRDMVkzdnNHaGNHN2oyNXpmZk5qRWpMRjVZVmNLRjNjL01RMWFBZHlPV0ppczN0bDFSUTJ2VmFCMjVHeExROVFJLzdtc3ZnZWJ4WnRmTlhKM2Z4QW80cWpqMk5JWm1aaVppNUNLMWx4UEVBVVFLbFNrK0g0SzNzblJqMWhtUXZMTmlwTHlXTFhTUDVHcnJzVjhXajhyOWFsYlVYWXFVWVh2Mzg4TWh6WlNwK2RzeVZObjNqUFBMWGpocFZjKyt1U0huMzQ5ejFxcGdQd09rUzJZcjYxV3RtakY5bFlyYnJKdk54UXdDMEdOZDhGbkdOZk9saUQ4Rm03VytwZDVSSkZqakJBcno2dnVzV085YzFzM1p3QVd4QXRkcnZPOWU3cHhnUnkrVks4YVZPRU9lVk11b0hnelFFaklTblE3QmRFWjAya3VwbElSYkFNMGFkbEkyeVk2TnRPbEIyTUxmUWF3REJreFpzNkNKU3ZXYkRodzRzeUZLemZ1UEJCNTJzcUxOd0ErU0h4RlltS0xFcDBTUkVsTWRZTFYyNlBCUWYwT3BRRStEanZpcUVISERNWHhsbUVuakRocE5NYktPRzNHblhIV09lZjkxL2pkbCs0WkdWcThUeHZpZVJLWk43b0pPY3BZVCtvSFVNZFkxUXNXb2s2cUlHOS9QdmdCWGt1T3I5eG1ZTG50OU9KMWlOV3pIVExRMkFLSzJ3NENFb29NV1hMa0tWaEhrUkpsNnllMVdTZUVFa25jU0JaZUtvbUpiYytscTBFRVMxcTlvbjFMRnpicUs2QXFMb1k5YWMzL1BHN0lDMEFUWk11UkczemtaWUVxU3dnVktsSnNHMUY2blZqMHhwSzMzbm52ZzJXZnJQaHMxUmRmZld0OEg3QjF2RTBMSlFrNWljR1ZMTHdRcEZGZ2hBb1ZLYmFOS0RSMk1aWklTbEoyVCtYSXhaZVhYa2NXdmJIc2t4V2ZyZnJpcTIrK3o4TUQ5U1pHb082QmdZQ0VJa09XSEhrSzFsR2tSTm42U1R2WDNLd3M4R1RMa1lzdnJ6VS9KRWdySUZTb1NMRnRSS2trSUZiRWRxVUxjRDhYWU1WdStRQTBWS2xScHhFNE1XSEtESmtmZndFb0FsRUZvUWtXSWxTWWNIUVJHSSt6RkJwSmtod2NreUpWbW5RWk9iTlBERk9TUnNBbGNOSm9tZ0ErWU5JRlV5NmFkc2xsOTBqTmVHQTJRZW5yakVWdkxQdGt4V2VydnZqcW0rK1ZXZWQ0TmY1Q2NsZm9mNE0vZjBqZzhNWlhYdHlodTNzcEUzRVVQd3g5YjExWityMHNBYlZZWXpFU3BUTm82TzNiWld2RUxLRWU1Y0VpSUpmYlhVNWZUVXhvU3ZHTURjbUxKRkRQNC9ZT0t5S3VKa2JMd21pMzY1SkkrblVlOGZTTUlzUkZuN2lXRGlyVzJlbE9sdHJZd3dPZWJxOUxIKythTEttNXNOTjdUcmx6OUxpN3JFSFd4V2lyL2Fsc2tBUTViSXE2ZnFLd3JsVlJrMTBYTytkc2g0eFpkNytBR25UOHUzUEJrL3RmTXAwUlNHc0hPdkRHTmNGMjZ1TjR4NXZWTHF4TjFBSENKemo4aE1yeW1mQUxRTjl2YTFINHNYN1Nrbm9UNkQ1VzBWUTZYY2xZeThsaFdwbmdDM0k0NDEvQlRpWWI3eG1pK3k3bVMxTE9ZaGd3MldXc3A3am9BRDNrMDhYVzluQWk2R1ljMWZpd2U3SzIxRnBvKzVxbERSaTNHTEtzcFNleXhtSldGa2lGWDZvMFpqWTA2ZndPV2dDczZUUVY5MFlZV21WdjFzaXMyZnNQMmIwTnNNaTlMa0wrSitLWm9hMFA5ZXFEeUdjb214N2NLaWsyelREbUF0czQreUxLcGlXWVlwVmVXdHlKdGY4NUYxVytDRHJRS3VXeEl5NVNzWGFWVzRTNDlvLzFVbENxd0c1Tzg1UTUxVTg1a21rSUFzZUFYY2h5QVJZNXFNSkdzc0o0aWtyekNBbDRuWjk5eFBBZnNybHhKbms4WlhnZDVJTG9EQlJEN0tDVTh3NkZTT2VKSGw5dWxPNHhlOWoySVptcVpMUHRrSCtpYmw4Y05wUkEyL2JZMFc5RUs0ZWJ0OUs4MGV3ZEw3U1ExdTNyYXFWVEhSTW5SamlyQjdITjY1dnBoNUp6MXBkTDd6Z1hDMTNqc0docTkwWmtNdFEvN21oR3A1L2JDY3lsbUFNaitOVDFEalBXa3JIWXkyaU42Z2RwRGNXMzYrVmUyc1c3MWw4bzZSbjEwUGIrQTNBNlN1Z21wNkEzMHhyNXBGL0M2UlhRYWRmdW5hc2FhNzdPSUhENnQvSGNEWDFSN1JiWkRIWkszd2p5eXVrL0FjdG1sUlUxZ2pLYW9kMjN5RFpzNkd2QTlvd3E3Z3Fjb21WQzQxWEJOeEwyRlBZTlZwUS9Rb2VyZEtRWTROT3Nnd1YyZzluaG4rMFpWYjhRa0pPbW83a0FhWWNnNGJsa1F1aHBLUTFxdUJIZm5BQVk4ck5pcTE1aEdMMGhSMHZQQXdaaHp0RlB4NVptUzhvUjhRQi9KaU4ram1UTFFyNVZJY0svckJQZTlJMFB1a0ZvTWNsTEtvREUveUlDYzNNRFJSYnZJWHcrMm82TEZ0Qm9tZ1RWV1ZjQzlYZXhEczZndVBWaTV3MmZuUkh2NGc0TGI1R1o5NHl3S081YUtzSEVpWUNRTTZadVJ6UG5wbzRCa1RoWURucFFUajhiWEJ6TXNTeXJid0NwclRmNDlyODh4eW4yNmFEOHQzQXZmdGFHNEFzRmIzZXVnRnVuZkdZNStETzNlLzBXUXZyUUFaRnRBakM5SlgzVmppN2QrY0lKL0dPTUtYR2JZbi92ZWc0TVAxNy80QjdaY0FmeHJqKzZRNTcvM2owZ3Q4bldGN0wyT091Z2V5L05wM2NNQ0R1VVowc2p3d0NHU3E4aGViTnR1M2d1UFpSZm5FR0R0QUxjYWt5cjA5YU0rdU9QbjBFeWZvVlM0WGR5R3ZCWGlwcVVORXNiY2wvdTAxRUtiZjBjTmJXQk9XdGFXM0pOZHphM3hrc2lYMGI4MXB5bHVLK3RncVdBS0VKUnNwN3N0bFJEODZSdUk0MzVoS1ROcUd6R3R0Z2NqcG5OOFA5RmFyRmxUNHNqQWpsT1hLbHo0MEViR1FOU0pDWkRMQ3hJYk5IVXhJaTNRWUpFU3BKa2tzUEZnNVV0ajRGOCtUUUppQ2dxVVVyWER0VmdOV29acTlNQzBxRVhwRThmUFhzZG9PT2dRMkFERHBOM3hGRkdCZzJSZDl4eFJvYU5ramRtakliVHhtbVljQm5zQ2luSWZmZnBtREZMd1VPUEtmdlBmOUNlK0orTU9mTVFubm1HNkxsWEVGNTdZNTBsSCtqNzZLTXRsbjJ5em9vVmVqNzdicDBmMXFqNjR3OG9TWGdFeTdBSnBZU1FqQXFZNU5UaGtMd0dPS1dvY1R4VDBnUU9LV3NTUW1qb0hEZXhYbmN6R25abTA5NXEyZGx0ZTZkajUzYnR2WjRoSFBwZ0ZNZGpiVEloNTNQclltRXNWNlo2YmQxc2pPMVcxeDgxMDFtOXZpYnY3bHoyOTY2bko4cjVtWHg1NFY5ZnliYzN5djJkL1BxMi9meDRmSDhOdnovYmY5YU9GRDVmdm1IeTQ1ZGJjZUpDZ25GQTFrTlJzUUVFVFFPU0ptTVFIRE5JNXF4QThQRFVXTE1Cc1dWUGpRTUhFRWNFQnB6NGdqVFhoWmFIeU50SXQ0c3VqYTlxeWFyVEFOS29GNncyV0RESWVucldsMTQ3b1RaaXRBcWFQdzhxeE9oZHNIdWtFTW9EUTFqWGhjaHhJVWZCNXRxMEtnclhtbjZ2UVA0dEhCQ3doT2ZFaEdYWDdzcXFkWGFLcGY2NHh0bXhZTU9NT1RQbXpKakRjS09LUUJtT0lTTTRodlJ0b1VNWnZtdE5tZnBRZWQ0OVphYnNZWmd5anEzbTloMi9sMGV1SFVFWVdDaC9GNDhUVFhua0llam9XeGdtNkQrNnZ6Q3hBbC85eWVUdERQNHZJUU5vQURtYVh6aUNER1hKeXFaYUQvTXBUQVlXTGdlV1NJMFdTMGlBYmQ0SkRZd1A0SVFNTzJFbm15SEEvVHRDMVBjTEFRUklYU0NuakgxbWloQU9PMkVFeEhqQ1lTYzM2ZTdIRmJLVjRhemJIbG15R2tPT01xTW1TYjN3MWJTbWZqcG0zNHpPM1htOEdvdGIveTNlbHIyNjJlQXY5bXNBNU80TzEwT2RjaHFPNUF5ZXlTTTlxMmwwOGRmNVVtN3k1ZDIrTzNKblgzTElVNk1EeTV3TkFuZmUvQ2xBZEJKbTY1SVdyQlROcUpCZzAxQzF1cElCbzdJQURITE9VZkpSdVo0UG5yZUsxaU9qN05aYk1iNEJRYTNVbldUano5ZlJnb0dEUjBCRVFoR0NJUnBXVU4rd2I5UXdhcU0wVzVKYlpwc0Uwckc1OUc1SDZaZUlnZGlHbU0vSzFKaWdZa29vcy8yUnZGaGtZMG1MREg1VUc0WVJjOVlsMkxDTkhXL3NPZUpBVzYrb0NQc25jY2FaTXU1U1AvZHhqM09ldHQ0aUtleHMzK3J3TGhBZlJKRnVqOHdYdDYvVXIyczdydU03aWpCTXNaSmx5QkhlckQ2OUgxRzBoVG5zZ210dVA2UjUvVkFVZ2FqeGw1Q2crb1poeGNnUktlWm1GYUpFYjdjNHNabUtlenlwZUpaS3pQeE1zcm5iODlFVW5vTU1hVW1XZ2lORmJXblNaVzZXVFZaMkdxOXR5U0VtbHd0L1ZsNHZJOHlua0tBNDI3QVJNVmZSSWJzV1l0dG5sVEpXeFMwTGxIazdVODJsY255WDdOUWlEM2Nib3J0SDg3QmxWbnM1RXAyNmd0SjBNNmFITU5tcmIvdnM3eDdRZjNpb0o0WS83VnBsc0pSamhuS1UvL0M0K0JydG4rVDArSGc5em8yZlB6YzU3VUsvY3BFNzA0aGNLanpyc3MrTmZHNWk2OWJ0U1YwajErM0hVWGVxT2J5cnphN1VnNld6SHZsMytIalcvd0k4dCtDRmVTL0hYOVZaaXl2TjlTWnZpWG5INWYyc0R5NmY4MWtsK0pwdjJIeG5udnlpU0QvOXN2WjdJTFlnU2xTZ2FkS0dZODZLSXlkdWlMeVFCWWpFRmlOQkVxNXNBaVYycUZHblVhc09leDAwNExBUlk4NllNT1dLNis2WjhkQVRjMTVic3V6SGRmZzNJUXBnYUVZZ01EZG5RSkFBMXZwQjNFQUFtWEVtZjZOUFFQTG82QVNaZmhhSloxcFUwNDZUM0JZNTNtdkxRZ0c1ZDI0RnVDM3B4SDRoN2RKWFNHRUl3Q0MvQTBlS0Q5RUJKNEdoWUJKbWFmR1RidzJvS3g4Q0NJQllYbW1BNVNnQ0dJQURMQVFCQWlkeWNDSmZSNDhza2pJclRrU08rS3R5VmVxMUc1bXdpUmpXSW4zRnIzZmR2OTB0ZkJtcktSWEZBbUk1ZU01NkRKTGF0VGt4b1FCbWQ5UDkzVjNIRjdHcWtuL1RYNzlYMmZDemFvMjUrb1BhMzZUZmY1cDh2QVBBeHpNQXNRVFlnOVFTQUtBM0Zhb0NvUGVBUHRScjBCYlFWd0IwUm9XeFRTQWRaTDFXb1VhZEp5Zm10ckN3bVJVOEJ3U08wTFNEVkRVNTQ3RGpTQ3d0UHl3bERSaWFpRHpRMjZFeHZTOVlUOEtPNzdtdmZZVC94NmRGMTBadVltMEFLN1FVaEpaRkZzR0xEenZ1dG1MdzVzcGZnUENlNWN0YUpEOGs5a0lFQzZVYUVvb01CSmdzSmFvMjBiR1pMbXMyYk9HTHl4dEZJQ3AvZmprWElCbEhpbFJDdi8yblFwbWRxcFdyVXFPSlJLY3UveGgwekpBai9yam9ocHR1dWVacUxsMzMzSUlYbnZxc3dTZXVUaW13b3I1RUxFd2NVZGpGZTB4ZkR3ZkR3dHlSNlZWWWhreVp3VEVKZ0Y0RFlIOEJ2Z0ltZndLTG5BSXdkaGdvcXdBQXRvNDA2N0NOa08ycHc2ZnBmUllFNnBML3lPQUYwaDFwSktVVlI4VWsvVTFUTUYwQm9YUXlicHlnME5KaWhTYnBOSFh0eGVDMElUMk1md3RZMWQyQUVzSzI0Qml0QmNwZGJwTXEwRUVCWUZ6S24zSmhLM1N3ODFSK01sQzNrMnRuTkZZNEZ5cEZGa3ZOMnhnczNhUkRxYTkzVUpKNnlwVDhydVFlTHhlT01vVm9qQ0Z5WmpCWUpVQVVXUmRpU3dHUkdZck1HbXFJa1NPckNzS2FMMDBJd0FBMHdRTjNhU1NnRXk0YUpOTVZXQ0xleE1oMWErZytrMnJWdGhKUFljZ0VJVnpZYlNlYTRzUVhHUVpmQURBaU9STUpMTUJucnFxVWx1VURBcElyNUdXQ0lGQ0tZR0w4VmVNSmhHb2lJVFpBQlpEUFh6NUsxRzhKOVZwT05JMUlFdEJ2VFNtTHl1QnFCd1lqeDltaHdtUjhWMXIxUmhla1pNbk04bW1sczdreDZKeG9RTEFKblNTcCtkamVWOW9Ga3hka01GQzg0Y1ljYzlYUkUrSklsWko3MS9yeGU1L2hqeXZ5Mmh0U09jMHhJSk56VE1TNU9lSndCbVNCSzlwcXk0VkF5YzFuYVBkVC82RGhnZ2ZqcnpyZm0vcEVacU5Sdi9RTzJFN1NSN3VUNXlwM2dNankwcGwwb3dpUURMamRWTzNZWTU5VDhzbHpLYm4xNHo4aVF6YWZoRld1WlZSUjMvUGVMbTg3QjVhTmFMWFIzZDJmc0ZuaXR2YUQzSTVXRzNrK1FWeEl1SnRSRXFUa2oxRDczSmdwbWltZExTeDRyV2JjZnpOUUtvN3BXMzVQSzBtU3pFUkUwbHVHa09kS0hrVERoeDlSU2xTM3FXQjFURXcyMzNDNFpncVd6dUZuTW4xcUhkVTFZL3ArSnRhV2lpTWUxN3QrK2lrUFEvRENKeWRQRmxTait2cnh1OFFxVjh3bW93dkRFUjd5ZEdIRDNUNmE1VUdiSkVDMnZyOEdOUE9VWHZRTXpwbkNuY3Njdml0WHY4OXJJKzZsWk4vU0s5N0FaU2FRUTQ3ZmxIT2Y1cFVKRDRUanZrNTJpK2gyeFUzUEkxL0xuVi96em9ZOFdXejdBcmNGWW42c2VFSUlWTllWMGU3UEFnVThRcFVqbWhEeGwrZ0hPU2g5NytOYUg5QWJKaTkvOVAvdjZnS2dZUUxmK1p4TFZYMXVrZElrTElMWVpXM3d0RCtnZ093dDg1QkQzTnF4ajBMMlFxcVBxTFZRNDREVHFkRnhTcjNCcFBWNHpwUWlWWlJnZXNzOFRWbW9BMGVXMkpwd2FUQi9TSXd6bW5SSG03YytqUkZLbGxVZTB3bmxrYStrSHFodkJyQVo2TEw4cEdnaDF3d2x6c1VpVjFhbjVaTllrUlJCbmFMNXZhRjVuV3ZuUUcxMWtSR1cra1R0dUtLNzNPNVR5d2l0dlZMYmtPVER3QklZS1ptakZhaTZNaFZTUm9UOWxEcWRCbjF5RWgwUk93YXRmMDNaSkdQV1JTY2tYMGxJZGhuYlVsQ3JEMEZuUEJBZzFtc0dFOUlJSW1Pakt6d2xaZWhJUjBQL2pVcWRZMUNINlZsZXBDaWRadkNLRTBwazU0TmZVUkpVU0E3MmdNK2VMK0NHcjBiNFhCbTdUc0YrbVVra2xwbjVOUjRQT1g1WHJuNmUxeWJwMkwwSU1SUnZDbHZQdGIyZ3FWYVFoUzUvbTFmaWFQZHozcXQ3bFltbG5seTNObytZWitYQzUza3hjS2djeWwxTERRUjJnZE0rS1NLdVY4c3VranhSdElHRnRtVzFSL3lTRXJTaWQvTkdzbmFGS1hLYjE1UkI5TnJmcmt1MWN4ajlwZzlnRVM4T0NuL05pQklqNzdtQnVkWVFJOXJGUGh4WWo4Y3lXczlZV3FicUNEWEVVakFSbDVheFYyN0EvN25GVWRMQ0R5ckkxbGhTSzNzYWJZaTdxdVY1a0czamhIc2FDQmhJa0NSa0pOVExXdXBKWXBYVXRpdzd3UUpJNkptRklRdDFib0dIZUZJempqRlVPWit6UzZtdTV1U2lsbHUvWnErRnZIZXczQmdJUkVDcnZKUE9aK2dOaEZYZHdKRkVSbGM5UWdtUzBsYzk0QUtXUWN1dm9sb29UQ1JReHVyMWEzODVVMVowTEpDaFVsVWdEVXV3R0FqVzNUWnNKbWxBazVvdE8wcFZweVdFVlp2TElESnpaRGl4dk9YMC9laVFSU1o4bjhnL3VGb2s5cFdiL2YzcHc3L0RwUWFxMm1USWcyYkd4Nnpsa0tWS2RqcnNGRjJiSnhxY1RhSG1sZ0Z3NFp5ZzV6NkcxOTNGSmtOVVlFSXBGQ2c4Ty9MN2x5L2hQWkRaUlkzUHhicy9ScVhtbGpESTVJcThZQmNJVmRNaWxycXVaSkNtWSs4amd2amxoQTNPZTBkaURJQ01PcE5NM1NNbXlZcVFTVm16OVlMemRPMjlUejdoai9PdTExNngrbFdWS09PZERBMVhyK1ZsZTI2NFl5ZHRFcFlmYlQzN3JYRSt6WmcrRWlTcVNjNlo2S2hGd2sxblU1bXk1bklmK2NsRmpJMUt2VE1ZaFpLd05DTU1Vd3hmRG9OcXFiS1RXQmRqODlVVWJrQ3VsUHNTOXU3UmlQZm5oNXc2MFpBT1RwS0dMV1o1Q21aVU11dThHMmE4Mk9seWV5bnFkbmlwblVEbXZ3N1dteHZJamJoQnBwRThXUXkza1kyU0pBOUpxTlNJNzdSdHR4TXRkY05kTWtuV3huekFyRUhab2M1dStaSGhXQThROXVUSklpbTlQTWFudWEraDVjSm9zdnlyUzB3VG56ZE9GS3ZtQk9sV2VPRlUwMXlKakRXQTMycHpRdXB2dzYzalRNS2lLbzBwME41ZzQ1a0M1UXVCZHRWT1VJOVNEdy9DNmZoZDVnZ2E5K1F1cDFEeUFEMDZ1YStSZWtyK1hZTW1qaFlyem1ZSnU0UGMvcHl4c2tUS0xickY4ZytpVXBxYVY3SEp3QlByeXZNcFg1QnVWbUpCMG0ycDlkNklXalpvdEpOUSt5cXZnNFk1ZkpIblA4MjBVaS9obkdma2ZsY2hYeG1NSEM2K1hINHRZTzhLbEpXR01BWVkzR1JTTGNyQ0o2Rk0zU1lEb2hNTVRvNEhycUw0U3JyazlZSXdLVnh5NWpVdHZOVHF4VnB2Sms5ZUx6RENMZ3NOQ2hTaWJFTEt6blFrSzVTNk96emxlSkRGbEQzZVo2WmQ5aTdodHV0dzdLQ0I3aXUwdnh5U28zQkJkRTJlRjJ1YVZXbTYweEdrVnc5eWhQTEh3ZkpSK0VqQ3ozVGdpM2plWDNxSFZNNnFwQWdPcTBzbWE2TmpJKzV5Q0JOZUFySjkzT3BKeWFrVjlaS3BhbWNxMHJEV2xCeGFKRk42V1VvNitQUWN4d0UyY0JZYUtJb2F2Yk0wMndJdGpnTWhtUkhPNzlHbUM0ZldoVit5WUUrTkRzZXo4a1FCZmFIcitVanhlczNTR2RMcUNubTEzODdCMWFqY1Q5WmdGM1pYZ0t4eE9RQzVqelNHQjJLZnp4OEtPelQzUEphbmNTcFpmZGFMYkZrSWFBQWxMZjliKyswdDdUeStYUXVPZ2R2WWpPN1VRdUg1bHhsOUpvNVBLSkZCWGw1MFNYbGlkTkVuT01ERDR5SHp1UWgrYWQ0Z0g1K2dmL3N4RVVFZXVqR0Iyek1tcTNwc0x6cTFTcERlMnZOZyttTDNURnQ2VlQ0NlphL2FzVEVaNDNwZ3NYL3BwaThiQW9XaGI1NDMyVE1xcTdacDNOYmRzakpmVmNKOVZsdElBQ1VsdmdvZk8wTmRlSDQ2TUhpc09xSmg5UEQwalZ2SHA4K1dBOGpyWjBGYjM1VldmYkxJSzVLSXN2VXR5NktYV3Bhd3RGUnh1WFVWWW1JbjVGcERXclVBbnFnMVJ6NHp3bmlyeUYweGFyN3o3Q2ZGM3Y3MUlRWFI2VjE5MGl0WDl0L3RMYW5JZ0NPVlRmWTluRHFzWjljMVNFMlB4YkpGVDJNRG4yVWZvRWZPK0d1VmdLdm1udzNRY3I2NHNLV3lzbVd0Qjdtay9RdTBNb0xmTVVXL2pVWFBaRXYwdlVLZWhEcU8vTS9zdjNsTlJMWDloM2Z1dExNZmpCRnM5TUhRVEQ1WVdCa2h0RjZVZkR0eDJwMURaVTZwNFBIY25mZlVBOXplYnNwWnlKdHFBVHZ1WmZYZDVEYWlEVktDR29laTlXdElTcHFCUnp4b3h6dzBBbndnZ3dwRXBSeVNUSVF2cUQrTjNCN2FhaFlFUjBLSDdQVjd1cCs3RUwwVmRwOWRMQ0lSN0xQQTJEUCtodS9RWk1TUDc1UDBzUERybkViSjdJVXB5Y1BHaHM2SFV4YzZad2UxRVE0alJEV0xQZDAxYjdBWi9uZEthenc2TXlZa3hCMTk5UGh3NytqRlF1UFUyT2Z5MFduaVFsTVREMmRLdEhmS0tPY1ROU0NSNTJXcHpwZW1lNmlZSForN055NVZHNC9PVEFnSjBROXE5RGlZMEhUd1UveFZpV1R1VE15T0x5QTdPK1I1YmROczNQUVF0L0QvZ2RyMkJ4c0VKeldKS0prM0lwbEFmbVFVZyt0THNFOTF6MVVUcUFQTGw3ZFBMQVg4amVDeW5OamwyUDZjbmh4d1QvT2lYa1hYOS83SnBpNU9lVGtudFd4blNsZlRaSC9YZDcwS3NLcm5JNzEreE5Ob094bWhYN3FsMUFlQjNiN1BjMXJYUndxcXRVNUtwL005VmVPdzB4dmkwSEc0YWZXNEhaNU5PenpWNDNCVDZGaVZXT3lVYXB6QWM1bzI3bHIvc1JaMHpPblRxQzF4SGdBNFA1NDhmSkIvNGE1VDNOQWtQNy96QlJldTNiK0pXVUF0OVA3OWs4QzZlZGFKOVg3Z0w1aXQ2WitZZmZLZ0Y3MkY5SGxCandSZjdmMTN5NG5aTlFEN1NJZlRvMVErVnBNRlYxUG1RSXBCc0VtRUp0M2NuTVRhWUZSdkJHd0k1dVVaVklaa0luYVNZRmdaRUJoUmRDVVd0S083cjdaMzVxZlhqdmxreTFUTDVScWJJUTJJT0VlaFFneFg4UVIwNGZPWFB4ZEdwc3Fia0xaUkxXU2Q3NTVjUDFMWWp1UU4xMGgySmppaUJiaUFQaWR0NzZ6czZkcmtkWG9MeWNDVC9mRWtrNUJ6NkFHbkkzTWYwWDlKUXN6bysxRlo4N2s3L1RZVW1oQVZRV1JhL1l4SHA3ZnVmeFZkTGJ3UmJ4L29RS3IxYTlXZW1oTDZSeEZ0Y1VRTFc4OTBQMUw2UnFZOE1aTHM1OGREQWZBOVdxbnQwUVpzYUY4TlFFbnJYU0hya04xVXpzN3IxYm5mK3ZwNTMyOVVRRTRoak5MTVRJWTRKQ1JGbkptWlVzcTR2QzFzQXpwU1VrT2ZtRHA3LzVGekJaMHhTYmIwcnduWUZOMlYrN0Z6SCsvcmpWMXVVVm9xbzNpRDR0UzBGTkdiWjFKcjF1OEUwcjBCeVBJYkhGQ1dsSnJwNHVNMEQvMnVyUG0rZjc5UWVId2QrdWNqdi9vT3NrS0VKTkZveENCR1NVNDJReHhFcElVaWZVV1ZsZmRXOHNFWHphcWJGYnp2L1gyNTMyNVVsM0YyVTYxRElOZDZnSkxXN0lNTTJPM1JTazRoS2FXWm1TbmlrSkI5eEZFeFNtRURwNk1haCtXNkVzUnlDZEtBM3NKK3ZvR2lOZmY5cnFuOTBkdTMrL3YzbWo0blpOa2QxUFdUMmc2SndUOWVybCtld2s5Rkh6L2ZkK2NKbnV1eTNsa0xDSTROUFkzaDk2a2tGdTRQc3ZMY2YzNHZoSTFxQzB1cHVybUw5NzVOa3J0eW82cU0wMEMzcEVLMXRUUHloaXNhbjBKU2lsSlNVb1FoSVF4aFNncWpDTHkwd2l2NTNhcG4ya1gwY1FxSFRzeE5kTlFUYVFIaHZvMkFqcW5IQUZRWnBwNVV2SzhENzIvL3dnM1FBVXBhcjRCY0Z6R2RlNmNrNlBMVERDZGZRMEIzNUtRS0NNcDFrNG9xMU44K2dJNFIzekVUREhGVFUvc3o5TGpHbWVjeWVkMlhid3hNMVVlVC9VTGRYWDFEeWRIRkgwamtIRGRadU12RlZBL1pNZmRuRkIvbW5hbDVHRkZlLyszUW9mcXZpRjJIajhDN0F1NncrUWFYSDNiMFRTd1FDSnp1dTNuR0lMd1hvS1pxeWxCUi8xenpGVkVkUmtkNTVLTEhSUG4zOXRXN0l4c1pzM1pWcjMzQnVhTEthbHgvdS9GSGhJNHBtNFIxMG9SaG1ZbkVodWpNb3JTZndGZTc4d083NXFBQ3Q0cExjU2E2RUxGNnRubm9TM3BkR3c5MGkvZkpuWHYvRVgwRmNUaERpZXJtN0R5NzJUWk81Wm5oZ1UxZFZRTGU5b0czc1lCR3ZHUTlMOU90SExsL3JEYWQweG1uZ1c2VTJUdlRWVjE2OGdXajZZbHpPVDBoME5zbml4S2JodlYyOWcxMDNSb1JUQXVMWWRGV2dhMS9MSWhydGRWUmhIOXk5MXpML3BGaC9MRHpsblphYytqRTAvTWQ5Y1FnQ3AzVU9LcFRxcHVvZW5Ld0g5dnY3UTVoQjVQckI3Y1NuZkUzLzNVWjJFUmh1OWxhaFptOXhJSjh6WDJZSHZIRVpreWgwdnN2LzdZSlNmdXlBcUthTjJhZnA1NXFwTkhraGxpTldMTkpqVWl5SHZzYXBjRTBuMVNQZTQ0MXVJQm11dWtkb1kyVFpHUTkwK1pNVHp2MVdWeDJnTXpZR0lRYXNJNUpOdzR5ZE1BRkZkckc3S1AvU0RZOEdoN3RYa3RHZXJvVjQ3aEREQkQxNG5zSXpqSkJHOE13UFdVVEN6cko5Ky9yY0ZZcUp5U2JYaHh3YXQrL3ZRN1lJREVvdzRLZ1E0Mk1tcWZPRldibkZ5Y0lKcXZDNFM4SmlBZFAzc1AvNHdkVjdqeUZIMXNDbEtHMDVlZkExRHBoNVV5MTFBNWxNR0RVMGh3NFFBTnNPMk9xc1lseE1Oc2hlQUE0dmN3cDlUNWNJdVV2alZhb2dmWVRZRC80VlZhOTNMdWIrK1ptVlMyOTNQYXRpbkdnYUllL2ZkS1pmYk5aeFpubVNsTnJtQWQ4NWQycVNUSVJJTFcydERCK1oweHNUTGxRektrSEZwcjE3d0pyMnJnc2RvYi9aazgxMzNCS2VybmtaZmp1OHVmVTJpNVpnUkR2YlU2d0N6QTAwZSt3YVYxc2R2VEdtNXY3MkxoNitEblNLaEdjblFjK3hvR1lmeS9McW1yS3ZhNlVxYW96MXZCVitsR3U3SGJ4dGRmRkhlc3Z6MTZiMS83OVIrYTJTRDQ1eWhUeG9FWStqcVdLUDc1cFhkSFdLekltcFJvL2FIbDgyOStJQk95bUpQS0x1MHVXdXpyRnk0dTEvOGhQcFZ5c1ZwZ3BLTHFDTEJISjVUQjFacGliNWZKRTI0VlhIeFhXS2x6ay9CM0x4azFPQUcxRGFmL1ZBMWRiYkNldXpxQXBhTmV4YnEwdVlZWkFzZmxoT1FGc3lGQ25uR0RjdnpWNGdReExjYVQ1TTdLNG8zT2x0R3I1UURFL0tNclhsODVDcENKeUFmN0xKcGhNakU0djE5VzF6Zk00TUgxaURKeld2RzEwV2hMeDRhT0VFVnkzN3hpZU5qNStNRnZEVTdjOWluZC92SHR2OTNJeHZ1VjdkNU1nc0hxWlJYN1BKY0VCMXhtWlQwR0F2dFhGUFpFVXQzZ2lMU2t1bEpXMWpiOXRjUGN2MUs2VCs2SHNocG1tckxDakxXM3h0T1dMc1BkV3NGdnpnWHhyOFdwMWVScFBrQkRKWS9rRkZFV20xR3ZWSjJYUi9IeVQyRUVobVVtMHNzcktmeEdpMGYyL1UydFBGMVlNSEJBcEk3SVUyampVanNpUzlxdm9YT0NoNTJ6NHVlQXZ2TFk1Z0NuSDJDaENNZkl3RUdnZWdRdGFuc2xMdG9jTGVFdzJyeUF1UG1jYk16RE5TNVlQN3kxVThPNUNMOE5ScklHRVU1UTlsV0ZqYVpMR1Q0cVY0S2ltZFZoTndxZU8yQzBUTi9aL0wyeTh2YTVFcEVqS0NBbmZVWFQ1S093Y2VpQ1ExL1p1ZS9tekJrbmJrbUxwY1VjV1A1L0Y1dWV4SXNYWm05c2YxR0xMUlBCZ1NJZzNkcm9XMUdtT3E2VzJUVzV2djN0dVJLdEhZL1J3ZFdIdEdFZ2FPUFozRVVlM1ZZOE85R2lXcUtHMi81czYyYllmVjZkbkpRY0ZaU1hTdzdtSklaNmJIRlpEaXduMzgzTitXbEQwR3JFb0lOVGM5Nk93NFk2aVNLVG9reEU2czVaT29RY2JQdDlUTzJnZFZwMm9SRC9GVUtOSUVSdEhzcDdRMXBvOXI3T0x6dWR1cXp5YVI5NkM5L1E5RUplVE1YNlJ1MlBiU0hMY1FNcjlTelVrNjNQM1hobVUrTHJ2OFY1SFNYNkxhQWdNanJDL2JPc1o5dC9pNVVKekR6ckpqeGk0NjVzVjFrdkhnT1JvZThES1VKOENraDdDQ1QvN3R3ZDZkSWt1Rk5JN0JSNjljTUpIOWtrcWVUdFRmTUYzUDNSbUdndmptZUVtM2xzOG1YYWVrVFF5TFM0K21GOWI5ZitQa29QZG4xSXFUaFc4UFZzUTRWaklvV0QzalJDd2pTY1Awall1a202NmwwaDdZbVR3dHVsYXVUOWlna1lJNlVudVc3a2l4d3IyVmdmR29TWXJOWmEreHlFUjkwek9SYUJuU0R6RTFMZFNhenJrd0dCdEpWU0l2TGlKN2x2R3lGZWgxc0pBdWlHUTlTYmcrMS8wNDRHTFlZTVR1cGNGT0djYjhhVHJEL2pGSGVrVXA4Y25sckJMWG56cDRzNFg5QUE5L0lqazRmSm92aWxEdGlhcFhGYXlMakpabDhzeVNiVWRTcUg1NWdFWFE1SlRnTXUreHhuWlV3QjQzYnZtT2ZQeHp5bEx5OS9qMGs5dTlwTUxuLzlSdzhxNVBjdHJDbFVpd1pHdEVjVjdIdThRZnV3WkxGOTR4QzFLYkNjMndqRmcyRlJMamN3ODFUVFZwMnEyNTliL1hnY0diYVRTUVd2UC9VK2FYN3FzOHRSODlKVDlQcjVMeWl6TXpuRWRKYVhuRnVaa1IwQzlZK2ppVWNKR1Qxb2JuRE44ZHNHTDg2MnNUem92VFVtVHZqN0I0Z2VQeDBWZ1BhK1dlczZENmxTNXM3MXo5eTRyUDd0QkVBc1NuVTdhK3JjMHRuZTJObFBzUnAwVEUwZGRLUGF0cloyZEhTMDIvb1FUSUFIRTJCNnhJamRVZDNaV1ZsQ2R6M3R5N3ZFbk1yTFBDWVRaWjRJTlh6Q1J3VDBqRkhEUEhlb0FXeGt0WFpudllWOWRBVVBqWVNEZlVMRWs4T0JnL0dTOGh0SFMrZmp6NEwrblpQRzJObmN0eHkwQkVYNlZBSWpMeE9CWUJJbmcvUk9uNmhxSHZKcVRSQVA1WEo1K1hQeExCT2g4NXFtbVo1a0QxcVBESjNTa2pqZTJtbzJtamdXQWNSMmlqYmJiZ2JxajBWNjl3N3k5YjVRWGNoZmhnc0FMZzFtekllNStCT2VWS3dmK0dTUFprYnkyeW5qYmVRTzBnVmpnSUJDVDJpamdzWXp4SlMzZmw4KytiMjE5dm56ekRYMytSdko1TUc4UUNLOWEybGx1OUFvREJjTHc4SUo4bDVNL0R5RXFOQ2djQ0FRUm9ZSjhldGpCQ0kxSVJnYXRyZnFGYzZTNXd2WU9GS2JpbmZGZ2gwQnVybC91aU9jMkd5ckp3dGZJM04wZnBtUGw1Z2JsRHZpS0NYN0UzQXVHbHE2eUJYYjNYTTZKSEtZL2d4WGRGUTNndlphTzFUb25sOXJoVmtVNzhLWmE4KytyalhuWDNxUmo1TjJJS0N2N1N2MFN5cjN4T2wxRzdqV1FiTmtUV1NCbGRuVkhTZ3NLSEFvb01RcUVwbmVyT2QzejNKdDNMb3QzanMvbm5UM1A0K2VlNHdrTlpNaVc4VXFybHdTQjlPdzhyUFVscFlBVEdSTmdIWDNKRGJOQ21Wb2JNNi8yd0VtczJhMmVmLzkrdm5wM3QwTkN5YVM2MWZpdUxXV1B4T0pIWldWQ3NwYkpNa05QdUtuREkybVpjWDNoS1ExeTdKVktmMXU4VjJ5VXQvbGl2ZkNFZHEzSXNjcFFYMWhjWmhPMWJjQzFUNXoraElSK0RzZWhZT1VvOGNsZjhINWtPenMvWDh2eGZaeVFnWjlBMUZzb2lnN243WEdNUkdYTFJtL0dJdlg0VmlseXdSdmxkOS9zbUppODFsSG5ZQ1pBR0pNRnJrcVRUa3lpTTZra1pqMFg3YU9mRDk3bjdycVZubk5wMTY1RHpNMk1pb29iR2RpVzUxeStrYjdybzN0b2Nud0NIYm03aHlVbnhOc0I2OEdSY3NiQmwwTCtUTy9QRGwvNnN2Q2dKVUJKQWM1c3oyTk80ZmcydWhYRnpzdlZ5eFJuNk9uaXQrR3JhNTVPdVNROTBDMCswcllKMm1ySmJzZy84MlZtOXZHM1IrY1l6QUorZUpRRXUwcmdiUlEzY3Z6YzBsaHVENkZ3eThBK3RrQXdQQk1INzREMysraDFsRmtFVTlDWHJFWUROcDZmOUE2K0JmVG9QZjdySXFIcHpPZFBpZ0VTUVo4SStib09YYkxGSU1ETTZxekxuMzh1SE90dnYxeFhtcFM5blVFb0NvTDhIZ0R0aStUeXZVeS8raUNFM2JpZHhVRTlmYUtSUTlSWVZMWTN4ZzluMW9WRjVKL3RIZWlZM0pFU2xNTHlSOEpKc3FuNWxNdzdkYUNlaUpJQ2ZDL29KUGo3djgyRlIzalhyMjBEcmdQMnY2LzRlanVhWVUwc25ieUo4ODNIQnRxcVIycEYwWnp0Tk8rQ1pNajJITmlsSkd5SzhLcW12blFtZU5xYWk0MU5udHFIN2d2TkNER3lOakxOTjN2QlA5elpVVDFZeWdtS1lYbkpRdEh5MGZuK21lZHFnV1BYYWRJbmkyOFJJeEhkcjdwSE5nOXZna0Q4dkZiR29laTR3UUpkNFNsMEtDWWprMGo4b0ZDM0FGU2RNditjV1VmVjdYTVA0TDB1djlCbjYwNEoxNlc3QjluYXVBWFJkY1BkS0tTcFdjTWVJSkdkMTN4NDFqNUFFOXZwVlY3eXl3cE1MMGtXR1l2QXhMdkhpV3BRaDlEeFJXWmRoanQzdDNNQ29naGJuZlJOY1locHFMMnVHMVJyanFybXRsOHRpYVIydEhHeUZCQWk1WUVERllWMXA5ZFM5NDhpUkpYL1ZwYlJNcEpDZzVMWXZuNDhXbUs5Vm4xS1VXU0FINDhWbWNBVHBKVlhGNjBxdElMd3hsaGxQMmNmc2h0SlNlQ0hYcmV1eUMwMGdMSTFHb1RGZ3I1dDkvOUx5Ym01ZStoOW5lQnZQeG9jSFB6NVdEdGMrVGhSZEE0NGJKVEI0S1dHaHZKU0daM1RncEdsWnFWNWtiWkE5YmZrNlB6MDhMRDh0R2g4YVdIaHVyZUE2dkdkT3REdjd6aVV0M1N1NkFhYkl2dThodkswOUlhZHVmdzlPOVBUOXBUbk5waDRtL3oydFF6ZzduMEphQTcydERDVCsxVTU3TmdZY2xnSkt4K1lQdE8weUZnY1RoK3hwNmphUDFLaHNxd1JiUHQ4WThHbVlwQTRmbUhuWnB0MWwzSDNZVnk2N1ZPOVdLTlZyR1hNVFowL28zYVBBYkM3YUZGWTlrUjdRMTlrNHJQdzdodXJPQUZSdGx0dDlVMzFsYWRWZFhOdGJ1R2Z4b0hZWDllT2g2aEw3N3NBQjY1TjUzaE1ZKzRMWVBwTXh5SmpjU1FKYlI5dzBoNVlud3dZQVZzRkNLaEtvZ1dIdFZuUktLMVhscXlVYWZiS1Vjd3NZeC93bUswNngybXk3dnpkMzNPSCt5d21Ia3JLZG1saFJrR29CRU1HL1pBcUIyVGdzdWdrTktUUUhJYUo5bGNXeDJGUnBzYVV3ek5OUWt2WjJyQ2N1NUZtRUd3OGptS1BvK2ZtOUZsTVBIREtrYmN5VGJ1d3hROXpmeERnQ3ZSalZaTDZnNGF5R2xHWmtKVFRlQnJWTUpYZGVweVQyM3c0a3FmaFZEYVE0a0owOVc2cDRTWW9CbkdZZitmRWJMbWpsMlMrOWw3cnRxWXNhWnpCS09TU3hBN2pXUlJyRDBYWlo0TXJCNkZqS3RQMGxTT0tzbFdzbWF3dHAvZTUvbmRwY05YRnN6MDNwOC9pSXU5MmxUOCtLUm1SVzh4SXNDWGRkaHE4aUhHd1lDcEhTbWQ5eEpFQVlpTHBXY05LU2xyOUR1VklYNU9JMUNpa3lsYkl1M1NIU2NPY213V0NDeWJKTGh6THR5akxTSlhwbExaSHZBckJZa0VuQWE1SnNKckJ5cEppcThCd0NJUjNVVElQcHVZbDF3NFB3NDRkL3AvNUFPMFpoNTYvUlVsdlhyVlJsRzAvWTUwTm5yQzVtL1FwTWR0UisxSHpoRzF5QUlWcGcxR1hnZXQ5STA1VEdRQ2dURlVVRHNQUk9vejMyRkY2K0tBcG1YVlJpMkdiTmVWd3NMSjUyRUlYTmJlakRvMjlvNXcxbGFtR3d1WmRISHpGR3JpWHVJekZpY05ma3o4QWlsOEQvOXVQYUZUVExhem03dEVkNWs0dDQxOTdqMzNYN1NwUGw2bTdiVzZpRFNPejh1a2pjT1V3ZURIMkdvaDNHcHRoWjNEbXRZVmVtWGwveGg5blV2Zy9KdmgxRnFCNTErR05VeE5kdXppbVpraVhwYkpvODJnV2dTcy9rMzRIeXJPb00wSE9hUzJFV29zeTFhUWN6bGMySDFyZWh1WHRLbDg3aVJqdVhRajc1ek03ZkovT054NzZTVFlyaC9xV0JoaWZJTk0venAxeW9DazU2cEoyTXRyVDNHcTNLSWRyd3ViSDlYdjgrRHIyMHdnb3R0RVpsNEt5N2xwVGxub3EwdzYwVlVKa2VUdnBxYlJNdktFY2FpcWJzMzVHM28rVUZycllzaDIxMWZLUGpSOFd6Mjc0ODFVR3RJVnRHM0VXN3I4SzJJSTFSUXkvR2VvRFhyVkgvN3AzR3l5cUhiQllzS29zREhPRVJSQUJWcUZzQnRoNXBnK0E3QkFpOVpvNUhGL0FiTHpyYkV3aGpkZ3lXODIzcWdJRjE2eWptS2trUVEyem1PWVZ6cUNNSlcrOC96Tm1TMWdraWJCNTZpd2NZQzlHYUY1bStQaWZnTVJ3Nit4WHFxa2VnMyt4WS83ay96bHhWc25mQTI5L243M3k0MWRxek8yUGYzRG4vaDU0ZVg0dTVwUVlBUFR0Y3dBdStrOERBSUN5ZEczcmxJWmFORTkyS05WQmRmWHB5WlNhb1I0U2xoYlJiVm1wTTgzUXRqSlJLb2ZqK2tUVVVDN2hhb3R1SWRBRkZYdG9nWGpGVEZCcHk2RG1kWXRhU0Q1U1NocEszdXdlVW1BNmpJakEwTW04dW94RDdHcVpTOW1ydGEySmMvU1R5eDRmYjFVR0QwSFR2QWRxUTF2ZHZWZWw0ci90Z2xiSHNSQXpIRkpSWHVjUHlublBWZFdBeUttTHFDREc4NVkvajFTYU1RVGFORzY0Vzl0NGFnT3k3U0JxNVdXbVJ0S01ER3B1TjZXOHJyU29TbVV5bHlUVVEzaVgwdlJTZkp4OGkzTGdERVJ0eVpTdXQ3SUdOOE5hTGFCQm1Ba29iVXBEQnRYb1hxZEEyQjRBQlRNUnNuVzVJRWkzMTFZbWR3UUlpdko4UzAxbVBsVjJJeGljRGRoQVljQXRTUVp4c05yN0NNc0Y3UlVRUnhVRTVFbXFTcWdLOC83RkNrb3F2VDZGdnFYUmxuMDBVaFFFSEcwUml3RzNZSUN3aFRoZmdYZ2NLQ1JEcmNSQmtPWmRQUTA1a0FvalMxb0ZBSEZIYlM0QmtuaHlRTC9jVnkyZEFuc1pHcEFHblc4aVFGK1VEUVhzVVN0b0ZmQWdyUGoyU01sMjRWdVpJdTVnMnNBZkE2M0thRlZVd3FOU0ZjK213V1dKTHB3a0ZKZVNieVBvVTJVZFRnWEpnU1NRa2xVNWp3WUxjbW5sbE9vZ2lzQzhkTE1xd3RRcFdRQ2RFZ3pLUTNKb01Cb3BUWEVDUDFjaWo0VHdEZ3pZOW5LWnJKT1g3TGRIclJYQkp4RzYrb2NrWDBuKy9DWlowQ1hsNHpGdERSQVA1enc0elQzckF6WGFhZWpvVndWSURFKzM5RmZvMWtLK1JBYUNvZU41NGdPeFJBSndTMmlmcnI3Rm9BWUIvdkw4NXJNVksvOFgvTisxVmorb0sxSUJCdzg3SjM2K0x4anRydFo4QUxQWlFnRERwM1FFMzRNcjlYNG1zQ0F5dkJLZ0xKa0FycmQzQU5ROTh5bkUwMm1GTUN6NzVaTVI1dm1Lc0ROaVIxSWlrejRhUGdlT05PNXhXSzNWQWpWQWNaUVVSaUF1VFNrUUVPenc4NkkrTDJhOTYrOXlDRGtBOE9udkpodXNhdnlQd04vZWFoMmlBZ0RIQUJEOEM3ZXg4RUVkeDdmSm94REEvVXVZTGtpaXlHVXpvR25hWGRRTzVJYlFkbW9XM0loR09RVHRxVWV0TzQ2dk1oem40Wjd2TzNDdDcwSXJIR0pCeTlURkNsVHhKcVRWenZBL3g3QllMeDlBYzd6Z05xZUROazh5VzNjWGQvZzlITWh1bGppM2JGcEJvNEZxcURIdXVBaGlDeUs0WGJVUDJub3ZBRnZUN1ZXUVAwaHZoY3Q5WUx2MDJORm0yR3pMR0doVFRWay9BWWRJTUc1bFdLSXNnZkovVHNVQXdwNkNtanNKcmxpSlh2NVpJYUZ4aFF4QldVc0hHblNSQ2hWaXhVWFl5cjBON0tVS09ReWRERlhzYWtmbzgzMWk2WTZ0T3l1NytnbVdpZE5vdG82SEtkZ0wrUlNBTFpLWjBKYUJXbExhTWJrYUpYcWZhbXZjbWdxeVF1eXF6TnRkZXU2b21QaDZMNStRY3hYTHlBSDdpMnlndkl6WUpwUlRGWnZXakhCT0JaUHJ3RmFwbmZKeTZuNE5sNmJnb2krVTZDc2pKQTlMdzBGc0dwNVpOMjNtaVFVTVpMaGRmUUdoMzdVamI5VXhiMnVGUUpuVVNLN0w5VlVHYjhqQ2ppQThBRHJBcHNCMjR2YUhmNGdiYklLNHYvdDZqVlpwTG1jWWNEUWp2bUpKVnprR2F0K3R4dFhjdUd6R0Zaay9nM3FnTDEraUN3RnRVUFRrdnJNckFmOEkwempQS2Q4STZvT25UVFpCM3hPWStuOFl4VjRNZ2diT2JNQzZCL1pPaGFENW5nZkRZQ1g3bHEzTGdrM2NGVUtGd0VwbEdtd3R3NkhEVWp6akVER1BzOUxsQlJ5ME9USUJwQXJnb0tMbmo0ZzBCWUM3b0t5SldtcURpdzRZcDUvd0FNOEdPRFhBRWdEdUJ4QlNjOURPd3lmcGltd3MybDZJOXZ1WDZOYUtmSUlMb05WK0Zoc2cwQVdVZ1FKSEo0dTRwMXpjTEhNaFVNZ0QyQytnZU1RcTBEekdKQmQ2bkVNcXM0YlRrMnpDWTA5aEphbDRLZ2V4ODNSMHF2QU1XRTcxZkl6OG9lTGpqZ25sMy9WTXNwRXRlNmJSZHF4bkJnWC92TnRZVFRQWHVxRmVzdkFJNVVqRmtZSVB3d2FlTlFjWVlUa2ttWDY0K0pIbmlOTzhQMHRhSmhKR1RFOTUrTzF6WnNtUmUrMzNscHJIOG1TSUkwUnM3YzBFNlVKNlFZNDhGYW5XamlWOE1uZXA2cWJpcytERVpybXR4VXZ5SjdKdG1DRkNCVHFMUzFhcXErSVdndTZDWEo2MU13MHdNdDd4eVNmbDRSbkhsSno3RmNVeHVSaHlZMkx3NVFTZUtKRjVhcDVPYlpaa21KSTgwNVZhOWkxQ3hJbThDT0VaVGsrVG0wdlc1T2ZqWldkM1pzVXFobWUyaGRYYWFMNGdEWEcraWRETUlKK2dBaVJSSDg4STlEK3RCSE1sblFMeThoTjEvZ2J3ME1rcElSaUVONUFVbjBtSkFmT1Vzd2RyN09oR3BVMVBuQmZQbDBpZGRUQmVoaTBFeXhJcEhwSWU5QlNzb0FLY2xZa29WOEZjQ2JzYzVPRlBSZVFHQ3N2dDVKeldoUjZFaERJNHJwdk5yb0lRN3ZkSmZ3QT0pIGZvcm1hdCgid29mZjIiKTtmb250LWRpc3BsYXk6c3dhcH0KQGZvbnQtZmFjZXtmb250LWZhbWlseTpUZXh0O3NyYzp1cmwoZGF0YTpmb250L3dvZmYyO2Jhc2U2NCxkMDlHTWdBQkFBQUFBRUxFQUEwQUFBQUFzREFBQUVKckFBUUFRZ0FBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBR29Fd0c0R1VBaHlSQWdaZ0FJUjZDb0dXTUlHQUlRRTJBaVFEakZRTGhpd0FCQ0FGaDNJSElCc09vUVhzVm15OVdaVU03bkFkV2pGMkRiZ2RjSjJlMnllS2F0SlVzdjlQQjl3UUVmMEMyblVYYml6YUdHdUtrNHFGZGpjYTVMaUViVGhiZ21aYlhwY1JXTGFJemx5WGxLUitHVkxSb0tOVG9xdGIxcU1WN0UwOWJFb3FoZ1pOYzF5b2RxTFJHYm0vYVY3eEdMVFFRa2VUNWxNNE5FTkQ0Y2UvZ0FiZ21TTTA5a2t1bERRV09MdEo3cjRNQ2hEUTFaVmxMYU1DeGovL2ViYjEvMnNmRHFVSXFCaU5FOUZPMTQyY2pCZlorU3NjSHV6Mjd3WTd5UW90MlYreU15SnpuTFBPT21mY3NvKzdjMk02anVPTW1XVE5RbmEwelphS3VrVEpMNDM1UzJQKy8wczg5SC8vN1BmODdza2cxQ2hJeWlJTEEyczlvY2N3NTg5Y3Y0L2R4S1Z3WTZhSTlvUnFFQzNpbWVGR0VBL2lRVFN6Qlg4cm5pK3EzUzhxeDdmWk80TnRNc05icXVJbmV3S2gvVEdoSmlIdmt1emVTSHNUUDRyS1RSeVNtdkFQY1pqOTlLS3RVK25qTzU3eGVBU3FXQ1lpaWEvWUhYbDBIejMwRjN2N3I4T0RRSm9EcmtBaWlUUnJvaVlNSXd3a2xLREtBNFQrUCs3WnVmWVRDNkdaVEFQRWhONWViQk02dEVpSUpMcG9DSmxza1Z1YS8vdE0vbDdWc3NVVGhCTWtTeDVoZWVIYm1iUERUVlVxR3FjWXUvZi9Cd1I4Zk9JV0ZLbFpndGdVQ0V2MmlCdko1WjZISk9RWlNycVVPM2NoSkdvajkxSU1sYnNVTzVmWGR0ZTFEcW55dUdpNzVQTk5WWnA3UDN1eUZ2VVZGZENzM2JVQUw0NTF2dXJKWjFWWms3VWJwbXlmVHpyTHNUUFdSdVZCWll1UzBsTGtzTUt4TVNqMDMwOS8rbVpUWHo2MU9QSHJlT0lVcFI5NmxWVXhhQWFYSmh4T29WRTRoZE1ZajhidmRmcVN6bE1keTM1aDNMMlhsaFhtY0VnUUNtWGg0ZitYT2JzM3RjaTRmVW1YR3lFNTBUU24vdEJmUHFVVU5RZFYyamhhMXdpUGtBaUp3eUVsL3RPYzJxWXZOL2dqT0QwMk5oUHVPUm40Vjd3L2xDVTFVaXhNWE9NbUl3di81dnU1SE4yc3d5dVVWQVN4dUc1d3ZjTFRMNFpmeklsVmJjbExzdmRubjhhRVlCb1RqQkRDK0lReHhqUmhhRUxJem1HYmdzK2NybzZrNFJZdXlnVkM1YnQvaVJBTUhRQndFeWcrRUJwQlNLR0RjSUFxRU00eURzSjkxa0Q0MkFZSVgvcEZld0lhSUNLSklESXBJQVlaSUc2ZVNGSkdwRVp0Wk1GaVpOVmFaQTk3UlBheVYrUkFoeVk0Z2pCeUhGRkNGQXZRQWp4UjVOQW8wWUVPZ2g1SFhJbUFBR1prVkRYNFpsc0VoZ1B0ZHlZNUhaaDhrUEZwd09Remtab0piTUVCREFLQ0liampDOFE3c2NHeGg1TXpnZmJEMWY5L2V5S3crVXJMV09ZRVpMSUUybXFGdHVCbEVTSVNPZ1dTbDdwbGVpc2RXS0ZteHRLeUVuT0JtMStkK2NYaWp4aUs3R1ZmMkVRbnNzbWJLK3p5THJYY3IvMTFUS2UzVjdqeHExblRYajJZazVzeCsvcjIzTkUrRkxGamtibmRtY3FqRW4yeGZpU1JnNXlra1U2bEsxL0RtdGU2em5XdGV6M3JYZDhHTjdUaGpXM0xwamE5bWMxdWJ2TmIydDVKclJOYnI4KzlHV3lTMk5ROHlXeFE5RGJBeGljZTBya1puTkExWWRBdlFUOCtCRi93RmI1VThxVG5TRmR1b0F0cHNPdEdkSnNwbXpvQk1rZXR5RHF2VVRleEhvbGVpMllsSm5SQnNDY3BVdUJqOUd0ZEtCaXlUMmJxNG1pbFNOSjlnZThSWGlPdlhpQnZvcjF3VXlDcE9kS2xHNWl1M2lLdEc3Z3kxMVZFYSsxSDhHbHBWZWlpTSszMHNpTFB4SmxJU2srYkVrazFUZWNRVGdNWDZFNkRyVmh6WFFVUUFGcHlHdDZNbUtzd0h5N2hPWmtGRmlBbzBlTGljRVdLOGFtQXJDc2xla1BwKzhVSGZVNFBIbWIvcjBZNlpiUzhaRzhiVW9nbFZUN095ZGdnS0o1ZVZyUlhMdHdyQ0hUWUxhbzh6ZnpoaXdTRFZzcGw2ME10RXJHbFdXeVI2SHJzazdXU3dCN1VwSTJxSmVpYTFOcVdzYmtMWXZiM2pBRVhscHpUaklrUGNsRE5RdmF4MS9NWVVBckpBZFd4N1lvbWEzSlUyUEtKdTZoQ2o5UmsyOWZEeWJicUIwOVc5aHJUY3l4Q1RuZnB0czBLdllyM3JLR3VJVWErWElUWkpwOEc0dW1jRXFXc2JqRmxVL1U4ZzBXTDdrMjdCcVVyWmxmVjM2TWxlTDRreHpaM2lkaHhXcllyQXV2NzJMeHBTYmVnRmpGMy9SWFY1c2ZFVGNuV0VVcTd4eVN0eHRsUGVTbU8rdVBycFVDMEtsM28zKzlEeXdXWTRsdkdxZThIYXFQcE5aUjBxOWZMOWNEY3Z1aUVCZ1dIMWVrTDhGQ2RjZzk3dVZSc2lWaDZYeHhMUUE3ekJSWENNWkpBVVhHejVwVFNuS1ZWVzM2ZCtnc2FORmJDUnB2S3R0VkV1YWJOVjJ6SlVoVldyRlVacTBnU0lrVkNHQk9CaTBqZ0pSRUlaSUk0aGNCTkpiQm9CRkV1QWplZHdLdUM1RkZKQ3FnaUdhcEpwaHBhalZxMVJwMDZvMTY5MHdCSmxTTEZOSk1FclNSWkowblROWmpqUU96bjNOQkltajZTUTMvYkZJT0drNHdZamR1NGtIdzJrZnkya3NoMkVyTnpNRG8rKytrYkdpbGtqcVNhejZhWHJnZ0lLV2lWbExDMlFXS3NZaHRtSWpFaWFKajRzUW5OMjdyVERtR2FRVnhSaHlITEFPbWxTeThhSGFrNWNSYldkaHhHaEJNVkI4NW1GZmxNTk1aaFpBQWV2R2ZNTmxac09PTjJjQmlaOGNKTW1MUUVGMEVrWFBnSWJDVDVIcUNVS0RNZUlCUjJWNVR3UWVWZDVLRGZHenhGMnNmQm9ZTTUvalU1TkpZNzh2OEFtTG5UOGxlVFhuMk5sWmJLeXlHS2xWaDBDRXdsMGxTb3dsT2pqa0M5ZWdVYWpDczBhVTI3ZFJzdWUrcVhoUUJrOEUzZ1JlQjFDQ1RrTFFpZ1FZSUQ4RU5hZlUvMDZPRzVQdXJ0VnVzN1pnMkZxam45S3ZWWHlZSnFsQ0sxWHJYUkNWNmFZWHRUckNMN3VjNzJEUHpiSTBFRjlWbG9KNDBsTzVQcVR0UXhsbk9EUWtxajZrNzExakxTNWI1ZzJDYmFYV0EydXBhOTZPVmc3YWNiZnVsMy91eWYzZ280VEI2bURNUmxnTlA3NE9KTWFnNDg3MStubmM3WDB1aEV4bE5KZlpKbWZuajNYTUttZkd2MERDMEFLT0VRUjhrVVJnSFVJSGthNkFTYjVJVjFkdzV5Z3FSUlJySlNZMFBRclVNMlA5R2hvTUJLSWtlNkFua0V5M0dESVlzSEI3ZnI1ZXpTK1RVMzRIMDg5QWtvRDZTWTdWcUgzamRqRkxtMmhkYWIxcmo0SmdsSGFGUXd3ajNXK0J2LzVGLzhSNzg2Y1hQcjdaRVRjSUllQ09ab3RpczRSQlpHdFlvMXZmYzdyVUxmSFJPamU2bUZiZTFrZDhBWEVGRzRZL3hSSWM4SkNBaE9yd3dHMlF3a0VscnNTcUk2ZDdocEc1NzJDUThpR1BlNXB2U0tiL3ErSldZODk2UCtqMzQ3S3FEUTcvNWxHQ1V3cTVDRktSV3BRd2VvaFJWb3MxaGdHS2JLTzRlOUx5K244QlRkaFQrSjVFQkdxRUJIVW9NRTFNamN3dHhnQVNNcWpQcW9ScFFLNzFGTDlFV1hKZnRpTmlia3NCY1hTcXRyc1JqTHNSWXZZNk5rc2x4SzdmTDRITzlZTCtWaFAyTUxmc0pyQlZ3NU5YSjM2aElacDAyYXFUbzBvL0p3dXFZM1pHQVlZRExWQkc2ajRqNmdaWmFpcDNrN1Z3eHR1RHc1bWFmQlNCYXRsUTNabGowNW1nTWVYTW96aHJ1WUI1TnlnY05JckRmQlpyNzI4TC84U3FYL0ZSRG5MMm1FQ2tJUnZFZDd5NlQwRGMvSW9wektWaGZOdlh3TFVlRVZVd2xGcVBRaUY2TjRKU3h4VlZaZHYrMjJwODRqWnJJY2lObGtkU2pya3BBZG9aMHIwZE56S0pNUUh3b1N6VU5CSGhISXpNbXE5cDNEdTFhZ2xDbFhrditscTM5ajk5S2Mxb1BsekFSQzdqb2ZTcjIrQmpHc1FkYllpYzRtMGFYTWRDZVVDNWNxNzkySm1VRGtaRlZDVWRaUXFsVzJxR2dtOENpYithTWdqNWxBYU9kNnhkRHV2aE1tVSs0VTh5MnNyM2NFeWs5UGtja3FWbjNaTjNsQU8ydHRucGlGUS8wM1JFdGlhR3IwL1NlMU1wYVhTdFBaU2JiWmpKRWdoaGhpSXI2MGJHdkt4ajhadncvOGs0Q1ZBSStDc1o4RVM2MUtiYTVCcWZPZUJYMklBZWg5bEtVNlNmUXlkYnBaSVdEdEZBdHRkMjNzQWkxMXVreEVTMXArR0ZTeU9WbUl5UVcxc2FaVUI4WWNhSTJSK2tUYThXRUV6d2d5QWtiRUhNeXdqWVBOdlEraVRHTzNqOXBxK29OQ0htTnQxQXdRM2Fnbi9MaTgwVVp3NzFDRXNMeFdQVjBONWkzdnhzdExXLzVLWTRMZ2dGaHFhUCtGSWQ3b2g5VGx2QjRMeHlLeDFPOEtJSUpZNGhFWDY0WGhXMHhhNmlqNG8ya3YvYVNVMXM2bW5iV21hbkpTeC9kaUdqamczU1I4Znc0emg3NmEwN3UwRGx2dk15c3E4cUEzT3ZXbzU4WkREMTE2QmhaQmZxZUdaRHhOZUpkVjVKcVZHYnFaZ0V1ZFg1K2x2L1J6aXpqa3BhWEdWNlJ4Sk8zck05S3ZGYktrUzVIWWxENW5idTR2R2lqRjVqUXJycURZMEtuYWhyNk0yVk95VVVPNzNDSDBSWDFsUW1XQ3EzNG5LeS9iSnJzaVo0R3BEc3RSNVpYa05lVjFGUU9YVFVNVm80QURKWExFTitha0pYSUoxSmgrTWRSWlJscHN4WTRGVnVCMnczUkkxV3NTejFrU0ZaYXRPT21oRFFPZTJqVHFvNSttL0haNWJIVnR2VW5BaTVORWVubUxTYTlzWmJiRmowSDVwVzJCSk5rdTB0M3RyV3A1YUZQZE80cmtWM2NEMG9QZFd0VmFkRHBSTFd5STJMQ3RKeWdSYkdNNEYzZ1hieEpMcmtPdXlSdTFiZGdHdXVWTG4yd0NQTGltelp3bC9NeFRUQmg5WHlLM3VSMGwyVE0wbHRPOWtoN21pOHJ0bHd6SHhNTEdlVmV0MTlrTHNKVWV6Ym9yWjNZc3FFVFJpSFhOZFkrN0c2QW5wUDdRalY4Y2pCc3ByTlIyRE5wbS9Yb0tUWnVkajVTUHpZWW5ubnJtdVJkZTN2amdrWEQraS8vcS95bzdFd25aaTZxc1ZyMStJbFRHaXcwRWFOVk5JdVhnS0lVemc4VytKYkhDRW93MW5VdkJLL2lRYm9LN2l2K3l2VnFRUGFqUSs0cmRxc1RsaGdUMHFycWx5QWJCaHR4d21jUldwRzNIdjBtQjBTVDNMTzlvMjJ2WnY1bE9RVFB2a21ETlVjTjVNbnFQNmpFV0tJTVFzQU03YWRLaWJaZmQ5dGhySHgzNzZkS2p6NEFoSTZZT01tUE9raFZiRGc1ejVPUUlaeTVjdVhIbndaTVhiejZpeFVDTGd3a3NpQU80ckVDbEt0WFppeE5PUmgvd0F2MEduREpveUhDT2pJd2FNKzYwaVp5MFBHdk9PZStDaXk3RkZOZ09wczJZTldmZVpWZmNJYkhzbnBYK1F4QUNmdTlDeXJ3RkI1b1pHRFpSRlo2eXovUWJORlNIOHhJeUd2S0JFb1VJdVJFQ0lPV2VnaFcrR0FKR1hpUUY2RGJidXNtVHlFT05nQTJ6MDlEejN1WmVPMDhuRDZVc2JCYjYya253MGJQTlhhaDlUWnNGZzVWaDZqWnZSdTJQUU9OZzRLUklreUZMamp3RmlyWlJzdjFZRjdWWU5CeVJpVVdTRlh4UUxrSG1vYlYybmdjWEcrem41VVBhVUcvNFFsVE1LWm42djE3MzR6WC8xRUFCUVJaSjJjZ29TWFU1bGQ0ckJVd3NiQnhjdkhoRjlOb2JiLzNqbmZjMmZmVEpaMTk4OWMxM1Azby9OMjBCYkhHZ2JjM0I0U0tUaUNRcjZIQU1UQ3hzSEZ5ODFKZ0F3TWVDck1qMktESUtxcHg0aGZYYUd4OTk4dGtYWDMzejNROC9UME5mR1oyVW1vUENFWmtna3F3VHRDK1hvamRQTWcwTEd3Y1hiNnRocERoR3dJa2tNb1hLd1Vuam9qTmVVYVJTQzdLUlVWRGxETkxRNkpRWW1GallPTGg0d1VmS0paQjNwa0JXL3pPc0R4NDlrVmtYYmt1UDhiTFNCMzhFNmlJb0pDd2lLaVl1d1phVUlWT1diRGx5SSsvL0sxK0J3aWlxaTJJbFNwV3JVS05lZzBaTlVwcE53SVVyTis0OGVQTGl6U2Q4L3dEOCtBc1FLQWhDTUtRUW9jS0VpNEFTS1NxaWdSZUl5VmdsT2pMT1lJNVpsdmhlRWd4UnNoU3AwcVRYakhhRW9Hc0lGVktwU3JWZUorckpzY2FCQXdjT0hEaHdjSU41dWNpOWNWOWVuWFhPZVJkY2RNbVVhVE5telpsMzJSVjNTQ3k3WjhYRGVBWDEyaHNmZmZMWkYxOTk4OTBQUDIvOHptc0lWamh3Z1BjNWN2MWYwUGNESG5aLys4WGFjMjZaMlc2dkxQY2pYeTlWZk92Z0JNem03eVVqV09IUVNWN3E3bmtIN1V2ZUp2YnVsSnlMV1Q1cm9IQjJyblZ6ZTF5ZUg3YnFPQkxKNmdNNFl3RFVUTTZXV3czRm1QSnZ5U3MvZlU5aDA0TXVnWlBySDRuWExVSnFMbWxNczY1cVNPWTJ0YXA5ZXlVRm55Y2QxdXFFVFVSeW1HYkJrODRKeTVOdzNjeTJWZnRsbFU3cUxKazFCRWJ1dU1wM2FFcytWT2VxRlU5WW1iREdyemprcmF2bCs2dCs5cCtTWW9LUXZObG9pVkd4blAydlprTTY1OG9MYUJacE9JdWZQZG1WVWJqbCt2VzBQTEVPYXlwUXZrMm1XTDEvZjN3dDlCZ1FDRTB2MnpXR0RPS1RNeXZqRkU1SGd5RU9DM3ExekZtcWZRSitRL29vSGlMZGFRQzczMm9ESTVzVEFYdlRhQTVIQWRwelNoUlpJQlh4ek16WFRCc1IyR0RXZzVhU0ZMWW1tdzg0aEFxMGllUTAxY0RCYXZ1RGE2VmJuYjNOaHVXOTBaL1hROXNZempUZDUvYW5rUHVRYlFiT0RjRklrOW9TRldwT3VoTmVCZE1XQjQxWjRpUHRHTldzNUduaG8vV01jc3JKVUh2MHljZUF4TW45SjVkZ0xVSzJ0TDI0TENWOVZYR2NZL1JjVHF4RmM1ZkdGZVhTNWV3L3AzN2tqT3Jnb3ViMDZMVlhMK1E4TVV5aDVWTVRoY2l6N1daQ2pwbDZXN2tkSFd6QzFyT2s4RzVWUmlYRzhoOU9ZQ0Y1ODVyNTVLNlVvZDBpTHViVUtCL3BEeVFLVFFzL21pVUo5Zi9URWc5MlB2czBSZVg5U3preW9aVHlPYStoNnE2dlhxb241VUZmenY1dFhaSW83T1FnbEtNS0JqTEwzWWxENjlDM1ZqalliK2t1akZkaWJqK2xYQUNlY1BUWDYwL1podHZIZERyS09RL1pack9Gb3hCMm12TnJtMjQ1VjNSYkVDdXcxbWRKSW1VNkg1NE5ZN3FNSDhMWm5qL0MzV09YTS9XbFpJNVVTT3c1VVB1VGZmTmZlODBuL2d2cFRXYjNxUFpseG4vMHJvUTZKTlBjUXozelNyMlcrQ0p6SFFxcHM5dlNPenJTN2hhWFM3QWpYd2dWVXFkNytqdHVOVzZHdkV4dTg3bGFwWFZhVTFuMVhJU1pmYkpwaUpDZ3FtVTBUZ1dUU2JISUozbXVnOE81Z0JlRHBOVXIzY0RqaEd6VG1QZjE2ZEc1bzhseHo4OVBuczVrd0VmZThEQ09ncGFjYWdTczkycTZUZ2NUVXRlbWVDejVRb2JXNTc1MTZNazFpS1N4TC9JL3dkR0JVbWRHUE1TL0NiVjhFOFNkb1FscDg5OU1STGJmOHlRRzBrT2RsVjZGZ1ZLdjdUYjNOR0dSVGJ0bDg4VW94dDlsRnlYWEtrblo0NnJxL3dhZ1B5eWt0bzNVdjljTHNuc25JaDY5MG9Jb0NNUUlucm9kVnpVbXBQZHlJK280SzZQZldTTGFjOExpS2V6TFpFWnhISTlrWnNsVjhqLzQ3KzBaWDczcWFoWFpsdk5veUxmZ3lHTGxhRDlHRnkxZnRWVDZaNUVReWU0cFNrbm4xNVVYbUpKdXdGbkUxT3ZTZFQzbG1nNm4rbTR5d282KzBiaE1EMzUxZjdmM0Jqb3VpelM1d012SUU4SnJ1VUhxTmQ3M3ZkN2owdWtZdEhnN2RqRGNkc0RmNWJ5ZUVZWlhNWEt5V0hWM05VZHphaHorN3h6UEUzVmVvTzhtTzliWmZqWFJWbHY5VjIxRURQOGhrb1QvVVVoQm1pTHBCTnBySUZCS000MWF0ZEdwVXovVG9ERUJHMjBTczlXRWhHbExzcTFZVWV3SUFtYXhscUMweEpTQkN3TVowdzRxVktqVG9rRUxuREJETXVReVlzcllBWHRZc0tESjJpR2E3TmlUcFo0VGRVZTQwT1lyQ3B4dFloaUlGUXZPVGhocTRpWFpBUXRuR3dzeXlMS3JMUHF5NWRCRFE3TVRIWThpaDhtelY3NFNVRTVXemtpRk9oQXUxQTdDbFRyczA2bkhicjFPZ25LamZuTGM3QlJEZzRiSmNZY1Joa1pOa09NK2t6U2NkWTZHS1ZkQWVZNEVoTGZjdGR1eUZmSzhaNDBTSDNsSXhicS9TZk9wRFRDKzhJU0xwMTZDOFowM0ZQalJKbDBmZkxEZlI1OFkxZG1mL1ZtaXYvVFBuUDJyLytidC8vMC9Ra1JveG9paGdrZ2k2a2drM2Rua05mYzAwY3ByYnE2aURyVm9SQldxVVlWcVZLRWF4V2lEelF2dWI4SkFPVXBRaW5LVW9CRDV5SU9CZWpUQWhJRUlER0xtVEdTZ0Vpa1U4OHJyenJ6c0ZpZHNYMU9qcGNXSm9iVVlJY1BmeVFxVXE3VVY1OWUwT1RVWHR5NXJjMnF4SHF1YWcxT2prY3k1UFJBVnA5SUpLa0tJRi9jUS80ZE9KWGVhTTFGbnVRSnJMbVNCZ1dBZ0FZTWtqTHVxY2JjaFNDam5VVVNFWjErSDlRWnZJalFhR0FRNGl4TVVORUtCQXpFU2FSSWNQWUgrZDNCeWd4bFFDRHZVSXg4bGNWWGFEV0dVb2dSTmFFQXhyMmczRktJSWhTaENJWXBnSXdVdjZrQW5sR0FNQXhqQ0dBYlF4WDdzaGhJc2lsdENDZW9KU2prWWxHQ0NROUNCQ1l5NE5aWFdzL3YwcCtsTmNLQlM2Uk9mREJWSzFUTkNtMjRjcmdQVS9qWU0yQXB4S1FSRE9QVFFqQ3lnOWtuQ3BvUGQzNWs1R1VBWElLVVBTV2xZWGhYSkNvOTJSM2RPYjBJYUlCUVk4OVJvTWdNSGJQQ2RzOERpUmd3SWR4cFE3dW1Id2RhSUplN25XZ0VFdUNmdzFaYmNrWWJBVGNhTWc4Z2NmOVRwKzVSL0xuU3hsdTZDUmZlOTlUV2lSSlpRRTVxV1JNLzEzWnF1ZElPN1BPSGJYZ3VOTUE3LzRFUmRYSXUxZUI3ZkUvQlZNakF4bVp6VjJaU0RPWjJTL0ZxR1pWR0hLN0FJbFZVZE5WNHJUUmFvV0hiVFo4cUtQV2VlL01ralNDUVdDbkZYQ1RhS0VSYzRySEdsRkNSSXc3RFhEUU5aZzROY3dBTzZoUnBHdTFSS21BR2EzZldxQmVxcVNBMmRld1dDZEJpellNK1Z0MENob21EbzQ5QU1ORU9oSThIWjVmNHFaTEVMbDdwYjNRUDdRZzY2d0ZJUG80QnR3enFXdjlxa0NSc2M4RGlvWkhHZE5HT1cwa3pWMm5RWU1tVUpyRnFwMW1CamNEa1VjbGdZMjRTcEFmYWVDRWdlWm14MlZGcDFiblk1VU4xVTl4M0JnVHhRQmhwZ04vQ0VsVjRwZUlkczROUHFiWE5TWUFPY3lxa0ZnbkFRQXhJQUFhUURNb2d3a1liU0lnR1o1RUk0SUFTNFhxakp4aThJSTVBZ0VQSVhyR0Nsb25DTEV1dVhtR1hzeElGWk5hd1NEaTN4VmdTU2VBMG4zaFJiL3ZmV1d4TmdBV3hCT2lJUkVFQWttVlRTeUZnV0psSmRXWmF4UkdZWEJRQnFWWTREeGF3Vml3Mk91QXppd1JsN2w2TUF1UWlxOG1DczZKSU5oQ2tGS2dHZ09DOUNxL0wyM2JKcDBGekYwYWl1NnJnUW1taW1SYTB3YW1NcnRwT2FMcnFiZXpqQnlVVVJqSDc0TjUwR254aGlXS2RBZDBjdzIwUWc0bXorbkJKY3pGODZZTHBzeGttYUE5Ujh2VjMrakEydUpMcnhwSnNNdWlWUzEzbHM4WllEbGxUWXZVM0laZ24zV2xlNHo0Tm9yZXB2c1R6bEdjL1o0RVgrcFhMMk9vc0wzdWdmZHIwRDRIM1ZacUl2dGZyS3huZjlZTkJQdU9JM0dzSXgvL0Uvdjc2R1VBbUNDNU9LbmNqNGF1czMybkZ3aENzUHZnSkVRNHVIaFpjcEd4MWZ2bElWYWh6VG9GT3ZQdjNHVFRwdnlxeXJGdHl4Yk5XNlIxNTU2Nk4vejRKL2szREE4REFFZ1pGeUhnUU9zRUtBa0FJQjFDRVAzU2FjVzlYelZFczREN2ZUTGJhdFQva2MxSXIva2pDNk9SdzJnMHh1SGw0V0g3K0FvSmk0cEF3SnRrd2hZUkZSV2JMbHlKVW5YNEZDUllxVnhGS0lwQU4wVko5RG03Wk1nNFp5R3pHYTEyWVQrY3lZS2VZd2h4ZVB6em4rU2d6aVlmTUs0TUpxTnZaeFNiWkdTUk5nWDVLL3dnN2VicWJ4WGJmZmxjZXgxeHo1OGZXQS9JNU5BQVdBbitjM0FYWmFBQXNRQXF5RUtESDRXTHoxUzdMajZaVlczNkhjTEsyUVdLWGp4a2Y0MkRKMlRGekkzTTA1NjVadlduYk16a2tEZG1VMWRMbGJXYWZYR3h0aGdGM05PbVBCMTcxMk1NcStRN0xKL3g5WHJuNFRuTGI3dEZYNUVmbGlSZUNMcFVDVkJQVHpKajhDQUtDckl1SUEwQzNRWGFWcTlZR2VBYUNMTWowYUVlMnRWTGNxMVdac002ak5rSlFSb3piYmFvc0tEUkdaSjhzdFgzd2JPOXg5eTlOUmpWYTFwazNadDZPbzdWMVpOdDhUdi9nYnZPWCtGdjkvdkRyTjZrMDRuQ1ZHbkpvSTFHTFpmdVlzMkdqU3JQM04yMm5WbW4zNlFrUmpEckJpMFNaNzJzTmVLdU9KU1FteDVGeDVpeFF0VnJ4eUxtZkZta1VJOEJRb0NJSS92NGdoQUFGUnNoUk12ejFVUktoQWlVSmlwV28xYWRhaTBhQWh3d1pzbVhQRFRiZGNkeTFpV2ZEVU04ODk5a1cxVDV5Y3dmQlpaUWpGRmtzaWNjVWh5UnBkYld5TkNyY2t3OHZ3bEpmOEZTQmYrUUZBdHdNZ2xnSHdQVERiSTRENS93QXovUVBvdHdFQThIZ3o2M1RSUzVzUURMWWJueHlPMk13a1RQR0p4bDBVeXdvSkVpa21Md2JoV1NKR0Jzc2xVR3kxRlNjTHI0aGtGbllESzF5TVNVdHByRVJ4WGJqSUl4alJ2ckllcy9Yc0JXd1ZWVHRVc0pnd1UyaTErelpGZWpKQStiM3Z4ZWoxQXpBOWxsQkVFUEE2YzZqQWRZZUxrSUNsd1dKS0tMelA5d0dDV0VyNXhYZFc0OEZ2Z044R2F2V2R1RmRWRDdLZDZxNnFSb2RxZkJmVEsyVUdUTk9sN21hNTFSTEZjaVdDaHVuUE1pbzFaVTg5cWJ1SWYyempDc3FoYkpmRk5iRW56N0tTSXRBcjhlWVVCcTNvNS9iQlhNMm9IMm9VNXNuSy9uSWdUOU5VVnVJVUQ3Tk54YTU0WWlrTEQwbG1PMXhlV09DZzVhWmJVVjU5NlhheEg4OHkrVnNVQmtHdDlvTStRcjN0ZmhLdjdXS1p1cnFiWlp0YVVsOW1OYzdRbFgyTGVFV2hVOXpGdy9YTmZMQjdTZkpCcC82RzhGYUgvMEIzMVFLTnZaMXR0aUtueG1iY0ZIcEZ1Z1RKZGxkUWNxSzA3VTZDSG1kaWc5aEdTNnhnUG5CQXJOcHRTUjJ4WkZ3UWhaaVR2SGo5VnU3LzgvSlpLVnBkaWdXVU1IOFV2NHhtd3lYOFkzdFAvQlhtOHM5alhpdk45STg0aXkvcDEwZi9qMElybXAxT3YranV0dEZsRFc3SDBUMXRQa1pGSUUrWHNkMTVrUGJtWUhzSUNpRkd2WnhsdHV4RlB1ZmtiM28ySjN0TFFZZ004L1lTckhOdERpWHZ4T3VIdHhxS3UvTndJcDNjNS90ZWJhYmtWM0J0cnl6a0VSaXUrQlJXYXYzTlBWQ0x4WTJGbTVMMWo1dlNiRVhhVEc3UTdIeSs0c3M4YnZCVWR2WkYzU0lJTUZxS3BiVWhiS3kydmo5alNhSG5tOWZpK0k1a1FycXNXWjIyYUpuZGY1b2NoNU9DVzduRjBqeGRaOUY2UmJqQXhrTk44V3pKNWFxeThiREZYYUdvSC9lRlhRYVBmTFVCL0JQTk9KZjdVNHpscWRpcXJjbUZNenB0Tk9YN0ppSjVMRW5GS0E4Yk4rV3pPZVBJbjRuKzV6dTVkQ2ltbmhWanpuUmNMa2NlK1l6Mnk1M0p2eHgzQmVOaDV5S05zSUIyZ1hqT3RWa3o0aUk4U2E4Vm9DejNDT2tqMStWMGZCREswK3p1UjhKY3BOVXBpd0YyR2g5NVZjSmdBOUt2UWRuVWhFblFuSWtNNjk5U3hNb1RDRFFXNUt0Y3pBSE5wZHZvT3RBaFUxKzhXVWhnb3NaenVqNU4xU0hqY016bEhHMlRkTElWMTdZVXF1T1oxQ0hTUytwangyWnIwS0ZaR05nRXRhNTFXV1BOcENkR09LZ0ZDbWlEa0lrVEhpNGY3c2VITzJaQ2JaN3ZLaEhRSTZPYmYrblN4RHBDdVdOUU1wT2JGY3h0MHEvenVaNXg3WDJCQ0VGK0JyWWM4RkQweHVGQU9xelZoZDR4Tm9ucHpEaGxVN3UzMnBXVGJRTU1kbzJsYUt6bXVTRStLYkVNbGttVHU4Wm43Z2x6OHFVMVlleDQzRlRTT1NxdU0vRHE5WENvRzR4N2k3NU1iOFExL1YrR2E1OThvNkRVdjVPUUtVeHZWZ0RtR1RjTVQrd1Z0K1YyTFpBM1AvSnljNlI2YXlnWjlOOHF1T3lFdUgxOTloVC9TNUF1SWJGNzJ3YnpoUm1veU9rLzRva1ozelJkWmRPN0I3elhYcUgxVXVPQ3haeE5XSDJPSjcrNXZ0VHdhRXo2Q3pybHRmSWltWmpEcTlRNEE4S0JzOVpNUFRkMTRKTERjYkptNGlNWVR3L3Z3MDNjR1ZTSXdMTFRuZytYT3BUbVdTc3RVa2N5LzJLbVRMZTArWUN1TWVtY011YXY4d1BHSk0yM2FXaHRGVExEcSsxWFdWeUZ5aUhsenBNakJobXErOFhhdWZwbDVDSEJYWWZTdEF1dVIxalRsVCtGT2xpRHJaTFEyT2p3RUxEampFY01JUWdJSFhKREZCZ2lUeGh4bVRjSVdhOXdaWlRhejNsU3dWWFJNa1NHcmVpVyszL3U5bDg4OEhXMlBwM2wwQytrdWpvRlBvNTYyR1hNMXVPaGlXaUR0NVU5aUVCNUpsUE0yS0gvaHh0VDdPZVZvaFVCQXpua0dwOUduSXpqb09mcDVzNmdGUE9uTHp3YzBadTZiWjFYamlmQVE0ZzUxM0VyQzhhTXBUVlcxUTNEVHUwQTFkemMxT0E1bmlQTk9ld3N0dkpYMkpLWGVsRmowdDJqR1VXOUlISXhrN25vMEpDUXp6SUZaZ2pqSmhJYUs1QVQvSnh6RjBpRit4VmJOT2F4UGtNUjhHVEwwaURMeS82YjVyQU5YcVE4TUVnSFp5WFo4L0Y2ODZFOEplbU1wM0V4dzdKQm1FL1R3K2V6WFRuc2RkSzExZHh2Qk5meHlmdnN6Z1dZMTJLMmZnYk45MnJKbEVFUzg0cm13bjhmdHBKZllLNEpyU3hadDl2Z3duN1RYT2tWeDI5a0s0QnloZ1RaRW9vOE41R2IyK0lqL3I5WVBqM1pRbmFFUStqY3diT2NOeWVjYnY4Vkg3L0ExamVOL2VPZnFkNWJVUGpVcTByRG1GSXkvR2x3TEJJc3labThjTU53NjhqTmxCNGpyVktrSUN2MFQyUVNUYzZWZGtyV3M5cW03SkgxeUw5bHhybUZUWFRZUlprbG1ud2o3SERvMXR6Vy9ZWHZEb2JjNjV2aGdQdTlGQzNjRG5lQW5lSmRlQ2ZtS2U0TWxya2sveSs0N013RlA3MGQ5UFJ3WVBwRDFldGIySW5tWUpxbm00Vk41azNKSGVIT2lBMFgvcmZiY3pWcnJvTDQ0SGU3MmVOcXN1NG03c3pjVUthRE1oNVRnK0lzYmVsdXg3UWJISGRWcXkwN3lWMUZ5TEpJeFBJWUUyeG9OQUg1UXZRcG5LVUd2TnpqWWtlVUY2OUZqMTkyODJETUwyaDV6bk9lSDBrMXVkYmtlZDE0WEdSTGF6ZjJkcG5KWFh2TkI4ZlZaUENhbWFtSFFUYW1mdGJ0Yk1talZWYmsxeXdEd1N4M1RXZFV5RDEvNnM4TnVhdmIzaVYzUzM1M081N205YUZyM1hrR3lvTktaUVB5U2FLeE9BeTZkT1haZEFrQzdGTjdTdHV2SmxzYldwNzJwM0RuejAveG9MUnhmVXFQcWFlbmRGVUxneGw3REFTMGhDN0ZTQmFpZGxneWNYN2d6aERRZjZpbENtWDhiS2ZLcGh6YkJpZVRnRTZPVURIc1J5VTZzK2pBUWpzWjNtYll6N2J6RDB4dkN1M2N4bUdOalZyaU40dk5rOW52TFdIS0NaQzIxdmNUN094Z3dzVklaQmhrNEdQNGhmbGI0bFdRZzZOamhJby9RVFIzR3dudjE5NWk1ckpqaysvSjkxcXB0RldmSEJGTlB0Q2J1RE9zazluNzhTTFIzSDlaOHFPb3lGOVlkTm43U3NTM1BWRmVidzgwSDJqMWZMY3JIRmdmOEpJMHpNL1AxTTdWWHJrNTMxc0NIUmFESTZPUVNOQU5wQ1FHTFV0RXduQm1hVTB0VVd1N1A2d01oVzRuVTFKUFAwbytGVFhuM2k1bXg2VTAxUlVHREIvSVBzNVBRK2V5aEpiQUVxak5tazJlaXRqOE1JaUtLM0dtR1VicjM5QnNmckdyYk9WWWFlNzFYT3JQOGRQVUg5ZDV1YVVyOWJ2S1htclU5RHlCNXdMVEZ5Ly9RQjNjeC94ZHQ3elVMbDg5VmdMOE9YYVh2dENvN241b2lGOEFLY21YZFlmUjNvRFhiMDRFdVk0OXZmcjE5My9Dc2pJL2QzNEZpRnAvUDVjb2p5YWEvUlpLb1FWQzExMWplWjI0akR2b203OXlvWGF1OXNiTitlMmJ1M1grL0dQR0hDTWRXR2FwTFZpZVBSbnhibk1BZGZETVRMc1VwMjlkcy9LdGNkN3NzUnJlTlQ3MTUvZzQ5Y2VOWE9ISS9kdXcwWXdMZ2YwWDJsUjJIdVdQbnRPZTBsN0VWaS9xbjlZRHphT1NmYXAyd0VqMXp1KzNhMkV2d3ZuOC9OUlUzNWl2KzB6bjRmOXYyYy9wT3RUWVBwaHgxRHU0ZlZIWFQyZ0FDMUxhR0x2OWVMbmhrc3lvL2hVYlQzeXJsZVlkMGgwZnIrRlQxbTE0OTZEYTY1SXpONmNhVndNcHBjN0J0MGFxaFVXK011QVpWU2w3N0hBN3IxNEQvbXMxV0dRb2tKSTgwdzJGUTZFY3JSaTdFY3U2YmFxcXVuT3FZYnBhN3NnL2M0c2hRYkNUMEVZSDNaZTl5dWlwMG8zaWVpeFRaZEtrNTEyUnI1WnpLN3VQb3VYdlRnbXVQSVNWTHBGN2VIZ1hzTlJSbTdGd21HTGh6NWpWZnRTSHpVcXppZWtsL2pVKzlRZk96eUQ4M090OGNucWMrb1AzM0VKajRBVXZlMDBzSnEveFMzREtRdjZHZGxkbEY0OVgyZEdqMmQvditWS0JQU1h4Q3Z3WnI0ZGx2ZnIxWWVtRXIxZjQ0M3JZcGJrK1grNy9XYUZuUzRyclJHc2lLNTlvMkVFcmFSa0w2Ky9hWFpWaUxxK3F1bHNUMUd2Ky85ZGJ1UnN2NUpnWHFZTHlzL25waVIwWStyNVQ1aE1XTjZlT0M4VFRtNmwxeDErbkNzOUJjeDdKNDN0SWZGRXJLOTRuQXNXeEtxODA4TjVSNThSUFFKVGplWUxMMzdPQVZMZlNmTUg4RXBCU2VnR2tsTUIzalhINW91cFBUWkxuVThmbTUwNmVtSjA3TnZWQzBsVHpTYTRJSVBhZmxueFgwVHV5Szl6bjNZSEdBeTFlYjdURGQzUWUrYkhmU3dLdWFubEpQbTZqb0hZbS9yV3NrcWFXWnJLc2xianRMdXEvYldNb3pZUURkOVJTVkZKTTdtZ2tEUDhqL0ZrTEw1RlJ1a3RSOWRjOXVUMWhlNnhPajNxbzBod0YyS24vOTJGRmJ0N0FLY2FEcnVldDUrWEpPQkp6elFDMnViUWZCcFgvakxWRk9pZnJ1dTF6VGJWRGZzT0NxQkRkTUlIOHpqVVQrMVJ0dDEwZWRxbXlhbXR5dXRhQ0VBRExrWURxTG1VcktFTDRqenZkeW01c0FyM2J5RFV2TytwNUZPRFdHWWVONkFiaDgzeGhOY0R2VDNCUnZkRllPeW8wdmRzUFZnc0MvcDhITnpYVCtoRFlZNW54Zml5MmQ3MGVRclpHdVVEVFVUb3VuWkNTeVkxUFhqeGtnQzFqVHRqaFBJN3RLd2dOTzg1OGVlKzRnbzViR3drMUhNMzM5c3gyci9oenlrL1pyb3BXRlBxamtEUWtrR2htRGlCd3h6SVR3Z1NsaUQ3ZHlPZjR1RFJDU2dhdm43OE1TUmU5N0RGT1FhZFJkUDZ6ckxMdkN3aHRxWTcrazZJNFlmQ2VvTnY2K29WZmU4OVVyS1E3b0IveVkzcHQvb0UvcExiR29FSm9JZWhvdnJkN3R2dk1MMmVJb0xhVEY4VVA5aXNBbDlRSmZFL2ZXR3VWb1JVZ0pWazNVZHp2amVaN3BoUktSRXpJeERnZEppaytjeTRobCtnMlFzcDBIY3pGSjViWExBOE9IWDBBSm5odVJ5dVZ3Y1ZiaFYybERZRTMrdFYwZzMzTnJJemdGbDZ4Zk0va29ydEZqRC9XdStrUWlYajhkS0l3Mlgwc2krUTJuRS9BVnRhdERJL1VQeFQ2QWFRWXNnNWtxSzFTTkZyZVZBaWdwd1lGOExqSHR3eitHalJ1dUcycGdSS21FdkRDRk5mUjlEVFhZV0VLUGxtVXFSNnpaR25jL0hzTVdLc1hTWW9ac1BFSkprUWlFaVh6UGIzUit4Vk4xb0dVWkdWSXhkbzNsdTlwYzY3MDZJT2h3WnJsOHNSY3ZPdGdKc2x0UkVBRVZ1cWlwSjhGdWFzVGVUdU0xVlUwS093dWJRaDQySyt2cUhQclM0dnRlbjVvdm9mVnVkTGErcWRoc0hxNXZMcDZ2WWZrTnBKSEJEa2EzUi9LY2lHREF6eXBWOVZOL09kWjVkOFhFRnBTN2YxOXhXaGg4TzZnUlF1anZDK3RiM3VjRmZKTDIvbkMrZ0Z3NERsbTdMLys5Zjdsc2VYY1pIUkpuVmUwTzBZdDJXcmt5Lzhad1o1Qi9rbUFlSGIyVFprWmJoTGw0dTZkWlJuRGIyVUkxbFJ0dkNONHpnU2hoTTMrUERiSzJzTFpuK3ZwZTVHVkoxWXphd3JPUDR1cEZKVFd6Z3ljcUphVUorYmhYUHZTdW1xdkE5TFJPdVd2MnJVak5wa25pWlQrT3l0TFYvN3VaM0pGbVZrMWxhQVdzNDRCY2phWXYzdjZKd2NIVFMvcUJYa2lnMEF0T1g0K2dXcG5WbVZubm15d2xSbGZVMVBGb05iMkUvazBGWFpLU1RpbzN3eWdGbk1IZnR1RTBrL0NaVlN3ZFRML3lwcG0wckd0RVppVC9NL3I2MWtjYkVReWpZKzcrZUJ0RERrdEdsM0VZMDNpbXdvakFTdldPWU9adFA3YmE5ZjZtaFNONXJkakFDUFQzRktUOE1GVEF1aDJ6aEtFcWE3RHFXbXVvM1RRODFORldvdjZ6a0ZOTzVBR0t4TXFvK3pBSWhJZTVSNXZzbTNnOWFSalBVUnhsRXlDSjlGWHFUS3hzcS96TEhYKzdOWmk3bzByN29scFNFNVN4MElrb3g2eWVwUzYwc3hlb0s4eHNkbTBwM2JSeExUdmVob255am0xU2ZlOGliWG5SMXptMGRsUS91bGJEWHJzZVJOL1loUTJsaG5pWW8vMGpGVWJNN0x3ZkVPZ05pMUZnVzRrajNKNk1iRTRmem1XTThoaHN2dVQ5Mit2VWh5ODJzQWluVmtnRkE3TnRKTHllZmlVYWlHSE94MlpSQzFISi9EelNXbkZISUlMTU5MSGpEM21lcFM3cVJDdERZY09JT1VONjN1YnlpczZ4enJsMStXQjhyWVJvS3diUEZIR3pncnEvc2JjQmZkdG1JUHBSdnNQNkhwYlJXVithcG80djZKdFBkRDZtcDN1aFBzVDB6NFR3bkYvTitjcU45TllCN0NzamNOc3JyTzAvSXlxVmZ4MitCclZhUHF0czk1cDR6Q2dXQjJPZWMxYTFJaTJXZEhLMCtKYXIyckdzUmJYbVlzYU1kWXJXbnhObnZXOW5Xalc0bHQxTmN6ZnhSdWFrZWJ6R3JpZE9QTXJtaEhGRzhDQmU0U3c3eWQzNGJCRGVrZUhiYnAvN3NMWE5DUE9vUjlIM3h2WkU5c0ZoNGhHeDk0RFlkV2gwWUp3RFpyOTNyU2RJZHExMk0xMWxxYWZRY1VPSHhVZm8wb3QzdzNXdTcyNGY2MEtCb3BFTmtnbFlQY1Y4eGQ1ZDZnbk04Y05IeHpUQzlkRkp1NDdRSlpyUGlTK2ZWMUF3S21ML2kzdk14M1Q0ZjVKUG5JYXlKMld2REtTQnQwdnFEbVhXV3pIK0hQZUxlUHk2dVV2bVpwYUlTbXJWbHdqQTV3TzVWK0txeEpmNUcrZTVzQ2VpUnVPUHkzaWZHcHVwRzB1RlBIcDllbG9aZDFJM3ZuRUtGV1JBWDBSZnlucGNLcGpVZURlNHlnZjI5OWMxVyt4RlhWWGo4WTY5UWt5aUltQ0pKY3ViSUpUUjI0U09LeGF0SXhnVjJJREU2c0YrK2s2cUdKL0lybDZJVEQvekwwYXZlSWI1bW8rNlNINFZIYVVsM05XRUttc295eWJsK2puSTRwaVVQQ1JhcEczVEhTcUgvWUE5TjJMRzBveUwrU21Yc2ltSGFPa0s3enhVcjBldUR4MDJ1bGJKS0hpSEdOV0xIc25nejRLSlQyU2l5bE1UMWE0dFhFdDhFQWFBeC9mS2wwc3pObFd5MHZBMU1kbDc2Ti82MDlWWWxIQ1hMeENVNnlBWVYveDlodEhTZC9iMmtrL2J0UVZLdzNRK3hvVkgvVVpWTnkyVkExSXhTTVZaRU1WTTFKVkVFdVdCbFdQaDVzVlQ5S0lnS0tWdlZwUmxyMENkaGhJakpxTm03L2huM3lwY3hRN2F0YkRUdzk3MW5tSy80MjVoWDBDVXVaQnYvUVpPYTJHcmxycEpTbHg5c285WnVYSXR5WHRVN2QxZHVBWlZKeVFjeHlXSTcwNjN6VWxJdzBOUmlReXRRTDhuVzVaYVdxQ1dsWDR2b3IwVkowYUdFeW5KalZ0YnlWOHRySG5yKzNLUFFjYUczdE50Mi92L1F1WTNKTUFLY2xUSUFXVFQ0Uzg4UG9IVkhiL0swOWgwazhtWmRYbFp0UEx5aGtQaTdnMzE3Skt5bGRJekV2TUVLZW0ramx4aVo2Rll0TWN5Rk05OXBaWU5BbGp2cEpLNmlVejhrNEkwMGtuUzQvenovSFpEYmxwUkJHSG5ONU5odUhYWVl6Q3lRMkN1RUpDeWo2VHdTc1pvTzVWcU5Wb3YxVEtLWnA1bndteTk1OHgxdnVwdlRrL082LzdVQmN5ODFqeG1rUVJZRlJMSHFUa25vWG5QSktKUDg1TTQzZjFGOFlFbFltUVVaNGlNK0dkUGFFZjdlWVlacTJ5NXl0dHc0dVcrYXpIbFZYNVQxOExRTFVxYnRhN3FTTk85UmEwS1AzMzFLQndNVmt3cVV6YlVJOFJVdE82eHJWL0s5aGpabEpwQWdtWHMxNWVJWGp4dXFCcEtyd3dGRkVXaVFvUUMwTWlJa1FSd1NWaFlZR2xCUkZnMnJnQXByZzU5L2NONHdJWmtLL2F2SmxXZUo2SkNXb3RTbzFRa3MzU0xqakRJTE5HVjRuaTRoVWlaNVRNRUoxSjE1WU5WU3BLUmJaaW1FWG5QNlExbmludUVKRW9mYldDL0pNMVZGSzdTRHlXV1NsSVNTbmpabE5LdUxxb0FvQlhLMWhLeVR1N25mNVVEUzJrcFhlZTNyV2xZSStlU2FmbDNlV3lCM2VEdlh4YjJBUkpna3g1TlhmRTdWaUVGYWYvbW02NUhWR0VRcGFHaFFTVkZFU2d3Z3REZzBwUmtmNWlZUWlvVTRXclY2YWxhdFRBWU5ZbU5VMnRFajdiMEc2Z3F0NXUyR0I1UTNYVk9nTHVYQ3p6dHZJTktRdWsxSDB1Z25HTjVXdDlUeVFab1FTQzFON2xmWGlwVUZ6RzhzYTEvdVZoYml5SklZTUtMaERzVmhQc0NTNk1rR2JFWlBGQXFzWVF6L0lNNlloTFBuZTMrak9PSHZ3b0dVWU1pVGU4ZkxWL1k1a1NoOHNCVWhJbXdPQ3BraWRYKzRDSFd0MzlET3BaU3B4ZmNTNDEzTWtIRmRORHdLTmJUa2FUS1YxUjBYV3h4SXoyU0ZlOHYzSEMxWDM1QVZjYkF4YTNsbi8vTjBjSjhGenlhTlVPS0lnTmNmSk9kY2VYc1NuVkErOWkzWnJEWTcxZFVlRkJpUGhZZjJmWExIQnpIUUw3OXRWblRmN0hOVHpNMlRsd2RZa0lKQUFYVTMrM3pUM3c1WnM4ZnRHbHZzL0Y5VmJKbmR0ZWFGV0RpWEF6ZGplT3BvUW1DRWpvOE9Ka3FlekhzSHpXK0hVMHEvQTZsalJDWTJmMkpUbmVDL1RXdzRWdEowZ2dQWmZxeE1IRWNYNGw3QmtuZllWZHgzUzY0YWwrL3F3N0FVM3BJUTRCTlZjb2JUeWxPL3dWd1F5STBFQ2RTYld3bEJmVUhBNFFqaTZseEo5SjhYZkhkMjRJWnpoM2dVUUR5SGdPakQ0QVVoc1BSZ0ZGNDFjTWROWURsdnQzM2wreTU3UXdRdkkwb2xUWUhFdjk5NGY1NlBsQ0MvSjNxK2Z2RG4xaWJGWXVvUFRrb3Z1UmhVSjhkcEh4SEdoUzd2RDlSUU9EbzA5amdRUmw4WUh0MWw0MzkrTFpoVDMzMnh1ZjZrbmM4dGVmWnh0MlpPOVpSUXhVRUNqMmRKMUl2MUpaYlkvU2VFcmhwQ0J1bzFLY2R2OGltNTBnOURvdkh6TlliMzhZNFpqc2UvZjVjSzNSZ2JFWHJ6eFA5NFc5VHhNVVpvVWMyOFhRVjdCdGYxNXJQS0JWanhXemUzcDY4M041RE9FQU84YXFMajBXVEx1VnhicVdEYk85QjN1Rzd0dUdyK3dadnVlMkxXTy9XNnp1R3I1dkY3NnllMmlsNWs4ZGlWM3ZZTEhnZzJycVJhK0FJd0lCUnlBc3NBeXdueVNrSGJsb0cxaGV4UkZVVlBvNVREampDWk91QVljcmEvaUNtdHBEZ1k3blFRckEyWjYyOUJjWDh3VjVCVUV1VXo0cGZmUVpGbm1KeC9jV00wdzZZNVpKV2VMemxpbG1XY0IwUlhPdjlNL0x5endnR2prSzVLcXZuaGE0VXJjd3RLRFk4N1ovb1IvSVBHNHNyd2hkbnFxYkFxN1FKd1ZBYmlZWGJQUEo2eFYzK2JaRitwSkkzL2Rkc3lybEYydjZQdFZjcm9VdGJtdkwzZ05iSmVlSWNHZFhJanJDUjRXRGp4V1ZxNlgvYS9GcUFRUlZ2THBmOTg0QTZQdlI0MVIxNzltMGkrSzA4eFBnUC9LektTNC9tWEhlOWl5ZTlTckJxdXhjNzl6aDdKbHpRZUFiVnlrK0o2NjgzQUs0RGllaDBYRm9zWGhSMEU4c2pZdER4N0ZORWZoS0JtYS9WVDJ1ZElvSVArSVUvcWs3SFNuQTVxUVBIRWVFRStCNEpZTXIxWmZ5dEs5b0N5NEp0SzVvQ1VLbXIwK0R6bjRJSDlsZUZCanF5M0pFZXN2Zk0zVDBRZ0hVZVNnLzlPTUZRQVp3WEFMZFRNY043WDJSQUEzc0xDM2w2ODdGem9QeEM4ZG9BSDltWnNaWXViV2Z1MzFEY2VrR21DOVJzb1QwSUV0MmlFSEJSNWJkc1NsdjIyWUplb0xMbE1YbUI1Y1l0Vllub3BtU21OYldhQW1ENFJoWUI1bU1FR0xVbUhKNkpmTnlUczVsSmxQTHJ1UXdDT01LZk44WGN6cHRncWU1elRFN0FtVm5pZkJLVzBJcUViU1BtSm01YXhMQjRkeWRyZXEwdTNkcDZxMnRocUFtYWcxYnRjelNGNk9hbTZNVzZYU2hVQlBSM1FVMGNhU1JwNmZKTk1KQVZOYXhiWmdMMnp4WWtVR2VKRGMza3FlSFc2YTE5d3pLUUczelBLOFFuMXJmRTBtZ1RaT1RiY0NlTUFzTWFFU2pHekR4NkVaSVBLWUJqUVZidFBLNFhsODgzdGNQVC9BN0tvSGc1MHZBZy9TaTNGTUNEZ1pMYkRLTGtLRXBFTlVPd0ozRFBKRWhpUzd5WS9vbVdZdkozTU5jN1ZSWE4xS0V4Vm1xN0hodXNGTUZJWWZvZzFzSTNCNnBNQm9nbDJqcllCZGpCejRXQ3k2bUVXY0ZlUXZpQy9pTVNwN055MHVlWVJTdmtVSnFvd0R0M1czVWYxcEFISkJTSDM4ZjBmWTNNM3RaVkpndCtadlZ0Z3FrSk1EMjRNak52cjFIcDB6VXdyQkp4TWprQUQvL3hOQlVsU3FjRmYxRVhBS3ZJZ1d1RjJBWHdJNnN1M3RxcU85Q2orSHhNeWE3bzFGb1RIUkNzS2MvTnFKUnBScG5UZW1PVHNvdnhVbXJJMjE4UklqYVI0TzI3Vk1oR2k0K0N0Q2NRczl0NVkrRGRqcjR5Y05wcFg1QXAyZkVjcVpjOWdHL2Q1RU5aTUp5aTZOa1BXM2N2VTFzb2c2N2U0YmFXNS9OT1M4KzJueXVNTzJnUVJ5RlRBdk1SY3YwTllBOXFqUnNsMk5TT3ZDZFYwODA5L0tQdFQ5b2x1UVFGc21QOUg2NjBnNEVXN3U1eDFuS25nTStjZWxOVG9sSEp3cHhuc2xSWVhJeUdRcmtoS0MwMjRXZzBsVktNc0dkQU95MnRyUWNhcFc3V05YYnlRRTR1cnFPOTZGZ1V3dHZhM09MT2ZNVHBEWWVROUFnVERUWUZ4YlBqa3VNVHBUM3FBSmxzcHpoVkhqY0NDcHdyN210disyRGR6WlhuNGlDQ0JzUFI4dS9rc3dQaEJqc1AyRWVtbEJnZ3hDVWlTTzlnMkpkRmVXaTVWRllCR0c0QUVRd1NqeE0xLzdDVm1DWnZVeFlPVnBoS2xnUjZGRE1zSVhoWG1YaGlBanZVbEY0NG9zT0Q5K3o5R2RnYisyL2QzaUNkNWlJS3lDYVJKWUVJSGNYc0RlSDJ3dy9CNXd6d3RrT0grRHJpUDlaUEl4em1QTy9QZ3ZXeFhGcDJnSjU0WWNTazJkWFRJRDYxdy96SmsvTEgxZGdIckhXWXRVQ2pMdDMyc2FhK2gzWXZidGpSd21VRU0yT3NJOHc5VHFvYXkyTEtvSW14ekZCcnVyeDk1bEZNNXpTOWt1MUdnclV2U1VEdkl6c00zZElsZUlOUXVFa2xQRVFodThtWjJTTE9NUzBobHcyL3h6LytNbFNVbnF2TUovUlE1Wk9lZ1ZqRmsyK0pRSU1ia01LeVUxSnhLVWxtM1JFbWNlYW5zaE14MlprRkVtbGJVaGQzbnkzMEwxMk5PTjNvL2xSMG8rMTJ0YmNhL2ljUHFCbG9HRHJIMkJ6eU4vUDF2MUROZ1QwUXdHdEV3QnpqZzNsUURsSHpnRVpZR3ZITEE0T0lRRjJ0bGNBVUtIK3ZpWDNTM1hxdDZyY1V0a3BvQ2JzOVdkNCtKQjl2SDJ5R1o3K2ZrelB3SS9ZRnBrZXZnSWJ5OWhZdTJQelNsalhxeEtjYnM5a0htclMwMjg4RkxIdktjRWNncHFDdE1TUWtDeGdIakhWWXRWeW83cEFlZldTTWpEdSttVldwNm1CaitZWUI3MU0xUWhNbWlsdDFRcWxBeG51WGxsZTNsNGtobHRnZ0kveUpubDdlV2RkKy8zNU5yNjFOYUhOSVMvL2ljbWRRMWRwc1pVWXFGQ2YzcEw5cFRiMVcwMTJxV3lnZEZhalFlUTlYSmk5cUx4U2VFWGwzN2VOTmZFejJiVjdaRjhKTkNHR0htNGZZZUo5WUwrMWJHZ1JGQnRIQlRYV29qaTNuSWZmNXdMblRWT2luY0l4VnNFNVNiWFUrY3FDYnZuemdMY1A2QkpBQUYwRlpBUTErUE9ZeXgxbVM1OVp1c3NpN2IwcFZSbWd6ZUhmK0UyaDd2enR3K1hTYTFiQVZXSWJjeUx5aUpXV3BpeUhZcWg4RnV2WmFNV0U1ZTB3bFJ3UmJUczVZRUI3d3VZV29OMW1pUnV3aUt0Y2dBWno2T0FhT3RmRkNyQVViUzZzZUxOY3VWbEJyaExHTEZJNHN5eDN4SkU1VEVrazl3SjhnL2wrd1hTNEQyYVBrOHhDZzBVamdibGoyREZuTEZYeExWVE5qbkFURGpPV3JwTG1nWGs3b2dWMU94SUhOblhkY2tmcXV1WFc2RUVpV0FpWVpXbGlDMVhNQUFiZi9RTDYrbUN1bEs2cW1BQktBU1FxbU9VZExGSXNjMlRMWlZLNVhjSTFzbHNYYTQ1WnBXYTVjck9Dc3BYakpUT3VaV2ZSZHFQVTBNNlZxOEhvVHVORnRRRWs0bEdSUXExaGdlT0dkL0JXTUV2ZldDUVhMcUNDdVh4bWpuYjVFbjZVV3ZpOG5EbU1BdlhIU014MjRzQkF6SGFvWndXME5CaC9qSjR4cmpuNnNnb3hoL2VlTGMxU0dWZU1uaFV1RzE5dXVkS1JpTFZpQmlMTFQxcllBY2lMRUx3MEZid3hWWXlzWlp0TlVZcm43QS9hUlh5S0NuYzFsSzV3TkV0d3hIS3pWUWlqQ2pXZnhYSUJnRmxLT1JJeFpzYzRpSTROdVhiL1JNTUttMEhFTE1XeGlGN1BJYjhVeThZSWR4OTBPcEhyTkJ5VWoyTHJIVmJ3cTZnL1NwTCtRZVA1UHpEcCtQdlhDREYzdXZYSkhsc0JobWNKc0dnRWVzNllOVnppblN1MW5mR241cEx4VG52K0Ywd3FnZ0NiSElDQXVNbU9Yd2VjUHd0U2tQR1Y2eWZaZVduOHRpazNLUUU0YlhJVXhWa2p1NGZackhVZ3FDTTJrMzJ6Y0hWUllMQjU3aEZncTFxQmk3T1Y2emRMNW1vZm5rTjVxYkpPR0M3eGJqVW03dVJDUjdxOHpYaTk2SFJWWkZIaHBVbDB6bFFwNEdCY3B5M3k0cVBDRW9MYjRoNVdNeU00Wm9uSUlrWThoOUpTQjhUNFN1eDVLN0JwRkw3eExWOTBQQVRNVnB0bk9iaXNId0x3VVFxK2NCOFJwUGdVY1F4SThaeFRnR2ZUVWtwbHFjTGR4djM3YkEycGVkM3ozYitKNlVRYXBLTlBNbnNlSXJ0ZDVMNkp2TEVvcUlnaVlyeHRHeXJ4dmN0cnVQNkZheVBvby9FUzZQUS9JemRVTWZxbkNwT1dEMm5aek0vazBEeGl1OGFUM1orcEV6Zk82d3FxUytSckV2V2RSSDg3amlIRUFwM0U1VXdTeVcwcjhXYmlMV29BenlOUFZjTkxDb3U5Vk9vZk0xTC9sU3BrL1F2UGxRQllNblFHT1VmNUVPQ09HUXdCQ3VqTTB0R1NqbVc4NFp3TVRjaUZhakQwaENIREFzeEhHUURmRzJHNkkySXZQVFArU1dSRlVoZXA4MnMyb1diMHNPaGgwMU5BRHdldnVORVZvTkN6ODVYVWZnS1FQUkxSVzEwMy83Ky9ZUWY2d0MzYWRPeEUvaC90Mi85ZHVPQkRNK0xBeFpvL01qL28wVDUvVko4Nk13ZC8rWDhCb0c5ZkJuRG0vODBBd0twQW5kMTVYaU0vTGVYYUR3V2hMekpYa3IrUGJMSUtPSnNDL2VxT3lKZlRuZTNPQjZPekYxWDBlb2wrSzFFVytGNTNvYUp1SUhlM01aREc2MFE4Y3JMS3BTSENkQ3I1U1U2d1NKN1Znb0o2bUZKRHRWTU9DckprQkFCOG9rWWdRRmREOS9LWmNTN2dOSGlTM0w2VFIwOXg1WTZnY2taWDl5aWliMlZ1akxpVXRyWG5sMU42dVJERFJHKzdIekdScmFOeVpxU1ZtMXhJWnJSa3BQTUl5RXIwVUpNS0QwNDVPaEY5RS9wVFdVVWh2QmF4ZSttekdoWnBqM2wvbGdBL2txbTNKR2RzcnkveVVmV1NHUGN4cmJ4dnlvZmlTZU5wNUU2RVdVc0VzVnF0aTh4YUNkNXE3UFJGbW5zOWRXQTlOQVJQUVd6TVRvWU81UDAyOUVYUzBWY1dka3ZpUjlPR0lvOGdSNUxwNktzMXJ5UHMyTXEyN3pFcW1uRnFaMXBtZFVsSVdFeTZaYnJwdDR6MmJOQVJZQmdsVUUwZVVQR1VyYlZVaVpKZ0lXd0YzcGxJdmNkTTFlQ0FYTCtYYThPUmk4WUVkRU5UK3ZNWDRIMmEvSjlvZ05lcXJWRUowRWs1b25UUDN6MDBPQWpLOHd2WDJneFpwS29Hd2NFb1M4elFweGlWdGY0ZkF6bkh1NkU4VEFOd1ZIN01KMU9LOWhSV3J5cHk3VW9yVU5uTTVpeGVyN1pBWllQaU9aWG01VURtV0RxY2xIbFpBc2lKOTVZMWtNTlR1ZFFTVEZhWHBuelBjc0dveUV5U2JsbDh4b2ErU0RvajFFYjVxa3JHdWMzaUkwM2U5OVlXemNRalYyc1dWeVFHTXlDUHlRcXpGbElWQjc4ZFRZeEhFSVpORnBYcFRSNVBRZnZ3dFJZcXlBR2FwN2JnQVBHL1Rmb2k2U2hJdXBXMFNxY2Z5TXZySmZsdEpqc1FSSkxQbFlRbUlRYnl4VUFQVG5pWEUvUWo4TSs4YjRqZE1yV3hNdkpKZmRKMDJUd0FNY084VC9lTlQ3ZURwQ2t1aDVkY0NEdjM3bS8xMlBBeW8vU2JuUlJHQU5hRm5RODVlRnFVMFFmVCtXblBzS1FXcEEwVDdKcVJDVmx3TzdOcGxFVmh0c1V1UWFDbGFWd1NscW80RElBT2pRbVVzOHJZY2wxa0ZYZkxOTXVLenZ1cGRVdlRyOUpDSG9pSlo3VHNUQXN0UkNRSkt2c0lYRUVBdkJWQlFQdmJPV0J0UUUvOWRqM2tSSC93enFaTlF5aXlWN0oybEFKc3FzbURwOGJKMzJxTmljVjRMK2E0aTFUMWlLQUcxQ1Vsb1FmSTVlUFNRQUJKKzYvUkNvL2Y3dlM3TEV3V0FQajByZllVZjA3emY3Ly94czNkTjlrQUVEQUFDUHkyQzMrZTcwSDM5ODBKd1BKalRMZVhxM3hyQU91ZkI3eklnTWVNRzkwdjZSSFpXeWZQRmJvUEZOVDdZN3Z2UXBsODlmbWY3UDIvMGQyVFp2b0lHQUt5Q1RlUXAvVE1RV1UzRVAyRXlhVmJLVCtnQ3puZ0JQSGNubTJ2VkYyeWxlbm96anlHZ1BrQVh2d0FxUWtIWWw2dWQzVFgxMklTYVpSTUkzWlRIZHFMV0x5WUR2VFhxMHNJTytDRU1sdC9wcmJmYVo5ZnZJV0VKLzM4ZEl4OTJKSURWbjhqb2Y4MnRZT0RZNDZFZ3dNU252bnpGNGoyS2tQUXZQSTlPTmpUNmMwTXlhU1dwV1pyajJjMDQ4Q3ppOXJuMXJkZjlCNEpNZ3d4NEJaWVNDV1VKclZ2eHVwZ2t1WWJlWEJObmtXdFh1UGczTkplZWh3emVvMVBCdzdkblRPdEFiUGNpSHc4WG93Slo3dHprTVllSjZGalNQckMybzdYNnNKUjJkdmZTUmtUc2l1VStONmtmT0JnNzNHRjNIYzF0enpZbzZ1SkdUbXN2STBQeDNVbis1R1BPTnAwNm9Scjg5T1FXQi9OajlqUzRhbTBrNjZZa2x6Sm5aVy9UVEpxeEx3K3c2Y21ZcjJ5eHdTQkdnS3dyZFloSVVsMExyVTlJWUhMTHl4QXVSdlVLcVRpNzZsbm5lelp6ZDU1QVRlL1laenpiR1VVVjdjLzFoZ1ZEY0FFNExYb1FBaFlxbS85QlRwcS9sNHFnZjNWaG1RR1hCWTZqKzhoZnpFTHczdGxUWUlGb2grUkVJaUpwTjlUOTAyNTdJYXJPdmlWL2wzamdIZzl2emNUQkJNQzlpQTVVU2ZnY2tXNzFCUDhld2xjbDVLZCtSRHJLR25WQ1Q3cXBsbmVUMUIrSmFaMmdDNURVTThqemZJVUUzU01LODVuVm5PVUUxdzFEWDFiTytJTWMwbGtBdUErZ0hzQW5nSjROWlhBSWFrTCtIS1YxaStvRFJ6czBXSjZPbzE0UUhNQU9COWdINEQxQVI0RmVLb0JYc1VVRGZCcVlZa3BJalQrY0QySll0NGxGT0Nwb21FRkFuUTdRdklzazRGWVRGYzVwMGRnVU1yVi9YWUNVa1FRTXNYUVdVNEo5S00xOC8yVVNJMXBJZlcwN3ltWmphR1VVbENVbEZLeEkxVTRUUk0vcWFhN3BQV2xkS3B5SVdXUzkxYktUVEZrbTMxUS9SZTJBMGtXSnJJVVJNbW9kRml4WU1tV2p2QUw0Q00vbWFoM1FaWkFuaHVTcE1MREprWnVjbEF6bjA1Q1JwbEZVRlRpcE1pUkliUUtvZ1hwRXN1d0RUTVdDc0t4Yy9JcHFBNXlZTVdLcFNSNFRtRE5zUVJoZ3J6WlVmTEpEd0tLYVg0anBDREpwUFBQbUlUcU14Y1J6YXc2RW1YQzFVY1RLU2hDNXlMSUlYQTltVkdTU0NOSlFxQWpLTmRsRkdacklsU2l6R0ZLTjBremI1WENiQStvc3BwUFBjeWNPVnRrWktSNUhVeFY2WjNLYkJkaGR5Qkl1akxnelYyUkh1WnZ1NUtVd2tESDB1SVpteFVWWVpzSWpEQllWbHFkNlBoQU5wZzJOQmtzMlUvZUlMR2F0U1lKbW1SSzNjTWs2VkZKcjR0TTNtR2FvWnVRRGE5dzJMTEJta0lLYkd1S0xERXJKRVZHbWpXYklJNis4TUc4QmFiYkZhMXZnQ3lNNWExTi85RU1BQT09KSBmb3JtYXQoIndvZmYyIik7Zm9udC1kaXNwbGF5OnN3YXB9Cjpyb290e2NvbG9yLXNjaGVtZTpsaWdodDstLXNreTojZmZjMDJlOy0tc2hpcnQ6IzJhMWU2ODstLXRleHQ6IzE3MGYzODstLWNyZWFtOiNmZmYxZDY7LS1nb2xkOiNmZmMwMmU7LS1jb3JhbDojZmY1YTNjOy0taW5rOiMxNzBmMzg7LS1zb2Z0OiNjNWJiZWE7LS1saW5lOiM1NTQ2YTh9Cip7Ym94LXNpemluZzpib3JkZXItYm94O21pbi13aWR0aDowOy13ZWJraXQtdGFwLWhpZ2hsaWdodC1jb2xvcjp0cmFuc3BhcmVudH0KaHRtbCxib2R5e2hlaWdodDoxMDAlfQpib2R5e21hcmdpbjowO2JhY2tncm91bmQ6dmFyKC0tc2t5KTtjb2xvcjp2YXIoLS1jcmVhbSk7Zm9udDoxN3B4LzEuNCBUZXh0LHN5c3RlbS11aSxzYW5zLXNlcmlmO292ZXJmbG93OmhpZGRlbn0KW2hpZGRlbl17ZGlzcGxheTpub25lIWltcG9ydGFudH0KI3Nwb2tlbntwb3NpdGlvbjpmaXhlZDt3aWR0aDoxcHg7aGVpZ2h0OjFweDttYXJnaW46MDtvdmVyZmxvdzpoaWRkZW47Y2xpcC1wYXRoOmluc2V0KDUwJSk7d2hpdGUtc3BhY2U6bm93cmFwfQpAbWVkaWEgKHByZWZlcnMtcmVkdWNlZC1tb3Rpb246cmVkdWNlKXsqe3RyYW5zaXRpb24tZHVyYXRpb246LjAxcyFpbXBvcnRhbnR9fQojYXBwe2hlaWdodDoxMDAlO2Rpc3BsYXk6Z3JpZDtncmlkLXRlbXBsYXRlLXJvd3M6YXV0byBtaW5tYXgoMCwxZnIpIGF1dG99CmhlYWRlcixmb290ZXJ7cG9zaXRpb246cmVsYXRpdmU7d2lkdGg6MTAwJTttYXgtd2lkdGg6NTYwcHg7bWFyZ2luOmF1dG99CmhlYWRlcntkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2dhcDoxMnB4O3BhZGRpbmc6Y2FsYygxOHB4ICsgZW52KHNhZmUtYXJlYS1pbnNldC10b3ApKSAyMnB4IDA7Y29sb3I6dmFyKC0tdGV4dCk7dHJhbnNpdGlvbjpjb2xvciAuM3N9Cmgxe2ZvbnQ6OTAwIDI2cHgvMSBEaXNwbGF5LHN5c3RlbS11aTttYXJnaW46MDtsZXR0ZXItc3BhY2luZzotLjAyZW07b3ZlcmZsb3ctd3JhcDphbnl3aGVyZX0KI2xhYmVse2JhY2tncm91bmQ6dmFyKC0taW5rKTtjb2xvcjp2YXIoLS1jcmVhbSk7Ym9yZGVyLXJhZGl1czo5OXB4O3BhZGRpbmc6N3B4IDE0cHg7Zm9udC1zaXplOjE1cHg7bGluZS1oZWlnaHQ6MS4yO3RleHQtYWxpZ246Y2VudGVyfQptYWlue3Bvc2l0aW9uOnJlbGF0aXZlfQpjYW52YXN7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6MDt3aWR0aDoxMDAlO2hlaWdodDoxMDAlO2Rpc3BsYXk6YmxvY2t9CiN3b3Jkc3twb3NpdGlvbjphYnNvbHV0ZTtpbnNldDphdXRvIDAgMDtwYWRkaW5nOjcwcHggMjJweCAxMnB4O3RleHQtYWxpZ246Y2VudGVyO29wYWNpdHk6MDt0cmFuc2l0aW9uOm9wYWNpdHkgLjM1cztwb2ludGVyLWV2ZW50czpub25lO2JhY2tncm91bmQ6bGluZWFyLWdyYWRpZW50KHRyYW5zcGFyZW50LHZhcigtLXNoaXJ0KSA1NSUpfQojd29yZHMub257b3BhY2l0eToxfQojd29yZHMgcHttYXgtd2lkdGg6MjJjaDttYXJnaW4taW5saW5lOmF1dG87dGV4dC13cmFwOmJhbGFuY2V9CiNiaWd7Zm9udDo5MDAgY2xhbXAoNDZweCwxN3Z3LDg0cHgpLy45MiBEaXNwbGF5LHN5c3RlbS11aTtsZXR0ZXItc3BhY2luZzotLjA0NWVtO21hcmdpbjowfQojb3ZlcnttYXJnaW46MCAwIDZweDtmb250LXNpemU6MTlweH0KI3NtYWxse21hcmdpbjoxMHB4IDAgMDtjb2xvcjp2YXIoLS1zb2Z0KTtmb250LXNpemU6MThweH0KI3dvcmRzLmxvdyAjc21hbGx7bWF4LXdpZHRoOjI3Y2g7Y29sb3I6dmFyKC0tY3JlYW0pfQojd29yZHMubG9zdCAjYmlne2ZvbnQtc2l6ZTpjbGFtcCgzOHB4LDEyLjUwMHZ3LDYycHgpO21heC13aWR0aDpub25lO2ZvbnQtdmFyaWFudC1udW1lcmljOnRhYnVsYXItbnVtc30KZm9vdGVye3Bvc2l0aW9uOnJlbGF0aXZlO3BhZGRpbmc6MThweCAyMnB4IGNhbGMoMjBweCArIGVudihzYWZlLWFyZWEtaW5zZXQtYm90dG9tKSk7ZGlzcGxheTpncmlkO2dhcDoxMHB4fQptYWluOjphZnRlcntjb250ZW50OiIiO3Bvc2l0aW9uOmFic29sdXRlO3RvcDpjYWxjKDEwMCUgLSAxcHgpO2xlZnQ6MDtyaWdodDowO2hlaWdodDoxMDB2aDtiYWNrZ3JvdW5kOnZhcigtLXNoaXJ0KX0uY292ZXJlZCBtYWluOjphZnRlcntkaXNwbGF5Om5vbmV9Ci5uZXR7bWFyZ2luLWJvdHRvbTo0cHg7ZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2FsaWduLWl0ZW1zOmJhc2VsaW5lO2dhcDoxMnB4O2ZvbnQtc2l6ZToxOHB4fQojc3BlZWR7Y29sb3I6dmFyKC0tc29mdCk7d2hpdGUtc3BhY2U6bm93cmFwO2ZvbnQtdmFyaWFudC1udW1lcmljOnRhYnVsYXItbnVtc30KaW5wdXRbdHlwZT1yYW5nZV17LXdlYmtpdC1hcHBlYXJhbmNlOm5vbmU7YXBwZWFyYW5jZTpub25lO3dpZHRoOjEwMCU7aGVpZ2h0OjQ0cHg7bWFyZ2luOi00cHggMCAtNnB4O2JhY2tncm91bmQ6bm9uZTtkaXNwbGF5OmJsb2NrO2N1cnNvcjpncmFiO3RvdWNoLWFjdGlvbjpub25lfQppbnB1dFt0eXBlPXJhbmdlXTo6LXdlYmtpdC1zbGlkZXItcnVubmFibGUtdHJhY2t7aGVpZ2h0OjEycHg7Ym9yZGVyLXJhZGl1czo5cHg7YmFja2dyb3VuZDpsaW5lYXItZ3JhZGllbnQoOTBkZWcsdmFyKC0tZ29sZCkgdmFyKC0tYXQsMTAwJSksdmFyKC0tbGluZSkgdmFyKC0tYXQsMTAwJSkpfQppbnB1dFt0eXBlPXJhbmdlXTo6LW1vei1yYW5nZS10cmFja3toZWlnaHQ6MTJweDtib3JkZXItcmFkaXVzOjlweDtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCg5MGRlZyx2YXIoLS1nb2xkKSB2YXIoLS1hdCwxMDAlKSx2YXIoLS1saW5lKSB2YXIoLS1hdCwxMDAlKSl9CmlucHV0W3R5cGU9cmFuZ2VdOjotd2Via2l0LXNsaWRlci10aHVtYnstd2Via2l0LWFwcGVhcmFuY2U6bm9uZTt3aWR0aDozNnB4O2hlaWdodDozNnB4O21hcmdpbi10b3A6LTEycHg7Ym9yZGVyLXJhZGl1czo1MCU7YmFja2dyb3VuZDp2YXIoLS1jcmVhbSk7Ym9yZGVyOjB9CmlucHV0W3R5cGU9cmFuZ2VdOjotbW96LXJhbmdlLXRodW1ie3dpZHRoOjM2cHg7aGVpZ2h0OjM2cHg7Ym9yZGVyLXJhZGl1czo1MCU7YmFja2dyb3VuZDp2YXIoLS1jcmVhbSk7Ym9yZGVyOjB9CiN6b25lc3tkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjExJSAyNSUgMzAlIDM0JTttYXJnaW46MDtwYWRkaW5nOjA7bGlzdC1zdHlsZTpub25lO2ZvbnQtc2l6ZToxNXB4O2NvbG9yOnZhcigtLXNvZnQpfQojem9uZXMgbGl7dHJhbnNpdGlvbjpjb2xvciAuM3N9I3pvbmVzIGxpOmxhc3QtY2hpbGR7dGV4dC1hbGlnbjpyaWdodH0KI3pvbmVzW2RhdGEtbm93PXB1bHNlXSAuejEsI3pvbmVzW2RhdGEtbm93PWJyZWF0aF0gLnoyLCN6b25lc1tkYXRhLW5vdz1mYWNlXSAuejN7Y29sb3I6dmFyKC0tZ29sZCl9Cjpmb2N1cy12aXNpYmxle291dGxpbmU6M3B4IHNvbGlkIHZhcigtLWNvcmFsKTtvdXRsaW5lLW9mZnNldDo0cHg7Ym9yZGVyLXJhZGl1czoxMnB4fQoucGxheXtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDoxNHB4fQojYmFye2ZsZXg6MTtoZWlnaHQ6NHB4O2JvcmRlci1yYWRpdXM6NHB4O2JhY2tncm91bmQ6dmFyKC0tbGluZSk7b3ZlcmZsb3c6aGlkZGVufQojYmFyIGl7ZGlzcGxheTpibG9jaztoZWlnaHQ6MTAwJTt3aWR0aDowO2JhY2tncm91bmQ6dmFyKC0tc29mdCl9CmJ1dHRvbntmb250OmluaGVyaXQ7Ym9yZGVyOjA7Y29sb3I6aW5oZXJpdDtiYWNrZ3JvdW5kOm5vbmU7Y3Vyc29yOnBvaW50ZXJ9CiN0b2dnbGV7d2lkdGg6NDRweDtoZWlnaHQ6NDRweDttYXJnaW46LTZweCAwIC02cHggLThweDtwYWRkaW5nOjEwcHg7Y29sb3I6dmFyKC0tY3JlYW0pfQojdG9nZ2xlIHN2Z3t3aWR0aDoyNHB4O2hlaWdodDoyNHB4O2ZpbGw6Y3VycmVudENvbG9yO2Rpc3BsYXk6YmxvY2t9CiNjbG9ja3tjb2xvcjp2YXIoLS1zb2Z0KTtmb250LXZhcmlhbnQtbnVtZXJpYzp0YWJ1bGFyLW51bXM7Zm9udC1zaXplOjE1cHh9Ci5waWxse2JhY2tncm91bmQ6dmFyKC0tZ29sZCk7Y29sb3I6dmFyKC0taW5rKTtib3JkZXItcmFkaXVzOjk5cHg7bWluLWhlaWdodDo2NHB4O3BhZGRpbmc6MCA0NnB4O2ZvbnQtc2l6ZToyMXB4fQovKiBiZWZvcmUgYSBjYWxsOiB0aGVpciBuYW1lIG9uIHRoZSBza3ksIHRoZWlyIHNoYXBlIGJlbG93LCB0aGUgYW5zd2VyIGJ1dHRvbiBvbiB0aGVpciBzaGlydCAqLwouY292ZXJlZCBoZWFkZXIsLmNvdmVyZWQgZm9vdGVye3Zpc2liaWxpdHk6aGlkZGVufS5jb3ZlcmVkIG1haW57Z3JpZC1yb3c6MS80O2dyaWQtY29sdW1uOjF9LmNvdmVyZWQgaGVhZGVye2dyaWQtcm93OjE7Z3JpZC1jb2x1bW46MX0uY292ZXJlZCBmb290ZXJ7Z3JpZC1yb3c6MztncmlkLWNvbHVtbjoxfQojcmluZ3twb3NpdGlvbjpmaXhlZDtpbnNldDowO21heC13aWR0aDo1NjBweDttYXJnaW46YXV0bztkaXNwbGF5OmZsZXg7ZmxleC1kaXJlY3Rpb246Y29sdW1uO2FsaWduLWl0ZW1zOmNlbnRlcjt0ZXh0LWFsaWduOmNlbnRlcjtwYWRkaW5nOmNhbGMoNDZweCArIGVudihzYWZlLWFyZWEtaW5zZXQtdG9wKSkgMjRweCBjYWxjKDMwcHggKyBlbnYoc2FmZS1hcmVhLWluc2V0LWJvdHRvbSkpfQojcmluZyBoMntmb250OjkwMCBjbGFtcCg1NHB4LDE5dncsOTJweCkvLjkgRGlzcGxheSxzeXN0ZW0tdWk7bGV0dGVyLXNwYWNpbmc6LS4wNWVtO21hcmdpbjowO2NvbG9yOnZhcigtLXRleHQpO292ZXJmbG93LXdyYXA6YW55d2hlcmU7dGV4dC13cmFwOmJhbGFuY2V9CiNyaW5nc21hbGx7bWFyZ2luOjEwcHggMCBhdXRvO2NvbG9yOnZhcigtLXRleHQpO2ZvbnQtc2l6ZToyMXB4fQojcmluZ2xhYmVse21hcmdpbjoxNnB4IDAgMDttYXgtd2lkdGg6MzNjaDtjb2xvcjp2YXIoLS1jcmVhbSk7Zm9udC1zaXplOjE2cHg7dGV4dC13cmFwOmJhbGFuY2V9CiNlbmR7cG9zaXRpb246Zml4ZWQ7aW5zZXQ6MDtiYWNrZ3JvdW5kOiMxYjE0NDBlZTtkaXNwbGF5OmdyaWQ7cGxhY2UtY29udGVudDpjZW50ZXI7anVzdGlmeS1pdGVtczpjZW50ZXI7dGV4dC1hbGlnbjpjZW50ZXI7Z2FwOjE2cHg7cGFkZGluZzoyOHB4fQojZW5kIGgye2ZvbnQ6OTAwIGNsYW1wKDQ4cHgsMTZ2dyw4MHB4KS8uOTIgRGlzcGxheSxzeXN0ZW0tdWk7bGV0dGVyLXNwYWNpbmc6LS4wNDVlbTttYXJnaW46MDt0ZXh0LXdyYXA6YmFsYW5jZX0KI2VuZCBwe21hcmdpbjowIDAgMTBweDtjb2xvcjp2YXIoLS1zb2Z0KTttYXgtd2lkdGg6MjhjaDtmb250LXNpemU6MThweDt0ZXh0LXdyYXA6YmFsYW5jZX0KLyogcmVhbCB2aWRlbyBsaWVzIG92ZXIgdGhlIGRyYXdpbmcsIGxpbmVkIHVwIHdpdGggaXQsIGFuZCBmYWRlcyBhd2F5IHRvIHNob3cgaXQgKi8KI3JlYWx7cG9zaXRpb246Zml4ZWQ7aW5zZXQ6MDtvdmVyZmxvdzpoaWRkZW47b3BhY2l0eTowO3RyYW5zaXRpb246b3BhY2l0eSAuOHM7cG9pbnRlci1ldmVudHM6bm9uZTt6LWluZGV4OjF9CiNyZWFsIHZpZGVve3Bvc2l0aW9uOmFic29sdXRlO2xlZnQ6MDt0b3A6MDttYXgtd2lkdGg6bm9uZTtvYmplY3QtZml0OmZpbGw7dHJhbnNmb3JtLW9yaWdpbjowIDB9CiNyZWFsOjphZnRlcntjb250ZW50OiIiO3Bvc2l0aW9uOmFic29sdXRlO2luc2V0OjA7YmFja2dyb3VuZDpsaW5lYXItZ3JhZGllbnQoIzE3MGYzODk5LHRyYW5zcGFyZW50IDIyJSx0cmFuc3BhcmVudCA3MCUsIzE3MGYzOGNjKX0KLnZpZGVvICNyZWFse29wYWNpdHk6MX0jYXBwIGhlYWRlciwjYXBwIGZvb3Rlcnt6LWluZGV4OjJ9LnZpZGVvIGhlYWRlcntjb2xvcjp2YXIoLS1jcmVhbSl9CiNyaW5nLCNlbmR7ei1pbmRleDozfQpib2R5LmNhbGwgI3JlcGxheXtkaXNwbGF5Om5vbmV9CiNsaXZle2Rpc3BsYXk6bm9uZTtnYXA6MTJweH0KYm9keS5jYWxsICNsaXZle2Rpc3BsYXk6ZmxleH0KI2xpdmUgYnV0dG9ue2ZsZXg6MTtib3JkZXItcmFkaXVzOjI2cHg7bWluLWhlaWdodDo3MnB4O2ZvbnQtc2l6ZToxNHB4O2xpbmUtaGVpZ2h0OjEuMTU7YmFja2dyb3VuZDp2YXIoLS1saW5lKTtjb2xvcjp2YXIoLS1jcmVhbSk7ZGlzcGxheTpmbGV4O2ZsZXgtZGlyZWN0aW9uOmNvbHVtbjthbGlnbi1pdGVtczpjZW50ZXI7anVzdGlmeS1jb250ZW50OmNlbnRlcjtnYXA6NXB4O3BhZGRpbmc6NnB4IDJweH0KI2xpdmUgc3Zne3dpZHRoOjI2cHg7aGVpZ2h0OjI2cHg7ZmlsbDpub25lO3N0cm9rZTpjdXJyZW50Q29sb3I7c3Ryb2tlLXdpZHRoOjI7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kfQojbGl2ZSBidXR0b25bYXJpYS1wcmVzc2VkPXRydWVde2JhY2tncm91bmQ6dmFyKC0tY3JlYW0pO2NvbG9yOnZhcigtLWluayl9LnNsYXNoe29wYWNpdHk6MH1bYXJpYS1wcmVzc2VkPXRydWVdIC5zbGFzaHtvcGFjaXR5OjF9CiNsaXZlICNoYW5ne2JhY2tncm91bmQ6dmFyKC0tY29yYWwpO2NvbG9yOnZhcigtLWluayl9Ci8qIHlvdSwgaW4gdGhlIGNvcm5lcjogZXhhY3RseSB3aGF0IGlzIHJlYWNoaW5nIHRoZW0gKi8KYm9keS5pbmNhbGwgaGVhZGVye2p1c3RpZnktY29udGVudDpmbGV4LXN0YXJ0fQojbWluZXtwb3NpdGlvbjpmaXhlZDt6LWluZGV4OjM7dG9wOmNhbGMoMTRweCArIGVudihzYWZlLWFyZWEtaW5zZXQtdG9wKSk7cmlnaHQ6MTRweDt3aWR0aDpjbGFtcCg5MnB4LDI3dncsMTUwcHgpO2FzcGVjdC1yYXRpbzozLzQ7Ym9yZGVyLXJhZGl1czoyMnB4O292ZXJmbG93OmhpZGRlbjtiYWNrZ3JvdW5kOnZhcigtLXNreSk7Ym94LXNoYWRvdzowIDAgMCAzcHggIzE3MGYzODMzLDAgMTBweCAyOHB4ICMxNzBmMzg1NX0KI21pbmUgY2FudmFzLCNtaW5lIC5yZWFse3Bvc2l0aW9uOmFic29sdXRlO2luc2V0OjA7d2lkdGg6MTAwJTtoZWlnaHQ6MTAwJTt0cmFuc2Zvcm06c2NhbGVYKC0xKX0KI21pbmUgLnJlYWx7b3ZlcmZsb3c6aGlkZGVuO29wYWNpdHk6MDt0cmFuc2l0aW9uOm9wYWNpdHkgLjZzfSNtaW5lLnZpZGVvIC5yZWFse29wYWNpdHk6MX0jbWluZSAucmVhbCB2aWRlb3twb3NpdGlvbjphYnNvbHV0ZTtsZWZ0OjA7dG9wOjA7bWF4LXdpZHRoOm5vbmU7b2JqZWN0LWZpdDpmaWxsO3RyYW5zZm9ybS1vcmlnaW46MCAwfQojbWluZS5mYWludCBjYW52YXMsI21pbmUuZmFpbnQgLnJlYWx7ZmlsdGVyOnNhdHVyYXRlKC4yNSkgYnJpZ2h0bmVzcyguNil9CiNtaW5ld29yZHtwb3NpdGlvbjphYnNvbHV0ZTtpbnNldDphdXRvIDAgMDttYXJnaW46MDtwYWRkaW5nOjE4cHggOHB4IDlweDtmb250LXNpemU6MTNweDtsaW5lLWhlaWdodDoxLjE1O3RleHQtYWxpZ246Y2VudGVyO2NvbG9yOnZhcigtLWNyZWFtKTtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCh0cmFuc3BhcmVudCwjMTcwZjM4ZGQgNDUlKX0jbWluZXdvcmQ6ZW1wdHl7ZGlzcGxheTpub25lfQpib2R5Om5vdCguaW5jYWxsKSAjbWluZXtkaXNwbGF5Om5vbmV9CiNsb29rc3twb3NpdGlvbjpmaXhlZDtpbnNldDphdXRvIDAgMDt6LWluZGV4OjQ7bWF4LXdpZHRoOjU2MHB4O21hcmdpbjphdXRvO2JhY2tncm91bmQ6dmFyKC0taW5rKTtib3JkZXItcmFkaXVzOjMwcHggMzBweCAwIDA7cGFkZGluZzoyNHB4IDIwcHggY2FsYygyMnB4ICsgZW52KHNhZmUtYXJlYS1pbnNldC1ib3R0b20pKTtkaXNwbGF5OmdyaWQ7Z2FwOjE2cHh9CiNsb29rcyBoMntmb250OjkwMCAzMHB4LzEgRGlzcGxheSxzeXN0ZW0tdWk7bGV0dGVyLXNwYWNpbmc6LS4wM2VtO21hcmdpbjowfSNsb29rcyBwe21hcmdpbjowO2NvbG9yOnZhcigtLXNvZnQpO2ZvbnQtc2l6ZToxNnB4fQojaGFpcntkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOnJlcGVhdChhdXRvLWZpdCxtaW5tYXgoNjhweCwxZnIpKTtnYXA6OHB4fQouaGVhZHtwYWRkaW5nOjA7YXNwZWN0LXJhdGlvOjE7Ym9yZGVyLXJhZGl1czoxOHB4O2JhY2tncm91bmQ6dmFyKC0tZ29sZCk7b3ZlcmZsb3c6aGlkZGVuO29wYWNpdHk6LjZ9LmhlYWQgY2FudmFze3Bvc2l0aW9uOnN0YXRpYztkaXNwbGF5OmJsb2NrO3dpZHRoOjEwMCU7aGVpZ2h0OjEwMCV9LmhlYWRbYXJpYS1wcmVzc2VkPXRydWVde29wYWNpdHk6MTtvdXRsaW5lOjRweCBzb2xpZCB2YXIoLS1jcmVhbSl9CiN5b3V7ZGlzcGxheTpmbGV4O2ZsZXgtd3JhcDp3cmFwO2dhcDoxMHB4O2FsaWduLWl0ZW1zOmNlbnRlcn0udG9uZXt3aWR0aDo0NHB4O2hlaWdodDo0NHB4O2JvcmRlci1yYWRpdXM6NTAlO3BhZGRpbmc6MH0udG9uZVthcmlhLXByZXNzZWQ9dHJ1ZV17b3V0bGluZTo0cHggc29saWQgdmFyKC0tY3JlYW0pO291dGxpbmUtb2Zmc2V0OjJweH0KLmNoaXB7Ym9yZGVyLXJhZGl1czo5OXB4O21pbi1oZWlnaHQ6NDRweDtwYWRkaW5nOjAgMThweDtib3gtc2hhZG93Omluc2V0IDAgMCAwIDJweCB2YXIoLS1saW5lKX0uY2hpcFthcmlhLXByZXNzZWQ9dHJ1ZV17YmFja2dyb3VuZDp2YXIoLS1jcmVhbSk7Y29sb3I6dmFyKC0taW5rKX0KI2RvbmV7anVzdGlmeS1zZWxmOnN0cmV0Y2g7bWluLWhlaWdodDo1NnB4fQovKiB0aGUgZnJvbnQgcGFnZSBvbiBhIHdpZGUgc2NyZWVuOiB3aGF0IHRoaXMgaXMgb24gdGhlIGxlZnQsIHRoZSBwaG9uZSBvbiB0aGUgcmlnaHQgKi8KI2Fib3V0e2Rpc3BsYXk6bm9uZX0uZnJvbnQgI3JpbmdzbWFsbHttYXJnaW46YXV0byAwIDE4cHg7bWF4LXdpZHRoOjIxY2g7dGV4dC13cmFwOmJhbGFuY2U7Y29sb3I6dmFyKC0tY3JlYW0pO2ZvbnQtc2l6ZToyM3B4O2xpbmUtaGVpZ2h0OjEuMjV9LmZyb250ICNyaW5nbGFiZWx7Y29sb3I6dmFyKC0tc29mdCl9CkBtZWRpYSAobWluLXdpZHRoOjkwMHB4KXsKLmZyb250e2JhY2tncm91bmQ6IzFiMTQ0MH0uZnJvbnQgI2Fib3V0e2Rpc3BsYXk6ZmxleDtmbGV4LWRpcmVjdGlvbjpjb2x1bW47anVzdGlmeS1jb250ZW50OmNlbnRlcjtnYXA6MjJweDtwb3NpdGlvbjpmaXhlZDtpbnNldDowIGNhbGMobWluKDQ4MHB4LDQydncpICsgOXZ3KSAwIDd2dzttYXgtd2lkdGg6NjgwcHh9CiNhYm91dCBoMntmb250OjkwMCBjbGFtcCg3MnB4LDguNTAwdncsMTM4cHgpLy44NiBEaXNwbGF5LHN5c3RlbS11aTtsZXR0ZXItc3BhY2luZzotLjA1ZW07bWFyZ2luOjAgMCA2cHg7Y29sb3I6dmFyKC0tZ29sZCl9CiNhYm91dCBwe21hcmdpbjowO2ZvbnQtc2l6ZToxOXB4O2NvbG9yOnZhcigtLXNvZnQpO21heC13aWR0aDo0NmNofSNhYm91dCAubGVhZHtmb250LXNpemU6MjhweDtsaW5lLWhlaWdodDoxLjI1O2NvbG9yOnZhcigtLWNyZWFtKTttYXgtd2lkdGg6MjVjaDt0ZXh0LXdyYXA6YmFsYW5jZX0KLmZyb250ICNhcHAsLmZyb250ICNyaW5nLC5mcm9udCAjZW5ke3Bvc2l0aW9uOmZpeGVkO2luc2V0Om1heCgyMHB4LGNhbGMoNTB2aCAtIDQ0MHB4KSkgNnZ3IG1heCgyMHB4LGNhbGMoNTB2aCAtIDQ0MHB4KSkgYXV0bzt3aWR0aDptaW4oNDgwcHgsNDJ2dyk7aGVpZ2h0OmF1dG87Ym9yZGVyLXJhZGl1czo0NnB4O292ZXJmbG93OmhpZGRlbn0KLmZyb250ICNhcHB7YmFja2dyb3VuZDp2YXIoLS1za3kpfS5mcm9udCAjYmlne2ZvbnQtc2l6ZTo3NnB4fS5mcm9udCAjd29yZHMubG9zdCAjYmlne2ZvbnQtc2l6ZTpjbGFtcCgzOHB4LDQuMTAwdncsNTZweCl9LmZyb250ICNyaW5nIGgye2ZvbnQtc2l6ZTo3NnB4fS5mcm9udCAjZW5kIGgye2ZvbnQtc2l6ZTo2NHB4fX0KQG1lZGlhIChtYXgtaGVpZ2h0OjYyMHB4KXsjYWJvdXR7Z2FwOjEycHghaW1wb3J0YW50fWZvb3RlcntnYXA6NnB4O3BhZGRpbmctYmxvY2s6OHB4IDEycHh9I2JpZ3tmb250LXNpemU6NDZweH0jcmluZ3twYWRkaW5nLWJsb2NrOjI2cHggMThweH0jcmluZyBoMntmb250LXNpemU6NTJweH0ucGlsbHttaW4taGVpZ2h0OjU0cHh9fQo8L3N0eWxlPgo8L2hlYWQ+Cjxib2R5Pgo8ZGl2IGlkPSJyZWFsIj48dmlkZW8gaWQ9InZpZGVvIiBhdXRvcGxheSBwbGF5c2lubGluZSBtdXRlZD48L3ZpZGVvPjwvZGl2Pgo8c2VjdGlvbiBpZD0iYWJvdXQiPgogIDxoMj5TdGlsbDxicj5IZXJlPC9oMj4KICA8cCBjbGFzcz0ibGVhZCI+QSBjYWxsIHRoYXQgc2hvd3MgeW91J3JlIHRoZXJlIHdoZW4gdGhlIG5ldHdvcmsgY2FuJ3QgY2FycnkgdmlkZW8uPC9wPgogIDxwPk9uIGEgZ29vZCBuZXR3b3JrLCB5b3Ugc2VlIGVhY2ggb3RoZXIgb24gdmlkZW8uIFdoZW4gaXQgZ2V0cyB3ZWFrLCB0aGUgcGVyc29uIGJlY29tZXMgYSBkcmF3aW5nIHRoYXQgbW92ZXMgYXMgdGhleSBkby4gVGhlbiB5b3UgZ2V0IG9ubHkgdGhlaXIgYnJlYXRoaW5nLiBUaGVuIG9ubHkgdGhlaXIgaGVhcnRiZWF0LjwvcD4KICA8cD5UaGlzIGlzIHRoZSBkcmF3aW5nLiBEcmFnIHRoZSBzbGlkZXIgdG8gd2Vha2VuIHRoZSBuZXR3b3JrLiBXaGVuIG5vdGhpbmcgZ2V0cyB0aHJvdWdoLCB0aGUgZHJhd2luZyBzdG9wcywgYW5kIHlvdSdyZSB0b2xkIGhvdyBsb25nIGl0IGhhcyBiZWVuLjwvcD4KPC9zZWN0aW9uPgo8cCBpZD0ic3Bva2VuIiByb2xlPSJzdGF0dXMiPjwvcD4KPGRpdiBpZD0iYXBwIj4KICA8aGVhZGVyPjxoMSBpZD0ibmFtZSI+U3RpbGwgSGVyZTwvaDE+PHNwYW4gaWQ9ImxhYmVsIj5sb2FkaW5nPC9zcGFuPjwvaGVhZGVyPgogIDxtYWluPgogICAgPGNhbnZhcyBpZD0icGljdHVyZSIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJBIGRyYXdpbmciPjwvY2FudmFzPgogICAgPGRpdiBpZD0id29yZHMiPjxwIGlkPSJvdmVyIj48L3A+PHAgaWQ9ImJpZyI+PC9wPjxwIGlkPSJzbWFsbCI+PC9wPjwvZGl2PgogIDwvbWFpbj4KICA8Zm9vdGVyPgogICAgPGRpdiBpZD0icmVwbGF5Ij4KICAgICAgPGRpdiBjbGFzcz0ibmV0Ij48bGFiZWwgZm9yPSJuZXR3b3JrIj5EcmFnIHRvIHdlYWtlbiB0aGUgbmV0d29yazwvbGFiZWw+PHNwYW4gaWQ9InNwZWVkIj48L3NwYW4+PC9kaXY+CiAgICAgIDxpbnB1dCBpZD0ibmV0d29yayIgdHlwZT0icmFuZ2UiIG1pbj0iMCIgbWF4PSIxMDAwIiB2YWx1ZT0iMTAwMCI+CiAgICAgIDx1bCBpZD0iem9uZXMiIGFyaWEtaGlkZGVuPSJ0cnVlIj48bGk+PC9saT48bGkgY2xhc3M9InoxIj5oZWFydGJlYXQ8L2xpPjxsaSBjbGFzcz0iejIiPmJyZWF0aGluZzwvbGk+PGxpIGNsYXNzPSJ6MyI+ZmFjZTwvbGk+PC91bD4KICAgICAgPGRpdiBjbGFzcz0icGxheSI+CiAgICAgICAgPGJ1dHRvbiBpZD0idG9nZ2xlIiBhcmlhLWxhYmVsPSJQYXVzZSI+PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiPjxwYXRoIGlkPSJpY29uIiBkPSJNNiA0aDR2MTZINnpNMTQgNGg0djE2aC00eiIvPjwvc3ZnPjwvYnV0dG9uPgogICAgICAgIDxkaXYgaWQ9ImJhciI+PGk+PC9pPjwvZGl2PjxzcGFuIGlkPSJjbG9jayI+MDowMDwvc3Bhbj4KICAgICAgPC9kaXY+CiAgICA8L2Rpdj4KICAgIDxkaXYgaWQ9ImxpdmUiPgogICAgICA8YnV0dG9uIGlkPSJ0YWxrIiBhcmlhLXByZXNzZWQ9ImZhbHNlIiBoaWRkZW4+PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIGFyaWEtaGlkZGVuPSJ0cnVlIj48cmVjdCB4PSI5IiB5PSIzIiB3aWR0aD0iNiIgaGVpZ2h0PSIxMSIgcng9IjMiLz48cGF0aCBkPSJNNSAxMWE3IDcgMCAwIDAgMTQgME0xMiAxOHYzIi8+PHBhdGggY2xhc3M9InNsYXNoIiBkPSJNNCA0bDE2IDE2Ii8+PC9zdmc+PHNwYW4gaWQ9InRhbGt0ZXh0Ij5NdXRlPC9zcGFuPjwvYnV0dG9uPgogICAgICA8YnV0dG9uIGlkPSJjYW1lcmEiIGFyaWEtcHJlc3NlZD0iZmFsc2UiIGhpZGRlbj48c3ZnIHZpZXdCb3g9IjAgMCAyNCAyNCIgYXJpYS1oaWRkZW49InRydWUiPjxyZWN0IHg9IjMiIHk9IjYiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMiIgcng9IjMiLz48cGF0aCBkPSJNMTUgMTFsNi0zLjUwMHY5TDE1IDEzeiIvPjxwYXRoIGNsYXNzPSJzbGFzaCIgZD0iTTQgNGwxNiAxNiIvPjwvc3ZnPjxzcGFuIGlkPSJjYW1lcmF0ZXh0Ij5DYW1lcmEgb2ZmPC9zcGFuPjwvYnV0dG9uPgogICAgICA8YnV0dG9uIGlkPSJsb29rIiBoaWRkZW4+PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIGFyaWEtaGlkZGVuPSJ0cnVlIj48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSI5Ii8+PHBhdGggZD0iTTkgMTB2LjFNMTUgMTB2LjFNOC41MDAgMTQuNTAwYzIgMi4zMDAgNSAyLjMwMCA3IDAiLz48L3N2Zz48c3Bhbj5NeSBkcmF3aW5nPC9zcGFuPjwvYnV0dG9uPgogICAgICA8YnV0dG9uIGlkPSJoYW5nIj48c3ZnIHZpZXdCb3g9IjAgMCAyNCAyNCIgYXJpYS1oaWRkZW49InRydWUiPjxwYXRoIGQ9Ik0zIDE0YzUtNSAxMy01IDE4IDBsLTIgMy00LTEuNTAwdi0yLjUwMGExMSAxMSAwIDAgMC02IDB2Mi41MDBMNSAxN3oiLz48L3N2Zz48c3Bhbj5FbmQgY2FsbDwvc3Bhbj48L2J1dHRvbj4KICAgIDwvZGl2PgogIDwvZm9vdGVyPgo8L2Rpdj4KPGRpdiBpZD0ibWluZSIgcm9sZT0iZ3JvdXAiIGFyaWEtbGFiZWw9IllvdSIgaGlkZGVuPjxjYW52YXMgYXJpYS1oaWRkZW49InRydWUiPjwvY2FudmFzPjxkaXYgY2xhc3M9InJlYWwiPjx2aWRlbyBpZD0icHJldmlldyIgYXV0b3BsYXkgcGxheXNpbmxpbmUgbXV0ZWQ+PC92aWRlbz48L2Rpdj48cCBpZD0ibWluZXdvcmQiPjwvcD48L2Rpdj4KPHNlY3Rpb24gaWQ9Imxvb2tzIiByb2xlPSJkaWFsb2ciIGFyaWEtbGFiZWw9IllvdXIgZHJhd2luZyIgaGlkZGVuPgogIDxoMj55b3VyIGRyYXdpbmc8L2gyPjxwPlRoZXkgc2VlIHRoaXMgd2hlbiB5b3VyIG5ldHdvcmsgY2FuJ3QgY2FycnkgdmlkZW8uIEl0IG1vdmVzIGFzIHlvdSBkby48L3A+CiAgPGRpdiBpZD0iaGFpciIgcm9sZT0iZ3JvdXAiIGFyaWEtbGFiZWw9IkhhaXIiPjwvZGl2PjxkaXYgaWQ9InlvdSI+PC9kaXY+PGJ1dHRvbiBjbGFzcz0icGlsbCIgaWQ9ImRvbmUiPkRvbmU8L2J1dHRvbj4KPC9zZWN0aW9uPgo8c2VjdGlvbiBpZD0icmluZyIgaGlkZGVuPgogIDxoMiBpZD0iY2FsbGVyIj48L2gyPjxwIGlkPSJyaW5nc21hbGwiPjwvcD4KICA8YnV0dG9uIGNsYXNzPSJwaWxsIiBpZD0iYW5zd2VyIj48L2J1dHRvbj48cCBpZD0icmluZ2xhYmVsIj48L3A+Cjwvc2VjdGlvbj4KPHNlY3Rpb24gaWQ9ImVuZCIgaGlkZGVuPgogIDxoMiBpZD0iZW5kYmlnIj48L2gyPjxwIGlkPSJlbmRzbWFsbCI+PC9wPjxidXR0b24gY2xhc3M9InBpbGwiIGlkPSJhZ2FpbiI+PC9idXR0b24+Cjwvc2VjdGlvbj4KPHNjcmlwdCB0eXBlPSJtb2R1bGUiPnZhciBtcz17b3V0bGluZTpbMTAsMjk3LDI4NCwzODksNDU0LDM2MSwzOTcsMzc5LDQwMCwxNTIsMTc2LDE1MCwxNzIsMTMyLDIzNCwxNjIsNTQsNjddLGxpcHNPdXQ6WzYxLDQwLDM3LDAsMjY3LDI3MCwyOTEsMzIxLDMxNCwxNyw4NCw5MV0sbGlwc0luOls3OCw4MCw4MiwxMywzMTIsMzEwLDMwOCwzMTgsMzE3LDE0LDg3LDg4XSxleWVBOlszMywxNjEsMTU5LDE1NywxMzMsMTU0LDE0NSwxNjNdLGV5ZUI6WzI2MywzODgsMzg2LDM4NCwzNjIsMzgxLDM3NCwzOTBdLGJyb3dBOls3MCw2MywxMDUsNjYsMTA3XSxicm93QjpbMzAwLDI5MywzMzQsMjk2LDMzNl0sbm9zZTpbNiwxOTUsNCwyLDEyOSwzNThdLGlyaXM6WzQ2OCw0NzNdfSxGPXt9LFR0PVtdO2ZvcihsZXRbbyx0XW9mIE9iamVjdC5lbnRyaWVzKG1zKSlGW29dPVtUdC5sZW5ndGgsVHQubGVuZ3RoK3QubGVuZ3RoXSxUdC5wdXNoKC4uLnQpO3ZhciB6PVR0Lmxlbmd0aDt2YXIgTD17ZGF5OiIjZmZjMDJlIixkdXNrOiIjZjQ2MDNjIixuaWdodDoiIzFiMTQ0MCIsZ29uZToiIzQwMzQ3ZiIsc2hpcnQ6IiMyYTFlNjgiLHNlYW06IiM1NTQ2YTgiLGluazoiIzE3MGYzOCIsY3JlYW06IiNmZmYxZDYiLGdvbGQ6IiNmZmMwMmUiLGNvcmFsOiIjZmY1YTNjIn0sd3Q9WyIjNmYzZjJhIiwiIzk0NTUyZiIsIiNiOTc0NDMiLCIjZGJhMDZiIiwiI2YzYzlhMCJdLERlPVsic2hvcnQiLCJjdXJscyIsImxvY3MiLCJidW4iLCJsb25nIiwid3JhcCIsIm5vbmUiXSxaPU1hdGguUEkqMix4PShvLHQsZSk9Pm8rKHQtbykqZSxlZT1vPT5vWzBdPT09IiMiP1sxLDMsNV0ubWFwKHQ9PnBhcnNlSW50KG8uc2xpY2UodCx0KzIpLDE2KSk6by5tYXRjaCgvXGQrL2cpLm1hcChOdW1iZXIpLEo9KG8sdCxlKT0+e2xldCBzPWVlKG8pLGk9ZWUodCk7cmV0dXJuYHJnYigke3MubWFwKChuLHIpPT5NYXRoLnJvdW5kKHgobixpW3JdLGUpKSkuam9pbigpfSlgfTtmdW5jdGlvbiBOKG8sdCxlPSExLHM9ITApe2xldCBpPXQubGVuZ3RoLG49cj0+ZT90WyhyK2kpJWldOnRbTWF0aC5tYXgoMCxNYXRoLm1pbihpLTEscikpXTtzJiZvLm1vdmVUbyh0WzBdWzBdLHRbMF1bMV0pO2ZvcihsZXQgcj0wO3I8KGU/aTppLTEpO3IrKyl7bGV0IGE9bihyLTEpLGw9bihyKSxoPW4ocisxKSxjPW4ocisyKTtvLmJlemllckN1cnZlVG8obFswXSsoaFswXS1hWzBdKS82LGxbMV0rKGhbMV0tYVsxXSkvNixoWzBdLShjWzBdLWxbMF0pLzYsaFsxXS0oY1sxXS1sWzFdKS82LGhbMF0saFsxXSl9ZSYmby5jbG9zZVBhdGgoKX12YXIgVj1jbGFzc3twb2ludHM9bnVsbDtob21lPW51bGw7Z2xpZGU9MDtvbkZhY2U9bnVsbDt2aWRlbz0hMTtjaGVzdD0wO2ZhZGU9e2ZlYXR1cmVzOjAsYm9keTowLGhlYXJ0OjAsYmlnOjAsZGltOjB9O2NvbnN0cnVjdG9yKHQ9e30pe3RoaXMubG9vaz17aGFpcjoic2hvcnQiLHNraW46MSxnbGFzc2VzOiExLGJlYXJkOiExLC4uLnR9fXVwZGF0ZSh0LGUpe2lmKHRoaXMucG9zdGVyPSExLHQuZmFjZSl7dGhpcy5wb2ludHM9dC5mYWNlO2xldCByPXRlKHQuZmFjZSksYT10aGlzLmhvbWU/MS1NYXRoLmV4cCgtZS80ZTMpOjE7dGhpcy5ob21lPz89e3g6ci54LHk6ci55LGg6ci5oLGJyb3c6ci5icm93fSx0aGlzLmhvbWUueD14KHRoaXMuaG9tZS54LHIueCxhKSx0aGlzLmhvbWUueT14KHRoaXMuaG9tZS55LHIueSxhKSx0aGlzLmhvbWUuaD14KHRoaXMuaG9tZS5oLHIuaCxhKSx0aGlzLmhvbWUuYnJvdz14KHRoaXMuaG9tZS5icm93LHIuYnJvdyxhKX10LmJyZWF0aCE9PW51bGwmJih0aGlzLmNoZXN0Kz0odC5icmVhdGgtdGhpcy5jaGVzdCkqKDEtTWF0aC5leHAoLWUvMTQwKSkpO2xldCBzPXQubGV2ZWw9PT0iYXdheSJ8fHQubGV2ZWw9PT0ic2lsZW50Inx8dC5sZXZlbD09PSJ3YWl0aW5nIjtzfHwodGhpcy5rZXB0PXQubGV2ZWwpO2xldCBpPXM/dGhpcy5rZXB0OnQubGV2ZWwsbj17ZmVhdHVyZXM6aT09PSJmYWNlIj8xOjAsYm9keTppPT09ImZhY2UifHxpPT09ImJyZWF0aCI/MTowLGhlYXJ0OnQuaGVhcnRLbm93bnx8cyYmaT09PSJwdWxzZSImJnRoaXMuZmFkZS5oZWFydD4uNT8xOjAsYmlnOmk9PT0icHVsc2UiPzE6MCxkaW06cz8xOnQuaGVsZD8uNTowfTtmb3IobGV0IHIgaW4gbil7bGV0IGE9bltyXS10aGlzLmZhZGVbcl0sbD1lLzU1MDt0aGlzLmZhZGVbcl09TWF0aC5hYnMoYSk8PWw/bltyXTp0aGlzLmZhZGVbcl0rTWF0aC5zaWduKGEpKmx9dGhpcy5iZWF0PXQuYmVhdCx0aGlzLmdsaWRlPU1hdGgubWF4KDAsTWF0aC5taW4oMSx0aGlzLmdsaWRlKyh0aGlzLnZpZGVvP2U6LWUpLzkwMCkpfW1pZGRsZSh0KXtyZXR1cm4gdGUodCkueH1zZXR0bGVkKHQsZSl7cmV0dXJue1M6TWF0aC5taW4oZSouNCx0Ki41Niksb3g6dCouNSxveTplKngoLjQ1LC40LF8oMS10aGlzLmZhZGUuZmVhdHVyZXMpKX19YW5jaG9yKHQsZSl7bGV0IHM9dGhpcy5zZXR0bGVkKHQsZSksaT10aGlzLm9uRmFjZSxuPV8odGhpcy5nbGlkZSk7cmV0dXJuIWl8fCFuP3M6e1M6eChzLlMsaS5TLG4pLG94Ongocy5veCxpLm94LG4pLG95Ongocy5veSxpLm95LG4pfX1wb3NlKHQ9ITApe3RoaXMucG9zdGVyPSEwLHRoaXMucG9pbnRzPVNlKCksdGhpcy5ob21lPW51bGwsdGhpcy5jaGVzdD0uMyx0aGlzLmZhZGU9e2ZlYXR1cmVzOjAsYm9keToxLGhlYXJ0OjAsYmlnOjAsZGltOnQ/MDoxfX1zY2VuZSgpe2xldHtmZWF0dXJlczp0LGJpZzplLGRpbTpzfT10aGlzLmZhZGUsaT1fKHQpLG49XyhlKSxyPV8ocykqLjc0LGE9cD0+SihwLEwubmlnaHQsciksbD1NYXRoLm1heChpLHRoaXMucG9zdGVyPzE6MCksaD1KKEooSihMLmR1c2ssTC5kYXksbCksTC5uaWdodCxuKSxMLmdvbmUsXyhzKSooMS1uKSouOTQpLGM9YShKKEwuc2hpcnQsTC5uaWdodCxuKSksW2QsZix1XT1lZShoKTtyZXR1cm57c2t5Omgsc2hpcnQ6Yyx0ZXh0OmQqLjMrZiouNTkrdSouMTE+MTA1P0wuaW5rOkwuY3JlYW0sb3V0OmF9fWRyYXcodCxlLHMpe3QuY2xlYXJSZWN0KDAsMCxlLHMpO2xldHtmZWF0dXJlczppLGJvZHk6bn09dGhpcy5mYWRlLHI9XyhpKSx7c2hpcnQ6YSxvdXQ6bH09dGhpcy5zY2VuZSgpLHtTOmh9PXRoaXMuYW5jaG9yKGUscyk7dGhpcy50b25lPWQ9PkooYSxsKGQpLHIpLHRoaXMuc2tpbj13dFt0aGlzLmxvb2suc2tpbl0/P3d0WzFdLHRoaXMuc2hpcnQ9YSx0aGlzLnNlYW09SihhLGwoTC5zZWFtKSwuMytyKi41KSx0aGlzLmluaz10aGlzLnRvbmUoTC5pbmspLHRoaXMubHc9TWF0aC5tYXgoMixoKi4wMTkpLHQubGluZUNhcD10LmxpbmVKb2luPSJyb3VuZCIsIXRoaXMucG9pbnRzJiZuPjAmJih0aGlzLnBvaW50cz1TZSgpKTtsZXQgYz10aGlzLnBvaW50cyYmdGhpcy5wbGFjZShlLHMsaCk7aWYoYyYmbj4wKXtsZXQgZD1fKG4pO2Q8MT8odGhpcy5wZXJzb24odGhpcy5zaGVldCh0KSxjLGUscyxyKSx0aGlzLmxheSh0LGQpKTp0aGlzLnBlcnNvbih0LGMsZSxzLHIpfXRoaXMuaGVhcnQodCxlLHMsaCxsKX1zaGVldCh0KXtsZXQgZT10aGlzLnNwYXJlPz89ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiY2FudmFzIikse3dpZHRoOnMsaGVpZ2h0Oml9PXQuY2FudmFzOyhlLndpZHRoIT09c3x8ZS5oZWlnaHQhPT1pKSYmKGUud2lkdGg9cyxlLmhlaWdodD1pKTtsZXQgbj1lLmdldENvbnRleHQoIjJkIik7cmV0dXJuIG4uc2V0VHJhbnNmb3JtKDEsMCwwLDEsMCwwKSxuLmNsZWFyUmVjdCgwLDAscyxpKSxuLnNldFRyYW5zZm9ybSh0LmdldFRyYW5zZm9ybSgpKSxuLmxpbmVDYXA9bi5saW5lSm9pbj0icm91bmQiLG59bGF5KHQsZSl7dC5zYXZlKCksdC5zZXRUcmFuc2Zvcm0oMSwwLDAsMSwwLDApLHQuZ2xvYmFsQWxwaGE9ZSx0LmRyYXdJbWFnZSh0aGlzLnNwYXJlLDAsMCksdC5yZXN0b3JlKCl9cGVyc29uKHQsZSxzLGksbil7bGV0e2ZlYXR1cmVzOnJ9PXRoaXMuZmFkZTt0LnNhdmUoKSx0aGlzLmJhY2tIYWlyKHQsZSksdGhpcy5uZWNrKHQsZSksdGhpcy50b3Jzbyh0LGUscyxpKSx0aGlzLmhlYWRTaGFwZSh0LGUpLHI+MCYmKHQuZ2xvYmFsQWxwaGE9bix0aGlzLmZlYXR1cmVzKHQsZSksdC5nbG9iYWxBbHBoYT0xKSx0aGlzLmZyb250SGFpcih0LGUpLHI+MCYmKHQuZ2xvYmFsQWxwaGE9bix0aGlzLmJyb3dzKHQsZSksdGhpcy5sb29rLmdsYXNzZXMmJnRoaXMuZ2xhc3Nlcyh0LGUpKSx0LnJlc3RvcmUoKX1wbGFjZSh0LGUscyl7bGV0IGk9dGhpcy5ob21lPz90ZSh0aGlzLnBvaW50cyksbj1zL2kuaCxyPV8odGhpcy5jaGVzdCksYT10aGlzLm5lYXI9XygxLXRoaXMuZmFkZS5mZWF0dXJlcykse294Omwsb3k6aH09dGhpcy5hbmNob3IodCxlKSxjPVtdO2ZvcihsZXQgRT0wO0U8ejtFKyspYy5wdXNoKFtsKyh0aGlzLnBvaW50c1tFKjJdLWkueCkqbixoKyh0aGlzLnBvaW50c1tFKjIrMV0taS55KSpuXSk7bGV0IGQ9RT0+Yy5zbGljZSguLi5GW0VdKSxmPWQoIm91dGxpbmUiKSx1PWZbMF0scD1mWzldLGc9Zls0XSx3PWZbMTRdLHk9Wyh1WzBdK3BbMF0pLzIsKHVbMV0rcFsxXSkvMl0sdj1NYXRoLmh5cG90KHVbMF0tcFswXSx1WzFdLXBbMV0pLzIsaz1NYXRoLmF0YW4yKHVbMF0tcFswXSxwWzFdLXVbMV0pLE09cyouNDA1LEE9ZCgibm9zZSIpWzJdLE89KChBWzBdLXdbMF0pL01hdGgubWF4KDEsZ1swXS13WzBdKS0uNSkqMixVPU1hdGguY29zKGspLFM9TWF0aC5zaW4oayksUj1zKi41LFc9TWF0aC5taW4oLjMsTWF0aC5tYXgoMCwodGhpcy5ob21lPy5icm93Pz8uNSkrLjItLjgpKTtyZXR1cm57UzpzLHA6YyxwYXJ0OmQsbzpmLG1pZDp5LGhpZ2g6dixsZWFuOmssdHVybjpPLGF0OihFLGosSz0wKT0+e2o+LjUmJihqKz1XKk1hdGgubWluKDEsKGotLjUpLy4yNSkpO2xldCBodD1FKk0qKDEtTWF0aC5hYnMoTykqLjEpLUsqTypNKi41NSxvdD0taipSO3JldHVyblt5WzBdK2h0KlUtb3QqUyx5WzFdK2h0KlMrb3QqVV19LGNoaW46cCxicmVhdGg6cixveDpsLG95Omgsd2lkZTpNfX1zdHJva2UodCxlPTEscz10aGlzLmluayl7dC5saW5lV2lkdGg9dGhpcy5sdyplLHQuc3Ryb2tlU3R5bGU9cyx0LnN0cm9rZSgpfWZpbGwodCxlKXt0LmZpbGxTdHlsZT1lLHQuZmlsbCgpfXNoYXBlKHQsZSxzKXt0LmJlZ2luUGF0aCgpLE4odCxlLCEwKSx0aGlzLmZpbGwodCxzKX1icnVzaCh0LGUscyxpPXRoaXMuaW5rLG49LjI1LHI9LjI1KXtsZXQgYT1lLmxlbmd0aCxsPVtdLGg9W107ZS5mb3JFYWNoKChbYyxkXSxmKT0+e2xldCB1PWVbTWF0aC5tYXgoMCxmLTEpXSxwPWVbTWF0aC5taW4oYS0xLGYrMSldLGc9TWF0aC5oeXBvdChwWzBdLXVbMF0scFsxXS11WzFdKXx8MSx3PWYvKGEtMSkseT10aGlzLmx3KnMqLjUqeCh3PC41P246ciwxLE1hdGguc2luKHcqTWF0aC5QSSkpLHY9LShwWzFdLXVbMV0pL2cqeSxrPShwWzBdLXVbMF0pL2cqeTtsLnB1c2goW2MrdixkK2tdKSxoLnVuc2hpZnQoW2MtdixkLWtdKX0pLHRoaXMuc2hhcGUodCxbLi4ubCwuLi5oXSxpKX1icm93cyh0LHtTOmUscGFydDpzfSl7Zm9yKGxldCBpIG9mWyJicm93QSIsImJyb3dCIl0pdGhpcy5icnVzaCh0LHMoaSkubWFwKChbbixyXSk9PltuLHItZSouMDE2XSksMi41LHRoaXMuaW5rLC4zLC43NSl9bmVjayh0LGUpe2xldHtTOnMsb3k6aSxhdDpufT1lLHI9eChlLm94LGUubWlkWzBdLC44KSxhPShlLm1pZFswXStyKS8yLGw9cyouMixoPWkrcyouODYsYz1bW2EtbCoxLjA0LGkrcyouMl0sW3ItbCxpK3MqLjUyXSxbci1sKjEuNSxoXSxbcitsKjEuNSxoXSxbcitsLGkrcyouNTJdLFthK2wqMS4wNCxpK3MqLjJdXTt0LmJlZ2luUGF0aCgpLE4odCxjLnNsaWNlKDAsMykpLHQubGluZVRvKC4uLmNbM10pLE4odCxjLnNsaWNlKDMpLCExLCExKSx0LmNsb3NlUGF0aCgpLHRoaXMuZmlsbCh0LHRoaXMudG9uZSh0aGlzLnNraW4pKSx0LnNhdmUoKSx0LmNsaXAoKSx0aGlzLnNoYXBlKHQsZS5vLnNsaWNlKDMsMTYpLm1hcCgoW2QsZl0pPT5bZCxmK3MqLjA3NV0pLmNvbmNhdChbbigtLjgsLjMpLG4oLjgsLjMpXSksdGhpcy50b25lKEoodGhpcy5za2luLEwuaW5rLC4zKSkpLHQucmVzdG9yZSgpfXRvcnNvKHQsZSxzLGkpe2xldHtTOm4sYnJlYXRoOnIsb3g6YSxveTpsfT1lLGg9eChhLGUubWlkWzBdLC44KSxjPXgoMSwxLjM1LHRoaXMubmVhciksZD1yKm4qLjA4NSpjLGY9MStyKi4wNipjLHU9bCtuKi42NjUtZCouNDUscD1sK24qLjg4LWQsZz1uKi44NCpmLHc9biouMix5PVtbaC13KjEuMyx1K24qLjAwNF0sW2gtdyoxLjYyLHUrbiouMDA2XSxbaC1uKi41KmYscC1uKi4wNzVdLFtoLWcqLjkyLHArbiouMDZdLFtoLWcqMS4wOCxwK24qLjQyXSxbaC1nKjEuMTYscCtuXSxbaC1nKjEuMixpKzgwXV0sdj15Lm1hcCgoW00sQV0pPT5bMipoLU0sQV0pLnJldmVyc2UoKSxrPVtbaCt3KjEuMyx1K24qLjAwNF0sW2grdyouOTgsdStuKi4xMl0sW2gsdStuKi4xNzhdLFtoLXcqLjk4LHUrbiouMTJdLFtoLXcqMS4zLHUrbiouMDA0XV07dC5iZWdpblBhdGgoKSxOKHQseSksdC5saW5lVG8oLi4udlswXSksTih0LHYsITEsITEpLE4odCxrLCExLCExKSx0LmNsb3NlUGF0aCgpLHRoaXMuZmlsbCh0LHRoaXMuc2hpcnQpLHQuYmVnaW5QYXRoKCksTih0LFtbaCt3KjEuNjIsdStuKi4wMzVdLFtoK3cqMS4xLHUrbiouMTY1XSxbaCx1K24qLjIzMl0sW2gtdyoxLjEsdStuKi4xNjVdLFtoLXcqMS42Mix1K24qLjAzNV1dKSx0aGlzLnN0cm9rZSh0LC45LHRoaXMuc2VhbSk7Zm9yKGxldCBNIG9mWy0xLDFdKXRoaXMuYnJ1c2godCxbW2grTSpnKi43NCxwK24qLjRdLFtoK00qZyouNzkscCtuKi42Ml0sW2grTSpnKi44LHArbiouOTVdLFtoK00qZyouOCxwK24qMS41XV0sMS4zLHRoaXMuc2VhbSwuMiwxKTt0aGlzLnNwb3Q9W2grbiouMypmKigxLXRoaXMubmVhcikscCtuKngoLjMzLC4yNCx0aGlzLm5lYXIpXX1oZWFkU2hhcGUodCxlKXtsZXR7YXQ6cyxvOml9PWUsbj10aGlzLnRvbmUodGhpcy5za2luKSxyPXRoaXMudG9uZShKKHRoaXMuc2tpbixMLmluaywuMzUpKTtmb3IobGV0IGggb2ZbLTEsMV0pe2xldCBjPXU9Plt4KHVbMF0sZS5taWRbMF0sLjMpLHgodVsxXSxlLm1pZFsxXSwuMSldLFtkLGZdPWg+MD9baVszXSxpWzVdXTpbaVsxNV0saVsxM11dO3RoaXMuc2hhcGUodCxbYyhkKSwuLi5bWzEuMTIsLjI4LC42XSxbMS4xNywuMDksLjYyXSxbMS4wOCwtLjEzLC41OF0sWy45NSwtLjE3LC41XV0ubWFwKChbdSxwLGddKT0+cyhoKnUscCxnKSksYyhmKV0sbiksdGhpcy5icnVzaCh0LFtbMS4wMiwuMTcsLjU1XSxbMS4wOSwuMTYsLjU4XSxbMS4wNywuMDIsLjU4XSxbMS4wMiwtLjA0LC41NV1dLm1hcCgoW3UscCxnXSk9PnMoaCp1LHAsZykpLC44NSxyKX1sZXQgYT1bLi4uaS5zbGljZSgzLDE2KV0sbD1bWy0uODYsLjg2LC4yNV0sWy0uNSwxLjE3LC40XSxbMCwxLjI3LC40NV0sWy41LDEuMTcsLjRdLFsuODYsLjg2LC4yNV1dLm1hcChoPT5zKC4uLmgpKTt0aGlzLnNoYXBlKHQsWy4uLmEsLi4ubF0sbiksdGhpcy5mYWRlLmZlYXR1cmVzPDEmJih0LmJlZ2luUGF0aCgpLE4odCxbLi4uYSwuLi5sXSwhMCksdGhpcy5zdHJva2UodCwxLjEqKDEtdGhpcy5mYWRlLmZlYXR1cmVzKSxuKSksdC5zYXZlKCksdC5iZWdpblBhdGgoKSxOKHQsWy4uLmEsLi4ubF0sITApLHQuY2xpcCgpLHQuZ2xvYmFsQWxwaGEqPS4yMjtmb3IobGV0IGggb2ZbLTEsMV0pe2xldFtjLGRdPXMoaCouNTYsLS4yLC4wOCk7dC5iZWdpblBhdGgoKSx0LmVsbGlwc2UoYyxkLGUuUyouMDcyLGUuUyouMDU1LGUubGVhbiwwLFopLHRoaXMuZmlsbCh0LHRoaXMudG9uZShMLmNvcmFsKSl9dC5nbG9iYWxBbHBoYS89LjIyLHRoaXMubG9vay5iZWFyZCYmdGhpcy5iZWFyZCh0LGUpLHQucmVzdG9yZSgpfWJlYXJkKHQsZSl7bGV0e286cyxwYXJ0OmksUzpuLGF0OnJ9PWUsYT1pKCJsaXBzT3V0IiksbD1pKCJub3NlIilbM10saD1beChsWzBdLGFbM11bMF0sLjQ1KSx4KGxbMV0sYVszXVsxXSwuNDUpXSxjPXMuc2xpY2UoNCwxNSkubWFwKChbcCxnXSx3KT0+e2xldCB5PTErLjA1Kk1hdGguc2luKHcvMTAqTWF0aC5QSSk7cmV0dXJuW2UubWlkWzBdKyhwLWUubWlkWzBdKSp5LGUubWlkWzFdKyhnLWUubWlkWzFdKSp5XX0pLGQ9KHAsZyx3KT0+cihwKmcsdywuMSksZj1bZCgtMSwuOSwtLjAyKSxkKC0xLC43NCwtLjM2KSxbYVswXVswXS1uKi4wMzUsYVswXVsxXS1uKi4wM11dLHU9W1thWzZdWzBdK24qLjAzNSxhWzZdWzFdLW4qLjAzXSxkKDEsLjc0LC0uMzYpLGQoMSwuOSwtLjAyKV07dGhpcy5zaGFwZSh0LFsuLi5jLC4uLmYsW2FbMV1bMF0seChhWzFdWzFdLGhbMV0sLjgpXSxoLFthWzVdWzBdLHgoYVs1XVsxXSxoWzFdLC44KV0sLi4udV0sdGhpcy5pbmspLHRoaXMuc2hhcGUodCxbW2FbMF1bMF0rbiouMDIsYVswXVsxXV0sW2FbMl1bMF0sYVsyXVsxXS1uKi4wMTJdLFthWzRdWzBdLGFbNF1bMV0tbiouMDEyXSxbYVs2XVswXS1uKi4wMixhWzZdWzFdXSxbYVs4XVswXSxhWzhdWzFdK24qLjAxOF0sW2FbMTBdWzBdLGFbMTBdWzFdK24qLjAxOF1dLHRoaXMudG9uZSh0aGlzLnNraW4pKX1mZWF0dXJlcyh0LGUpe2xldHtwYXJ0OnMsUzppLHR1cm46bn09ZSxyPXMoIm5vc2UiKSxhPXRoaXMudG9uZShKKHRoaXMuc2tpbixMLmluaywuNzIpKSxsPW4+MD81OjQsaD1sPT09NT80OjUsYz1yWzNdLGQ9cltsXSxmPXJbaF07dGhpcy5icnVzaCh0LFtbeChmWzBdLGNbMF0sLjAyKSx4KGZbMV0sY1sxXSwtLjI1KV0sW3goZlswXSxjWzBdLC4wNikseChmWzFdLGNbMV0sLjM1KV0sW3goZlswXSxjWzBdLC41KSxjWzFdK2kqLjAwOF0sW2NbMF0sY1sxXStpKi4wMl0sW3goZFswXSxjWzBdLC41KSxjWzFdK2kqLjAwOF0sW3goZFswXSxjWzBdLC4wNikseChkWzFdLGNbMV0sLjM1KV0sW3goZFswXSxjWzBdLC4wMikseChkWzFdLGNbMV0sLS4yNSldXSwxLjE1LGEsLjIsLjIpO2ZvcihsZXRbdSxwXW9mW1siZXllQSIsMF0sWyJleWVCIiwxXV0pdGhpcy5leWUodCxzKHUpLHMoImlyaXMiKVtwXSxpKTt0aGlzLm1vdXRoKHQscygibGlwc091dCIpLHMoImxpcHNJbiIpLGkpfWV5ZSh0LGUscyxpKXtsZXQgbj0oZVswXVswXStlWzRdWzBdKS8yLHI9KGVbMF1bMV0rZVs0XVsxXSkvMixhPTEuMjY7ZT1lLm1hcCgoW2ssTV0pPT5bbisoay1uKSphLHIrKE0tcikqYV0pO2xldFtsLGgsYyxkLGYsdSxwLGddPWUsdz1NYXRoLmh5cG90KGZbMF0tbFswXSxmWzFdLWxbMV0pLHk9KE1hdGguaHlwb3QoaFswXS1nWzBdLGhbMV0tZ1sxXSkrTWF0aC5oeXBvdChjWzBdLXBbMF0sY1sxXS1wWzFdKStNYXRoLmh5cG90KGRbMF0tdVswXSxkWzFdLXVbMV0pKS8zLHY9TWF0aC5tYXgoMCxNYXRoLm1pbigxLCh5L3ctLjA4KS8uMTgpKTtpZih2Pi4wNil7bGV0IGs9KFIsVyk9PltSWzBdLFJbMV0taSouMDMyKlcqdl0sTT1bbCxrKGgsMSksayhjLDEuMzUpLGsoZCwxKSxmXSxBPVt1LHAsZ10ubWFwKFI9PmsoUiwtLjYpKSxPPWkqLjA0MyxVPW4rKHNbMF0tbikqMS4xLFM9cisoc1sxXS1yKSoxLjEtaSouMDA2O3Quc2F2ZSgpLHQuYmVnaW5QYXRoKCksTih0LE0pLE4odCxbZiwuLi5BLGxdLCExLCExKSx0LmNsb3NlUGF0aCgpLHRoaXMuZmlsbCh0LHRoaXMudG9uZShMLmNyZWFtKSksdC5jbGlwKCksdC5iZWdpblBhdGgoKSx0LmFyYyhVLFMsTywwLFopLHRoaXMuZmlsbCh0LHRoaXMuaW5rKSx0LmJlZ2luUGF0aCgpLHQuYXJjKFUrTyouMzIsUy1PKi4zNixPKi4zLDAsWiksdGhpcy5maWxsKHQsdGhpcy50b25lKEwuY3JlYW0pKSx0LnJlc3RvcmUoKSx0aGlzLmJydXNoKHQsTSwxLjc1LHRoaXMuaW5rLC40NSwuNDUpfWVsc2V7bGV0IGs9KE0sQSk9PlsoTVswXStBWzBdKS8yLChNWzFdK0FbMV0pLzIraSouMDEyXTt0aGlzLmJydXNoKHQsW2wsayhoLGcpLGsoYyxwKSxrKGQsdSksZl0sMS43LHRoaXMuaW5rLC40LC40KX19bW91dGgodCxlLHMsaSl7bGV0WyxuLHIsYSxsLGgsLGMsZCxmLHUscF09cyxbZyx3XT1bc1swXSxzWzZdXSx5PU1hdGguaHlwb3QoYVswXS1mWzBdLGFbMV0tZlsxXSkvaSx2PShQLEUpPT5beChQWzBdLEVbMF0sLjcpLHgoUFsxXSxFWzFdLC43KV0saz0oW1AsRV0pPT5bUCxFLWkqZ3NdLE09ayh2KGcsZVswXSkpLEE9ayh2KHcsZVs2XSkpLE89dGhpcy50b25lKEoodGhpcy5za2luLCIjYjgzMjNjIiwuNDIpKSxVPXRoaXMudG9uZShKKHRoaXMuc2tpbiwiI2Q4NTU1YSIsLjQ2KSksUz15Pi4wMj9udWxsOltuLHIsYSxsLGhdLm1hcCgoUCxFKT0+e2xldCBqPVtwLHUsZixkLGNdW0VdO3JldHVyblsoUFswXStqWzBdKS8yLChQWzFdK2pbMV0pLzJdfSk7aWYodGhpcy5zaGFwZSh0LFtNLC4uLlM/P1twLHUsZixkLGNdLEEsLi4uZS5zbGljZSg3KV0sVSksdGhpcy5zaGFwZSh0LFtNLC4uLmUuc2xpY2UoMSw2KSxBLC4uLihTPz9bbixyLGEsbCxoXSkuc2xpY2UoKS5yZXZlcnNlKCldLE8pLFMpe3RoaXMuYnJ1c2godCxbTSwuLi5TLEFdLDEuMzUsdGhpcy5pbmssLjUsLjUpO3JldHVybn1sZXQgUj1bTSxuLHIsYSxsLGgsQV0sVz1NYXRoLmh5cG90KEFbMF0tTVswXSxBWzFdLU1bMV0pL2k7dC5zYXZlKCksdC5iZWdpblBhdGgoKSxOKHQsWy4uLlIsYyxkLGYsdSxwXSwhMCksdGhpcy5maWxsKHQsdGhpcy5pbmspLHQuY2xpcCgpLHk+LjEmJih0LmJlZ2luUGF0aCgpLHQuZWxsaXBzZShmWzBdLGZbMV0raSouMDEyLFcqaSouMjcsaSouMDUsMCwwLFopLHRoaXMuZmlsbCh0LHRoaXMudG9uZSgiI2UwNTI1YSIpKSksVz4uMjYmJnk+LjAzNSYmKHQuYmVnaW5QYXRoKCksTih0LFIpLHQubGluZVRvKEFbMF0sQVsxXSksTih0LFtoLGwsYSxyLG5dLm1hcCgoW1AsRV0pPT5bUCxFK2kqTWF0aC5taW4oLjA0NSx5Ki41NSldKSwhMSwhMSksdC5jbG9zZVBhdGgoKSx0aGlzLmZpbGwodCx0aGlzLnRvbmUoTC5jcmVhbSkpKSx0LnJlc3RvcmUoKX1nbGFzc2VzKHQsZSl7bGV0e3BhcnQ6cyxTOmksYXQ6bn09ZSxyPWkqLjE0OCxhPVsiZXllQSIsImV5ZUIiXS5tYXAodT0+e2xldCBwPXModSk7cmV0dXJuWyhwWzBdWzBdK3BbNF1bMF0pLzIsKHBbMF1bMV0rcFs0XVsxXSkvMitpKi4wMTJdfSk7dC5iZWdpblBhdGgoKTtmb3IobGV0W3UscF1vZiBhKXQubW92ZVRvKHUrcixwKSx0LmFyYyh1LHAsciwwLFopO2xldFtsLGhdPWEsYz1NYXRoLmh5cG90KGhbMF0tbFswXSxoWzFdLWxbMV0pfHwxLGQ9KGhbMF0tbFswXSkvYyxmPShoWzFdLWxbMV0pL2M7Tih0LFtbbFswXStkKnIsbFsxXStmKnJdLFsobFswXStoWzBdKS8yLChsWzFdK2hbMV0pLzItaSouMDJdLFtoWzBdLWQqcixoWzFdLWYqcl1dKSxOKHQsW1tsWzBdLWQqcixsWzFdLWYqcl0sbigtMSwuMiwuNDUpXSksTih0LFtbaFswXStkKnIsaFsxXStmKnJdLG4oMSwuMiwuNDUpXSksdGhpcy5zdHJva2UodCwxLjA1KX1iYWNrSGFpcih0LGUpe2xldHthdDpzfT1lLGk9dGhpcy5sb29rLmhhaXIsbj1yPT5yLm1hcChhPT5zKC4uLmEpKTtpZihpPT09ImxvbmciJiZ0aGlzLnNoYXBlKHQsbihbWy0uNiwxLjIsLjRdLFstMS4xNiwuNzUsLjddLFstMS4zLDAsLjldLFstMS4zNCwtLjcsMV0sWy0xLjQyLC0xLjM1LDFdLFstLjk1LC0xLjYyLDFdLFswLC0xLjQsMV0sWy45NSwtMS42MiwxXSxbMS40MiwtMS4zNSwxXSxbMS4zNCwtLjcsMV0sWzEuMywwLC45XSxbMS4xNiwuNzUsLjddLFsuNiwxLjIsLjRdXSksdGhpcy5pbmspLGk9PT0iYnVuIiYmKHRoaXMuc2hhcGUodCxuKFtbLS40NCwxLjQyLC44XSxbLS41MiwxLjc4LC45XSxbLS4yLDIuMDgsLjk1XSxbLjIyLDIuMDgsLjk1XSxbLjUyLDEuNzgsLjldLFsuNDQsMS40MiwuOF0sWzAsMS4zLC43XV0pLHRoaXMuaW5rKSx0aGlzLmJydXNoKHQsbihbWy0uMzQsMS40NywuOF0sWzAsMS40LC43NV0sWy4zNCwxLjQ3LC44XV0pLDIuNix0aGlzLnRvbmUoTC5jb3JhbCksLjgsLjgpKSxpPT09ImxvY3MiKWZvcihsZXQgciBvZlstMSwxXSlmb3IobGV0W2EsbCxoLGNdb2ZbWy40NSwxLjIyLC0uOTUsMS42Ml0sWy42LDEuMTYsLTEuMywxLjQ0XSxbLjc2LDEuMDQsLTEuMTIsMS4yNl0sWy45LC44NCwtMS4zOCwxLjA5XV0pdC5iZWdpblBhdGgoKSxOKHQsbihbW3IqYSxsLC42XSxbciooYy0uMSksLjU1LC44XSxbciooYysuMDIpLC0uMywuOV0sW3IqYyxoLC45XV0pKSx0aGlzLnN0cm9rZSh0LDUuNik7aT09PSJjdXJscyImJnRoaXMuY3VybHModCxlKX1jdXJscyh0LGUpe2xldHthdDpzfT1lLGk9MTMsbj1bXTtmb3IobGV0IHI9MDtyPD1pO3IrKyl7bGV0IGE9eCgtLjQyLE1hdGguUEkrLjQyLHIvaSk7bi5wdXNoKFtNYXRoLmNvcyhhKSoxLjE2LC40NitNYXRoLnNpbihhKSoxXSl9dC5iZWdpblBhdGgoKSxOKHQsbi5tYXAoKFtyLGFdKT0+cyhyLGEsLjUpKSwhMCksdGhpcy5maWxsKHQsdGhpcy5pbmspO2ZvcihsZXRbcixbYSxsXV1vZiBuLmVudHJpZXMoKSl7bGV0W2gsY109cyhhLGwsLjU1KTt0LmJlZ2luUGF0aCgpLHQuYXJjKGgsYyxlLlMqKC4xMjUrciUzKi4wMTMpLDAsWiksdGhpcy5maWxsKHQsdGhpcy5pbmspfX1mcm9udEhhaXIodCxlKXtsZXR7YXQ6cyxvOml9PWUsbj10aGlzLmxvb2suaGFpcixyPXU9PnUubWFwKHA9PnMoLi4ucCkpLGE9aVsxNV0sbD1pWzNdLGg9dGhpcy50b25lKEooTC5pbmssTC5zZWFtLC43NSkpO2lmKG49PT0ibm9uZSIpcmV0dXJuO2lmKG49PT0ic2hvcnQiKXtsZXQgdT1wPT5beChwWzBdLGUubWlkWzBdLC4yKSxwWzFdK2UuUyouMDJdO3RoaXMuc2hhcGUodCxbdShpWzE1XSksLi4ucihbWy0xLjAyLC4zLC4yMl0sWy0xLjA1LC43LC4zNV0sWy0uODYsMS4xNCwuNDJdLFstLjM2LDEuMzgsLjQ1XSxbLjM2LDEuMzgsLjQ1XSxbLjg2LDEuMTQsLjQyXSxbMS4wNSwuNywuMzVdLFsxLjAyLC4zLC4yMl1dKSx1KGlbM10pLC4uLnIoW1suODYsLjUyLC4wOF0sWy43OSwuNzMsLjA0XSxbLjQsLjgxLDBdLFswLC44MywwXSxbLS40LC44MSwwXSxbLS43OSwuNzMsLjA0XSxbLS44NiwuNTIsLjA4XV0pXSx0aGlzLmluayk7cmV0dXJufWlmKG49PT0iY3VybHMiKXtsZXQgdT1bWy0uOTgsLjQ1XSxbLS43NiwuNzZdLFstLjQsLjg2XSxbMCwuOV0sWy40LC44Nl0sWy43NiwuNzZdLFsuOTgsLjQ1XV07dGhpcy5zaGFwZSh0LFthLC4uLnIoW1stMS4wNiwuOCwuNF0sWy0uNywxLjI0LC40NV0sWzAsMS40MiwuNV0sWy43LDEuMjQsLjQ1XSxbMS4wNiwuOCwuNF1dKSxsLC4uLnIodS5zbGljZSgxLC0xKS5yZXZlcnNlKCkubWFwKHA9PlsuLi5wLC4wMl0pKV0sdGhpcy5pbmspO2ZvcihsZXRbcCxnXW9mIHUpe2xldFt3LHldPXMocCxnKy4wNywuMDMpO3QuYmVnaW5QYXRoKCksdC5hcmModyx5LGUuUyouMDg1LDAsWiksdGhpcy5maWxsKHQsdGhpcy5pbmspfWZvcihsZXRbcCxnXW9mW1stLjUsMS4zMl0sWy4xLDEuNV0sWy42MiwxLjIyXSxbLS45NSwuOTVdLFstLjE0LDEuMTRdXSl0aGlzLmJydXNoKHQscihbW3AtLjEsZywuNF0sW3AsZysuMDksLjRdLFtwKy4xLGcsLjRdXSksLjksaCk7cmV0dXJufWlmKG49PT0id3JhcCIpe2xldCB1PXRoaXMudG9uZShMLmNvcmFsKSxwPXRoaXMudG9uZSgiI2E5MmEyNCIpO3RoaXMuc2hhcGUodCxbcygtLjk4LC40MiwuMSksLi4ucihbWy0xLjE4LC44NSwuNF0sWy0xLjA2LDEuNDUsLjU1XSxbLS4zNiwxLjgyLC42XSxbLjUsMS43NiwuNl0sWzEuMTIsMS4zNCwuNTVdLFsxLjE4LC44LC40XV0pLHMoLjk4LC40MiwuMSksLi4ucihbWy43MiwuNzIsLjAyXSxbMCwuODQsMF0sWy0uNzIsLjcyLC4wMl1dKV0sdSk7Zm9yKGxldCBnIG9mW1tbLTEsLjYyLC4xXSxbLS4zLDEsLjFdLFsuNSwxLjQsLjRdLFsuODYsMS41NSwuNV1dLFtbLTEuMDgsLjk1LC4zXSxbLS41LDEuMjYsLjNdLFsuMSwxLjYyLC41XV0sW1sxLC42MiwuMV0sWy41LDEsLjFdLFsuMywxLjE0LC4xXV1dKXRoaXMuYnJ1c2godCxyKGcpLDEuMSxwKTt0aGlzLnNoYXBlKHQscihbWy4wNSwxLjEsMF0sWy0uMiwxLjM2LDBdLFsuMDgsMS41LDBdLFsuMzgsMS4zNCwwXSxbLjI4LDEuMDgsMF1dKSx0aGlzLnRvbmUoIiNmZjhhNWMiKSksdGhpcy5icnVzaCh0LHIoW1suMDIsMS4xOCwwXSxbLjEsMS4zLDBdLFsuMjgsMS40LDBdXSksMSxwKTtyZXR1cm59bGV0IGM9cihbWy0xLjA3LC43MiwuNF0sWy0uNzQsMS4yMiwuNV0sWzAsMS40MiwuNTVdLFsuNzQsMS4yMiwuNV0sWzEuMDcsLjcyLC40XV0pLGQ9cihuPT09ImxvbmciP1tbLjksLjUsLjFdLFsuNjIsLjgyLC4wMl0sWy4xNCwxLjA2LDBdLFstLjQyLC44NiwwXSxbLS44NiwuNSwuMDVdXTpbWy44MiwuNjgsLjA1XSxbLjQsLjg4LDBdLFswLC45MywwXSxbLS40LC44OCwwXSxbLS44MiwuNjgsLjA1XV0pO3RoaXMuc2hhcGUodCxbYSwuLi5jLGwsLi4uZF0sdGhpcy5pbmspO2xldCBmPW49PT0ibG9jcyI/Wy0uNjYsLS4zNCwwLC4zNCwuNjZdOm49PT0iYnVuIj9bLS41LDAsLjVdOltdO2ZvcihsZXQgdSBvZiBmKXRoaXMuYnJ1c2godCxyKFtbdSwuOTYtdSp1Ki4zLDBdLFt1Ki44LDEuMTQtdSp1Ki4yLC4zXSxbdSouNTUsMS4zMiwuNV1dKSwuOSxoKTtuPT09ImxvbmciJiZ0aGlzLmJydXNoKHQscihbWy4xNCwxLjA4LDBdLFsuMiwxLjI0LC4zXSxbLjE0LDEuNCwuNV1dKSwxLGgpfWhlYXJ0KHQsZSxzLGksbil7bGV0e2hlYXJ0OnIsYmlnOmF9PXRoaXMuZmFkZSxsPU1hdGgubWF4KHIsYSk7aWYoIWwpcmV0dXJuO2xldCBoPV8oYSksYz10aGlzLnNwb3Q/P1tlLzIscyouNDJdLGQ9eChjWzBdLGUvMixoKSxmPXgoY1sxXSxzKi40LGgpLHU9eChpKngoLjA2MiwuMTMsdGhpcy5uZWFyPz8wKSxpKi41LGgpLHA9dGhpcy5iZWF0LGc9cD09bnVsbCx3PWc/MDpwPDkwP3AvOTA6TWF0aC5tYXgoMCwxLShwLTkwKS8zMzApKioyLHk9cj4wP18ocik6MCx2PW4oTC5jb3JhbCksaz1BPT57dC5zYXZlKCksdC50cmFuc2xhdGUoZCxmKSx0LnNjYWxlKEEsQSksdC5iZWdpblBhdGgoKSx0Lm1vdmVUbygwLC44OCksdC5iZXppZXJDdXJ2ZVRvKC0uMjIsLjc0LC0xLjA0LC4yOCwtMS4wMiwtLjMyKSx0LmJlemllckN1cnZlVG8oLTEsLS45MiwtLjIyLC0uOTgsMCwtLjQyKSx0LmJlemllckN1cnZlVG8oLjIyLC0uOTgsMSwtLjkyLDEuMDIsLS4zMiksdC5iZXppZXJDdXJ2ZVRvKDEuMDQsLjI4LC4yMiwuNzQsMCwuODgpLHQuY2xvc2VQYXRoKCksdC5yZXN0b3JlKCl9LE09TWF0aC5tYXgoaCwodGhpcy5uZWFyPz8wKSouNTUpO2lmKCFnJiZwPDYyMCYmeSYmTT4wKWZvcihsZXQgQSBvZlswLDEzMF0pe2xldCBPPShwLUEpLzQ5MDtPPD0wfHxPPj0xfHwoayh1KigxLjErTyouNzUpKSx0Lmdsb2JhbEFscGhhPSgxLU8pKioxLjUqLjU1Kk0qeSx0aGlzLnN0cm9rZSh0LDEuNix2KSl9ayh1KigxK3cqeCguMywuMTMsaCkpKSx0Lmdsb2JhbEFscGhhPV8obCkqeSx0aGlzLmZpbGwodCx2KSx5PDEmJih0Lmdsb2JhbEFscGhhPV8obCkqKDEteSksdGhpcy5zdHJva2UodCwxLjUsbigiIzhlODZiOCIpKSksdC5nbG9iYWxBbHBoYT0xfX0sXz1vPT5vKm8qKDMtMipvKSxncz0uMDE2O2Z1bmN0aW9uIHRlKG8pe2xldCB0PWg9PltvW2gqMl0sb1toKjIrMV1dLGU9dCgwKSxzPXQoOSksaT10KDE0KSxuPXQoNCkscj1oPT57bGV0IGM9dChoKSxkPWVbMF0tc1swXSxmPWVbMV0tc1sxXTtyZXR1cm4gMiooKGNbMF0tc1swXSkqZCsoY1sxXS1zWzFdKSpmKS8oZCpkK2YqZnx8MSktMX0sW2FdPUYuYnJvd0EsW2xdPUYuYnJvd0I7cmV0dXJue2Jyb3c6TWF0aC5tYXgocihhKzIpLHIobCsyKSkseDooaVswXStuWzBdKS8yLHk6KGVbMV0rc1sxXSkvMixoOk1hdGguaHlwb3QoZVswXS1zWzBdLGVbMV0tc1sxXSl9fWZ1bmN0aW9uIFNlKCl7bGV0IG89bmV3IEZsb2F0MzJBcnJheSh6KjIpO2ZvcihsZXQgZT0wO2U8MTg7ZSsrKXtsZXQgcz1lLzE4Klo7b1tlKjJdPS42NjcrTWF0aC5zaW4ocykqLjE0NSxvW2UqMisxXT0uNDItTWF0aC5jb3MocykqLjE4fWZvcihsZXQgZSBvZltGLmJyb3dBLEYuYnJvd0JdKWZvcihsZXQgcz1lWzBdO3M8ZVsxXTtzKyspb1tzKjJdPS42Njcsb1tzKjIrMV09LjMyO2xldFt0XT1GLm5vc2U7cmV0dXJuIG9bKHQrMikqMl09LjY2NyxvWyh0KzIpKjIrMV09LjQ0LG99dmFyIEk9e3N0YXR1czowLHB1bHNlOjEsYnJlYXRoOjIsZmFjZTozLHZvaWNlOjQsZW1wdHk6MTV9LEg9NjAsZnQ9MTI1LEV0PTEyMDAsc2U9OCx0dD1jbGFzc3tieXRlcz1bXTtob2xkPTA7dXNlZD0wO2JpdCh0KXt0aGlzLmhvbGQ9dGhpcy5ob2xkPDwxfHQsKyt0aGlzLnVzZWQ9PT04JiYodGhpcy5ieXRlcy5wdXNoKHRoaXMuaG9sZCksdGhpcy5ob2xkPXRoaXMudXNlZD0wKX1iaXRzKHQsZSl7Zm9yKDtlLS07KXRoaXMuYml0KHQ+PmUmMSl9Zmx1c2goKXtmb3IoO3RoaXMudXNlZDspdGhpcy5iaXQoMCl9Ynl0ZSh0KXt0aGlzLmZsdXNoKCksdGhpcy5ieXRlcy5wdXNoKHQmMjU1KX12YXJpbnQodCl7Zm9yKHRoaXMuZmx1c2goKTt0PjEyNzspdGhpcy5ieXRlcy5wdXNoKHQlMTI4fDEyOCksdD1NYXRoLmZsb29yKHQvMTI4KTt0aGlzLmJ5dGVzLnB1c2godCl9cmljZSh0LGUpe2xldCBzPUxlKHQpLGk9cz4+ZTtpZihpPj1sdCl7dGhpcy5iaXRzKDQwOTUsbHQpLHRoaXMuYml0cyhzLDEzKTtyZXR1cm59Zm9yKGxldCBuPTA7bjxpO24rKyl0aGlzLmJpdCgxKTt0aGlzLmJpdCgwKSx0aGlzLmJpdHMocyYoMTw8ZSktMSxlKX1kb25lKCl7cmV0dXJuIHRoaXMuZmx1c2goKSxVaW50OEFycmF5LmZyb20odGhpcy5ieXRlcyl9fSxpZT1jbGFzc3thdD0wO3VzZWQ9MDtjb25zdHJ1Y3Rvcih0KXt0aGlzLmJ5dGVzPXR9Yml0KCl7aWYodGhpcy5hdD49dGhpcy5ieXRlcy5sZW5ndGgpdGhyb3cgbmV3IEVycm9yKCJwYWNrZXQgdG9vIHNob3J0Iik7bGV0IHQ9dGhpcy5ieXRlc1t0aGlzLmF0XT4+Ny10aGlzLnVzZWQmMTtyZXR1cm4rK3RoaXMudXNlZD09PTgmJih0aGlzLnVzZWQ9MCx0aGlzLmF0KyspLHR9Yml0cyh0KXtsZXQgZT0wO2Zvcig7dC0tOyllPWU8PDF8dGhpcy5iaXQoKTtyZXR1cm4gZX1mbHVzaCgpe3RoaXMudXNlZCYmKHRoaXMudXNlZD0wLHRoaXMuYXQrKyl9Ynl0ZSgpe2lmKHRoaXMuZmx1c2goKSx0aGlzLmF0Pj10aGlzLmJ5dGVzLmxlbmd0aCl0aHJvdyBuZXcgRXJyb3IoInBhY2tldCB0b28gc2hvcnQiKTtyZXR1cm4gdGhpcy5ieXRlc1t0aGlzLmF0KytdfXZhcmludCgpe2xldCB0PTAsZT0xLHM7ZG8gcz10aGlzLmJ5dGUoKSx0Kz0ocyYxMjcpKmUsZSo9MTI4O3doaWxlKHM+MTI3KTtyZXR1cm4gdH1yaWNlKHQpe2xldCBlPTA7Zm9yKDtlPGx0JiZ0aGlzLmJpdCgpOyllKys7cmV0dXJuIHdzKGU9PT1sdD90aGlzLmJpdHMoMTMpOmU8PHR8dGhpcy5iaXRzKHQpKX19LGx0PTEyLExlPW89Pm88MD8tbyoyLTE6byoyLHdzPW89Pm8mMT8tKG8rMSkvMjpvLzIseXM9KG8sdCk9PntsZXQgZT1MZShvKT4+dDtyZXR1cm4gZT49bHQ/bHQrMTM6ZSsxK3R9O2Z1bmN0aW9uIGFlKHt0Om8scHJlc2VudDp0LGhlYXJ0SGlkZGVuOmV9KXtsZXQgcz1uZXcgdHQ7cmV0dXJuIHMuYnl0ZShJLnN0YXR1cykscy52YXJpbnQoTWF0aC5yb3VuZChvKSkscy5ieXRlKCh0PzE6MCl8KGU/MjowKSkscy5kb25lKCl9ZnVuY3Rpb24gQ2Uoe3Q6byxiZWF0czp0LGhlYXJ0SGlkZGVuOmUsc2xvdzpzfSl7bGV0IGk9bmV3IHR0O2kuYnl0ZShJLnB1bHNlKSxpLnZhcmludChNYXRoLnJvdW5kKG8pKSxpLmJ5dGUoKGU/MTI4OjApfChzPzY0OjApfE1hdGgubWluKHQubGVuZ3RoLDYzKSk7bGV0IG49TWF0aC5yb3VuZChvKTtmb3IobGV0IHIgb2YgdC5zbGljZSgtNjMpLnJldmVyc2UoKSl7bGV0IGE9TWF0aC5tYXgoMCxNYXRoLnJvdW5kKChuLXIpL3NlKSk7aS52YXJpbnQoYSksbi09YSpzZX1yZXR1cm4gaS5kb25lKCl9ZnVuY3Rpb24gT2Uoe3Q6byx2YWx1ZXM6dCxzdGVhZHk6ZX0pe2xldCBzPW5ldyB0dDtzLmJ5dGUoSS5icmVhdGgpLHMudmFyaW50KE1hdGgucm91bmQobykpLHMuYnl0ZSgoZT8xMjg6MCl8dC5sZW5ndGgpO2ZvcihsZXQgaSBvZiB0KXMuYnl0ZShNYXRoLnJvdW5kKE1hdGgubWF4KDAsTWF0aC5taW4oMSxpKSkqMjU1KSk7cmV0dXJuIHMuZG9uZSgpfWZ1bmN0aW9uIFBlKHt0Om8scGllY2VzOnR9KXtsZXQgZT1uZXcgdHQ7ZS5ieXRlKEkudm9pY2UpLGUudmFyaW50KE1hdGgucm91bmQobykpLGUuYnl0ZSh0Lmxlbmd0aCk7Zm9yKGxldCBzIG9mIHQpe2UudmFyaW50KHMubGVuZ3RoKTtmb3IobGV0IGkgb2YgcyllLmJ5dGUoaSl9cmV0dXJuIGUuZG9uZSgpfXZhciBuZT01MTIsTmU9KCk9Pih7Y3g6MCxjeTowLHJlbDpuZXcgSW50MzJBcnJheSh6KjIpfSk7ZnVuY3Rpb24gcWUobyx0KXtsZXQgZT1uZXcgSW50MzJBcnJheSh6KjIpO2ZvcihsZXQgcz0wO3M8ejtzKyspe2xldCBpPW9bcyoyXSxuPW9bcyoyKzFdO2VbcyoyXT1pK01hdGgucm91bmQoKHRbMF0qaSt0WzFdKm4pL25lKSxlW3MqMisxXT1uK01hdGgucm91bmQoKHRbMl0qaSt0WzNdKm4pL25lKX1yZXR1cm4gZX1mdW5jdGlvbiBicyhvLHQpe2xldCBlPTAscz0wLGk9MCxuPTAscj0wLGE9MCxsPTA7Zm9yKGxldCBjPTA7Yzx6O2MrKyl7bGV0IGQ9b1tjKjJdLGY9b1tjKjIrMV0sdT10W2MqMl0tZCxwPXRbYyoyKzFdLWY7ZSs9ZCpkLHMrPWQqZixpKz1mKmYsbis9dSpkLHIrPXUqZixhKz1wKmQsbCs9cCpmfWxldCBoPWUqaS1zKnM7cmV0dXJuIGg/WyhuKmktcipzKS9oLChyKmUtbipzKS9oLChhKmktbCpzKS9oLChsKmUtYSpzKS9oXS5tYXAoYz0+TWF0aC5tYXgoLTUwMCxNYXRoLm1pbig1MDAsTWF0aC5yb3VuZChjKm5lKSkpKTpbMCwwLDAsMF19dmFyIEl0PWNsYXNze2xhc3Q9bnVsbDtmb3JnZXQoKXt0aGlzLmxhc3Q9bnVsbH1lbmNvZGUoe3Qsc3RlcDplLGZyYW1lczpzLHRhbGtpbmc6aX0pe2xldCBuPW5ldyB0dDtuLmJ5dGUoSS5mYWNlKSxuLnZhcmludChNYXRoLnJvdW5kKHQpKSxuLmJ5dGUoTWF0aC5yb3VuZChlLzIpKSxuLmJ5dGUocy5sZW5ndGh8KGk/NjQ6MCl8KHRoaXMubGFzdD8wOjEyOCkpO2ZvcihsZXQgciBvZiBzKXtsZXQgYT10aGlzLmxhc3Q/P05lKCksbD0wLGg9MDtmb3IobGV0IHc9MDt3PHo7dysrKWwrPXJbdyoyXSxoKz1yW3cqMisxXTtsPU1hdGgucm91bmQobC96KkV0KSxoPU1hdGgucm91bmQoaC96KkV0KTtsZXQgYz1uZXcgSW50MzJBcnJheSh6KjIpO2ZvcihsZXQgdz0wO3c8eioyO3crKyljW3ddPU1hdGgucm91bmQoclt3XSpFdCktKHclMj9oOmwpO2xldCBkPWJzKGEucmVsLGMpLGY9cWUoYS5yZWwsZCksdT1BcnJheS5mcm9tKGMsKHcseSk9Pk1hdGgubWF4KC00ZTMsTWF0aC5taW4oNGUzLHctZlt5XSkpKSxwPVswLDEsMiwzLDQsNSw2LDddLm1hcCh3PT51LnJlZHVjZSgoeSx2KT0+eSt5cyh2LHcpLDApKSxnPXAuaW5kZXhPZihNYXRoLm1pbiguLi5wKSk7bi5iaXRzKGcsMyksbi5yaWNlKGwtYS5jeCwzKSxuLnJpY2UoaC1hLmN5LDMpLGQuZm9yRWFjaCh3PT5uLnJpY2UodywyKSksdS5mb3JFYWNoKHc9Pm4ucmljZSh3LGcpKSx0aGlzLmxhc3Q9e2N4OmwsY3k6aCxyZWw6Zi5tYXAoKHcseSk9PncrdVt5XSl9fXJldHVybiBuLmRvbmUoKX19LGN0PWNsYXNze2ZhY2U9bnVsbDtkZWNvZGUodCl7aWYodFswXT09PUkuZW1wdHkpcmV0dXJuIG51bGw7bGV0IGU9bmV3IGllKHQpLHM9ZS5ieXRlKCksaT1lLnZhcmludCgpO2lmKHM9PT1JLnN0YXR1cyl7bGV0IG49ZS5ieXRlKCk7cmV0dXJue2tpbmQ6cyx0OmkscHJlc2VudDohIShuJjEpLGhlYXJ0SGlkZGVuOiEhKG4mMil9fWlmKHM9PT1JLnB1bHNlKXtsZXQgbj1lLmJ5dGUoKSxyPVtdLGE9aTtmb3IobGV0IGw9MDtsPChuJjYzKTtsKyspYS09ZS52YXJpbnQoKSpzZSxyLnVuc2hpZnQoYSk7cmV0dXJue2tpbmQ6cyx0OmksYmVhdHM6cixoZWFydEhpZGRlbjohIShuJjEyOCksc2xvdzohIShuJjY0KX19aWYocz09PUkuYnJlYXRoKXtsZXQgbj1lLmJ5dGUoKSxyPVtdO2ZvcihsZXQgYT0wO2E8KG4mMTI3KTthKyspci5wdXNoKGUuYnl0ZSgpLzI1NSk7cmV0dXJue2tpbmQ6cyx0OmksdmFsdWVzOnIsc3RlYWR5OiEhKG4mMTI4KX19aWYocz09PUkuZmFjZSl7bGV0IG49ZS5ieXRlKCkqMixyPWUuYnl0ZSgpLGE9W107aWYociYxMjgmJih0aGlzLmZhY2U9TmUoKSksIXRoaXMuZmFjZSlyZXR1cm4gbnVsbDtmb3IobGV0IGw9MDtsPChyJjYzKTtsKyspe2xldCBoPWUuYml0cygzKSxjPXRoaXMuZmFjZS5jeCtlLnJpY2UoMyksZD10aGlzLmZhY2UuY3krZS5yaWNlKDMpLHU9cWUodGhpcy5mYWNlLnJlbCxbZS5yaWNlKDIpLGUucmljZSgyKSxlLnJpY2UoMiksZS5yaWNlKDIpXSkubWFwKHA9PnArZS5yaWNlKGgpKTt0aGlzLmZhY2U9e2N4OmMsY3k6ZCxyZWw6dX0sYS5wdXNoKEZsb2F0MzJBcnJheS5mcm9tKHUsKHAsZyk9PihwKyhnJTI/ZDpjKSkvRXQpKX1yZXR1cm57a2luZDpzLHQ6aSxzdGVwOm4sZnJhbWVzOmEsdGFsa2luZzohIShyJjY0KX19aWYocz09PUkudm9pY2Upe2xldCBuPVtdO2ZvcihsZXQgcj1lLmJ5dGUoKTtyPjA7ci0tKXtsZXQgYT1lLnZhcmludCgpO2lmKGUuYXQrYT50Lmxlbmd0aCl0aHJvdyBuZXcgRXJyb3IoInBhY2tldCB0b28gc2hvcnQiKTtuLnB1c2godC5zbGljZShlLmF0LGUuYXQrYSkpLGUuYXQrPWF9cmV0dXJue2tpbmQ6cyx0OmkscGllY2VzOm59fXRocm93IG5ldyBFcnJvcihgdW5rbm93biBwYWNrZXQgJHtzfWApfX07dmFyIFN0PTQ2LFJlPXtwdWxzZTouMTUsYnJlYXRoOi45LGZhY2U6NixzbW9vdGhGYWNlOjEzfSxrcz17cHVsc2U6LjMsYnJlYXRoOjEuNSx2b2ljZToxMCxmYWNlOjE0LHNtb290aEZhY2U6MjB9LGV0PWNsYXNze2ticHM9MS8wO25lZWRzPVJlO3BpZWNlcz1bXTtwaWVjZUF0PW51bGw7ZmFjZT1uZXcgSXQ7ZnJhbWVzPVtdO2JyZWF0aHM9W107YmVhdHM9W107cHJlc2VudD1udWxsO2hlYXJ0SGlkZGVuPSExO3RhbGtpbmc9ITE7c3RlYWR5PSExO293bj0hMTtyYXRlPTMwO2ZpcnN0QXQ9MDtmcmFtZUF0PS0xLzA7cHVsc2VBdD1udWxsO3N0YXR1c0F0PS0xLzA7Y29uc3RydWN0b3IodCxlPSgpPT57fSxzPSgpPT4wKXt0aGlzLnNlbmQ9dCx0aGlzLmRyb3A9ZSx0aGlzLmJhY2tsb2c9c31zZXROZXR3b3JrKHQpe2xldCBlPXRoaXMuY2FycmllcygiZmFjZSIpLHM9dGhpcy5jYXJyaWVzKCJicmVhdGgiKTt0aGlzLmticHM9dCx0aGlzLmNhcnJpZXMoInZvaWNlIil8fCh0aGlzLnBpZWNlcz1bXSksZSYmIXRoaXMuY2FycmllcygiZmFjZSIpJiYodGhpcy5mcmFtZXM9W10sdGhpcy5mYWNlLmZvcmdldCgpLHRoaXMuZHJvcChbImZhY2UiXSkpLHMmJiF0aGlzLmNhcnJpZXMoImJyZWF0aCIpJiYodGhpcy5icmVhdGhzPVtdLHRoaXMuZHJvcChbImJyZWF0aCIsInB1bHNlIl0pLHRoaXMuaHVycnk9ITApfWNhcnJpZXModCl7cmV0dXJuIHRoaXMua2Jwcz49KHRoaXMubmVlZHNbdF0/PzEvMCl9dXNlVm9pY2UodCl7dGhpcy5uZWVkcz10P2tzOlJlfWdldCBzbW9vdGgoKXtyZXR1cm4gdGhpcy5jYXJyaWVzKCJzbW9vdGhGYWNlIikmJnRoaXMucmF0ZT49MTN9dGFrZSh0KXtpZih0LmtpbmQ9PT0ic3RhdHVzIilyZXR1cm4gdGhpcy5zdGF0dXModCk7aWYodC5raW5kPT09InZvaWNlIilyZXR1cm4gdGhpcy50YWtlVm9pY2UodCk7dGhpcy5wcmVzZW50JiYodC5raW5kPT09ImZhY2UiP3RoaXMudGFrZUZhY2UodCk6dC5raW5kPT09ImJyZWF0aCI/dGhpcy50YWtlQnJlYXRoKHQpOnQua2luZD09PSJiZWF0IiYmIXRoaXMuaGVhcnRIaWRkZW4mJnRoaXMuYmVhdHMucHVzaCh0LnQpLHRoaXMubWF5YmVQdWxzZSh0LnQpKX1zdGF0dXMoe3QscHJlc2VudDplfSl7aWYoZT09PXRoaXMucHJlc2VudCYmdC10aGlzLnN0YXR1c0F0PDNlMylyZXR1cm47bGV0IHM9ZSE9PXRoaXMucHJlc2VudDtpZighcyYmZSl7dGhpcy5zdGF0dXNBdD10O3JldHVybn10aGlzLnByZXNlbnQ9ZSx0aGlzLnN0YXR1c0F0PXQscyYmKHRoaXMuZnJhbWVzPVtdLHRoaXMuYnJlYXRocz1bXSx0aGlzLmJlYXRzPVtdLHRoaXMucHVsc2VBdD10LHRoaXMuZmFjZS5mb3JnZXQoKSx0aGlzLmRyb3AoWyJmYWNlIiwiYnJlYXRoIiwicHVsc2UiXSkpLHRoaXMuY2FycmllcygicHVsc2UiKSYmdGhpcy5zZW5kKGFlKHt0LHByZXNlbnQ6ZSxoZWFydEhpZGRlbjp0aGlzLmhlYXJ0SGlkZGVufSksInN0YXR1cyIpfWFnYWluKHQpe3RoaXMuZnJhbWVzPVtdLHRoaXMuZmFjZS5mb3JnZXQoKSx0aGlzLnBpZWNlcz1bXSx0aGlzLmJyZWF0aHM9W10sdGhpcy5wdWxzZUF0PXQsdGhpcy5wcmVzZW50IT09bnVsbCYmdGhpcy5jYXJyaWVzKCJwdWxzZSIpJiZ0aGlzLnNlbmQoYWUoe3QscHJlc2VudDp0aGlzLnByZXNlbnQsaGVhcnRIaWRkZW46dGhpcy5oZWFydEhpZGRlbn0pLCJzdGF0dXMiKX10YWtlVm9pY2Uoe3QscGllY2U6ZX0pe2lmKCF0aGlzLmNhcnJpZXMoInZvaWNlIil8fHRoaXMuYmFja2xvZygpPjkwMCl7dGhpcy5waWVjZXM9W107cmV0dXJufXRoaXMucGllY2VzLmxlbmd0aCYmTWF0aC5hYnModC10aGlzLnBpZWNlQXQtdGhpcy5waWVjZXMubGVuZ3RoKkgpPkgqLjc1JiZ0aGlzLnNlbmRWb2ljZSgpLHRoaXMucGllY2VzLmxlbmd0aHx8KHRoaXMucGllY2VBdD10KSx0aGlzLnBpZWNlcy5wdXNoKGUpLHRoaXMucGllY2VzLmxlbmd0aD49MiYmdGhpcy5zZW5kVm9pY2UoKX1zZW5kVm9pY2UoKXt0aGlzLnBpZWNlcy5sZW5ndGgmJnRoaXMuc2VuZChQZSh7dDp0aGlzLnBpZWNlQXQscGllY2VzOnRoaXMucGllY2VzfSksInZvaWNlIiksdGhpcy5waWVjZXM9W119dGFrZUZhY2Uoe3QscG9pbnRzOmUsdGFsa2luZzpzfSl7aWYoIXRoaXMuY2FycmllcygiZmFjZSIpKXJldHVybjtsZXQgaT10aGlzLnNtb290aD82Njp0aGlzLm93biYmdGhpcy5jYXJyaWVzKCJzbW9vdGhGYWNlIik/MTAwOjEzMztpZih0LXRoaXMuZnJhbWVBdDxpLTgpcmV0dXJuO2lmKHRoaXMuYmFja2xvZygpPjcwMCl7dGhpcy5mcmFtZXM9W107cmV0dXJufWlmKHQtdGhpcy5mcmFtZUF0PmkqMyYmKHRoaXMuZnJhbWVzPVtdKSx0aGlzLmZyYW1lQXQ9dCx0aGlzLnRhbGtpbmc9ISFzLHRoaXMuZnJhbWVzLmxlbmd0aHx8KHRoaXMuZmlyc3RBdD10KSx0aGlzLmZyYW1lcy5wdXNoKGUpLHRoaXMuZnJhbWVzLmxlbmd0aDwodGhpcy5zbW9vdGg/MzoyKSlyZXR1cm47bGV0IG49dGhpcy5vd24/TWF0aC5tYXgoMzAsTWF0aC5taW4oNDAwLCh0LXRoaXMuZmlyc3RBdCkvKHRoaXMuZnJhbWVzLmxlbmd0aC0xKSkpOmk7dGhpcy5zZW5kKHRoaXMuZmFjZS5lbmNvZGUoe3Qsc3RlcDpuLGZyYW1lczp0aGlzLmZyYW1lcyx0YWxraW5nOnRoaXMudGFsa2luZ30pLCJmYWNlIiksdGhpcy5mcmFtZXM9W119dGFrZUJyZWF0aCh7dCx2YWx1ZTplLHN0ZWFkeTpzfSl7dGhpcy5jYXJyaWVzKCJicmVhdGgiKSYmKHMhPT10aGlzLnN0ZWFkeSYmKHRoaXMuYnJlYXRocz1bXSx0aGlzLnN0ZWFkeT1zKSx0aGlzLmJyZWF0aHMucHVzaChlKSwhKHRoaXMuYnJlYXRocy5sZW5ndGg8KHRoaXMuY2FycmllcygiZmFjZSIpPzQ6OCkpJiYodGhpcy5zZW5kKE9lKHt0LHZhbHVlczp0aGlzLmJyZWF0aHMsc3RlYWR5OnN9KSwiYnJlYXRoIiksdGhpcy5icmVhdGhzPVtdKSl9bWF5YmVQdWxzZSh0KXt0aGlzLnB1bHNlQXQ/Pz10O2xldCBlPSF0aGlzLmNhcnJpZXMoImJyZWF0aCIpO3QtdGhpcy5wdWxzZUF0PChlPzRlMzoyZTMpJiYhdGhpcy5odXJyeXx8ZSYmdGhpcy5iYWNrbG9nKCk+MTUwMHx8KHRoaXMucHVsc2VBdD10LHRoaXMuaHVycnk9ITEsdGhpcy5jYXJyaWVzKCJwdWxzZSIpJiZ0aGlzLnNlbmQoQ2Uoe3QsYmVhdHM6dGhpcy5iZWF0cyxoZWFydEhpZGRlbjp0aGlzLmhlYXJ0SGlkZGVuLHNsb3c6ZX0pLCJwdWxzZSIpLHRoaXMuYmVhdHM9W10pfX07dmFyIGhlPTEsb2U9Mjt2YXIgVWU9ODAsJGU9LjMxLER0PTMwMCxMdD1jbGFzc3trYnBzPSRlO2NhcD0xLzA7am9pbmVkPSExO3BlbmRpbmc9W107Zmx5aW5nPVtdO2Fja2VkPVtdO3NlcT0wO2ZsdXNoZWRBdD0tMS8wO2Jhc2U9MS8wO3F1ZXVlPTA7dXBBdD0tMS8wO3NxdWVlemVBdD0tMS8wO2ZhaWxlZD1uZXcgTWFwO2Vhc3k9ITA7YmFja2xvZ2dlZD0hMTt0cmllZD1udWxsO3NlbnRCeXRlcz0wO3JlY2VudD1bXTtzbGFjaz0wO2Fza2luZz0wO3Rlc3Q9bnVsbDthc2tBdD0tMS8wO2Fza0dhcD03MDA7Z3JhbnRlZD0wO2VtcHRpZWQ9ITE7YmVzdD0xLzA7Y29uc3RydWN0b3IodCl7dGhpcy50cmFuc21pdD10LHRoaXMuc2VuZGVyPW5ldyBldCgoZSxzKT0+dGhpcy5wZW5kaW5nLnB1c2goe2J5dGVzOmUsbGF5ZXI6cyxhdDp0aGlzLm5vd30pLGU9Pnt0aGlzLnBlbmRpbmc9dGhpcy5wZW5kaW5nLmZpbHRlcihzPT4hZS5pbmNsdWRlcyhzLmxheWVyKSl9LCgpPT50aGlzLmJhY2tsb2coKSksdGhpcy5zZW5kZXIudXNlVm9pY2UoITApLHRoaXMubm93PTB9I3Q9ITE7dmlkZW9BdD0tMS8wO2dldCBzaGFyaW5nKCl7cmV0dXJuIHRoaXMuI3R9c2V0IHNoYXJpbmcodCl7dGhpcy4jdCYmIXQmJih0aGlzLnZpZGVvQXQ9dGhpcy5ub3cpLHRoaXMuI3Q9ISF0fXRha2UodCl7dGhpcy5zZW5kZXIudGFrZSh0KX1iYWNrbG9nKCl7cmV0dXJuIHRoaXMuam9pbmVkJiZ0aGlzLmZseWluZy5sZW5ndGg/TWF0aC5tYXgodGhpcy5lbXB0aWVkPzA6dGhpcy5xdWV1ZSx0aGlzLm5vdy10aGlzLmZseWluZ1swXS5hdC10aGlzLnJlc3QtdGhpcy5zbGFjayk6MH1nZXQgcmVzdCgpe3JldHVybiB0aGlzLmJhc2U9PT0xLzA/NjAwOnRoaXMuYmFzZX1nZXQgcHJvdmVuKCl7cmV0dXJuIHRoaXMuYWNrZWQucmVkdWNlKCh0LGUpPT50K2Uuc2l6ZSwwKSouOH1nZXQgc3BlZWQoKXtyZXR1cm4gTWF0aC5taW4odGhpcy5rYnBzLHRoaXMuY2FwKX1nZXQgbGV2ZWwoKXtsZXQgdD10aGlzLnNlbmRlcjtyZXR1cm4gdC5jYXJyaWVzKCJmYWNlIik/ImZhY2UiOnQuY2Fycmllcygidm9pY2UiKT8idm9pY2UiOnQuY2FycmllcygiYnJlYXRoIik/ImJyZWF0aCI6dC5jYXJyaWVzKCJwdWxzZSIpPyJwdWxzZSI6Im5vbmUifWpvaW4oKXt0aGlzLmpvaW5lZD0hMCx0aGlzLnBhY2U9NDUwLHRoaXMuZmx5aW5nPVtdLHRoaXMuYWNrZWQ9W10sdGhpcy5wZW5kaW5nPVtdLHRoaXMudGVzdD1udWxsLHRoaXMuYXNraW5nPTAsdGhpcy5hc2tHYXA9NzAwLHRoaXMuZ3JhbnRlZD0wLHRoaXMucXVldWU9MCx0aGlzLmJhc2U9MS8wLHRoaXMuZmFpbGVkLmNsZWFyKCksdGhpcy5lYXN5PSEwLHRoaXMudXBBdD10aGlzLm5vdyx0aGlzLnRyaWVkPW51bGwsdGhpcy5rYnBzPXRoaXMuc2VuZGVyLm5lZWRzLmJyZWF0aCoxLjA1LHRoaXMuc2VuZGVyLnNldE5ldHdvcmsodGhpcy5zcGVlZCksdGhpcy5zZW5kZXIuYWdhaW4odGhpcy5ub3cpfWxlYXZlKCl7dGhpcy5qb2luZWQ9dGhpcy5nb25lPSExLHRoaXMuZmx5aW5nPVtdLHRoaXMucXVldWU9MH1hY2sodCxlPTApe3RoaXMuc2xhY2s9TWF0aC5tYXgoZSx0aGlzLnNsYWNrKi45KTtsZXQgcz10aGlzLmZseWluZy5maW5kSW5kZXgoYz0+Yy5zZXE9PT10KTtpZihzPDApcmV0dXJuO2xldCBpPXRoaXMubm93LSh0aGlzLmFja2VkLmF0KC0xKT8uYXQ/P3RoaXMubm93KSxuPXRoaXMuZmx5aW5nLnNwbGljZSgwLHMrMSkscj1uLmF0KC0xKS5hdCxhPU1hdGgubWF4KDAsdGhpcy5ub3ctci1lKTtpPjU1MDAmJnRoaXMuYmFja2xvZ2dlZCYmKHRoaXMuZ29uZT0hMCksdGhpcy5iZXN0PU1hdGgubWluKHRoaXMuYmVzdCsyLGEpO2xldCBsPXRoaXMudGVzdCxoPWwmJm4uZmluZChjPT5jLnNlcT09PWwuc2VxKTtpZihoKXt0aGlzLnRlc3Q9bnVsbDtsZXQgYz0oRHQrVWUpKjgqLjYvTWF0aC5tYXgoMSx0aGlzLm5vdy1oLmF0LWUtdGhpcy5iZXN0KTtpZihjPmwubmVlZCl7Zm9yKGxldCBkIG9mWy4uLnRoaXMuZmFpbGVkLmtleXMoKV0pZDxjJiYhdGhpcy5mYWlsZWQuZ2V0KGQpLnN1cmUmJih0aGlzLmZhaWxlZC5kZWxldGUoZCksdGhpcy5ncmFudGVkPU1hdGgubWF4KGQsdGhpcy5ncmFudGVkKSk7dGhpcy5hc2tHYXA9NzAwLHRoaXMuYXNrQXQ9dGhpcy5ub3csdGhpcy51cEF0PS0xLzAsdGhpcy5lYXN5PSEwLHRoaXMucGFjZT03MDB9ZWxzZSB0aGlzLmFza0dhcD1NYXRoLm1pbigxMmUzLHRoaXMuYXNrR2FwKjEuNSk7aWYoIXRoaXMuZ29uZSl7Zm9yKGxldCBkIG9mIG4pdGhpcy5hY2tlZC5wdXNoKHthdDp0aGlzLm5vdyxzaXplOmQuc2l6ZX0pO3RoaXMuYmFja2xvZ2dlZCYmPXRoaXMuZmx5aW5nLmxlbmd0aD4wLHRoaXMucXVldWU9MDtyZXR1cm59fWlmKHRoaXMuZ29uZSYmYTwxMjAwJiYhdGhpcy5mbHlpbmcuc29tZShjPT50aGlzLm5vdy1jLmF0PjEyMDApKXt0aGlzLmdvbmU9dGhpcy5iYWNrbG9nZ2VkPSExLHRoaXMuam9pbigpLHRoaXMucGFjZT0xMzAwO2ZvcihsZXQgYyBvZiBPYmplY3QudmFsdWVzKHRoaXMuc2VuZGVyLm5lZWRzKSljPnRoaXMuc2VuZGVyLm5lZWRzLmJyZWF0aCYmdGhpcy5mYWlsZWQuc2V0KGMse3dhaXQ6NmUzLHVudGlsOnRoaXMubm93KzE1ZTN9KTtyZXR1cm59dGhpcy5iYXNlPU1hdGgubWluKHRoaXMuYmFzZSsyLGEpLHRoaXMucXVldWU9YS10aGlzLmJhc2UsdGhpcy5lbXB0aWVkPSF0aGlzLmZseWluZy5sZW5ndGg7Zm9yKGxldCBjIG9mIG4pdGhpcy5hY2tlZC5wdXNoKHthdDp0aGlzLm5vdyxzaXplOmMuc2l6ZX0pO3RoaXMucXVldWU+NzAwJiZyPnRoaXMuc3F1ZWV6ZUF0JiZ0aGlzLnNxdWVlemUodGhpcy5hY2tlZC5yZWR1Y2UoKGMsZCk9PmMrKHRoaXMubm93LWQuYXQ8MjUwMD9kLnNpemU6MCksMCkqOC8yNTAwKSx0aGlzLmFja2VkPXRoaXMuYWNrZWQuZmlsdGVyKGM9PnRoaXMubm93LWMuYXQ8MjUwMCksdGhpcy5mbHlpbmcubGVuZ3RofHwodGhpcy5iYWNrbG9nZ2VkPSExKX1zcXVlZXplKHQpe2lmKHRoaXMuc2hhcmluZyl7dGhpcy5zaGFyaW5nPSExLHRoaXMuc3F1ZWV6ZUF0PXRoaXMubm93LHRoaXMudXBBdD10aGlzLm5vdyx0aGlzLnRyaWVkPW51bGwsdGhpcy5jcm93ZGVkPy4oKTtyZXR1cm59aWYodGhpcy5ub3ctdGhpcy52aWRlb0F0PDNlMylyZXR1cm47bGV0IGU9dGhpcy5rYnBzLHM9dGhpcy50cmllZCYmdGhpcy5ub3ctdGhpcy51cEF0PDllMzt0aGlzLnNxdWVlemVBdD10aGlzLm5vdyx0aGlzLmVhc3k9ITEsdGhpcy5iYWNrbG9nZ2VkPSEwLHRoaXMua2Jwcz1zP3RoaXMudHJpZWQuZnJvbTpNYXRoLm1heCgkZSxNYXRoLm1pbihlKi44LHQqLjg1KSk7bGV0IGk9cz90aGlzLnRyaWVkLm5lZWQ6dGhpcy5rYnBzO3RoaXMudHJpZWQ9bnVsbDtmb3IobGV0IG4gb2YgT2JqZWN0LnZhbHVlcyh0aGlzLnNlbmRlci5uZWVkcykpaWYobj49aSYmbjw9ZSl7bGV0IHI9TWF0aC5taW4oKHRoaXMuZmFpbGVkLmdldChuKT8ud2FpdD8/NmUzKSoyLDllNCk7dGhpcy5mYWlsZWQuc2V0KG4se3dhaXQ6cix1bnRpbDp0aGlzLm5vdytyLHN1cmU6cyYmdGhpcy5ncmFudGVkPj1ufSl9fXRpY2sodCl7aWYodGhpcy5ub3c9dCx0aGlzLmpvaW5lZCl7bGV0IGk9dGhpcy5mbHlpbmdbMF0sbj10aGlzLmJhY2tsb2coKTtuPih0LXRoaXMudXBBdDw0ZTM/ODAwOjE1MDApJiYoaS5hdD50aGlzLnNxdWVlemVBdHx8dC10aGlzLnNxdWVlemVBdD4zZTMpJiZ0aGlzLnNxdWVlemUodGhpcy5hY2tlZC5yZWR1Y2UoKGgsYyk9PmgrKHQtYy5hdDwyNTAwP2Muc2l6ZTowKSwwKSo4LzI1MDApO2xldCByPU1hdGgubWluKC4uLnRoaXMuZmFpbGVkLmtleXMoKSwxLzApLGE9dGhpcy5mYWlsZWQuZ2V0KHIpO2lmKGEmJnQ8YS51bnRpbCYmIWEuc3VyZSYmIXRoaXMudGVzdCYmIXRoaXMuZmx5aW5nLmxlbmd0aCYmdGhpcy5xdWV1ZTwzMDAmJnRoaXMuYWNrZWQubGVuZ3RoJiZ0LXRoaXMuc3F1ZWV6ZUF0PjUwMCYmdD50aGlzLmFza0F0K3RoaXMuYXNrR2FwJiYhdGhpcy5zaGFyaW5nKXJldHVybiB0aGlzLmFza2luZz1yLHRoaXMuYXNrQXQ9dCx0aGlzLmZsdXNoKCk7aWYodGhpcy5xdWV1ZTwzMDAmJm48MzAwJiZ0aGlzLmFja2VkLmxlbmd0aCYmdGhpcy5hY2tlZC5hdCgtMSkuYXQ+dGhpcy51cEF0JiZ0LU1hdGgubWF4KHRoaXMudXBBdCx0aGlzLnNxdWVlemVBdCk+KHRoaXMuZWFzeSYmdGhpcy5iYXNlPDExMDA/dGhpcy5wYWNlOjI1MDApKXtsZXQgaD1PYmplY3QudmFsdWVzKHRoaXMuc2VuZGVyLm5lZWRzKS5zb3J0KChjLGQpPT5jLWQpLmZpbmQoYz0+Yz50aGlzLmticHMpO2gmJnQ+KHRoaXMuZmFpbGVkLmdldChoKT8udW50aWw/PzApJiYodGhpcy50cmllZD17ZnJvbTp0aGlzLmticHMsbmVlZDpofSx0aGlzLmticHM9aCoxLjA1LHRoaXMudXBBdD10KX10aGlzLnNlbmRlci5zZXROZXR3b3JrKHRoaXMuc3BlZWQpfWVsc2UgdGhpcy5zZW5kZXIuc2V0TmV0d29yayh0aGlzLmNhcCk7aWYodGhpcy5qb2luZWQmJiF0aGlzLnBlbmRpbmcubGVuZ3RoJiYhdGhpcy5mbHlpbmcubGVuZ3RoJiZ0LXRoaXMuZmx1c2hlZEF0Pih0aGlzLmticHM8MT8zZTM6OTAwKSlyZXR1cm4gdGhpcy5mbHVzaCgpO2xldCBlPXRoaXMuc2VuZGVyLmNhcnJpZXMoInZvaWNlIik/MTkwOnRoaXMuc2VuZGVyLmNhcnJpZXMoImJyZWF0aCIpPzkwMDowO2lmKCF0aGlzLnBlbmRpbmcubGVuZ3RofHx0LXRoaXMuZmx1c2hlZEF0PGUmJiF0aGlzLnBlbmRpbmcuc29tZShpPT5pLmxheWVyPT09InN0YXR1cyIpKXJldHVybjtsZXQgcz10LXRoaXMudXBBdDwyNTAwJiZ0aGlzLmZseWluZy5yZWR1Y2UoKGksbik9Pmkrbi5zaXplLDApPk1hdGgubWF4KDkwMCx0aGlzLnByb3Zlbik7aWYodGhpcy5qb2luZWQmJnRoaXMuZmx5aW5nLmxlbmd0aCYmKHRoaXMuYmFja2xvZygpPjEyMDB8fHMpKXt0aGlzLnBlbmRpbmcuc29tZShuPT5uLmxheWVyPT09ImZhY2UiKSYmdGhpcy5zZW5kZXIuZmFjZS5mb3JnZXQoKTtsZXQgaT10aGlzLnBlbmRpbmcuZmlsdGVyKG49Pm4ubGF5ZXI9PT0icHVsc2UiKS5zbGljZSgtMSk7dGhpcy5wZW5kaW5nPVsuLi50aGlzLnBlbmRpbmcuZmlsdGVyKG49Pm4ubGF5ZXI9PT0ic3RhdHVzIikuc2xpY2UoLTEpLC4uLmldO3JldHVybn10aGlzLmZsdXNoKCl9Zmx1c2goKXt0aGlzLmZsdXNoZWRBdD10aGlzLm5vdyx0aGlzLnNlcT10aGlzLnNlcSsxJjY1NTM1O2xldCB0PVtoZSx0aGlzLnNlcT4+OCx0aGlzLnNlcSYyNTVdO2ZvcihsZXR7Ynl0ZXM6aX1vZiB0aGlzLnBlbmRpbmcpe2kubGVuZ3RoPjEyNz90LnB1c2goaS5sZW5ndGgmMTI3fDEyOCxpLmxlbmd0aD4+Nyk6dC5wdXNoKGkubGVuZ3RoKTtmb3IobGV0IG4gb2YgaSl0LnB1c2gobil9aWYodGhpcy5hc2tpbmcpe3QucHVzaChEdCYxMjd8MTI4LER0Pj43LEkuZW1wdHkpO2ZvcihsZXQgaT0xO2k8RHQ7aSsrKXQucHVzaChpKjczJjI1NSk7dGhpcy50ZXN0PXtzZXE6dGhpcy5zZXEsbmVlZDp0aGlzLmFza2luZ30sdGhpcy5hc2tpbmc9MH10aGlzLnBlbmRpbmc9W107bGV0IGU9VWludDhBcnJheS5mcm9tKHQpLHM9ZS5sZW5ndGgrVWU7dGhpcy5qb2luZWQmJih0aGlzLmZseWluZy5wdXNoKHtzZXE6dGhpcy5zZXEsYXQ6dGhpcy5ub3csc2l6ZTpzfSksdGhpcy5zZW50Qnl0ZXMrPXMsdGhpcy5yZWNlbnQucHVzaCh7YXQ6dGhpcy5ub3csc2l6ZTpzfSkpLHRoaXMucmVjZW50PXRoaXMucmVjZW50LmZpbHRlcihpPT50aGlzLm5vdy1pLmF0PDRlMyksdGhpcy50cmFuc21pdChlKX1nZXQgdXNpbmcoKXtyZXR1cm4gdGhpcy5yZWNlbnQuZmlsdGVyKHQ9PnRoaXMubm93LXQuYXQ8NGUzKS5yZWR1Y2UoKHQsZSk9PnQrZS5zaXplLDApKjgvNGUzfX07ZnVuY3Rpb24gQ3Qobyl7bGV0IHQ9W10sZT0zO2Zvcig7ZTxvLmxlbmd0aDspe2xldCBzPW9bZSsrXTtpZihzJjEyOCYmKHM9cyYxMjd8b1tlKytdPDw3KSxlK3M+by5sZW5ndGgpYnJlYWs7dC5wdXNoKG8uc3ViYXJyYXkoZSxlK3MpKSxlKz1zfXJldHVybntzZXE6b1sxXTw8OHxvWzJdLHBhY2tldHM6dH19dmFyIGplPShvLHQ9MCk9PlVpbnQ4QXJyYXkub2Yob2Usbz4+OCxvJjI1NSxNYXRoLm1pbigyNTUsTWF0aC5yb3VuZCh0LzgpKSksRmU9bz0+W29bMV08PDh8b1syXSwob1szXT8/MCkqOF07dmFyIHplPVsidnA4IiwiYXZjMS40MjAwMWYiXSx5dD1jbGFzc3tvbj0hMTtzZXE9MDt3YWl0aW5nPW5ldyBNYXA7c2VudD0wO2ticHM9MDtiaXRzPTE4MDtuPTA7c2luY2U9MDtjb25zdHJ1Y3Rvcih0LGUpe3RoaXMuc291cmNlPXQsdGhpcy5zZW5kPWV9c3RhdGljIGdldCBhYmxlKCl7cmV0dXJuISEoZ2xvYmFsVGhpcy5WaWRlb0VuY29kZXImJmdsb2JhbFRoaXMuVmlkZW9GcmFtZSl9c3RhcnQodCl7dGhpcy5iaXRzPU1hdGgubWluKDI2MCx0KSwhdGhpcy5vbiYmKHRoaXMub249ITAsdGhpcy53YWl0aW5nLmNsZWFyKCksdGhpcy5rZXk9ITAsdGhpcy5zaW5jZT1wZXJmb3JtYW5jZS5ub3coKSx0aGlzLnNlbnQ9MCx0aGlzLnRpbWVyPXNldEludGVydmFsKCgpPT50aGlzLnRha2UoKS5jYXRjaChlPT57Y29uc29sZS53YXJuKCJmaWxtIixlKSx0aGlzLnN0b3AoKX0pLDY2KSl9c3RvcCgpe3RoaXMub249ITEsY2xlYXJJbnRlcnZhbCh0aGlzLnRpbWVyKSx0aGlzLmVuY29kZXImJnRoaXMuZW5jb2Rlci5zdGF0ZSE9PSJjbG9zZWQiJiZ0aGlzLmVuY29kZXIuY2xvc2UoKSx0aGlzLmVuY29kZXI9bnVsbCx0aGlzLmticHM9MH1hc3luYyByZWFkeSh0LGUpe2xldCBzPWAke3R9eCR7ZX06JHtNYXRoLnJvdW5kKHRoaXMuYml0cy80MCl9YDtpZih0aGlzLmVuY29kZXImJnM9PT10aGlzLnNoYXBlKXJldHVybiEwO2lmKCF0aGlzLmNvZGVjKXtmb3IobGV0IGkgb2YgemUpaWYoYXdhaXQgVmlkZW9FbmNvZGVyLmlzQ29uZmlnU3VwcG9ydGVkKHRoaXMuc2V0dXAoaSx0LGUpKS50aGVuKG49Pm4uc3VwcG9ydGVkLCgpPT4hMSkpe3RoaXMuY29kZWM9aTticmVha319cmV0dXJuIXRoaXMuY29kZWN8fCF0aGlzLm9uPyExOih0aGlzLmVuY29kZXJ8fCh0aGlzLmVuY29kZXI9bmV3IFZpZGVvRW5jb2Rlcih7b3V0cHV0Omk9PnRoaXMub3V0KGkpLGVycm9yOmk9Pntjb25zb2xlLndhcm4oImZpbG0iLGkpLHRoaXMuZW5jb2Rlcj1udWxsfX0pKSx0aGlzLmVuY29kZXIuY29uZmlndXJlKHRoaXMuc2V0dXAodGhpcy5jb2RlYyx0LGUpKSx0aGlzLnNoYXBlPXMsdGhpcy5rZXk9ITAsITApfXNldHVwKHQsZSxzKXtyZXR1cm57Y29kZWM6dCx3aWR0aDplLGhlaWdodDpzLGJpdHJhdGU6dGhpcy5iaXRzKjFlMyxmcmFtZXJhdGU6MTUsbGF0ZW5jeU1vZGU6InJlYWx0aW1lIiwuLi50PT09InZwOCI/e306e2F2Yzp7Zm9ybWF0OiJhbm5leGIifX19fWFzeW5jIHRha2UoKXtpZih0aGlzLnRha2luZ3x8dGhpcy53YWl0aW5nLnNpemU+Nyl7dGhpcy53YWl0aW5nLnNpemU+NyYmKHRoaXMuaGVsZD0hMCk7cmV0dXJufWxldCB0PXRoaXMuc291cmNlKCksZT10Py52aWRlb1dpZHRofHx0Py53aWR0aCxzPXQ/LnZpZGVvSGVpZ2h0fHx0Py5oZWlnaHQ7aWYoISghZXx8IXN8fHQucmVhZHlTdGF0ZTwyKSl7dGhpcy50YWtpbmc9ITA7dHJ5e2xldCBpPTMyMC9NYXRoLm1heChlLHMpLG49TWF0aC5yb3VuZChlKmkvMikqMixyPU1hdGgucm91bmQocyppLzIpKjI7aWYoIWF3YWl0IHRoaXMucmVhZHkobixyKXx8IXRoaXMuZW5jb2RlcilyZXR1cm47dGhpcy5jYW52YXM/Pz1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJjYW52YXMiKSwodGhpcy5jYW52YXMud2lkdGghPT1ufHx0aGlzLmNhbnZhcy5oZWlnaHQhPT1yKSYmKHRoaXMuY2FudmFzLndpZHRoPW4sdGhpcy5jYW52YXMuaGVpZ2h0PXIpLHRoaXMuY2FudmFzLmdldENvbnRleHQoIjJkIix7YWxwaGE6ITF9KS5kcmF3SW1hZ2UodCwwLDAsbixyKTtsZXQgYT1uZXcgVmlkZW9GcmFtZSh0aGlzLmNhbnZhcyx7dGltZXN0YW1wOk1hdGgucm91bmQocGVyZm9ybWFuY2Uubm93KCkqMWUzKX0pO3RoaXMuZW5jb2Rlci5lbmNvZGUoYSx7a2V5RnJhbWU6dGhpcy5rZXl8fHRoaXMubiU5MD09PTB9KSx0aGlzLmtleT0hMSx0aGlzLm4rKyxhLmNsb3NlKCl9ZmluYWxseXt0aGlzLnRha2luZz0hMX19fW91dCh0KXtsZXQgZT1uZXcgVWludDhBcnJheSh0LmJ5dGVMZW5ndGgpO3QuY29weVRvKGUpLHRoaXMuc2VxPXRoaXMuc2VxKzEmNjU1MzUsdGhpcy53YWl0aW5nLnNldCh0aGlzLnNlcSxwZXJmb3JtYW5jZS5ub3coKSk7bGV0IHM9TWF0aC5jZWlsKGUubGVuZ3RoLzE1ZTMpO2ZvcihsZXQgbj0wO248cztuKyspe2xldCByPWUuc3ViYXJyYXkobioxNWUzLChuKzEpKjE1ZTMpLGE9bmV3IFVpbnQ4QXJyYXkoNityLmxlbmd0aCk7YVswXT01LGFbMV09KHQudHlwZT09PSJrZXkiPzE6MCl8KHRoaXMuY29kZWM9PT0idnA4Ij8wOjIpLGFbMl09dGhpcy5zZXE+PjgsYVszXT10aGlzLnNlcSYyNTUsYVs0XT1uLGFbNV09cyxhLnNldChyLDYpLHRoaXMuc2VuZChhKSx0aGlzLnNlbnQrPWEubGVuZ3RofWxldCBpPXBlcmZvcm1hbmNlLm5vdygpO2ktdGhpcy5zaW5jZT4yZTMmJih0aGlzLmticHM9dGhpcy5zZW50KjgvKGktdGhpcy5zaW5jZSksdGhpcy5zZW50PTAsdGhpcy5zaW5jZT1pKX1nb3QodCl7bGV0IGU9dFsxXTw8OHx0WzJdO2ZvcihsZXQgcyBvZiB0aGlzLndhaXRpbmcua2V5cygpKWlmKHRoaXMud2FpdGluZy5kZWxldGUocykscz09PWUpYnJlYWt9fSxPdD1jbGFzc3twYXJ0cz1bXTtzZXE9LTE7d2FudD0hMDtjb25zdHJ1Y3Rvcih0LGUpe3RoaXMuc2VuZD10LHRoaXMuc2hvdz1lfXRha2UodCl7bGV0IGU9dFsyXTw8OHx0WzNdLHM9ISEodFsxXSYxKSxpPXplW3RbMV0mMj8xOjBdO2lmKGUhPT10aGlzLnNlcSYmKHRoaXMucGFydHM9W10sdGhpcy5zZXE9ZSksdGhpcy5wYXJ0cy5wdXNoKHQuc3ViYXJyYXkoNikpLHRoaXMucGFydHMubGVuZ3RoPHRbNV18fCh0aGlzLnNlbmQoVWludDhBcnJheS5vZig2LHRbMl0sdFszXSkpLCFnbG9iYWxUaGlzLlZpZGVvRGVjb2Rlcnx8dGhpcy53YW50JiYhcykpcmV0dXJuO2lmKCF0aGlzLmRlY29kZXJ8fHRoaXMuZGVjb2Rlci5zdGF0ZT09PSJjbG9zZWQifHx0aGlzLmNvZGVjIT09aSl7aWYoIXMpe3RoaXMud2FudD0hMDtyZXR1cm59dGhpcy5jb2RlYz1pLHRoaXMuZGVjb2Rlcj1uZXcgVmlkZW9EZWNvZGVyKHtvdXRwdXQ6YT0+dGhpcy5kcmF3KGEpLGVycm9yOmE9Pntjb25zb2xlLndhcm4oImZpbG0iLGEpLHRoaXMud2FudD0hMCx0aGlzLmRlY29kZXI9bnVsbH19KSx0aGlzLmRlY29kZXIuY29uZmlndXJlKHtjb2RlYzppLG9wdGltaXplRm9yTGF0ZW5jeTohMH0pfXRoaXMud2FudD0hMTtsZXQgbj1uZXcgVWludDhBcnJheSh0aGlzLnBhcnRzLnJlZHVjZSgoYSxsKT0+YStsLmxlbmd0aCwwKSkscj0wO2ZvcihsZXQgYSBvZiB0aGlzLnBhcnRzKW4uc2V0KGEscikscis9YS5sZW5ndGg7dGhpcy5kZWNvZGVyLmRlY29kZShuZXcgRW5jb2RlZFZpZGVvQ2h1bmsoe3R5cGU6cz8ia2V5IjoiZGVsdGEiLHRpbWVzdGFtcDpNYXRoLnJvdW5kKHBlcmZvcm1hbmNlLm5vdygpKjFlMyksZGF0YTpufSkpfWRyYXcodCl7bGV0IGU9dC5kaXNwbGF5V2lkdGgscz10LmRpc3BsYXlIZWlnaHQ7dGhpcy5jYW52YXN8fCh0aGlzLmNhbnZhcz1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJjYW52YXMiKSx0aGlzLmNhbnZhcy53aWR0aD1lLHRoaXMuY2FudmFzLmhlaWdodD1zLHRoaXMuY3R4PXRoaXMuY2FudmFzLmdldENvbnRleHQoIjJkIix7YWxwaGE6ITF9KSx0aGlzLnN0cmVhbT10aGlzLmNhbnZhcy5jYXB0dXJlU3RyZWFtKCkpLCh0aGlzLmNhbnZhcy53aWR0aCE9PWV8fHRoaXMuY2FudmFzLmhlaWdodCE9PXMpJiYodGhpcy5jYW52YXMud2lkdGg9ZSx0aGlzLmNhbnZhcy5oZWlnaHQ9cyksdGhpcy5jdHguZHJhd0ltYWdlKHQsMCwwKSx0LmNsb3NlKCksdGhpcy5zaG93KHRoaXMuc3RyZWFtKX1jbG9zZSgpe3RoaXMuZGVjb2RlciYmdGhpcy5kZWNvZGVyLnN0YXRlIT09ImNsb3NlZCImJnRoaXMuZGVjb2Rlci5jbG9zZSgpLHRoaXMuZGVjb2Rlcj1udWxsLHRoaXMud2FudD0hMCx0aGlzLnN0cmVhbT10aGlzLmNhbnZhcz1udWxsfX07dmFyIHJlPVtbMCw4LjI2Miw0LjQ4Ml0sWzMuNTI0LDguMDA2LDMuNzI5XSxbNi4yNzksNi42MTUsMS40MjZdLFs3LjU1Niw0LjEwNywtLjk5Ml0sWzcuNjY0LC42NzMsLTIuNDM2XSxbNy4yNzEsLTIuODkxLC0yLjI1Ml0sWzUuOTQxLC02LjIyNCwtLjYzMV0sWzQuMDY5LC03Ljk5MywxLjkyNV0sWzIuMzA5LC04Ljk3NCwzLjYwOV0sWzAsLTkuNDAzLDQuMjY0XSxbLTIuMzA5LC04Ljk3NCwzLjYwOV0sWy00LjA2OSwtNy45OTMsMS45MjVdLFstNS45NDEsLTYuMjI0LC0uNjMxXSxbLTcuMjcxLC0yLjg5MSwtMi4yNTJdLFstNy42NjQsLjY3MywtMi40MzZdLFstNy41NTYsNC4xMDcsLS45OTJdLFstNi4yNzksNi42MTUsMS40MjZdLFstMy41MjQsOC4wMDYsMy43MjldLFstMi40NTYsLTQuMzQzLDQuMjg0XSxbLTEuOTE1LC0zLjgwMyw1LjAyOV0sWy0uNzExLC0zLjMyOSw1Ljg3N10sWzAsLTMuNDA2LDUuOThdLFsuNzExLC0zLjMyOSw1Ljg3N10sWzEuOTE1LC0zLjgwMyw1LjAyOV0sWzIuNDU2LC00LjM0Myw0LjI4NF0sWzEuODM5LC00LjgyOSw0LjgyNF0sWy43LC01LjI5Miw1LjQ0OF0sWzAsLTUuMzY1LDUuNTM1XSxbLS43LC01LjI5Miw1LjQ0OF0sWy0xLjgzOSwtNC44MjksNC44MjRdLFstMi4xNTMsLTQuMjc2LDQuMDM4XSxbLTEuNDY5LC00LjAzNiw0LjYwNV0sWy0uNTMzLC0zLjk5Myw1LjEzOF0sWzAsLTMuOTk0LDUuMjE5XSxbLjUzMywtMy45OTMsNS4xMzhdLFsxLjQ2OSwtNC4wMzYsNC42MDVdLFsyLjE1MywtNC4yNzYsNC4wMzhdLFsxLjUzNywtNC40MjMsNC43NDVdLFsuNTgzLC00LjUxOCw1LjM0XSxbMCwtNC41NDIsNS40MDVdLFstLjU4MywtNC41MTgsNS4zNF0sWy0xLjUzNywtNC40MjMsNC43NDVdLFstNC40NDYsMi42NjQsMy4xNzNdLFstNC4wMTgsMi44NTcsMy40ODNdLFstMy4xNzcsMi45NjQsMy44NzddLFstMi4yODgsMi44ODcsMy43NzVdLFstMS44NTYsMi41ODUsMy43NThdLFstMi4yODgsMi4zOTksMy42OThdLFstMy4xNzcsMi4yOTQsMy43NzZdLFstNC4wMTgsMi40ODQsMy40NDFdLFs0LjQ0NiwyLjY2NCwzLjE3M10sWzQuMDE4LDIuODU3LDMuNDgzXSxbMy4xNzcsMi45NjQsMy44NzddLFsyLjI4OCwyLjg4NywzLjc3NV0sWzEuODU2LDIuNTg1LDMuNzU4XSxbMi4yODgsMi4zOTksMy42OThdLFszLjE3NywyLjI5NCwzLjc3Nl0sWzQuMDE4LDIuNDg0LDMuNDQxXSxbLTUuNzIxLDQuMjU1LDIuODMxXSxbLTQuOTg2LDQuODAyLDMuNzUyXSxbLTMuOTg3LDUuMTA5LDQuNDY2XSxbLTIuNzYsNS4xMDEsNS4wMTZdLFstMS4zOTYsNS4wMTIsNS4zMTZdLFs1LjcyMSw0LjI1NSwyLjgzMV0sWzQuOTg2LDQuODAyLDMuNzUyXSxbMy45ODcsNS4xMDksNC40NjZdLFsyLjc2LDUuMTAxLDUuMDE2XSxbMS4zOTYsNS4wMTIsNS4zMTZdLFswLDIuNDczLDUuNzg5XSxbMCwxLjA1OSw2Ljc3NV0sWzAsLS40NjMsNy41ODddLFswLC0yLjA4OSw2LjA1OF0sWy0xLjc4NiwtLjk3OCw0Ljg1XSxbMS43ODYsLS45NzgsNC44NV0sWy0zLjE2NCwyLjYyNywzLjY0Nl0sWzMuMTY0LDIuNjI3LDMuNjQ2XV07dmFyIHZzPVtbNjAwLDUyMDBdLFs2ZTMsODIwMF0sWzEwMjAwLDE0NjAwXSxbMzE1MDAsMzYyMDBdLFszNzIwMCw0MWUzXSxbNTUyMDAsNTg2MDBdXSx4cz1bWzQyMDAsNjYwMCwuNV0sWzgzMDAsMTA2MDAsMV0sWzE0ZTMsMTZlMywuNDVdLFs0MDIwMCw0MzUwMCwuN10sWzU0MjAwLDZlNCwuNzVdXSxNcz1bWzE0MDAsMTkwMCwuOF0sWzMzMDAsMzcwMCwuNl0sWzdlMyw3NjAwLC45XSxbMTE4MDAsMTIzMDAsLjddLFszMzIwMCwzMzgwMCwuOV0sWzM4NjAwLDM5MTAwLC43XSxbNTQzMDAsNTVlMywxXV0sQXM9W1syMzAwLDM1MDBdLFsxMjYwMCwxNGUzXSxbMzQ0MDAsMzU4MDBdLFszOTQwMCw0MDQwMF1dLFRzPVs5MDAsMzkwMCw2OTAwLDk5MDAsMTI5MDAsMTU4MDAsMTkyMDAsMjI5MDAsMjMyNTAsMjcxMDAsMzA2MDAsMzM5MDAsMzdlMyw0MDcwMCw0MjkwMCw1NDYwMCw1NzQwMCw1OWUzXSxsZT1bNDM4MDAsNTM2MDBdLGJ0PW89PihvPU1hdGgubWF4KDAsTWF0aC5taW4oMSxvKSksbypvKigzLTIqbykpLGZlPShvLFt0LGVdLHM9MjUwKT0+YnQoKG8tdCkvcykqYnQoKGUtbykvcyksY2U9KG8sdCxlKT0+TWF0aC5taW4oMSx0LnJlZHVjZSgocyxpKT0+cytmZShvLGksZSkqKGlbMl0/PzEpLDApKSxzdD0obyx0KT0+TWF0aC5zaW4oby8xNzAwK3QpKi41K01hdGguc2luKG8vMjkwMCt0KjIuMykqLjM1K01hdGguc2luKG8vODMwK3QqNC4xKSouMTUsJD0obyx0KT0+RltvXVswXSt0LEVzPXtbJCgibGlwc091dCIsNyldOi43NSxbJCgibGlwc091dCIsOCldOjEsWyQoImxpcHNPdXQiLDkpXToxLFskKCJsaXBzT3V0IiwxMCldOjEsWyQoImxpcHNPdXQiLDExKV06Ljc1LFskKCJsaXBzSW4iLDcpXTouOCxbJCgibGlwc0luIiw4KV06MSxbJCgibGlwc0luIiw5KV06MSxbJCgibGlwc0luIiwxMCldOjEsWyQoImxpcHNJbiIsMTEpXTouOCxbJCgib3V0bGluZSIsOSldOi45NSxbJCgib3V0bGluZSIsOCldOi45LFskKCJvdXRsaW5lIiwxMCldOi45LFskKCJvdXRsaW5lIiw3KV06LjY1LFskKCJvdXRsaW5lIiwxMSldOi42NSxbJCgib3V0bGluZSIsNildOi4zLFskKCJvdXRsaW5lIiwxMildOi4zfTtmdW5jdGlvbiBCZShvKXtsZXQgdD1jZShvLHZzLDEyMCksZT1NYXRoLm1pbigxLC4xNitjZShvLHhzLDQ1MCkpLHM9Y2UobyxNcywxNjApLGk9TWF0aC5zaW4oby81OCkqLjUrTWF0aC5zaW4oby85MSsxKSouMzUrTWF0aC5zaW4oby8zNysyKSouMjUsbj1mZShvLFs4NTAwLDEwMjAwXSwyMDApKiguNTUrLjM1Kk1hdGguc2luKG8vNjIpKSxyPU1hdGgubWF4KHQqTWF0aC5tYXgoMCwuNDIraSouNjIpLG4pLGE9dCpNYXRoLm1heCgwLE1hdGguc2luKG8vMTQzKy43KSkqLjgqKDEtZSouNyksbD0wO2ZvcihsZXQgeSBvZiBUcylsPU1hdGgubWF4KGwsYnQoMS1NYXRoLmFicyhvLXkpLzExNSkqMS4xNSk7bD1NYXRoLm1pbigxLGwpO2xldCBoPUFzLnJlZHVjZSgoeSx2KT0+eStmZShvLHYpKk1hdGguc2luKChvLXZbMF0pLzExOCksMCksYz0uMzUrLjY1KnQsZD0uMTcqc3QobywxKSpjKy4wNSplLGY9LjA3KnN0KG8sNSkqYytoKi4wODUtbiouMSx1PS4wNipzdChvLDkpKmMrZSouMDQ1LHA9YnQoKG8tKGxlWzBdLTcwMCkpLzkwMCkrYnQoKGxlWzFdKzcwMC1vKS85MDApKihvPmxlWzFdPzE6MCksZz1uZXcgRmxvYXQzMkFycmF5KHoqMiksdz1bWyJleWVBIiwtMV0sWyJleWVCIiwxXV07Zm9yKGxldCB5PTA7eTx6O3krKyl7bGV0W3YsayxNXT1yZVt5XTtpZihrLT0oRXNbeV0/PzApKnIqMS45LHk+PUYubGlwc091dFswXSYmeTxGLmxpcHNJblsxXSl7bGV0IEU9TWF0aC5taW4oMSxNYXRoLmFicyh2KS8yLjQpLGo9TWF0aC5zaWduKHYpO3YrPWoqRSooZSouODUtYSouOTUtciouMTUpLGsrPUUqKjIqZSouNzUtKDEtRSkqZSouMTIsTSs9YSouNX15Pj1GLmJyb3dBWzBdJiZ5PEYuYnJvd0JbMV0mJihrKz1zKi43NStlKi4wOCk7Zm9yKGxldFtFXW9mIHcpe2xldFtqXT1GW0VdLEs9eS1qO0s+PTEmJks8PTMmJihrKz0ocmVbaisoSz09PTE/NzpLPT09Mj82OjUpXVsxXS1rKSpNYXRoLm1pbigxLGwrZSouMjIpK3MqLjEyKSxLPj01JiZLPD03JiYoays9ZSouMTQqKDEtbCkpfXk+PUYuaXJpc1swXSYmKHYrPS4xMipzdChvLDMpKigxLXQqLjUpLGsrPS4wNSpzdChvLDcpKTtsZXQgTz12Kk1hdGguY29zKGQpK00qTWF0aC5zaW4oZCksVT0tdipNYXRoLnNpbihkKStNKk1hdGguY29zKGQpLFM9aypNYXRoLmNvcyhmKStVKk1hdGguc2luKGYpO1U9LWsqTWF0aC5zaW4oZikrVSpNYXRoLmNvcyhmKTtsZXQgUj1PKk1hdGguY29zKHUpLVMqTWF0aC5zaW4odSksVz1PKk1hdGguc2luKHUpK1MqTWF0aC5jb3ModSksUD02MC8oNjAtVSk7Z1t5KjJdPS42NjcrUiouMDIxNSpQKy4wMTIqc3QobywxMikqYytwKi4zNCxnW3kqMisxXT0uNDItVyouMDIxNSpQKy4wMDYqc3QobywxNSkqYytwKi4wNX1yZXR1cm57cG9pbnRzOmcsdGFsa2luZzp0Pi4zfX12YXIgSXM9QmUoMTVlMykucG9pbnRzLFNzPXtub25lOiJubyBoYWlyIix3cmFwOiJoZWFkd3JhcCIsc2hvcnQ6InNob3J0IGhhaXIiLGxvbmc6ImxvbmcgaGFpciJ9O2Z1bmN0aW9uIFZlKG8sdCxlKXtsZXQgcz17fSxpPSIiLG49KGEsbCk9PnthLnR5cGU9ImJ1dHRvbiIsYS5vbmNsaWNrPWx9O2ZvcihsZXQgYSBvZiBEZSl7bGV0IGw9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiYnV0dG9uIiksaD1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJjYW52YXMiKTtsLmNsYXNzTmFtZT0iaGVhZCIsbC5kYXRhc2V0LmhhaXI9YSxoLndpZHRoPWguaGVpZ2h0PTE2OCxsLmFwcGVuZChoKSxsLnNldEF0dHJpYnV0ZSgiYXJpYS1sYWJlbCIsU3NbYV0/P2EpLG4obCwoKT0+ZSh7aGFpcjphfSkpLG8uYXBwZW5kKGwpfXd0LmZvckVhY2goKGEsbCk9PntsZXQgaD1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJidXR0b24iKTtoLmNsYXNzTmFtZT0idG9uZSIsaC5zdHlsZS5iYWNrZ3JvdW5kPWEsaC5kYXRhc2V0LnNraW49bCxoLnNldEF0dHJpYnV0ZSgiYXJpYS1sYWJlbCIsYHNraW4gJHtsKzF9IG9mICR7d3QubGVuZ3RofWApLG4oaCwoKT0+ZSh7c2tpbjpsfSkpLHQuYXBwZW5kKGgpfSk7bGV0IHI9WyJnbGFzc2VzIiwiYmVhcmQiXS5tYXAoYT0+e2xldCBsPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImJ1dHRvbiIpO3JldHVybiBsLmNsYXNzTmFtZT0iY2hpcCIsbC5kYXRhc2V0LnBhcnQ9YSxsLnRleHRDb250ZW50PWEsbihsLCgpPT5lKHtbYV06IXNbYV19KSksdC5hcHBlbmQobCksbH0pO3JldHVybiBhPT57cz1hO2ZvcihsZXQgaCBvZiBvLmNoaWxkcmVuKWguc2V0QXR0cmlidXRlKCJhcmlhLXByZXNzZWQiLGguZGF0YXNldC5oYWlyPT09cy5oYWlyKTtmb3IobGV0IGggb2YgdC5xdWVyeVNlbGVjdG9yQWxsKCIudG9uZSIpKWguc2V0QXR0cmlidXRlKCJhcmlhLXByZXNzZWQiLE51bWJlcihoLmRhdGFzZXQuc2tpbik9PT1zLnNraW4pO2ZvcihsZXQgaCBvZiByKWguc2V0QXR0cmlidXRlKCJhcmlhLXByZXNzZWQiLCEhc1toLmRhdGFzZXQucGFydF0pO2xldCBsPUpTT04uc3RyaW5naWZ5KFtzLnNraW4scy5nbGFzc2VzLHMuYmVhcmRdKTtpZihsIT09aSl7aT1sO2ZvcihsZXQgaCBvZiBvLmNoaWxkcmVuKXtsZXQgYz1uZXcgVih7Li4ucyxoYWlyOmguZGF0YXNldC5oYWlyfSksZD1oLmZpcnN0Q2hpbGQuZ2V0Q29udGV4dCgiMmQiKTtjLnVwZGF0ZSh7bGV2ZWw6ImZhY2UiLGZhY2U6SXMsYnJlYXRoOm51bGwsYmVhdDpudWxsLGhlYXJ0S25vd246ITF9LDVlMyksZC5zZXRUcmFuc2Zvcm0oMSwwLDAsMSwwLDApLGQuY2xlYXJSZWN0KDAsMCwxNjgsMTY4KSxkLnNldFRyYW5zZm9ybSgxLjEyLDAsMCwxLjEyLC05LC0zNiksYy5kcmF3KGQsMTY2LDI0Nil9fX19dmFyIFB0PXtmYWNlOjEzMDAsdm9pY2U6MTUwMCxicmVhdGg6MjkwMCxwdWxzZTo0NTAwfSxEcz0zODAwLEhlPTEwNTAwLE50PWNsYXNze2l0ZW1zPVtdO2RlbGF5PTA7cGxheVQ9LTEvMDtuZXdlc3Q9LTEvMDthZGQodCxlKXt0aGlzLml0ZW1zLnB1c2goe3QsdmFsdWU6ZX0pLHRoaXMubmV3ZXN0PU1hdGgubWF4KHRoaXMubmV3ZXN0LHQpfWFycml2ZWQodCxlKXt0aGlzLmRlbGF5PU1hdGgubWF4KGUtdCs0MCx0aGlzLmRlbGF5Ki45ODUpfWNsZWFyKCl7dGhpcy5pdGVtcz1bXSx0aGlzLmRlbGF5PTB9YWR2YW5jZSh0KXtmb3IodGhpcy5wbGF5VD1NYXRoLm1heCh0aGlzLnBsYXlULHQtdGhpcy5kZWxheSk7dGhpcy5pdGVtcy5sZW5ndGg+MSYmdGhpcy5pdGVtc1sxXS50PD10aGlzLnBsYXlUOyl0aGlzLml0ZW1zLnNoaWZ0KCk7cmV0dXJuIHRoaXMucGxheVR9fSxXZT0xNTAwLHF0PWNsYXNze21zPTA7cmVjZW50PVtdO2Fycml2ZWQodCxlKXt0aGlzLnJlY2VudD10aGlzLnJlY2VudC5maWx0ZXIocz0+ZT49cy5ub3cmJmUtcy5ub3c8M2UzKSwhdGhpcy5yZWNlbnQubGVuZ3RoJiZ0PFdlJiYodGhpcy5tcz0wKSx0PFdlJiZ0aGlzLnJlY2VudC5wdXNoKHtsYXRlOnQsbm93OmV9KSx0aGlzLm1zPU1hdGgubWF4KHRoaXMubXMqLjk1LC4uLnRoaXMucmVjZW50Lm1hcChzPT5zLmxhdGUpKX19LFg9Y2xhc3N7ZGVjb2Rlcj1uZXcgY3Q7ZmFjZT1uZXcgTnQ7YnJlYXRoPW5ldyBOdDtiZWF0cz1bXTtoZWFyZD1bXTt2b2ljZUxhZz1uZXcgcXQ7dm9pY2VOZXdlc3Q9LTEvMDtwdWxzZURlbGF5PTA7cHVsc2VOZXdlc3Q9LTEvMDtmYWNlTGFnPW5ldyBxdDtvZmZzZXQ9MS8wO2xvdz0xLzA7bG93RnJvbT1udWxsO2ZhY2VBdD0wO2JyZWF0aEF0PTA7cHVsc2VBdD0wO2hlYXJkVD1udWxsO3ByZXNlbnQ9bnVsbDtzdGVhZHk9ITE7dGFsa2luZz0hMTtoZWFydEhpZGRlbj0hMTtwYWNrZXRzPTA7c2xvdz0hMTtzaG93bj0id2FpdGluZyI7YWNjZXB0KHQsZSl7bGV0IHM9dGhpcy5kZWNvZGVyLmRlY29kZSh0KTtpZighcylyZXR1cm47dGhpcy5wYWNrZXRzKyssdGhpcy5vZmZzZXQ9TWF0aC5taW4odGhpcy5vZmZzZXQsZS1zLnQpLHRoaXMubG93PU1hdGgubWluKHRoaXMubG93LGUtcy50KSx0aGlzLmxvd0Zyb20/Pz1lLChlPHRoaXMubG93RnJvbXx8ZS10aGlzLmxvd0Zyb20+MTJlMykmJih0aGlzLmxvdy10aGlzLm9mZnNldD4zZTMmJih0aGlzLm9mZnNldD10aGlzLmxvdyksdGhpcy5sb3c9MS8wLHRoaXMubG93RnJvbT1lKTtsZXQgaT1lLXRoaXMub2Zmc2V0O2lmKHMua2luZD09PUkuc3RhdHVzKXt0aGlzLmhlYXJ0SGlkZGVuPXMuaGVhcnRIaWRkZW4scy5wcmVzZW50IT09dGhpcy5wcmVzZW50JiZ0aGlzLnN0b3BFdmVyeXRoaW5nKCksdGhpcy5wcmVzZW50PXMucHJlc2VudCx0aGlzLnNsb3c9ITEscy5wcmVzZW50JiYodGhpcy5zZWVuVD10aGlzLmhlYXJkVD1NYXRoLm1heCh0aGlzLmhlYXJkVD8/MCxzLnQpKSx0aGlzLnNlZW5UPz89cy50O3JldHVybn1pZihzLmtpbmQ9PT1JLnZvaWNlKXt0aGlzLnZvaWNlTmV3ZXN0PXMudCtzLnBpZWNlcy5sZW5ndGgqSCx0aGlzLnZvaWNlTGFnLmFycml2ZWQoaS1zLnQrNjAsZSksdGhpcy5oZWFyZC5wdXNoKHt0OnMudCxwaWVjZXM6cy5waWVjZXN9KSx0aGlzLmhlYXJkLmxlbmd0aD41MCYmdGhpcy5oZWFyZC5zaGlmdCgpLHRoaXMuaGVhcmRUPU1hdGgubWF4KHRoaXMuaGVhcmRUPz8wLHMudCk7cmV0dXJufWlmKCEodGhpcy5wcmVzZW50PT09ITEmJnMudDw9dGhpcy5hd2F5VCkpaWYodGhpcy5wcmVzZW50PSEwLHRoaXMuc2VlblQ9cy50LHRoaXMuaGVhcmRUPU1hdGgubWF4KHRoaXMuaGVhcmRUPz8wLHMudCkscy5raW5kPT09SS5mYWNlKXtsZXQgbj1zLnQtKHMuZnJhbWVzLmxlbmd0aC0xKSpzLnN0ZXA7dGhpcy5mYWNlTGFnLmFycml2ZWQoaS0obi1zLnN0ZXApKzQwLGUpLHRoaXMuZmFjZS5kZWxheT10aGlzLmZhY2VMYWcubXMscy5mcmFtZXMuZm9yRWFjaCgocixhKT0+dGhpcy5mYWNlLmFkZChuK2Eqcy5zdGVwLHIpKSx0aGlzLnRhbGtpbmc9cy50YWxraW5nLHRoaXMuZmFjZUF0PWV9ZWxzZSBpZihzLmtpbmQ9PT1JLmJyZWF0aCl7bGV0IG49cy50LShzLnZhbHVlcy5sZW5ndGgtMSkqZnQ7dGhpcy5icmVhdGguYXJyaXZlZChuLWZ0LGkpLHMudmFsdWVzLmZvckVhY2goKHIsYSk9PnRoaXMuYnJlYXRoLmFkZChuK2EqZnQscikpLHRoaXMuc3RlYWR5PXMuc3RlYWR5LHRoaXMuYnJlYXRoQXQ9ZX1lbHNlIHMua2luZD09PUkucHVsc2UmJih0aGlzLmhlYXJ0SGlkZGVuPXMuaGVhcnRIaWRkZW4sdGhpcy5wdWxzZURlbGF5PU1hdGgubWF4KHRoaXMucHVsc2VEZWxheSouOSxpLShzLmJlYXRzWzBdPz9zLnQpKzYwKSx0aGlzLnB1bHNlQXQ9ZSx0aGlzLnB1bHNlTmV3ZXN0PXMudCx0aGlzLnNsb3c9cy5zbG93LHRoaXMuYmVhdHMucHVzaCguLi5zLmJlYXRzKSl9c3RvcEV2ZXJ5dGhpbmcoKXt0aGlzLmF3YXlUPXRoaXMuc2VlblQ/P3RoaXMuaGVhcmRUPz8wLHRoaXMuZmFjZS5jbGVhcigpLHRoaXMuYnJlYXRoLmNsZWFyKCksdGhpcy5iZWF0cz1bXSx0aGlzLnB1bHNlRGVsYXk9MCx0aGlzLnB1bHNlTmV3ZXN0PS0xLzAsdGhpcy5mYWNlLm5ld2VzdD10aGlzLmJyZWF0aC5uZXdlc3Q9LTEvMCx0aGlzLnN0ZWFkeT0hMSx0aGlzLnRhbGtpbmc9ITF9Z2V0IHZvaWNlRGVsYXkoKXtyZXR1cm4gdGhpcy52b2ljZUxhZy5tc310YWtlVm9pY2UodCl7bGV0IGU9dGhpcy5oZWFyZC5tYXAocz0+KHsuLi5zLHdhaXQ6cy50K3RoaXMudm9pY2VEZWxheS0odC10aGlzLm9mZnNldCl9KSk7cmV0dXJuIHRoaXMuaGVhcmQ9W10sZX1sb29rKHQpe2xldCBlPXQtdGhpcy5vZmZzZXQscz1sPT5lLWwsaT17ZmFjZTpzKHRoaXMuZmFjZS5uZXdlc3QpPFB0LmZhY2Usdm9pY2U6cyh0aGlzLnZvaWNlTmV3ZXN0KTxQdC52b2ljZSxicmVhdGg6cyh0aGlzLmJyZWF0aC5uZXdlc3QpPFB0LmJyZWF0aCxwdWxzZTpzKHRoaXMucHVsc2VOZXdlc3QpPCh0aGlzLnNsb3c/SGU6UHQucHVsc2UpfTt0aGlzLmZhY2UuZGVsYXk9aS52b2ljZT9NYXRoLm1heCh0aGlzLmZhY2VMYWcubXMsdGhpcy52b2ljZURlbGF5KTp0aGlzLmZhY2VMYWcubXM7bGV0IG49IndhaXRpbmciLHI9ITE7aWYodGhpcy5oZWFyZFQhPT1udWxsKXtuPXRoaXMucHJlc2VudD09PSExPyJhd2F5IjpzKHRoaXMuaGVhcmRUKT4odGhpcy5zbG93P0hlOkRzKT8ic2lsZW50IjppLmZhY2U/ImZhY2UiOmkuYnJlYXRoPyJicmVhdGgiOiJwdWxzZSI7bGV0IGw9e2ZhY2U6dGhpcy5mYWNlLm5ld2VzdCxicmVhdGg6dGhpcy5icmVhdGgubmV3ZXN0fVt0aGlzLnNob3duXSxoPW49PT0icHVsc2UifHxuPT09ImJyZWF0aCImJnRoaXMuc2hvd249PT0iZmFjZSIsYz0obj09PSJwdWxzZSI/dGhpcy5wdWxzZUF0OnRoaXMuYnJlYXRoQXQpLSh0aGlzLnNob3duPT09ImZhY2UiP3RoaXMuZmFjZUF0OnRoaXMuYnJlYXRoQXQpO2gmJmw+LTEvMCYmdGhpcy5oZWFyZFQtbDw5MDAmJmM8NzAwJiYobj10aGlzLnNob3duLHI9ITApLG49PT0icHVsc2UiJiZ0aGlzLnNsb3cmJnModGhpcy5oZWFyZFQpPjY1MDAmJihyPSEwKX10aGlzLnNob3duPW47bGV0IGE9bj09PSJhd2F5Inx8bj09PSJzaWxlbnQifHxuPT09IndhaXRpbmciO3JldHVybntsZXZlbDpuLGxheWVyczppLGhlbGQ6cixmYWNlOmF8fCFpLmZhY2U/bnVsbDpfZSh0aGlzLmZhY2UsZSksYnJlYXRoOmF8fCFpLmJyZWF0aHx8IXRoaXMuc3RlYWR5P251bGw6X2UodGhpcy5icmVhdGgsZSksYmVhdDphP251bGw6dGhpcy5iZWF0QWdlKGUpLGhlYXJ0S25vd246IWEmJiF0aGlzLmhlYXJ0SGlkZGVuJiZ0aGlzLmJlYXRzLmxlbmd0aD4wLHRhbGtpbmc6IWEmJmkuZmFjZSYmdGhpcy50YWxraW5nLHNlZW5BZ286dGhpcy5zZWVuVD09PXZvaWQgMD9udWxsOk1hdGgubWF4KDAscyh0aGlzLnNlZW5UKSksaGVhcmRBZ286dGhpcy5oZWFyZFQ9PT1udWxsP251bGw6TWF0aC5tYXgoMCxzKHRoaXMuaGVhcmRUKSl9fWJlYXRBZ2UodCl7bGV0IGU9dC10aGlzLnB1bHNlRGVsYXk7Zm9yKDt0aGlzLmJlYXRzLmxlbmd0aD4xJiZ0aGlzLmJlYXRzWzFdPD1lOyl0aGlzLmJlYXRzLnNoaWZ0KCk7bGV0IHM9ZS10aGlzLmJlYXRzWzBdO3JldHVybiBzPj0wJiZzPDI1MDA/czpudWxsfX0sZHQ9Y2xhc3N7c2luY2U9bnVsbDtkb25lPSExO2Vhc2UodCxlKXtyZXR1cm4gdGhpcy5kb25lfHx0LmxldmVsPT09IndhaXRpbmciP3Q6KHRoaXMuc2luY2U/Pz1lLHQubGV2ZWw9PT0iZmFjZSJ8fHQubGV2ZWw9PT0iYXdheSJ8fGUtdGhpcy5zaW5jZT4yNjAwPyh0aGlzLmRvbmU9ITAsdCk6ey4uLnQsbGV2ZWw6IndhaXRpbmciLG9wZW5pbmc6ITAsZmFjZTpudWxsLGJyZWF0aDpudWxsLGJlYXQ6bnVsbCxoZWFydEtub3duOiExfSl9fTtmdW5jdGlvbiBfZShvLHQpe2xldCBlPW8uYWR2YW5jZSh0KSxbcyxpXT1vLml0ZW1zO2lmKCFzKXJldHVybiBudWxsO2lmKCFpfHxlPD1zLnQpcmV0dXJuIHMudmFsdWU7bGV0IG49TWF0aC5taW4oMSwoZS1zLnQpLyhpLnQtcy50KSk7cmV0dXJuIHR5cGVvZiBzLnZhbHVlPT0ibnVtYmVyIj9zLnZhbHVlKyhpLnZhbHVlLXMudmFsdWUpKm46cy52YWx1ZS5tYXAoKHIsYSk9PnIrKGkudmFsdWVbYV0tcikqbil9dmFyIEplPXtsb2FkZXI6ImxvYWRlci5qcyIsbW9kZWw6ImZhY2UudGFzayIsd2FzbToiZmFjZS53YXNtIn07YXN5bmMgZnVuY3Rpb24gS2Uobyl7aWYobmF2aWdhdG9yLmNvbm5lY3Rpb24/LnNhdmVEYXRhKXJldHVybiExO3RyeXtmb3IobGV0IHQgb2ZbIndvcmtlci5qcyIsLi4uT2JqZWN0LnZhbHVlcyhKZSldKWF3YWl0KGF3YWl0IGZldGNoKGAvZmFjZS8ke3R9YCx7c2lnbmFsOm8scHJpb3JpdHk6ImxvdyJ9KSkuYXJyYXlCdWZmZXIoKTtyZXR1cm4hMH1jYXRjaHtyZXR1cm4hMX19dmFyIFJ0PWNsYXNze3N0YXRlPSJvZmYiO2dvdD17fTtldmVyeT02Njt0b29rPTYwO3JhdGU9MTA7dGltZXM9W107c3RvcHBlZD0hMDtjb25zdHJ1Y3Rvcih0LGUscz0oKT0+e30pe3RoaXMudmlkZW89dCx0aGlzLm9uRmFjZT1lLHRoaXMub25TdGF0ZT1zfXR1cm4odCl7dGhpcy5zdGF0ZSE9PXQmJih0aGlzLnN0YXRlPXQsdGhpcy5vblN0YXRlKHQpKX1hc3luYyBsb2FkKCl7aWYodGhpcy5zdGF0ZSE9PSJvZmYifHwhZ2xvYmFsVGhpcy5Xb3JrZXJ8fCFnbG9iYWxUaGlzLk9mZnNjcmVlbkNhbnZhc3x8IWdsb2JhbFRoaXMuY3JlYXRlSW1hZ2VCaXRtYXApcmV0dXJuO3RoaXMudHVybigibG9hZGluZyIpO2xldCB0PXRoaXMuZmV0Y2hpbmc9bmV3IEFib3J0Q29udHJvbGxlcjt0cnl7Zm9yKGxldFtzLGldb2YgT2JqZWN0LmVudHJpZXMoSmUpKXRoaXMuZ290W3NdPz89YXdhaXQoYXdhaXQgZmV0Y2goYC9mYWNlLyR7aX1gLHtzaWduYWw6dC5zaWduYWwscHJpb3JpdHk6ImxvdyJ9KS50aGVuKG49PntpZighbi5vayl0aHJvdyBuZXcgRXJyb3IoYCR7aX0gJHtuLnN0YXR1c31gKTtyZXR1cm4gbn0pKS5hcnJheUJ1ZmZlcigpfWNhdGNoKHMpe3RoaXMudHVybigib2ZmIikscy5uYW1lIT09IkFib3J0RXJyb3IiJiYoY29uc29sZS53YXJuKCJ0cmFja2VyIixzKSx0aGlzLnNvcnJ5PSh0aGlzLnNvcnJ5Pz8wKSsxKTtyZXR1cm59bGV0IGU9KHMsaSk9PlVSTC5jcmVhdGVPYmplY3RVUkwobmV3IEJsb2IoW3NdLHt0eXBlOml9KSk7dGhpcy53b3JrZXI9bmV3IFdvcmtlcigiL2ZhY2Uvd29ya2VyLmpzIix7dHlwZToibW9kdWxlIn0pLHRoaXMud29ya2VyLm9uZXJyb3I9cz0+e2NvbnNvbGUud2FybigidHJhY2tlciIscy5tZXNzYWdlKSx0aGlzLnR1cm4oImZhaWxlZCIpfSx0aGlzLndvcmtlci5vbm1lc3NhZ2U9KHtkYXRhOnN9KT0+e2lmKHMuZmFpbGVkKXtjb25zb2xlLndhcm4oInRyYWNrZXIiLHMuZmFpbGVkKSx0aGlzLmJ1c3k9ITEsKCsrdGhpcy5iYWQ+NXx8dGhpcy5zdGF0ZSE9PSJyZWFkeSIpJiZ0aGlzLnR1cm4oImZhaWxlZCIpO3JldHVybn1pZihzLnJlYWR5KXJldHVybiB0aGlzLmdvdD17fSx0aGlzLnR1cm4oInJlYWR5IiksdGhpcy5uZXh0KDApO2xldCBpPXBlcmZvcm1hbmNlLm5vdygpO3RoaXMuYnVzeT0hMSx0aGlzLmJhZD0wLHRoaXMudG9vaz10aGlzLnRvb2sqLjkrKGktdGhpcy5zZW50QXQpKi4xLHRoaXMudGltZXMucHVzaChpKSx0aGlzLnRpbWVzLmxlbmd0aD4xMiYmdGhpcy50aW1lcy5zaGlmdCgpLHRoaXMudGltZXMubGVuZ3RoPjUmJih0aGlzLnJhdGU9KHRoaXMudGltZXMubGVuZ3RoLTEpKjFlMy8oaS10aGlzLnRpbWVzWzBdKSksdGhpcy5zdG9wcGVkfHx0aGlzLm9uRmFjZShzLmF0LHMucG9pbnRzKSx0aGlzLm5leHQoTWF0aC5tYXgoNCx0aGlzLmV2ZXJ5LShpLXRoaXMuc2VudEF0KSkpfSx0aGlzLndvcmtlci5wb3N0TWVzc2FnZSh7c3RhcnQ6ITAsbG9hZGVyOmUodGhpcy5nb3QubG9hZGVyLCJ0ZXh0L2phdmFzY3JpcHQiKSx3YXNtOmUodGhpcy5nb3Qud2FzbSwiYXBwbGljYXRpb24vd2FzbSIpLG1vZGVsOm5ldyBVaW50OEFycmF5KHRoaXMuZ290Lm1vZGVsKX0pfXBhdXNlKCl7dGhpcy5zdGF0ZT09PSJsb2FkaW5nIiYmdGhpcy5mZXRjaGluZz8uYWJvcnQoKX1iYWQ9MDtzdGFtcD0wO3NlZW49LTE7c3RhcnQoKXt0aGlzLnN0b3BwZWQ9ITEsdGhpcy50aW1lcz1bXSx0aGlzLm5leHQoMCl9c3RvcCgpe3RoaXMuc3RvcHBlZD0hMH1uZXh0KHQpe2NsZWFyVGltZW91dCh0aGlzLnRpbWVyKSx0aGlzLnN0YXRlPT09InJlYWR5IiYmIXRoaXMuc3RvcHBlZCYmKHRoaXMudGltZXI9c2V0VGltZW91dCgoKT0+dGhpcy50YWtlKCksdCkpfWFzeW5jIHRha2UoKXtsZXQgdD10aGlzLnZpZGVvO2lmKHRoaXMuYnVzeXx8dGhpcy5zdG9wcGVkKXJldHVybjtpZih0LnJlYWR5U3RhdGU8Mnx8IXQudmlkZW9XaWR0aHx8dC5jdXJyZW50VGltZT09PXRoaXMuc2VlbilyZXR1cm4gdGhpcy5uZXh0KDMwKTt0aGlzLnNlZW49dC5jdXJyZW50VGltZSx0aGlzLmJ1c3k9ITAsdGhpcy5zZW50QXQ9cGVyZm9ybWFuY2Uubm93KCk7bGV0IGU9RGF0ZS5ub3coKTt0cnl7bGV0IHM9TWF0aC5taW4oMSw0ODAvTWF0aC5tYXgodC52aWRlb1dpZHRoLHQudmlkZW9IZWlnaHQpKSxpPWF3YWl0IGNyZWF0ZUltYWdlQml0bWFwKHQse3Jlc2l6ZVdpZHRoOk1hdGgucm91bmQodC52aWRlb1dpZHRoKnMpLHJlc2l6ZUhlaWdodDpNYXRoLnJvdW5kKHQudmlkZW9IZWlnaHQqcyl9KS5jYXRjaCgoKT0+Y3JlYXRlSW1hZ2VCaXRtYXAodCkpO3RoaXMuc3RhbXA9TWF0aC5tYXgodGhpcy5zdGFtcCsxLE1hdGgucm91bmQodGhpcy5zZW50QXQpKSx0aGlzLndvcmtlci5wb3N0TWVzc2FnZSh7aW1hZ2U6aSxhdDplLHN0YW1wOnRoaXMuc3RhbXB9LFtpXSl9Y2F0Y2h7dGhpcy5idXN5PSExLHRoaXMubmV4dCgyMDApfX19O3ZhciBZZT17aWNlU2VydmVyczpbe3VybHM6InN0dW46c3R1bi5jbG91ZGZsYXJlLmNvbTozNDc4In1dfSxVdD05MCxHZT05MDAsTHM9W1sxMjAwLDExMF0sWzQ1MDAsMzMwXV0sQ3M9bz0+b1swXT09PTUmJm9bMV0mNCwkdD1jbGFzc3t3YW50ZWQ9ITA7Y2FwPTEvMDtsaW5lPSJmYWNlIjtzZW5kaW5nPSExO3Jlc3RVbnRpbD0wO3dhaXQ9NWUzO3N0YXJ0ZWRBdD0wO2JhZFNpbmNlPTA7c2Vlbj0hMTtrYnBzPTA7Y29uc3RydWN0b3IodCxlLHMsaSl7dGhpcy50cmFjaz10LHRoaXMuc2F5PWUsdGhpcy5wb3N0PWkscyYmeXQuYWJsZSYmKHRoaXMuZmlsbT1uZXcgeXQocyxpKSksdGhpcy50aW1lcj1zZXRJbnRlcnZhbCgoKT0+dGhpcy50aWNrKCksNTAwKX10cmlwcz1uZXcgTWFwO3R1cm49MDthbnN3ZXJzPTA7dHJpcCh0KXtyZXR1cm4gbmV3IFByb21pc2UoZT0+e2xldCBzPTZlNCsodGhpcy50dXJuPSh0aGlzLnR1cm4rMSklNWUzKSxpPWNyeXB0by5nZXRSYW5kb21WYWx1ZXMobmV3IFVpbnQ4QXJyYXkoNit0KSksbj1wZXJmb3JtYW5jZS5ub3coKTtpLnNldChbNSw0LHM+PjgscyYyNTUsMCwxXSk7bGV0IHI9bD0+e2NsZWFyVGltZW91dChhKSx0aGlzLnRyaXBzLmRlbGV0ZShzKSxlKGwpfSxhPXNldFRpbWVvdXQoKCk9PnIoMS8wKSwzZTMpO3RoaXMudHJpcHMuc2V0KHMsKCk9Pnt0aGlzLmFuc3dlcnMrKyxyKHBlcmZvcm1hbmNlLm5vdygpLW4pfSksdGhpcy5wb3N0KGkpfSl9Z290KHQpe2xldCBlPXRbMV08PDh8dFsyXSxzPXRoaXMudHJpcHMuZ2V0KGUpO3M/cygpOnRoaXMuZmlsbT8uZ290KHQpfWFzeW5jIHJvb215KCl7aWYoIXRoaXMucG9zdClyZXR1cm4hMDtsZXQgdD1hd2FpdCB0aGlzLnRyaXAoMik7aWYodD09PTEvMClyZXR1cm4hdGhpcy5hbnN3ZXJzO3RoaXMuc21hbGxzPVsuLi50aGlzLnNtYWxscz8/W10sdF0uc2xpY2UoLTMpO2xldCBlPU1hdGgubWluKC4uLnRoaXMuc21hbGxzKTtmb3IobGV0W3MsaV1vZiBMcylpZihhd2FpdCB0aGlzLnRyaXAocyktZT5pKXJldHVybiExO3JldHVybiEwfWJlZ2luKCl7cmV0dXJuIHRoaXMuY2xvc2UoKSx0aGlzLnJlc3RVbnRpbD0wLHRoaXMud2FpdD01ZTMsdGhpcy5nYXA9OTAwLHRoaXMuZWFnZXI9dGhpcy5wYXJrZWQ9ITAsdGhpcy5hcHBseSgpfWFzeW5jIHJldHJ5KCl7aWYodGhpcy5hc2tpbmcpcmV0dXJuO3RoaXMuYXNraW5nPSEwO2xldCB0PWF3YWl0IHRoaXMucm9vbXkoKTtpZih0aGlzLmFza2luZz0hMSwhKCF0aGlzLnBhcmtlZHx8ISh0aGlzLmVhZ2VyfHx0aGlzLmFsbG93ZWQpKSl7aWYodClyZXR1cm4gdGhpcy5vcGVuKCk7dGhpcy5lYWdlcj0hMSx0aGlzLnJlc3RVbnRpbD1EYXRlLm5vdygpK3RoaXMuZ2FwLHRoaXMuZ2FwPU1hdGgubWluKDllMyxNYXRoLm1heCgzZTMsdGhpcy5nYXAqMS4zKSl9fWFzeW5jIG9wZW4oKXt0aGlzLnN0YWxlPSExLHRoaXMuYnlSZWxheT0hMSx0aGlzLmNsb3NlKCk7bGV0IHQ9dGhpcy5wYz1uZXcgUlRDUGVlckNvbm5lY3Rpb24oWWUpO3RoaXMuZWFybHk9W10sdGhpcy50b3A9bnVsbCx0aGlzLnN0YXJ0ZWRBdD1EYXRlLm5vdygpLHRoaXMuYmFkU2luY2U9MCx0aGlzLnNlZW49ITEsdGhpcy5zZW5kaW5nPSExLHRoaXMubGFzdD1udWxsLHQub25pY2VjYW5kaWRhdGU9KHtjYW5kaWRhdGU6c30pPT57cyYmdGhpcy5zYXkoe2NhbmRpZGF0ZTpzLnRvSlNPTigpfSl9LHQub25jb25uZWN0aW9uc3RhdGVjaGFuZ2U9KCk9Pnt0PT09dGhpcy5wYyYmKHQuY29ubmVjdGlvblN0YXRlPT09ImNvbm5lY3RlZCI/dGhpcy5saW5rZWQoKTp0LmNvbm5lY3Rpb25TdGF0ZT09PSJmYWlsZWQiJiYhdGhpcy5ieVJlbGF5JiYodGhpcy5maWxtP3RoaXMuZGV0b3VyKCk6dGhpcy5yZXN0KCkpKX07bGV0IGU9dC5hZGRUcmFuc2NlaXZlcih0aGlzLnRyYWNrLHtkaXJlY3Rpb246InNlbmRvbmx5IixzZW5kRW5jb2RpbmdzOlt7bWF4Qml0cmF0ZTpHZSoxZTMsbWF4RnJhbWVyYXRlOjI0fV19KTt0aGlzLm91dD1lLnNlbmRlcixhd2FpdCB0LnNldExvY2FsRGVzY3JpcHRpb24oKSx0PT09dGhpcy5wYyYmKHRoaXMuc2F5KHtzZHA6dC5sb2NhbERlc2NyaXB0aW9uLnRvSlNPTigpfSksdGhpcy50aWNrKCkpfWRldG91cigpe3RoaXMuYnlSZWxheXx8IXRoaXMuZmlsbXx8KHRoaXMuYnlSZWxheT0hMCx0aGlzLnNlbmRpbmc9ITEsdGhpcy50b3A9bnVsbCx0aGlzLnN0YXJ0ZWRBdD1EYXRlLm5vdygpLHRoaXMuYmFkU2luY2U9MCx0aGlzLmFwcGx5KCkpfWxpbmtlZCgpe3RoaXMuYnlSZWxheSYmKHRoaXMuZmlsbS5zdG9wKCksdGhpcy5ieVJlbGF5PSExLHRoaXMuc2VuZGluZz0hMSx0aGlzLnRvcD1udWxsLHRoaXMuYXBwbHkoKSl9cGFyaygpe3RoaXMuc2F5KHtnb25lOiEwfSksdGhpcy5jbG9zZSgpLHRoaXMucGFya2VkPSEwLHRoaXMuZWFnZXI9ITEsdGhpcy5nYXA9M2UzfWNsb3NlKCl7dGhpcy5wYXJrZWQ9ITEsdGhpcy5sb3dTaW5jZT0wLHRoaXMuZmlsbT8uc3RvcCgpLHRoaXMucGM/LmNsb3NlKCksdGhpcy5wYz1udWxsLHRoaXMuc2VuZGluZz0hMSx0aGlzLmticHM9MH1lbmQoKXtjbGVhckludGVydmFsKHRoaXMudGltZXIpLHRoaXMuY2xvc2UoKX1hc3luYyBoZWFyKHQpe2xldCBlPXRoaXMucGM7aWYoZSlpZih0LnNkcCl7YXdhaXQgZS5zZXRSZW1vdGVEZXNjcmlwdGlvbih0LnNkcCk7Zm9yKGxldCBzIG9mIHRoaXMuZWFybHkuc3BsaWNlKDApKWF3YWl0IGUuYWRkSWNlQ2FuZGlkYXRlKHMpfWVsc2UgdC5jYW5kaWRhdGU/ZS5yZW1vdGVEZXNjcmlwdGlvbj9hd2FpdCBlLmFkZEljZUNhbmRpZGF0ZSh0LmNhbmRpZGF0ZSkuY2F0Y2goKCk9Pnt9KTp0aGlzLmVhcmx5LnB1c2godC5jYW5kaWRhdGUpOiJzZWVpbmciaW4gdCYmKHRoaXMuc2Vlbj10LnNlZWluZyl9cmVzdCgpe2xldCB0PURhdGUubm93KCk7dDx0aGlzLnJlc3RVbnRpbHx8KHRoaXMucmVzdFVudGlsPXQrdGhpcy53YWl0LHRoaXMud2FpdD1NYXRoLm1pbih0aGlzLndhaXQqMiwzZTQpLHRoaXMuYmFkU2luY2U9MCx0aGlzLnN0YWxlPSEwLHRoaXMucGMmJnRoaXMuc2VuZGluZyYmIXRoaXMuYnlSZWxheT8odGhpcy5zYXkoe3BpY3R1cmU6ITF9KSx0aGlzLnBhcmsoKSk6dGhpcy5hcHBseSgpKX1nZXQgYWxsb3dlZCgpe3JldHVybiB0aGlzLndhbnRlZCYmdGhpcy5jYXA+PVV0JiZEYXRlLm5vdygpPj10aGlzLnJlc3RVbnRpbCYmdGhpcy5saW5lPT09ImZhY2UifWFzeW5jIGFwcGx5KCl7aWYodGhpcy5wYXJrZWQpe3RoaXMud2FudGVkJiZ0aGlzLmNhcD49VXQmJih0aGlzLmVhZ2VyfHx0aGlzLmFsbG93ZWQpJiZhd2FpdCB0aGlzLnJldHJ5KCk7cmV0dXJufWlmKCF0aGlzLnBjfHwhdGhpcy5vdXQpcmV0dXJuO2xldCB0PXRoaXMuc2VuZGluZz90aGlzLndhbnRlZCYmdGhpcy5jYXA+PVV0JiZEYXRlLm5vdygpPj10aGlzLnJlc3RVbnRpbDp0aGlzLmFsbG93ZWQsZT1NYXRoLnJvdW5kKE1hdGgubWluKEdlLHRoaXMuY2FwKSkqMWUzO2lmKCEodD09PXRoaXMuc2VuZGluZyYmZT09PXRoaXMudG9wKSl7aWYodCYmIXRoaXMuc2VuZGluZyYmdGhpcy5zdGFsZSYmIXRoaXMuYnlSZWxheSlyZXR1cm4gdGhpcy5vcGVuKCk7aWYodCYmIXRoaXMuc2VuZGluZyYmKHRoaXMuc3RhcnRlZEF0PURhdGUubm93KCkpLHQhPT10aGlzLnNlbmRpbmcmJnRoaXMuc2F5KHtwaWN0dXJlOnR9KSx0aGlzLnNlbmRpbmc9dCx0aGlzLnRvcD1lLHRoaXMuYnlSZWxheSl7dD90aGlzLmZpbG0uc3RhcnQoZS8xZTMpOnRoaXMuZmlsbS5zdG9wKCk7cmV0dXJufXRyeXtsZXQgcz10aGlzLm91dC5nZXRQYXJhbWV0ZXJzKCk7aWYoIXMuZW5jb2RpbmdzPy5sZW5ndGgpcmV0dXJuO3MuZW5jb2RpbmdzWzBdLmFjdGl2ZT10LHMuZW5jb2RpbmdzWzBdLm1heEJpdHJhdGU9ZSxzLmRlZ3JhZGF0aW9uUHJlZmVyZW5jZT0iYmFsYW5jZWQiLGF3YWl0IHRoaXMub3V0LnNldFBhcmFtZXRlcnMocyl9Y2F0Y2h7dGhpcy50b3A9bnVsbH19fWFzeW5jIHRpY2soKXthd2FpdCB0aGlzLmFwcGx5KCk7bGV0IHQ9dGhpcy5wYyxlPXQmJiF0aGlzLnNlbmRpbmcmJnRoaXMubGluZSE9PSJmYWNlIiYmdGhpcy5saW5lIT09InZvaWNlIjtpZih0aGlzLmxvd1NpbmNlPWU/dGhpcy5sb3dTaW5jZXx8RGF0ZS5ub3coKTowLGUmJkRhdGUubm93KCktdGhpcy5sb3dTaW5jZT4yZTMpcmV0dXJuIHRoaXMucGFyaygpO2lmKHQmJnRoaXMuZmlsbSYmIXRoaXMuYnlSZWxheSYmdGhpcy53YW50ZWQmJkRhdGUubm93KCktdGhpcy5zdGFydGVkQXQ+MjIwMCYmIVsiY29ubmVjdGVkIiwiZGlzY29ubmVjdGVkIl0uaW5jbHVkZXModC5jb25uZWN0aW9uU3RhdGUpJiZ0aGlzLmRldG91cigpLHRoaXMuYnlSZWxheSYmdGhpcy5zZW5kaW5nKXt0aGlzLmticHM9dGhpcy5maWxtLmticHM7bGV0IGw9RGF0ZS5ub3coKS10aGlzLnN0YXJ0ZWRBdDtsPjZlMyYmIXRoaXMuc2Vlbj90aGlzLnJlc3QoKTp0aGlzLnNlZW4mJmw+MmU0JiYodGhpcy53YWl0PTVlMyk7cmV0dXJufWlmKCF0fHwhdGhpcy5zZW5kaW5nKXt0aGlzLmticHM9MDtyZXR1cm59bGV0IHM9MS8wLGk9MCxuPURhdGUubm93KCk7Zm9yKGxldCBsIG9mKGF3YWl0IHQuZ2V0U3RhdHMoKSkudmFsdWVzKCkpbC50eXBlPT09ImNhbmRpZGF0ZS1wYWlyIiYmbC5ub21pbmF0ZWQmJmwuYXZhaWxhYmxlT3V0Z29pbmdCaXRyYXRlJiYocz1sLmF2YWlsYWJsZU91dGdvaW5nQml0cmF0ZS8xZTMpLGwudHlwZT09PSJvdXRib3VuZC1ydHAiJiYoaSs9bC5ieXRlc1NlbnQsdGhpcy5yYXRlPWwuZnJhbWVzUGVyU2Vjb25kLHRoaXMubGltaXQ9bC5xdWFsaXR5TGltaXRhdGlvblJlYXNvbix0aGlzLmhpZ2g9bC5mcmFtZUhlaWdodCk7dGhpcy5sYXN0JiYodGhpcy5rYnBzPShpLXRoaXMubGFzdC5ieXRlcykqOC9NYXRoLm1heCgxLG4tdGhpcy5sYXN0Lm5vdykpLHRoaXMubGFzdD17Ynl0ZXM6aSxub3c6bn0sdGhpcy5yb29tPU1hdGgucm91bmQocyk7bGV0IHI9bi10aGlzLnN0YXJ0ZWRBdDtyPjM1MDAmJnM8VXR8fHI+NWUzJiYhdGhpcy5zZWVuP3RoaXMuYmFkU2luY2U/bi10aGlzLmJhZFNpbmNlPjE0MDAmJnRoaXMucmVzdCgpOnRoaXMuYmFkU2luY2U9bjp0aGlzLmJhZFNpbmNlPTAsdGhpcy5zZWVuJiZyPjJlNCYmKHRoaXMud2FpdD01ZTMpfX0sanQ9Y2xhc3N7c2hvd2luZz0hMTt0aW1lcz1bXTthbGxvd2VkPSEwO2dvb2RTaW5jZT0wO3BjPW51bGw7Y29uc3RydWN0b3IodCxlLHMpe3RoaXMuZWw9dCx0aGlzLnNheT1lLHRoaXMuZmlsbT1uZXcgT3QocyxpPT57IXRoaXMuYWxsb3dlZHx8dGhpcy5lbC5zcmNPYmplY3Q9PT1pfHwodGhpcy5lbC5zcmNPYmplY3Q9aSx0aGlzLmVsLnBsYXkoKS5jYXRjaCgoKT0+e30pLHRoaXMud2F0Y2godGhpcy5wYykpfSl9dGFrZSh0KXtDcyh0KT90aGlzLmZpbG0uc2VuZChVaW50OEFycmF5Lm9mKDYsdFsyXSx0WzNdKSk6dGhpcy5wYyYmdGhpcy5maWxtLnRha2UodCl9YXN5bmMgaGVhcih0KXtpZih0LnNkcCl7dGhpcy5jbG9zZSgpO2xldCBlPXRoaXMucGM9bmV3IFJUQ1BlZXJDb25uZWN0aW9uKFllKTtpZih0aGlzLmVhcmx5PVtdLHRoaXMuYWxsb3dlZD0hMCxlLm9uaWNlY2FuZGlkYXRlPSh7Y2FuZGlkYXRlOnN9KT0+e3MmJnRoaXMuc2F5KHtjYW5kaWRhdGU6cy50b0pTT04oKX0pfSxlLm9udHJhY2s9KHt0cmFjazpzLHJlY2VpdmVyOml9KT0+e3RyeXtpLmppdHRlckJ1ZmZlclRhcmdldD0yMDB9Y2F0Y2h7fXRoaXMuZWwuc3JjT2JqZWN0PW5ldyBNZWRpYVN0cmVhbShbc10pLHRoaXMuZWwucGxheSgpLmNhdGNoKCgpPT57fSksdGhpcy53YXRjaChlKX0sYXdhaXQgZS5zZXRSZW1vdGVEZXNjcmlwdGlvbih0LnNkcCksYXdhaXQgZS5zZXRMb2NhbERlc2NyaXB0aW9uKCksZSE9PXRoaXMucGMpcmV0dXJuO3RoaXMuc2F5KHtzZHA6ZS5sb2NhbERlc2NyaXB0aW9uLnRvSlNPTigpfSk7Zm9yKGxldCBzIG9mIHRoaXMuZWFybHkuc3BsaWNlKDApKWF3YWl0IGUuYWRkSWNlQ2FuZGlkYXRlKHMpLmNhdGNoKCgpPT57fSl9ZWxzZSB0LmNhbmRpZGF0ZT90aGlzLnBjPy5yZW1vdGVEZXNjcmlwdGlvbj9hd2FpdCB0aGlzLnBjLmFkZEljZUNhbmRpZGF0ZSh0LmNhbmRpZGF0ZSkuY2F0Y2goKCk9Pnt9KTp0aGlzLmVhcmx5Py5wdXNoKHQuY2FuZGlkYXRlKToicGljdHVyZSJpbiB0P3RoaXMuYWxsb3dlZD10LnBpY3R1cmU6dC5nb25lJiZ0aGlzLmNsb3NlKCEwKX13YXRjaCh0KXtsZXQgZT10aGlzLnR1cm5Ob3c9e307aWYodGhpcy5lbC5yZXF1ZXN0VmlkZW9GcmFtZUNhbGxiYWNrKXtsZXQgbj0oKT0+e3QhPT10aGlzLnBjfHxlIT09dGhpcy50dXJuTm93fHwodGhpcy50aW1lcy5wdXNoKHBlcmZvcm1hbmNlLm5vdygpKSx0aGlzLmVsLnJlcXVlc3RWaWRlb0ZyYW1lQ2FsbGJhY2sobikpfTt0aGlzLmVsLnJlcXVlc3RWaWRlb0ZyYW1lQ2FsbGJhY2sobik7cmV0dXJufWxldCBzPTAsaT1zZXRJbnRlcnZhbCgoKT0+e2lmKHQhPT10aGlzLnBjKXJldHVybiBjbGVhckludGVydmFsKGkpO2xldCBuPXRoaXMuZWwuZ2V0VmlkZW9QbGF5YmFja1F1YWxpdHk/LigpLnRvdGFsVmlkZW9GcmFtZXM/P3RoaXMuZWwud2Via2l0RGVjb2RlZEZyYW1lQ291bnQ/PzA7Zm9yKDtzPG47cysrKXRoaXMudGltZXMucHVzaChwZXJmb3JtYW5jZS5ub3coKSk7cz1ufSw2MCl9bG9vaygpe2xldCB0PXBlcmZvcm1hbmNlLm5vdygpO3RoaXMudGltZXM9dGhpcy50aW1lcy5maWx0ZXIoaT0+dC1pPDE1MDApO2xldCBlPXQtKHRoaXMudGltZXMuYXQoLTEpPz8tMS8wKSxzPXRoaXMudGltZXMubGVuZ3RoLzEuNTtyZXR1cm4gdGhpcy5zaG93aW5nPyghdGhpcy5hbGxvd2VkfHxlPjY1MHx8czw0KSYmdGhpcy50dXJuKCExKTp0aGlzLmFsbG93ZWQmJmU8MzAwJiZzPjc/KHRoaXMuZ29vZFNpbmNlfHw9dCx0LXRoaXMuZ29vZFNpbmNlPjI1MCYmdGhpcy50dXJuKCEwKSk6dGhpcy5nb29kU2luY2U9MCx0aGlzLnNob3dpbmd9dHVybih0KXt0aGlzLnNob3dpbmc9dCx0aGlzLmdvb2RTaW5jZT0wLHRoaXMuc2F5KHtzZWVpbmc6dH0pfWNsb3NlKHQ9ITEpe3RoaXMuZmlsbS5jbG9zZSgpO2xldCBlPXRoaXMuc2hvd2luZzt0aGlzLnBjPy5jbG9zZSgpLHRoaXMucGM9bnVsbCxjbGVhclRpbWVvdXQodGhpcy53aXBlKSx0P3RoaXMud2lwZT1zZXRUaW1lb3V0KCgpPT57dGhpcy5wY3x8KHRoaXMuZWwuc3JjT2JqZWN0PW51bGwpfSwxZTMpOnRoaXMuZWwuc3JjT2JqZWN0PW51bGwsdGhpcy50aW1lcz1bXSx0aGlzLnNob3dpbmc9ITEsZSYmdGhpcy5zYXkoe3NlZWluZzohMX0pfX07ZnVuY3Rpb24genQobyx0LGUscyxpKXtsZXR7UzpuLG94OnIsb3k6YX09ZS5zZXR0bGVkKHMudyxzLmgpLGw9ZS5ob21lPz97eDp0LzIseTouNDUsaDouNH0saD10PDEmJmkudz5pLmgsYz1NYXRoLm1heChoPzA6bi9sLmgsaS5oLGg/MDppLncvdCksZD0ocCxnKT0+TWF0aC5taW4oTWF0aC5tYXgoMCxnKSxNYXRoLm1heChNYXRoLm1pbigwLGcpLHApKSxmPWQocy54K3ItbC54KmMsaS53LWMqdCksdT1kKHMueSthLWwueSpjLGkuaC1jKTtlLm9uRmFjZT17UzpsLmgqYyxveDpmK2wueCpjLXMueCxveTp1K2wueSpjLXMueX0sby5zdHlsZS53aWR0aD1gJHtjKnR9cHhgLG8uc3R5bGUuaGVpZ2h0PWAke2N9cHhgLG8uc3R5bGUudHJhbnNmb3JtPWB0cmFuc2xhdGUoJHtmfXB4LCR7dX1weClgfXZhciBCdD1jbGFzc3tsaXQ9IiI7ZmlndXJlPW5ldyBWO2NvbnN0cnVjdG9yKHQsZT10LnF1ZXJ5U2VsZWN0b3IoIi5yZWFsIHZpZGVvIikpe3RoaXMucm9vdD10LHRoaXMudmlkZW89ZSx0aGlzLmNhbnZhcz10LnF1ZXJ5U2VsZWN0b3IoImNhbnZhcyIpLHRoaXMud29yZHM9dC5xdWVyeVNlbGVjdG9yKCIud29yZHMiKX1sb29rKHQpe3RoaXMuZmlndXJlLmxvb2s9ey4uLnRoaXMuZmlndXJlLmxvb2ssLi4udH19ZnJlc2godD10aGlzLmZpZ3VyZS5sb29rKXt0aGlzLmZpZ3VyZT1uZXcgVih0KX1kcmF3KHQsZSx7cmVhbDpzPSExLHNheTppPW51bGwsc2hhcnA6bj0yLG91dGxpbmU6cj0hMX09e30pe2xldCBhPXRoaXMuY2FudmFzLGw9TWF0aC5taW4obixkZXZpY2VQaXhlbFJhdGlvfHwxKSxoPWEuY2xpZW50V2lkdGgsYz1hLmNsaWVudEhlaWdodDtpZighaHx8IWMpcmV0dXJuOyhhLndpZHRoIT09TWF0aC5yb3VuZChoKmwpfHxhLmhlaWdodCE9PU1hdGgucm91bmQoYypsKSkmJihhLndpZHRoPU1hdGgucm91bmQoaCpsKSxhLmhlaWdodD1NYXRoLnJvdW5kKGMqbCkpO2xldCBkPWEuZ2V0Q29udGV4dCgiMmQiKSxmPSFzJiYocnx8IXRoaXMuZmlndXJlLmhvbWUmJlsid2FpdGluZyIsImF3YXkiLCJzaWxlbnQiXS5pbmNsdWRlcyh0LmxldmVsKSk7ZC5zZXRUcmFuc2Zvcm0obCwwLDAsbCwwLDApLGY/KHRoaXMuc2hhcGU/Pz1uZXcgVix0aGlzLnNoYXBlLmxvb2s9dGhpcy5maWd1cmUubG9vayx0aGlzLnNoYXBlLnBvc2UoITEpKToodGhpcy5maWd1cmUudmlkZW89cyx0aGlzLmZpZ3VyZS51cGRhdGUodCxlKSk7bGV0IHU9Zj90aGlzLnNoYXBlOnRoaXMuZmlndXJlO3UuZHJhdyhkLGgsYyk7bGV0IHA9dGhpcy52aWRlbztwPy52aWRlb1dpZHRoJiZ6dChwLHAudmlkZW9XaWR0aC9wLnZpZGVvSGVpZ2h0LHUse3g6MCx5OjAsdzpoLGg6Y30se3c6aCxoOmN9KTtsZXR7c2t5Omcsc2hpcnQ6dyx0ZXh0Onl9PXUuc2NlbmUoKTtpZih0aGlzLmxpdCE9PWcrdyl7dGhpcy5saXQ9Zyt3O2xldCB2PXRoaXMucm9vdC5zdHlsZTt2LnNldFByb3BlcnR5KCItLXNreSIsZyksdi5zZXRQcm9wZXJ0eSgiLS1zaGlydCIsdyksdi5zZXRQcm9wZXJ0eSgiLS10ZXh0Iix5KX1pZih0aGlzLnJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgidmlkZW8iLHMpLHRoaXMud29yZHMpe2xldCB2PSFzJiYhIShpPy5iaWd8fGk/LnNtYWxsKTtpZih0aGlzLndvcmRzLmNsYXNzTGlzdC50b2dnbGUoIm9uIix2KSx2KWZvcihsZXQgayBvZlsib3ZlciIsImJpZyIsInNtYWxsIl0pe2xldCBNPXRoaXMud29yZHMucXVlcnlTZWxlY3RvcihgLiR7a31gKTtNLnRleHRDb250ZW50IT09KGlba10/PyIiKSYmKE0udGV4dENvbnRlbnQ9aVtrXT8/IiIpfX19fTt2YXIgT3M9YHJlZ2lzdGVyUHJvY2Vzc29yKCdsaXN0ZW4nLCBjbGFzcyBleHRlbmRzIEF1ZGlvV29ya2xldFByb2Nlc3NvciB7CiAgY29uc3RydWN0b3IoKSB7IHN1cGVyKCk7IHRoaXMuYnVmID0gbmV3IEZsb2F0MzJBcnJheSgkezQ4Kkh9KTsgdGhpcy5uID0gMDsgfQogIHByb2Nlc3MoaW5wdXRzKSB7IGNvbnN0IHggPSBpbnB1dHNbMF1bMF07IGlmICgheCkgcmV0dXJuIHRydWU7CiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHgubGVuZ3RoOyBpKyspIHsgdGhpcy5idWZbdGhpcy5uKytdID0geFtpXTsgaWYgKHRoaXMubiA9PT0gdGhpcy5idWYubGVuZ3RoKSB7IHRoaXMucG9ydC5wb3N0TWVzc2FnZSh0aGlzLmJ1Zi5zbGljZSgpKTsgdGhpcy5uID0gMDsgfSB9IHJldHVybiB0cnVlOyB9IH0pYCxRZT0oKT0+ISEoZ2xvYmFsVGhpcy5pc1NlY3VyZUNvbnRleHQmJmdsb2JhbFRoaXMuQXVkaW9Xb3JrbGV0Tm9kZSYmbmF2aWdhdG9yLm1lZGlhRGV2aWNlcz8uZ2V0VXNlck1lZGlhKSxIdD17Y2hhbm5lbENvdW50OjEsZWNob0NhbmNlbGxhdGlvbjohMCxub2lzZVN1cHByZXNzaW9uOiEwLGF1dG9HYWluQ29udHJvbDohMH0sWGU9e2NvZGVjOiJvcHVzIixzYW1wbGVSYXRlOjQ4ZTMsbnVtYmVyT2ZDaGFubmVsczoxLGJpdHJhdGU6OGUzLGJpdHJhdGVNb2RlOiJ2YXJpYWJsZSIsb3B1czp7YXBwbGljYXRpb246InZvaXAiLHNpZ25hbDoidm9pY2UiLGZyYW1lRHVyYXRpb246SCoxZTMsY29tcGxleGl0eTo5LHVzZWR0eDohMX19LFZ0PWNsYXNze211dGVkPSExO2xvdWQ9MDtxdWV1ZT1bXTtjb25zdHJ1Y3Rvcih0LGU9bnVsbCl7dGhpcy5vblBpZWNlPXQsdGhpcy5zcGFyZT1lfWFzeW5jIHN0YXJ0KHQ9bnVsbCl7dGhpcy5zdHJlYW09dD8/YXdhaXQgbmF2aWdhdG9yLm1lZGlhRGV2aWNlcy5nZXRVc2VyTWVkaWEoe2F1ZGlvOkh0fSksdGhpcy5jdHg9bmV3IEF1ZGlvQ29udGV4dCh7c2FtcGxlUmF0ZTo0OGUzfSk7bGV0IGU9VVJMLmNyZWF0ZU9iamVjdFVSTChuZXcgQmxvYihbT3NdLHt0eXBlOiJ0ZXh0L2phdmFzY3JpcHQifSkpO2lmKGF3YWl0IHRoaXMuY3R4LmF1ZGlvV29ya2xldC5hZGRNb2R1bGUoZSksVVJMLnJldm9rZU9iamVjdFVSTChlKSxnbG9iYWxUaGlzLkF1ZGlvRW5jb2RlciYmYXdhaXQgQXVkaW9FbmNvZGVyLmlzQ29uZmlnU3VwcG9ydGVkKFhlKS50aGVuKGE9PmEuc3VwcG9ydGVkLCgpPT4hMSkpdGhpcy5lbmNvZGVyPW5ldyBBdWRpb0VuY29kZXIoe291dHB1dDphPT57bGV0IGw9dGhpcy53aGVuKGEudGltZXN0YW1wKSxoPW5ldyBVaW50OEFycmF5KGEuYnl0ZUxlbmd0aCk7YS5jb3B5VG8oaCksbCE9bnVsbCYmaC5sZW5ndGg+MyYmdGhpcy5vblBpZWNlKGwsaCl9LGVycm9yOmE9Pntjb25zb2xlLmVycm9yKGEpLHRoaXMuc3RvcCgpLHRoaXMub25GYWlsPy4oYSl9fSk7ZWxzZXtpZighdGhpcy5zcGFyZSl0aHJvdyBuZXcgRXJyb3IoIlRoaXMgYnJvd3NlciBjYW4ndCBzZW5kIGEgdm9pY2UuIik7dGhpcy5vd249YXdhaXQgdGhpcy5zcGFyZSgpfXRoaXMuZW5jb2Rlcj8uY29uZmlndXJlKFhlKTtsZXQgaT1uZXcgQXVkaW9Xb3JrbGV0Tm9kZSh0aGlzLmN0eCwibGlzdGVuIix7bnVtYmVyT2ZPdXRwdXRzOjB9KTt0aGlzLmN0eC5jcmVhdGVNZWRpYVN0cmVhbVNvdXJjZSh0aGlzLnN0cmVhbSkuY29ubmVjdChpKTtsZXQgbj0wLHI9OTk7aS5wb3J0Lm9ubWVzc2FnZT0oe2RhdGE6YX0pPT57aWYoIXRoaXMub3duJiZ0aGlzLmVuY29kZXIuc3RhdGUhPT0iY29uZmlndXJlZCIpcmV0dXJuO2xldCBsPTA7Zm9yKGxldCBmIG9mIGEpbCs9ZipmO2xldCBoPU1hdGguc3FydChsL2EubGVuZ3RoKTt0aGlzLmxvdWQ9TWF0aC5tYXgoaCx0aGlzLmxvdWQqLjgpLHI9aD4uMDA2PzA6cisxO2xldCBjPXRoaXMubXV0ZWR8fHI+OD9udWxsOkRhdGUubm93KCktSDtpZih0aGlzLm93bil7bGV0IGY9dGhpcy5vd24oYSk7YyE9PW51bGwmJmYubGVuZ3RoPjMmJnRoaXMub25QaWVjZShjLGYpO3JldHVybn10aGlzLnF1ZXVlLnB1c2goe3N0YW1wOm4sYXQ6Y30pO2xldCBkPW5ldyBBdWRpb0RhdGEoe2Zvcm1hdDoiZjMyIixzYW1wbGVSYXRlOjQ4ZTMsbnVtYmVyT2ZGcmFtZXM6YS5sZW5ndGgsbnVtYmVyT2ZDaGFubmVsczoxLHRpbWVzdGFtcDpuLGRhdGE6YX0pO24rPUgqMWUzLHRoaXMuZW5jb2Rlci5lbmNvZGUoZCksZC5jbG9zZSgpfX13aGVuKHQpe2xldCBlPXRoaXMucXVldWU7Zm9yKDtlLmxlbmd0aD4xJiZNYXRoLmFicyhlWzFdLnN0YW1wLXQpPD1NYXRoLmFicyhlWzBdLnN0YW1wLXQpOyllLnNoaWZ0KCk7cmV0dXJuIGUuc2hpZnQoKT8uYXR9c3RvcCgpe3RoaXMuc3RyZWFtPy5nZXRUcmFja3MoKS5mb3JFYWNoKHQ9PnQuc3RvcCgpKSx0aGlzLmVuY29kZXI/LnN0YXRlPT09ImNvbmZpZ3VyZWQiJiZ0aGlzLmVuY29kZXIuY2xvc2UoKSx0aGlzLmN0eD8uc3RhdGUhPT0iY2xvc2VkIiYmdGhpcy5jdHg/LmNsb3NlKCksdGhpcy5zdHJlYW09bnVsbH19LHV0PWNsYXNze2VuZD0wO25leHQ9bnVsbDtwbGF5aW5nPW5ldyBTZXQ7Y29uc3RydWN0b3IoKXt0aGlzLmN0eD1uZXcoZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQ/P2dsb2JhbFRoaXMud2Via2l0QXVkaW9Db250ZXh0KSx0aGlzLnJvdXRlKCExKSx0aGlzLmN0eC5yZXN1bWUoKX1yb3V0ZSh0KXt0cnl7bmF2aWdhdG9yLmF1ZGlvU2Vzc2lvbi50eXBlPXQ/InBsYXktYW5kLXJlY29yZCI6InBsYXliYWNrIn1jYXRjaHt9fWFzeW5jIGxvYWQodCl7bGV0IGU9bmV3IHQoe2NoYW5uZWxzOjEsc3RyZWFtQ291bnQ6MSxjb3VwbGVkU3RyZWFtQ291bnQ6MCxjaGFubmVsTWFwcGluZ1RhYmxlOlswXX0pO3JldHVybiBhd2FpdCBlLnJlYWR5LHRoaXMuZGVjb2Rlcj1lLHRoaXN9cGxheSh7dCxwaWVjZXM6ZSx3YWl0OnN9KXtpZighdGhpcy5kZWNvZGVyfHx0aGlzLmN0eC5zdGF0ZSE9PSJydW5uaW5nIilyZXR1cm47bGV0IGk9dGhpcy5jdHguY3VycmVudFRpbWU7ZS5mb3JFYWNoKChuLHIpPT57bGV0e2NoYW5uZWxEYXRhOmEsc2FtcGxlc0RlY29kZWQ6bH09dGhpcy5kZWNvZGVyLmRlY29kZUZyYW1lKG4pO2lmKCFsKXJldHVybjtsZXQgaD10K3IqSCxjPWkrKHMrcipIKS8xZTM7aWYodGhpcy5uZXh0IT09bnVsbCYmTWF0aC5hYnMoaC10aGlzLm5leHQpPDUmJk1hdGguYWJzKHRoaXMuZW5kLWMpPC4yNSYmdGhpcy5lbmQ+aSljPXRoaXMuZW5kO2Vsc2V7aWYodGhpcy5lbmQ+TWF0aC5tYXgoaSxjKSsuMDIpcmV0dXJuO2M9TWF0aC5tYXgoYyx0aGlzLmVuZCl9aWYodGhpcy5uZXh0PWgrSCxjPGktLjAyKXtpZihjPGktLjMpcmV0dXJuO2M9aX1sZXQgZD10aGlzLmN0eC5jcmVhdGVCdWZmZXIoMSxsLDQ4ZTMpO2QuY29weVRvQ2hhbm5lbChhWzBdLnN1YmFycmF5KDAsbCksMCk7bGV0IGY9dGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7Zi5idWZmZXI9ZCxmLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pLGYuc3RhcnQoYyksdGhpcy5wbGF5aW5nLmFkZChmKSxmLm9uZW5kZWQ9KCk9PnRoaXMucGxheWluZy5kZWxldGUoZiksdGhpcy5lbmQ9YytsLzQ4ZTMsdGhpcy5oZWFyZD0odGhpcy5oZWFyZD8/MCkrMX0pfWh1c2goKXtmb3IobGV0IHQgb2YgdGhpcy5wbGF5aW5nKXRyeXt0LnN0b3AoKX1jYXRjaHt9dGhpcy5wbGF5aW5nLmNsZWFyKCksdGhpcy5uZXh0PW51bGwsdGhpcy5lbmQ9MH19O3ZhciB1ZT1jbGFzc3tsYXN0PW51bGw7YWxpdmU9MDt3aGVyZT1udWxsO3NlZW5BdD0tMS8wO3ByZXNlbnQ9ITE7ZmFjZSh0LGUpe2xldCBzPXRoaXMubGFzdDtpZih0aGlzLmxhc3Q9e3QscG9pbnRzOmV9LCFzfHx0LXMudD40MDApcmV0dXJuIHRoaXMuYWxpdmU9MCwhMTtsZXQgaT0wLG49MCxyPTAsYT0wLGw9MDtmb3IobGV0IGY9MDtmPGUubGVuZ3RoO2YrKyl7bGV0IHU9ZVtmXS1zLnBvaW50c1tmXTtpPU1hdGgubWF4KGksTWF0aC5hYnModSkpLGYlMj8ocis9dSxsKz1lW2ZdKToobis9dSxhKz1lW2ZdKX1sZXQgaD1lLmxlbmd0aC8yLGM9W2EvaCxsL2hdO2lmKE1hdGguaHlwb3QobixyKS9oPi4xMilyZXR1cm4gdGhpcy5hbGl2ZT0wLCExO3RoaXMuYWxpdmU9aT4xZS01P01hdGgubWluKDI0LHRoaXMuYWxpdmUrMSk6TWF0aC5tYXgoMCx0aGlzLmFsaXZlLTIpO2xldCBkPXQtdGhpcy5zZWVuQXQ8NWUzJiZNYXRoLmh5cG90KGNbMF0tdGhpcy53aGVyZVswXSxjWzFdLXRoaXMud2hlcmVbMV0pPC4xNTtyZXR1cm4gdGhpcy5hbGl2ZTwoZD80OjEyKT8hMToodGhpcy5zZWVuQXQ9dCx0aGlzLndoZXJlPWMsdGhpcy5wcmVzZW50PSEwLCEwKX1jaGVjayh0KXtyZXR1cm4gdGhpcy5wcmVzZW50JiZ0LXRoaXMuc2VlbkF0PjNlMyYmKHRoaXMucHJlc2VudD0hMSx0aGlzLmFsaXZlPTApLHRoaXMucHJlc2VudH19LHBlPWNsYXNze2NvbnN0cnVjdG9yKCl7dGhpcy5yZXNldCgpfXJlc2V0KCl7dGhpcy50PW51bGwsdGhpcy55PW51bGwsdGhpcy5oZWxkPTAsdGhpcy5sb3c9WzAsMF0sdGhpcy5zbG93PW51bGwsdGhpcy5zaXplPTAsdGhpcy5jYWxtRnJvbT1udWxsLHRoaXMuYmFkQXQ9LTEvMCx0aGlzLnNpbmNlPW51bGx9ZGlzdHVyYih0KXt0aGlzLmJhZEF0PU1hdGgubWF4KHRoaXMuYmFkQXQsdCl9YWRkKHQsZSl7aWYodGhpcy50PT09bnVsbHx8dC10aGlzLnQ+NzAwfHx0PD10aGlzLnQpe2xldCBoPXRoaXMuYmFkQXQ7cmV0dXJuIHRoaXMucmVzZXQoKSx0aGlzLmJhZEF0PWgsdGhpcy50PXRoaXMuc2luY2U9dCx0aGlzLnk9ZSx0aGlzLnNsb3c9MCxudWxsfWxldCBzPSh0LXRoaXMudCkvMWUzLGk9ZS10aGlzLnk7dGhpcy50PXQsdGhpcy55PWUsTWF0aC5hYnMoaSkvcz40NSYmdGhpcy5kaXN0dXJiKHQpLHRoaXMuaGVsZCs9TWF0aC5tYXgoLTIwKnMsTWF0aC5taW4oMjAqcyxpKSksdGhpcy5zbG93Kz0odGhpcy5oZWxkLXRoaXMuc2xvdykqKDEtTWF0aC5leHAoLXMvMi4yKSk7bGV0IG49MS1NYXRoLmV4cCgtcy8uMTYpO3RoaXMubG93WzBdKz0odGhpcy5oZWxkLXRoaXMuc2xvdy10aGlzLmxvd1swXSkqbix0aGlzLmxvd1sxXSs9KHRoaXMubG93WzBdLXRoaXMubG93WzFdKSpuO2xldCByPXRoaXMubG93WzFdO3RoaXMuc2l6ZSs9KHIqci10aGlzLnNpemUpKigxLU1hdGguZXhwKC1zLzUpKTtsZXQgYT1NYXRoLnNxcnQodGhpcy5zaXplKSxsPXQtdGhpcy5zaW5jZT41ZTMmJnQtdGhpcy5iYWRBdD4yNTAwJiZhPi40NSYmYTw2O3JldHVybnt2YWx1ZTpNYXRoLm1heCgwLE1hdGgubWluKDEsLjUrci8oTWF0aC5tYXgoYSwuOCkqMy4yKSkpLHN0ZWFkeTpsfX19LG1lPWNsYXNze3JhdGU9bnVsbDtyYXRlQXQ9LTEvMDt3YXZlPVtdO3Jhdz1bXTtsYXN0PS0xLzA7cHVsc2UodCxlLHMpe3MmJih0aGlzLnJhdGU9ZSx0aGlzLnJhdGVBdD10KX1rbm93bih0KXtyZXR1cm4gdGhpcy5yYXRlIT09bnVsbCYmdC10aGlzLnJhdGVBdDw4ZTN9YWRkKHQsZSl7bGV0IHM9dGhpcy53YXZlLGk9dGhpcy5yYXc7aWYoaS5sZW5ndGgmJnQ8PWkuYXQoLTEpWzBdfHwoaS5sZW5ndGgmJnQtaS5hdCgtMSlbMF0+NTAwJiYocy5sZW5ndGg9aS5sZW5ndGg9MCksaS5wdXNoKFt0LGVdKSxpLmxlbmd0aD4zJiZpLnNoaWZ0KCksaS5sZW5ndGg8MykpcmV0dXJuIG51bGw7Zm9yKHMucHVzaChbaVsxXVswXSwoaVswXVsxXStpWzFdWzFdK2lbMl1bMV0pLzNdKTtzLmF0KC0xKVswXS1zWzBdWzBdPjNlMzspcy5zaGlmdCgpO2lmKCF0aGlzLmtub3duKHQpfHxzLmxlbmd0aDw0MClyZXR1cm4gbnVsbDtsZXQgbj02ZTQvdGhpcy5yYXRlLHI9biouMixhPXMuYXQoLTEpWzBdLGw9cy5maW5kSW5kZXgocD0+cFswXT49YS1yKTtpZihsPDEpcmV0dXJuIG51bGw7bGV0W2gsY109c1tsXTtpZihoLXRoaXMubGFzdDxuKi43KXJldHVybiBudWxsO2xldCBkPWMsZj0tMS8wLHU9MS8wO2ZvcihsZXRbcCxnXW9mIHMpe2lmKE1hdGguYWJzKHAtaCk8PXImJmc+YylyZXR1cm4gbnVsbDtwPGgmJmgtcDxuJiYoZD1NYXRoLm1pbihkLGcpKSxmPU1hdGgubWF4KGYsZyksdT1NYXRoLm1pbih1LGcpfXJldHVybiBjLWQ8KGYtdSkqLjE1P251bGw6KHRoaXMubGFzdD1oLGgpfX0sV3Q9Y2xhc3N7cHJlc2VuY2U9bmV3IHVlO2JyZWF0aD1uZXcgcGU7YmVhdHM9bmV3IG1lO2JyZWF0aEF0PS0xLzA7c2FpZD1udWxsO3RhbGtpbmc9ITE7Y29uc3RydWN0b3IodCl7dGhpcy5lbWl0PXR9bm93PS0xLzA7c2F5KHQpe3RoaXMubm93PU1hdGgubWF4KHRoaXMubm93LHQpO2xldCBlPXRoaXMucHJlc2VuY2UuY2hlY2sodCk7cmV0dXJuIGUhPT10aGlzLnNhaWQmJih0aGlzLnNhaWQ9ZSxlfHwodGhpcy5icmVhdGgucmVzZXQoKSx0aGlzLmJlYXRzLndhdmU9W10sdGhpcy5iZWF0cy5yYXc9W10pLHRoaXMuZW1pdCh7a2luZDoic3RhdHVzIix0LHByZXNlbnQ6ZX0pKSxlfWZhY2UodCxlKXtsZXQgcz10aGlzLnByZXNlbmNlLmZhY2UodCxlKTt0aGlzLnNheSh0KSYmcyYmdGhpcy5lbWl0KHtraW5kOiJmYWNlIix0LHBvaW50czplLHRhbGtpbmc6dGhpcy50YWxraW5nfSl9Y2hlc3QodCxlKXtsZXQgcz10aGlzLmJyZWF0aC5hZGQodCxlKTshdGhpcy5zYXkodCl8fCFzfHwhdGhpcy5zdXJlKHQpfHx0LXRoaXMuYnJlYXRoQXQ8MTIwfHwodGhpcy5icmVhdGhBdD10LHRoaXMuZW1pdCh7a2luZDoiYnJlYXRoIix0LHZhbHVlOnMudmFsdWUsc3RlYWR5OnMuc3RlYWR5fSkpfXdhdmUodCxlKXtsZXQgcz10aGlzLmJlYXRzLmFkZCh0LGUpO3MhPT1udWxsJiZ0aGlzLnByZXNlbmNlLnByZXNlbnQmJnRoaXMuc3VyZSh0KSYmdGhpcy5lbWl0KHtraW5kOiJiZWF0Iix0OnN9KX1wdWxzZSh0LGUscyl7dGhpcy5iZWF0cy5wdWxzZSh0LGUscyl9c3VyZSh0KXtyZXR1cm4gTWF0aC5tYXgodCx0aGlzLm5vdyktdGhpcy5wcmVzZW5jZS5zZWVuQXQ8NzAwfWhpbnQodCxlKXsoZT09PSJFeGNlc3NpdmVNb3Rpb24ifHxlPT09IkNoZXN0Tm90VmlzaWJsZSIpJiZ0aGlzLmJyZWF0aC5kaXN0dXJiKHQpLHRoaXMud2FybmluZz1lLHRoaXMuc2F5KHQpfX07dmFyIFplPShvPTE0KT0+QXJyYXkuZnJvbShjcnlwdG8uZ2V0UmFuZG9tVmFsdWVzKG5ldyBVaW50OEFycmF5KG8pKSx0PT4iYWJjZGVmZ2hqa21ucHFyc3R1dnd4eXoyMzQ1Njc4OSJbdCUzMV0pLmpvaW4oIiIpO3ZhciBnZT17ZmFjaW5nTW9kZToidXNlciIsd2lkdGg6e2lkZWFsOjY0MH0saGVpZ2h0OntpZGVhbDo0ODB9LGZyYW1lUmF0ZTp7aWRlYWw6MzB9fSxQcz1hc3luYygpPT4oYXdhaXQgaW1wb3J0KG5ldyBVUkwoIi9zcGFyZS5qcyIsbG9jYXRpb24uaHJlZikuaHJlZikpLnNwYXJlKCksX3Q9Y2xhc3N7dDA9RGF0ZS5ub3coKTtzZXNzaW9uPVplKCk7Y2FtZXJhPSJvZmYiO21pYz0ib2ZmIjtzdHJlYW09bnVsbDtlY2hvPW5ldyBYO2pvaW5lZD0hMTthc2tlZEF0PTA7d2Vha1NpbmNlPTA7Y29uc3RydWN0b3IodCxlLHMpe3RoaXMucHJldmlldz10LHRoaXMuc2VuZD1lLHRoaXMuY2hhbmdlZD1zLHRoaXMubGluZT1uZXcgTHQoaT0+e2ZvcihsZXQgbiBvZiBDdChpKS5wYWNrZXRzKXRyeXt0aGlzLmVjaG8uYWNjZXB0KG4sRGF0ZS5ub3coKSl9Y2F0Y2h7fXRoaXMuam9pbmVkJiZlKGkpfSksdGhpcy5saW5lLnNlbmRlci5oZWFydEhpZGRlbj0hMCx0aGlzLmxpbmUuc2VuZGVyLm93bj0hMCx0aGlzLmxpbmUuY3Jvd2RlZD0oKT0+dGhpcy52aWRlbz8ucmVzdCgpLHRoaXMucmVhZGluZ3M9bmV3IFd0KGk9PntpLnQ+PTAmJnRoaXMubGluZS50YWtlKGkpfSksdGhpcy50cmFja2VyPW5ldyBSdCh0LChpLG4pPT57dGhpcy5saW5lLnNlbmRlci5yYXRlPXRoaXMudHJhY2tlci5yYXRlLG4/dGhpcy5yZWFkaW5ncy5mYWNlKGktdGhpcy50MCxuKTp0aGlzLnJlYWRpbmdzLnNheShpLXRoaXMudDApfSwoKT0+cygpKSx0aGlzLnRpbWVyPXNldEludGVydmFsKCgpPT50aGlzLnRpY2soKSwzMCl9Z2V0IG5vdygpe3JldHVybiBEYXRlLm5vdygpLXRoaXMudDB9Z2V0IGFibGUoKXtyZXR1cm4hIShnbG9iYWxUaGlzLmlzU2VjdXJlQ29udGV4dCYmbmF2aWdhdG9yLm1lZGlhRGV2aWNlcz8uZ2V0VXNlck1lZGlhKX1hYm91dCgpe3JldHVybnt0eXBlOiJtZSIsc2Vzc2lvbjp0aGlzLnNlc3Npb24sY2FtZXJhOnRoaXMuY2FtZXJhLG1pYzp0aGlzLm1pYyx0cmFja2VyOnRoaXMudHJhY2tlci5zdGF0ZSxsb29rOnRoaXMubG9va319YXN5bmMgb3Blbigpe2lmKCF0aGlzLmFibGUpcmV0dXJuIHRoaXMuY2FtZXJhPXRoaXMubWljPSJub25lIix0aGlzLmNoYW5nZWQoKTt0aGlzLmNhbWVyYT10aGlzLm1pYz0iYXNraW5nIix0aGlzLmNoYW5nZWQoKTtsZXQgdD1yPT5uYXZpZ2F0b3IubWVkaWFEZXZpY2VzLmdldFVzZXJNZWRpYShyKSxlPW51bGwscz0hMTt0cnl7ZT1hd2FpdCB0KHt2aWRlbzpnZSxhdWRpbzpIdH0pfWNhdGNoKHIpe3M9ci5uYW1lPT09Ik5vdEFsbG93ZWRFcnJvciJ9aWYoZXx8KGU9YXdhaXQgdCh7YXVkaW86SHR9KS5jYXRjaCgoKT0+bnVsbCk/P2F3YWl0IHQoe3ZpZGVvOmdlfSkuY2F0Y2goKCk9Pm51bGwpKSx0aGlzLm92ZXIpe2U/LmdldFRyYWNrcygpLmZvckVhY2gocj0+ci5zdG9wKCkpO3JldHVybn1sZXQgaT1lPy5nZXRWaWRlb1RyYWNrcygpWzBdLG49ZT8uZ2V0QXVkaW9UcmFja3MoKVswXTt0aGlzLmNhbWVyYT1pPyJvbiI6cz8iYmxvY2tlZCI6Im5vbmUiLHRoaXMubWljPW4/Im9uIjpzPyJibG9ja2VkIjoibm9uZSIsaSYmdGhpcy5zaG93KGkpLG4mJmF3YWl0IHRoaXMubGlzdGVuKG5ldyBNZWRpYVN0cmVhbShbbl0pKS5jYXRjaChyPT57Y29uc29sZS53YXJuKCJtaWMiLHIpLHRoaXMubWljPSJub25lIn0pLHRoaXMuY2hhbmdlZCgpLHRoaXMudGljaygpfXNob3codCl7dGhpcy5leWU9dCx0aGlzLnByZXZpZXcuc3JjT2JqZWN0PW5ldyBNZWRpYVN0cmVhbShbdF0pLHRoaXMucHJldmlldy5wbGF5KCkuY2F0Y2goKCk9Pnt9KSx0Lm9uZW5kZWQ9KCk9Pnt0aGlzLmV5ZT09PXQmJih0aGlzLnNodXQoImJsb2NrZWQiKSx0aGlzLmNoYW5nZWQoKSl9LHRoaXMudmlkZW8/dGhpcy52aWRlby50cmFjaz10OnRoaXMudmlkZW89bmV3ICR0KHQsZT0+eyJwaWN0dXJlImluIGUmJih0aGlzLmxpbmUuc2hhcmluZz1lLnBpY3R1cmUpLHRoaXMuc2VuZCh7Li4uZSx0eXBlOiJydGMiLHdheToidXAifSl9LCgpPT50aGlzLnByZXZpZXcsZT0+e3RoaXMuam9pbmVkJiZ0aGlzLnNlbmQoZSl9KSx0aGlzLnZpZGVvLndhbnRlZD0hMCx0aGlzLnRyYWNrZXIuc3RhcnQoKSx0aGlzLmpvaW5lZCYmdGhpcy52aWRlby5iZWdpbigpLmNhdGNoKGU9PmNvbnNvbGUud2FybigidmlkZW8iLGUpKX1zaHV0KHQ9Im9mZiIpe2xldCBlPXRoaXMuZXllO3RoaXMuZXllPW51bGwsZSYmKGUub25lbmRlZD1udWxsLGUuc3RvcCgpKSx0aGlzLnByZXZpZXcuc3JjT2JqZWN0PW51bGwsdGhpcy5jYW1lcmE9dCx0aGlzLnRyYWNrZXIuc3RvcCgpLHRoaXMudmlkZW8mJih0aGlzLnZpZGVvLndhbnRlZD0hMSx0aGlzLnZpZGVvLmNsb3NlKCksdGhpcy5zZW5kKHt0eXBlOiJydGMiLHdheToidXAiLHBpY3R1cmU6ITF9KSksdGhpcy5saW5lLnNoYXJpbmc9ITF9YXN5bmMgbGlzdGVuKHQpe3RoaXMubWljcm9waG9uZT1uZXcgVnQoKGUscyk9Pnt0aGlzLmpvaW5lZCYmdGhpcy5saW5lLnRha2Uoe2tpbmQ6InZvaWNlIix0OmUtdGhpcy50MCxwaWVjZTpzfSl9LFBzKSxhd2FpdCB0aGlzLm1pY3JvcGhvbmUuc3RhcnQodCl9YXN5bmMgZmxpcE1pYygpe2lmKHRoaXMubWljPT09Im9uIil0aGlzLm1pYz0ib2ZmIix0aGlzLm1pY3JvcGhvbmUmJih0aGlzLm1pY3JvcGhvbmUubXV0ZWQ9ITApO2Vsc2UgaWYodGhpcy5taWNyb3Bob25lKXRoaXMubWljPSJvbiIsdGhpcy5taWNyb3Bob25lLm11dGVkPSExO2Vsc2UgaWYoUWUoKSl0cnl7YXdhaXQgdGhpcy5saXN0ZW4obnVsbCksdGhpcy5taWM9Im9uIn1jYXRjaCh0KXt0aGlzLm1pYz10Lm5hbWU9PT0iTm90QWxsb3dlZEVycm9yIj8iYmxvY2tlZCI6Im5vbmUifXRoaXMuY2hhbmdlZCgpfWFzeW5jIGZsaXBDYW1lcmEoKXtpZih0aGlzLmNhbWVyYT09PSJvbiIpdGhpcy5zaHV0KCk7ZWxzZSBpZih0aGlzLmFibGUpdHJ5e2xldCB0PWF3YWl0IG5hdmlnYXRvci5tZWRpYURldmljZXMuZ2V0VXNlck1lZGlhKHt2aWRlbzpnZX0pO3RoaXMuY2FtZXJhPSJvbiIsdGhpcy5zaG93KHQuZ2V0VmlkZW9UcmFja3MoKVswXSl9Y2F0Y2godCl7dGhpcy5jYW1lcmE9dC5uYW1lPT09Ik5vdEFsbG93ZWRFcnJvciI/ImJsb2NrZWQiOiJub25lIn10aGlzLmNoYW5nZWQoKX1qb2luKCl7dGhpcy5qb2luZWQ9ITAsdGhpcy5qb2luZWRBdD1EYXRlLm5vdygpLHRoaXMubGluZS5ub3c9dGhpcy5ub3csdGhpcy5saW5lLmpvaW4oKSx0aGlzLmV5ZSYmdGhpcy52aWRlby5iZWdpbigpLmNhdGNoKHQ9PmNvbnNvbGUud2FybigidmlkZW8iLHQpKX1sZWF2ZSgpe3RoaXMuam9pbmVkPSExLHRoaXMubGluZS5sZWF2ZSgpLHRoaXMudmlkZW8/LmNsb3NlKCl9aGVhcih0KXtyZXR1cm4ic2VlaW5nImluIHQmJnQuc2VlaW5nJiYodGhpcy5saW5lLnNoYXJpbmc9ITApLHRoaXMudmlkZW8/LmhlYXIodCl9ZW5kKCl7dGhpcy5vdmVyPSEwLGNsZWFySW50ZXJ2YWwodGhpcy50aW1lciksdGhpcy5sZWF2ZSgpLHRoaXMudmlkZW8/LmVuZCgpLHRoaXMudHJhY2tlci5zdG9wKCksdGhpcy50cmFja2VyLnBhdXNlKCksdGhpcy50cmFja2VyLndvcmtlcj8udGVybWluYXRlKCksdGhpcy5taWNyb3Bob25lPy5zdG9wKCksdGhpcy5zaHV0KCl9dGljayh0PXRoaXMuZG93bil7bGV0IGU9dGhpcy5ub3c7aWYodGhpcy5jYW1lcmE9PT0ib24iJiZ0aGlzLnRyYWNrZXIuc3RhdGU9PT0icmVhZHkiJiZ0aGlzLnJlYWRpbmdzLnNheShlKSx0aGlzLmxpbmUudGljayhlKSx0aGlzLnZpZGVvJiYodGhpcy52aWRlby5saW5lPXRoaXMubGluZS5iYWNrbG9nKCk+MWUzPyJidXN5Ijp0aGlzLmxpbmUubGV2ZWwsdGhpcy52aWRlby5hcHBseSgpKSx0aGlzLmNhbWVyYSE9PSJvbiJ8fCF0aGlzLmpvaW5lZHx8RGF0ZS5ub3coKS10aGlzLmFza2VkQXQ8MWUzKXJldHVybjt0aGlzLmFza2VkQXQ9RGF0ZS5ub3coKTtsZXQgcz1EYXRlLm5vdygpLGk9cy10aGlzLmpvaW5lZEF0LG49dCE9PSJ3ZWFrIiYmdGhpcy5saW5lLmxldmVsPT09ImZhY2UiO3RoaXMuZ29vZEF0PW4/dGhpcy5nb29kQXR8fHM6MCx0aGlzLnZpZGVvQXQ9dGhpcy52aWRlbz8uc2VlbiYmbj90aGlzLnZpZGVvQXR8fHM6MCx0aGlzLnRyYWNrZXIuc3RhdGU9PT0ibG9hZGluZyImJmk+MzUwMCYmIW4mJiEodGhpcy53YXJtZWQmJmk8OWUzKSYmKHRoaXMud2FybWVkPSExLHRoaXMudHJhY2tlci5wYXVzZSgpLHRoaXMucGF0aWVuY2U9TWF0aC5taW4oMTJlNCwodGhpcy5wYXRpZW5jZT8/MWU0KSoyKSx0aGlzLnBhdXNlZEF0PXMpO2xldCByPXRoaXMudmlkZW9BdCYmcy10aGlzLnZpZGVvQXQ+M2UzJiZ0aGlzLnZpZGVvLnNlbmRpbmcmJnRoaXMudmlkZW8ua2Jwcz4zNTA7dGhpcy50cmFja2VyLnN0YXRlPT09Im9mZiImJih0aGlzLnRyYWNrZXIuc29ycnk/PzApPDQmJihyfHxzLSh0aGlzLnBhdXNlZEF0Pz8wKT4odGhpcy5wYXVzZWRBdD90aGlzLnBhdGllbmNlOjApKSYmKHRoaXMud2FybWVkfHx0aGlzLnZpZGVvQXQmJnMtdGhpcy52aWRlb0F0PjJlM3x8dGhpcy5nb29kQXQmJnMtdGhpcy5nb29kQXQ+MTVlMykmJnRoaXMudHJhY2tlci5sb2FkKCl9Z2V0IHJlYWNoaW5nKCl7cmV0dXJuIHRoaXMuam9pbmVkP3RoaXMudmlkZW8/LnNlZW4mJnRoaXMudmlkZW8uc2VuZGluZz8idmlkZW8iOnRoaXMubGluZS5iYWNrbG9nKCk+NmUzPyJub3RoaW5nIjp0aGlzLmVjaG8ubG9vayhEYXRlLm5vdygpKS5sYXllcnMuZmFjZT8iZmFjZSI6dGhpcy5saW5lLnNlbmRlci5jYXJyaWVzKCJ2b2ljZSIpPyJ2b2ljZSI6ImhlcmUiOiJub3RoaW5nIn19O3ZhciBtPW89PmRvY3VtZW50LmdldEVsZW1lbnRCeUlkKG8pLHE9KG8sdCk9PnttKG8pLnRleHRDb250ZW50IT09dCYmKG0obykudGV4dENvbnRlbnQ9dCl9LHllPW0oInBpY3R1cmUiKS5nZXRDb250ZXh0KCIyZCIpLGt0PTAsdnQ9MCx3ZT1udWxsLHRzPSIiO2Z1bmN0aW9uIEp0KCl7bGV0IG89bSgicGljdHVyZSIpLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLHQ9TWF0aC5taW4oMyxkZXZpY2VQaXhlbFJhdGlvfHwxKTtrdD1vLndpZHRoLHZ0PW8uaGVpZ2h0LG0oInBpY3R1cmUiKS53aWR0aD1NYXRoLnJvdW5kKGt0KnQpLG0oInBpY3R1cmUiKS5oZWlnaHQ9TWF0aC5yb3VuZCh2dCp0KSx5ZS5zZXRUcmFuc2Zvcm0odCwwLDAsdCwwLDApfW5ldyBSZXNpemVPYnNlcnZlcigoKT0+e0p0KCksd2UmJndlLmRyYXcoeWUsa3QsdnQpfSkub2JzZXJ2ZShtKCJwaWN0dXJlIikpO3ZhciBlcz0iIjtmdW5jdGlvbiBpcyhvKXt3ZT1vLG8uZHJhdyh5ZSxrdCx2dCk7bGV0e3NreTp0LHNoaXJ0OmUsdGV4dDpzfT1vLnNjZW5lKCk7aWYoZXM9PT10K2UpcmV0dXJuO2VzPXQrZTtsZXQgaT1kb2N1bWVudC5kb2N1bWVudEVsZW1lbnQuc3R5bGU7aS5zZXRQcm9wZXJ0eSgiLS1za3kiLHQpLGkuc2V0UHJvcGVydHkoIi0tc2hpcnQiLGUpLGkuc2V0UHJvcGVydHkoIi0tdGV4dCIscyksZG9jdW1lbnQucXVlcnlTZWxlY3RvcigibWV0YVtuYW1lPXRoZW1lLWNvbG9yXSIpLmNvbnRlbnQ9dH1mdW5jdGlvbiBLdChvLHQpe2xldCBlPW5ldyBWKG8pO2UucG9zZSh0KSxKdCgpLGlzKGUpfXZhciBzcz1vPT57bGV0IHQ9TWF0aC5tYXgoMSxNYXRoLnJvdW5kKG8vMWUzKSk7aWYodDw2MClyZXR1cm5gJHt0fSBzZWNvbmQke3Q9PT0xPyIiOiJzIn0gYWdvYDtsZXQgZT1NYXRoLmZsb29yKHQvNjApO3JldHVybiBlPDYwP2Ake2V9IG1pbnV0ZSR7ZT09PTE/IiI6InMifSBhZ29gOmAke01hdGguZmxvb3IoZS82MCl9IGggJHtlJTYwfSBtaW4gYWdvYH07ZnVuY3Rpb24gR3Qobyx0LGUscyxpLG49ITEpe3QudmlkZW89bix0LnVwZGF0ZShvLHMpLGlzKHQpO2xldCByPW0oInZpZGVvIik7aWYoci52aWRlb1dpZHRoKXtsZXQgZj1tKCJwaWN0dXJlIikucGFyZW50RWxlbWVudDt6dChyLHIudmlkZW9XaWR0aC9yLnZpZGVvSGVpZ2h0LHQse3g6Zi5vZmZzZXRMZWZ0LHk6Zi5vZmZzZXRUb3AsdzprdCxoOnZ0fSx7dzppbm5lcldpZHRoLGg6aW5uZXJIZWlnaHR9KX1kb2N1bWVudC5ib2R5LmNsYXNzTGlzdC50b2dnbGUoInZpZGVvIixuKTtsZXQgYT0iIixsPSIiLGg9IiI7aWYoIW4paWYoby5sZXZlbD09PSJhd2F5Iil7bGV0IGY9by5sYXllcnMudm9pY2U7aD1gJHtmPyJMYXN0IHNhdyI6Ikxhc3QgaGVhcmQgZnJvbSJ9ICR7ZX1gLGE9c3MoZj9vLnNlZW5BZ286by5oZWFyZEFnbyksbD1mPyJZb3UgY2FuIHN0aWxsIGhlYXIgdGhlbS4iOiJUaGVpciBjYW1lcmEgY2FuXHUyMDE5dCBzZWUgdGhlbS4ifWVsc2Ugby5sZXZlbD09PSJzaWxlbnQiPyhoPWBMYXN0IGhlYXJkIGZyb20gJHtlfWAsYT1zcyhvLmhlYXJkQWdvKSxsPSJOb3RoaW5nIGlzIGdldHRpbmcgdGhyb3VnaC4iKTpvLmxldmVsPT09IndhaXRpbmciPyhhPW8ub3BlbmluZz8ib25lIG1vbWVudCI6IndhaXRpbmciLGw9by5vcGVuaW5nP2Ake2V9IGlzIGNvbWluZyB0aHJvdWdoLmA6YE5vdGhpbmcgaGFzIGFycml2ZWQgZnJvbSAke2V9IHlldC5gKTpvLmhlbGQ/bD1vLmxldmVsPT09InB1bHNlIj9gJHtlfSdzIG5leHQgaGVhcnRiZWF0IGlzIGxhdGUuYDoiVGhlIG5ldHdvcmsganVzdCBkcm9wcGVkLiI6by5sZXZlbD09PSJwdWxzZSI/KGE9InN0aWxsIGhlcmUiLGw9by5oZWFydEtub3duP2BUaGF0J3MgJHtlfSdzIGhlYXJ0YmVhdC5gOiJUaGVpciBoZWFydGJlYXQgaXNuJ3QgcmVhZGFibGUgcmlnaHQgbm93LiIpOm8ubGV2ZWw9PT0iYnJlYXRoIiYmKGw9by5icmVhdGg9PT1udWxsPyJUaGUgbmV0d29yayBpcyB0b28gd2VhayBmb3IgYSBmYWNlLiI6YCR7aSYmIW8ubGF5ZXJzLnZvaWNlPyJUb28gd2VhayBmb3IgYSBmYWNlIG9yIGEgdm9pY2UuIjoiVG9vIHdlYWsgZm9yIGEgZmFjZS4ifSBUaGF0J3MgJHtlfSBicmVhdGhpbmcuYCk7bGV0IGM9by5sZXZlbD09PSJhd2F5Inx8by5sZXZlbD09PSJzaWxlbnQifHxvLmxldmVsPT09IndhaXRpbmciOyhhfHxsKSYmKHEoIm92ZXIiLGgpLHEoImJpZyIsYSkscSgic21hbGwiLGwpKTtsZXQgZD1gJHtufSR7by5sZXZlbH0keyEhby5oZWxkfSR7by5sZXZlbD09PSJicmVhdGgiJiZvLmJyZWF0aD09PW51bGx9YDtkIT09dHMmJih0cz1kLHEoInNwb2tlbiIsbj9gWW91IGNhbiBzZWUgJHtlfSBvbiB2aWRlby5gOm8ubGV2ZWw9PT0iZmFjZSImJiFvLmhlbGQ/YFRoZSBkcmF3aW5nIGlzIG1vdmluZyBhcyAke2V9IG1vdmVzLmA6W2gsYSxsXS5maWx0ZXIoQm9vbGVhbikuam9pbigiICIpKSksbSgid29yZHMiKS5jbGFzc05hbWU9YXx8bD9jPyJvbiBsb3N0IjpvLmxldmVsPT09ImJyZWF0aCJ8fG8uaGVsZD8ib24gbG93Ijoib24iOiIiLHEoIm5hbWUiLGUpLG0oInpvbmVzIikuZGF0YXNldC5ub3c9by5oZWxkPyIiOm8ubGV2ZWwsbSgicGljdHVyZSIpLnNldEF0dHJpYnV0ZSgiYXJpYS1sYWJlbCIsY3x8by5oZWxkP2Ake2V9LCBub3QgbW92aW5nYDp7ZmFjZTpgQSBkcmF3aW5nIG9mICR7ZX0sIG1vdmluZyBhcyB0aGV5IG1vdmVgLGJyZWF0aDpgJHtlfSdzIHNob3VsZGVycywgYnJlYXRoaW5nYCxwdWxzZTpgJHtlfSdzIGhlYXJ0YmVhdGB9W28ubGV2ZWxdKX1mdW5jdGlvbiBwdCh7YmlnOm8sc21hbGw6dD0iIixidXR0b246ZT0iIixub3RlOnM9IiJ9KXtxKCJjYWxsZXIiLG8pLHEoInJpbmdzbWFsbCIsdCkscSgiYW5zd2VyIixlKSxxKCJyaW5nbGFiZWwiLHMpLG0oImFuc3dlciIpLmhpZGRlbj0hZSxtKCJyaW5nIikuaGlkZGVuPSExLGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LmFkZCgiY292ZXJlZCIpfXZhciBZdD0oKT0+e20oInJpbmciKS5oaWRkZW49ITAsZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QucmVtb3ZlKCJjb3ZlcmVkIil9O2Z1bmN0aW9uIG10KG8sdCxlKXtxKCJlbmRiaWciLG8pLHEoImVuZHNtYWxsIix0KSxtKCJhZ2FpbiIpLnRleHRDb250ZW50PWUsbSgiYWdhaW4iKS5oaWRkZW49IWUsbSgiZW5kIikuaGlkZGVuPSExLGUmJm0oImFnYWluIikuZm9jdXMoKX12YXIgbnM9e2hhaXI6InNob3J0Iixza2luOjIsZ2xhc3NlczohMSxiZWFyZDohMX0sYXM9e2dldDooKT0+e3RyeXtyZXR1cm57Li4ubnMsLi4uSlNPTi5wYXJzZShsb2NhbFN0b3JhZ2UuZ2V0SXRlbSgic3RpbGwtaGVyZS1sb29rIikpfX1jYXRjaHtyZXR1cm57Li4ubnN9fX0scHV0Om89Pnt0cnl7bG9jYWxTdG9yYWdlLnNldEl0ZW0oInN0aWxsLWhlcmUtbG9vayIsSlNPTi5zdHJpbmdpZnkobykpfWNhdGNoe319fSxOcz17bGV2ZWw6IndhaXRpbmciLGxheWVyczp7fSxmYWNlOm51bGwsYnJlYXRoOm51bGwsYmVhdDpudWxsLGhlYXJ0S25vd246ITF9O2Z1bmN0aW9uIGhzKG8pe2xldCB0PW51bGwsZT1udWxsLHM9ITEsaT0hMSxuPSExLHI9MCxhPURhdGUubm93KCksbD1udWxsLGg9bnVsbCxjPSIiLGQ9MCxmPW5ldyBYLHU9bmV3IGR0LHA9bmV3IFYsZz1udWxsLHc9bnVsbCx5PSExLHY9bnVsbCxrPTAsTT0wLEE9YXMuZ2V0KCksTz1pbXBvcnQobmV3IFVSTCgiL3NvdW5kLmpzIixsb2NhdGlvbi5ocmVmKS5ocmVmKS5jYXRjaCgoKT0+bnVsbCksVT1uZXcgQnQobSgibWluZSIpLG0oInByZXZpZXciKSk7ZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QuYWRkKCJjYWxsIiksVS5sb29rKEEpLG0oImxhYmVsIikudGV4dENvbnRlbnQ9ImNvbm5lY3RpbmciO2xldCBTPWI9Pnt0Py5yZWFkeVN0YXRlPT09MSYmdC5zZW5kKHR5cGVvZiBiPT0ic3RyaW5nInx8YiBpbnN0YW5jZW9mIFVpbnQ4QXJyYXk/YjpKU09OLnN0cmluZ2lmeShiKSl9LFI9bmV3IGp0KG0oInZpZGVvIiksYj0+Uyh7Li4uYix0eXBlOiJydGMifSksUyksVz0oKT0+e2lmKGl8fG58fCFtKCJlbmQiKS5oaWRkZW4pcmV0dXJuO0t0KGU/Lmxvb2ssISEoZSYmcykpO2xldCBiPWdsb2JhbFRoaXMuaXNTZWN1cmVDb250ZXh0JiZuYXZpZ2F0b3IubWVkaWFEZXZpY2VzPy5nZXRVc2VyTWVkaWE7ZSYmcyYmYiYmIWUubWFkZVVwJiYhdyYmS2UoKHc9bmV3IEFib3J0Q29udHJvbGxlcikuc2lnbmFsKS50aGVuKEQ9Pnt5PUR9KSxlJiZzP3B0KHtiaWc6ZS5uYW1lLHNtYWxsOiJpcyBjYWxsaW5nIixidXR0b246IkFuc3dlciIsbm90ZTplLm1hZGVVcD8iUHJhY3RpY2UgY2FsbCB3aXRoIG1hZGUtdXAgbW92ZW1lbnQuIE5vYm9keSBpcyByZWFsbHkgY2FsbGluZy4iOmI/IllvdXIgcGhvbmUgd2lsbCBhc2sgdG8gdXNlIHRoZSBjYW1lcmEgYW5kIG1pY3JvcGhvbmUuIElmIHRoZSBuZXR3b3JrIGdldHMgd2VhaywgZHJhd2luZ3MgdGhhdCBtb3ZlIGFzIHlvdSBib3RoIGRvIHRha2Ugb3Zlci4iOiJZb3UnbGwgc2VlIHRoZW0gb24gdmlkZW8uIElmIHlvdXIgbmV0d29yayBnZXRzIHdlYWssIGEgZHJhd2luZyB0aGF0IG1vdmVzIGFzIHRoZXkgZG8gdGFrZXMgb3Zlci4ifSk6cHQoe2JpZzoibm90IGNhbGxpbmcgeWV0Iixub3RlOiJLZWVwIHRoaXMgcGFnZSBvcGVuLiBJdCB3aWxsIGNoYW5nZSB3aGVuIHRoZXkgY2FsbC4ifSl9O2Z1bmN0aW9uIFAoKXtpZihuKXJldHVybjt0PW5ldyBXZWJTb2NrZXQoYCR7bG9jYXRpb24ucHJvdG9jb2w9PT0iaHR0cHM6Ij8id3NzIjoid3MifTovLyR7bG9jYXRpb24uaG9zdH0vbGluZT9yb29tPSR7b30mYXM9cGhvbmVgKSx0LmJpbmFyeVR5cGU9ImFycmF5YnVmZmVyIjtsZXQgYj10O3Qub25vcGVuPSgpPT57cj0wLGE9RGF0ZS5ub3coKSxpJiZqKCl9LHQub25tZXNzYWdlPSh7ZGF0YTpEfSk9PntpZihiIT09dClyZXR1cm47aWYoYT1EYXRlLm5vdygpLHR5cGVvZiBEPT0ic3RyaW5nIilyZXR1cm4gRD09PSJwb25nIj9udWxsOksoSlNPTi5wYXJzZShEKSk7bGV0IFQ9bmV3IFVpbnQ4QXJyYXkoRCk7aWYoIWkpcmV0dXJuO2lmKFRbMF09PT1vZSl7aD8uam9pbmVkJiZULmxlbmd0aD09PTQmJihoLmxpbmUubm93PWgubm93LGgubGluZS5hY2soLi4uRmUoVCkpKTtyZXR1cm59aWYoVFswXT09PTUpcmV0dXJuIFIudGFrZShUKTtpZihUWzBdPT09NilyZXR1cm4gaD8udmlkZW8/LmdvdChUKTtpZihUWzBdIT09aGUpcmV0dXJuO2xldHtzZXE6RyxwYWNrZXRzOll9PUN0KFQpO2ZvcihsZXQgcnQgb2YgWSl0cnl7Zi5hY2NlcHQocnQsRGF0ZS5ub3coKSl9Y2F0Y2gocHMpe2NvbnNvbGUud2Fybihwcyl9dj1HLGs9RGF0ZS5ub3coKSxFKCl9LHQub25jbG9zZT0oe2NvZGU6RH0pPT57aWYoIShiIT09dHx8bikpe2lmKGg/LmxlYXZlKCksRD09PTQwMDEpcmV0dXJuIG49ITAsaHQoKSxtdCgib3BlbiBzb21ld2hlcmUgZWxzZSIsIlRoaXMgY2FsbCB3YXMgb3BlbmVkIGluIGFub3RoZXIgcGxhY2UsIHNvIGl0IHN0b3BwZWQgaGVyZS4iLCJCcmluZyBpdCBiYWNrIGhlcmUiKTtzZXRUaW1lb3V0KFAsTWF0aC5taW4oOGUzLDUwMCoxLjcqKnIrKykpfX19ZnVuY3Rpb24gRSgpe2xldCBiPXtmYWNlOjI0MCx2b2ljZToyNDAsYnJlYXRoOjYwMH1baD8ubGluZS5sZXZlbD8/ImZhY2UiXT8/MTIwMDt2PT09bnVsbHx8RGF0ZS5ub3coKS1NPGJ8fChTKGplKHYsRGF0ZS5ub3coKS1rKSksdj1udWxsLE09RGF0ZS5ub3coKSl9ZnVuY3Rpb24gaigpe2M9SlNPTi5zdHJpbmdpZnkoaC5hYm91dCgpKSxTKHt0eXBlOiJhbnN3ZXIiLG1lOmguYWJvdXQoKX0pLHMmJmguam9pbigpfWZ1bmN0aW9uIEsoYil7aWYoYi50eXBlPT09ImhlbGxvIiliLnNlc3Npb24hPT1lPy5zZXNzaW9uPyhmPW5ldyBYLHU9bmV3IGR0LHA9bmV3IFYoYi5sb29rKSk6SlNPTi5zdHJpbmdpZnkoYi5sb29rKSE9PUpTT04uc3RyaW5naWZ5KGUubG9vaykmJihwLmxvb2s9ey4uLnAubG9vaywuLi5iLmxvb2t9KSxlPWIscz0hMCxxKCJuYW1lIixiLm5hbWUpLG0oImxhYmVsIikudGV4dENvbnRlbnQ9Yi5tYWRlVXA/Im1hZGUtdXAgbW92ZW1lbnQiOiJsaXZlIixkb2N1bWVudC50aXRsZT1gJHtiLm5hbWV9IGlzIGNhbGxpbmdgLGl8fChtKCJlbmQiKS5oaWRkZW49ITApLFcoKTtlbHNlIGlmKGIudHlwZT09PSJydGMiKWkmJihiLndheT09PSJ1cCI/aC5oZWFyKGIpOlIuaGVhcihiKSk/LmNhdGNoKEQ9PmNvbnNvbGUud2FybigidmlkZW8iLEQpKTtlbHNlIGlmKGIudHlwZT09PSJjYWxsZXIiKXtsZXQgRD1zO3M9Yi5oZXJlLGkmJihzJiYhRD9qKCk6c3x8aC5sZWF2ZSgpKSxXKCl9ZWxzZSBiLnR5cGU9PT0iYnllIiYmKGkmJihodCgpLG10KCJjYWxsIGVuZGVkIixgJHtlPy5uYW1lPz8iVGhleSJ9IGVuZGVkIHRoZSBjYWxsLmAsIiIpKSxpPSExLGU9bnVsbCxzPSExLFcoKSl9bGV0IGh0PSgpPT57aT0hMSxSLmNsb3NlKCksZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QucmVtb3ZlKCJ2aWRlbyIsImluY2FsbCIpLG0oImxvb2tzIikuaGlkZGVuPSEwLGg/LmVuZCgpLGg9bnVsbCxnPy5odXNoKCksbmF2aWdhdG9yLnZpYnJhdGU/LigwKX07ZnVuY3Rpb24gb3QoKXtpZighaClyZXR1cm47aC5sb29rPUE7bGV0IGI9SlNPTi5zdHJpbmdpZnkoaC5hYm91dCgpKTtpJiZiIT09YyYmKGM9YixTKGguYWJvdXQoKSkpO2xldCBEPWguYWJsZSxUPWgubWljPT09Im9uIixHPWguY2FtZXJhPT09Im9uIjtnPy5yb3V0ZShUKSxtKCJ0YWxrIikuaGlkZGVuPW0oImxvb2siKS5oaWRkZW49bSgiY2FtZXJhIikuaGlkZGVuPSFELG0oIm1pbmUiKS5oaWRkZW49IUR8fGguY2FtZXJhPT09ImFza2luZyIsbSgidGFsayIpLnNldEF0dHJpYnV0ZSgiYXJpYS1wcmVzc2VkIiwhVCkscSgidGFsa3RleHQiLHtibG9ja2VkOiJNaWMgYmxvY2tlZCIsbm9uZToiTm8gbWljIixvZmY6IlVubXV0ZSJ9W2gubWljXT8/Ik11dGUiKSxtKCJjYW1lcmEiKS5zZXRBdHRyaWJ1dGUoImFyaWEtcHJlc3NlZCIsIUcpLHEoImNhbWVyYXRleHQiLHtibG9ja2VkOiJDYW1lcmEgYmxvY2tlZCIsbm9uZToiTm8gY2FtZXJhIixvZmY6IkNhbWVyYSBvbiJ9W2guY2FtZXJhXT8/IkNhbWVyYSBvZmYiKX1tKCJhbnN3ZXIiKS5vbmNsaWNrPWFzeW5jKCk9Pnt3Py5hYm9ydCgpLGk9ITAsWXQoKSxkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5hZGQoImluY2FsbCIpLGY9bmV3IFgsdT1uZXcgZHQsbSgiZW5kIikuaGlkZGVuPSEwLGc/Pz1uZXcgdXQsZy5jdHgucmVzdW1lKCksaD1uZXcgX3QobSgicHJldmlldyIpLFMsb3QpLGgubG9vaz1BLGgud2FybWVkPXksVS5mcmVzaChBKSxoLm9wZW4oKSxqKCksb3QoKSxuYXZpZ2F0b3Iud2FrZUxvY2s/LnJlcXVlc3QoInNjcmVlbiIpLmNhdGNoKCgpPT57fSk7bGV0IGI9YXdhaXQgTztiJiYhZy5kZWNvZGVyJiZnLmxvYWQoYi5PcHVzRGVjb2Rlcil9LG0oImhhbmciKS5vbmNsaWNrPSgpPT57Uyh7dHlwZToiaHVuZyJ9KSxodCgpLG10KCJjYWxsIGVuZGVkIiwiWW91IGVuZGVkIHRoZSBjYWxsLiIsIlJlam9pbiIpfSxtKCJhZ2FpbiIpLm9uY2xpY2s9KCk9PnttKCJlbmQiKS5oaWRkZW49ITAsbiYmKG49ITEsUCgpKSxpPSExLFcoKX0sbSgidGFsayIpLm9uY2xpY2s9KCk9Pmg/LmZsaXBNaWMoKSxtKCJjYW1lcmEiKS5vbmNsaWNrPSgpPT5oPy5mbGlwQ2FtZXJhKCk7bGV0IFRlPVZlKG0oImhhaXIiKSxtKCJ5b3UiKSxiPT57QT17Li4uQSwuLi5ifSxhcy5wdXQoQSksVS5sb29rKEEpLFRlKEEpLG90KCl9KTttKCJsb29rIikub25jbGljaz0oKT0+e1RlKEEpLG0oImxvb2tzIikuaGlkZGVuPSExLG0oImRvbmUiKS5mb2N1cygpfSxtKCJkb25lIikub25jbGljaz0oKT0+e20oImxvb2tzIikuaGlkZGVuPSEwLG0oImxvb2siKS5mb2N1cygpfSxhZGRFdmVudExpc3RlbmVyKCJvbmxpbmUiLCgpPT57dD8ucmVhZHlTdGF0ZSE9PTEmJihyPTAsdD8uY2xvc2UoKSxQKCkpfSksYWRkRXZlbnRMaXN0ZW5lcigicGFnZWhpZGUiLCgpPT57aSYmUyh7dHlwZToiaHVuZyJ9KX0pLGFkZEV2ZW50TGlzdGVuZXIoInBhZ2VzaG93IixiPT57Yi5wZXJzaXN0ZWQmJmxvY2F0aW9uLnJlbG9hZCgpfSksZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigidmlzaWJpbGl0eWNoYW5nZSIsKCk9Pntkb2N1bWVudC5oaWRkZW58fChnPy5jdHgucmVzdW1lKCksaD8ubWljcm9waG9uZT8uY3R4Py5yZXN1bWUoKSxpJiZuYXZpZ2F0b3Iud2FrZUxvY2s/LnJlcXVlc3QoInNjcmVlbiIpLmNhdGNoKCgpPT57fSkpfSksc2V0SW50ZXJ2YWwoKCk9PntpZihFKCksdD8ucmVhZHlTdGF0ZSE9PTEpcmV0dXJuO2xldCBiPURhdGUubm93KCktYTtpZihiPjI0ZTMpe2E9RGF0ZS5ub3coKTtsZXQgRD10O3Q9bnVsbCxELmNsb3NlKCksaD8ubGVhdmUoKSxQKCl9ZWxzZSBiPjExZTMmJmIlNGUzPDI2MCYmUygicGluZyIpfSwyNTApO2xldCBFZT17dmlkZW86IiIsZmFjZToiVGhleSBzZWUgeW91ciBkcmF3aW5nIix2b2ljZToiVGhleSBjYW4gb25seSBoZWFyIHlvdSIsaGVyZToiVGhleSBrbm93IHlvdSdyZSBoZXJlIixub3RoaW5nOiJOb3QgcmVhY2hpbmcgdGhlbSJ9O2Z1bmN0aW9uIHVzKGIsRCl7aWYoIWh8fG0oIm1pbmUiKS5oaWRkZW4pcmV0dXJuO2xldCBUPWgucmVhY2hpbmcsRz1oLmpvaW5lZCYmRC1oLmpvaW5lZEF0PDVlMyxZPWguY2FtZXJhPT09Im9uIixydD1ZJiYoVD09PSJ2aWRlbyJ8fEd8fGgudHJhY2tlci5zdGF0ZSE9PSJyZWFkeSImJlQhPT0ibm90aGluZyIpO1UuZHJhdyhZP2guZWNoby5sb29rKEQpOk5zLGIse3JlYWw6cnQsb3V0bGluZTohWX0pLG0oIm1pbmUiKS5jbGFzc0xpc3QudG9nZ2xlKCJmYWludCIsWSYmIUcmJihUPT09Im5vdGhpbmcifHxydCYmVCE9PSJ2aWRlbyIpKSxxKCJtaW5ld29yZCIsWT9HJiZUIT09InZpZGVvIj8iIjpUPT09ImZhY2UifHxUPT09InZpZGVvInx8aC5taWM9PT0ib24ifHxUIT09InZvaWNlIj9FZVtUXTpFZS5oZXJlOiJDYW1lcmEgaXMgb2ZmIil9bGV0IEllPWI9PntsZXQgRD1NYXRoLm1pbigxMDAsYi0obD8/YikpO2lmKGw9YixpJiZlKXtsZXQgVD1EYXRlLm5vdygpLEc9dS5lYXNlKGYubG9vayhUKSxUKSxZPVIubG9vaygpO2ZvcihsZXQgcnQgb2YgZi50YWtlVm9pY2UoVCkpZz8ucGxheShydCk7R3QoRyxwLGUubmFtZSxELCEwLFkpLFl8fEcubGV2ZWw9PT0iZmFjZSI/ZD0wOmR8fD1ULGgmJihoLmRvd249ZCYmVC1kPjE1MDA/IndlYWsiOiJmaW5lIiksdXMoRCxUKX1yZXF1ZXN0QW5pbWF0aW9uRnJhbWUoSWUpfTtQKCksVygpLHJlcXVlc3RBbmltYXRpb25GcmFtZShJZSksbG9jYXRpb24uc2VhcmNoLmluY2x1ZGVzKCJ0ZXN0IikmJihnbG9iYWxUaGlzLnN0aWxsSGVyZT17Z2V0IHNlZW4oKXtyZXR1cm4gZi5sb29rKERhdGUubm93KCkpfSxnZXQgbGF0ZSgpe3JldHVybiBNYXRoLnJvdW5kKGYudm9pY2VEZWxheSl9LGdldCBoZWFyZCgpe3JldHVybiBnPy5oZWFyZD8/MH0sZ2V0IGFuc3dlcmVkKCl7cmV0dXJuIGl9LGdldCBwYWNrZXRzKCl7cmV0dXJuIGYucGFja2V0c30sZ2V0IHZpZGVvKCl7cmV0dXJuIFIuc2hvd2luZ30sZ2V0IGZyYW1lcygpe3JldHVybiBSLnRpbWVzLmxlbmd0aH0sZ2V0IG1lKCl7cmV0dXJuIGgmJntjYW1lcmE6aC5jYW1lcmEsbWljOmgubWljLHRyYWNrZXI6aC50cmFja2VyLnN0YXRlLHJhdGU6TWF0aC5yb3VuZChoLnRyYWNrZXIucmF0ZSksdG9vazpNYXRoLnJvdW5kKGgudHJhY2tlci50b29rKSxsZXZlbDpoLmxpbmUubGV2ZWwsa2JwczpNYXRoLnJvdW5kKGgubGluZS5rYnBzKjEwKS8xMCxyZWFjaGluZzpoLnJlYWNoaW5nLHZpZGVvOmgudmlkZW8mJntzZW5kaW5nOmgudmlkZW8uc2VuZGluZyxzZWVuOmgudmlkZW8uc2VlbixrYnBzOk1hdGgucm91bmQoaC52aWRlby5rYnBzKSxyZXN0Ok1hdGgubWF4KDAsaC52aWRlby5yZXN0VW50aWwtRGF0ZS5ub3coKSl9fX19KX12YXIgWHQ9Y2xhc3N7a2Jwcz0xLzA7cXVldWU9W107Zmx5aW5nPVtdO2J5dGVzPTA7bGFzdD1udWxsO3JlY2VudD1bXTtjb25zdHJ1Y3Rvcih0LGU9MTgwKXt0aGlzLmRlbGl2ZXI9dCx0aGlzLmxhdGVuY3k9ZX1zZXROZXR3b3JrKHQpe3RoaXMua2Jwcz10fXNlbmQ9KHQsZSk9PntsZXQgcz17Ynl0ZXM6dCxsYXllcjplLGxlZnQ6KHQubGVuZ3RoK1N0KSo4fTtlPT09InN0YXR1cyI/dGhpcy5xdWV1ZS51bnNoaWZ0KHMpOnRoaXMucXVldWUucHVzaChzKX07ZHJvcD10PT57dGhpcy5xdWV1ZT10aGlzLnF1ZXVlLmZpbHRlcihlPT4hdC5pbmNsdWRlcyhlLmxheWVyKSl9O3RpY2sodCl7bGV0IGU9dGhpcy5rYnBzPT09MS8wPzEvMDoodC0odGhpcy5sYXN0Pz90KSkqdGhpcy5rYnBzO2Zvcih0aGlzLmxhc3Q9dDt0aGlzLnF1ZXVlLmxlbmd0aCYmZT4wOyl7bGV0IHM9dGhpcy5xdWV1ZVswXSxpPU1hdGgubWluKHMubGVmdCxlKTtpZihzLmxlZnQtPWksZS09aSxzLmxlZnQ+MClicmVhazt0aGlzLnF1ZXVlLnNoaWZ0KCksdGhpcy5ieXRlcys9cy5ieXRlcy5sZW5ndGgrU3QsdGhpcy5yZWNlbnQucHVzaCh7bm93OnQsc2l6ZTpzLmJ5dGVzLmxlbmd0aCtTdH0pLHRoaXMuZmx5aW5nLnB1c2goe2F0OnQrdGhpcy5sYXRlbmN5LGJ5dGVzOnMuYnl0ZXN9KX1mb3IodGhpcy5yZWNlbnQ9dGhpcy5yZWNlbnQuZmlsdGVyKHM9PnQtcy5ub3c8NGUzKTt0aGlzLmZseWluZy5sZW5ndGgmJnRoaXMuZmx5aW5nWzBdLmF0PD10Oyl0aGlzLmRlbGl2ZXIodGhpcy5mbHlpbmcuc2hpZnQoKS5ieXRlcyx0KX1iYWNrbG9nPSgpPT50aGlzLnF1ZXVlLnJlZHVjZSgodCxlKT0+dCtlLmxlZnQsMCkvTWF0aC5tYXgodGhpcy5rYnBzLC4wMDEpO2dldCByYXRlKCl7cmV0dXJuIHRoaXMucmVjZW50LnJlZHVjZSgodCxlKT0+dCtlLnNpemUsMCkqOC80ZTN9fTt2YXIgcXM9WzgzLDcyLDQ5XTtmdW5jdGlvbiBvcyhvKXtpZihxcy5zb21lKChyLGEpPT5vW2FdIT09cikpdGhyb3cgbmV3IEVycm9yKCJUaGlzIGlzIG5vdCBhIFN0aWxsIEhlcmUgcmVjb3JkaW5nLiIpO2xldCB0PW9bM118b1s0XTw8OCxlPUpTT04ucGFyc2UobmV3IFRleHREZWNvZGVyKCkuZGVjb2RlKG8uc3ViYXJyYXkoNSw1K3QpKSkscz1uZXcgY3QsaT1bXSxuPTUrdDtmb3IoO24rMjw9by5sZW5ndGg7KXtsZXQgcj1vW25dfG9bbisxXTw8OCxhPXMuZGVjb2RlKG8uc3ViYXJyYXkobisyLG4rMityKSk7bis9MityLGEmJihhLmtpbmQ9PT1JLnN0YXR1cz9pLnB1c2goe2tpbmQ6InN0YXR1cyIsdDphLnQscHJlc2VudDphLnByZXNlbnR9KTphLmtpbmQ9PT1JLnB1bHNlP2EuYmVhdHMuZm9yRWFjaChsPT5pLnB1c2goe2tpbmQ6ImJlYXQiLHQ6bH0pKTphLmtpbmQ9PT1JLmJyZWF0aD9hLnZhbHVlcy5mb3JFYWNoKChsLGgpPT5pLnB1c2goe2tpbmQ6ImJyZWF0aCIsdDphLnQtKGEudmFsdWVzLmxlbmd0aC0xLWgpKmZ0LHZhbHVlOmwsc3RlYWR5OmEuc3RlYWR5fSkpOmEua2luZD09PUkudm9pY2U/YS5waWVjZXMuZm9yRWFjaCgobCxoKT0+aS5wdXNoKHtraW5kOiJ2b2ljZSIsdDphLnQraCpILHBpZWNlOmx9KSk6YS5mcmFtZXMuZm9yRWFjaCgobCxoKT0+aS5wdXNoKHtraW5kOiJmYWNlIix0OmEudC0oYS5mcmFtZXMubGVuZ3RoLTEtaCkqYS5zdGVwLHBvaW50czpsLHRhbGtpbmc6YS50YWxraW5nfSkpKX1yZXR1cm4gaS5zb3J0KChyLGEpPT5yLnQtYS50KSx7Li4uZSxldmVudHM6aX19dmFyIGJlPTMwLFJzPSJNNiA0aDR2MTZINnpNMTQgNGg0djE2aC00eiIsVXM9Ik03IDRsMTMgOC0xMyA4eiIsQyxNdCxBdCxndCxhdCxudD1udWxsLEI9MCxRdD0wLHh0PSExLGtlPSExLGNzPSExLGl0PWJlLHZlPW51bGw7ZnVuY3Rpb24gJHMobyl7bGV0IHQ9QXQubmVlZHMsZT1bWzAsMF0sWy4xLDBdLFsuMTEsdC5wdWxzZV0sWy4zNix0LmJyZWF0aCouOThdLFsuMzcsdC5icmVhdGhdLFsuNjYsdC5mYWNlKi45OF0sWy42Nyx0LmZhY2VdLFsxLGJlXV07Zm9yKGxldCBzPTE7czxlLmxlbmd0aDtzKyspaWYobzw9ZVtzXVswXSl7bGV0W2ksbl09ZVtzLTFdLFtyLGFdPWVbc10sbD0oby1pKS8oci1pKTtyZXR1cm4gbj4wP24qKGEvbikqKmw6bDwxPzA6YX1yZXR1cm4gYmV9ZnVuY3Rpb24gcnMoKXthdD1uZXcgWCxndD1uZXcgWHQoKG8sdCk9PmF0LmFjY2VwdChvLHQpKSxBdD1uZXcgZXQoZ3Quc2VuZCxndC5kcm9wLGd0LmJhY2tsb2cpLEF0LnVzZVZvaWNlKEMudm9pY2UpLE10PW5ldyBWKEMubG9vayksbnQ/Lmh1c2goKSxCPVF0PTB9ZnVuY3Rpb24gTWUobyl7Qis9byxBdC5zZXROZXR3b3JrKGl0KSxndC5zZXROZXR3b3JrKGl0KTtsZXQgdD1DLmV2ZW50cztmb3IoO1F0PHQubGVuZ3RoJiZ0W1F0XS50PD1COylBdC50YWtlKHRbUXQrK10pO2d0LnRpY2soQil9ZnVuY3Rpb24gZnMobyl7bGV0IHQ9TWF0aC5taW4oMTAwLG8tKHZlPz9vKSk7aWYodmU9byx4dCl7TWUodCk7Zm9yKGxldCBpIG9mIGF0LnRha2VWb2ljZShCKSludD8ucGxheShpKTtsZXQgZT1hdC5sb29rKEIpO0I8MjYwMCYmQy52b2ljZSYmZS5sZXZlbD09PSJ3YWl0aW5nIj9NdC5mYWRlLmJvZHk9MTpHdChlLE10LEMubmFtZSx0LEMudm9pY2UpO2xldCBzPU1hdGgubWluKEIsQy5sZW5ndGgpO20oImJhciIpLmZpcnN0RWxlbWVudENoaWxkLnN0eWxlLndpZHRoPWAke3MvQy5sZW5ndGgqMTAwfSVgLHEoImNsb2NrIixgJHtNYXRoLmZsb29yKHMvNmU0KX06JHtTdHJpbmcoTWF0aC5mbG9vcihzLzFlMyklNjApLnBhZFN0YXJ0KDIsIjAiKX1gKSxCPj1DLmxlbmd0aCYmKFEoITEpLG10KCJ0aGF0IHdhcyB0aGUgbWludXRlIixDLm1hZGVVcD8iSW4gYSByZWFsIGNhbGwsIGV2ZXJ5IG1vdmVtZW50IGNvbWVzIGZyb20gdGhlIHBlcnNvbidzIGNhbWVyYS4gVGhpcyBtaW51dGUgd2FzIG1hZGUgdXAgdG8gc2hvdyB0aGUgZHJhd2luZy4iOmBUaGlzIHdhcyBhIHJlY29yZGluZywgbm90IGEgbGl2ZSBjYWxsLiR7Y3M/IiI6YCBTdGlsbCBIZXJlIGlzICR7eGVbMF0udG9Mb3dlckNhc2UoKX0ke3hlLnNsaWNlKDEpfWB9YCwiUGxheSBhZ2FpbiIpKX1yZXF1ZXN0QW5pbWF0aW9uRnJhbWUoZnMpfWZ1bmN0aW9uIGpzKCl7aWYoIShDLnZvaWNlfHxCKSlmb3IoO0I8OTAwOylNZSgxZTMvNjApLE10LnVwZGF0ZShhdC5sb29rKEIpLDFlMy82MCl9ZnVuY3Rpb24gUShvKXtvJiZqcygpLHh0PW8sa2U9ITEsdmU9bnVsbCxvP250Py5jdHgucmVzdW1lKCk6bnQ/Lmh1c2goKSxtKCJpY29uIikuc2V0QXR0cmlidXRlKCJkIixvP1JzOlVzKSxtKCJ0b2dnbGUiKS5zZXRBdHRyaWJ1dGUoImFyaWEtbGFiZWwiLG8/IlBhdXNlIjoiUGxheSIpfWZ1bmN0aW9uIGxzKCl7bGV0IG89bSgibmV0d29yayIpLnZhbHVlLzFlMztpdD0kcyhvKSxtKCJuZXR3b3JrIikuc3R5bGUuc2V0UHJvcGVydHkoIi0tYXQiLGAke28qMTAwfSVgKTtsZXQgdD1pdD09PTA/Im5vIHNpZ25hbCI6YCR7aXQ8MT9pdC50b0ZpeGVkKDEpOk1hdGgucm91bmQoaXQpfSBrYml0L3NgO20oInNwZWVkIikudGV4dENvbnRlbnQ9dCxtKCJuZXR3b3JrIikuc2V0QXR0cmlidXRlKCJhcmlhLXZhbHVldGV4dCIsdCl9dmFyIHhlPSJBIGNhbGwgdGhhdCBzaG93cyB5b3UncmUgdGhlcmUgd2hlbiB0aGUgbmV0d29yayBjYW4ndCBjYXJyeSB2aWRlby4iO2FzeW5jIGZ1bmN0aW9uIGRzKG8sdD0hMSl7dCYmZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QuYWRkKCJmcm9udCIpLGNzPXQsQz1vcyhvKTtsZXQgZT1uZXcgRGF0ZShgJHtDLm1hZGVBdH1UMTI6MDBgKS50b0xvY2FsZURhdGVTdHJpbmcodm9pZCAwLHtkYXk6Im51bWVyaWMiLG1vbnRoOiJsb25nIix5ZWFyOiJudW1lcmljIn0pO20oImxhYmVsIikudGV4dENvbnRlbnQ9Qy5tYWRlVXA/InJlY29yZGluZywgbWFkZS11cCBtb3ZlbWVudCI6YHJlY29yZGluZywgJHtlfWAsbSgibmV0d29yayIpLmFkZEV2ZW50TGlzdGVuZXIoImlucHV0IiwoKT0+e2xzKCksIXh0JiZtKCJyaW5nIikuaGlkZGVuJiZtKCJlbmQiKS5oaWRkZW4mJlEoITApfSksbSgidG9nZ2xlIikuYWRkRXZlbnRMaXN0ZW5lcigiY2xpY2siLCgpPT5RKCF4dCkpLG0oImFnYWluIikuYWRkRXZlbnRMaXN0ZW5lcigiY2xpY2siLCgpPT57bSgiZW5kIikuaGlkZGVuPSEwLHJzKCksUSghMCl9KSxkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCJ2aXNpYmlsaXR5Y2hhbmdlIiwoKT0+e2RvY3VtZW50LmhpZGRlbj94dCYmKFEoITEpLGtlPSFDLnZvaWNlKTprZSYmUSghMCl9KSxycygpLGxzKCkscSgibmFtZSIsQy5uYW1lKSxyZXF1ZXN0QW5pbWF0aW9uRnJhbWUoZnMpO2xldCBzPXQmJm1hdGNoTWVkaWEoIihtaW4td2lkdGg6OTAwcHgpIikubWF0Y2hlcztpZihDLnZvaWNlfHx0JiYhcyl7bGV0IGk9Qy52b2ljZSYmaW1wb3J0KG5ldyBVUkwoIi9zb3VuZC5qcyIsbG9jYXRpb24uaHJlZikuaHJlZikuY2F0Y2goKCk9Pm51bGwpO0t0KEMubG9vaywhMCksdCYmIXM/cHQoe2JpZzoiU3RpbGwgSGVyZSIsc21hbGw6eGUsYnV0dG9uOiJTZWUgaG93IGl0IHdvcmtzIixub3RlOkMubWFkZVVwPyJPbmUgbWludXRlIHdpdGggbWFkZS11cCBtb3ZlbWVudC4gTm9ib2R5IHdhcyBtZWFzdXJlZC4gRHJhZyB0aGUgc2xpZGVyIHRvIHdlYWtlbiB0aGUgbmV0d29yay4iOmBPbmUgcmVhbCBtaW51dGUsIHJlY29yZGVkIG9uICR7ZX0uIEl0IGlzbid0IGxpdmUuIERyYWcgdGhlIHNsaWRlciB0byB3ZWFrZW4gdGhlIG5ldHdvcmsuYH0pOnB0KHtiaWc6Qy5uYW1lLHNtYWxsOiJvbmUgbWludXRlLCBrZXB0IGZyb20gYSBjYWxsIixidXR0b246IlBsYXkiLG5vdGU6YFRoaXMgaXMgYSByZWNvcmRpbmcgZnJvbSAke2V9LiBJdCBpc24ndCBsaXZlLiBWaWRlbyBpcyBuZXZlciBrZXB0LCBvbmx5IHRoZWlyIHZvaWNlIGFuZCB3aGF0IHRoZSBjYW1lcmEgcmVhZC5gfSksbSgiYW5zd2VyIikub25jbGljaz1hc3luYygpPT57aWYoWXQoKSwhQy52b2ljZSlyZXR1cm4gUSghMCk7bnQ9bmV3IHV0O2xldCBuPWF3YWl0IGk7biYmYXdhaXQgbnQubG9hZChuLk9wdXNEZWNvZGVyKSxRKCEwKX19ZWxzZSBRKCEwKTtsb2NhdGlvbi5zZWFyY2guaW5jbHVkZXMoInRlc3QiKSYmKGdsb2JhbFRoaXMuc3RpbGxIZXJlPXtnZXQgc2Vlbigpe3JldHVybiBhdC5sb29rKEIpfSxnZXQgY2xvY2soKXtyZXR1cm4gQn0sZ2V0IGhlYXJkKCl7cmV0dXJuIG50Py5oZWFyZH0sanVtcChpKXtmb3IoO0I8aTspTWUoMWUzLzYwKSxNdC51cGRhdGUoYXQubG9vayhCKSwxZTMvNjApfSxwbGF5OlF9KX12YXJbLEFlLFp0XT1sb2NhdGlvbi5wYXRobmFtZS5zcGxpdCgiLyIpO3RyeXtpZihKdCgpLEFlPT09ImMiJiZadClocyhadCk7ZWxzZXtsZXQgbztpZihBZT09PSJtIiYmWnQpe2xldCB0PWF3YWl0IGZldGNoKGAvbWludXRlLyR7WnR9YCk7aWYodC5zdGF0dXM9PT00MDQpdGhyb3cgbmV3IEVycm9yKCJUaGlzIG1pbnV0ZSB3YXMgZGVsZXRlZCwgb3IgdGhlIGxpbmsgaXMgaW5jb21wbGV0ZS4iKTtpZighdC5vayl0aHJvdyBuZXcgRXJyb3IoIlRoZSByZWNvcmRpbmcgZGlkbid0IGxvYWQuIENoZWNrIHlvdXIgY29ubmVjdGlvbiBhbmQgcmVmcmVzaC4iKTtvPW5ldyBVaW50OEFycmF5KGF3YWl0IHQuYXJyYXlCdWZmZXIoKSl9ZWxzZSBnbG9iYWxUaGlzLlNUSUxMX0hFUkVfRklMRT9vPVVpbnQ4QXJyYXkuZnJvbShhdG9iKGdsb2JhbFRoaXMuU1RJTExfSEVSRV9GSUxFKSx0PT50LmNoYXJDb2RlQXQoMCkpOm89bmV3IFVpbnQ4QXJyYXkoYXdhaXQoYXdhaXQgZmV0Y2goIi9kZW1vLnN0aWxsIikpLmFycmF5QnVmZmVyKCkpO2F3YWl0IGRzKG8sIUFlJiYhZ2xvYmFsVGhpcy5TVElMTF9IRVJFX0ZJTEUpfX1jYXRjaChvKXtjb25zb2xlLmVycm9yKG8pLG0oImxhYmVsIikuaGlkZGVuPSEwLGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoImZvb3RlciIpLmhpZGRlbj0hMCxtKCJ3b3JkcyIpLmNsYXNzTmFtZT0ib24iLG0oImJpZyIpLnRleHRDb250ZW50PSJjYW4ndCBvcGVuIHRoaXMiLG0oInNtYWxsIikudGV4dENvbnRlbnQ9by5tZXNzYWdlfQo8L3NjcmlwdD4KPC9ib2R5Pgo8L2h0bWw+Cg==", "base64") }, "sound.js": { type: "text/javascript; charset=utf-8", body: Buffer.from("dmFyIGllPU9iamVjdC5jcmVhdGU7dmFyIEI9T2JqZWN0LmRlZmluZVByb3BlcnR5O3ZhciByZT1PYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yO3ZhciBzZT1PYmplY3QuZ2V0T3duUHJvcGVydHlOYW1lczt2YXIgb2U9T2JqZWN0LmdldFByb3RvdHlwZU9mLG5lPU9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHk7dmFyIGFlPShuLGgpPT4oKT0+KGh8fG4oKGg9e2V4cG9ydHM6e319KS5leHBvcnRzLGgpLGguZXhwb3J0cyk7dmFyIGhlPShuLGgsZSxzKT0+e2lmKGgmJnR5cGVvZiBoPT0ib2JqZWN0Inx8dHlwZW9mIGg9PSJmdW5jdGlvbiIpZm9yKGxldCB0IG9mIHNlKGgpKSFuZS5jYWxsKG4sdCkmJnQhPT1lJiZCKG4sdCx7Z2V0OigpPT5oW3RdLGVudW1lcmFibGU6IShzPXJlKGgsdCkpfHxzLmVudW1lcmFibGV9KTtyZXR1cm4gbn07dmFyIEhlPShuLGgsZSk9PihlPW4hPW51bGw/aWUob2UobikpOnt9LGhlKGh8fCFufHwhbi5fX2VzTW9kdWxlP0IoZSwiZGVmYXVsdCIse3ZhbHVlOm4sZW51bWVyYWJsZTohMH0pOmUsbikpO3ZhciBHPWFlKChNZSwkKT0+eyQuZXhwb3J0cz1Xb3JrZXJ9KTt2YXIgY2U9KG4saD00Mjk0OTY3Mjk1LGU9Nzk3NjQ5MTkpPT57bGV0IHM9bmV3IEludDMyQXJyYXkoMjU2KSx0LG8scix1PWg7Zm9yKHQ9MDt0PDI1Njt0Kyspe2ZvcihyPXQ8PDI0LG89ODtvPjA7LS1vKXI9MjE0NzQ4MzY0OCZyP3I8PDFeZTpyPDwxO3NbdF09cn1mb3IodD0wO3Q8bi5sZW5ndGg7dCsrKXU9dTw8OF5zWzI1NSYodT4+MjReblt0XSldO3JldHVybiB1fTt2YXIgTj0obixoPWNlKT0+e2xldCBlPUg9Pm5ldyBVaW50OEFycmF5KEgubGVuZ3RoLzIpLm1hcCgoKHAsYik9PnBhcnNlSW50KEguc3Vic3RyaW5nKDIqYiwyKihiKzEpKSwxNikpKSxzPUg9PmUoSClbMF0sdD1uZXcgTWFwO1ssODM2NCwsODIxOCw0MDIsODIyMiw4MjMwLDgyMjQsODIyNSw3MTAsODI0MCwzNTIsODI0OSwzMzgsLDM4MSwsLDgyMTYsODIxNyw4MjIwLDgyMjEsODIyNiw4MjExLDgyMTIsNzMyLDg0ODIsMzUzLDgyNTAsMzM5LCwzODIsMzc2XS5mb3JFYWNoKCgoSCxwKT0+dC5zZXQoSCxwKSkpO2xldCBvPW5ldyBVaW50OEFycmF5KG4ubGVuZ3RoKSxyLHUsTSxtPSExLGM9MCxhPTQyLGQ9bi5sZW5ndGg+MTMmJm4uc3Vic3RyaW5nKDAsOSk9PT0iZHluRW5jb2RlIixmPTA7ZCYmKGY9MTEsdT1zKG4uc3Vic3RyaW5nKDksZikpLHU8PTEmJihmKz0yLGE9cyhuLnN1YnN0cmluZygxMSxmKSkpLHU9PT0xJiYoZis9OCxNPShIPT5uZXcgRGF0YVZpZXcoZShIKS5idWZmZXIpLmdldEludDMyKDAsITApKShuLnN1YnN0cmluZygxMyxmKSkpKTtsZXQgeT0yNTYtYTtmb3IobGV0IEg9ZjtIPG4ubGVuZ3RoO0grKylpZihyPW4uY2hhckNvZGVBdChIKSxyIT09NjF8fG0pe2lmKHI9PT05MiYmSDxuLmxlbmd0aC01JiZkKXtsZXQgcD1uLmNoYXJDb2RlQXQoSCsxKTtwIT09MTE3JiZwIT09ODV8fChyPXBhcnNlSW50KG4uc3Vic3RyaW5nKEgrMixIKzYpLDE2KSxIKz01KX1pZihyPjI1NSl7bGV0IHA9dC5nZXQocik7cCYmKHI9cCsxMjcpfW0mJihtPSExLHItPTY0KSxvW2MrK109cjxhJiZyPjA/cit5OnItYX1lbHNlIG09ITA7bGV0IF89by5zdWJhcnJheSgwLGMpO2lmKGQmJnU9PT0xKXtsZXQgSD1oKF8pO2lmKEghPT1NKXtsZXQgcD0iRGVjb2RlIGZhaWxlZCBjcmMzMiB2YWxpZGF0aW9uIjt0aHJvdyBjb25zb2xlLmVycm9yKCJgc2ltcGxlLXllbmNgXG4iLHArYApgLCJFeHBlY3RlZDogIitNKyI7IEdvdDogIitIK2AKYCwiVmlzaXQgaHR0cHM6Ly9naXRodWIuY29tL2VzaGF6L3NpbXBsZS15ZW5jIGZvciBtb3JlIGluZm9ybWF0aW9uIiksRXJyb3IocCl9fXJldHVybiBffTtmdW5jdGlvbiBsKCl7bGV0IG49VWludDhBcnJheSxoPUZsb2F0MzJBcnJheTtsLm1vZHVsZXN8fE9iamVjdC5kZWZpbmVQcm9wZXJ0aWVzKGwse21vZHVsZXM6e3ZhbHVlOm5ldyBXZWFrTWFwfSxzZXRNb2R1bGU6e3ZhbHVlKGUscyl7bC5tb2R1bGVzLnNldChlLFByb21pc2UucmVzb2x2ZShzKSl9fSxnZXRNb2R1bGU6e3ZhbHVlKGUscyl7bGV0IHQ9bC5tb2R1bGVzLmdldChlKTtyZXR1cm4gdHx8KHM/dD1XZWJBc3NlbWJseS5jb21waWxlKE4ocykpOihzPWUud2FzbSx0PWwuaW5mbGF0ZUR5bkVuY29kZVN0cmluZyhzKS50aGVuKG89PldlYkFzc2VtYmx5LmNvbXBpbGUobykpKSxsLm1vZHVsZXMuc2V0KGUsdCkpLHR9fSxjb25jYXRGbG9hdDMyOnt2YWx1ZShlLHMpe2xldCB0PW5ldyBoKHMpLG89MCxyPTA7Zm9yKDtvPGUubGVuZ3RoOyl0LnNldChlW29dLHIpLHIrPWVbbysrXS5sZW5ndGg7cmV0dXJuIHR9fSxnZXREZWNvZGVkQXVkaW86e3ZhbHVlOihlLHMsdCxvLHIpPT4oe2Vycm9yczplLGNoYW5uZWxEYXRhOnMsc2FtcGxlc0RlY29kZWQ6dCxzYW1wbGVSYXRlOm8sYml0RGVwdGg6cn0pfSxnZXREZWNvZGVkQXVkaW9NdWx0aUNoYW5uZWw6e3ZhbHVlKGUscyx0LG8scix1KXtsZXQgTT1bXSxtLGM7Zm9yKG09MDttPHQ7bSsrKXtsZXQgYT1bXTtmb3IoYz0wO2M8cy5sZW5ndGg7KWEucHVzaChzW2MrK11bbV18fFtdKTtNLnB1c2gobC5jb25jYXRGbG9hdDMyKGEsbykpfXJldHVybiBsLmdldERlY29kZWRBdWRpbyhlLE0sbyxyLHUpfX0saW5mbGF0ZUR5bkVuY29kZVN0cmluZzp7dmFsdWUoZSl7cmV0dXJuIGU9TihlKSxuZXcgUHJvbWlzZShzPT57bGV0IHQ9U3RyaW5nLnJhd2BkeW5FbmNvZGUwMTI4MDRjNzg4NmQowonCm8KVKSgoKCk+K8KIKsKnwqcpwqfCiCzCp8KnwqfCpynCp8KIK8KnwqfCpynCpysuLSgpKCopLSspKMKILjcqwqcpacK4wrgsM8KnKGnCuMK4LDMvRysuwpXCjcKVwpfCmsKhKigswpjCncKOwo4oLDPCh8KHwpDCjcKJwpjCh8KKwonCm8KNKykyw6U6LcKcKSzCp0goUCpESSpIKFAqQEkrK2hIKUgqcixoSChIKFAqPEosaSnCkl4qPEgsSChQKjTCklUoKEktSChIKmkwwpJKLF4qREgrSC1IKsKcwppJK0gsSSo0KTMzSChIKkgpwpNeKkRIKEgrSCnCnV4qQEgracKnSCnCnGnCp8Kbwpkzw6YqKS7Cp0soaUjCk0kvK8KnSCxpSG4swqdIK2koSCtpKHJDSjBJLEgqSS0raEgsLGhIKEgtVikoaSnCnMKSSi5ILlcpKGkpwpJjKShILGkpwpNJLEgtaSrCkkktNCkzM2koSS4qaEgoVikoSCtuNShIKGkqwpJJLWkoSSxpKUkuK2hILGkqwpJKK2lIbixoaShJLWkqSSwraEgsSC/CkkgtYykoSCxpRm4saGkoSSwraEgsSDBuNS1IKlYpKEooLGhIL0goaSnCnMKSSihIKFYpKEooaSnCkmMpKEgpSChpKcKcwpJILGMpKDNIKmkqwpJJKkgsaSnCkkksNCgzKC1IKEgswpJXKShILcKSSS1ILGkqwpJJLDQpMygzKDNILEgtwpJJMUgrSSxILmkpwpxIMVYpKMKTSi5pKHY1KDMzSC4tSChILMKSaShjKShILGkqwpJJLDQpMzMzwpYpLcKnaSpJKivCp0gqaUhuLGhpwp43M0gsSChpKTgoSCvCmkorSClQKihIKsKSVikoSi3Ck3IswqdIKVAqLEguaSnCnMKSSCtILMKTaSnCnMKSVikoLUgqaSrCkkkqSCtpKcKcSStILUguwpJJLkgsSC3CkmkpwpxJLDQpMzMzw4MrKS3Cp2nDuDdpKF4qKGnDvDdJLCpoK2hIK2lEbixoKmhpbEkraSlJLCtoSCssaEgracO0N8KSSCxjKShpKUgracK0OMKSVykowpxILMKSSSxIK2kqwpJJKzQpLStoSChIKTgqSi1pKHA1LipoKmgqaEgtaScpdSxoSChQKihKKyxoSChQKjBKLEgoUCosbjUwSCtILMKSSC1iKCgzSChQKjBpKcKSSS40KTNILWnCqCpuNSpILWnDhSpzLGhpwp43M0gtaSnCnEorVikmK0ksSChIK1Ypw6YsOChJLkgoSCo4KkotaShwNTFILWkpwpxKK2nCuDfCklYpKEgoSCtpw7g3wpJWKSg4KMKSSi9IKFAqMEorcyxoacKdNzNIK0gsSC7CkkoswpJJLkgoUCoobTUoSC5IKFAqLHM1LitoSCxtNSpIKFAqKEouSCvCkkguSCtIL8KTwpJVKChiKChIKEgoUCowaSnCkkorXiowSCxpKcKTSSw0KDMoM0goSC5eKjAzSC1pwqgqbzUpMzNpKDczKDMoMy1ILEgraSnCnmMpKEgsaSrCkkksSCtpKcKSSSs0KTMzaSlJLTNILTMhMikwwqdLKGkYMsKTSixMKEgsSCheKihILEgqXio0SCxpKF4qMEgsaSheKkRILGooXyo8SCxIKVAqKF4qLEgsSCtQKiheKjgqaCpoK2hILGkpOChJM2nCp0kqKmgqaCpoKmgqaCpoKmhILGkqOCg2KygpLDAzSCxqKF8qQGkqSS1ILFAqPEouaSzCkkooSCxQKjhKL3M1MEgsSC5pK8KSSjBeKjxpwqZJKkguSCxQKjRKMcKSSi5VKCpILlUoKEoywptpJylvNS9ILlUoKUkuSCxIKF4qPEgwSDHCklUoKEguaTDCnEouacKnwptpMMKeaScpwplvNS9IL0guSDLCmkoqSCjCkkoucTUwSCxQKjBKL0gqwpJJLUgsUCooSjAsaEgsUCosSC1xLGhpKUktNDIzK2hIKm01K0gvSDDCkkgoSDHCklUoKGIoKEgvaSnCkkkvSChpKcKSSShIKmkpwpNJKjQoMygzSCxILl4qPEgsSC1eKjA0KjNpw5gxVSgoNStpKEkoacKoN2kIMV4qKGkkNmnDqDFeKihpwrA3acOoNl4qKGnCrDdpw4g2XiooK2hIKGnDiCpuLGhpw4gqSSgraEgoacKoLG4saGnCqCxJKCtoSChpw5gsbixoacOYLEkoK2hIKGnDqCxvLGhILGkYLcKSSCjCkmkwYykoSChpKsKSSSg0KTMzacOoMWkIMUgsaRgtwpJpw4gqOClCaShJKCtoSChpZG8saEgsaRgtwpJIKMKSaS1jKShIKGkqwpJJKDQpMzNpw4g2acOoNkgsaRgtwpJpRjgpQmnDmDFpKWIoKDQxLUgsaRgtwpJIKMKSaS9jKShIKGkqwpJJKDQpMygzKC1ILGkYLcKSSCjCkmkxYykoSChpKsKSSSg0KTMoMygtSCxpGC3CkkgowpJpMGMpKEgoaSrCkkkoNCkzKDMoM0gsSC9eKjBILEgoXio8M2koSSo0KjNILEgsacK4KcKSXipUSCxILGnDuC3Ckl4qUEgsSCxpWMKSXipMSCxILGkYKMKSXipISCxpLTgoSShILGktOChJLWnCpUkqSCxpLDgoSS5IKGlFckgtaUVywpo1KUgoacKpKsKSSTFILWkpwpJJMGkoaTtILmkswpJKKGkoSChpKHJDSijCk0oqSCppO3NDSSppwqgxSS1IKEkvK2hILyxoSCxpGC3CkkgtVikoaSnCnMKSSCxpKzgoYykoSC9pKcKTSS9ILWkqwpJJLUgqaSnCkkkqNCktSChpKcKcacKoMcKSSS8raEgoSCpvLGhILGkYLcKSSC9WKShpKcKcwpJpKGMpKEgvaSrCkkkvSChpKcKSSSg0KTMzacKkSSpILGnDuC3CkkgsacK4KcKSSCxpGC3Ckmk7OCk1K0gwSDHCkkkyaShJLStoSC1IMnAsaEgsSCxpUMKSOCpKKmkocDUtSCppN3UsaEgsaRgtwpJILWkpwpzCkkgqYykoSC1pKcKSSS00KjNpKEkvaStJLmkrSSgqaCpoKmhIKmk4wpM2KigqKTNILW0saGnCo0kqNDAzSC1pKcKcSCzCklcpFi1JL2kqSSg0KTNpM0kuaS9JKDNIMkgsSCg4KEguwpJKKEgtwpJKLnAsaGnCokkqNC4zSCxpGC3CkkgtaSnCnMKSSSoraEgoLGhIKkgvYykoSCppKsKSSSpIKGkpwpNJKDQpLUguSS00KzMoMygzM0gsVykYMW0saGnCn0kqNCwzSCxpw7gtwpJILGnCuCnCkkgsaRgtwpJIMTgpSigsaGnCoUkqSChpKHA1LEgxSCxWKcO6LUgsVinDuC3Ckm81LDNILGkYKMKSSCxpWMKSSCxpGC3CkkgxaSnCnMKSSDA4KUooLGhpwqBJKkgoaShwNSxIMEgsVinCmkgsVinCmMKSbzUsM0gsSCxpUMKSSCxpSMKSOCtJKjQrMygzKDNILGkkNmnCrDc4K0kqM0gqSDPCmm01KDNpKUktSCppKHI1KTNIKUgsUCowXiooSCtILFAqPF4qKEgqSS0zSCxpGDLCkkwoSC0zM8OBKSsoacKoMDNiKygsKC0oLigvKDAoMSgyKDMoNSg3KDkoOyg/KEMoRyhLKFMoWyhjKGsoeyjCiyjCmyjCqyjDiyjDqygLKCopKGnDuDAzTykoKSgpKCkoKigqKCooKigrKCsoKygrKCwoLCgsKCwoLSgtKC0oLShpwqgxM004KDkoOigoKDAoLygxKC4oMigtKDMoLCg0KCsoNSgqKDYoKSg3KFQ3wpzCicKawo/CjcKcwofCjsKNwonCnMKdwprCjcKbKlM3wpXCncKcwonCisKUwo1Vwo/ClMKXworCicKUwptTMMKbwpHCj8KWVcKNwqDCnGA7bC5nZXRNb2R1bGUobCx0KS50aGVuKG89PldlYkFzc2VtYmx5Lmluc3RhbnRpYXRlKG8se30pKS50aGVuKCh7ZXhwb3J0czpvfSk9PntsZXQgcj1uZXcgTWFwKE9iamVjdC5lbnRyaWVzKG8pKSx1PXIuZ2V0KCJwdWZmIiksTT1yLmdldCgibWVtb3J5IikuYnVmZmVyLG09bmV3IG4oTSksYz1uZXcgRGF0YVZpZXcoTSksYT1yLmdldCgiX19oZWFwX2Jhc2UiKSxkPWUubGVuZ3RoLGY9YTthKz00LGMuc2V0SW50MzIoZixkLCEwKTtsZXQgeT1hO2ErPWQsbS5zZXQoZSx5KTtsZXQgXz1hO2ErPTQsYy5zZXRJbnQzMihfLG0uYnl0ZUxlbmd0aC1hLCEwKSx1KGEsXyx5LGYpLHMobS5zbGljZShhLGErYy5nZXRJbnQzMihfLCEwKSkpfSl9KX19fSksT2JqZWN0LmRlZmluZVByb3BlcnR5KHRoaXMsIndhc20iLHtlbnVtZXJhYmxlOiEwLGdldDooKT0+dGhpcy5fd2FzbX0pLHRoaXMuZ2V0T3V0cHV0Q2hhbm5lbHM9KGUscyx0KT0+e2xldCBvPVtdLHI9MDtmb3IoO3I8czspby5wdXNoKGUuc2xpY2Uocip0LHIrKyp0K3QpKTtyZXR1cm4gb30sdGhpcy5hbGxvY2F0ZVR5cGVkQXJyYXk9KGUscyx0PSEwKT0+e2xldCBvPXRoaXMuX3dhc20ubWFsbG9jKHMuQllURVNfUEVSX0VMRU1FTlQqZSk7cmV0dXJuIHQmJnRoaXMuX3BvaW50ZXJzLmFkZChvKSx7cHRyOm8sbGVuOmUsYnVmOm5ldyBzKHRoaXMuX3dhc20uSEVBUCxvLGUpfX0sdGhpcy5mcmVlPSgpPT57dGhpcy5fcG9pbnRlcnMuZm9yRWFjaChlPT57dGhpcy5fd2FzbS5mcmVlKGUpfSksdGhpcy5fcG9pbnRlcnMuY2xlYXIoKX0sdGhpcy5jb2RlVG9TdHJpbmc9ZT0+e2xldCBzPVtdLHQ9bmV3IFVpbnQ4QXJyYXkodGhpcy5fd2FzbS5IRUFQKTtmb3IobGV0IG89dFtlXTtvIT09MDtvPXRbKytlXSlzLnB1c2gobyk7cmV0dXJuIFN0cmluZy5mcm9tQ2hhckNvZGUuYXBwbHkobnVsbCxzKX0sdGhpcy5hZGRFcnJvcj0oZSxzLHQsbyxyLHUpPT57ZS5wdXNoKHttZXNzYWdlOnMsZnJhbWVMZW5ndGg6dCxmcmFtZU51bWJlcjpvLGlucHV0Qnl0ZXM6cixvdXRwdXRTYW1wbGVzOnV9KX0sdGhpcy5pbnN0YW50aWF0ZT0oZSxzKT0+KHMmJmwuc2V0TW9kdWxlKGUscyksdGhpcy5fd2FzbT1uZXcgZShsKS5pbnN0YW50aWF0ZSgpLHRoaXMuX3BvaW50ZXJzPW5ldyBTZXQsdGhpcy5fd2FzbS5yZWFkeS50aGVuKCgpPT50aGlzKSl9dmFyIEw9SGUoRygpLDEpO3ZhciB1ZT0oKT0+Z2xvYmFsVGhpcy5Xb3JrZXJ8fEwuZGVmYXVsdCxTPWNsYXNzIGV4dGVuZHMgdWUoKXtjb25zdHJ1Y3RvcihoLGUscyx0KXtsLm1vZHVsZXN8fG5ldyBsO2xldCBvPWwubW9kdWxlcy5nZXQocyk7aWYoIW8pe2xldCByPSJ0ZXh0L2phdmFzY3JpcHQiLHUsTT1gJ3VzZSBzdHJpY3QnOygkeygobSxjLGEpPT57bGV0IGQsZix5PW5ldyBQcm9taXNlKF89PntmPV99KTtzZWxmLm9ubWVzc2FnZT0oe2RhdGE6e2lkOl8sY29tbWFuZDpILGRhdGE6cH19KT0+e2xldCBiPXksQT17aWQ6X30sejtIPT09ImluaXQiPyhPYmplY3QuZGVmaW5lUHJvcGVydGllcyhtLHtXQVNNQXVkaW9EZWNvZGVyQ29tbW9uOnt2YWx1ZTpjfSxFbXNjcmlwdGVuV0FTTTp7dmFsdWU6YX0sbW9kdWxlOnt2YWx1ZTpwLm1vZHVsZX0saXNXZWJXb3JrZXI6e3ZhbHVlOiEwfX0pLGQ9bmV3IG0ocC5vcHRpb25zKSxmKCkpOkg9PT0iZnJlZSI/ZC5mcmVlKCk6SD09PSJyZWFkeSI/Yj1iLnRoZW4oKCk9PmQucmVhZHkpOkg9PT0icmVzZXQiP2I9Yi50aGVuKCgpPT5kLnJlc2V0KCkpOihPYmplY3QuYXNzaWduKEEsZFtIXShBcnJheS5pc0FycmF5KHApP3AubWFwKFQ9Pm5ldyBVaW50OEFycmF5KFQpKTpuZXcgVWludDhBcnJheShwKSkpLHo9QS5jaGFubmVsRGF0YT9BLmNoYW5uZWxEYXRhLm1hcChUPT5ULmJ1ZmZlcik6W10pLGIudGhlbigoKT0+c2VsZi5wb3N0TWVzc2FnZShBLHopKX19KS50b1N0cmluZygpfSkoJHtzfSwgJHtsfSwgJHt0fSlgO3RyeXt1PXR5cGVvZiBwcm9jZXNzLnZlcnNpb25zLm5vZGU8InUifWNhdGNoe31vPXU/YGRhdGE6JHtyfTtiYXNlNjQsJHtCdWZmZXIuZnJvbShNKS50b1N0cmluZygiYmFzZTY0Iil9YDpVUkwuY3JlYXRlT2JqZWN0VVJMKG5ldyBCbG9iKFtNXSx7dHlwZTpyfSkpLGwubW9kdWxlcy5zZXQocyxvKX1zdXBlcihvLHtuYW1lOmV9KSx0aGlzLl9pZD1OdW1iZXIuTUlOX1NBRkVfSU5URUdFUix0aGlzLl9lbnF1ZXVlZE9wZXJhdGlvbnM9bmV3IE1hcCx0aGlzLm9ubWVzc2FnZT0oe2RhdGE6cn0pPT57bGV0e2lkOnUsLi4uTX09cjt0aGlzLl9lbnF1ZXVlZE9wZXJhdGlvbnMuZ2V0KHUpKE0pLHRoaXMuX2VucXVldWVkT3BlcmF0aW9ucy5kZWxldGUodSl9LG5ldyB0KGwpLmdldE1vZHVsZSgpLnRoZW4ocj0+e3RoaXMucG9zdFRvRGVjb2RlcigiaW5pdCIse21vZHVsZTpyLG9wdGlvbnM6aH0pfSl9YXN5bmMgcG9zdFRvRGVjb2RlcihoLGUpe3JldHVybiBuZXcgUHJvbWlzZShzPT57dGhpcy5wb3N0TWVzc2FnZSh7Y29tbWFuZDpoLGlkOnRoaXMuX2lkLGRhdGE6ZX0pLHRoaXMuX2VucXVldWVkT3BlcmF0aW9ucy5zZXQodGhpcy5faWQrKyxzKX0pfWdldCByZWFkeSgpe3JldHVybiB0aGlzLnBvc3RUb0RlY29kZXIoInJlYWR5Iil9YXN5bmMgZnJlZSgpe2F3YWl0IHRoaXMucG9zdFRvRGVjb2RlcigiZnJlZSIpLmZpbmFsbHkoKCk9Pnt0aGlzLnRlcm1pbmF0ZSgpfSl9YXN5bmMgcmVzZXQoKXthd2FpdCB0aGlzLnBvc3RUb0RlY29kZXIoInJlc2V0Iil9fTt2YXIgRD0obixoKT0+e09iamVjdC5kZWZpbmVQcm9wZXJ0eShuLCJuYW1lIix7dmFsdWU6aH0pfTtmdW5jdGlvbiBKKG4pe3ZhciBoPWg7ZnVuY3Rpb24gZSgpe31oPXt9O2Z1bmN0aW9uIHMoaSl7dGhyb3cgaX12YXIgdCxvLHIsdSxNLG0sYyxhLGQsZix5O2Z1bmN0aW9uIF8oKXt2YXIgaT15LmJ1ZmZlcjt0PW5ldyBJbnQ4QXJyYXkoaSksbz1uZXcgSW50MTZBcnJheShpKSx1PW5ldyBVaW50OEFycmF5KGkpLE09bmV3IFVpbnQxNkFycmF5KGkpLHI9bmV3IEludDMyQXJyYXkoaSksbT1uZXcgVWludDMyQXJyYXkoaSksYz1uZXcgRmxvYXQzMkFycmF5KGkpLGE9bmV3IEZsb2F0NjRBcnJheShpKSxkPW5ldyBCaWdJbnQ2NEFycmF5KGkpLGY9bmV3IEJpZ1VpbnQ2NEFycmF5KGkpfWZvcih2YXIgSD1pPT57Zm9yKHZhciBnLHgsUD0wLGo9MCxFPWkubGVuZ3RoLFU9bmV3IFVpbnQ4QXJyYXkoKEUqMz4+MiktKGlbRS0yXT09Ij0iKS0oaVtFLTFdPT0iPSIpKTtQPEU7UCs9NCxqKz0zKWc9d1tpLmNoYXJDb2RlQXQoUCsxKV0seD13W2kuY2hhckNvZGVBdChQKzIpXSxVW2pdPXdbaS5jaGFyQ29kZUF0KFApXTw8MnxnPj40LFVbaisxXT1nPDw0fHg+PjIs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dGVkIGluIHRoZSBidWZmZXIiXSxbLTMsIk9QVVNfSU5URVJOQUxfRVJST1I6IEFuIGludGVybmFsIGVycm9yIHdhcyBkZXRlY3RlZCJdLFstNCwiT1BVU19JTlZBTElEX1BBQ0tFVDogVGhlIGNvbXByZXNzZWQgZGF0YSBwYXNzZWQgaXMgY29ycnVwdGVkIl0sWy01LCJPUFVTX1VOSU1QTEVNRU5URUQ6IEludmFsaWQvdW5zdXBwb3J0ZWQgcmVxdWVzdCBudW1iZXIiXSxbLTYsIk9QVVNfSU5WQUxJRF9TVEFURTogQW4gZW5jb2RlciBvciBkZWNvZGVyIHN0cnVjdHVyZSBpcyBpbnZhbGlkIG9yIGFscmVhZHkgZnJlZWQiXSxbLTcsIk9QVVNfQUxMT0NfRkFJTDogTWVtb3J5IGFsbG9jYXRpb24gaGFzIGZhaWxlZCJdXSl9fSksdGhpcy5faW5pdD0oKT0+bmV3IHRoaXMuX1dBU01BdWRpb0RlY29kZXJDb21tb24odGhpcykuaW5zdGFudGlhdGUodGhpcy5fRW1zY3JpcHRlbldBU00sdGhpcy5fbW9kdWxlKS50aGVuKGM9Pnt0aGlzLl9jb21tb249Yyx0aGlzLl9pbnB1dEJ5dGVzPTAsdGhpcy5fb3V0cHV0U2FtcGxlcz0wLHRoaXMuX2ZyYW1lTnVtYmVyPTAsdGhpcy5faW5wdXQ9dGhpcy5fY29tbW9uLmFsbG9jYXRlVHlwZWRBcnJheSh0aGlzLl9pbnB1dFNpemUsVWludDhBcnJheSksdGhpcy5fb3V0cHV0PXRoaXMuX2NvbW1vbi5hbGxvY2F0ZVR5cGVkQXJyYXkodGhpcy5fb3V0cHV0Q2hhbm5lbHMqdGhpcy5fb3V0cHV0Q2hhbm5lbFNpemUsRmxvYXQzMkFycmF5KTtsZXQgYT10aGlzLl9jb21tb24uYWxsb2NhdGVUeXBlZEFycmF5KHRoaXMuX2NoYW5uZWxzLFVpbnQ4QXJyYXkpO2EuYnVmLnNldCh0aGlzLl9jaGFubmVsTWFwcGluZ1RhYmxlKSx0aGlzLl9kZWNvZGVyPXRoaXMuX2NvbW1vbi53YXNtLm9wdXNfZnJhbWVfZGVjb2Rlcl9jcmVhdGUodGhpcy5fc2FtcGxlUmF0ZSx0aGlzLl9jaGFubmVscyx0aGlzLl9zdHJlYW1Db3VudCx0aGlzLl9jb3VwbGVkU3RyZWFtQ291bnQsYS5wdHIsdGhpcy5fcHJlU2tpcCx0aGlzLl9mb3JjZVN0ZXJlbyl9KSxPYmplY3QuZGVmaW5lUHJvcGVydHkodGhpcywicmVhZHkiLHtlbnVtZXJhYmxlOiEwLGdldDooKT0+dGhpcy5fcmVhZHl9KSx0aGlzLnJlc2V0PSgpPT4odGhpcy5mcmVlKCksdGhpcy5faW5pdCgpKSx0aGlzLmZyZWU9KCk9Pnt0aGlzLl9jb21tb24uZnJlZSgpLHRoaXMuX2NvbW1vbi53YXNtLm9wdXNfZnJhbWVfZGVjb2Rlcl9kZXN0cm95KHRoaXMuX2RlY29kZXIpLHRoaXMuX2NvbW1vbi53YXNtLmZyZWUodGhpcy5fZGVjb2Rlcil9LHRoaXMuX2RlY29kZT1jPT57aWYoIShjIGluc3RhbmNlb2YgVWludDhBcnJheSkpdGhyb3cgRXJyb3IoIkRhdGEgdG8gZGVjb2RlIG11c3QgYmUgVWludDhBcnJheS4gSW5zdGVhZCBnb3QgIit0eXBlb2YgYyk7dGhpcy5faW5wdXQuYnVmLnNldChjKTtsZXQgYT10aGlzLl9jb21tb24ud2FzbS5vcHVzX2ZyYW1lX2RlY29kZV9mbG9hdF9kZWludGVybGVhdmVkKHRoaXMuX2RlY29kZXIsdGhpcy5faW5wdXQucHRyLGMubGVuZ3RoLHRoaXMuX291dHB1dC5wdHIpLGQ7cmV0dXJuIGE8MCYmKGQ9ImxpYm9wdXMgIithKyIgIisoSS5lcnJvcnMuZ2V0KGEpfHwiVW5rbm93biBFcnJvciIpLGNvbnNvbGUuZXJyb3IoZCksYT0wKSx7b3V0cHV0QnVmZmVyOnRoaXMuX2NvbW1vbi5nZXRPdXRwdXRDaGFubmVscyh0aGlzLl9vdXRwdXQuYnVmLHRoaXMuX291dHB1dENoYW5uZWxzLGEpLHNhbXBsZXNEZWNvZGVkOmEsZXJyb3I6ZH19LHRoaXMuZGVjb2RlRnJhbWU9Yz0+e2xldCBhPVtdLGQ9dGhpcy5fZGVjb2RlKGMpO3JldHVybiBkLmVycm9yJiZ0aGlzLl9jb21tb24uYWRkRXJyb3IoYSxkLmVycm9yLGMubGVuZ3RoLHRoaXMuX2ZyYW1lTnVtYmVyLHRoaXMuX2lucHV0Qnl0ZXMsdGhpcy5fb3V0cHV0U2FtcGxlcyksdGhpcy5fZnJhbWVOdW1iZXIrKyx0aGlzLl9pbnB1dEJ5dGVzKz1jLmxlbmd0aCx0aGlzLl9vdXRwdXRTYW1wbGVzKz1kLnNhbXBsZXNEZWNvZGVkLHRoaXMuX1dBU01BdWRpb0RlY29kZXJDb21tb24uZ2V0RGVjb2RlZEF1ZGlvTXVsdGlDaGFubmVsKGEsW2Qub3V0cHV0QnVmZmVyXSx0aGlzLl9vdXRwdXRDaGFubmVscyxkLnNhbXBsZXNEZWNvZGVkLHRoaXMuX3NhbXBsZVJhdGUpfSx0aGlzLmRlY29kZUZyYW1lcz1jPT57bGV0IGE9W10sZD1bXSxmPTAseT0wO2Zvcig7eTxjLmxlbmd0aDspe2xldCBfPWNbeSsrXSxIPXRoaXMuX2RlY29kZShfKTthLnB1c2goSC5vdXRwdXRCdWZmZXIpLGYrPUguc2FtcGxlc0RlY29kZWQsSC5lcnJvciYmdGhpcy5fY29tbW9uLmFkZEVycm9yKGQsSC5lcnJvcixfLmxlbmd0aCx0aGlzLl9mcmFtZU51bWJlcix0aGlzLl9pbnB1dEJ5dGVzLHRoaXMuX291dHB1dFNhbXBsZXMpLHRoaXMuX2ZyYW1lTnVtYmVyKyssdGhpcy5faW5wdXRCeXRlcys9Xy5sZW5ndGgsdGhpcy5fb3V0cHV0U2FtcGxlcys9SC5zYW1wbGVzRGVjb2RlZH1yZXR1cm4gdGhpcy5fV0FTTUF1ZGlvRGVjb2RlckNvbW1vbi5nZXREZWNvZGVkQXVkaW9NdWx0aUNoYW5uZWwoZCxhLHRoaXMuX291dHB1dENoYW5uZWxzLGYsdGhpcy5fc2FtcGxlUmF0ZSl9LHRoaXMuX2lzV2ViV29ya2VyPUkuaXNXZWJXb3JrZXIsdGhpcy5fV0FTTUF1ZGlvRGVjb2RlckNvbW1vbj1JLldBU01BdWRpb0RlY29kZXJDb21tb258fGwsdGhpcy5fRW1zY3JpcHRlbldBU009SS5FbXNjcmlwdGVuV0FTTXx8Six0aGlzLl9tb2R1bGU9SS5tb2R1bGU7bGV0IGg9OCxlPWM9PnR5cGVvZiBjPT0ibnVtYmVyIixzPW4uc2FtcGxlUmF0ZSx0PW4uY2hhbm5lbHMsbz1uLnN0cmVhbUNvdW50LHI9bi5jb3VwbGVkU3RyZWFtQ291bnQsdT1uLmNoYW5uZWxNYXBwaW5nVGFibGUsTT1uLnByZVNraXAsbT1uLmZvcmNlU3RlcmVvPzE6MDtpZih0PjImJighZShvKXx8IWUocil8fCFBcnJheS5pc0FycmF5KHUpKSl0aHJvdyBuZXcgRXJyb3IoIkludmFsaWQgT3B1cyBEZWNvZGVyIE9wdGlvbnMgZm9yIG11bHRpY2hhbm5lbCBkZWNvZGluZy4iKTtyZXR1cm4gdGhpcy5fc2FtcGxlUmF0ZT1bOGUzLDEyZTMsMTZlMywyNGUzLDQ4ZTNdLmluY2x1ZGVzKHMpP3M6NDhlMyx0aGlzLl9jaGFubmVscz1lKHQpP3Q6Mix0aGlzLl9zdHJlYW1Db3VudD1lKG8pP286MSx0aGlzLl9jb3VwbGVkU3RyZWFtQ291bnQ9ZShyKT9yOnRoaXMuX2NoYW5uZWxzLTEsdGhpcy5fY2hhbm5lbE1hcHBpbmdUYWJsZT11fHwodGhpcy5fY2hhbm5lbHM9PT0yP1swLDFdOlswXSksdGhpcy5fcHJlU2tpcD1NfHwwLHRoaXMuX2ZvcmNlU3RlcmVvPXQ8PWgmJnQhPTI/bTowLHRoaXMuX2lucHV0U2l6ZT0zMmUzKi4xMip0aGlzLl9jaGFubmVscyx0aGlzLl9vdXRwdXRDaGFubmVsU2l6ZT01NzYwLHRoaXMuX291dHB1dENoYW5uZWxzPXRoaXMuX2ZvcmNlU3RlcmVvPzI6dGhpcy5fY2hhbm5lbHMsdGhpcy5fcmVhZHk9dGhpcy5faW5pdCgpLHRoaXN9dmFyIHY9Y2xhc3MgZXh0ZW5kcyBTe2NvbnN0cnVjdG9yKGgpe3N1cGVyKGgsIm9wdXMtZGVjb2RlciIsSSxKKX1hc3luYyBkZWNvZGVGcmFtZShoKXtyZXR1cm4gdGhpcy5wb3N0VG9EZWNvZGVyKCJkZWNvZGVGcmFtZSIsaCl9YXN5bmMgZGVjb2RlRnJhbWVzKGgpe3JldHVybiB0aGlzLnBvc3RUb0RlY29kZXIoImRlY29kZUZyYW1lcyIsaCl9fTtEKEksIk9wdXNEZWNvZGVyIik7RCh2LCJPcHVzRGVjb2RlcldlYldvcmtlciIpO2V4cG9ydHtJIGFzIE9wdXNEZWNvZGVyfTsK", "base64") }, "demo.still": { type: "application/octet-stream", body: Buffer.from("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", "base64") } }, caller: { "index.html": { type: "text/html; charset=utf-8", body: Buffer.from("PCFkb2N0eXBlIGh0bWw+CjxodG1sIGxhbmc9ImVuIj4KPGhlYWQ+CjxtZXRhIGNoYXJzZXQ9InV0Zi04Ij48dGl0bGU+U3RpbGwgSGVyZTwvdGl0bGU+CjxtZXRhIG5hbWU9InZpZXdwb3J0IiBjb250ZW50PSJ3aWR0aD1kZXZpY2Utd2lkdGgsIGluaXRpYWwtc2NhbGU9MSI+CjxsaW5rIHJlbD0iaWNvbiIgaHJlZj0iZGF0YTppbWFnZS9zdmcreG1sLCUzQ3N2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCclM0UlM0NyZWN0IHdpZHRoPScyNCcgaGVpZ2h0PScyNCcgcng9JzYnIGZpbGw9JyUyM2ZmYzAyZScvJTNFJTNDcGF0aCBkPSdNMTIgMTlDNi41MDAgMTUgNSAxMi41MDAgNSA5LjgwMEEzLjUwMCAzLjUwMCAwIDAgMSAxMiA4LjUwMGEzLjUwMCAzLjUwMCAwIDAgMSA3IDEuMzAwQzE5IDEyLjUwMCAxNy41MDAgMTUgMTIgMTl6JyBmaWxsPSclMjNmZjVhM2MnLyUzRSUzQy9zdmclM0UiPgo8c3R5bGU+CkBmb250LWZhY2V7Zm9udC1mYW1pbHk6RGlzcGxheTtzcmM6dXJsKGRhdGE6Zm9udC93b2ZmMjtiYXNlNjQsZDA5R01nQUJBQUFBQUQxd0FBMEFBQUFBcUZRQUFEMFpBQVFBUWdBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUdvRWVHNEdQRWh5UGJnWmdBSVI2Q29HTmRQVnVBVFlDSkFPTFZBdUZiQUFFSUFXSUpnY2dHM21ZTld5YlRqMjdIVEROLzkwM1ZzR09lWW5iZ2RwYkxyZU9ETlFUd2JRdi92K1B5UTBaSXUyQXJyMkNtSk13cDZmUnBWMFR4TXplMVdWamtPSXBkeGtQMGNGaE5wTktFK0h2K2dRbXd0NDNqTUQ4SUV5aWdtcmpTY2grTTEyc3NZdWtKTmo2SnFHZnJtNWRqcWkwb24yellZK29YaXI5bkg4M2RYVDF4Q1dpcVNFcVh2UGxzSGRUTFRzTHdzOEFkMWdSb3l2OGY5bnlQZmRCOSt4Sy9NMEFLeGtRUTZDVUlIUTVkRGtpaUFoNWVwQjBLM2R0V1FKaW1TSkNoUUpsbDExMkVTZ0ZTaW1ybExhTVdXWXBVQ2dGTEJVUldRSXkxcGZwUWxSRVJGQWNJT0phRmRIM2ZVUnhJQzVFM0tnVTFhSlcyVDF6YTE0Z0ZNb1RRZUR3R0JTQlJnaVBGdmY4UXh5MTkvZTR1a0FYdURDNndKcjRQRERRSm1yQ3NNZ1dKSkl3a0QyYTI1NkpvVTFzcHFqOUhnMUZtelpTaEZhV1NHUXlKVkQ2OGZ6LzM2Y25sdlU1MDB5UGcvVy92RFBGSTF5T0Yzems5b3NWNWU2ZE9BSDZ2WDB6dFV6MWJtZlQwdUxmMGV1b2pkLzBwT1dMUHJXdGptNUtYMm9OVEJsa05GS1diU29hNDV1a082VjlyNmcxbTZxNHNOZGVNT1ZoQ0VFQThmbW1BQUlpNERDbk5TUFpBV2ttUHNZZkVQNVFsdU80NVRUUUxrRWNmWnplTCtrK25rZk10cGZJLy85dFFwMzJBa1JPWDZpTGRhR1lWUEQ3M3YyQ1RmL1BwdGJ1Tjd6SURpcW9IT3ZsRktvU0Y1VXZ4MXdDRjlYTTdHeG1aOGNicitsRUFVVU9hTzBES1NnSEJZRlZVSWRZRVZYSEc0ZmhnS0M2anFsREtwb1NxYWlMKy9zMTArYk52NTNrRUd5QmpEc0EwQldlTnB1MzkrL201eDkwajFJQWR2enY3MllETkRkSnlpQk1qYWdTWmVWcnF6d0xSNkE2aGYvUHZjMlNkNmtKcmNxVkRFS1kvQTB0ZTJndHRKNUJyUU12U3pNZTZCK1hLYjMxbk56a0x0bHBLTWlFM2dXZ3g2RExrK3YrcEtOU29RbkpzaE1MTkRRUFQydXB2UmVXT2JkMlhPd0pIVWxPNzIzd1p3S0FiVmNXV0JGYU5MYVMyRmRWeWhKVnE2WTc4aDVOSUJSQ0l0eUNrRGoxdkJQRi8yZ0M5YXBUdUh1MEpKQTRqZElvNjREL0lUano4VFZ4ZEVWS2tlUFNhYzRLN1l4eXZLNnRNVUtvUmdobFk0eHozSDJWM28zKy8rOFUyM3YvN2ljclk0eU1KR05rNVZoWnVjdllmQWNHTVF5cWp2OFBnc0NVQVFDdUJFT0R1SUM0RVlBSTdRRnBOQUl5NWpISUUvTWd6NjJCQWhvQWxVcWdxanFnRnFFWjFNNUlRZTBoSUtqOUJRZDFvTkNnamhBZG9tTWtCblVTVGdnUUdHQWNZQllFYWo0SXFpT3dzRVhoQkFFTTBUUkFIditnaEFIdEsyRk9CakM5eTBsS0I2YlBjWHd1Y0lBRW9EVUxBa1BJQ1FHT1BERFkwOThjTHRCdU5lempGUUoyTCtscklIQUZLdldDMGlzcWk3NDFnaUpEbWVubStNZnpMMDJ6cXNoVEFWT2tObEs1eUgvWGIva1pnQjBOWlhKL1FZeTVhV3VGbnFzeGFOcHppMHVnOSt5OE5SZVBLVGFIKzdUSFB2NzRteWZ1RjJTVFoyT1JoR1NVUkdtVVFia1ZwOHlZT1d2Mm5Ma0xGcTYrd2ZDaWtTMjIzR283eUJuUm5HajllRGdoTnc1bUZyUzIwRUdkUjZsS1FKdU9LaFJpb09ZVmV2QWJDZW9xVHV1UW5RVGJTOE16bllXWHd2WFR3eWM3T0pBelZtWktNS04wV0hGYjNERnowUmhFRFVKMElXNUl6SGN6UTFBUWJxamRQZEF5QUZDZURSeE50MUpSYWErR1k4aWxZV0ZabTgvODI5ZzVoRndTN0FEclUzTmNYeHZHN3BzY3hCT0NXd1NjeEdXREZLVDl4WGdQREREQ0hlVkcrREtCVlhCYnFCSVVVTFlHRXcvaEp1cUhtVTN1Qk1sOTZ3Yy9UMGhnL0lvL2VnemNvektKNFpEa2JIaVRSeHhvamw3bzQwY3FBaG9Za2xkNzRQV2kxSy82bDZRdTluRmRVazlYUEFQd2JST2EzclBKcUhQZ0h4OXA1cXFHaWdGUWdRUHhQYTVua25zYmV2cmhRazhFc2R6ZmlRSjBPUVc2TXV4a2NzUUhWRVZGRmE0TFllTEE2WnZDT0tGUWRYYlVLWld5dU5meWNIT0FYaFBKT1RMVDIySlJZZzhpQnNZV0tKUXlXVW12dkM0YThISU5pdW1zTjJvMkR3TkY3TElkbmNSNWpkaytRZkRSc3JGSGMxVllhVW96SG8vSjFxQ0M2UUZQUG1hWGxMUERFbXVlQkJwaTlFbGVtMFh0bytrK1ZpKzJqNDZpM3pKZWdGVjlzbTB6YlRBTXRwWkhvMGRyUCtnK0pGWjYybkFHcDlzK2Z1M2lxOWZ0SDJHRm9jV2x4TmF6OXBwU1pTWi9veHBvWEJPYTFDeFY2alJ0cEcwelhSaGJwa2R1R2w2dkZUeHJkdXdST0hIbXdwWGJSTG5lbDk5ay95aDZKcDIyK09RV3B3UUFzeEEyVTZFS0FFdFNnUVlBbUtFQk1OV3Boc2xiaFV0QlFBV09IYWRnblhYZFBqbUFjZ0NTZ0hVTFVjY2lBUmd3UElsUGl6enJBTVFlV0pRdTFBa2JVcmQ0S1lvblR0T3d4VVlibEVDOUxTcWNvalk2MlRBWkZDNEhVYndrNk5neDhoUW9kUHZrQU9vQktIVHgyY2tkYXlCSWtLZ3FCRXo0dE1pd0RzQVVGaTFLbi9heGNpQXFrR2RuMnJJZWd0aURNNEk2OHYwRzBuMnFJalJJc1lwdmFPdGdHNnkzTDRCcEd5alM0RUNaRXhkVzNERFlZQkdnRXFxV3JzNGVJbzFhYk5lbXpVNGRScFFiODFpdkorWmQ4dHlhNndGb3dNdDhrRm9zVG1KTElJQUNhcnNBUHhRbG1Edmd4WXBiMGxmTHZzN3RFamxvTFh2ZzZ1U0lNbEVqMms1TVhZMkl1ZklkYktvbkVIZW5kMWQvb3luMDZ0bStGSXVmbkl2dStGWllLclp5VWxQVFZHbUR0U2xkWko5em9LWWhHT1ZuWS9nODRHcDF0OG1NODNIMzgvWktlY2Y1ZjYzTTkvbXpTSVFDUXNVMVhPZndDWkN2QnlDcmFPMnRqOEpnSFZxMlJTOU1zRGxIaVYrZ0UvcktHalNrYnFST1FMQ005RTByU0FBVnlxQVlpdGN1aXdqcW1panNvNTJ3SlQ1NzUxaWkxK2JnUXhUQXVIdlNIZHJ6NSsyQ2RBRXNrajJBUFNveFJFV3p1Rk5PbTVPbGV2N2QxY3lNNWo3RXZ0UzEyNFd0UFc5dkNoS00yK2RvMG9LWlFtd0orSHVPWEpTdk9oM1hBejNXNy9xTHY1K1QvSHJWNS9kZmN1enZuc0N6OUZOQkVBckdteUtNTnEwakpsblhGYXlaem00SGM3V3RScFpiYzE4cjFaZ1dabWRsRm91VFpNdElFbXFPRlppSVdtWDExa0tWV0wvMXpaYzVHN1JIS0NNMm5uVlAybVdUMmsyYm1MTkhFMHYyNG14dGxsTzYxOWJHWVlTY0IzUE1LU05zenRSYzJ5eEdiaDVPM0ozZ3J0UFV2ZFg0N005VWl0TXEzZGtlbjBVSzM3bnpUT3lGaUtHV2U1czNrR3NVWSszeUFkOW5yUUdmOGxHR3VueDJ2SGZWYi91TVAvWlhQai95TzdtVjh2MDBjYS9pZjg3OXVrTHlKalJDSi9RRHAyb1owY0ZRSVVYSVBMTUxaMEpVTTJVUzR0bU05cGEwU0hTMU9IaVJQMktvVFZFYUZZTU9VdHUvN29rRGNTUk94YkM3VGhDUFd1UHoweXg5SHRmamJzem1KMW41RUl2dTdPZFpaZmZQQzNLWmxDRnJrUldKRWJUV3huOWkwelR4NlpDdXVUWEpTYzJ3Wkdac0ptZEc1bVJCaW9COHZXd1prRytvTmRjMHQwWU5jdi9hdzBHVWREaERRcVV1YmdheXFwVGFXeCttd2Z6WjQ0bW96RkZ6NDQ4MFNmemlKUFl3K2RtRzN0V29CRWRsVWVrc2NrK1lzRDNweDBTbGdybXViSHh5YnN4aHhlK2F3WGpjaWNaU1BOOHI4Tlh2dmtaWUs4Z2ZrN1ZjMXFnMTF2eXFwVmJSbXZyVnIzUHFsUlJwc0dZa1JWb0hlTUtBV1dXamZ1TVQrUWJlU2NTYWs4NkhHQ1NRWkpNbVdqREpVR0RHUS9KeHl5c0NRMGhKejhLK1hxUVh1OVFTOFg3aVRXN3FSRVFxUWhHS3NNaDl6WHJJSUJsT3k5Z1hoaDFkQnVtZWJzNWZwZy9NY3B1V0lOMDgxRzhzaFhVS0E3d1ZSRXM2M0N4NEp0d2ltMXk0QlVvVWxaallTK29sRFVhY3FFMGl3akJYMUFZTHJVbVNuMmdUOXBRUWw1SVlZanZsbWxJbndkMlBhd3l1SHB6QU9lZEVmUHhnWEtHMGRRM3RpZVVaOUdGQ1VucnNtQ1ZYN25EL0VqMUh4Q1hrN0hZNWhOeFVabUdxSzhNMEVFT0VjNXp4azFvQzZsL1JBY1VYY2JBVXJBQ3IxYTREeER0ekVmTWl4QkJBZ1NHQit2UlhvNFV1V0Q4U2dkd0s4V2tCeGliclYwVVRTT0Nab1J4Yk1manFtaEEvME5oaXpUU3JzZlBsK01BeGE0alFLaUNJWDVDYXppTit2Y0dxK2VlNGgrS2tnTmdCVkVsVmVmY2w2cnUreStMSWhFSGxMWnF2SUwvQUdmY0FCbHJ2ZE1kV3NYMjduZ28yQStGTjdqQTJ5QU1qcUpaQlFqazU1dmFWMTlyVFVLOTIrbWcxN3k1M2Q3dkhnK1dyditJeFdBT21TOStrM3B5MU1ZejVleldPUEtnalk5R1ZvSnFOT2kxWTA3bUV1aytpZy9QbVRLZU5FemxyM3hlYklMWGRqRm5OTTRPMlAzL1FhZGwzQTM3NzQwUXdCZlo0Y2xKQmpTNVRVR1BMRlU1TitZTFRDMVkzdnNHaGNHN2oyNXpmZk5qRWpMRjVZVmNLRjNjL01RMWFBZHlPV0ppczN0bDFSUTJ2VmFCMjVHeExROVFJLzdtc3ZnZWJ4WnRmTlhKM2Z4QW80cWpqMk5JWm1aaVppNUNLMWx4UEVBVVFLbFNrK0g0SzNzblJqMWhtUXZMTmlwTHlXTFhTUDVHcnJzVjhXajhyOWFsYlVYWXFVWVh2Mzg4TWh6WlNwK2RzeVZObjNqUFBMWGpocFZjKyt1U0huMzQ5ejFxcGdQd09rUzJZcjYxV3RtakY5bFlyYnJKdk54UXdDMEdOZDhGbkdOZk9saUQ4Rm03VytwZDVSSkZqakJBcno2dnVzV085YzFzM1p3QVd4QXRkcnZPOWU3cHhnUnkrVks4YVZPRU9lVk11b0hnelFFaklTblE3QmRFWjAya3VwbElSYkFNMGFkbEkyeVk2TnRPbEIyTUxmUWF3REJreFpzNkNKU3ZXYkRodzRzeUZLemZ1UEJCNTJzcUxOd0ErU0h4RlltS0xFcDBTUkVsTWRZTFYyNlBCUWYwT3BRRStEanZpcUVISERNWHhsbUVuakRocE5NYktPRzNHblhIV09lZjkxL2pkbCs0WkdWcThUeHZpZVJLWk43b0pPY3BZVCtvSFVNZFkxUXNXb2s2cUlHOS9QdmdCWGt1T3I5eG1ZTG50OU9KMWlOV3pIVExRMkFLSzJ3NENFb29NV1hMa0tWaEhrUkpsNnllMVdTZUVFa25jU0JaZUtvbUpiYytscTBFRVMxcTlvbjFMRnpicUs2QXFMb1k5YWMzL1BHN0lDMEFUWk11UkczemtaWUVxU3dnVktsSnNHMUY2blZqMHhwSzMzbm52ZzJXZnJQaHMxUmRmZld0OEg3QjF2RTBMSlFrNWljR1ZMTHdRcEZGZ2hBb1ZLYmFOS0RSMk1aWklTbEoyVCtYSXhaZVhYa2NXdmJIc2t4V2ZyZnJpcTIrK3o4TUQ5U1pHb082QmdZQ0VJa09XSEhrSzFsR2tSTm42U1R2WDNLd3M4R1RMa1lzdnJ6VS9KRWdySUZTb1NMRnRSS2trSUZiRWRxVUxjRDhYWU1WdStRQTBWS2xScHhFNE1XSEtESmtmZndFb0FsRUZvUWtXSWxTWWNIUVJHSSt6RkJwSmtod2NreUpWbW5RWk9iTlBERk9TUnNBbGNOSm9tZ0ErWU5JRlV5NmFkc2xsOTBqTmVHQTJRZW5yakVWdkxQdGt4V2VydnZqcW0rK1ZXZWQ0TmY1Q2NsZm9mNE0vZjBqZzhNWlhYdHlodTNzcEUzRVVQd3g5YjExWityMHNBYlZZWXpFU3BUTm82TzNiWld2RUxLRWU1Y0VpSUpmYlhVNWZUVXhvU3ZHTURjbUxKRkRQNC9ZT0t5S3VKa2JMd21pMzY1SkkrblVlOGZTTUlzUkZuN2lXRGlyVzJlbE9sdHJZd3dPZWJxOUxIKythTEttNXNOTjdUcmx6OUxpN3JFSFd4V2lyL2Fsc2tBUTViSXE2ZnFLd3JsVlJrMTBYTytkc2g0eFpkNytBR25UOHUzUEJrL3RmTXAwUlNHc0hPdkRHTmNGMjZ1TjR4NXZWTHF4TjFBSENKemo4aE1yeW1mQUxRTjl2YTFINHNYN1Nrbm9UNkQ1VzBWUTZYY2xZeThsaFdwbmdDM0k0NDEvQlRpWWI3eG1pK3k3bVMxTE9ZaGd3MldXc3A3am9BRDNrMDhYVzluQWk2R1ljMWZpd2U3SzIxRnBvKzVxbERSaTNHTEtzcFNleXhtSldGa2lGWDZvMFpqWTA2ZndPV2dDczZUUVY5MFlZV21WdjFzaXMyZnNQMmIwTnNNaTlMa0wrSitLWm9hMFA5ZXFEeUdjb214N2NLaWsyelREbUF0czQreUxLcGlXWVlwVmVXdHlKdGY4NUYxVytDRHJRS3VXeEl5NVNzWGFWVzRTNDlvLzFVbENxd0c1Tzg1UTUxVTg1a21rSUFzZUFYY2h5QVJZNXFNSkdzc0o0aWtyekNBbDRuWjk5eFBBZnNybHhKbms4WlhnZDVJTG9EQlJEN0tDVTh3NkZTT2VKSGw5dWxPNHhlOWoySVptcVpMUHRrSCtpYmw4Y05wUkEyL2JZMFc5RUs0ZWJ0OUs4MGV3ZEw3U1ExdTNyYXFWVEhSTW5SamlyQjdITjY1dnBoNUp6MXBkTDd6Z1hDMTNqc0docTkwWmtNdFEvN21oR3A1L2JDY3lsbUFNaitOVDFEalBXa3JIWXkyaU42Z2RwRGNXMzYrVmUyc1c3MWw4bzZSbjEwUGIrQTNBNlN1Z21wNkEzMHhyNXBGL0M2UlhRYWRmdW5hc2FhNzdPSUhENnQvSGNEWDFSN1JiWkRIWkszd2p5eXVrL0FjdG1sUlUxZ2pLYW9kMjN5RFpzNkd2QTlvd3E3Z3Fjb21WQzQxWEJOeEwyRlBZTlZwUS9Rb2VyZEtRWTROT3Nnd1YyZzluaG4rMFpWYjhRa0pPbW83a0FhWWNnNGJsa1F1aHBLUTFxdUJIZm5BQVk4ck5pcTE1aEdMMGhSMHZQQXdaaHp0RlB4NVptUzhvUjhRQi9KaU4ram1UTFFyNVZJY0svckJQZTlJMFB1a0ZvTWNsTEtvREUveUlDYzNNRFJSYnZJWHcrMm82TEZ0Qm9tZ1RWV1ZjQzlYZXhEczZndVBWaTV3MmZuUkh2NGc0TGI1R1o5NHl3S081YUtzSEVpWUNRTTZadVJ6UG5wbzRCa1RoWURucFFUajhiWEJ6TXNTeXJid0NwclRmNDlyODh4eW4yNmFEOHQzQXZmdGFHNEFzRmIzZXVnRnVuZkdZNStETzNlLzBXUXZyUUFaRnRBakM5SlgzVmppN2QrY0lKL0dPTUtYR2JZbi92ZWc0TVAxNy80QjdaY0FmeHJqKzZRNTcvM2owZ3Q4bldGN0wyT091Z2V5L05wM2NNQ0R1VVowc2p3d0NHU3E4aGViTnR1M2d1UFpSZm5FR0R0QUxjYWt5cjA5YU0rdU9QbjBFeWZvVlM0WGR5R3ZCWGlwcVVORXNiY2wvdTAxRUtiZjBjTmJXQk9XdGFXM0pOZHphM3hrc2lYMGI4MXB5bHVLK3RncVdBS0VKUnNwN3N0bFJEODZSdUk0MzVoS1ROcUd6R3R0Z2NqcG5OOFA5RmFyRmxUNHNqQWpsT1hLbHo0MEViR1FOU0pDWkRMQ3hJYk5IVXhJaTNRWUpFU3BKa2tzUEZnNVV0ajRGOCtUUUppQ2dxVVVyWER0VmdOV29acTlNQzBxRVhwRThmUFhzZG9PT2dRMkFERHBOM3hGRkdCZzJSZDl4eFJvYU5ramRtakliVHhtbVljQm5zQ2luSWZmZnBtREZMd1VPUEtmdlBmOUNlK0orTU9mTVFubm1HNkxsWEVGNTdZNTBsSCtqNzZLTXRsbjJ5em9vVmVqNzdicDBmMXFqNjR3OG9TWGdFeTdBSnBZU1FqQXFZNU5UaGtMd0dPS1dvY1R4VDBnUU9LV3NTUW1qb0hEZXhYbmN6R25abTA5NXEyZGx0ZTZkajUzYnR2WjRoSFBwZ0ZNZGpiVEloNTNQclltRXNWNlo2YmQxc2pPMVcxeDgxMDFtOXZpYnY3bHoyOTY2bko4cjVtWHg1NFY5ZnliYzN5djJkL1BxMi9meDRmSDhOdnovYmY5YU9GRDVmdm1IeTQ1ZGJjZUpDZ25GQTFrTlJzUUVFVFFPU0ptTVFIRE5JNXF4QThQRFVXTE1Cc1dWUGpRTUhFRWNFQnB6NGdqVFhoWmFIeU50SXQ0c3VqYTlxeWFyVEFOS29GNncyV0RESWVucldsMTQ3b1RaaXRBcWFQdzhxeE9oZHNIdWtFTW9EUTFqWGhjaHhJVWZCNXRxMEtnclhtbjZ2UVA0dEhCQ3doT2ZFaEdYWDdzcXFkWGFLcGY2NHh0bXhZTU9NT1RQbXpKakRjS09LUUJtT0lTTTRodlJ0b1VNWnZtdE5tZnBRZWQ0OVphYnNZWmd5anEzbTloMi9sMGV1SFVFWVdDaC9GNDhUVFhua0llam9XeGdtNkQrNnZ6Q3hBbC85eWVUdERQNHZJUU5vQURtYVh6aUNER1hKeXFaYUQvTXBUQVlXTGdlV1NJMFdTMGlBYmQ0SkRZd1A0SVFNTzJFbm15SEEvVHRDMVBjTEFRUklYU0NuakgxbWloQU9PMkVFeEhqQ1lTYzM2ZTdIRmJLVjRhemJIbG15R2tPT01xTW1TYjN3MWJTbWZqcG0zNHpPM1htOEdvdGIveTNlbHIyNjJlQXY5bXNBNU80TzEwT2RjaHFPNUF5ZXlTTTlxMmwwOGRmNVVtN3k1ZDIrTzNKblgzTElVNk1EeTV3TkFuZmUvQ2xBZEJKbTY1SVdyQlROcUpCZzAxQzF1cElCbzdJQURITE9VZkpSdVo0UG5yZUsxaU9qN05aYk1iNEJRYTNVbldUano5ZlJnb0dEUjBCRVFoR0NJUnBXVU4rd2I5UXdhcU0wVzVKYlpwc0Uwckc1OUc1SDZaZUlnZGlHbU0vSzFKaWdZa29vcy8yUnZGaGtZMG1MREg1VUc0WVJjOVlsMkxDTkhXL3NPZUpBVzYrb0NQc25jY2FaTXU1U1AvZHhqM09ldHQ0aUtleHMzK3J3TGhBZlJKRnVqOHdYdDYvVXIyczdydU03aWpCTXNaSmx5QkhlckQ2OUgxRzBoVG5zZ210dVA2UjUvVkFVZ2FqeGw1Q2crb1poeGNnUktlWm1GYUpFYjdjNHNabUtlenlwZUpaS3pQeE1zcm5iODlFVW5vTU1hVW1XZ2lORmJXblNaVzZXVFZaMkdxOXR5U0VtbHd0L1ZsNHZJOHlua0tBNDI3QVJNVmZSSWJzV1l0dG5sVEpXeFMwTGxIazdVODJsY255WDdOUWlEM2Nib3J0SDg3QmxWbnM1RXAyNmd0SjBNNmFITU5tcmIvdnM3eDdRZjNpb0o0WS83VnBsc0pSamhuS1UvL0M0K0JydG4rVDArSGc5em8yZlB6YzU3VUsvY3BFNzA0aGNLanpyc3MrTmZHNWk2OWJ0U1YwajErM0hVWGVxT2J5cnphN1VnNld6SHZsMytIalcvd0k4dCtDRmVTL0hYOVZaaXl2TjlTWnZpWG5INWYyc0R5NmY4MWtsK0pwdjJIeG5udnlpU0QvOXN2WjdJTFlnU2xTZ2FkS0dZODZLSXlkdWlMeVFCWWpFRmlOQkVxNXNBaVYycUZHblVhc09leDAwNExBUlk4NllNT1dLNis2WjhkQVRjMTVic3V6SGRmZzNJUXBnYUVZZ01EZG5RSkFBMXZwQjNFQUFtWEVtZjZOUFFQTG82QVNaZmhhSloxcFUwNDZUM0JZNTNtdkxRZ0c1ZDI0RnVDM3B4SDRoN2RKWFNHRUl3Q0MvQTBlS0Q5RUJKNEdoWUJKbWFmR1RidzJvS3g4Q0NJQllYbW1BNVNnQ0dJQURMQVFCQWlkeWNDSmZSNDhza2pJclRrU08rS3R5VmVxMUc1bXdpUmpXSW4zRnIzZmR2OTB0ZkJtcktSWEZBbUk1ZU01NkRKTGF0VGt4b1FCbWQ5UDkzVjNIRjdHcWtuL1RYNzlYMmZDemFvMjUrb1BhMzZUZmY1cDh2QVBBeHpNQXNRVFlnOVFTQUtBM0Zhb0NvUGVBUHRScjBCYlFWd0IwUm9XeFRTQWRaTDFXb1VhZEp5Zm10ckN3bVJVOEJ3U08wTFNEVkRVNTQ3RGpTQ3d0UHl3bERSaWFpRHpRMjZFeHZTOVlUOEtPNzdtdmZZVC94NmRGMTBadVltMEFLN1FVaEpaRkZzR0xEenZ1dG1MdzVzcGZnUENlNWN0YUpEOGs5a0lFQzZVYUVvb01CSmdzSmFvMjBiR1pMbXMyYk9HTHl4dEZJQ3AvZmprWElCbEhpbFJDdi8yblFwbWRxcFdyVXFPSlJLY3UveGgwekpBai9yam9ocHR1dWVacUxsMzMzSUlYbnZxc3dTZXVUaW13b3I1RUxFd2NVZGpGZTB4ZkR3ZkR3dHlSNlZWWWhreVp3VEVKZ0Y0RFlIOEJ2Z0ltZndLTG5BSXdkaGdvcXdBQXRvNDA2N0NOa08ycHc2ZnBmUllFNnBML3lPQUYwaDFwSktVVlI4VWsvVTFUTUYwQm9YUXlicHlnME5KaWhTYnBOSFh0eGVDMElUMk1md3RZMWQyQUVzSzI0Qml0QmNwZGJwTXEwRUVCWUZ6S24zSmhLM1N3ODFSK01sQzNrMnRuTkZZNEZ5cEZGa3ZOMnhnczNhUkRxYTkzVUpKNnlwVDhydVFlTHhlT01vVm9qQ0Z5WmpCWUpVQVVXUmRpU3dHUkdZck1HbXFJa1NPckNzS2FMMDBJd0FBMHdRTjNhU1NnRXk0YUpOTVZXQ0xleE1oMWErZytrMnJWdGhKUFljZ0VJVnpZYlNlYTRzUVhHUVpmQURBaU9STUpMTUJucnFxVWx1VURBcElyNUdXQ0lGQ0tZR0w4VmVNSmhHb2lJVFpBQlpEUFh6NUsxRzhKOVZwT05JMUlFdEJ2VFNtTHl1QnFCd1lqeDltaHdtUjhWMXIxUmhla1pNbk04bW1sczdreDZKeG9RTEFKblNTcCtkamVWOW9Ga3hka01GQzg0Y1ljYzlYUkUrSklsWko3MS9yeGU1L2hqeXZ5Mmh0U09jMHhJSk56VE1TNU9lSndCbVNCSzlwcXk0VkF5YzFuYVBkVC82RGhnZ2ZqcnpyZm0vcEVacU5Sdi9RTzJFN1NSN3VUNXlwM2dNankwcGwwb3dpUURMamRWTzNZWTU5VDhzbHpLYm4xNHo4aVF6YWZoRld1WlZSUjMvUGVMbTg3QjVhTmFMWFIzZDJmc0ZuaXR2YUQzSTVXRzNrK1FWeEl1SnRSRXFUa2oxRDczSmdwbWltZExTeDRyV2JjZnpOUUtvN3BXMzVQSzBtU3pFUkUwbHVHa09kS0hrVERoeDlSU2xTM3FXQjFURXcyMzNDNFpncVd6dUZuTW4xcUhkVTFZL3ArSnRhV2lpTWUxN3QrK2lrUFEvRENKeWRQRmxTait2cnh1OFFxVjh3bW93dkRFUjd5ZEdIRDNUNmE1VUdiSkVDMnZyOEdOUE9VWHZRTXpwbkNuY3Njdml0WHY4OXJJKzZsWk4vU0s5N0FaU2FRUTQ3ZmxIT2Y1cFVKRDRUanZrNTJpK2gyeFUzUEkxL0xuVi96em9ZOFdXejdBcmNGWW42c2VFSUlWTllWMGU3UEFnVThRcFVqbWhEeGwrZ0hPU2g5NytOYUg5QWJKaTkvOVAvdjZnS2dZUUxmK1p4TFZYMXVrZElrTElMWVpXM3d0RCtnZ093dDg1QkQzTnF4ajBMMlFxcVBxTFZRNDREVHFkRnhTcjNCcFBWNHpwUWlWWlJnZXNzOFRWbW9BMGVXMkpwd2FUQi9TSXd6bW5SSG03YytqUkZLbGxVZTB3bmxrYStrSHFodkJyQVo2TEw4cEdnaDF3d2x6c1VpVjFhbjVaTllrUlJCbmFMNXZhRjVuV3ZuUUcxMWtSR1cra1R0dUtLNzNPNVR5d2l0dlZMYmtPVER3QklZS1ptakZhaTZNaFZTUm9UOWxEcWRCbjF5RWgwUk93YXRmMDNaSkdQV1JTY2tYMGxJZGhuYlVsQ3JEMEZuUEJBZzFtc0dFOUlJSW1Pakt6d2xaZWhJUjBQL2pVcWRZMUNINlZsZXBDaWRadkNLRTBwazU0TmZVUkpVU0E3MmdNK2VMK0NHcjBiNFhCbTdUc0YrbVVra2xwbjVOUjRQT1g1WHJuNmUxeWJwMkwwSU1SUnZDbHZQdGIyZ3FWYVFoUzUvbTFmaWFQZHozcXQ3bFltbG5seTNObytZWitYQzUza3hjS2djeWwxTERRUjJnZE0rS1NLdVY4c3VranhSdElHRnRtVzFSL3lTRXJTaWQvTkdzbmFGS1hLYjE1UkI5TnJmcmt1MWN4ajlwZzlnRVM4T0NuL05pQklqNzdtQnVkWVFJOXJGUGh4WWo4Y3lXczlZV3FicUNEWEVVakFSbDVheFYyN0EvN25GVWRMQ0R5ckkxbGhTSzNzYWJZaTdxdVY1a0czamhIc2FDQmhJa0NSa0pOVExXdXBKWXBYVXRpdzd3UUpJNkptRklRdDFib0dIZUZJempqRlVPWit6UzZtdTV1U2lsbHUvWnErRnZIZXczQmdJUkVDcnZKUE9aK2dOaEZYZHdKRkVSbGM5UWdtUzBsYzk0QUtXUWN1dm9sb29UQ1JReHVyMWEzODVVMVowTEpDaFVsVWdEVXV3R0FqVzNUWnNKbWxBazVvdE8wcFZweVdFVlp2TElESnpaRGl4dk9YMC9laVFSU1o4bjhnL3VGb2s5cFdiL2YzcHc3L0RwUWFxMm1USWcyYkd4Nnpsa0tWS2RqcnNGRjJiSnhxY1RhSG1sZ0Z3NFp5ZzV6NkcxOTNGSmtOVVlFSXBGQ2c4Ty9MN2x5L2hQWkRaUlkzUHhicy9ScVhtbGpESTVJcThZQmNJVmRNaWxycXVaSkNtWSs4amd2amxoQTNPZTBkaURJQ01PcE5NM1NNbXlZcVFTVm16OVlMemRPMjlUejdoai9PdTExNngrbFdWS09PZERBMVhyK1ZsZTI2NFl5ZHRFcFlmYlQzN3JYRSt6WmcrRWlTcVNjNlo2S2hGd2sxblU1bXk1bklmK2NsRmpJMUt2VE1ZaFpLd05DTU1Vd3hmRG9OcXFiS1RXQmRqODlVVWJrQ3VsUHNTOXU3UmlQZm5oNXc2MFpBT1RwS0dMV1o1Q21aVU11dThHMmE4Mk9seWV5bnFkbmlwblVEbXZ3N1dteHZJamJoQnBwRThXUXkza1kyU0pBOUpxTlNJNzdSdHR4TXRkY05kTWtuV3huekFyRUhab2M1dStaSGhXQThROXVUSklpbTlQTWFudWEraDVjSm9zdnlyUzB3VG56ZE9GS3ZtQk9sV2VPRlUwMXlKakRXQTMycHpRdXB2dzYzalRNS2lLbzBwME41ZzQ1a0M1UXVCZHRWT1VJOVNEdy9DNmZoZDVnZ2E5K1F1cDFEeUFEMDZ1YStSZWtyK1hZTW1qaFlyem1ZSnU0UGMvcHl4c2tUS0xickY4ZytpVXBxYVY3SEp3QlByeXZNcFg1QnVWbUpCMG0ycDlkNklXalpvdEpOUSt5cXZnNFk1ZkpIblA4MjBVaS9obkdma2ZsY2hYeG1NSEM2K1hINHRZTzhLbEpXR01BWVkzR1JTTGNyQ0o2Rk0zU1lEb2hNTVRvNEhycUw0U3JyazlZSXdLVnh5NWpVdHZOVHF4VnB2Sms5ZUx6RENMZ3NOQ2hTaWJFTEt6blFrSzVTNk96emxlSkRGbEQzZVo2WmQ5aTdodHV0dzdLQ0I3aXUwdnh5U28zQkJkRTJlRjJ1YVZXbTYweEdrVnc5eWhQTEh3ZkpSK0VqQ3ozVGdpM2plWDNxSFZNNnFwQWdPcTBzbWE2TmpJKzV5Q0JOZUFySjkzT3BKeWFrVjlaS3BhbWNxMHJEV2xCeGFKRk42V1VvNitQUWN4d0UyY0JZYUtJb2F2Yk0wMndJdGpnTWhtUkhPNzlHbUM0ZldoVit5WUUrTkRzZXo4a1FCZmFIcitVanhlczNTR2RMcUNubTEzODdCMWFqY1Q5WmdGM1pYZ0t4eE9RQzVqelNHQjJLZnp4OEtPelQzUEphbmNTcFpmZGFMYkZrSWFBQWxMZjliKyswdDdUeStYUXVPZ2R2WWpPN1VRdUg1bHhsOUpvNVBLSkZCWGw1MFNYbGlkTkVuT01ERDR5SHp1UWgrYWQ0Z0g1K2dmL3N4RVVFZXVqR0Iyek1tcTNwc0x6cTFTcERlMnZOZyttTDNURnQ2VlQ0NlphL2FzVEVaNDNwZ3NYL3BwaThiQW9XaGI1NDMyVE1xcTdacDNOYmRzakpmVmNKOVZsdElBQ1VsdmdvZk8wTmRlSDQ2TUhpc09xSmg5UEQwalZ2SHA4K1dBOGpyWjBGYjM1VldmYkxJSzVLSXN2VXR5NktYV3Bhd3RGUnh1WFVWWW1JbjVGcERXclVBbnFnMVJ6NHp3bmlyeUYweGFyN3o3Q2ZGM3Y3MUlRWFI2VjE5MGl0WDl0L3RMYW5JZ0NPVlRmWTluRHFzWjljMVNFMlB4YkpGVDJNRG4yVWZvRWZPK0d1VmdLdm1udzNRY3I2NHNLV3lzbVd0Qjdtay9RdTBNb0xmTVVXL2pVWFBaRXYwdlVLZWhEcU8vTS9zdjNsTlJMWDloM2Z1dExNZmpCRnM5TUhRVEQ1WVdCa2h0RjZVZkR0eDJwMURaVTZwNFBIY25mZlVBOXplYnNwWnlKdHFBVHZ1WmZYZDVEYWlEVktDR29laTlXdElTcHFCUnp4b3h6dzBBbndnZ3dwRXBSeVNUSVF2cUQrTjNCN2FhaFlFUjBLSDdQVjd1cCs3RUwwVmRwOWRMQ0lSN0xQQTJEUCtodS9RWk1TUDc1UDBzUERybkViSjdJVXB5Y1BHaHM2SFV4YzZad2UxRVE0alJEV0xQZDAxYjdBWi9uZEthenc2TXlZa3hCMTk5UGh3NytqRlF1UFUyT2Z5MFduaVFsTVREMmRLdEhmS0tPY1ROU0NSNTJXcHpwZW1lNmlZSForN055NVZHNC9PVEFnSjBROXE5RGlZMEhUd1UveFZpV1R1VE15T0x5QTdPK1I1YmROczNQUVF0L0QvZ2RyMkJ4c0VKeldKS0prM0lwbEFmbVFVZyt0THNFOTF6MVVUcUFQTGw3ZFBMQVg4amVDeW5OamwyUDZjbmh4d1QvT2lYa1hYOS83SnBpNU9lVGtudFd4blNsZlRaSC9YZDcwS3NLcm5JNzEreE5Ob094bWhYN3FsMUFlQjNiN1BjMXJYUndxcXRVNUtwL005VmVPdzB4dmkwSEc0YWZXNEhaNU5PenpWNDNCVDZGaVZXT3lVYXB6QWM1bzI3bHIvc1JaMHpPblRxQzF4SGdBNFA1NDhmSkIvNGE1VDNOQWtQNy96QlJldTNiK0pXVUF0OVA3OWs4QzZlZGFKOVg3Z0w1aXQ2WitZZmZLZ0Y3MkY5SGxCandSZjdmMTN5NG5aTlFEN1NJZlRvMVErVnBNRlYxUG1RSXBCc0VtRUp0M2NuTVRhWUZSdkJHd0k1dVVaVklaa0luYVNZRmdaRUJoUmRDVVd0S083cjdaMzVxZlhqdmxreTFUTDVScWJJUTJJT0VlaFFneFg4UVIwNGZPWFB4ZEdwc3Fia0xaUkxXU2Q3NTVjUDFMWWp1UU4xMGgySmppaUJiaUFQaWR0NzZ6czZkcmtkWG9MeWNDVC9mRWtrNUJ6NkFHbkkzTWYwWDlKUXN6bysxRlo4N2s3L1RZVW1oQVZRV1JhL1l4SHA3ZnVmeFZkTGJ3UmJ4L29RS3IxYTlXZW1oTDZSeEZ0Y1VRTFc4OTBQMUw2UnFZOE1aTHM1OGREQWZBOVdxbnQwUVpzYUY4TlFFbnJYU0hya04xVXpzN3IxYm5mK3ZwNTMyOVVRRTRoak5MTVRJWTRKQ1JGbkptWlVzcTR2QzFzQXpwU1VrT2ZtRHA3LzVGekJaMHhTYmIwcnduWUZOMlYrN0Z6SCsvcmpWMXVVVm9xbzNpRDR0UzBGTkdiWjFKcjF1OEUwcjBCeVBJYkhGQ1dsSnJwNHVNMEQvMnVyUG0rZjc5UWVId2QrdWNqdi9vT3NrS0VKTkZveENCR1NVNDJReHhFcElVaWZVV1ZsZmRXOHNFWHphcWJGYnp2L1gyNTMyNVVsM0YyVTYxRElOZDZnSkxXN0lNTTJPM1JTazRoS2FXWm1TbmlrSkI5eEZFeFNtRURwNk1haCtXNkVzUnlDZEtBM3NKK3ZvR2lOZmY5cnFuOTBkdTMrL3YzbWo0blpOa2QxUFdUMmc2SndUOWVybCtld2s5Rkh6L2ZkK2NKbnV1eTNsa0xDSTROUFkzaDk2a2tGdTRQc3ZMY2YzNHZoSTFxQzB1cHVybUw5NzVOa3J0eW82cU0wMEMzcEVLMXRUUHloaXNhbjBKU2lsSlNVb1FoSVF4aFNncWpDTHkwd2l2NTNhcG4ya1gwY1FxSFRzeE5kTlFUYVFIaHZvMkFqcW5IQUZRWnBwNVV2SzhENzIvL3dnM1FBVXBhcjRCY0Z6R2RlNmNrNlBMVERDZGZRMEIzNUtRS0NNcDFrNG9xMU44K2dJNFIzekVUREhGVFUvc3o5TGpHbWVjeWVkMlhid3hNMVVlVC9VTGRYWDFEeWRIRkgwamtIRGRadU12RlZBL1pNZmRuRkIvbW5hbDVHRkZlLyszUW9mcXZpRjJIajhDN0F1NncrUWFYSDNiMFRTd1FDSnp1dTNuR0lMd1hvS1pxeWxCUi8xenpGVkVkUmtkNTVLTEhSUG4zOXRXN0l4c1pzM1pWcjMzQnVhTEthbHgvdS9GSGhJNHBtNFIxMG9SaG1ZbkVodWpNb3JTZndGZTc4d083NXFBQ3Q0cExjU2E2RUxGNnRubm9TM3BkR3c5MGkvZkpuWHYvRVgwRmNUaERpZXJtN0R5NzJUWk81Wm5oZ1UxZFZRTGU5b0czc1lCR3ZHUTlMOU90SExsL3JEYWQweG1uZ1c2VTJUdlRWVjE2OGdXajZZbHpPVDBoME5zbml4S2JodlYyOWcxMDNSb1JUQXVMWWRGV2dhMS9MSWhydGRWUmhIOXk5MXpML3BGaC9MRHpsblphYytqRTAvTWQ5Y1FnQ3AzVU9LcFRxcHVvZW5Ld0g5dnY3UTVoQjVQckI3Y1NuZkUzLzNVWjJFUmh1OWxhaFptOXhJSjh6WDJZSHZIRVpreWgwdnN2LzdZSlNmdXlBcUthTjJhZnA1NXFwTkhraGxpTldMTkpqVWl5SHZzYXBjRTBuMVNQZTQ0MXVJQm11dWtkb1kyVFpHUTkwK1pNVHp2MVdWeDJnTXpZR0lRYXNJNUpOdzR5ZE1BRkZkckc3S1AvU0RZOEdoN3RYa3RHZXJvVjQ3aEREQkQxNG5zSXpqSkJHOE13UFdVVEN6cko5Ky9yY0ZZcUp5U2JYaHh3YXQrL3ZRN1lJREVvdzRLZ1E0Mk1tcWZPRldibkZ5Y0lKcXZDNFM4SmlBZFAzc1AvNHdkVjdqeUZIMXNDbEtHMDVlZkExRHBoNVV5MTFBNWxNR0RVMGh3NFFBTnNPMk9xc1lseE1Oc2hlQUE0dmN3cDlUNWNJdVV2alZhb2dmWVRZRC80VlZhOTNMdWIrK1ptVlMyOTNQYXRpbkdnYUllL2ZkS1pmYk5aeFpubVNsTnJtQWQ4NWQycVNUSVJJTFcydERCK1oweHNUTGxRektrSEZwcjE3d0pyMnJnc2RvYi9aazgxMzNCS2VybmtaZmp1OHVmVTJpNVpnUkR2YlU2d0N6QTAwZSt3YVYxc2R2VEdtNXY3MkxoNitEblNLaEdjblFjK3hvR1lmeS9McW1yS3ZhNlVxYW96MXZCVitsR3U3SGJ4dGRmRkhlc3Z6MTZiMS83OVIrYTJTRDQ1eWhUeG9FWStqcVdLUDc1cFhkSFdLekltcFJvL2FIbDgyOStJQk95bUpQS0x1MHVXdXpyRnk0dTEvOGhQcFZ5c1ZwZ3BLTHFDTEJISjVUQjFacGliNWZKRTI0VlhIeFhXS2x6ay9CM0x4azFPQUcxRGFmL1ZBMWRiYkNldXpxQXBhTmV4YnEwdVlZWkFzZmxoT1FGc3lGQ25uR0RjdnpWNGdReExjYVQ1TTdLNG8zT2x0R3I1UURFL0tNclhsODVDcENKeUFmN0xKcGhNakU0djE5VzF6Zk00TUgxaURKeld2RzEwV2hMeDRhT0VFVnkzN3hpZU5qNStNRnZEVTdjOWluZC92SHR2OTNJeHZ1VjdkNU1nc0hxWlJYN1BKY0VCMXhtWlQwR0F2dFhGUFpFVXQzZ2lMU2t1bEpXMWpiOXRjUGN2MUs2VCs2SHNocG1tckxDakxXM3h0T1dMc1BkV3NGdnpnWHhyOFdwMWVScFBrQkRKWS9rRkZFV20xR3ZWSjJYUi9IeVQyRUVobVVtMHNzcktmeEdpMGYyL1UydFBGMVlNSEJBcEk3SVUyampVanNpUzlxdm9YT0NoNTJ6NHVlQXZ2TFk1Z0NuSDJDaENNZkl3RUdnZWdRdGFuc2xMdG9jTGVFdzJyeUF1UG1jYk16RE5TNVlQN3kxVThPNUNMOE5ScklHRVU1UTlsV0ZqYVpMR1Q0cVY0S2ltZFZoTndxZU8yQzBUTi9aL0wyeTh2YTVFcEVqS0NBbmZVWFQ1S093Y2VpQ1ExL1p1ZS9tekJrbmJrbUxwY1VjV1A1L0Y1dWV4SXNYWm05c2YxR0xMUlBCZ1NJZzNkcm9XMUdtT3E2VzJUVzV2djN0dVJLdEhZL1J3ZFdIdEdFZ2FPUFozRVVlM1ZZOE85R2lXcUtHMi81czYyYllmVjZkbkpRY0ZaU1hTdzdtSklaNmJIRlpEaXduMzgzTitXbEQwR3JFb0lOVGM5Nk93NFk2aVNLVG9reEU2czVaT29RY2JQdDlUTzJnZFZwMm9SRC9GVUtOSUVSdEhzcDdRMXBvOXI3T0x6dWR1cXp5YVI5NkM5L1E5RUplVE1YNlJ1MlBiU0hMY1FNcjlTelVrNjNQM1hobVUrTHJ2OFY1SFNYNkxhQWdNanJDL2JPc1o5dC9pNVVKekR6ckpqeGk0NjVzVjFrdkhnT1JvZThES1VKOENraDdDQ1QvN3R3ZDZkSWt1Rk5JN0JSNjljTUpIOWtrcWVUdFRmTUYzUDNSbUdndmptZUVtM2xzOG1YYWVrVFF5TFM0K21GOWI5ZitQa29QZG4xSXFUaFc4UFZzUTRWaklvV0QzalJDd2pTY1Awall1a202NmwwaDdZbVR3dHVsYXVUOWlna1lJNlVudVc3a2l4d3IyVmdmR29TWXJOWmEreHlFUjkwek9SYUJuU0R6RTFMZFNhenJrd0dCdEpWU0l2TGlKN2x2R3lGZWgxc0pBdWlHUTlTYmcrMS8wNDRHTFlZTVR1cGNGT0djYjhhVHJEL2pGSGVrVXA4Y25sckJMWG56cDRzNFg5QUE5L0lqazRmSm92aWxEdGlhcFhGYXlMakpabDhzeVNiVWRTcUg1NWdFWFE1SlRnTXUreHhuWlV3QjQzYnZtT2ZQeHp5bEx5OS9qMGs5dTlwTUxuLzlSdzhxNVBjdHJDbFVpd1pHdEVjVjdIdThRZnV3WkxGOTR4QzFLYkNjMndqRmcyRlJMamN3ODFUVFZwMnEyNTliL1hnY0diYVRTUVd2UC9VK2FYN3FzOHRSODlKVDlQcjVMeWl6TXpuRWRKYVhuRnVaa1IwQzlZK2ppVWNKR1Qxb2JuRE44ZHNHTDg2MnNUem92VFVtVHZqN0I0Z2VQeDBWZ1BhK1dlczZENmxTNXM3MXo5eTRyUDd0QkVBc1NuVTdhK3JjMHRuZTJObFBzUnAwVEUwZGRLUGF0cloyZEhTMDIvb1FUSUFIRTJCNnhJamRVZDNaV1ZsQ2R6M3R5N3ZFbk1yTFBDWVRaWjRJTlh6Q1J3VDBqRkhEUEhlb0FXeGt0WFpudllWOWRBVVBqWVNEZlVMRWs4T0JnL0dTOGh0SFMrZmp6NEwrblpQRzJObmN0eHkwQkVYNlZBSWpMeE9CWUJJbmcvUk9uNmhxSHZKcVRSQVA1WEo1K1hQeExCT2g4NXFtbVo1a0QxcVBESjNTa2pqZTJtbzJtamdXQWNSMmlqYmJiZ2JxajBWNjl3N3k5YjVRWGNoZmhnc0FMZzFtekllNStCT2VWS3dmK0dTUFprYnkyeW5qYmVRTzBnVmpnSUJDVDJpamdzWXp4SlMzZmw4KytiMjE5dm56ekRYMytSdko1TUc4UUNLOWEybGx1OUFvREJjTHc4SUo4bDVNL0R5RXFOQ2djQ0FRUm9ZSjhldGpCQ0kxSVJnYXRyZnFGYzZTNXd2WU9GS2JpbmZGZ2gwQnVybC91aU9jMkd5ckp3dGZJM04wZnBtUGw1Z2JsRHZpS0NYN0UzQXVHbHE2eUJYYjNYTTZKSEtZL2d4WGRGUTNndlphTzFUb25sOXJoVmtVNzhLWmE4KytyalhuWDNxUmo1TjJJS0N2N1N2MFN5cjN4T2wxRzdqV1FiTmtUV1NCbGRuVkhTZ3NLSEFvb01RcUVwbmVyT2QzejNKdDNMb3QzanMvbm5UM1A0K2VlNHdrTlpNaVc4VXFybHdTQjlPdzhyUFVscFlBVEdSTmdIWDNKRGJOQ21Wb2JNNi8yd0VtczJhMmVmLzkrdm5wM3QwTkN5YVM2MWZpdUxXV1B4T0pIWldWQ3NwYkpNa05QdUtuREkybVpjWDNoS1ExeTdKVktmMXU4VjJ5VXQvbGl2ZkNFZHEzSXNjcFFYMWhjWmhPMWJjQzFUNXoraElSK0RzZWhZT1VvOGNsZjhINWtPenMvWDh2eGZaeVFnWjlBMUZzb2lnN243WEdNUkdYTFJtL0dJdlg0VmlseXdSdmxkOS9zbUppODFsSG5ZQ1pBR0pNRnJrcVRUa3lpTTZra1pqMFg3YU9mRDk3bjdycVZubk5wMTY1RHpNMk1pb29iR2RpVzUxeStrYjdybzN0b2Nud0NIYm03aHlVbnhOc0I2OEdSY3NiQmwwTCtUTy9QRGwvNnN2Q2dKVUJKQWM1c3oyTk80ZmcydWhYRnpzdlZ5eFJuNk9uaXQrR3JhNTVPdVNROTBDMCswcllKMm1ySmJzZy84MlZtOXZHM1IrY1l6QUorZUpRRXUwcmdiUlEzY3Z6YzBsaHVENkZ3eThBK3RrQXdQQk1INzREMysraDFsRmtFVTlDWHJFWUROcDZmOUE2K0JmVG9QZjdySXFIcHpPZFBpZ0VTUVo4SStib09YYkxGSU1ETTZxekxuMzh1SE90dnYxeFhtcFM5blVFb0NvTDhIZ0R0aStUeXZVeS8raUNFM2JpZHhVRTlmYUtSUTlSWVZMWTN4ZzluMW9WRjVKL3RIZWlZM0pFU2xNTHlSOEpKc3FuNWxNdzdkYUNlaUpJQ2ZDL29KUGo3djgyRlIzalhyMjBEcmdQMnY2LzRlanVhWVUwc25ieUo4ODNIQnRxcVIycEYwWnp0Tk8rQ1pNajJITmlsSkd5SzhLcW12blFtZU5xYWk0MU5udHFIN2d2TkNER3lOakxOTjN2QlA5elpVVDFZeWdtS1lYbkpRdEh5MGZuK21lZHFnV1BYYWRJbmkyOFJJeEhkcjdwSE5nOXZna0Q4dkZiR29laTR3UUpkNFNsMEtDWWprMGo4b0ZDM0FGU2RNditjV1VmVjdYTVA0TDB1djlCbjYwNEoxNlc3QjluYXVBWFJkY1BkS0tTcFdjTWVJSkdkMTN4NDFqNUFFOXZwVlY3eXl3cE1MMGtXR1l2QXhMdkhpV3BRaDlEeFJXWmRoanQzdDNNQ29naGJuZlJOY1locHFMMnVHMVJyanFybXRsOHRpYVIydEhHeUZCQWk1WUVERllWMXA5ZFM5NDhpUkpYL1ZwYlJNcEpDZzVMWXZuNDhXbUs5Vm4xS1VXU0FINDhWbWNBVHBKVlhGNjBxdElMd3hsaGxQMmNmc2h0SlNlQ0hYcmV1eUMwMGdMSTFHb1RGZ3I1dDkvOUx5Ym01ZStoOW5lQnZQeG9jSFB6NVdEdGMrVGhSZEE0NGJKVEI0S1dHaHZKU0daM1RncEdsWnFWNWtiWkE5YmZrNlB6MDhMRDh0R2g4YVdIaHVyZUE2dkdkT3REdjd6aVV0M1N1NkFhYkl2dThodkswOUlhZHVmdzlPOVBUOXBUbk5waDRtL3oydFF6ZzduMEphQTcydERDVCsxVTU3TmdZY2xnSkt4K1lQdE8weUZnY1RoK3hwNmphUDFLaHNxd1JiUHQ4WThHbVlwQTRmbUhuWnB0MWwzSDNZVnk2N1ZPOVdLTlZyR1hNVFowL28zYVBBYkM3YUZGWTlrUjdRMTlrNHJQdzdodXJPQUZSdGx0dDlVMzFsYWRWZFhOdGJ1R2Z4b0hZWDllT2g2aEw3N3NBQjY1TjUzaE1ZKzRMWVBwTXh5SmpjU1FKYlI5dzBoNVlud3dZQVZzRkNLaEtvZ1dIdFZuUktLMVhscXlVYWZiS1Vjd3NZeC93bUswNngybXk3dnpkMzNPSCt5d21Ia3JLZG1saFJrR29CRU1HL1pBcUIyVGdzdWdrTktUUUhJYUo5bGNXeDJGUnBzYVV3ek5OUWt2WjJyQ2N1NUZtRUd3OGptS1BvK2ZtOUZsTVBIREtrYmN5VGJ1d3hROXpmeERnQ3ZSalZaTDZnNGF5R2xHWmtKVFRlQnJWTUpYZGVweVQyM3c0a3FmaFZEYVE0a0owOVc2cDRTWW9CbkdZZitmRWJMbWpsMlMrOWw3cnRxWXNhWnpCS09TU3hBN2pXUlJyRDBYWlo0TXJCNkZqS3RQMGxTT0tzbFdzbWF3dHAvZTUvbmRwY05YRnN6MDNwOC9pSXU5MmxUOCtLUm1SVzh4SXNDWGRkaHE4aUhHd1lDcEhTbWQ5eEpFQVlpTHBXY05LU2xyOUR1VklYNU9JMUNpa3lsYkl1M1NIU2NPY213V0NDeWJKTGh6THR5akxTSlhwbExaSHZBckJZa0VuQWE1SnNKckJ5cEppcThCd0NJUjNVVElQcHVZbDF3NFB3NDRkL3AvNUFPMFpoNTYvUlVsdlhyVlJsRzAvWTUwTm5yQzVtL1FwTWR0UisxSHpoRzF5QUlWcGcxR1hnZXQ5STA1VEdRQ2dURlVVRHNQUk9vejMyRkY2K0tBcG1YVlJpMkdiTmVWd3NMSjUyRUlYTmJlakRvMjlvNXcxbGFtR3d1WmRISHpGR3JpWHVJekZpY05ma3o4QWlsOEQvOXVQYUZUVExhem03dEVkNWs0dDQxOTdqMzNYN1NwUGw2bTdiVzZpRFNPejh1a2pjT1V3ZURIMkdvaDNHcHRoWjNEbXRZVmVtWGwveGg5blV2Zy9KdmgxRnFCNTErR05VeE5kdXppbVpraVhwYkpvODJnV2dTcy9rMzRIeXJPb00wSE9hUzJFV29zeTFhUWN6bGMySDFyZWh1WHRLbDg3aVJqdVhRajc1ek03ZkovT054NzZTVFlyaC9xV0JoaWZJTk0venAxeW9DazU2cEoyTXRyVDNHcTNLSWRyd3ViSDlYdjgrRHIyMHdnb3R0RVpsNEt5N2xwVGxub3EwdzYwVlVKa2VUdnBxYlJNdktFY2FpcWJzMzVHM28rVUZycllzaDIxMWZLUGpSOFd6Mjc0ODFVR3RJVnRHM0VXN3I4SzJJSTFSUXkvR2VvRFhyVkgvN3AzR3l5cUhiQllzS29zREhPRVJSQUJWcUZzQnRoNXBnK0E3QkFpOVpvNUhGL0FiTHpyYkV3aGpkZ3lXODIzcWdJRjE2eWptS2trUVEyem1PWVZ6cUNNSlcrOC96Tm1TMWdraWJCNTZpd2NZQzlHYUY1bStQaWZnTVJ3Nit4WHFxa2VnMyt4WS83ay96bHhWc25mQTI5L243M3k0MWRxek8yUGYzRG4vaDU0ZVg0dTVwUVlBUFR0Y3dBdStrOERBSUN5ZEczcmxJWmFORTkyS05WQmRmWHB5WlNhb1I0U2xoYlJiVm1wTTgzUXRqSlJLb2ZqK2tUVVVDN2hhb3R1SWRBRkZYdG9nWGpGVEZCcHk2RG1kWXRhU0Q1U1NocEszdXdlVW1BNmpJakEwTW04dW94RDdHcVpTOW1ydGEySmMvU1R5eDRmYjFVR0QwSFR2QWRxUTF2ZHZWZWw0ci90Z2xiSHNSQXpIRkpSWHVjUHlublBWZFdBeUttTHFDREc4NVkvajFTYU1RVGFORzY0Vzl0NGFnT3k3U0JxNVdXbVJ0S01ER3B1TjZXOHJyU29TbVV5bHlUVVEzaVgwdlJTZkp4OGkzTGdERVJ0eVpTdXQ3SUdOOE5hTGFCQm1Ba29iVXBEQnRYb1hxZEEyQjRBQlRNUnNuVzVJRWkzMTFZbWR3UUlpdko4UzAxbVBsVjJJeGljRGRoQVljQXRTUVp4c05yN0NNc0Y3UlVRUnhVRTVFbXFTcWdLOC83RkNrb3F2VDZGdnFYUmxuMDBVaFFFSEcwUml3RzNZSUN3aFRoZmdYZ2NLQ1JEcmNSQmtPWmRQUTA1a0FvalMxb0ZBSEZIYlM0QmtuaHlRTC9jVnkyZEFuc1pHcEFHblc4aVFGK1VEUVhzVVN0b0ZmQWdyUGoyU01sMjRWdVpJdTVnMnNBZkE2M0thRlZVd3FOU0ZjK213V1dKTHB3a0ZKZVNieVBvVTJVZFRnWEpnU1NRa2xVNWp3WUxjbW5sbE9vZ2lzQzhkTE1xd3RRcFdRQ2RFZ3pLUTNKb01Cb3BUWEVDUDFjaWo0VHdEZ3pZOW5LWnJKT1g3TGRIclJYQkp4RzYrb2NrWDBuKy9DWlowQ1hsNHpGdERSQVA1enc0elQzckF6WGFhZWpvVndWSURFKzM5RmZvMWtLK1JBYUNvZU41NGdPeFJBSndTMmlmcnI3Rm9BWUIvdkw4NXJNVksvOFgvTisxVmorb0sxSUJCdzg3SjM2K0x4anRydFo4QUxQWlFnRERwM1FFMzRNcjlYNG1zQ0F5dkJLZ0xKa0FycmQzQU5ROTh5bkUwMm1GTUN6NzVaTVI1dm1Lc0ROaVIxSWlrejRhUGdlT05PNXhXSzNWQWpWQWNaUVVSaUF1VFNrUUVPenc4NkkrTDJhOTYrOXlDRGtBOE9udkpodXNhdnlQd04vZWFoMmlBZ0RIQUJEOEM3ZXg4RUVkeDdmSm94REEvVXVZTGtpaXlHVXpvR25hWGRRTzVJYlFkbW9XM0loR09RVHRxVWV0TzQ2dk1oem40Wjd2TzNDdDcwSXJIR0pCeTlURkNsVHhKcVRWenZBL3g3QllMeDlBYzd6Z05xZUROazh5VzNjWGQvZzlITWh1bGppM2JGcEJvNEZxcURIdXVBaGlDeUs0WGJVUDJub3ZBRnZUN1ZXUVAwaHZoY3Q5WUx2MDJORm0yR3pMR0doVFRWay9BWWRJTUc1bFdLSXNnZkovVHNVQXdwNkNtanNKcmxpSlh2NVpJYUZ4aFF4QldVc0hHblNSQ2hWaXhVWFl5cjBON0tVS09ReWRERlhzYWtmbzgzMWk2WTZ0T3l1NytnbVdpZE5vdG82SEtkZ0wrUlNBTFpLWjBKYUJXbExhTWJrYUpYcWZhbXZjbWdxeVF1eXF6TnRkZXU2b21QaDZMNStRY3hYTHlBSDdpMnlndkl6WUpwUlRGWnZXakhCT0JaUHJ3RmFwbmZKeTZuNE5sNmJnb2krVTZDc2pKQTlMdzBGc0dwNVpOMjNtaVFVTVpMaGRmUUdoMzdVamI5VXhiMnVGUUpuVVNLN0w5VlVHYjhqQ2ppQThBRHJBcHNCMjR2YUhmNGdiYklLNHYvdDZqVlpwTG1jWWNEUWp2bUpKVnprR2F0K3R4dFhjdUd6R0Zaay9nM3FnTDEraUN3RnRVUFRrdnJNckFmOEkwempQS2Q4STZvT25UVFpCM3hPWStuOFl4VjRNZ2diT2JNQzZCL1pPaGFENW5nZkRZQ1g3bHEzTGdrM2NGVUtGd0VwbEdtd3R3NkhEVWp6akVER1BzOUxsQlJ5ME9USUJwQXJnb0tMbmo0ZzBCWUM3b0t5SldtcURpdzRZcDUvd0FNOEdPRFhBRWdEdUJ4QlNjOURPd3lmcGltd3MybDZJOXZ1WDZOYUtmSUlMb05WK0Zoc2cwQVdVZ1FKSEo0dTRwMXpjTEhNaFVNZ0QyQytnZU1RcTBEekdKQmQ2bkVNcXM0YlRrMnpDWTA5aEphbDRLZ2V4ODNSMHF2QU1XRTcxZkl6OG9lTGpqZ25sMy9WTXNwRXRlNmJSZHF4bkJnWC92TnRZVFRQWHVxRmVzdkFJNVVqRmtZSVB3d2FlTlFjWVlUa2ttWDY0K0pIbmlOTzhQMHRhSmhKR1RFOTUrTzF6WnNtUmUrMzNscHJIOG1TSUkwUnM3YzBFNlVKNlFZNDhGYW5XamlWOE1uZXA2cWJpcytERVpybXR4VXZ5SjdKdG1DRkNCVHFMUzFhcXErSVdndTZDWEo2MU13MHdNdDd4eVNmbDRSbkhsSno3RmNVeHVSaHlZMkx3NVFTZUtKRjVhcDVPYlpaa21KSTgwNVZhOWkxQ3hJbThDT0VaVGsrVG0wdlc1T2ZqWldkM1pzVXFobWUyaGRYYWFMNGdEWEcraWRETUlKK2dBaVJSSDg4STlEK3RCSE1sblFMeThoTjEvZ2J3ME1rcElSaUVONUFVbjBtSkFmT1Vzd2RyN09oR3BVMVBuQmZQbDBpZGRUQmVoaTBFeXhJcEhwSWU5QlNzb0FLY2xZa29WOEZjQ2JzYzVPRlBSZVFHQ3N2dDVKeldoUjZFaERJNHJwdk5yb0lRN3ZkSmZ3QT0pIGZvcm1hdCgid29mZjIiKX0KQGZvbnQtZmFjZXtmb250LWZhbWlseTpUZXh0O3NyYzp1cmwoZGF0YTpmb250L3dvZmYyO2Jhc2U2NCxkMDlHTWdBQkFBQUFBRUxFQUEwQUFBQUFzREFBQUVKckFBUUFRZ0FBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBR29Fd0c0R1VBaHlSQWdaZ0FJUjZDb0dXTUlHQUlRRTJBaVFEakZRTGhpd0FCQ0FGaDNJSElCc09vUVhzVm15OVdaVU03bkFkV2pGMkRiZ2RjSjJlMnllS2F0SlVzdjlQQjl3UUVmMEMyblVYYml6YUdHdUtrNHFGZGpjYTVMaUViVGhiZ21aYlhwY1JXTGFJemx5WGxLUitHVkxSb0tOVG9xdGIxcU1WN0UwOWJFb3FoZ1pOYzF5b2RxTFJHYm0vYVY3eEdMVFFRa2VUNWxNNE5FTkQ0Y2UvZ0FiZ21TTTA5a2t1bERRV09MdEo3cjRNQ2hEUTFaVmxMYU1DeGovL2ViYjEvMnNmRHFVSXFCaU5FOUZPMTQyY2pCZlorU3NjSHV6Mjd3WTd5UW90MlYreU15SnpuTFBPT21mY3NvKzdjMk02anVPTW1XVE5RbmEwelphS3VrVEpMNDM1UzJQKy8wczg5SC8vN1BmODdza2cxQ2hJeWlJTEEyczlvY2N3NTg5Y3Y0L2R4S1Z3WTZhSTlvUnFFQzNpbWVGR0VBL2lRVFN6Qlg4cm5pK3EzUzhxeDdmWk80TnRNc05icXVJbmV3S2gvVEdoSmlIdmt1emVTSHNUUDRyS1RSeVNtdkFQY1pqOTlLS3RVK25qTzU3eGVBU3FXQ1lpaWEvWUhYbDBIejMwRjN2N3I4T0RRSm9EcmtBaWlUUnJvaVlNSXd3a2xLREtBNFQrUCs3WnVmWVRDNkdaVEFQRWhONWViQk02dEVpSUpMcG9DSmxza1Z1YS8vdE0vbDdWc3NVVGhCTWtTeDVoZWVIYm1iUERUVlVxR3FjWXUvZi9Cd1I4Zk9JV0ZLbFpndGdVQ0V2MmlCdko1WjZISk9RWlNycVVPM2NoSkdvajkxSU1sYnNVTzVmWGR0ZTFEcW55dUdpNzVQTk5WWnA3UDN1eUZ2VVZGZENzM2JVQUw0NTF2dXJKWjFWWms3VWJwbXlmVHpyTHNUUFdSdVZCWll1UzBsTGtzTUt4TVNqMDMwOS8rbVpUWHo2MU9QSHJlT0lVcFI5NmxWVXhhQWFYSmh4T29WRTRoZE1ZajhidmRmcVN6bE1keTM1aDNMMlhsaFhtY0VnUUNtWGg0ZitYT2JzM3RjaTRmVW1YR3lFNTBUU24vdEJmUHFVVU5RZFYyamhhMXdpUGtBaUp3eUVsL3RPYzJxWXZOL2dqT0QwMk5oUHVPUm40Vjd3L2xDVTFVaXhNWE9NbUl3di81dnU1SE4yc3d5dVVWQVN4dUc1d3ZjTFRMNFpmeklsVmJjbExzdmRubjhhRVlCb1RqQkRDK0lReHhqUmhhRUxJem1HYmdzK2NybzZrNFJZdXlnVkM1YnQvaVJBTUhRQndFeWcrRUJwQlNLR0RjSUFxRU00eURzSjkxa0Q0MkFZSVgvcEZld0lhSUNLSklESXBJQVlaSUc2ZVNGSkdwRVp0Wk1GaVpOVmFaQTk3UlBheVYrUkFoeVk0Z2pCeUhGRkNGQXZRQWp4UjVOQW8wWUVPZ2g1SFhJbUFBR1prVkRYNFpsc0VoZ1B0ZHlZNUhaaDhrUEZwd09Remtab0piTUVCREFLQ0liampDOFE3c2NHeGg1TXpnZmJEMWY5L2V5S3crVXJMV09ZRVpMSUUybXFGdHVCbEVTSVNPZ1dTbDdwbGVpc2RXS0ZteHRLeUVuT0JtMStkK2NYaWp4aUs3R1ZmMkVRbnNzbWJLK3p5THJYY3IvMTFUS2UzVjdqeHExblRYajJZazVzeCsvcjIzTkUrRkxGamtibmRtY3FqRW4yeGZpU1JnNXlra1U2bEsxL0RtdGU2em5XdGV6M3JYZDhHTjdUaGpXM0xwamE5bWMxdWJ2TmIydDVKclJOYnI4KzlHV3lTMk5ROHlXeFE5RGJBeGljZTBya1puTkExWWRBdlFUOCtCRi93RmI1VThxVG5TRmR1b0F0cHNPdEdkSnNwbXpvQk1rZXR5RHF2VVRleEhvbGVpMllsSm5SQnNDY3BVdUJqOUd0ZEtCaXlUMmJxNG1pbFNOSjlnZThSWGlPdlhpQnZvcjF3VXlDcE9kS2xHNWl1M2lLdEc3Z3kxMVZFYSsxSDhHbHBWZWlpTSszMHNpTFB4SmxJU2srYkVrazFUZWNRVGdNWDZFNkRyVmh6WFFVUUFGcHlHdDZNbUtzd0h5N2hPWmtGRmlBbzBlTGljRVdLOGFtQXJDc2xla1BwKzhVSGZVNFBIbWIvcjBZNlpiUzhaRzhiVW9nbFZUN095ZGdnS0o1ZVZyUlhMdHdyQ0hUWUxhbzh6ZnpoaXdTRFZzcGw2ME10RXJHbFdXeVI2SHJzazdXU3dCN1VwSTJxSmVpYTFOcVdzYmtMWXZiM2pBRVhscHpUaklrUGNsRE5RdmF4MS9NWVVBckpBZFd4N1lvbWEzSlUyUEtKdTZoQ2o5UmsyOWZEeWJicUIwOVc5aHJUY3l4Q1RuZnB0czBLdllyM3JLR3VJVWErWElUWkpwOEc0dW1jRXFXc2JqRmxVL1U4ZzBXTDdrMjdCcVVyWmxmVjM2TWxlTDRreHpaM2lkaHhXcllyQXV2NzJMeHBTYmVnRmpGMy9SWFY1c2ZFVGNuV0VVcTd4eVN0eHRsUGVTbU8rdVBycFVDMEtsM28zKzlEeXdXWTRsdkdxZThIYXFQcE5aUjBxOWZMOWNEY3Z1aUVCZ1dIMWVrTDhGQ2RjZzk3dVZSc2lWaDZYeHhMUUE3ekJSWENNWkpBVVhHejVwVFNuS1ZWVzM2ZCtnc2FORmJDUnB2S3R0VkV1YWJOVjJ6SlVoVldyRlVacTBnU0lrVkNHQk9CaTBqZ0pSRUlaSUk0aGNCTkpiQm9CRkV1QWplZHdLdUM1RkZKQ3FnaUdhcEpwaHBhalZxMVJwMDZvMTY5MHdCSmxTTEZOSk1FclNSWkowblROWmpqUU96bjNOQkltajZTUTMvYkZJT0drNHdZamR1NGtIdzJrZnkya3NoMkVyTnpNRG8rKytrYkdpbGtqcVNhejZhWHJnZ0lLV2lWbExDMlFXS3NZaHRtSWpFaWFKajRzUW5OMjdyVERtR2FRVnhSaHlITEFPbWxTeThhSGFrNWNSYldkaHhHaEJNVkI4NW1GZmxNTk1aaFpBQWV2R2ZNTmxac09PTjJjQmlaOGNKTW1MUUVGMEVrWFBnSWJDVDVIcUNVS0RNZUlCUjJWNVR3UWVWZDVLRGZHenhGMnNmQm9ZTTUvalU1TkpZNzh2OEFtTG5UOGxlVFhuMk5sWmJLeXlHS2xWaDBDRXdsMGxTb3dsT2pqa0M5ZWdVYWpDczBhVTI3ZFJzdWUrcVhoUUJrOEUzZ1JlQjFDQ1RrTFFpZ1FZSUQ4RU5hZlUvMDZPRzVQdXJ0VnVzN1pnMkZxam45S3ZWWHlZSnFsQ0sxWHJYUkNWNmFZWHRUckNMN3VjNzJEUHpiSTBFRjlWbG9KNDBsTzVQcVR0UXhsbk9EUWtxajZrNzExakxTNWI1ZzJDYmFYV0EydXBhOTZPVmc3YWNiZnVsMy91eWYzZ280VEI2bURNUmxnTlA3NE9KTWFnNDg3MStubmM3WDB1aEV4bE5KZlpKbWZuajNYTUttZkd2MERDMEFLT0VRUjhrVVJnSFVJSGthNkFTYjVJVjFkdzV5Z3FSUlJySlNZMFBRclVNMlA5R2hvTUJLSWtlNkFua0V5M0dESVlzSEI3ZnI1ZXpTK1RVMzRIMDg5QWtvRDZTWTdWcUgzamRqRkxtMmhkYWIxcmo0SmdsSGFGUXd3ajNXK0J2LzVGLzhSNzg2Y1hQcjdaRVRjSUllQ09ab3RpczRSQlpHdFlvMXZmYzdyVUxmSFJPamU2bUZiZTFrZDhBWEVGRzRZL3hSSWM4SkNBaE9yd3dHMlF3a0VscnNTcUk2ZDdocEc1NzJDUThpR1BlNXB2U0tiL3ErSldZODk2UCtqMzQ3S3FEUTcvNWxHQ1V3cTVDRktSV3BRd2VvaFJWb3MxaGdHS2JLTzRlOUx5K244QlRkaFQrSjVFQkdxRUJIVW9NRTFNamN3dHhnQVNNcWpQcW9ScFFLNzFGTDlFV1hKZnRpTmlia3NCY1hTcXRyc1JqTHNSWXZZNk5rc2x4SzdmTDRITzlZTCtWaFAyTUxmc0pyQlZ3NU5YSjM2aElacDAyYXFUbzBvL0p3dXFZM1pHQVlZRExWQkc2ajRqNmdaWmFpcDNrN1Z3eHR1RHc1bWFmQlNCYXRsUTNabGowNW1nTWVYTW96aHJ1WUI1TnlnY05JckRmQlpyNzI4TC84U3FYL0ZSRG5MMm1FQ2tJUnZFZDd5NlQwRGMvSW9wektWaGZOdlh3TFVlRVZVd2xGcVBRaUY2TjRKU3h4VlZaZHYrMjJwODRqWnJJY2lObGtkU2pya3BBZG9aMHIwZE56S0pNUUh3b1N6VU5CSGhISXpNbXE5cDNEdTFhZ2xDbFhrditscTM5ajk5S2Mxb1BsekFSQzdqb2ZTcjIrQmpHc1FkYllpYzRtMGFYTWRDZVVDNWNxNzkySm1VRGtaRlZDVWRaUXFsVzJxR2dtOENpYithTWdqNWxBYU9kNnhkRHV2aE1tVSs0VTh5MnNyM2NFeWs5UGtja3FWbjNaTjNsQU8ydHRucGlGUS8wM1JFdGlhR3IwL1NlMU1wYVhTdFBaU2JiWmpKRWdoaGhpSXI2MGJHdkt4ajhadncvOGs0Q1ZBSStDc1o4RVM2MUtiYTVCcWZPZUJYMklBZWg5bEtVNlNmUXlkYnBaSVdEdEZBdHRkMjNzQWkxMXVreEVTMXArR0ZTeU9WbUl5UVcxc2FaVUI4WWNhSTJSK2tUYThXRUV6d2d5QWtiRUhNeXdqWVBOdlEraVRHTzNqOXBxK29OQ0htTnQxQXdRM2Fnbi9MaTgwVVp3NzFDRXNMeFdQVjBONWkzdnhzdExXLzVLWTRMZ2dGaHFhUCtGSWQ3b2g5VGx2QjRMeHlLeDFPOEtJSUpZNGhFWDY0WGhXMHhhNmlqNG8ya3YvYVNVMXM2bW5iV21hbkpTeC9kaUdqamczU1I4Znc0emg3NmEwN3UwRGx2dk15c3E4cUEzT3ZXbzU4WkREMTE2QmhaQmZxZUdaRHhOZUpkVjVKcVZHYnFaZ0V1ZFg1K2x2L1J6aXpqa3BhWEdWNlJ4Sk8zck05S3ZGYktrUzVIWWxENW5idTR2R2lqRjVqUXJycURZMEtuYWhyNk0yVk95VVVPNzNDSDBSWDFsUW1XQ3EzNG5LeS9iSnJzaVo0R3BEc3RSNVpYa05lVjFGUU9YVFVNVm80QURKWExFTitha0pYSUoxSmgrTWRSWlJscHN4WTRGVnVCMnczUkkxV3NTejFrU0ZaYXRPT21oRFFPZTJqVHFvNSttL0haNWJIVnR2VW5BaTVORWVubUxTYTlzWmJiRmowSDVwVzJCSk5rdTB0M3RyV3A1YUZQZE80cmtWM2NEMG9QZFd0VmFkRHBSTFd5STJMQ3RKeWdSYkdNNEYzZ1hieEpMcmtPdXlSdTFiZGdHdXVWTG4yd0NQTGltelp3bC9NeFRUQmg5WHlLM3VSMGwyVE0wbHRPOWtoN21pOHJ0bHd6SHhNTEdlVmV0MTlrTHNKVWV6Ym9yWjNZc3FFVFJpSFhOZFkrN0c2QW5wUDdRalY4Y2pCc3ByTlIyRE5wbS9Yb0tUWnVkajVTUHpZWW5ubnJtdVJkZTN2amdrWEQraS8vcS95bzdFd25aaTZxc1ZyMStJbFRHaXcwRWFOVk5JdVhnS0lVemc4VytKYkhDRW93MW5VdkJLL2lRYm9LN2l2K3l2VnFRUGFqUSs0cmRxc1RsaGdUMHFycWx5QWJCaHR4d21jUldwRzNIdjBtQjBTVDNMTzlvMjJ2WnY1bE9RVFB2a21ETlVjTjVNbnFQNmpFV0tJTVFzQU03YWRLaWJaZmQ5dGhySHgzNzZkS2p6NEFoSTZZT01tUE9raFZiRGc1ejVPUUlaeTVjdVhIbndaTVhiejZpeFVDTGd3a3NpQU80ckVDbEt0WFppeE5PUmgvd0F2MEduREpveUhDT2pJd2FNKzYwaVp5MFBHdk9PZStDaXk3RkZOZ09wczJZTldmZVpWZmNJYkhzbnBYK1F4QUNmdTlDeXJ3RkI1b1pHRFpSRlo2eXovUWJORlNIOHhJeUd2S0JFb1VJdVJFQ0lPV2VnaFcrR0FKR1hpUUY2RGJidXNtVHlFT05nQTJ6MDlEejN1WmVPMDhuRDZVc2JCYjYya253MGJQTlhhaDlUWnNGZzVWaDZqWnZSdTJQUU9OZzRLUklreUZMamp3RmlyWlJzdjFZRjdWWU5CeVJpVVdTRlh4UUxrSG1vYlYybmdjWEcrem41VVBhVUcvNFFsVE1LWm42djE3MzR6WC8xRUFCUVJaSjJjZ29TWFU1bGQ0ckJVd3NiQnhjdkhoRjlOb2JiLzNqbmZjMmZmVEpaMTk4OWMxM1Azby9OMjBCYkhHZ2JjM0I0U0tUaUNRcjZIQU1UQ3hzSEZ5ODFKZ0F3TWVDck1qMktESUtxcHg0aGZYYUd4OTk4dGtYWDMzejNROC9UME5mR1oyVW1vUENFWmtna3F3VHRDK1hvamRQTWcwTEd3Y1hiNnRocERoR3dJa2tNb1hLd1Vuam9qTmVVYVJTQzdLUlVWRGxETkxRNkpRWW1GallPTGg0d1VmS0paQjNwa0JXL3pPc0R4NDlrVmtYYmt1UDhiTFNCMzhFNmlJb0pDd2lLaVl1d1phVUlWT1diRGx5SSsvL0sxK0J3aWlxaTJJbFNwV3JVS05lZzBaTlVwcE53SVVyTis0OGVQTGl6U2Q4L3dEOCtBc1FLQWhDTUtRUW9jS0VpNEFTS1NxaWdSZUl5VmdsT2pMT1lJNVpsdmhlRWd4UnNoU3AwcVRYakhhRW9Hc0lGVktwU3JWZUorckpzY2FCQXdjT0hEaHdjSU41dWNpOWNWOWVuWFhPZVJkY2RNbVVhVE5telpsMzJSVjNTQ3k3WjhYRGVBWDEyaHNmZmZMWkYxOTk4OTBQUDIvOHptc0lWamh3Z1BjNWN2MWYwUGNESG5aLys4WGFjMjZaMlc2dkxQY2pYeTlWZk92Z0JNem03eVVqV09IUVNWN3E3bmtIN1V2ZUp2YnVsSnlMV1Q1cm9IQjJyblZ6ZTF5ZUg3YnFPQkxKNmdNNFl3RFVUTTZXV3czRm1QSnZ5U3MvZlU5aDA0TXVnWlBySDRuWExVSnFMbWxNczY1cVNPWTJ0YXA5ZXlVRm55Y2QxdXFFVFVSeW1HYkJrODRKeTVOdzNjeTJWZnRsbFU3cUxKazFCRWJ1dU1wM2FFcytWT2VxRlU5WW1iREdyemprcmF2bCs2dCs5cCtTWW9LUXZObG9pVkd4blAydlprTTY1OG9MYUJacE9JdWZQZG1WVWJqbCt2VzBQTEVPYXlwUXZrMm1XTDEvZjN3dDlCZ1FDRTB2MnpXR0RPS1RNeXZqRkU1SGd5RU9DM3ExekZtcWZRSitRL29vSGlMZGFRQzczMm9ESTVzVEFYdlRhQTVIQWRwelNoUlpJQlh4ek16WFRCc1IyR0RXZzVhU0ZMWW1tdzg0aEFxMGllUTAxY0RCYXZ1RGE2VmJuYjNOaHVXOTBaL1hROXNZempUZDUvYW5rUHVRYlFiT0RjRklrOW9TRldwT3VoTmVCZE1XQjQxWjRpUHRHTldzNUduaG8vV01jc3JKVUh2MHljZUF4TW45SjVkZ0xVSzJ0TDI0TENWOVZYR2NZL1JjVHF4RmM1ZkdGZVhTNWV3L3AzN2tqT3Jnb3ViMDZMVlhMK1E4TVV5aDVWTVRoY2l6N1daQ2pwbDZXN2tkSFd6QzFyT2s4RzVWUmlYRzhoOU9ZQ0Y1ODVyNTVLNlVvZDBpTHViVUtCL3BEeVFLVFFzL21pVUo5Zi9URWc5MlB2czBSZVg5U3preW9aVHlPYStoNnE2dlhxb241VUZmenY1dFhaSW83T1FnbEtNS0JqTEwzWWxENjlDM1ZqalliK2t1akZkaWJqK2xYQUNlY1BUWDYwL1podHZIZERyS09RL1pack9Gb3hCMm12TnJtMjQ1VjNSYkVDdXcxbWRKSW1VNkg1NE5ZN3FNSDhMWm5qL0MzV09YTS9XbFpJNVVTT3c1VVB1VGZmTmZlODBuL2d2cFRXYjNxUFpseG4vMHJvUTZKTlBjUXozelNyMlcrQ0p6SFFxcHM5dlNPenJTN2hhWFM3QWpYd2dWVXFkNytqdHVOVzZHdkV4dTg3bGFwWFZhVTFuMVhJU1pmYkpwaUpDZ3FtVTBUZ1dUU2JISUozbXVnOE81Z0JlRHBOVXIzY0RqaEd6VG1QZjE2ZEc1bzhseHo4OVBuczVrd0VmZThEQ09ncGFjYWdTczkycTZUZ2NUVXRlbWVDejVRb2JXNTc1MTZNazFpS1N4TC9JL3dkR0JVbWRHUE1TL0NiVjhFOFNkb1FscDg5OU1STGJmOHlRRzBrT2RsVjZGZ1ZLdjdUYjNOR0dSVGJ0bDg4VW94dDlsRnlYWEtrblo0NnJxL3dhZ1B5eWt0bzNVdjljTHNuc25JaDY5MG9Jb0NNUUlucm9kVnpVbXBQZHlJK280SzZQZldTTGFjOExpS2V6TFpFWnhISTlrWnNsVjhqLzQ3KzBaWDczcWFoWFpsdk5veUxmZ3lHTGxhRDlHRnkxZnRWVDZaNUVReWU0cFNrbm4xNVVYbUpKdXdGbkUxT3ZTZFQzbG1nNm4rbTR5d282KzBiaE1EMzUxZjdmM0Jqb3VpelM1d012SUU4SnJ1VUhxTmQ3M3ZkN2owdWtZdEhnN2RqRGNkc0RmNWJ5ZUVZWlhNWEt5V0hWM05VZHphaHorN3h6UEUzVmVvTzhtTzliWmZqWFJWbHY5VjIxRURQOGhrb1QvVVVoQm1pTHBCTnBySUZCS000MWF0ZEdwVXovVG9ERUJHMjBTczlXRWhHbExzcTFZVWV3SUFtYXhscUMweEpTQkN3TVowdzRxVktqVG9rRUxuREJETXVReVlzcllBWHRZc0tESjJpR2E3TmlUcFo0VGRVZTQwT1lyQ3B4dFloaUlGUXZPVGhocTRpWFpBUXRuR3dzeXlMS3JMUHF5NWRCRFE3TVRIWThpaDhtelY3NFNVRTVXemtpRk9oQXUxQTdDbFRyczA2bkhicjFPZ25LamZuTGM3QlJEZzRiSmNZY1Joa1pOa09NK2t6U2NkWTZHS1ZkQWVZNEVoTGZjdGR1eUZmSzhaNDBTSDNsSXhicS9TZk9wRFRDKzhJU0xwMTZDOFowM0ZQalJKbDBmZkxEZlI1OFkxZG1mL1ZtaXYvVFBuUDJyLytidC8vMC9Ra1JveG9paGdrZ2k2a2drM2Rua05mYzAwY3ByYnE2aURyVm9SQldxVVlWcVZLRWF4V2lEelF2dWI4SkFPVXBRaW5LVW9CRDV5SU9CZWpUQWhJRUlER0xtVEdTZ0Vpa1U4OHJyenJ6c0ZpZHNYMU9qcGNXSm9iVVlJY1BmeVFxVXE3VVY1OWUwT1RVWHR5NXJjMnF4SHF1YWcxT2prY3k1UFJBVnA5SUpLa0tJRi9jUS80ZE9KWGVhTTFGbnVRSnJMbVNCZ1dBZ0FZTWtqTHVxY2JjaFNDam5VVVNFWjErSDlRWnZJalFhR0FRNGl4TVVORUtCQXpFU2FSSWNQWUgrZDNCeWd4bFFDRHZVSXg4bGNWWGFEV0dVb2dSTmFFQXhyMmczRktJSWhTaENJWXBnSXdVdjZrQW5sR0FNQXhqQ0dBYlF4WDdzaGhJc2lsdENDZW9KU2prWWxHQ0NROUNCQ1l5NE5aWFdzL3YwcCtsTmNLQlM2Uk9mREJWSzFUTkNtMjRjcmdQVS9qWU0yQXB4S1FSRE9QVFFqQ3lnOWtuQ3BvUGQzNWs1R1VBWElLVVBTV2xZWGhYSkNvOTJSM2RPYjBJYUlCUVk4OVJvTWdNSGJQQ2RzOERpUmd3SWR4cFE3dW1Id2RhSUplN25XZ0VFdUNmdzFaYmNrWWJBVGNhTWc4Z2NmOVRwKzVSL0xuU3hsdTZDUmZlOTlUV2lSSlpRRTVxV1JNLzEzWnF1ZElPN1BPSGJYZ3VOTUE3LzRFUmRYSXUxZUI3ZkUvQlZNakF4bVp6VjJaU0RPWjJTL0ZxR1pWR0hLN0FJbFZVZE5WNHJUUmFvV0hiVFo4cUtQV2VlL01ralNDUVdDbkZYQ1RhS0VSYzRySEdsRkNSSXc3RFhEUU5aZzROY3dBTzZoUnBHdTFSS21BR2EzZldxQmVxcVNBMmRld1dDZEJpellNK1Z0MENob21EbzQ5QU1ORU9oSThIWjVmNHFaTEVMbDdwYjNRUDdRZzY2d0ZJUG80QnR3enFXdjlxa0NSc2M4RGlvWkhHZE5HT1cwa3pWMm5RWU1tVUpyRnFwMW1CamNEa1VjbGdZMjRTcEFmYWVDRWdlWm14MlZGcDFiblk1VU4xVTl4M0JnVHhRQmhwZ04vQ0VsVjRwZUlkczROUHFiWE5TWUFPY3lxa0ZnbkFRQXhJQUFhUURNb2d3a1liU0lnR1o1RUk0SUFTNFhxakp4aThJSTVBZ0VQSVhyR0Nsb25DTEV1dVhtR1hzeElGWk5hd1NEaTN4VmdTU2VBMG4zaFJiL3ZmV1d4TmdBV3hCT2lJUkVFQWttVlRTeUZnV0psSmRXWmF4UkdZWEJRQnFWWTREeGF3Vml3Mk91QXppd1JsN2w2TUF1UWlxOG1DczZKSU5oQ2tGS2dHZ09DOUNxL0wyM2JKcDBGekYwYWl1NnJnUW1taW1SYTB3YW1NcnRwT2FMcnFiZXpqQnlVVVJqSDc0TjUwR254aGlXS2RBZDBjdzIwUWc0bXorbkJKY3pGODZZTHBzeGttYUE5Ujh2VjMrakEydUpMcnhwSnNNdWlWUzEzbHM4WllEbGxUWXZVM0laZ24zV2xlNHo0Tm9yZXB2c1R6bEdjL1o0RVgrcFhMMk9vc0wzdWdmZHIwRDRIM1ZacUl2dGZyS3huZjlZTkJQdU9JM0dzSXgvL0Uvdjc2R1VBbUNDNU9LbmNqNGF1czMybkZ3aENzUHZnSkVRNHVIaFpjcEd4MWZ2bElWYWh6VG9GT3ZQdjNHVFRwdnlxeXJGdHl4Yk5XNlIxNTU2Nk4vejRKL2szREE4REFFZ1pGeUhnUU9zRUtBa0FJQjFDRVAzU2FjVzlYelZFczREN2ZUTGJhdFQva2MxSXIva2pDNk9SdzJnMHh1SGw0V0g3K0FvSmk0cEF3SnRrd2hZUkZSV2JMbHlKVW5YNEZDUllxVnhGS0lwQU4wVko5RG03Wk1nNFp5R3pHYTEyWVQrY3lZS2VZd2h4ZVB6em4rU2d6aVlmTUs0TUpxTnZaeFNiWkdTUk5nWDVLL3dnN2VicWJ4WGJmZmxjZXgxeHo1OGZXQS9JNU5BQVdBbitjM0FYWmFBQXNRQXF5RUtESDRXTHoxUzdMajZaVlczNkhjTEsyUVdLWGp4a2Y0MkRKMlRGekkzTTA1NjVadlduYk16a2tEZG1VMWRMbGJXYWZYR3h0aGdGM05PbVBCMTcxMk1NcStRN0xKL3g5WHJuNFRuTGI3dEZYNUVmbGlSZUNMcFVDVkJQVHpKajhDQUtDckl1SUEwQzNRWGFWcTlZR2VBYUNMTWowYUVlMnRWTGNxMVdac002ak5rSlFSb3piYmFvc0tEUkdaSjhzdFgzd2JPOXg5eTlOUmpWYTFwazNadDZPbzdWMVpOdDhUdi9nYnZPWCtGdjkvdkRyTjZrMDRuQ1ZHbkpvSTFHTFpmdVlzMkdqU3JQM04yMm5WbW4zNlFrUmpEckJpMFNaNzJzTmVLdU9KU1FteDVGeDVpeFF0VnJ4eUxtZkZta1VJOEJRb0NJSS92NGdoQUFGUnNoUk12ejFVUktoQWlVSmlwV28xYWRhaTBhQWh3d1pzbVhQRFRiZGNkeTFpV2ZEVU04ODk5a1cxVDV5Y3dmQlpaUWpGRmtzaWNjVWh5UnBkYld5TkNyY2t3OHZ3bEpmOEZTQmYrUUZBdHdNZ2xnSHdQVERiSTRENS93QXovUVBvdHdFQThIZ3o2M1RSUzVzUURMWWJueHlPMk13a1RQR0p4bDBVeXdvSkVpa21Md2JoV1NKR0Jzc2xVR3kxRlNjTHI0aGtGbllESzF5TVNVdHByRVJ4WGJqSUl4alJ2ckllcy9Yc0JXd1ZWVHRVc0pnd1UyaTErelpGZWpKQStiM3Z4ZWoxQXpBOWxsQkVFUEE2YzZqQWRZZUxrSUNsd1dKS0tMelA5d0dDV0VyNXhYZFc0OEZ2Z044R2F2V2R1RmRWRDdLZDZxNnFSb2RxZkJmVEsyVUdUTk9sN21hNTFSTEZjaVdDaHVuUE1pbzFaVTg5cWJ1SWYyempDc3FoYkpmRk5iRW56N0tTSXRBcjhlWVVCcTNvNS9iQlhNMm9IMm9VNXNuSy9uSWdUOU5VVnVJVUQ3Tk54YTU0WWlrTEQwbG1PMXhlV09DZzVhWmJVVjU5NlhheEg4OHkrVnNVQmtHdDlvTStRcjN0ZmhLdjdXS1p1cnFiWlp0YVVsOW1OYzdRbFgyTGVFV2hVOXpGdy9YTmZMQjdTZkpCcC82RzhGYUgvMEIzMVFLTnZaMXR0aUtueG1iY0ZIcEZ1Z1RKZGxkUWNxSzA3VTZDSG1kaWc5aEdTNnhnUG5CQXJOcHRTUjJ4WkZ3UWhaaVR2SGo5VnU3LzgvSlpLVnBkaWdXVU1IOFV2NHhtd3lYOFkzdFAvQlhtOHM5alhpdk45STg0aXkvcDEwZi9qMElybXAxT3YranV0dEZsRFc3SDBUMXRQa1pGSUUrWHNkMTVrUGJtWUhzSUNpRkd2WnhsdHV4RlB1ZmtiM28ySjN0TFFZZ004L1lTckhOdERpWHZ4T3VIdHhxS3UvTndJcDNjNS90ZWJhYmtWM0J0cnl6a0VSaXUrQlJXYXYzTlBWQ0x4WTJGbTVMMWo1dlNiRVhhVEc3UTdIeSs0c3M4YnZCVWR2WkYzU0lJTUZxS3BiVWhiS3kydmo5alNhSG5tOWZpK0k1a1FycXNXWjIyYUpuZGY1b2NoNU9DVzduRjBqeGRaOUY2UmJqQXhrTk44V3pKNWFxeThiREZYYUdvSC9lRlhRYVBmTFVCL0JQTk9KZjdVNHpscWRpcXJjbUZNenB0Tk9YN0ppSjVMRW5GS0E4Yk4rV3pPZVBJbjRuKzV6dTVkQ2ltbmhWanpuUmNMa2NlK1l6Mnk1M0p2eHgzQmVOaDV5S05zSUIyZ1hqT3RWa3o0aUk4U2E4Vm9DejNDT2tqMStWMGZCREswK3p1UjhKY3BOVXBpd0YyR2g5NVZjSmdBOUt2UWRuVWhFblFuSWtNNjk5U3hNb1RDRFFXNUt0Y3pBSE5wZHZvT3RBaFUxKzhXVWhnb3NaenVqNU4xU0hqY016bEhHMlRkTElWMTdZVXF1T1oxQ0hTUytwangyWnIwS0ZaR05nRXRhNTFXV1BOcENkR09LZ0ZDbWlEa0lrVEhpNGY3c2VITzJaQ2JaN3ZLaEhRSTZPYmYrblN4RHBDdVdOUU1wT2JGY3h0MHEvenVaNXg3WDJCQ0VGK0JyWWM4RkQweHVGQU9xelZoZDR4Tm9ucHpEaGxVN3UzMnBXVGJRTU1kbzJsYUt6bXVTRStLYkVNbGttVHU4Wm43Z2x6OHFVMVlleDQzRlRTT1NxdU0vRHE5WENvRzR4N2k3NU1iOFExL1YrR2E1OThvNkRVdjVPUUtVeHZWZ0RtR1RjTVQrd1Z0K1YyTFpBM1AvSnljNlI2YXlnWjlOOHF1T3lFdUgxOTloVC9TNUF1SWJGNzJ3YnpoUm1veU9rLzRva1ozelJkWmRPN0I3elhYcUgxVXVPQ3haeE5XSDJPSjcrNXZ0VHdhRXo2Q3pybHRmSWltWmpEcTlRNEE4S0JzOVpNUFRkMTRKTERjYkptNGlNWVR3L3Z3MDNjR1ZTSXdMTFRuZytYT3BUbVdTc3RVa2N5LzJLbVRMZTArWUN1TWVtY011YXY4d1BHSk0yM2FXaHRGVExEcSsxWFdWeUZ5aUhsenBNakJobXErOFhhdWZwbDVDSEJYWWZTdEF1dVIxalRsVCtGT2xpRHJaTFEyT2p3RUxEampFY01JUWdJSFhKREZCZ2lUeGh4bVRjSVdhOXdaWlRhejNsU3dWWFJNa1NHcmVpVyszL3U5bDg4OEhXMlBwM2wwQytrdWpvRlBvNTYyR1hNMXVPaGlXaUR0NVU5aUVCNUpsUE0yS0gvaHh0VDdPZVZvaFVCQXpua0dwOUduSXpqb09mcDVzNmdGUE9uTHp3YzBadTZiWjFYamlmQVE0ZzUxM0VyQzhhTXBUVlcxUTNEVHUwQTFkemMxT0E1bmlQTk9ld3N0dkpYMkpLWGVsRmowdDJqR1VXOUlISXhrN25vMEpDUXp6SUZaZ2pqSmhJYUs1QVQvSnh6RjBpRit4VmJOT2F4UGtNUjhHVEwwaURMeS82YjVyQU5YcVE4TUVnSFp5WFo4L0Y2ODZFOEplbU1wM0V4dzdKQm1FL1R3K2V6WFRuc2RkSzExZHh2Qk5meHlmdnN6Z1dZMTJLMmZnYk45MnJKbEVFUzg0cm13bjhmdHBKZllLNEpyU3hadDl2Z3duN1RYT2tWeDI5a0s0QnloZ1RaRW9vOE41R2IyK0lqL3I5WVBqM1pRbmFFUStqY3diT2NOeWVjYnY4Vkg3L0ExamVOL2VPZnFkNWJVUGpVcTByRG1GSXkvR2x3TEJJc3labThjTU53NjhqTmxCNGpyVktrSUN2MFQyUVNUYzZWZGtyV3M5cW03SkgxeUw5bHhybUZUWFRZUlprbG1ud2o3SERvMXR6Vy9ZWHZEb2JjNjV2aGdQdTlGQzNjRG5lQW5lSmRlQ2ZtS2U0TWxya2sveSs0N013RlA3MGQ5UFJ3WVBwRDFldGIySW5tWUpxbm00Vk41azNKSGVIT2lBMFgvcmZiY3pWcnJvTDQ0SGU3MmVOcXN1NG03c3pjVUthRE1oNVRnK0lzYmVsdXg3UWJISGRWcXkwN3lWMUZ5TEpJeFBJWUUyeG9OQUg1UXZRcG5LVUd2TnpqWWtlVUY2OUZqMTkyODJETUwyaDV6bk9lSDBrMXVkYmtlZDE0WEdSTGF6ZjJkcG5KWFh2TkI4ZlZaUENhbWFtSFFUYW1mdGJ0Yk1talZWYmsxeXdEd1N4M1RXZFV5RDEvNnM4TnVhdmIzaVYzUzM1M081N205YUZyM1hrR3lvTktaUVB5U2FLeE9BeTZkT1haZEFrQzdGTjdTdHV2SmxzYldwNzJwM0RuejAveG9MUnhmVXFQcWFlbmRGVUxneGw3REFTMGhDN0ZTQmFpZGxneWNYN2d6aERRZjZpbENtWDhiS2ZLcGh6YkJpZVRnRTZPVURIc1J5VTZzK2pBUWpzWjNtYll6N2J6RDB4dkN1M2N4bUdOalZyaU40dk5rOW52TFdIS0NaQzIxdmNUN094Z3dzVklaQmhrNEdQNGhmbGI0bFdRZzZOamhJby9RVFIzR3dudjE5NWk1ckpqaysvSjkxcXB0RldmSEJGTlB0Q2J1RE9zazluNzhTTFIzSDlaOHFPb3lGOVlkTm43U3NTM1BWRmVidzgwSDJqMWZMY3JIRmdmOEpJMHpNL1AxTTdWWHJrNTMxc0NIUmFESTZPUVNOQU5wQ1FHTFV0RXduQm1hVTB0VVd1N1A2d01oVzRuVTFKUFAwbytGVFhuM2k1bXg2VTAxUlVHREIvSVBzNVBRK2V5aEpiQUVxak5tazJlaXRqOE1JaUtLM0dtR1VicjM5QnNmckdyYk9WWWFlNzFYT3JQOGRQVUg5ZDV1YVVyOWJ2S1htclU5RHlCNXdMVEZ5Ly9RQjNjeC94ZHQ3elVMbDg5VmdMOE9YYVh2dENvN241b2lGOEFLY21YZFlmUjNvRFhiMDRFdVk0OXZmcjE5My9Dc2pJL2QzNEZpRnAvUDVjb2p5YWEvUlpLb1FWQzExMWplWjI0akR2b203OXlvWGF1OXNiTitlMmJ1M1grL0dQR0hDTWRXR2FwTFZpZVBSbnhibk1BZGZETVRMc1VwMjlkcy9LdGNkN3NzUnJlTlQ3MTUvZzQ5Y2VOWE9ISS9kdXcwWXdMZ2YwWDJsUjJIdVdQbnRPZTBsN0VWaS9xbjlZRHphT1NmYXAyd0VqMXp1KzNhMkV2d3ZuOC9OUlUzNWl2KzB6bjRmOXYyYy9wT3RUWVBwaHgxRHU0ZlZIWFQyZ0FDMUxhR0x2OWVMbmhrc3lvL2hVYlQzeXJsZVlkMGgwZnIrRlQxbTE0OTZEYTY1SXpONmNhVndNcHBjN0J0MGFxaFVXK011QVpWU2w3N0hBN3IxNEQvbXMxV0dRb2tKSTgwdzJGUTZFY3JSaTdFY3U2YmFxcXVuT3FZYnBhN3NnL2M0c2hRYkNUMEVZSDNaZTl5dWlwMG8zaWVpeFRaZEtrNTEyUnI1WnpLN3VQb3VYdlRnbXVQSVNWTHBGN2VIZ1hzTlJSbTdGd21HTGh6NWpWZnRTSHpVcXppZWtsL2pVKzlRZk96eUQ4M090OGNucWMrb1AzM0VKajRBVXZlMDBzSnEveFMzREtRdjZHZGxkbEY0OVgyZEdqMmQvditWS0JQU1h4Q3Z3WnI0ZGx2ZnIxWWVtRXIxZjQ0M3JZcGJrK1grNy9XYUZuUzRyclJHc2lLNTlvMkVFcmFSa0w2Ky9hWFpWaUxxK3F1bHNUMUd2Ky85ZGJ1UnN2NUpnWHFZTHlzL25waVIwWStyNVQ1aE1XTjZlT0M4VFRtNmwxeDErbkNzOUJjeDdKNDN0SWZGRXJLOTRuQXNXeEtxODA4TjVSNThSUFFKVGplWUxMMzdPQVZMZlNmTUg4RXBCU2VnR2tsTUIzalhINW91cFBUWkxuVThmbTUwNmVtSjA3TnZWQzBsVHpTYTRJSVBhZmxueFgwVHV5Szl6bjNZSEdBeTFlYjdURGQzUWUrYkhmU3dLdWFubEpQbTZqb0hZbS9yV3NrcWFXWnJLc2xianRMdXEvYldNb3pZUURkOVJTVkZKTTdtZ2tEUDhqL0ZrTEw1RlJ1a3RSOWRjOXVUMWhlNnhPajNxbzBod0YyS24vOTJGRmJ0N0FLY2FEcnVldDUrWEpPQkp6elFDMnViUWZCcFgvakxWRk9pZnJ1dTF6VGJWRGZzT0NxQkRkTUlIOHpqVVQrMVJ0dDEwZWRxbXlhbXR5dXRhQ0VBRExrWURxTG1VcktFTDRqenZkeW01c0FyM2J5RFV2TytwNUZPRFdHWWVONkFiaDgzeGhOY0R2VDNCUnZkRllPeW8wdmRzUFZnc0MvcDhITnpYVCtoRFlZNW54Zml5MmQ3MGVRclpHdVVEVFVUb3VuWkNTeVkxUFhqeGtnQzFqVHRqaFBJN3RLd2dOTzg1OGVlKzRnbzViR3drMUhNMzM5c3gyci9oenlrL1pyb3BXRlBxamtEUWtrR2htRGlCd3h6SVR3Z1NsaUQ3ZHlPZjR1RFJDU2dhdm43OE1TUmU5N0RGT1FhZFJkUDZ6ckxMdkN3aHRxWTcrazZJNFlmQ2VvTnY2K29WZmU4OVVyS1E3b0IveVkzcHQvb0UvcExiR29FSm9JZWhvdnJkN3R2dk1MMmVJb0xhVEY4VVA5aXNBbDlRSmZFL2ZXR3VWb1JVZ0pWazNVZHp2amVaN3BoUktSRXpJeERnZEppaytjeTRobCtnMlFzcDBIY3pGSjViWExBOE9IWDBBSm5odVJ5dVZ3Y1ZiaFYybERZRTMrdFYwZzMzTnJJemdGbDZ4Zk0va29ydEZqRC9XdStrUWlYajhkS0l3Mlgwc2krUTJuRS9BVnRhdERJL1VQeFQ2QWFRWXNnNWtxSzFTTkZyZVZBaWdwd1lGOExqSHR3eitHalJ1dUcycGdSS21FdkRDRk5mUjlEVFhZV0VLUGxtVXFSNnpaR25jL0hzTVdLc1hTWW9ac1BFSkprUWlFaVh6UGIzUit4Vk4xb0dVWkdWSXhkbzNsdTlwYzY3MDZJT2h3WnJsOHNSY3ZPdGdKc2x0UkVBRVZ1cWlwSjhGdWFzVGVUdU0xVlUwS093dWJRaDQySyt2cUhQclM0dnRlbjVvdm9mVnVkTGErcWRoc0hxNXZMcDZ2WWZrTnBKSEJEa2EzUi9LY2lHREF6eXBWOVZOL09kWjVkOFhFRnBTN2YxOXhXaGg4TzZnUlF1anZDK3RiM3VjRmZKTDIvbkMrZ0Z3NERsbTdMLys5Zjdsc2VYY1pIUkpuVmUwTzBZdDJXcmt5Lzhad1o1Qi9rbUFlSGIyVFprWmJoTGw0dTZkWlJuRGIyVUkxbFJ0dkNONHpnU2hoTTMrUERiSzJzTFpuK3ZwZTVHVkoxWXphd3JPUDR1cEZKVFd6Z3ljcUphVUorYmhYUHZTdW1xdkE5TFJPdVd2MnJVak5wa25pWlQrT3l0TFYvN3VaM0pGbVZrMWxhQVdzNDRCY2phWXYzdjZKd2NIVFMvcUJYa2lnMEF0T1g0K2dXcG5WbVZubm15d2xSbGZVMVBGb05iMkUvazBGWFpLU1RpbzN3eWdGbk1IZnR1RTBrL0NaVlN3ZFRML3lwcG0wckd0RVppVC9NL3I2MWtjYkVReWpZKzcrZUJ0RERrdEdsM0VZMDNpbXdvakFTdldPWU9adFA3YmE5ZjZtaFNONXJkakFDUFQzRktUOE1GVEF1aDJ6aEtFcWE3RHFXbXVvM1RRODFORldvdjZ6a0ZOTzVBR0t4TXFvK3pBSWhJZTVSNXZzbTNnOWFSalBVUnhsRXlDSjlGWHFUS3hzcS96TEhYKzdOWmk3bzByN29scFNFNVN4MElrb3g2eWVwUzYwc3hlb0s4eHNkbTBwM2JSeExUdmVob255am0xU2ZlOGliWG5SMXptMGRsUS91bGJEWHJzZVJOL1loUTJsaG5pWW8vMGpGVWJNN0x3ZkVPZ05pMUZnVzRrajNKNk1iRTRmem1XTThoaHN2dVQ5Mit2VWh5ODJzQWluVmtnRkE3TnRKTHllZmlVYWlHSE94MlpSQzFISi9EelNXbkZISUlMTU5MSGpEM21lcFM3cVJDdERZY09JT1VONjN1YnlpczZ4enJsMStXQjhyWVJvS3diUEZIR3pncnEvc2JjQmZkdG1JUHBSdnNQNkhwYlJXVithcG80djZKdFBkRDZtcDN1aFBzVDB6NFR3bkYvTitjcU45TllCN0NzamNOc3JyTzAvSXlxVmZ4MitCclZhUHF0czk1cDR6Q2dXQjJPZWMxYTFJaTJXZEhLMCtKYXIyckdzUmJYbVlzYU1kWXJXbnhObnZXOW5Xalc0bHQxTmN6ZnhSdWFrZWJ6R3JpZE9QTXJtaEhGRzhDQmU0U3c3eWQzNGJCRGVrZUhiYnAvN3NMWE5DUE9vUjlIM3h2WkU5c0ZoNGhHeDk0RFlkV2gwWUp3RFpyOTNyU2RJZHExMk0xMWxxYWZRY1VPSHhVZm8wb3QzdzNXdTcyNGY2MEtCb3BFTmtnbFlQY1Y4eGQ1ZDZnbk04Y05IeHpUQzlkRkp1NDdRSlpyUGlTK2ZWMUF3S21ML2kzdk14M1Q0ZjVKUG5JYXlKMld2REtTQnQwdnFEbVhXV3pIK0hQZUxlUHk2dVV2bVpwYUlTbXJWbHdqQTV3TzVWK0txeEpmNUcrZTVzQ2VpUnVPUHkzaWZHcHVwRzB1RlBIcDllbG9aZDFJM3ZuRUtGV1JBWDBSZnlucGNLcGpVZURlNHlnZjI5OWMxVyt4RlhWWGo4WTY5UWt5aUltQ0pKY3ViSUpUUjI0U09LeGF0SXhnVjJJREU2c0YrK2s2cUdKL0lybDZJVEQvekwwYXZlSWI1bW8rNlNINFZIYVVsM05XRUttc295eWJsK2puSTRwaVVQQ1JhcEczVEhTcUgvWUE5TjJMRzBveUwrU21Yc2ltSGFPa0s3enhVcjBldUR4MDJ1bGJKS0hpSEdOV0xIc25nejRLSlQyU2l5bE1UMWE0dFhFdDhFQWFBeC9mS2wwc3pObFd5MHZBMU1kbDc2Ti82MDlWWWxIQ1hMeENVNnlBWVYveDlodEhTZC9iMmtrL2J0UVZLdzNRK3hvVkgvVVpWTnkyVkExSXhTTVZaRU1WTTFKVkVFdVdCbFdQaDVzVlQ5S0lnS0tWdlZwUmxyMENkaGhJakpxTm03L2huM3lwY3hRN2F0YkRUdzk3MW5tSy80MjVoWDBDVXVaQnYvUVpPYTJHcmxycEpTbHg5c285WnVYSXR5WHRVN2QxZHVBWlZKeVFjeHlXSTcwNjN6VWxJdzBOUmlReXRRTDhuVzVaYVdxQ1dsWDR2b3IwVkowYUdFeW5KalZ0YnlWOHRySG5yKzNLUFFjYUczdE50Mi92L1F1WTNKTUFLY2xUSUFXVFQ0Uzg4UG9IVkhiL0swOWgwazhtWmRYbFp0UEx5aGtQaTdnMzE3Skt5bGRJekV2TUVLZW0ramx4aVo2Rll0TWN5Rk05OXBaWU5BbGp2cEpLNmlVejhrNEkwMGtuUzQvenovSFpEYmxwUkJHSG5ONU5odUhYWVl6Q3lRMkN1RUpDeWo2VHdTc1pvTzVWcU5Wb3YxVEtLWnA1bndteTk1OHgxdnVwdlRrL082LzdVQmN5ODFqeG1rUVJZRlJMSHFUa25vWG5QSktKUDg1TTQzZjFGOFlFbFltUVVaNGlNK0dkUGFFZjdlWVlacTJ5NXl0dHc0dVcrYXpIbFZYNVQxOExRTFVxYnRhN3FTTk85UmEwS1AzMzFLQndNVmt3cVV6YlVJOFJVdE82eHJWL0s5aGpabEpwQWdtWHMxNWVJWGp4dXFCcEtyd3dGRkVXaVFvUUMwTWlJa1FSd1NWaFlZR2xCUkZnMnJnQXByZzU5L2NONHdJWmtLL2F2SmxXZUo2SkNXb3RTbzFRa3MzU0xqakRJTE5HVjRuaTRoVWlaNVRNRUoxSjE1WU5WU3BLUmJaaW1FWG5QNlExbmludUVKRW9mYldDL0pNMVZGSzdTRHlXV1NsSVNTbmpabE5LdUxxb0FvQlhLMWhLeVR1N25mNVVEUzJrcFhlZTNyV2xZSStlU2FmbDNlV3lCM2VEdlh4YjJBUkpna3g1TlhmRTdWaUVGYWYvbW02NUhWR0VRcGFHaFFTVkZFU2d3Z3REZzBwUmtmNWlZUWlvVTRXclY2YWxhdFRBWU5ZbU5VMnRFajdiMEc2Z3F0NXUyR0I1UTNYVk9nTHVYQ3p6dHZJTktRdWsxSDB1Z25HTjVXdDlUeVFab1FTQzFON2xmWGlwVUZ6RzhzYTEvdVZoYml5SklZTUtMaERzVmhQc0NTNk1rR2JFWlBGQXFzWVF6L0lNNlloTFBuZTMrak9PSHZ3b0dVWU1pVGU4ZkxWL1k1a1NoOHNCVWhJbXdPQ3BraWRYKzRDSFd0MzlET3BaU3B4ZmNTNDEzTWtIRmRORHdLTmJUa2FUS1YxUjBYV3h4SXoyU0ZlOHYzSEMxWDM1QVZjYkF4YTNsbi8vTjBjSjhGenlhTlVPS0lnTmNmSk9kY2VYc1NuVkErOWkzWnJEWTcxZFVlRkJpUGhZZjJmWExIQnpIUUw3OXRWblRmN0hOVHpNMlRsd2RZa0lKQUFYVTMrM3pUM3c1WnM4ZnRHbHZzL0Y5VmJKbmR0ZWFGV0RpWEF6ZGplT3BvUW1DRWpvOE9Ka3FlekhzSHpXK0hVMHEvQTZsalJDWTJmMkpUbmVDL1RXdzRWdEowZ2dQWmZxeE1IRWNYNGw3QmtuZllWZHgzUzY0YWwrL3F3N0FVM3BJUTRCTlZjb2JUeWxPL3dWd1F5STBFQ2RTYld3bEJmVUhBNFFqaTZseEo5SjhYZkhkMjRJWnpoM2dVUUR5SGdPakQ0QVVoc1BSZ0ZGNDFjTWROWURsdnQzM2wreTU3UXdRdkkwb2xUWUhFdjk5NGY1NlBsQ0MvSjNxK2Z2RG4xaWJGWXVvUFRrb3Z1UmhVSjhkcEh4SEdoUzd2RDlSUU9EbzA5amdRUmw4WUh0MWw0MzkrTFpoVDMzMnh1ZjZrbmM4dGVmWnh0MlpPOVpSUXhVRUNqMmRKMUl2MUpaYlkvU2VFcmhwQ0J1bzFLY2R2OGltNTBnOURvdkh6TlliMzhZNFpqc2UvZjVjSzNSZ2JFWHJ6eFA5NFc5VHhNVVpvVWMyOFhRVjdCdGYxNXJQS0JWanhXemUzcDY4M041RE9FQU84YXFMajBXVEx1VnhicVdEYk85QjN1Rzd0dUdyK3dadnVlMkxXTy9XNnp1R3I1dkY3NnllMmlsNWs4ZGlWM3ZZTEhnZzJycVJhK0FJd0lCUnlBc3NBeXdueVNrSGJsb0cxaGV4UkZVVlBvNVREampDWk91QVljcmEvaUNtdHBEZ1k3blFRckEyWjYyOUJjWDh3VjVCVUV1VXo0cGZmUVpGbm1KeC9jV00wdzZZNVpKV2VMemxpbG1XY0IwUlhPdjlNL0x5endnR2prSzVLcXZuaGE0VXJjd3RLRFk4N1ovb1IvSVBHNHNyd2hkbnFxYkFxN1FKd1ZBYmlZWGJQUEo2eFYzK2JaRitwSkkzL2Rkc3lybEYydjZQdFZjcm9VdGJtdkwzZ05iSmVlSWNHZFhJanJDUjRXRGp4V1ZxNlgvYS9GcUFRUlZ2THBmOTg0QTZQdlI0MVIxNzltMGkrSzA4eFBnUC9LektTNC9tWEhlOWl5ZTlTckJxdXhjNzl6aDdKbHpRZUFiVnlrK0o2NjgzQUs0RGllaDBYRm9zWGhSMEU4c2pZdER4N0ZORWZoS0JtYS9WVDJ1ZElvSVArSVUvcWs3SFNuQTVxUVBIRWVFRStCNEpZTXIxWmZ5dEs5b0N5NEp0SzVvQ1VLbXIwK0R6bjRJSDlsZUZCanF5M0pFZXN2Zk0zVDBRZ0hVZVNnLzlPTUZRQVp3WEFMZFRNY043WDJSQUEzc0xDM2w2ODdGem9QeEM4ZG9BSDltWnNaWXViV2Z1MzFEY2VrR21DOVJzb1QwSUV0MmlFSEJSNWJkc1NsdjIyWUplb0xMbE1YbUI1Y1l0Vllub3BtU21OYldhQW1ENFJoWUI1bU1FR0xVbUhKNkpmTnlUczVsSmxQTHJ1UXdDT01LZk44WGN6cHRncWU1elRFN0FtVm5pZkJLVzBJcUViU1BtSm01YXhMQjRkeWRyZXEwdTNkcDZxMnRocUFtYWcxYnRjelNGNk9hbTZNVzZYU2hVQlBSM1FVMGNhU1JwNmZKTk1KQVZOYXhiWmdMMnp4WWtVR2VKRGMza3FlSFc2YTE5d3pLUUczelBLOFFuMXJmRTBtZ1RaT1RiY0NlTUFzTWFFU2pHekR4NkVaSVBLWUJqUVZidFBLNFhsODgzdGNQVC9BN0tvSGc1MHZBZy9TaTNGTUNEZ1pMYkRLTGtLRXBFTlVPd0ozRFBKRWhpUzd5WS9vbVdZdkozTU5jN1ZSWE4xS0V4Vm1xN0hodXNGTUZJWWZvZzFzSTNCNnBNQm9nbDJqcllCZGpCejRXQ3k2bUVXY0ZlUXZpQy9pTVNwN055MHVlWVJTdmtVSnFvd0R0M1czVWYxcEFISkJTSDM4ZjBmWTNNM3RaVkpndCtadlZ0Z3FrSk1EMjRNak52cjFIcDB6VXdyQkp4TWprQUQvL3hOQlVsU3FjRmYxRVhBS3ZJZ1d1RjJBWHdJNnN1M3RxcU85Q2orSHhNeWE3bzFGb1RIUkNzS2MvTnFKUnBScG5UZW1PVHNvdnhVbXJJMjE4UklqYVI0TzI3Vk1oR2k0K0N0Q2NRczl0NVkrRGRqcjR5Y05wcFg1QXAyZkVjcVpjOWdHL2Q1RU5aTUp5aTZOa1BXM2N2VTFzb2c2N2U0YmFXNS9OT1M4KzJueXVNTzJnUVJ5RlRBdk1SY3YwTllBOXFqUnNsMk5TT3ZDZFYwODA5L0tQdFQ5b2x1UVFGc21QOUg2NjBnNEVXN3U1eDFuS25nTStjZWxOVG9sSEp3cHhuc2xSWVhJeUdRcmtoS0MwMjRXZzBsVktNc0dkQU95MnRyUWNhcFc3V05YYnlRRTR1cnFPOTZGZ1V3dHZhM09MT2ZNVHBEWWVROUFnVERUWUZ4YlBqa3VNVHBUM3FBSmxzcHpoVkhqY0NDcHdyN210disyRGR6WlhuNGlDQ0JzUFI4dS9rc3dQaEJqc1AyRWVtbEJnZ3hDVWlTTzlnMkpkRmVXaTVWRllCR0c0QUVRd1NqeE0xLzdDVm1DWnZVeFlPVnBoS2xnUjZGRE1zSVhoWG1YaGlBanZVbEY0NG9zT0Q5K3o5R2RnYisyL2QzaUNkNWlJS3lDYVJKWUVJSGNYc0RlSDJ3dy9CNXd6d3RrT0grRHJpUDlaUEl4em1QTy9QZ3ZXeFhGcDJnSjU0WWNTazJkWFRJRDYxdy96SmsvTEgxZGdIckhXWXRVQ2pMdDMyc2FhK2gzWXZidGpSd21VRU0yT3NJOHc5VHFvYXkyTEtvSW14ekZCcnVyeDk1bEZNNXpTOWt1MUdnclV2U1VEdkl6c00zZElsZUlOUXVFa2xQRVFodThtWjJTTE9NUzBobHcyL3h6LytNbFNVbnF2TUovUlE1Wk9lZ1ZqRmsyK0pRSU1ia01LeVUxSnhLVWxtM1JFbWNlYW5zaE14MlprRkVtbGJVaGQzbnkzMEwxMk5PTjNvL2xSMG8rMTJ0YmNhL2ljUHFCbG9HRHJIMkJ6eU4vUDF2MUROZ1QwUXdHdEV3QnpqZzNsUURsSHpnRVpZR3ZITEE0T0lRRjJ0bGNBVUtIK3ZpWDNTM1hxdDZyY1V0a3BvQ2JzOVdkNCtKQjl2SDJ5R1o3K2ZrelB3SS9ZRnBrZXZnSWJ5OWhZdTJQelNsalhxeEtjYnM5a0htclMwMjg4RkxIdktjRWNncHFDdE1TUWtDeGdIakhWWXRWeW83cEFlZldTTWpEdSttVldwNm1CaitZWUI3MU0xUWhNbWlsdDFRcWxBeG51WGxsZTNsNGtobHRnZ0kveUpubDdlV2RkKy8zNU5yNjFOYUhOSVMvL2ljbWRRMWRwc1pVWXFGQ2YzcEw5cFRiMVcwMTJxV3lnZEZhalFlUTlYSmk5cUx4U2VFWGwzN2VOTmZFejJiVjdaRjhKTkNHR0htNGZZZUo5WUwrMWJHZ1JGQnRIQlRYV29qaTNuSWZmNXdMblRWT2luY0l4VnNFNVNiWFUrY3FDYnZuemdMY1A2QkpBQUYwRlpBUTErUE9ZeXgxbVM1OVp1c3NpN2IwcFZSbWd6ZUhmK0UyaDd2enR3K1hTYTFiQVZXSWJjeUx5aUpXV3BpeUhZcWg4RnV2WmFNV0U1ZTB3bFJ3UmJUczVZRUI3d3VZV29OMW1pUnV3aUt0Y2dBWno2T0FhT3RmRkNyQVViUzZzZUxOY3VWbEJyaExHTEZJNHN5eDN4SkU1VEVrazl3SjhnL2wrd1hTNEQyYVBrOHhDZzBVamdibGoyREZuTEZYeExWVE5qbkFURGpPV3JwTG1nWGs3b2dWMU94SUhOblhkY2tmcXV1WFc2RUVpV0FpWVpXbGlDMVhNQUFiZi9RTDYrbUN1bEs2cW1BQktBU1FxbU9VZExGSXNjMlRMWlZLNVhjSTFzbHNYYTQ1WnBXYTVjck9Dc3BYakpUT3VaV2ZSZHFQVTBNNlZxOEhvVHVORnRRRWs0bEdSUXExaGdlT0dkL0JXTUV2ZldDUVhMcUNDdVh4bWpuYjVFbjZVV3ZpOG5EbU1BdlhIU014MjRzQkF6SGFvWndXME5CaC9qSjR4cmpuNnNnb3hoL2VlTGMxU0dWZU1uaFV1RzE5dXVkS1JpTFZpQmlMTFQxcllBY2lMRUx3MEZid3hWWXlzWlp0TlVZcm43QS9hUlh5S0NuYzFsSzV3TkV0d3hIS3pWUWlqQ2pXZnhYSUJnRmxLT1JJeFpzYzRpSTROdVhiL1JNTUttMEhFTE1XeGlGN1BJYjhVeThZSWR4OTBPcEhyTkJ5VWoyTHJIVmJ3cTZnL1NwTCtRZVA1UHpEcCtQdlhDREYzdXZYSkhsc0JobWNKc0dnRWVzNllOVnppblN1MW5mR241cEx4VG52K0Ywd3FnZ0NiSElDQXVNbU9Yd2VjUHd0U2tQR1Y2eWZaZVduOHRpazNLUUU0YlhJVXhWa2p1NGZackhVZ3FDTTJrMzJ6Y0hWUllMQjU3aEZncTFxQmk3T1Y2emRMNW1vZm5rTjVxYkpPR0M3eGJqVW03dVJDUjdxOHpYaTk2SFJWWkZIaHBVbDB6bFFwNEdCY3B5M3k0cVBDRW9MYjRoNVdNeU00Wm9uSUlrWThoOUpTQjhUNFN1eDVLN0JwRkw3eExWOTBQQVRNVnB0bk9iaXNId0x3VVFxK2NCOFJwUGdVY1F4SThaeFRnR2ZUVWtwbHFjTGR4djM3YkEycGVkM3ozYitKNlVRYXBLTlBNbnNlSXJ0ZDVMNkp2TEVvcUlnaVlyeHRHeXJ4dmN0cnVQNkZheVBvby9FUzZQUS9JemRVTWZxbkNwT1dEMm5aek0vazBEeGl1OGFUM1orcEV6Zk82d3FxUytSckV2V2RSSDg3amlIRUFwM0U1VXdTeVcwcjhXYmlMV29BenlOUFZjTkxDb3U5Vk9vZk0xTC9sU3BrL1F2UGxRQllNblFHT1VmNUVPQ09HUXdCQ3VqTTB0R1NqbVc4NFp3TVRjaUZhakQwaENIREFzeEhHUURmRzJHNkkySXZQVFArU1dSRlVoZXA4MnMyb1diMHNPaGgwMU5BRHdldnVORVZvTkN6ODVYVWZnS1FQUkxSVzEwMy83Ky9ZUWY2d0MzYWRPeEUvaC90Mi85ZHVPQkRNK0xBeFpvL01qL28wVDUvVko4Nk13ZC8rWDhCb0c5ZkJuRG0vODBBd0twQW5kMTVYaU0vTGVYYUR3V2hMekpYa3IrUGJMSUtPSnNDL2VxT3lKZlRuZTNPQjZPekYxWDBlb2wrSzFFVytGNTNvYUp1SUhlM01aREc2MFE4Y3JMS3BTSENkQ3I1U1U2d1NKN1Znb0o2bUZKRHRWTU9DckprQkFCOG9rWWdRRmREOS9LWmNTN2dOSGlTM0w2VFIwOXg1WTZnY2taWDl5aWliMlZ1akxpVXRyWG5sMU42dVJERFJHKzdIekdScmFOeVpxU1ZtMXhJWnJSa3BQTUl5RXIwVUpNS0QwNDVPaEY5RS9wVFdVVWh2QmF4ZSttekdoWnBqM2wvbGdBL2txbTNKR2RzcnkveVVmV1NHUGN4cmJ4dnlvZmlTZU5wNUU2RVdVc0VzVnF0aTh4YUNkNXE3UFJGbW5zOWRXQTlOQVJQUVd6TVRvWU81UDAyOUVYUzBWY1dka3ZpUjlPR0lvOGdSNUxwNktzMXJ5UHMyTXEyN3pFcW1uRnFaMXBtZFVsSVdFeTZaYnJwdDR6MmJOQVJZQmdsVUUwZVVQR1VyYlZVaVpKZ0lXd0YzcGxJdmNkTTFlQ0FYTCtYYThPUmk4WUVkRU5UK3ZNWDRIMmEvSjlvZ05lcXJWRUowRWs1b25UUDN6MDBPQWpLOHd2WDJneFpwS29Hd2NFb1M4elFweGlWdGY0ZkF6bkh1NkU4VEFOd1ZIN01KMU9LOWhSV3J5cHk3VW9yVU5uTTVpeGVyN1pBWllQaU9aWG01VURtV0RxY2xIbFpBc2lKOTVZMWtNTlR1ZFFTVEZhWHBuelBjc0dveUV5U2JsbDh4b2ErU0RvajFFYjVxa3JHdWMzaUkwM2U5OVlXemNRalYyc1dWeVFHTXlDUHlRcXpGbElWQjc4ZFRZeEhFSVpORnBYcFRSNVBRZnZ3dFJZcXlBR2FwN2JnQVBHL1Rmb2k2U2hJdXBXMFNxY2Z5TXZySmZsdEpqc1FSSkxQbFlRbUlRYnl4VUFQVG5pWEUvUWo4TSs4YjRqZE1yV3hNdkpKZmRKMDJUd0FNY084VC9lTlQ3ZURwQ2t1aDVkY0NEdjM3bS8xMlBBeW8vU2JuUlJHQU5hRm5RODVlRnFVMFFmVCtXblBzS1FXcEEwVDdKcVJDVmx3TzdOcGxFVmh0c1V1UWFDbGFWd1NscW80RElBT2pRbVVzOHJZY2wxa0ZYZkxOTXVLenZ1cGRVdlRyOUpDSG9pSlo3VHNUQXN0UkNRSkt2c0lYRUVBdkJWQlFQdmJPV0J0UUUvOWRqM2tSSC93enFaTlF5aXlWN0oybEFKc3FzbURwOGJKMzJxTmljVjRMK2E0aTFUMWlLQUcxQ1Vsb1FmSTVlUFNRQUJKKzYvUkNvL2Y3dlM3TEV3V0FQajByZllVZjA3emY3Ly94czNkTjlrQUVEQUFDUHkyQzMrZTcwSDM5ODBKd1BKalRMZVhxM3hyQU91ZkI3eklnTWVNRzkwdjZSSFpXeWZQRmJvUEZOVDdZN3Z2UXBsODlmbWY3UDIvMGQyVFp2b0lHQUt5Q1RlUXAvVE1RV1UzRVAyRXlhVmJLVCtnQ3puZ0JQSGNubTJ2VkYyeWxlbm96anlHZ1BrQVh2d0FxUWtIWWw2dWQzVFgxMklTYVpSTUkzWlRIZHFMV0x5WUR2VFhxMHNJTytDRU1sdC9wcmJmYVo5ZnZJV0VKLzM4ZEl4OTJKSURWbjhqb2Y4MnRZT0RZNDZFZ3dNU252bnpGNGoyS2tQUXZQSTlPTmpUNmMwTXlhU1dwV1pyajJjMDQ4Q3ppOXJuMXJkZjlCNEpNZ3d4NEJaWVNDV1VKclZ2eHVwZ2t1WWJlWEJObmtXdFh1UGczTkplZWh3emVvMVBCdzdkblRPdEFiUGNpSHc4WG93Slo3dHprTVllSjZGalNQckMybzdYNnNKUjJkdmZTUmtUc2l1VStONmtmT0JnNzNHRjNIYzF0enpZbzZ1SkdUbXN2STBQeDNVbis1R1BPTnAwNm9Scjg5T1FXQi9OajlqUzRhbTBrNjZZa2x6Sm5aVy9UVEpxeEx3K3c2Y21ZcjJ5eHdTQkdnS3dyZFloSVVsMExyVTlJWUhMTHl4QXVSdlVLcVRpNzZsbm5lelp6ZDU1QVRlL1laenpiR1VVVjdjLzFoZ1ZEY0FFNExYb1FBaFlxbS85QlRwcS9sNHFnZjNWaG1RR1hCWTZqKzhoZnpFTHczdGxUWUlGb2grUkVJaUpwTjlUOTAyNTdJYXJPdmlWL2wzamdIZzl2emNUQkJNQzlpQTVVU2ZnY2tXNzFCUDhld2xjbDVLZCtSRHJLR25WQ1Q3cXBsbmVUMUIrSmFaMmdDNURVTThqemZJVUUzU01LODVuVm5PVUUxdzFEWDFiTytJTWMwbGtBdUErZ0hzQW5nSjROWlhBSWFrTCtIS1YxaStvRFJ6czBXSjZPbzE0UUhNQU9COWdINEQxQVI0RmVLb0JYc1VVRGZCcVlZa3BJalQrY0QySll0NGxGT0Nwb21FRkFuUTdRdklzazRGWVRGYzVwMGRnVU1yVi9YWUNVa1FRTXNYUVdVNEo5S00xOC8yVVNJMXBJZlcwN3ltWmphR1VVbENVbEZLeEkxVTRUUk0vcWFhN3BQV2xkS3B5SVdXUzkxYktUVEZrbTMxUS9SZTJBMGtXSnJJVVJNbW9kRml4WU1tV2p2QUw0Q00vbWFoM1FaWkFuaHVTcE1MREprWnVjbEF6bjA1Q1JwbEZVRlRpcE1pUkliUUtvZ1hwRXN1d0RUTVdDc0t4Yy9JcHFBNXlZTVdLcFNSNFRtRE5zUVJoZ3J6WlVmTEpEd0tLYVg0anBDREpwUFBQbUlUcU14Y1J6YXc2RW1YQzFVY1RLU2hDNXlMSUlYQTltVkdTU0NOSlFxQWpLTmRsRkdacklsU2l6R0ZLTjBremI1WENiQStvc3BwUFBjeWNPVnRrWktSNUhVeFY2WjNLYkJkaGR5Qkl1akxnelYyUkh1WnZ1NUtVd2tESDB1SVpteFVWWVpzSWpEQllWbHFkNlBoQU5wZzJOQmtzMlUvZUlMR2F0U1lKbW1SSzNjTWs2VkZKcjR0TTNtR2FvWnVRRGE5dzJMTEJta0lLYkd1S0xERXJKRVZHbWpXYklJNis4TUc4QmFiYkZhMXZnQ3lNNWExTi85RU1BQT09KSBmb3JtYXQoIndvZmYyIil9Cjpyb290e2NvbG9yLXNjaGVtZTpkYXJrOy0tbmlnaHQ6IzFiMTQ0MDstLWRlZXA6IzEzMGQzMDstLWJvZHk6IzJhMWU2ODstLWxpbmU6IzRkM2Y5NzstLWNyZWFtOiNmZmYxZDY7LS1nb2xkOiNmZmMwMmU7LS1jb3JhbDojZmY1YTNjOy0tZGltOiNiOWFmZTA7LS1za3k6I2ZmYzAyZTstLXNoaXJ0OiMyYTFlNjg7LS10ZXh0OiMxNzBmMzh9Cip7Ym94LXNpemluZzpib3JkZXItYm94O21pbi13aWR0aDowfVtoaWRkZW5de2Rpc3BsYXk6bm9uZSFpbXBvcnRhbnR9CmJvZHl7bWFyZ2luOjA7aGVpZ2h0OjEwMHZoO2JhY2tncm91bmQ6dmFyKC0tbmlnaHQpO2NvbG9yOnZhcigtLWNyZWFtKTtmb250OjE4cHgvMS40NSBUZXh0LHN5c3RlbS11aSxzYW5zLXNlcmlmO2Rpc3BsYXk6Z3JpZDtncmlkLXRlbXBsYXRlLWNvbHVtbnM6bWlubWF4KDAsMS4wOGZyKSBtaW5tYXgoNDQwcHgsLjkyZnIpO292ZXJmbG93OmhpZGRlbn0KI3BpY3R1cmV7cG9zaXRpb246cmVsYXRpdmU7b3ZlcmZsb3c6aGlkZGVuO2JhY2tncm91bmQ6dmFyKC0tc2t5KX0KI3BpY3R1cmUgY2FudmFze3Bvc2l0aW9uOmFic29sdXRlO2luc2V0OjA7d2lkdGg6MTAwJTtoZWlnaHQ6MTAwJX0KI3JlYWx7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6MDtvdmVyZmxvdzpoaWRkZW47b3BhY2l0eTowO3RyYW5zaXRpb246b3BhY2l0eSAuOHN9I3BpY3R1cmUudmlkZW8gI3JlYWx7b3BhY2l0eToxfSNwaWN0dXJlICNjYW17aW5zZXQ6MCBhdXRvIGF1dG8gMDt0cmFuc2Zvcm0tb3JpZ2luOjAgMH0jcmVhbDo6YWZ0ZXJ7Y29udGVudDoiIjtwb3NpdGlvbjphYnNvbHV0ZTtpbnNldDowO2JhY2tncm91bmQ6bGluZWFyLWdyYWRpZW50KCMxNzBmMzg5OSx0cmFuc3BhcmVudCAyMCUpfSNwaWN0dXJlLnZpZGVvICN0YWd7Y29sb3I6dmFyKC0tY3JlYW0pfQpzdW1tYXJ5e2N1cnNvcjpwb2ludGVyO2NvbG9yOnZhcigtLWRpbSl9ZGV0YWlsc1tvcGVuXSBzdW1tYXJ5e21hcmdpbi1ib3R0b206MTJweH0jdGFne3Bvc2l0aW9uOmFic29sdXRlO2xlZnQ6MzRweDt0b3A6MzBweDtjb2xvcjp2YXIoLS10ZXh0KTttYXJnaW46MDttYXgtd2lkdGg6NDRjaDtmb250LXNpemU6MjBweDtsaW5lLWhlaWdodDoxLjN9CiN3b3Jkc3twb3NpdGlvbjphYnNvbHV0ZTtpbnNldDphdXRvIDAgMDtwYWRkaW5nOjkwcHggMzJweCA0MHB4O3RleHQtYWxpZ246Y2VudGVyO2NvbG9yOnZhcigtLWNyZWFtKX0KI3dvcmRzIHB7bWFyZ2luOjB9I3dvcmRzIGJ7ZGlzcGxheTpibG9jaztmb250OjkwMCBjbGFtcCg0NnB4LDYuNTAwdncsOTZweCkvLjk1IERpc3BsYXksc3lzdGVtLXVpO2xldHRlci1zcGFjaW5nOi0uMDNlbX0KI3dvcmRzIHNwYW57Y29sb3I6dmFyKC0tY3JlYW0pO2ZvbnQtc2l6ZToyMHB4fQptYWlue292ZXJmbG93OmF1dG87cGFkZGluZzo0NHB4IGNsYW1wKDM2cHgsNC41MDB2dyw4NHB4KTtkaXNwbGF5OmZsZXg7ZmxleC1kaXJlY3Rpb246Y29sdW1uO2p1c3RpZnktY29udGVudDpzYWZlIGNlbnRlcjtnYXA6MzBweDtzY3JvbGxiYXItY29sb3I6dmFyKC0tbGluZSkgdHJhbnNwYXJlbnR9Cmgxe2ZvbnQ6OTAwIGNsYW1wKDQ4cHgsNS42MDB2dywxMDRweCkvLjkgRGlzcGxheSxzeXN0ZW0tdWk7bGV0dGVyLXNwYWNpbmc6LS4wNWVtO21hcmdpbjowO3RleHQtd3JhcDpiYWxhbmNlfQpoMntmb250OmluaGVyaXQ7Zm9udC1zaXplOjE5cHg7bWFyZ2luOjB9CnB7bWFyZ2luOjA7dGV4dC13cmFwOnByZXR0eX0uZGlte2NvbG9yOnZhcigtLWRpbSl9CnNlY3Rpb257ZGlzcGxheTpncmlkO2dhcDoxNnB4fSNzZXR1cHtnYXA6MjJweH0jc2V0dXA+cDpmaXJzdC1vZi10eXBle2ZvbnQtc2l6ZToyMHB4fQpsYWJlbC5maWVsZHtkaXNwbGF5OmdyaWQ7Z2FwOjhweH0KaW5wdXRbdHlwZT10ZXh0XSxpbnB1dFt0eXBlPXBhc3N3b3JkXXtmb250OmluaGVyaXQ7Zm9udC1zaXplOjE5cHg7Y29sb3I6dmFyKC0tY3JlYW0pO2JhY2tncm91bmQ6dmFyKC0tZGVlcCk7Ym9yZGVyOjA7Ym94LXNoYWRvdzppbnNldCAwIDAgMCAycHggdmFyKC0tbGluZSk7Ym9yZGVyLXJhZGl1czoxNHB4O3BhZGRpbmc6MTNweCAxNnB4O3dpZHRoOjEwMCV9CmlucHV0OjpwbGFjZWhvbGRlcntjb2xvcjp2YXIoLS1kaW0pfQouY2hpcHN7ZGlzcGxheTpmbGV4O2ZsZXgtd3JhcDp3cmFwO2dhcDo4cHh9CmJ1dHRvbntmb250OmluaGVyaXQ7Y29sb3I6aW5oZXJpdDtib3JkZXI6MDtiYWNrZ3JvdW5kOm5vbmU7Y3Vyc29yOnBvaW50ZXJ9Ci5jaGlwe2JvcmRlci1yYWRpdXM6OTlweDtwYWRkaW5nOjlweCAxNnB4O2JveC1zaGFkb3c6aW5zZXQgMCAwIDAgMnB4IHZhcigtLWxpbmUpfQouY2hpcFthcmlhLXByZXNzZWQ9dHJ1ZV17YmFja2dyb3VuZDp2YXIoLS1jcmVhbSk7Y29sb3I6dmFyKC0tbmlnaHQpO2JveC1zaGFkb3c6bm9uZX0KI2hhaXJ7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoNyxtaW5tYXgoMCw4NHB4KSk7Z2FwOjhweH0KLmhlYWR7cGFkZGluZzowO2FzcGVjdC1yYXRpbzoxO2JvcmRlci1yYWRpdXM6MThweDtiYWNrZ3JvdW5kOnZhcigtLWdvbGQpO292ZXJmbG93OmhpZGRlbjtvcGFjaXR5Oi42Mjt0cmFuc2l0aW9uOm9wYWNpdHkgLjE1c30uaGVhZCBjYW52YXN7ZGlzcGxheTpibG9jazt3aWR0aDoxMDAlO2hlaWdodDoxMDAlfS5oZWFkOmhvdmVye29wYWNpdHk6Ljg1fS5oZWFkW2FyaWEtcHJlc3NlZD10cnVlXXtvcGFjaXR5OjE7b3V0bGluZTo0cHggc29saWQgdmFyKC0tY3JlYW0pO291dGxpbmUtb2Zmc2V0OjB9CiN5b3V7ZGlzcGxheTpmbGV4O2ZsZXgtd3JhcDp3cmFwO2dhcDoxMHB4O2FsaWduLWl0ZW1zOmNlbnRlcn0udG9uZXt3aWR0aDo0MHB4O2hlaWdodDo0MHB4O2JvcmRlci1yYWRpdXM6NTAlO3BhZGRpbmc6MH0udG9uZVthcmlhLXByZXNzZWQ9dHJ1ZV17b3V0bGluZTo0cHggc29saWQgdmFyKC0tY3JlYW0pO291dGxpbmUtb2Zmc2V0OjNweH0udG9uZTpsYXN0LW9mLXR5cGV7bWFyZ2luLXJpZ2h0OjEwcHh9Ci5waWxse2JhY2tncm91bmQ6dmFyKC0tZ29sZCk7Y29sb3I6dmFyKC0tbmlnaHQpO2JvcmRlci1yYWRpdXM6OTlweDttaW4taGVpZ2h0OjY2cHg7cGFkZGluZzowIDQwcHg7Zm9udC1zaXplOjIycHg7anVzdGlmeS1zZWxmOnN0YXJ0fQoucGlsbDpkaXNhYmxlZHtvcGFjaXR5Oi40NTtjdXJzb3I6ZGVmYXVsdH0ucXVpZXR7Ym94LXNoYWRvdzppbnNldCAwIDAgMCAycHggdmFyKC0tbGluZSk7Ym9yZGVyLXJhZGl1czo5OXB4O21pbi1oZWlnaHQ6NDZweDtwYWRkaW5nOjAgMjBweH0KLmVuZHtiYWNrZ3JvdW5kOnZhcigtLWNvcmFsKTtjb2xvcjp2YXIoLS1uaWdodCk7Ym9yZGVyLXJhZGl1czo5OXB4O21pbi1oZWlnaHQ6NDZweDtwYWRkaW5nOjAgMjRweH0KOmZvY3VzLXZpc2libGV7b3V0bGluZTozcHggc29saWQgdmFyKC0tZ29sZCk7b3V0bGluZS1vZmZzZXQ6M3B4O2JvcmRlci1yYWRpdXM6MTRweH0KI2JhZHtiYWNrZ3JvdW5kOnZhcigtLWNvcmFsKTtjb2xvcjp2YXIoLS1uaWdodCk7Ym9yZGVyLXJhZGl1czoxNnB4O3BhZGRpbmc6MTRweCAxOHB4fQojaGludHtjb2xvcjp2YXIoLS1nb2xkKTtmb250LXNpemU6MjBweH0KI3NoYXJle2Rpc3BsYXk6Z3JpZDtncmlkLXRlbXBsYXRlLWNvbHVtbnM6MTQ4cHggbWlubWF4KDAsMWZyKTtnYXA6MjJweDthbGlnbi1pdGVtczpjZW50ZXJ9CiNxcnt3aWR0aDoxNDhweDtoZWlnaHQ6MTQ4cHg7YmFja2dyb3VuZDp2YXIoLS1jcmVhbSk7Ym9yZGVyLXJhZGl1czoxNnB4O3BhZGRpbmc6MTJweH0jcXIgc3Zne2Rpc3BsYXk6YmxvY2s7d2lkdGg6MTAwJTtoZWlnaHQ6MTAwJX0KI2xpbmt7b3ZlcmZsb3ctd3JhcDphbnl3aGVyZTt1c2VyLXNlbGVjdDphbGw7Zm9udC1zaXplOjE2cHg7Y29sb3I6dmFyKC0tZGltKX0KLnJvd3tkaXNwbGF5OmZsZXg7ZmxleC13cmFwOndyYXA7Z2FwOjEwcHg7YWxpZ24taXRlbXM6Y2VudGVyfQojc2VudHtkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjFmciAxZnI7Z2FwOjEwcHg7bGlzdC1zdHlsZTpub25lO21hcmdpbjowO3BhZGRpbmc6MH0KI3NlbnQgbGl7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6MTJweDtib3JkZXItcmFkaXVzOjE2cHg7cGFkZGluZzoxMnB4IDE0cHg7Y29sb3I6dmFyKC0tZGltKTtib3gtc2hhZG93Omluc2V0IDAgMCAwIDJweCB2YXIoLS1saW5lKTttaW4taGVpZ2h0OjYycHh9CiNzZW50IGxpLm9ue2JhY2tncm91bmQ6dmFyKC0tYm9keSk7Y29sb3I6dmFyKC0tY3JlYW0pO2JveC1zaGFkb3c6bm9uZX0KI3NlbnQgc3Zne3dpZHRoOjI0cHg7aGVpZ2h0OjI0cHg7ZmxleDpub25lO2ZpbGw6bm9uZTtzdHJva2U6Y3VycmVudENvbG9yO3N0cm9rZS13aWR0aDoyO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZH0KI3MtdmlkZW97Z3JpZC1jb2x1bW46MS8tMX0KI3NlbnQgYnV0dG9ue21hcmdpbi1sZWZ0OmF1dG87Y29sb3I6dmFyKC0tZ29sZCk7cGFkZGluZzo2cHggMnB4fQppbnB1dFt0eXBlPXJhbmdlXXstd2Via2l0LWFwcGVhcmFuY2U6bm9uZTthcHBlYXJhbmNlOm5vbmU7d2lkdGg6MTAwJTtoZWlnaHQ6MzZweDttYXJnaW46MDtiYWNrZ3JvdW5kOm5vbmU7Y3Vyc29yOmdyYWJ9CmlucHV0W3R5cGU9cmFuZ2VdOjotd2Via2l0LXNsaWRlci1ydW5uYWJsZS10cmFja3toZWlnaHQ6OHB4O2JvcmRlci1yYWRpdXM6OXB4O2JhY2tncm91bmQ6bGluZWFyLWdyYWRpZW50KDkwZGVnLHZhcigtLWNyZWFtKSB2YXIoLS1hdCwxMDAlKSx2YXIoLS1saW5lKSB2YXIoLS1hdCwxMDAlKSl9CmlucHV0W3R5cGU9cmFuZ2VdOjotbW96LXJhbmdlLXRyYWNre2hlaWdodDo4cHg7Ym9yZGVyLXJhZGl1czo5cHg7YmFja2dyb3VuZDpsaW5lYXItZ3JhZGllbnQoOTBkZWcsdmFyKC0tY3JlYW0pIHZhcigtLWF0LDEwMCUpLHZhcigtLWxpbmUpIHZhcigtLWF0LDEwMCUpKX0KaW5wdXRbdHlwZT1yYW5nZV06Oi13ZWJraXQtc2xpZGVyLXRodW1iey13ZWJraXQtYXBwZWFyYW5jZTpub25lO3dpZHRoOjI2cHg7aGVpZ2h0OjI2cHg7bWFyZ2luLXRvcDotOXB4O2JvcmRlci1yYWRpdXM6NTAlO2JhY2tncm91bmQ6dmFyKC0tY3JlYW0pfQppbnB1dFt0eXBlPXJhbmdlXTo6LW1vei1yYW5nZS10aHVtYnt3aWR0aDoyNnB4O2hlaWdodDoyNnB4O2JvcmRlcjowO2JvcmRlci1yYWRpdXM6NTAlO2JhY2tncm91bmQ6dmFyKC0tY3JlYW0pfQoubmV0e2Rpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjtnYXA6MTZweH0jcmF0ZXtmb250LXZhcmlhbnQtbnVtZXJpYzp0YWJ1bGFyLW51bXM7Y29sb3I6dmFyKC0tZGltKTt3aGl0ZS1zcGFjZTpub3dyYXB9CiNrZXB0e2xpc3Qtc3R5bGU6bm9uZTttYXJnaW46MDtwYWRkaW5nOjA7ZGlzcGxheTpncmlkO2dhcDoxMHB4fSNrZXB0IGxpe2Rpc3BsYXk6ZmxleDtnYXA6MTZweDthbGlnbi1pdGVtczpiYXNlbGluZX0ja2VwdCBzcGFue21hcmdpbi1yaWdodDphdXRvfSNrZXB0IGJ1dHRvbiwja2VwdCBhe2NvbG9yOnZhcigtLWdvbGQpfQojdG9hc3R7cG9zaXRpb246Zml4ZWQ7bGVmdDo1MCU7Ym90dG9tOjI4cHg7dHJhbnNmb3JtOnRyYW5zbGF0ZVgoLTUwJSk7YmFja2dyb3VuZDp2YXIoLS1jcmVhbSk7Y29sb3I6dmFyKC0tbmlnaHQpO2JvcmRlci1yYWRpdXM6OTlweDtwYWRkaW5nOjEycHggMjJweH0KLyogaW4gYSBjYWxsOiB0aGV5IGZpbGwgdGhlIHdpbmRvdywgeW91IHNpdCBpbiB0aGUgY29ybmVyLCB0aGUgZGV0YWlscyBzbGlkZSBpbiAqLwojdGhlbXtwb3NpdGlvbjpmaXhlZDtpbnNldDowO292ZXJmbG93OmhpZGRlbjtiYWNrZ3JvdW5kOnZhcigtLXNreSl9I3RoZW0+Y2FudmFze3Bvc2l0aW9uOmFic29sdXRlO2luc2V0OjA7d2lkdGg6MTAwJTtoZWlnaHQ6MTAwJX0KI3RoZW0gLnNvZnQsI3RoZW0gLnJlYWx7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6MDtvdmVyZmxvdzpoaWRkZW47b3BhY2l0eTowO3RyYW5zaXRpb246b3BhY2l0eSAuOHN9I3RoZW0udmlkZW8gLnNvZnQsI3RoZW0udmlkZW8gLnJlYWx7b3BhY2l0eToxfQojdGhlbSAuc29mdCBjYW52YXN7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6LTglO3dpZHRoOjExNiU7aGVpZ2h0OjExNiU7ZmlsdGVyOmJsdXIoMjhweCkgYnJpZ2h0bmVzcyguNTUpfQojdGhlbSAucmVhbCB2aWRlb3twb3NpdGlvbjphYnNvbHV0ZTtsZWZ0OjA7dG9wOjA7bWF4LXdpZHRoOm5vbmU7b2JqZWN0LWZpdDpmaWxsO3RyYW5zZm9ybS1vcmlnaW46MCAwfQojdGhlbTo6YWZ0ZXJ7Y29udGVudDoiIjtwb3NpdGlvbjphYnNvbHV0ZTtpbnNldDowO3BvaW50ZXItZXZlbnRzOm5vbmU7YmFja2dyb3VuZDpsaW5lYXItZ3JhZGllbnQoIzE3MGYzODk5LHRyYW5zcGFyZW50IDIwJSx0cmFuc3BhcmVudCA3MiUsIzE3MGYzOGJiKTtvcGFjaXR5OjA7dHJhbnNpdGlvbjpvcGFjaXR5IC44c30jdGhlbS52aWRlbzo6YWZ0ZXJ7b3BhY2l0eToxfQojdGhlbSBoZWFkZXJ7cG9zaXRpb246YWJzb2x1dGU7bGVmdDozNHB4O3RvcDoyOHB4O3otaW5kZXg6Mjtjb2xvcjp2YXIoLS10ZXh0KTt0cmFuc2l0aW9uOmNvbG9yIC4zczttYXgtd2lkdGg6NDZ2d30jdGhlbS52aWRlbyBoZWFkZXJ7Y29sb3I6dmFyKC0tY3JlYW0pfQojdGhlbSBoMXtmb250LXNpemU6MzRweDtvdmVyZmxvdy13cmFwOmFueXdoZXJlfSN0aGVtIGhlYWRlciBwe21hcmdpbjo2cHggMCAwO2ZvbnQtc2l6ZToxN3B4fQojdGhlbSAud29yZHN7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6YXV0byAwIDA7cGFkZGluZzoxMjBweCAzMnB4IDEyOHB4O3RleHQtYWxpZ246Y2VudGVyO2NvbG9yOnZhcigtLWNyZWFtKTtvcGFjaXR5OjA7dHJhbnNpdGlvbjpvcGFjaXR5IC4zNXM7YmFja2dyb3VuZDpsaW5lYXItZ3JhZGllbnQodHJhbnNwYXJlbnQsdmFyKC0tc2hpcnQpIDYwJSl9I3RoZW0gLndvcmRzLm9ue29wYWNpdHk6MX0KI3RoZW0gLndvcmRzIHB7bWFyZ2luOjAgMCA0cHg7Zm9udC1zaXplOjIxcHh9I3RoZW0gLndvcmRzIGJ7ZGlzcGxheTpibG9jaztmb250OjkwMCBjbGFtcCg1NnB4LDh2dywxMjRweCkvLjk1IERpc3BsYXksc3lzdGVtLXVpO2xldHRlci1zcGFjaW5nOi0uMDRlbX0jdGhlbSAud29yZHMgc3BhbntkaXNwbGF5OmJsb2NrO21hcmdpbi10b3A6MTBweDtmb250LXNpemU6MjFweH0KI2Jhcntwb3NpdGlvbjpmaXhlZDtsZWZ0OjUwJTtib3R0b206MjhweDt0cmFuc2Zvcm06dHJhbnNsYXRlWCgtNTAlKTt6LWluZGV4OjQ7dHJhbnNpdGlvbjpsZWZ0IC4zNXM7ZGlzcGxheTpmbGV4O2dhcDoxMHB4O2JhY2tncm91bmQ6IzE3MGYzOGU2O2JvcmRlci1yYWRpdXM6MzBweDtwYWRkaW5nOjEwcHh9CiNiYXIgYnV0dG9ue2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjEwcHg7bWluLWhlaWdodDo1NnB4O3BhZGRpbmc6MCAyMHB4O2JvcmRlci1yYWRpdXM6MjJweDtiYWNrZ3JvdW5kOnZhcigtLWxpbmUpO2NvbG9yOnZhcigtLWNyZWFtKTt3aGl0ZS1zcGFjZTpub3dyYXB9CiNiYXIgc3Zne3dpZHRoOjI0cHg7aGVpZ2h0OjI0cHg7ZmxleDpub25lO2ZpbGw6bm9uZTtzdHJva2U6Y3VycmVudENvbG9yO3N0cm9rZS13aWR0aDoyO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZH0uc2xhc2h7b3BhY2l0eTowfVthcmlhLXByZXNzZWQ9dHJ1ZV0+c3ZnIC5zbGFzaHtvcGFjaXR5OjF9CiNiYXIgYnV0dG9uW2FyaWEtcHJlc3NlZD10cnVlXXtiYWNrZ3JvdW5kOnZhcigtLWNyZWFtKTtjb2xvcjp2YXIoLS1uaWdodCl9I2JhciAjYmFyZW5ke2JhY2tncm91bmQ6dmFyKC0tY29yYWwpO2NvbG9yOnZhcigtLW5pZ2h0KX0KYm9keS5pbmNhbGx7ZGlzcGxheTpibG9ja30KLmluY2FsbCAjcGljdHVyZXtwb3NpdGlvbjpmaXhlZDt6LWluZGV4OjM7cmlnaHQ6MjhweDt0b3A6MjhweDt3aWR0aDpjbGFtcCgyMDBweCwyMXZ3LDMzMHB4KTthc3BlY3QtcmF0aW86NC8zO2JvcmRlci1yYWRpdXM6MjZweDtib3gtc2hhZG93OjAgMCAwIDRweCAjMTcwZjM4MzMsMCAxNHB4IDQwcHggIzE3MGYzODY2O3RyYW5zaXRpb246cmlnaHQgLjM1c30KLmluY2FsbCAjcGljdHVyZT5jYW52YXMsLmluY2FsbCAjcGljdHVyZSAjcmVhbHt0cmFuc2Zvcm06c2NhbGVYKC0xKX0KLmluY2FsbCAjdGFne2xlZnQ6MDtyaWdodDowO3RvcDphdXRvO2JvdHRvbTowO21heC13aWR0aDpub25lO2ZvbnQtc2l6ZToxNXB4O2xpbmUtaGVpZ2h0OjEuMjt0ZXh0LWFsaWduOmNlbnRlcjtwYWRkaW5nOjIycHggMTJweCAxMnB4O2NvbG9yOnZhcigtLWNyZWFtKTtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCh0cmFuc3BhcmVudCwjMTcwZjM4ZGQgNTAlKX0uaW5jYWxsICN0YWc6ZW1wdHl7ZGlzcGxheTpub25lfQouaW5jYWxsICN3b3Jkc3tkaXNwbGF5Om5vbmV9LmluY2FsbCAjcGljdHVyZS5mYWludD5jYW52YXMsLmluY2FsbCAjcGljdHVyZS5mYWludCAjcmVhbHtmaWx0ZXI6c2F0dXJhdGUoLjI1KSBicmlnaHRuZXNzKC42KX0KLmluY2FsbCBtYWlue3Bvc2l0aW9uOmZpeGVkO3otaW5kZXg6MztyaWdodDowO3RvcDowO2JvdHRvbTowO3dpZHRoOm1pbig0ODBweCwxMDB2dyk7YmFja2dyb3VuZDp2YXIoLS1uaWdodCk7cGFkZGluZzozNHB4IDMwcHggNDBweDt0cmFuc2Zvcm06dHJhbnNsYXRlWCgxMDAlKTt2aXNpYmlsaXR5OmhpZGRlbjt0cmFuc2l0aW9uOnRyYW5zZm9ybSAuMzVzLHZpc2liaWxpdHkgLjM1czthbGlnbi1jb250ZW50OnN0YXJ0fQouaW5jYWxsLmRldGFpbHMgbWFpbnt0cmFuc2Zvcm06bm9uZTt2aXNpYmlsaXR5OnZpc2libGV9LmluY2FsbC5kZXRhaWxzICNiYXJ7bGVmdDpjYWxjKDUwJSAtIDI0MHB4KX0uaW5jYWxsLmRldGFpbHMgI3BpY3R1cmV7cmlnaHQ6NTA4cHh9CkBtZWRpYSAobWF4LXdpZHRoOjExMDBweCl7I2JhciBidXR0b24gc3BhbntkaXNwbGF5Om5vbmV9fQpAbWVkaWEgKHByZWZlcnMtcmVkdWNlZC1tb3Rpb246cmVkdWNlKXsqe3RyYW5zaXRpb24tZHVyYXRpb246LjAxcyFpbXBvcnRhbnR9fQpAbWVkaWEgKG1heC13aWR0aDo5MDBweCl7Ym9keXtncmlkLXRlbXBsYXRlLWNvbHVtbnM6MWZyO2dyaWQtdGVtcGxhdGUtcm93czo0NHZoIG1pbm1heCgwLDFmcil9bWFpbntwYWRkaW5nOjI0cHh9I3BpY3R1cmV7bWluLWhlaWdodDowfX0KQG1lZGlhIChtYXgtaGVpZ2h0Ojc2MHB4KXttYWlue3BhZGRpbmctYmxvY2s6MjZweDtnYXA6MThweH19Cjwvc3R5bGU+CjwvaGVhZD4KPGJvZHk+CjxkaXYgaWQ9InRoZW0iIGhpZGRlbj48Y2FudmFzIHJvbGU9ImltZyIgYXJpYS1sYWJlbD0iVGhlIHBlcnNvbiB5b3UncmUgY2FsbGluZyI+PC9jYW52YXM+PGRpdiBjbGFzcz0ic29mdCI+PGNhbnZhcyBpZD0ic29mdCIgd2lkdGg9IjMyIiBoZWlnaHQ9IjI0Ij48L2NhbnZhcz48L2Rpdj48ZGl2IGNsYXNzPSJyZWFsIj48dmlkZW8gaWQ9InRoZW12IiBhdXRvcGxheSBtdXRlZCBwbGF5c2lubGluZT48L3ZpZGVvPjwvZGl2PjxoZWFkZXI+PGgxIGlkPSJ0aGVtbmFtZSI+PC9oMT48cCBpZD0idGhlbWxpbmUiPjwvcD48L2hlYWRlcj48ZGl2IGNsYXNzPSJ3b3JkcyI+PHAgY2xhc3M9Im92ZXIiPjwvcD48YiBjbGFzcz0iYmlnIj48L2I+PHNwYW4gY2xhc3M9InNtYWxsIj48L3NwYW4+PC9kaXY+PC9kaXY+CjxkaXYgaWQ9InBpY3R1cmUiPjxjYW52YXMgaWQ9ImNhbnZhcyIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJUaGUgZHJhd2luZyB0aGV5IHNlZSI+PC9jYW52YXM+PGRpdiBpZD0icmVhbCI+PGNhbnZhcyBpZD0iY2FtIj48L2NhbnZhcz48L2Rpdj48cCBpZD0idGFnIj48L3A+PGRpdiBpZD0id29yZHMiIGhpZGRlbj48cCBpZD0ib3ZlciI+PC9wPjxiIGlkPSJiaWciPjwvYj48c3BhbiBpZD0ic21hbGwiPjwvc3Bhbj48L2Rpdj48L2Rpdj4KPG1haW4+CiAgPGRpdiBpZD0iYmFkIiByb2xlPSJhbGVydCIgaGlkZGVuPjxwIGlkPSJiYWR0ZXh0Ij48L3A+PHAgaWQ9ImJhZG1vcmUiIHN0eWxlPSJmb250LXNpemU6MTRweCI+PC9wPjwvZGl2PgogIDxzZWN0aW9uIGlkPSJzZXR1cCI+CiAgICA8aDE+YmUgdGhlcmUgd2hlbiB2aWRlbyBjYW4ndDwvaDE+CiAgICA8cD5BIHZpZGVvIGNhbGwgdGhhdCBkb2Vzbid0IGRyb3AuIFdoZW4gdGhlaXIgbmV0d29yayBnZXRzIHRvbyB3ZWFrIGZvciB5b3VyIGZhY2UsIGEgZHJhd2luZyB0aGF0IG1vdmVzIGFzIHlvdSBkbyB0YWtlcyBvdmVyLjwvcD4KICAgIDxsYWJlbCBjbGFzcz0iZmllbGQiPllvdXIgbmFtZTxpbnB1dCBpZD0ibmFtZSIgdHlwZT0idGV4dCIgbWF4bGVuZ3RoPSIyNCIgYXV0b2NvbXBsZXRlPSJvZmYiIHBsYWNlaG9sZGVyPSJXaGF0IHRoZXkgY2FsbCB5b3UiPjwvbGFiZWw+CiAgICA8ZGl2IGlkPSJoYWlyIiByb2xlPSJncm91cCIgYXJpYS1sYWJlbD0iSGFpciI+PC9kaXY+CiAgICA8ZGl2IGlkPSJ5b3UiPjwvZGl2PgogICAgPGxhYmVsIGNsYXNzPSJmaWVsZCIgaWQ9ImtleWZpZWxkIj5Zb3VyIFByZXNhZ2Uga2V5PGlucHV0IGlkPSJrZXkiIHR5cGU9InBhc3N3b3JkIiBhdXRvY29tcGxldGU9Im9mZiIgcGxhY2Vob2xkZXI9IlBhc3RlIGl0IGhlcmUuIEl0IHN0YXlzIG9uIHRoaXMgY29tcHV0ZXIuIj48L2xhYmVsPgogICAgPGRldGFpbHMgaWQ9IndoZXJlIj48c3VtbWFyeSBpZD0id2hlcmVzdW0iPjwvc3VtbWFyeT48bGFiZWwgY2xhc3M9ImZpZWxkIj5Zb3VyIFN0aWxsIEhlcmUgd2ViIGFkZHJlc3M8aW5wdXQgaWQ9InJlbGF5IiB0eXBlPSJ0ZXh0IiBhdXRvY29tcGxldGU9Im9mZiIgc3BlbGxjaGVjaz0iZmFsc2UiIHBsYWNlaG9sZGVyPSJzdGlsbC1oZXJlLnlvdXJuYW1lLndvcmtlcnMuZGV2Ij48L2xhYmVsPjxwIGNsYXNzPSJkaW0iPldpdGggdGhpcywgeW91ciBsaW5rIG9wZW5zIG9uIGFueSBwaG9uZSwgYW55d2hlcmUuIFdpdGhvdXQgaXQsIG9ubHkgb24gdGhpcyBXaS1GaS48L3A+PC9kZXRhaWxzPgogICAgPGJ1dHRvbiBjbGFzcz0icGlsbCIgaWQ9InN0YXJ0Ij5UdXJuIG9uIHRoZSBjYW1lcmE8L2J1dHRvbj4KICAgIDxwIGNsYXNzPSJkaW0iIGlkPSJjb3N0Ij5Vc2VzIGFib3V0IDIgUHJlc2FnZSBjcmVkaXRzIGEgbWludXRlIHdoaWxlIHRoZSBjYW1lcmEgaXMgb24uPC9wPgogIDwvc2VjdGlvbj4KICA8c2VjdGlvbiBpZD0ic3RhcnRpbmciIGhpZGRlbj4KICAgIDxoMT5nZXR0aW5nIHJlYWR5PC9oMT48cCBpZD0ic3RhcnRzbWFsbCI+UHJlc2FnZSBpcyBzdGFydGluZy4gSXQgY2FuIHRha2UgaGFsZiBhIG1pbnV0ZS4gU2l0IGJhY2sgc28geW91ciBmYWNlIGFuZCB1cHBlciBjaGVzdCBhcmUgaW4gdmlldywgd2l0aCBsaWdodCBpbiBmcm9udCBvZiB5b3UuPC9wPgogICAgPHAgaWQ9ImhpbnQxIiBzdHlsZT0iY29sb3I6dmFyKC0tZ29sZCkiPjwvcD48YnV0dG9uIGNsYXNzPSJxdWlldCIgaWQ9ImNhbmNlbCIgc3R5bGU9Imp1c3RpZnktc2VsZjpzdGFydCI+Q2FuY2VsPC9idXR0b24+CiAgPC9zZWN0aW9uPgogIDxzZWN0aW9uIGlkPSJvbiIgaGlkZGVuIHN0eWxlPSJnYXA6MjZweCI+CiAgICA8c2VjdGlvbj48aDEgaWQ9IndobyI+PC9oMT48cCBpZD0iaGludCI+PC9wPjwvc2VjdGlvbj4KICAgIDxsYWJlbCBjbGFzcz0iZmllbGQiIGlkPSJ0aGVtZmllbGQiPldobyBhcmUgeW91IGNhbGxpbmc/PGlucHV0IGlkPSJ0aGVtaW4iIHR5cGU9InRleHQiIG1heGxlbmd0aD0iMjQiIGF1dG9jb21wbGV0ZT0ib2ZmIiBwbGFjZWhvbGRlcj0iVGhlaXIgbmFtZSwganVzdCBmb3IgeW91ciBzY3JlZW4iPjwvbGFiZWw+CiAgICA8c2VjdGlvbiBpZD0ic2hhcmUiPjxkaXYgaWQ9InFyIiBhcmlhLWhpZGRlbj0idHJ1ZSI+PC9kaXY+PHNlY3Rpb24+PHAgaWQ9ImxpbmsiPjwvcD48ZGl2IGNsYXNzPSJyb3ciPjxidXR0b24gY2xhc3M9InF1aWV0IiBpZD0iY29weSI+Q29weSBsaW5rPC9idXR0b24+PGJ1dHRvbiBjbGFzcz0icXVpZXQiIGlkPSJ3aGF0c2FwcCI+V2hhdHNBcHA8L2J1dHRvbj48L2Rpdj48cCBjbGFzcz0iZGltIiBpZD0ibmVhcmJ5Ij48L3A+PC9zZWN0aW9uPjwvc2VjdGlvbj4KICAgIDxzZWN0aW9uPjxoMiBpZD0ic2VudGhlYWQiPldoYXQgbGVhdmVzIHRoaXMgbGFwdG9wPC9oMj4KICAgICAgPHVsIGlkPSJzZW50Ij4KICAgICAgICA8bGkgaWQ9InMtdmlkZW8iPjxzdmcgdmlld0JveD0iMCAwIDI0IDI0Ij48cmVjdCB4PSIzIiB5PSI2IiB3aWR0aD0iMTIiIGhlaWdodD0iMTIiIHJ4PSIzIi8+PHBhdGggZD0iTTE1IDExbDYtMy41MDB2OUwxNSAxM3oiLz48L3N2Zz48c3BhbiBpZD0idmlkZW90ZXh0Ij5WaWRlbzwvc3Bhbj48YnV0dG9uIGlkPSJ2aWRlb2J1dHRvbiI+VHVybiBvZmY8L2J1dHRvbj48L2xpPgogICAgICAgIDxsaSBpZD0icy1mYWNlIj48c3ZnIHZpZXdCb3g9IjAgMCAyNCAyNCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iOSIvPjxwYXRoIGQ9Ik05IDEwdi4xTTE1IDEwdi4xTTguNTAwIDE0LjUwMGMyIDIuMzAwIDUgMi4zMDAgNyAwIi8+PC9zdmc+PHNwYW4+NzYgZmFjZSBwb2ludHM8L3NwYW4+PC9saT4KICAgICAgICA8bGkgaWQ9InMtdm9pY2UiPjxzdmcgdmlld0JveD0iMCAwIDI0IDI0Ij48cmVjdCB4PSI5IiB5PSIzIiB3aWR0aD0iNiIgaGVpZ2h0PSIxMSIgcng9IjMiLz48cGF0aCBkPSJNNSAxMWE3IDcgMCAwIDAgMTQgME0xMiAxOHYzIi8+PC9zdmc+PHNwYW4gaWQ9InZvaWNldGV4dCI+Vm9pY2U8L3NwYW4+PGJ1dHRvbiBpZD0ibXV0ZSI+TXV0ZTwvYnV0dG9uPjwvbGk+CiAgICAgICAgPGxpIGlkPSJzLWJyZWF0aCI+PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiPjxwYXRoIGQ9Ik0zIDloMTBhMyAzIDAgMSAwLTMtM00zIDE0aDE1YTMgMyAwIDEgMS0zIDNNMyAxOWg2Ii8+PC9zdmc+PHNwYW4gaWQ9ImJyZWF0aHRleHQiPkJyZWF0aGluZzwvc3Bhbj48L2xpPgogICAgICAgIDxsaSBpZD0icy1wdWxzZSI+PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiPjxwYXRoIGQ9Ik0xMiAyMEM1IDE1IDMgMTIgMyA4LjUwMEE0LjUwMCA0LjUwMCAwIDAgMSAxMiA3YTQuNTAwIDQuNTAwIDAgMCAxIDkgMS41MDBDMjEgMTIgMTkgMTUgMTIgMjB6Ii8+PC9zdmc+PHNwYW4+SGVhcnRiZWF0PC9zcGFuPjxidXR0b24gaWQ9ImhlYXJ0Ij5IaWRlPC9idXR0b24+PC9saT4KICAgICAgPC91bD48L3NlY3Rpb24+CiAgICA8c2VjdGlvbiBpZD0ibmV0d29yayIgaGlkZGVuPjxkaXYgY2xhc3M9Im5ldCI+PGxhYmVsIGZvcj0iY2FwIiBpZD0ibmV0d29yZCI+PC9sYWJlbD48c3BhbiBpZD0icmF0ZSI+PC9zcGFuPjwvZGl2PgogICAgICA8aW5wdXQgdHlwZT0icmFuZ2UiIGlkPSJjYXAiIG1pbj0iMCIgbWF4PSIxMDAwIiB2YWx1ZT0iMTAwMCIgYXJpYS1sYWJlbD0iUHJldGVuZCB0aGVpciBuZXR3b3JrIGlzIHdlYWtlciI+PHAgY2xhc3M9ImRpbSIgaWQ9ImNhcHRpb24iPkRyYWcgdG8gcHJldGVuZCB0aGVpciBuZXR3b3JrIGlzIHdlYWtlci48L3A+PC9zZWN0aW9uPgogICAgPGRpdiBjbGFzcz0icm93Ij48YnV0dG9uIGNsYXNzPSJxdWlldCIgaWQ9ImtlZXAiPktlZXAgdGhlIGxhc3QgbWludXRlPC9idXR0b24+PGJ1dHRvbiBjbGFzcz0iZW5kIiBpZD0ic3RvcCI+RW5kIGNhbGw8L2J1dHRvbj48L2Rpdj4KICAgIDxwIGNsYXNzPSJkaW0iPkEga2VwdCBtaW51dGUgaG9sZHMgb25seSB5b3VyIHZvaWNlIGFuZCByZWFkaW5ncy4gTm90aGluZyBvZiB0aGVpcnMgaXMgZXZlciBrZXB0LjwvcD4KICA8L3NlY3Rpb24+CiAgPHNlY3Rpb24gaWQ9ImtlcHRib3giIGhpZGRlbj48aDI+S2VwdCBtaW51dGVzPC9oMj48cCBjbGFzcz0iZGltIiBpZD0ia2VwdG5vdGUiPjwvcD48dWwgaWQ9ImtlcHQiPjwvdWw+PC9zZWN0aW9uPgo8L21haW4+CjxuYXYgaWQ9ImJhciIgYXJpYS1sYWJlbD0iQ2FsbCIgaGlkZGVuPgogIDxidXR0b24gaWQ9ImJhcm1pYyIgYXJpYS1wcmVzc2VkPSJmYWxzZSI+PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIGFyaWEtaGlkZGVuPSJ0cnVlIj48cmVjdCB4PSI5IiB5PSIzIiB3aWR0aD0iNiIgaGVpZ2h0PSIxMSIgcng9IjMiLz48cGF0aCBkPSJNNSAxMWE3IDcgMCAwIDAgMTQgME0xMiAxOHYzIi8+PHBhdGggY2xhc3M9InNsYXNoIiBkPSJNNCA0bDE2IDE2Ii8+PC9zdmc+PHNwYW4gaWQ9ImJhcm1pY3RleHQiPk11dGU8L3NwYW4+PC9idXR0b24+CiAgPGJ1dHRvbiBpZD0iYmFyY2FtIiBhcmlhLXByZXNzZWQ9ImZhbHNlIj48c3ZnIHZpZXdCb3g9IjAgMCAyNCAyNCIgYXJpYS1oaWRkZW49InRydWUiPjxyZWN0IHg9IjMiIHk9IjYiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMiIgcng9IjMiLz48cGF0aCBkPSJNMTUgMTFsNi0zLjUwMHY5TDE1IDEzeiIvPjxwYXRoIGNsYXNzPSJzbGFzaCIgZD0iTTQgNGwxNiAxNiIvPjwvc3ZnPjxzcGFuIGlkPSJiYXJjYW10ZXh0Ij5WaWRlbyBvZmY8L3NwYW4+PC9idXR0b24+CiAgPGJ1dHRvbiBpZD0iYmFybW9yZSIgYXJpYS1wcmVzc2VkPSJmYWxzZSI+PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIGFyaWEtaGlkZGVuPSJ0cnVlIj48cGF0aCBkPSJNNCA3aDlNMTcgN2gzTTQgMTdoM00xMSAxN2g5Ii8+PGNpcmNsZSBjeD0iMTUiIGN5PSI3IiByPSIyIi8+PGNpcmNsZSBjeD0iOSIgY3k9IjE3IiByPSIyIi8+PC9zdmc+PHNwYW4+RGV0YWlsczwvc3Bhbj48L2J1dHRvbj4KICA8YnV0dG9uIGlkPSJiYXJlbmQiPjxzdmcgdmlld0JveD0iMCAwIDI0IDI0IiBhcmlhLWhpZGRlbj0idHJ1ZSI+PHBhdGggZD0iTTMgMTRjNS01IDEzLTUgMTggMGwtMiAzLTQtMS41MDB2LTIuNTAwYTExIDExIDAgMCAwLTYgMHYyLjUwMEw1IDE3eiIvPjwvc3ZnPjxzcGFuPkVuZCBjYWxsPC9zcGFuPjwvYnV0dG9uPgo8L25hdj4KPGRpdiBpZD0idG9hc3QiIHJvbGU9InN0YXR1cyIgaGlkZGVuPjwvZGl2PjxwIGlkPSJzcG9rZW4iIHJvbGU9InN0YXR1cyIgc3R5bGU9InBvc2l0aW9uOmZpeGVkO3dpZHRoOjFweDtoZWlnaHQ6MXB4O21hcmdpbjowO292ZXJmbG93OmhpZGRlbjtjbGlwLXBhdGg6aW5zZXQoNTAlKTt3aGl0ZS1zcGFjZTpub3dyYXAiPjwvcD4KPHNjcmlwdCB0eXBlPSJtb2R1bGUiIHNyYz0id2luZG93LmpzIj48L3NjcmlwdD4KPC9ib2R5PjwvaHRtbD4K", "base64") }, "window.js": { type: "text/javascript; charset=utf-8", body: Buffer.from("dmFyIEtlPU9iamVjdC5jcmVhdGU7dmFyIHllPU9iamVjdC5kZWZpbmVQcm9wZXJ0eTt2YXIgWGU9T2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcjt2YXIgWmU9T2JqZWN0LmdldE93blByb3BlcnR5TmFtZXM7dmFyIHRzPU9iamVjdC5nZXRQcm90b3R5cGVPZixlcz1PYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5O3ZhciBzcz0oaCx0KT0+KCk9Pih0fHxoKCh0PXtleHBvcnRzOnt9fSkuZXhwb3J0cyx0KSx0LmV4cG9ydHMpO3ZhciBpcz0oaCx0LGUscyk9PntpZih0JiZ0eXBlb2YgdD09Im9iamVjdCJ8fHR5cGVvZiB0PT0iZnVuY3Rpb24iKWZvcihsZXQgbiBvZiBaZSh0KSkhZXMuY2FsbChoLG4pJiZuIT09ZSYmeWUoaCxuLHtnZXQ6KCk9PnRbbl0sZW51bWVyYWJsZTohKHM9WGUodCxuKSl8fHMuZW51bWVyYWJsZX0pO3JldHVybiBofTt2YXIgbnM9KGgsdCxlKT0+KGU9aCE9bnVsbD9LZSh0cyhoKSk6e30saXModHx8IWh8fCFoLl9fZXNNb2R1bGU/eWUoZSwiZGVmYXVsdCIse3ZhbHVlOmgsZW51bWVyYWJsZTohMH0pOmUsaCkpO3ZhciBBZT1zcygoS3MseGUpPT57eGUuZXhwb3J0cz1Xb3JrZXJ9KTt2YXIga3Q9ZnVuY3Rpb24oaCx0KXtsZXQgbj1oLHI9SXRbdF0sbz1udWxsLGk9MCxhPW51bGwsbD1bXSxjPXt9LHU9ZnVuY3Rpb24oZyxNKXtpPW4qNCsxNyxvPShmdW5jdGlvbihwKXtsZXQgdz1uZXcgQXJyYXkocCk7Zm9yKGxldCBtPTA7bTxwO20rPTEpe3dbbV09bmV3IEFycmF5KHApO2ZvcihsZXQgeD0wO3g8cDt4Kz0xKXdbbV1beF09bnVsbH1yZXR1cm4gd30pKGkpLGYoMCwwKSxmKGktNywwKSxmKDAsaS03KSxiKCkseSgpLHYoZyxNKSxuPj03JiZIKGcpLGE9PW51bGwmJihhPUMobixyLGwpKSxJKGEsTSl9LGY9ZnVuY3Rpb24oZyxNKXtmb3IobGV0IHA9LTE7cDw9NztwKz0xKWlmKCEoZytwPD0tMXx8aTw9ZytwKSlmb3IobGV0IHc9LTE7dzw9Nzt3Kz0xKU0rdzw9LTF8fGk8PU0rd3x8KDA8PXAmJnA8PTYmJih3PT0wfHx3PT02KXx8MDw9dyYmdzw9NiYmKHA9PTB8fHA9PTYpfHwyPD1wJiZwPD00JiYyPD13JiZ3PD00P29bZytwXVtNK3ddPSEwOm9bZytwXVtNK3ddPSExKX0sZD1mdW5jdGlvbigpe2xldCBnPTAsTT0wO2ZvcihsZXQgcD0wO3A8ODtwKz0xKXt1KCEwLHApO2xldCB3PXV0LmdldExvc3RQb2ludChjKTsocD09MHx8Zz53KSYmKGc9dyxNPXApfXJldHVybiBNfSx5PWZ1bmN0aW9uKCl7Zm9yKGxldCBnPTg7ZzxpLTg7Zys9MSlvW2ddWzZdPT1udWxsJiYob1tnXVs2XT1nJTI9PTApO2ZvcihsZXQgZz04O2c8aS04O2crPTEpb1s2XVtnXT09bnVsbCYmKG9bNl1bZ109ZyUyPT0wKX0sYj1mdW5jdGlvbigpe2xldCBnPXV0LmdldFBhdHRlcm5Qb3NpdGlvbihuKTtmb3IobGV0IE09MDtNPGcubGVuZ3RoO00rPTEpZm9yKGxldCBwPTA7cDxnLmxlbmd0aDtwKz0xKXtsZXQgdz1nW01dLG09Z1twXTtpZihvW3ddW21dPT1udWxsKWZvcihsZXQgeD0tMjt4PD0yO3grPTEpZm9yKGxldCBUPS0yO1Q8PTI7VCs9MSl4PT0tMnx8eD09Mnx8VD09LTJ8fFQ9PTJ8fHg9PTAmJlQ9PTA/b1t3K3hdW20rVF09ITA6b1t3K3hdW20rVF09ITF9fSxIPWZ1bmN0aW9uKGcpe2xldCBNPXV0LmdldEJDSFR5cGVOdW1iZXIobik7Zm9yKGxldCBwPTA7cDwxODtwKz0xKXtsZXQgdz0hZyYmKE0+PnAmMSk9PTE7b1tNYXRoLmZsb29yKHAvMyldW3AlMytpLTgtM109d31mb3IobGV0IHA9MDtwPDE4O3ArPTEpe2xldCB3PSFnJiYoTT4+cCYxKT09MTtvW3AlMytpLTgtM11bTWF0aC5mbG9vcihwLzMpXT13fX0sdj1mdW5jdGlvbihnLE0pe2xldCBwPXI8PDN8TSx3PXV0LmdldEJDSFR5cGVJbmZvKHApO2ZvcihsZXQgbT0wO208MTU7bSs9MSl7bGV0IHg9IWcmJih3Pj5tJjEpPT0xO208Nj9vW21dWzhdPXg6bTw4P29bbSsxXVs4XT14Om9baS0xNSttXVs4XT14fWZvcihsZXQgbT0wO208MTU7bSs9MSl7bGV0IHg9IWcmJih3Pj5tJjEpPT0xO208OD9vWzhdW2ktbS0xXT14Om08OT9vWzhdWzE1LW0tMSsxXT14Om9bOF1bMTUtbS0xXT14fW9baS04XVs4XT0hZ30sST1mdW5jdGlvbihnLE0pe2xldCBwPS0xLHc9aS0xLG09Nyx4PTAsVD11dC5nZXRNYXNrRnVuY3Rpb24oTSk7Zm9yKGxldCBTPWktMTtTPjA7Uy09Milmb3IoUz09NiYmKFMtPTEpOzspe2ZvcihsZXQgTj0wO048MjtOKz0xKWlmKG9bd11bUy1OXT09bnVsbCl7bGV0IE89ITE7eDxnLmxlbmd0aCYmKE89KGdbeF0+Pj5tJjEpPT0xKSxUKHcsUy1OKSYmKE89IU8pLG9bd11bUy1OXT1PLG0tPTEsbT09LTEmJih4Kz0xLG09Nyl9aWYodys9cCx3PDB8fGk8PXcpe3ctPXAscD0tcDticmVha319fSxFPWZ1bmN0aW9uKGcsTSl7bGV0IHA9MCx3PTAsbT0wLHg9bmV3IEFycmF5KE0ubGVuZ3RoKSxUPW5ldyBBcnJheShNLmxlbmd0aCk7Zm9yKGxldCBQPTA7UDxNLmxlbmd0aDtQKz0xKXtsZXQgVT1NW1BdLmRhdGFDb3VudCxxPU1bUF0udG90YWxDb3VudC1VO3c9TWF0aC5tYXgodyxVKSxtPU1hdGgubWF4KG0scSkseFtQXT1uZXcgQXJyYXkoVSk7Zm9yKGxldCBGPTA7Rjx4W1BdLmxlbmd0aDtGKz0xKXhbUF1bRl09MjU1JmcuZ2V0QnVmZmVyKClbRitwXTtwKz1VO2xldCBUdD11dC5nZXRFcnJvckNvcnJlY3RQb2x5bm9taWFsKHEpLF89X3QoeFtQXSxUdC5nZXRMZW5ndGgoKS0xKS5tb2QoVHQpO1RbUF09bmV3IEFycmF5KFR0LmdldExlbmd0aCgpLTEpO2ZvcihsZXQgRj0wO0Y8VFtQXS5sZW5ndGg7Ris9MSl7bGV0IGx0PUYrXy5nZXRMZW5ndGgoKS1UW1BdLmxlbmd0aDtUW1BdW0ZdPWx0Pj0wP18uZ2V0QXQobHQpOjB9fWxldCBTPTA7Zm9yKGxldCBQPTA7UDxNLmxlbmd0aDtQKz0xKVMrPU1bUF0udG90YWxDb3VudDtsZXQgTj1uZXcgQXJyYXkoUyksTz0wO2ZvcihsZXQgUD0wO1A8dztQKz0xKWZvcihsZXQgVT0wO1U8TS5sZW5ndGg7VSs9MSlQPHhbVV0ubGVuZ3RoJiYoTltPXT14W1VdW1BdLE8rPTEpO2ZvcihsZXQgUD0wO1A8bTtQKz0xKWZvcihsZXQgVT0wO1U8TS5sZW5ndGg7VSs9MSlQPFRbVV0ubGVuZ3RoJiYoTltPXT1UW1VdW1BdLE8rPTEpO3JldHVybiBOfSxDPWZ1bmN0aW9uKGcsTSxwKXtsZXQgdz1iZS5nZXRSU0Jsb2NrcyhnLE0pLG09d2UoKTtmb3IobGV0IFQ9MDtUPHAubGVuZ3RoO1QrPTEpe2xldCBTPXBbVF07bS5wdXQoUy5nZXRNb2RlKCksNCksbS5wdXQoUy5nZXRMZW5ndGgoKSx1dC5nZXRMZW5ndGhJbkJpdHMoUy5nZXRNb2RlKCksZykpLFMud3JpdGUobSl9bGV0IHg9MDtmb3IobGV0IFQ9MDtUPHcubGVuZ3RoO1QrPTEpeCs9d1tUXS5kYXRhQ291bnQ7aWYobS5nZXRMZW5ndGhJbkJpdHMoKT54KjgpdGhyb3ciY29kZSBsZW5ndGggb3ZlcmZsb3cuICgiK20uZ2V0TGVuZ3RoSW5CaXRzKCkrIj4iK3gqOCsiKSI7Zm9yKG0uZ2V0TGVuZ3RoSW5CaXRzKCkrNDw9eCo4JiZtLnB1dCgwLDQpO20uZ2V0TGVuZ3RoSW5CaXRzKCklOCE9MDspbS5wdXRCaXQoITEpO2Zvcig7IShtLmdldExlbmd0aEluQml0cygpPj14Kjh8fChtLnB1dCgyMzYsOCksbS5nZXRMZW5ndGhJbkJpdHMoKT49eCo4KSk7KW0ucHV0KDE3LDgpO3JldHVybiBFKG0sdyl9O2MuYWRkRGF0YT1mdW5jdGlvbihnLE0pe009TXx8IkJ5dGUiO2xldCBwPW51bGw7c3dpdGNoKE0pe2Nhc2UiTnVtZXJpYyI6cD1vcyhnKTticmVhaztjYXNlIkFscGhhbnVtZXJpYyI6cD1ycyhnKTticmVhaztjYXNlIkJ5dGUiOnA9YXMoZyk7YnJlYWs7Y2FzZSJLYW5qaSI6cD1ocyhnKTticmVhaztkZWZhdWx0OnRocm93Im1vZGU6IitNfWwucHVzaChwKSxhPW51bGx9LGMuaXNEYXJrPWZ1bmN0aW9uKGcsTSl7aWYoZzwwfHxpPD1nfHxNPDB8fGk8PU0pdGhyb3cgZysiLCIrTTtyZXR1cm4gb1tnXVtNXX0sYy5nZXRNb2R1bGVDb3VudD1mdW5jdGlvbigpe3JldHVybiBpfSxjLm1ha2U9ZnVuY3Rpb24oKXtpZihuPDEpe2xldCBnPTE7Zm9yKDtnPDQwO2crKyl7bGV0IE09YmUuZ2V0UlNCbG9ja3MoZyxyKSxwPXdlKCk7Zm9yKGxldCBtPTA7bTxsLmxlbmd0aDttKyspe2xldCB4PWxbbV07cC5wdXQoeC5nZXRNb2RlKCksNCkscC5wdXQoeC5nZXRMZW5ndGgoKSx1dC5nZXRMZW5ndGhJbkJpdHMoeC5nZXRNb2RlKCksZykpLHgud3JpdGUocCl9bGV0IHc9MDtmb3IobGV0IG09MDttPE0ubGVuZ3RoO20rKyl3Kz1NW21dLmRhdGFDb3VudDtpZihwLmdldExlbmd0aEluQml0cygpPD13KjgpYnJlYWt9bj1nfXUoITEsZCgpKX0sYy5jcmVhdGVUYWJsZVRhZz1mdW5jdGlvbihnLE0pe2c9Z3x8MixNPXR5cGVvZiBNPiJ1Ij9nKjQ6TTtsZXQgcD0iIjtwKz0nPHRhYmxlIHN0eWxlPSInLHArPSIgYm9yZGVyLXdpZHRoOiAwcHg7IGJvcmRlci1zdHlsZTogbm9uZTsiLHArPSIgYm9yZGVyLWNvbGxhcHNlOiBjb2xsYXBzZTsiLHArPSIgcGFkZGluZzogMHB4OyBtYXJnaW46ICIrTSsicHg7IixwKz0nIj4nLHArPSI8dGJvZHk+Ijtmb3IobGV0IHc9MDt3PGMuZ2V0TW9kdWxlQ291bnQoKTt3Kz0xKXtwKz0iPHRyPiI7Zm9yKGxldCBtPTA7bTxjLmdldE1vZHVsZUNvdW50KCk7bSs9MSlwKz0nPHRkIHN0eWxlPSInLHArPSIgYm9yZGVyLXdpZHRoOiAwcHg7IGJvcmRlci1zdHlsZTogbm9uZTsiLHArPSIgYm9yZGVyLWNvbGxhcHNlOiBjb2xsYXBzZTsiLHArPSIgcGFkZGluZzogMHB4OyBtYXJnaW46IDBweDsiLHArPSIgd2lkdGg6ICIrZysicHg7IixwKz0iIGhlaWdodDogIitnKyJweDsiLHArPSIgYmFja2dyb3VuZC1jb2xvcjogIixwKz1jLmlzRGFyayh3LG0pPyIjMDAwMDAwIjoiI2ZmZmZmZiIscCs9IjsiLHArPSciLz4nO3ArPSI8L3RyPiJ9cmV0dXJuIHArPSI8L3Rib2R5PiIscCs9IjwvdGFibGU+IixwfSxjLmNyZWF0ZVN2Z1RhZz1mdW5jdGlvbihnLE0scCx3KXtsZXQgbT17fTt0eXBlb2YgYXJndW1lbnRzWzBdPT0ib2JqZWN0IiYmKG09YXJndW1lbnRzWzBdLGc9bS5jZWxsU2l6ZSxNPW0ubWFyZ2luLHA9bS5hbHQsdz1tLnRpdGxlKSxnPWd8fDIsTT10eXBlb2YgTT4idSI/Zyo0Ok0scD10eXBlb2YgcD09InN0cmluZyI/e3RleHQ6cH06cHx8e30scC50ZXh0PXAudGV4dHx8bnVsbCxwLmlkPXAudGV4dD9wLmlkfHwicXJjb2RlLWRlc2NyaXB0aW9uIjpudWxsLHc9dHlwZW9mIHc9PSJzdHJpbmciP3t0ZXh0Ond9Ond8fHt9LHcudGV4dD13LnRleHR8fG51bGwsdy5pZD13LnRleHQ/dy5pZHx8InFyY29kZS10aXRsZSI6bnVsbDtsZXQgeD1jLmdldE1vZHVsZUNvdW50KCkqZytNKjIsVCxTLE4sTyxQPSIiLFU7Zm9yKFU9ImwiK2crIiwwIDAsIitnKyIgLSIrZysiLDAgMCwtIitnKyJ6ICIsUCs9JzxzdmcgdmVyc2lvbj0iMS4xIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciJyxQKz1tLnNjYWxhYmxlPyIiOicgd2lkdGg9IicreCsncHgiIGhlaWdodD0iJyt4KydweCInLFArPScgdmlld0JveD0iMCAwICcreCsiICIreCsnIiAnLFArPScgcHJlc2VydmVBc3BlY3RSYXRpbz0ieE1pbllNaW4gbWVldCInLFArPXcudGV4dHx8cC50ZXh0Pycgcm9sZT0iaW1nIiBhcmlhLWxhYmVsbGVkYnk9IicrQihbdy5pZCxwLmlkXS5qb2luKCIgIikudHJpbSgpKSsnIic6IiIsUCs9Ij4iLFArPXcudGV4dD8nPHRpdGxlIGlkPSInK0Iody5pZCkrJyI+JytCKHcudGV4dCkrIjwvdGl0bGU+IjoiIixQKz1wLnRleHQ/JzxkZXNjcmlwdGlvbiBpZD0iJytCKHAuaWQpKyciPicrQihwLnRleHQpKyI8L2Rlc2NyaXB0aW9uPiI6IiIsUCs9JzxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IndoaXRlIiBjeD0iMCIgY3k9IjAiLz4nLFArPSc8cGF0aCBkPSInLE49MDtOPGMuZ2V0TW9kdWxlQ291bnQoKTtOKz0xKWZvcihPPU4qZytNLFQ9MDtUPGMuZ2V0TW9kdWxlQ291bnQoKTtUKz0xKWMuaXNEYXJrKE4sVCkmJihTPVQqZytNLFArPSJNIitTKyIsIitPK1UpO3JldHVybiBQKz0nIiBzdHJva2U9InRyYW5zcGFyZW50IiBmaWxsPSJibGFjayIvPicsUCs9Ijwvc3ZnPiIsUH0sYy5jcmVhdGVEYXRhVVJMPWZ1bmN0aW9uKGcsTSl7Zz1nfHwyLE09dHlwZW9mIE0+InUiP2cqNDpNO2xldCBwPWMuZ2V0TW9kdWxlQ291bnQoKSpnK00qMix3PU0sbT1wLU07cmV0dXJuIGZzKHAscCxmdW5jdGlvbih4LFQpe2lmKHc8PXgmJng8bSYmdzw9VCYmVDxtKXtsZXQgUz1NYXRoLmZsb29yKCh4LXcpL2cpLE49TWF0aC5mbG9vcigoVC13KS9nKTtyZXR1cm4gYy5pc0RhcmsoTixTKT8wOjF9ZWxzZSByZXR1cm4gMX0pfSxjLmNyZWF0ZUltZ1RhZz1mdW5jdGlvbihnLE0scCl7Zz1nfHwyLE09dHlwZW9mIE0+InUiP2cqNDpNO2xldCB3PWMuZ2V0TW9kdWxlQ291bnQoKSpnK00qMixtPSIiO3JldHVybiBtKz0iPGltZyIsbSs9JyBzcmM9IicsbSs9Yy5jcmVhdGVEYXRhVVJMKGcsTSksbSs9JyInLG0rPScgd2lkdGg9IicsbSs9dyxtKz0nIicsbSs9JyBoZWlnaHQ9IicsbSs9dyxtKz0nIicscCYmKG0rPScgYWx0PSInLG0rPUIocCksbSs9JyInKSxtKz0iLz4iLG19O2xldCBCPWZ1bmN0aW9uKGcpe2xldCBNPSIiO2ZvcihsZXQgcD0wO3A8Zy5sZW5ndGg7cCs9MSl7bGV0IHc9Zy5jaGFyQXQocCk7c3dpdGNoKHcpe2Nhc2UiPCI6TSs9IiZsdDsiO2JyZWFrO2Nhc2UiPiI6TSs9IiZndDsiO2JyZWFrO2Nhc2UiJiI6TSs9IiZhbXA7IjticmVhaztjYXNlJyInOk0rPSImcXVvdDsiO2JyZWFrO2RlZmF1bHQ6TSs9dzticmVha319cmV0dXJuIE19LGo9ZnVuY3Rpb24oZyl7Zz10eXBlb2YgZz4idSI/MjpnO2xldCBwPWMuZ2V0TW9kdWxlQ291bnQoKSoxK2cqMix3PWcsbT1wLWcseCxULFMsTixPLFA9eyJcdTI1ODhcdTI1ODgiOiJcdTI1ODgiLCJcdTI1ODggIjoiXHUyNTgwIiwiIFx1MjU4OCI6Ilx1MjU4NCIsIiAgIjoiICJ9LFU9eyJcdTI1ODhcdTI1ODgiOiJcdTI1ODAiLCJcdTI1ODggIjoiXHUyNTgwIiwiIFx1MjU4OCI6IiAiLCIgICI6IiAifSxxPSIiO2Zvcih4PTA7eDxwO3grPTIpe2ZvcihTPU1hdGguZmxvb3IoKHgtdykvMSksTj1NYXRoLmZsb29yKCh4KzEtdykvMSksVD0wO1Q8cDtUKz0xKU89Ilx1MjU4OCIsdzw9VCYmVDxtJiZ3PD14JiZ4PG0mJmMuaXNEYXJrKFMsTWF0aC5mbG9vcigoVC13KS8xKSkmJihPPSIgIiksdzw9VCYmVDxtJiZ3PD14KzEmJngrMTxtJiZjLmlzRGFyayhOLE1hdGguZmxvb3IoKFQtdykvMSkpP08rPSIgIjpPKz0iXHUyNTg4IixxKz1nPDEmJngrMT49bT9VW09dOlBbT107cSs9YApgfXJldHVybiBwJTImJmc+MD9xLnN1YnN0cmluZygwLHEubGVuZ3RoLXAtMSkrQXJyYXkocCsxKS5qb2luKCJcdTI1ODAiKTpxLnN1YnN0cmluZygwLHEubGVuZ3RoLTEpfTtyZXR1cm4gYy5jcmVhdGVBU0NJST1mdW5jdGlvbihnLE0pe2lmKGc9Z3x8MSxnPDIpcmV0dXJuIGooTSk7Zy09MSxNPXR5cGVvZiBNPiJ1Ij9nKjI6TTtsZXQgcD1jLmdldE1vZHVsZUNvdW50KCkqZytNKjIsdz1NLG09cC1NLHgsVCxTLE4sTz1BcnJheShnKzEpLmpvaW4oIlx1MjU4OFx1MjU4OCIpLFA9QXJyYXkoZysxKS5qb2luKCIgICIpLFU9IiIscT0iIjtmb3IoeD0wO3g8cDt4Kz0xKXtmb3IoUz1NYXRoLmZsb29yKCh4LXcpL2cpLHE9IiIsVD0wO1Q8cDtUKz0xKU49MSx3PD1UJiZUPG0mJnc8PXgmJng8bSYmYy5pc0RhcmsoUyxNYXRoLmZsb29yKChULXcpL2cpKSYmKE49MCkscSs9Tj9POlA7Zm9yKFM9MDtTPGc7Uys9MSlVKz1xK2AKYH1yZXR1cm4gVS5zdWJzdHJpbmcoMCxVLmxlbmd0aC0xKX0sYy5yZW5kZXJUbzJkQ29udGV4dD1mdW5jdGlvbihnLE0pe009TXx8MjtsZXQgcD1jLmdldE1vZHVsZUNvdW50KCk7Zm9yKGxldCB3PTA7dzxwO3crKylmb3IobGV0IG09MDttPHA7bSsrKWcuZmlsbFN0eWxlPWMuaXNEYXJrKHcsbSk/ImJsYWNrIjoid2hpdGUiLGcuZmlsbFJlY3QobSpNLHcqTSxNLE0pfSxjfTtrdC5zdHJpbmdUb0J5dGVzPWZ1bmN0aW9uKGgpe2xldCB0PVtdO2ZvcihsZXQgZT0wO2U8aC5sZW5ndGg7ZSs9MSl7bGV0IHM9aC5jaGFyQ29kZUF0KGUpO3QucHVzaChzJjI1NSl9cmV0dXJuIHR9O2t0LmNyZWF0ZVN0cmluZ1RvQnl0ZXM9ZnVuY3Rpb24oaCx0KXtsZXQgZT0oZnVuY3Rpb24oKXtsZXQgbj1jcyhoKSxyPWZ1bmN0aW9uKCl7bGV0IGE9bi5yZWFkKCk7aWYoYT09LTEpdGhyb3ciZW9mIjtyZXR1cm4gYX0sbz0wLGk9e307Zm9yKDs7KXtsZXQgYT1uLnJlYWQoKTtpZihhPT0tMSlicmVhaztsZXQgbD1yKCksYz1yKCksdT1yKCksZj1TdHJpbmcuZnJvbUNoYXJDb2RlKGE8PDh8bCksZD1jPDw4fHU7aVtmXT1kLG8rPTF9aWYobyE9dCl0aHJvdyBvKyIgIT0gIit0O3JldHVybiBpfSkoKSxzPTYzO3JldHVybiBmdW5jdGlvbihuKXtsZXQgcj1bXTtmb3IobGV0IG89MDtvPG4ubGVuZ3RoO28rPTEpe2xldCBpPW4uY2hhckNvZGVBdChvKTtpZihpPDEyOClyLnB1c2goaSk7ZWxzZXtsZXQgYT1lW24uY2hhckF0KG8pXTt0eXBlb2YgYT09Im51bWJlciI/KGEmMjU1KT09YT9yLnB1c2goYSk6KHIucHVzaChhPj4+OCksci5wdXNoKGEmMjU1KSk6ci5wdXNoKHMpfX1yZXR1cm4gcn19O3ZhciAkPXtNT0RFX05VTUJFUjoxLE1PREVfQUxQSEFfTlVNOjIsTU9ERV84QklUX0JZVEU6NCxNT0RFX0tBTkpJOjh9LEl0PXtMOjEsTTowLFE6MyxIOjJ9LGN0PXtQQVRURVJOMDAwOjAsUEFUVEVSTjAwMToxLFBBVFRFUk4wMTA6MixQQVRURVJOMDExOjMsUEFUVEVSTjEwMDo0LFBBVFRFUk4xMDE6NSxQQVRURVJOMTEwOjYsUEFUVEVSTjExMTo3fSx1dD0oZnVuY3Rpb24oKXtsZXQgaD1bW10sWzYsMThdLFs2LDIyXSxbNiwyNl0sWzYsMzBdLFs2LDM0XSxbNiwyMiwzOF0sWzYsMjQsNDJdLFs2LDI2LDQ2XSxbNiwyOCw1MF0sWzYsMzAsNTRdLFs2LDMyLDU4XSxbNiwzNCw2Ml0sWzYsMjYsNDYsNjZdLFs2LDI2LDQ4LDcwXSxbNiwyNiw1MCw3NF0sWzYsMzAsNTQsNzhdLFs2LDMwLDU2LDgyXSxbNiwzMCw1OCw4Nl0sWzYsMzQsNjIsOTBdLFs2LDI4LDUwLDcyLDk0XSxbNiwyNiw1MCw3NCw5OF0sWzYsMzAsNTQsNzgsMTAyXSxbNiwyOCw1NCw4MCwxMDZdLFs2LDMyLDU4LDg0LDExMF0sWzYsMzAsNTgsODYsMTE0XSxbNiwzNCw2Miw5MCwxMThdLFs2LDI2LDUwLDc0LDk4LDEyMl0sWzYsMzAsNTQsNzgsMTAyLDEyNl0sWzYsMjYsNTIsNzgsMTA0LDEzMF0sWzYsMzAsNTYsODIsMTA4LDEzNF0sWzYsMzQsNjAsODYsMTEyLDEzOF0sWzYsMzAsNTgsODYsMTE0LDE0Ml0sWzYsMzQsNjIsOTAsMTE4LDE0Nl0sWzYsMzAsNTQsNzgsMTAyLDEyNiwxNTBdLFs2LDI0LDUwLDc2LDEwMiwxMjgsMTU0XSxbNiwyOCw1NCw4MCwxMDYsMTMyLDE1OF0sWzYsMzIsNTgsODQsMTEwLDEzNiwxNjJdLFs2LDI2LDU0LDgyLDExMCwxMzgsMTY2XSxbNiwzMCw1OCw4NiwxMTQsMTQyLDE3MF1dLHQ9MTMzNSxlPTc5NzMscz0yMTUyMixuPXt9LHI9ZnVuY3Rpb24obyl7bGV0IGk9MDtmb3IoO28hPTA7KWkrPTEsbz4+Pj0xO3JldHVybiBpfTtyZXR1cm4gbi5nZXRCQ0hUeXBlSW5mbz1mdW5jdGlvbihvKXtsZXQgaT1vPDwxMDtmb3IoO3IoaSktcih0KT49MDspaV49dDw8cihpKS1yKHQpO3JldHVybihvPDwxMHxpKV5zfSxuLmdldEJDSFR5cGVOdW1iZXI9ZnVuY3Rpb24obyl7bGV0IGk9bzw8MTI7Zm9yKDtyKGkpLXIoZSk+PTA7KWlePWU8PHIoaSktcihlKTtyZXR1cm4gbzw8MTJ8aX0sbi5nZXRQYXR0ZXJuUG9zaXRpb249ZnVuY3Rpb24obyl7cmV0dXJuIGhbby0xXX0sbi5nZXRNYXNrRnVuY3Rpb249ZnVuY3Rpb24obyl7c3dpdGNoKG8pe2Nhc2UgY3QuUEFUVEVSTjAwMDpyZXR1cm4gZnVuY3Rpb24oaSxhKXtyZXR1cm4oaSthKSUyPT0wfTtjYXNlIGN0LlBBVFRFUk4wMDE6cmV0dXJuIGZ1bmN0aW9uKGksYSl7cmV0dXJuIGklMj09MH07Y2FzZSBjdC5QQVRURVJOMDEwOnJldHVybiBmdW5jdGlvbihpLGEpe3JldHVybiBhJTM9PTB9O2Nhc2UgY3QuUEFUVEVSTjAxMTpyZXR1cm4gZnVuY3Rpb24oaSxhKXtyZXR1cm4oaSthKSUzPT0wfTtjYXNlIGN0LlBBVFRFUk4xMDA6cmV0dXJuIGZ1bmN0aW9uKGksYSl7cmV0dXJuKE1hdGguZmxvb3IoaS8yKStNYXRoLmZsb29yKGEvMykpJTI9PTB9O2Nhc2UgY3QuUEFUVEVSTjEwMTpyZXR1cm4gZnVuY3Rpb24oaSxhKXtyZXR1cm4gaSphJTIraSphJTM9PTB9O2Nhc2UgY3QuUEFUVEVSTjExMDpyZXR1cm4gZnVuY3Rpb24oaSxhKXtyZXR1cm4oaSphJTIraSphJTMpJTI9PTB9O2Nhc2UgY3QuUEFUVEVSTjExMTpyZXR1cm4gZnVuY3Rpb24oaSxhKXtyZXR1cm4oaSphJTMrKGkrYSklMiklMj09MH07ZGVmYXVsdDp0aHJvdyJiYWQgbWFza1BhdHRlcm46IitvfX0sbi5nZXRFcnJvckNvcnJlY3RQb2x5bm9taWFsPWZ1bmN0aW9uKG8pe2xldCBpPV90KFsxXSwwKTtmb3IobGV0IGE9MDthPG87YSs9MSlpPWkubXVsdGlwbHkoX3QoWzEsZnQuZ2V4cChhKV0sMCkpO3JldHVybiBpfSxuLmdldExlbmd0aEluQml0cz1mdW5jdGlvbihvLGkpe2lmKDE8PWkmJmk8MTApc3dpdGNoKG8pe2Nhc2UgJC5NT0RFX05VTUJFUjpyZXR1cm4gMTA7Y2FzZSAkLk1PREVfQUxQSEFfTlVNOnJldHVybiA5O2Nhc2UgJC5NT0RFXzhCSVRfQllURTpyZXR1cm4gODtjYXNlICQuTU9ERV9LQU5KSTpyZXR1cm4gODtkZWZhdWx0OnRocm93Im1vZGU6IitvfWVsc2UgaWYoaTwyNylzd2l0Y2gobyl7Y2FzZSAkLk1PREVfTlVNQkVSOnJldHVybiAxMjtjYXNlICQuTU9ERV9BTFBIQV9OVU06cmV0dXJuIDExO2Nhc2UgJC5NT0RFXzhCSVRfQllURTpyZXR1cm4gMTY7Y2FzZSAkLk1PREVfS0FOSkk6cmV0dXJuIDEwO2RlZmF1bHQ6dGhyb3cibW9kZToiK299ZWxzZSBpZihpPDQxKXN3aXRjaChvKXtjYXNlICQuTU9ERV9OVU1CRVI6cmV0dXJuIDE0O2Nhc2UgJC5NT0RFX0FMUEhBX05VTTpyZXR1cm4gMTM7Y2FzZSAkLk1PREVfOEJJVF9CWVRFOnJldHVybiAxNjtjYXNlICQuTU9ERV9LQU5KSTpyZXR1cm4gMTI7ZGVmYXVsdDp0aHJvdyJtb2RlOiIrb31lbHNlIHRocm93InR5cGU6IitpfSxuLmdldExvc3RQb2ludD1mdW5jdGlvbihvKXtsZXQgaT1vLmdldE1vZHVsZUNvdW50KCksYT0wO2ZvcihsZXQgdT0wO3U8aTt1Kz0xKWZvcihsZXQgZj0wO2Y8aTtmKz0xKXtsZXQgZD0wLHk9by5pc0RhcmsodSxmKTtmb3IobGV0IGI9LTE7Yjw9MTtiKz0xKWlmKCEodStiPDB8fGk8PXUrYikpZm9yKGxldCBIPS0xO0g8PTE7SCs9MSlmK0g8MHx8aTw9ZitIfHxiPT0wJiZIPT0wfHx5PT1vLmlzRGFyayh1K2IsZitIKSYmKGQrPTEpO2Q+NSYmKGErPTMrZC01KX1mb3IobGV0IHU9MDt1PGktMTt1Kz0xKWZvcihsZXQgZj0wO2Y8aS0xO2YrPTEpe2xldCBkPTA7by5pc0RhcmsodSxmKSYmKGQrPTEpLG8uaXNEYXJrKHUrMSxmKSYmKGQrPTEpLG8uaXNEYXJrKHUsZisxKSYmKGQrPTEpLG8uaXNEYXJrKHUrMSxmKzEpJiYoZCs9MSksKGQ9PTB8fGQ9PTQpJiYoYSs9Myl9Zm9yKGxldCB1PTA7dTxpO3UrPTEpZm9yKGxldCBmPTA7ZjxpLTY7Zis9MSlvLmlzRGFyayh1LGYpJiYhby5pc0RhcmsodSxmKzEpJiZvLmlzRGFyayh1LGYrMikmJm8uaXNEYXJrKHUsZiszKSYmby5pc0RhcmsodSxmKzQpJiYhby5pc0RhcmsodSxmKzUpJiZvLmlzRGFyayh1LGYrNikmJihhKz00MCk7Zm9yKGxldCB1PTA7dTxpO3UrPTEpZm9yKGxldCBmPTA7ZjxpLTY7Zis9MSlvLmlzRGFyayhmLHUpJiYhby5pc0RhcmsoZisxLHUpJiZvLmlzRGFyayhmKzIsdSkmJm8uaXNEYXJrKGYrMyx1KSYmby5pc0RhcmsoZis0LHUpJiYhby5pc0RhcmsoZis1LHUpJiZvLmlzRGFyayhmKzYsdSkmJihhKz00MCk7bGV0IGw9MDtmb3IobGV0IHU9MDt1PGk7dSs9MSlmb3IobGV0IGY9MDtmPGk7Zis9MSlvLmlzRGFyayhmLHUpJiYobCs9MSk7bGV0IGM9TWF0aC5hYnMoMTAwKmwvaS9pLTUwKS81O3JldHVybiBhKz1jKjEwLGF9LG59KSgpLGZ0PShmdW5jdGlvbigpe2xldCBoPW5ldyBBcnJheSgyNTYpLHQ9bmV3IEFycmF5KDI1Nik7Zm9yKGxldCBzPTA7czw4O3MrPTEpaFtzXT0xPDxzO2ZvcihsZXQgcz04O3M8MjU2O3MrPTEpaFtzXT1oW3MtNF1eaFtzLTVdXmhbcy02XV5oW3MtOF07Zm9yKGxldCBzPTA7czwyNTU7cys9MSl0W2hbc11dPXM7bGV0IGU9e307cmV0dXJuIGUuZ2xvZz1mdW5jdGlvbihzKXtpZihzPDEpdGhyb3ciZ2xvZygiK3MrIikiO3JldHVybiB0W3NdfSxlLmdleHA9ZnVuY3Rpb24ocyl7Zm9yKDtzPDA7KXMrPTI1NTtmb3IoO3M+PTI1Njspcy09MjU1O3JldHVybiBoW3NdfSxlfSkoKSxfdD1mdW5jdGlvbihoLHQpe2lmKHR5cGVvZiBoLmxlbmd0aD4idSIpdGhyb3cgaC5sZW5ndGgrIi8iK3Q7bGV0IGU9KGZ1bmN0aW9uKCl7bGV0IG49MDtmb3IoO248aC5sZW5ndGgmJmhbbl09PTA7KW4rPTE7bGV0IHI9bmV3IEFycmF5KGgubGVuZ3RoLW4rdCk7Zm9yKGxldCBvPTA7bzxoLmxlbmd0aC1uO28rPTEpcltvXT1oW28rbl07cmV0dXJuIHJ9KSgpLHM9e307cmV0dXJuIHMuZ2V0QXQ9ZnVuY3Rpb24obil7cmV0dXJuIGVbbl19LHMuZ2V0TGVuZ3RoPWZ1bmN0aW9uKCl7cmV0dXJuIGUubGVuZ3RofSxzLm11bHRpcGx5PWZ1bmN0aW9uKG4pe2xldCByPW5ldyBBcnJheShzLmdldExlbmd0aCgpK24uZ2V0TGVuZ3RoKCktMSk7Zm9yKGxldCBvPTA7bzxzLmdldExlbmd0aCgpO28rPTEpZm9yKGxldCBpPTA7aTxuLmdldExlbmd0aCgpO2krPTEpcltvK2ldXj1mdC5nZXhwKGZ0Lmdsb2cocy5nZXRBdChvKSkrZnQuZ2xvZyhuLmdldEF0KGkpKSk7cmV0dXJuIF90KHIsMCl9LHMubW9kPWZ1bmN0aW9uKG4pe2lmKHMuZ2V0TGVuZ3RoKCktbi5nZXRMZW5ndGgoKTwwKXJldHVybiBzO2xldCByPWZ0Lmdsb2cocy5nZXRBdCgwKSktZnQuZ2xvZyhuLmdldEF0KDApKSxvPW5ldyBBcnJheShzLmdldExlbmd0aCgpKTtmb3IobGV0IGk9MDtpPHMuZ2V0TGVuZ3RoKCk7aSs9MSlvW2ldPXMuZ2V0QXQoaSk7Zm9yKGxldCBpPTA7aTxuLmdldExlbmd0aCgpO2krPTEpb1tpXV49ZnQuZ2V4cChmdC5nbG9nKG4uZ2V0QXQoaSkpK3IpO3JldHVybiBfdChvLDApLm1vZChuKX0sc30sYmU9KGZ1bmN0aW9uKCl7bGV0IGg9W1sxLDI2LDE5XSxbMSwyNiwxNl0sWzEsMjYsMTNdLFsxLDI2LDldLFsxLDQ0LDM0XSxbMSw0NCwyOF0sWzEsNDQsMjJdLFsxLDQ0LDE2XSxbMSw3MCw1NV0sWzEsNzAsNDRdLFsyLDM1LDE3XSxbMiwzNSwxM10sWzEsMTAwLDgwXSxbMiw1MCwzMl0sWzIsNTAsMjRdLFs0LDI1LDldLFsxLDEzNCwxMDhdLFsyLDY3LDQzXSxbMiwzMywxNSwyLDM0LDE2XSxbMiwzMywxMSwyLDM0LDEyXSxbMiw4Niw2OF0sWzQsNDMsMjddLFs0LDQzLDE5XSxbNCw0MywxNV0sWzIsOTgsNzhdLFs0LDQ5LDMxXSxbMiwzMiwxNCw0LDMzLDE1XSxbNCwzOSwxMywxLDQwLDE0XSxbMiwxMjEsOTddLFsyLDYwLDM4LDIsNjEsMzldLFs0LDQwLDE4LDIsNDEsMTldLFs0LDQwLDE0LDIsNDEsMTVdLFsyLDE0NiwxMTZdLFszLDU4LDM2LDIsNTksMzddLFs0LDM2LDE2LDQsMzcsMTddLFs0LDM2LDEyLDQsMzcsMTNdLFsyLDg2LDY4LDIsODcsNjldLFs0LDY5LDQzLDEsNzAsNDRdLFs2LDQzLDE5LDIsNDQsMjBdLFs2LDQzLDE1LDIsNDQsMTZdLFs0LDEwMSw4MV0sWzEsODAsNTAsNCw4MSw1MV0sWzQsNTAsMjIsNCw1MSwyM10sWzMsMzYsMTIsOCwzNywxM10sWzIsMTE2LDkyLDIsMTE3LDkzXSxbNiw1OCwzNiwyLDU5LDM3XSxbNCw0NiwyMCw2LDQ3LDIxXSxbNyw0MiwxNCw0LDQzLDE1XSxbNCwxMzMsMTA3XSxbOCw1OSwzNywxLDYwLDM4XSxbOCw0NCwyMCw0LDQ1LDIxXSxbMTIsMzMsMTEsNCwzNCwxMl0sWzMsMTQ1LDExNSwxLDE0NiwxMTZdLFs0LDY0LDQwLDUsNjUsNDFdLFsxMSwzNiwxNiw1LDM3LDE3XSxbMTEsMzYsMTIsNSwzNywxM10sWzUsMTA5LDg3LDEsMTEwLDg4XSxbNSw2NSw0MSw1LDY2LDQyXSxbNSw1NCwyNCw3LDU1LDI1XSxbMTEsMzYsMTIsNywzNywxM10sWzUsMTIyLDk4LDEsMTIzLDk5XSxbNyw3Myw0NSwzLDc0LDQ2XSxbMTUsNDMsMTksMiw0NCwyMF0sWzMsNDUsMTUsMTMsNDYsMTZdLFsxLDEzNSwxMDcsNSwxMzYsMTA4XSxbMTAsNzQsNDYsMSw3NSw0N10sWzEsNTAsMjIsMTUsNTEsMjNdLFsyLDQyLDE0LDE3LDQzLDE1XSxbNSwxNTAsMTIwLDEsMTUxLDEyMV0sWzksNjksNDMsNCw3MCw0NF0sWzE3LDUwLDIyLDEsNTEsMjNdLFsyLDQyLDE0LDE5LDQzLDE1XSxbMywxNDEsMTEzLDQsMTQyLDExNF0sWzMsNzAsNDQsMTEsNzEsNDVdLFsxNyw0NywyMSw0LDQ4LDIyXSxbOSwzOSwxMywxNiw0MCwxNF0sWzMsMTM1LDEwNyw1LDEzNiwxMDhdLFszLDY3LDQxLDEzLDY4LDQyXSxbMTUsNTQsMjQsNSw1NSwyNV0sWzE1LDQzLDE1LDEwLDQ0LDE2XSxbNCwxNDQsMTE2LDQsMTQ1LDExN10sWzE3LDY4LDQyXSxbMTcsNTAsMjIsNiw1MSwyM10sWzE5LDQ2LDE2LDYsNDcsMTddLFsyLDEzOSwxMTEsNywxNDAsMTEyXSxbMTcsNzQsNDZdLFs3LDU0LDI0LDE2LDU1LDI1XSxbMzQsMzcsMTNdLFs0LDE1MSwxMjEsNSwxNTIsMTIyXSxbNCw3NSw0NywxNCw3Niw0OF0sWzExLDU0LDI0LDE0LDU1LDI1XSxbMTYsNDUsMTUsMTQsNDYsMTZdLFs2LDE0NywxMTcsNCwxNDgsMTE4XSxbNiw3Myw0NSwxNCw3NCw0Nl0sWzExLDU0LDI0LDE2LDU1LDI1XSxbMzAsNDYsMTYsMiw0NywxN10sWzgsMTMyLDEwNiw0LDEzMywxMDddLFs4LDc1LDQ3LDEzLDc2LDQ4XSxbNyw1NCwyNCwyMiw1NSwyNV0sWzIyLDQ1LDE1LDEzLDQ2LDE2XSxbMTAsMTQyLDExNCwyLDE0MywxMTVdLFsxOSw3NCw0Niw0LDc1LDQ3XSxbMjgsNTAsMjIsNiw1MSwyM10sWzMzLDQ2LDE2LDQsNDcsMTddLFs4LDE1MiwxMjIsNCwxNTMsMTIzXSxbMjIsNzMsNDUsMyw3NCw0Nl0sWzgsNTMsMjMsMjYsNTQsMjRdLFsxMiw0NSwxNSwyOCw0NiwxNl0sWzMsMTQ3LDExNywxMCwxNDgsMTE4XSxbMyw3Myw0NSwyMyw3NCw0Nl0sWzQsNTQsMjQsMzEsNTUsMjVdLFsxMSw0NSwxNSwzMSw0NiwxNl0sWzcsMTQ2LDExNiw3LDE0NywxMTddLFsyMSw3Myw0NSw3LDc0LDQ2XSxbMSw1MywyMywzNyw1NCwyNF0sWzE5LDQ1LDE1LDI2LDQ2LDE2XSxbNSwxNDUsMTE1LDEwLDE0NiwxMTZdLFsxOSw3NSw0NywxMCw3Niw0OF0sWzE1LDU0LDI0LDI1LDU1LDI1XSxbMjMsNDUsMTUsMjUsNDYsMTZdLFsxMywxNDUsMTE1LDMsMTQ2LDExNl0sWzIsNzQsNDYsMjksNzUsNDddLFs0Miw1NCwyNCwxLDU1LDI1XSxbMjMsNDUsMTUsMjgsNDYsMTZdLFsxNywxNDUsMTE1XSxbMTAsNzQsNDYsMjMsNzUsNDddLFsxMCw1NCwyNCwzNSw1NSwyNV0sWzE5LDQ1LDE1LDM1LDQ2LDE2XSxbMTcsMTQ1LDExNSwxLDE0NiwxMTZdLFsxNCw3NCw0NiwyMSw3NSw0N10sWzI5LDU0LDI0LDE5LDU1LDI1XSxbMTEsNDUsMTUsNDYsNDYsMTZdLFsxMywxNDUsMTE1LDYsMTQ2LDExNl0sWzE0LDc0LDQ2LDIzLDc1LDQ3XSxbNDQsNTQsMjQsNyw1NSwyNV0sWzU5LDQ2LDE2LDEsNDcsMTddLFsxMiwxNTEsMTIxLDcsMTUyLDEyMl0sWzEyLDc1LDQ3LDI2LDc2LDQ4XSxbMzksNTQsMjQsMTQsNTUsMjVdLFsyMiw0NSwxNSw0MSw0NiwxNl0sWzYsMTUxLDEyMSwxNCwxNTIsMTIyXSxbNiw3NSw0NywzNCw3Niw0OF0sWzQ2LDU0LDI0LDEwLDU1LDI1XSxbMiw0NSwxNSw2NCw0NiwxNl0sWzE3LDE1MiwxMjIsNCwxNTMsMTIzXSxbMjksNzQsNDYsMTQsNzUsNDddLFs0OSw1NCwyNCwxMCw1NSwyNV0sWzI0LDQ1LDE1LDQ2LDQ2LDE2XSxbNCwxNTIsMTIyLDE4LDE1MywxMjNdLFsxMyw3NCw0NiwzMiw3NSw0N10sWzQ4LDU0LDI0LDE0LDU1LDI1XSxbNDIsNDUsMTUsMzIsNDYsMTZdLFsyMCwxNDcsMTE3LDQsMTQ4LDExOF0sWzQwLDc1LDQ3LDcsNzYsNDhdLFs0Myw1NCwyNCwyMiw1NSwyNV0sWzEwLDQ1LDE1LDY3LDQ2LDE2XSxbMTksMTQ4LDExOCw2LDE0OSwxMTldLFsxOCw3NSw0NywzMSw3Niw0OF0sWzM0LDU0LDI0LDM0LDU1LDI1XSxbMjAsNDUsMTUsNjEsNDYsMTZdXSx0PWZ1bmN0aW9uKG4scil7bGV0IG89e307cmV0dXJuIG8udG90YWxDb3VudD1uLG8uZGF0YUNvdW50PXIsb30sZT17fSxzPWZ1bmN0aW9uKG4scil7c3dpdGNoKHIpe2Nhc2UgSXQuTDpyZXR1cm4gaFsobi0xKSo0KzBdO2Nhc2UgSXQuTTpyZXR1cm4gaFsobi0xKSo0KzFdO2Nhc2UgSXQuUTpyZXR1cm4gaFsobi0xKSo0KzJdO2Nhc2UgSXQuSDpyZXR1cm4gaFsobi0xKSo0KzNdO2RlZmF1bHQ6cmV0dXJufX07cmV0dXJuIGUuZ2V0UlNCbG9ja3M9ZnVuY3Rpb24obixyKXtsZXQgbz1zKG4scik7aWYodHlwZW9mIG8+InUiKXRocm93ImJhZCBycyBibG9jayBAIHR5cGVOdW1iZXI6IituKyIvZXJyb3JDb3JyZWN0aW9uTGV2ZWw6IityO2xldCBpPW8ubGVuZ3RoLzMsYT1bXTtmb3IobGV0IGw9MDtsPGk7bCs9MSl7bGV0IGM9b1tsKjMrMF0sdT1vW2wqMysxXSxmPW9bbCozKzJdO2ZvcihsZXQgZD0wO2Q8YztkKz0xKWEucHVzaCh0KHUsZikpfXJldHVybiBhfSxlfSkoKSx3ZT1mdW5jdGlvbigpe2xldCBoPVtdLHQ9MCxlPXt9O3JldHVybiBlLmdldEJ1ZmZlcj1mdW5jdGlvbigpe3JldHVybiBofSxlLmdldEF0PWZ1bmN0aW9uKHMpe2xldCBuPU1hdGguZmxvb3Iocy84KTtyZXR1cm4oaFtuXT4+PjctcyU4JjEpPT0xfSxlLnB1dD1mdW5jdGlvbihzLG4pe2ZvcihsZXQgcj0wO3I8bjtyKz0xKWUucHV0Qml0KChzPj4+bi1yLTEmMSk9PTEpfSxlLmdldExlbmd0aEluQml0cz1mdW5jdGlvbigpe3JldHVybiB0fSxlLnB1dEJpdD1mdW5jdGlvbihzKXtsZXQgbj1NYXRoLmZsb29yKHQvOCk7aC5sZW5ndGg8PW4mJmgucHVzaCgwKSxzJiYoaFtuXXw9MTI4Pj4+dCU4KSx0Kz0xfSxlfSxvcz1mdW5jdGlvbihoKXtsZXQgdD0kLk1PREVfTlVNQkVSLGU9aCxzPXt9O3MuZ2V0TW9kZT1mdW5jdGlvbigpe3JldHVybiB0fSxzLmdldExlbmd0aD1mdW5jdGlvbihvKXtyZXR1cm4gZS5sZW5ndGh9LHMud3JpdGU9ZnVuY3Rpb24obyl7bGV0IGk9ZSxhPTA7Zm9yKDthKzI8aS5sZW5ndGg7KW8ucHV0KG4oaS5zdWJzdHJpbmcoYSxhKzMpKSwxMCksYSs9MzthPGkubGVuZ3RoJiYoaS5sZW5ndGgtYT09MT9vLnB1dChuKGkuc3Vic3RyaW5nKGEsYSsxKSksNCk6aS5sZW5ndGgtYT09MiYmby5wdXQobihpLnN1YnN0cmluZyhhLGErMikpLDcpKX07bGV0IG49ZnVuY3Rpb24obyl7bGV0IGk9MDtmb3IobGV0IGE9MDthPG8ubGVuZ3RoO2ErPTEpaT1pKjEwK3Ioby5jaGFyQXQoYSkpO3JldHVybiBpfSxyPWZ1bmN0aW9uKG8pe2lmKCIwIjw9byYmbzw9IjkiKXJldHVybiBvLmNoYXJDb2RlQXQoMCktNDg7dGhyb3ciaWxsZWdhbCBjaGFyIDoiK299O3JldHVybiBzfSxycz1mdW5jdGlvbihoKXtsZXQgdD0kLk1PREVfQUxQSEFfTlVNLGU9aCxzPXt9O3MuZ2V0TW9kZT1mdW5jdGlvbigpe3JldHVybiB0fSxzLmdldExlbmd0aD1mdW5jdGlvbihyKXtyZXR1cm4gZS5sZW5ndGh9LHMud3JpdGU9ZnVuY3Rpb24ocil7bGV0IG89ZSxpPTA7Zm9yKDtpKzE8by5sZW5ndGg7KXIucHV0KG4oby5jaGFyQXQoaSkpKjQ1K24oby5jaGFyQXQoaSsxKSksMTEpLGkrPTI7aTxvLmxlbmd0aCYmci5wdXQobihvLmNoYXJBdChpKSksNil9O2xldCBuPWZ1bmN0aW9uKHIpe2lmKCIwIjw9ciYmcjw9IjkiKXJldHVybiByLmNoYXJDb2RlQXQoMCktNDg7aWYoIkEiPD1yJiZyPD0iWiIpcmV0dXJuIHIuY2hhckNvZGVBdCgwKS02NSsxMDtzd2l0Y2gocil7Y2FzZSIgIjpyZXR1cm4gMzY7Y2FzZSIkIjpyZXR1cm4gMzc7Y2FzZSIlIjpyZXR1cm4gMzg7Y2FzZSIqIjpyZXR1cm4gMzk7Y2FzZSIrIjpyZXR1cm4gNDA7Y2FzZSItIjpyZXR1cm4gNDE7Y2FzZSIuIjpyZXR1cm4gNDI7Y2FzZSIvIjpyZXR1cm4gNDM7Y2FzZSI6IjpyZXR1cm4gNDQ7ZGVmYXVsdDp0aHJvdyJpbGxlZ2FsIGNoYXIgOiIrcn19O3JldHVybiBzfSxhcz1mdW5jdGlvbihoKXtsZXQgdD0kLk1PREVfOEJJVF9CWVRFLGU9aCxzPWt0LnN0cmluZ1RvQnl0ZXMoaCksbj17fTtyZXR1cm4gbi5nZXRNb2RlPWZ1bmN0aW9uKCl7cmV0dXJuIHR9LG4uZ2V0TGVuZ3RoPWZ1bmN0aW9uKHIpe3JldHVybiBzLmxlbmd0aH0sbi53cml0ZT1mdW5jdGlvbihyKXtmb3IobGV0IG89MDtvPHMubGVuZ3RoO28rPTEpci5wdXQoc1tvXSw4KX0sbn0saHM9ZnVuY3Rpb24oaCl7bGV0IHQ9JC5NT0RFX0tBTkpJLGU9aCxzPWt0LnN0cmluZ1RvQnl0ZXM7KGZ1bmN0aW9uKG8saSl7bGV0IGE9cyhvKTtpZihhLmxlbmd0aCE9Mnx8KGFbMF08PDh8YVsxXSkhPWkpdGhyb3cic2ppcyBub3Qgc3VwcG9ydGVkLiJ9KSgiXHU1M0NCIiwzODcyNik7bGV0IG49cyhoKSxyPXt9O3JldHVybiByLmdldE1vZGU9ZnVuY3Rpb24oKXtyZXR1cm4gdH0sci5nZXRMZW5ndGg9ZnVuY3Rpb24obyl7cmV0dXJufn4obi5sZW5ndGgvMil9LHIud3JpdGU9ZnVuY3Rpb24obyl7bGV0IGk9bixhPTA7Zm9yKDthKzE8aS5sZW5ndGg7KXtsZXQgbD0oMjU1JmlbYV0pPDw4fDI1NSZpW2ErMV07aWYoMzMwODg8PWwmJmw8PTQwOTU2KWwtPTMzMDg4O2Vsc2UgaWYoNTc0MDg8PWwmJmw8PTYwMzUxKWwtPTQ5NDcyO2Vsc2UgdGhyb3ciaWxsZWdhbCBjaGFyIGF0ICIrKGErMSkrIi8iK2w7bD0obD4+PjgmMjU1KSoxOTIrKGwmMjU1KSxvLnB1dChsLDEzKSxhKz0yfWlmKGE8aS5sZW5ndGgpdGhyb3ciaWxsZWdhbCBjaGFyIGF0ICIrKGErMSl9LHJ9LE1lPWZ1bmN0aW9uKCl7bGV0IGg9W10sdD17fTtyZXR1cm4gdC53cml0ZUJ5dGU9ZnVuY3Rpb24oZSl7aC5wdXNoKGUmMjU1KX0sdC53cml0ZVNob3J0PWZ1bmN0aW9uKGUpe3Qud3JpdGVCeXRlKGUpLHQud3JpdGVCeXRlKGU+Pj44KX0sdC53cml0ZUJ5dGVzPWZ1bmN0aW9uKGUscyxuKXtzPXN8fDAsbj1ufHxlLmxlbmd0aDtmb3IobGV0IHI9MDtyPG47cis9MSl0LndyaXRlQnl0ZShlW3Irc10pfSx0LndyaXRlU3RyaW5nPWZ1bmN0aW9uKGUpe2ZvcihsZXQgcz0wO3M8ZS5sZW5ndGg7cys9MSl0LndyaXRlQnl0ZShlLmNoYXJDb2RlQXQocykpfSx0LnRvQnl0ZUFycmF5PWZ1bmN0aW9uKCl7cmV0dXJuIGh9LHQudG9TdHJpbmc9ZnVuY3Rpb24oKXtsZXQgZT0iIjtlKz0iWyI7Zm9yKGxldCBzPTA7czxoLmxlbmd0aDtzKz0xKXM+MCYmKGUrPSIsIiksZSs9aFtzXTtyZXR1cm4gZSs9Il0iLGV9LHR9LGxzPWZ1bmN0aW9uKCl7bGV0IGg9MCx0PTAsZT0wLHM9IiIsbj17fSxyPWZ1bmN0aW9uKGkpe3MrPVN0cmluZy5mcm9tQ2hhckNvZGUobyhpJjYzKSl9LG89ZnVuY3Rpb24oaSl7aWYoaTwwKXRocm93Im46IitpO2lmKGk8MjYpcmV0dXJuIDY1K2k7aWYoaTw1MilyZXR1cm4gOTcrKGktMjYpO2lmKGk8NjIpcmV0dXJuIDQ4KyhpLTUyKTtpZihpPT02MilyZXR1cm4gNDM7aWYoaT09NjMpcmV0dXJuIDQ3O3Rocm93Im46IitpfTtyZXR1cm4gbi53cml0ZUJ5dGU9ZnVuY3Rpb24oaSl7Zm9yKGg9aDw8OHxpJjI1NSx0Kz04LGUrPTE7dD49NjspcihoPj4+dC02KSx0LT02fSxuLmZsdXNoPWZ1bmN0aW9uKCl7aWYodD4wJiYocihoPDw2LXQpLGg9MCx0PTApLGUlMyE9MCl7bGV0IGk9My1lJTM7Zm9yKGxldCBhPTA7YTxpO2ErPTEpcys9Ij0ifX0sbi50b1N0cmluZz1mdW5jdGlvbigpe3JldHVybiBzfSxufSxjcz1mdW5jdGlvbihoKXtsZXQgdD1oLGU9MCxzPTAsbj0wLHI9e307ci5yZWFkPWZ1bmN0aW9uKCl7Zm9yKDtuPDg7KXtpZihlPj10Lmxlbmd0aCl7aWYobj09MClyZXR1cm4tMTt0aHJvdyJ1bmV4cGVjdGVkIGVuZCBvZiBmaWxlLi8iK259bGV0IGE9dC5jaGFyQXQoZSk7aWYoZSs9MSxhPT0iPSIpcmV0dXJuIG49MCwtMTtpZihhLm1hdGNoKC9eXHMkLykpY29udGludWU7cz1zPDw2fG8oYS5jaGFyQ29kZUF0KDApKSxuKz02fWxldCBpPXM+Pj5uLTgmMjU1O3JldHVybiBuLT04LGl9O2xldCBvPWZ1bmN0aW9uKGkpe2lmKDY1PD1pJiZpPD05MClyZXR1cm4gaS02NTtpZig5Nzw9aSYmaTw9MTIyKXJldHVybiBpLTk3KzI2O2lmKDQ4PD1pJiZpPD01NylyZXR1cm4gaS00OCs1MjtpZihpPT00MylyZXR1cm4gNjI7aWYoaT09NDcpcmV0dXJuIDYzO3Rocm93ImM6IitpfTtyZXR1cm4gcn0sdXM9ZnVuY3Rpb24oaCx0KXtsZXQgZT1oLHM9dCxuPW5ldyBBcnJheShoKnQpLHI9e307ci5zZXRQaXhlbD1mdW5jdGlvbihsLGMsdSl7bltjKmUrbF09dX0sci53cml0ZT1mdW5jdGlvbihsKXtsLndyaXRlU3RyaW5nKCJHSUY4N2EiKSxsLndyaXRlU2hvcnQoZSksbC53cml0ZVNob3J0KHMpLGwud3JpdGVCeXRlKDEyOCksbC53cml0ZUJ5dGUoMCksbC53cml0ZUJ5dGUoMCksbC53cml0ZUJ5dGUoMCksbC53cml0ZUJ5dGUoMCksbC53cml0ZUJ5dGUoMCksbC53cml0ZUJ5dGUoMjU1KSxsLndyaXRlQnl0ZSgyNTUpLGwud3JpdGVCeXRlKDI1NSksbC53cml0ZVN0cmluZygiLCIpLGwud3JpdGVTaG9ydCgwKSxsLndyaXRlU2hvcnQoMCksbC53cml0ZVNob3J0KGUpLGwud3JpdGVTaG9ydChzKSxsLndyaXRlQnl0ZSgwKTtsZXQgYz0yLHU9aShjKTtsLndyaXRlQnl0ZShjKTtsZXQgZj0wO2Zvcig7dS5sZW5ndGgtZj4yNTU7KWwud3JpdGVCeXRlKDI1NSksbC53cml0ZUJ5dGVzKHUsZiwyNTUpLGYrPTI1NTtsLndyaXRlQnl0ZSh1Lmxlbmd0aC1mKSxsLndyaXRlQnl0ZXModSxmLHUubGVuZ3RoLWYpLGwud3JpdGVCeXRlKDApLGwud3JpdGVTdHJpbmcoIjsiKX07bGV0IG89ZnVuY3Rpb24obCl7bGV0IGM9bCx1PTAsZj0wLGQ9e307cmV0dXJuIGQud3JpdGU9ZnVuY3Rpb24oeSxiKXtpZih5Pj4+Yil0aHJvdyJsZW5ndGggb3ZlciI7Zm9yKDt1K2I+PTg7KWMud3JpdGVCeXRlKDI1NSYoeTw8dXxmKSksYi09OC11LHk+Pj49OC11LGY9MCx1PTA7Zj15PDx1fGYsdT11K2J9LGQuZmx1c2g9ZnVuY3Rpb24oKXt1PjAmJmMud3JpdGVCeXRlKGYpfSxkfSxpPWZ1bmN0aW9uKGwpe2xldCBjPTE8PGwsdT0oMTw8bCkrMSxmPWwrMSxkPWEoKTtmb3IobGV0IEk9MDtJPGM7SSs9MSlkLmFkZChTdHJpbmcuZnJvbUNoYXJDb2RlKEkpKTtkLmFkZChTdHJpbmcuZnJvbUNoYXJDb2RlKGMpKSxkLmFkZChTdHJpbmcuZnJvbUNoYXJDb2RlKHUpKTtsZXQgeT1NZSgpLGI9byh5KTtiLndyaXRlKGMsZik7bGV0IEg9MCx2PVN0cmluZy5mcm9tQ2hhckNvZGUobltIXSk7Zm9yKEgrPTE7SDxuLmxlbmd0aDspe2xldCBJPVN0cmluZy5mcm9tQ2hhckNvZGUobltIXSk7SCs9MSxkLmNvbnRhaW5zKHYrSSk/dj12K0k6KGIud3JpdGUoZC5pbmRleE9mKHYpLGYpLGQuc2l6ZSgpPDQwOTUmJihkLnNpemUoKT09MTw8ZiYmKGYrPTEpLGQuYWRkKHYrSSkpLHY9SSl9cmV0dXJuIGIud3JpdGUoZC5pbmRleE9mKHYpLGYpLGIud3JpdGUodSxmKSxiLmZsdXNoKCkseS50b0J5dGVBcnJheSgpfSxhPWZ1bmN0aW9uKCl7bGV0IGw9e30sYz0wLHU9e307cmV0dXJuIHUuYWRkPWZ1bmN0aW9uKGYpe2lmKHUuY29udGFpbnMoZikpdGhyb3ciZHVwIGtleToiK2Y7bFtmXT1jLGMrPTF9LHUuc2l6ZT1mdW5jdGlvbigpe3JldHVybiBjfSx1LmluZGV4T2Y9ZnVuY3Rpb24oZil7cmV0dXJuIGxbZl19LHUuY29udGFpbnM9ZnVuY3Rpb24oZil7cmV0dXJuIHR5cGVvZiBsW2ZdPCJ1In0sdX07cmV0dXJuIHJ9LGZzPWZ1bmN0aW9uKGgsdCxlKXtsZXQgcz11cyhoLHQpO2ZvcihsZXQgaT0wO2k8dDtpKz0xKWZvcihsZXQgYT0wO2E8aDthKz0xKXMuc2V0UGl4ZWwoYSxpLGUoYSxpKSk7bGV0IG49TWUoKTtzLndyaXRlKG4pO2xldCByPWxzKCksbz1uLnRvQnl0ZUFycmF5KCk7Zm9yKGxldCBpPTA7aTxvLmxlbmd0aDtpKz0xKXIud3JpdGVCeXRlKG9baV0pO3JldHVybiByLmZsdXNoKCksImRhdGE6aW1hZ2UvZ2lmO2Jhc2U2NCwiK3J9LGtlPWt0LHFzPWt0LnN0cmluZ1RvQnl0ZXM7dmFyIGRzPShoLHQ9NDI5NDk2NzI5NSxlPTc5NzY0OTE5KT0+e2xldCBzPW5ldyBJbnQzMkFycmF5KDI1NiksbixyLG8saT10O2ZvcihuPTA7bjwyNTY7bisrKXtmb3Iobz1uPDwyNCxyPTg7cj4wOy0tcilvPTIxNDc0ODM2NDgmbz9vPDwxXmU6bzw8MTtzW25dPW99Zm9yKG49MDtuPGgubGVuZ3RoO24rKylpPWk8PDhec1syNTUmKGk+PjI0Xmhbbl0pXTtyZXR1cm4gaX07dmFyIGllPShoLHQ9ZHMpPT57bGV0IGU9SD0+bmV3IFVpbnQ4QXJyYXkoSC5sZW5ndGgvMikubWFwKCgodixJKT0+cGFyc2VJbnQoSC5zdWJzdHJpbmcoMipJLDIqKEkrMSkpLDE2KSkpLHM9SD0+ZShIKVswXSxuPW5ldyBNYXA7Wyw4MzY0LCw4MjE4LDQwMiw4MjIyLDgyMzAsODIyNCw4MjI1LDcxMCw4MjQwLDM1Miw4MjQ5LDMzOCwsMzgxLCwsODIxNiw4MjE3LDgyMjAsODIyMSw4MjI2LDgyMTEsODIxMiw3MzIsODQ4MiwzNTMsODI1MCwzMzksLDM4MiwzNzZdLmZvckVhY2goKChILHYpPT5uLnNldChILHYpKSk7bGV0IHI9bmV3IFVpbnQ4QXJyYXkoaC5sZW5ndGgpLG8saSxhLGw9ITEsYz0wLHU9NDIsZj1oLmxlbmd0aD4xMyYmaC5zdWJzdHJpbmcoMCw5KT09PSJkeW5FbmNvZGUiLGQ9MDtmJiYoZD0xMSxpPXMoaC5zdWJzdHJpbmcoOSxkKSksaTw9MSYmKGQrPTIsdT1zKGguc3Vic3RyaW5nKDExLGQpKSksaT09PTEmJihkKz04LGE9KEg9Pm5ldyBEYXRhVmlldyhlKEgpLmJ1ZmZlcikuZ2V0SW50MzIoMCwhMCkpKGguc3Vic3RyaW5nKDEzLGQpKSkpO2xldCB5PTI1Ni11O2ZvcihsZXQgSD1kO0g8aC5sZW5ndGg7SCsrKWlmKG89aC5jaGFyQ29kZUF0KEgpLG8hPT02MXx8bCl7aWYobz09PTkyJiZIPGgubGVuZ3RoLTUmJmYpe2xldCB2PWguY2hhckNvZGVBdChIKzEpO3YhPT0xMTcmJnYhPT04NXx8KG89cGFyc2VJbnQoaC5zdWJzdHJpbmcoSCsyLEgrNiksMTYpLEgrPTUpfWlmKG8+MjU1KXtsZXQgdj1uLmdldChvKTt2JiYobz12KzEyNyl9bCYmKGw9ITEsby09NjQpLHJbYysrXT1vPHUmJm8+MD9vK3k6by11fWVsc2UgbD0hMDtsZXQgYj1yLnN1YmFycmF5KDAsYyk7aWYoZiYmaT09PTEpe2xldCBIPXQoYik7aWYoSCE9PWEpe2xldCB2PSJEZWNvZGUgZmFpbGVkIGNyYzMyIHZhbGlkYXRpb24iO3Rocm93IGNvbnNvbGUuZXJyb3IoImBzaW1wbGUteWVuY2BcbiIsditgCmAsIkV4cGVjdGVkOiAiK2ErIjsgR290OiAiK0grYApgLCJWaXNpdCBodHRwczovL2dpdGh1Yi5jb20vZXNoYXovc2ltcGxlLXllbmMgZm9yIG1vcmUgaW5mb3JtYXRpb24iKSxFcnJvcih2KX19cmV0dXJuIGJ9O2Z1bmN0aW9uIFcoKXtsZXQgaD1VaW50OEFycmF5LHQ9RmxvYXQzMkFycmF5O1cubW9kdWxlc3x8T2JqZWN0LmRlZmluZVByb3BlcnRpZXMoVyx7bW9kdWxlczp7dmFsdWU6bmV3IFdlYWtNYXB9LHNldE1vZHVsZTp7dmFsdWUoZSxzKXtXLm1vZHVsZXMuc2V0KGUsUHJvbWlzZS5yZXNvbHZlKHMpKX19LGdldE1vZHVsZTp7dmFsdWUoZSxzKXtsZXQgbj1XLm1vZHVsZXMuZ2V0KGUpO3JldHVybiBufHwocz9uPVdlYkFzc2VtYmx5LmNvbXBpbGUoaWUocykpOihzPWUud2FzbSxuPVcuaW5mbGF0ZUR5bkVuY29kZVN0cmluZyhzKS50aGVuKHI9PldlYkFzc2VtYmx5LmNvbXBpbGUocikpKSxXLm1vZHVsZXMuc2V0KGUsbikpLG59fSxjb25jYXRGbG9hdDMyOnt2YWx1ZShlLHMpe2xldCBuPW5ldyB0KHMpLHI9MCxvPTA7Zm9yKDtyPGUubGVuZ3RoOyluLnNldChlW3JdLG8pLG8rPWVbcisrXS5sZW5ndGg7cmV0dXJuIG59fSxnZXREZWNvZGVkQXVkaW86e3ZhbHVlOihlLHMsbixyLG8pPT4oe2Vycm9yczplLGNoYW5uZWxEYXRhOnMsc2FtcGxlc0RlY29kZWQ6bixzYW1wbGVSYXRlOnIsYml0RGVwdGg6b30pfSxnZXREZWNvZGVkQXVkaW9NdWx0aUNoYW5uZWw6e3ZhbHVlKGUscyxuLHIsbyxpKXtsZXQgYT1bXSxsLGM7Zm9yKGw9MDtsPG47bCsrKXtsZXQgdT1bXTtmb3IoYz0wO2M8cy5sZW5ndGg7KXUucHVzaChzW2MrK11bbF18fFtdKTthLnB1c2goVy5jb25jYXRGbG9hdDMyKHUscikpfXJldHVybiBXLmdldERlY29kZWRBdWRpbyhlLGEscixvLGkpfX0saW5mbGF0ZUR5bkVuY29kZVN0cmluZzp7dmFsdWUoZSl7cmV0dXJuIGU9aWUoZSksbmV3IFByb21pc2Uocz0+e2xldCBuPVN0cmluZy5yYXdgZHluRW5jb2RlMDEyODA0Yzc4ODZkKMKJwpvClSkoKCgpPivCiCrCp8KnKcKnwogswqfCp8KnwqcpwqfCiCvCp8KnwqcpwqcrLi0oKSgqKS0rKSjCiC43KsKnKWnCuMK4LDPCpyhpwrjCuCwzL0crLsKVwo3ClcKXwprCoSooLMKYwp3CjsKOKCwzwofCh8KQwo3CicKYwofCisKJwpvCjSspMsOlOi3CnCkswqdIKFAqREkqSChQKkBJKytoSClIKnIsaEgoSChQKjxKLGkpwpJeKjxILEgoUCo0wpJVKChJLUgoSCppMMKSSixeKkRIK0gtSCrCnMKaSStILEkqNCkzM0goSCpIKcKTXipESChIK0gpwp1eKkBIK2nCp0gpwpxpwqfCm8KZM8OmKikuwqdLKGlIwpNJLyvCp0gsaUhuLMKnSCtpKEgraShyQ0owSSxIKkktK2hILCxoSChILVYpKGkpwpzCkkouSC5XKShpKcKSYykoSCxpKcKTSSxILWkqwpJJLTQpMzNpKEkuKmhIKFYpKEgrbjUoSChpKsKSSS1pKEksaSlJLitoSCxpKsKSSitpSG4saGkoSS1pKkksK2hILEgvwpJILWMpKEgsaUZuLGhpKEksK2hILEgwbjUtSCpWKShKKCxoSC9IKGkpwpzCkkooSChWKShKKGkpwpJjKShIKUgoaSnCnMKSSCxjKSgzSCppKsKSSSpILGkpwpJJLDQoMygtSChILMKSVykoSC3CkkktSCxpKsKSSSw0KTMoMygzSCxILcKSSTFIK0ksSC5pKcKcSDFWKSjCk0ouaSh2NSgzM0guLUgoSCzCkmkoYykoSCxpKsKSSSw0KTMzM8KWKS3Cp2kqSSorwqdIKmlIbixoacKeNzNILEgoaSk4KEgrwppKK0gpUCooSCrCklYpKEotwpNyLMKnSClQKixILmkpwpzCkkgrSCzCk2kpwpzCklYpKC1IKmkqwpJJKkgraSnCnEkrSC1ILsKSSS5ILEgtwpJpKcKcSSw0KTMzM8ODKyktwqdpw7g3aSheKihpw7w3SSwqaCtoSCtpRG4saCpoaWxJK2kpSSwraEgrLGhIK2nDtDfCkkgsYykoaSlIK2nCtDjCklcpKMKcSCzCkkksSCtpKsKSSSs0KS0raEgoSCk4KkotaShwNS4qaCpoKmhILWknKXUsaEgoUCooSissaEgoUCowSixIKFAqLG41MEgrSCzCkkgtYigoM0goUCowaSnCkkkuNCkzSC1pwqgqbjUqSC1pw4UqcyxoacKeNzNILWkpwpxKK1YpJitJLEgoSCtWKcOmLDgoSS5IKEgqOCpKLWkocDUxSC1pKcKcSitpwrg3wpJWKShIKEgracO4N8KSVikoOCjCkkovSChQKjBKK3MsaGnCnTczSCtILEguwpJKLMKSSS5IKFAqKG01KEguSChQKixzNS4raEgsbTUqSChQKihKLkgrwpJILkgrSC/Ck8KSVSgoYigoSChIKFAqMGkpwpJKK14qMEgsaSnCk0ksNCgzKDNIKEguXiowM0gtacKoKm81KTMzaSg3MygzKDMtSCxIK2kpwp5jKShILGkqwpJJLEgraSnCkkkrNCkzM2kpSS0zSC0zITIpMMKnSyhpGDLCk0osTChILEgoXiooSCxIKl4qNEgsaSheKjBILGkoXipESCxqKF8qPEgsSClQKiheKixILEgrUCooXio4KmgqaCtoSCxpKTgoSTNpwqdJKipoKmgqaCpoKmgqaCpoSCxpKjgoNisoKSwwM0gsaihfKkBpKkktSCxQKjxKLmkswpJKKEgsUCo4Si9zNTBILEguaSvCkkowXio8acKmSSpILkgsUCo0SjHCkkouVSgqSC5VKChKMsKbaScpbzUvSC5VKClJLkgsSCheKjxIMEgxwpJVKChILmkwwpxKLmnCp8KbaTDCnmknKcKZbzUvSC9ILkgywppKKkgowpJKLnE1MEgsUCowSi9IKsKSSS1ILFAqKEowLGhILFAqLEgtcSxoaSlJLTQyMytoSCptNStIL0gwwpJIKEgxwpJVKChiKChIL2kpwpJJL0goaSnCkkkoSCppKcKTSSo0KDMoM0gsSC5eKjxILEgtXiowNCozacOYMVUoKDUraShJKGnCqDdpCDFeKihpJDZpw6gxXiooacKwN2nDqDZeKihpwqw3acOINl4qKCtoSChpw4gqbixoacOIKkkoK2hIKGnCqCxuLGhpwqgsSSgraEgoacOYLG4saGnDmCxJKCtoSChpw6gsbyxoSCxpGC3CkkgowpJpMGMpKEgoaSrCkkkoNCkzM2nDqDFpCDFILGkYLcKSacOIKjgpQmkoSSgraEgoaWRvLGhILGkYLcKSSCjCkmktYykoSChpKsKSSSg0KTMzacOINmnDqDZILGkYLcKSaUY4KUJpw5gxaSliKCg0MS1ILGkYLcKSSCjCkmkvYykoSChpKsKSSSg0KTMoMygtSCxpGC3CkkgowpJpMWMpKEgoaSrCkkkoNCkzKDMoLUgsaRgtwpJIKMKSaTBjKShIKGkqwpJJKDQpMygzKDNILEgvXiowSCxIKF4qPDNpKEkqNCozSCxILGnCuCnCkl4qVEgsSCxpw7gtwpJeKlBILEgsaVjCkl4qTEgsSCxpGCjCkl4qSEgsaS04KEkoSCxpLTgoSS1pwqVJKkgsaSw4KEkuSChpRXJILWlFcsKaNSlIKGnCqSrCkkkxSC1pKcKSSTBpKGk7SC5pLMKSSihpKEgoaShyQ0oowpNKKkgqaTtzQ0kqacKoMUktSChJLytoSC8saEgsaRgtwpJILVYpKGkpwpzCkkgsaSs4KGMpKEgvaSnCk0kvSC1pKsKSSS1IKmkpwpJJKjQpLUgoaSnCnGnCqDHCkkkvK2hIKEgqbyxoSCxpGC3CkkgvVikoaSnCnMKSaShjKShIL2kqwpJJL0goaSnCkkkoNCkzM2nCpEkqSCxpw7gtwpJILGnCuCnCkkgsaRgtwpJpOzgpNStIMEgxwpJJMmkoSS0raEgtSDJwLGhILEgsaVDCkjgqSippKHA1LUgqaTd1LGhILGkYLcKSSC1pKcKcwpJIKmMpKEgtaSnCkkktNCozaShJL2krSS5pK0koKmgqaCpoSCppOMKTNiooKikzSC1tLGhpwqNJKjQwM0gtaSnCnEgswpJXKRYtSS9pKkkoNCkzaTNJLmkvSSgzSDJILEgoOChILsKSSihILcKSSi5wLGhpwqJJKjQuM0gsaRgtwpJILWkpwpzCkkkqK2hIKCxoSCpIL2MpKEgqaSrCkkkqSChpKcKTSSg0KS1ILkktNCszKDMoMzNILFcpGDFtLGhpwp9JKjQsM0gsacO4LcKSSCxpwrgpwpJILGkYLcKSSDE4KUooLGhpwqFJKkgoaShwNSxIMUgsVinDui1ILFYpw7gtwpJvNSwzSCxpGCjCkkgsaVjCkkgsaRgtwpJIMWkpwpzCkkgwOClKKCxoacKgSSpIKGkocDUsSDBILFYpwppILFYpwpjCkm81LDNILEgsaVDCkkgsaUjCkjgrSSo0KzMoMygzSCxpJDZpwqw3OCtJKjNIKkgzwpptNSgzaSlJLUgqaShyNSkzSClILFAqMF4qKEgrSCxQKjxeKihIKkktM0gsaRgywpJMKEgtMzPDgSkrKGnCqDAzYisoLCgtKC4oLygwKDEoMigzKDUoNyg5KDsoPyhDKEcoSyhTKFsoYyhrKHsowosowpsowqsow4sow6soCygqKShpw7gwM08pKCkoKSgpKCooKigqKCooKygrKCsoKygsKCwoLCgsKC0oLSgtKC0oacKoMTNNOCg5KDooKCgwKC8oMSguKDIoLSgzKCwoNCgrKDUoKig2KCkoNyhUN8KcwonCmsKPwo3CnMKHwo7CjcKJwpzCncKawo3CmypTN8KVwp3CnMKJworClMKNVcKPwpTCl8KKwonClMKbUzDCm8KRwo/CllXCjcKgwpxgO1cuZ2V0TW9kdWxlKFcsbikudGhlbihyPT5XZWJBc3NlbWJseS5pbnN0YW50aWF0ZShyLHt9KSkudGhlbigoe2V4cG9ydHM6cn0pPT57bGV0IG89bmV3IE1hcChPYmplY3QuZW50cmllcyhyKSksaT1vLmdldCgicHVmZiIpLGE9by5nZXQoIm1lbW9yeSIpLmJ1ZmZlcixsPW5ldyBoKGEpLGM9bmV3IERhdGFWaWV3KGEpLHU9by5nZXQoIl9faGVhcF9iYXNlIiksZj1lLmxlbmd0aCxkPXU7dSs9NCxjLnNldEludDMyKGQsZiwhMCk7bGV0IHk9dTt1Kz1mLGwuc2V0KGUseSk7bGV0IGI9dTt1Kz00LGMuc2V0SW50MzIoYixsLmJ5dGVMZW5ndGgtdSwhMCksaSh1LGIseSxkKSxzKGwuc2xpY2UodSx1K2MuZ2V0SW50MzIoYiwhMCkpKX0pfSl9fX0pLE9iamVjdC5kZWZpbmVQcm9wZXJ0eSh0aGlzLCJ3YXNtIix7ZW51bWVyYWJsZTohMCxnZXQ6KCk9PnRoaXMuX3dhc219KSx0aGlzLmdldE91dHB1dENoYW5uZWxzPShlLHMsbik9PntsZXQgcj1bXSxvPTA7Zm9yKDtvPHM7KXIucHVzaChlLnNsaWNlKG8qbixvKysqbituKSk7cmV0dXJuIHJ9LHRoaXMuYWxsb2NhdGVUeXBlZEFycmF5PShlLHMsbj0hMCk9PntsZXQgcj10aGlzLl93YXNtLm1hbGxvYyhzLkJZVEVTX1BFUl9FTEVNRU5UKmUpO3JldHVybiBuJiZ0aGlzLl9wb2ludGVycy5hZGQocikse3B0cjpyLGxlbjplLGJ1ZjpuZXcgcyh0aGlzLl93YXNtLkhFQVAscixlKX19LHRoaXMuZnJlZT0oKT0+e3RoaXMuX3BvaW50ZXJzLmZvckVhY2goZT0+e3RoaXMuX3dhc20uZnJlZShlKX0pLHRoaXMuX3BvaW50ZXJzLmNsZWFyKCl9LHRoaXMuY29kZVRvU3RyaW5nPWU9PntsZXQgcz1bXSxuPW5ldyBVaW50OEFycmF5KHRoaXMuX3dhc20uSEVBUCk7Zm9yKGxldCByPW5bZV07ciE9PTA7cj1uWysrZV0pcy5wdXNoKHIpO3JldHVybiBTdHJpbmcuZnJvbUNoYXJDb2RlLmFwcGx5KG51bGwscyl9LHRoaXMuYWRkRXJyb3I9KGUscyxuLHIsbyxpKT0+e2UucHVzaCh7bWVzc2FnZTpzLGZyYW1lTGVuZ3RoOm4sZnJhbWVOdW1iZXI6cixpbnB1dEJ5dGVzOm8sb3V0cHV0U2FtcGxlczppfSl9LHRoaXMuaW5zdGFudGlhdGU9KGUscyk9PihzJiZXLnNldE1vZHVsZShlLHMpLHRoaXMuX3dhc209bmV3IGUoVykuaW5zdGFudGlhdGUoKSx0aGlzLl9wb2ludGVycz1uZXcgU2V0LHRoaXMuX3dhc20ucmVhZHkudGhlbigoKT0+dGhpcykpfXZhciBIZT1ucyhBZSgpLDEpO3ZhciBwcz0oKT0+Z2xvYmFsVGhpcy5Xb3JrZXJ8fEhlLmRlZmF1bHQseHQ9Y2xhc3MgZXh0ZW5kcyBwcygpe2NvbnN0cnVjdG9yKHQsZSxzLG4pe1cubW9kdWxlc3x8bmV3IFc7bGV0IHI9Vy5tb2R1bGVzLmdldChzKTtpZighcil7bGV0IG89InRleHQvamF2YXNjcmlwdCIsaSxhPWAndXNlIHN0cmljdCc7KCR7KChsLGMsdSk9PntsZXQgZixkLHk9bmV3IFByb21pc2UoYj0+e2Q9Yn0pO3NlbGYub25tZXNzYWdlPSh7ZGF0YTp7aWQ6Yixjb21tYW5kOkgsZGF0YTp2fX0pPT57bGV0IEk9eSxFPXtpZDpifSxDO0g9PT0iaW5pdCI/KE9iamVjdC5kZWZpbmVQcm9wZXJ0aWVzKGwse1dBU01BdWRpb0RlY29kZXJDb21tb246e3ZhbHVlOmN9LEVtc2NyaXB0ZW5XQVNNOnt2YWx1ZTp1fSxtb2R1bGU6e3ZhbHVlOnYubW9kdWxlfSxpc1dlYldvcmtlcjp7dmFsdWU6ITB9fSksZj1uZXcgbCh2Lm9wdGlvbnMpLGQoKSk6SD09PSJmcmVlIj9mLmZyZWUoKTpIPT09InJlYWR5Ij9JPUkudGhlbigoKT0+Zi5yZWFkeSk6SD09PSJyZXNldCI/ST1JLnRoZW4oKCk9PmYucmVzZXQoKSk6KE9iamVjdC5hc3NpZ24oRSxmW0hdKEFycmF5LmlzQXJyYXkodik/di5tYXAoQj0+bmV3IFVpbnQ4QXJyYXkoQikpOm5ldyBVaW50OEFycmF5KHYpKSksQz1FLmNoYW5uZWxEYXRhP0UuY2hhbm5lbERhdGEubWFwKEI9PkIuYnVmZmVyKTpbXSksSS50aGVuKCgpPT5zZWxmLnBvc3RNZXNzYWdlKEUsQykpfX0pLnRvU3RyaW5nKCl9KSgke3N9LCAke1d9LCAke259KWA7dHJ5e2k9dHlwZW9mIHByb2Nlc3MudmVyc2lvbnMubm9kZTwidSJ9Y2F0Y2h7fXI9aT9gZGF0YToke299O2Jhc2U2NCwke0J1ZmZlci5mcm9tKGEpLnRvU3RyaW5nKCJiYXNlNjQiKX1gOlVSTC5jcmVhdGVPYmplY3RVUkwobmV3IEJsb2IoW2FdLHt0eXBlOm99KSksVy5tb2R1bGVzLnNldChzLHIpfXN1cGVyKHIse25hbWU6ZX0pLHRoaXMuX2lkPU51bWJlci5NSU5fU0FGRV9JTlRFR0VSLHRoaXMuX2VucXVldWVkT3BlcmF0aW9ucz1uZXcgTWFwLHRoaXMub25tZXNzYWdlPSh7ZGF0YTpvfSk9PntsZXR7aWQ6aSwuLi5hfT1vO3RoaXMuX2VucXVldWVkT3BlcmF0aW9ucy5nZXQoaSkoYSksdGhpcy5fZW5xdWV1ZWRPcGVyYXRpb25zLmRlbGV0ZShpKX0sbmV3IG4oVykuZ2V0TW9kdWxlKCkudGhlbihvPT57dGhpcy5wb3N0VG9EZWNvZGVyKCJpbml0Iix7bW9kdWxlOm8sb3B0aW9uczp0fSl9KX1hc3luYyBwb3N0VG9EZWNvZGVyKHQsZSl7cmV0dXJuIG5ldyBQcm9taXNlKHM9Pnt0aGlzLnBvc3RNZXNzYWdlKHtjb21tYW5kOnQsaWQ6dGhpcy5faWQsZGF0YTplfSksdGhpcy5fZW5xdWV1ZWRPcGVyYXRpb25zLnNldCh0aGlzLl9pZCsrLHMpfSl9Z2V0IHJlYWR5KCl7cmV0dXJuIHRoaXMucG9zdFRvRGVjb2RlcigicmVhZHkiKX1hc3luYyBmcmVlKCl7YXdhaXQgdGhpcy5wb3N0VG9EZWNvZGVyKCJmcmVlIikuZmluYWxseSgoKT0+e3RoaXMudGVybWluYXRlKCl9KX1hc3luYyByZXNldCgpe2F3YWl0IHRoaXMucG9zdFRvRGVjb2RlcigicmVzZXQiKX19O3ZhciBPdD0oaCx0KT0+e09iamVjdC5kZWZpbmVQcm9wZXJ0eShoLCJuYW1lIix7dmFsdWU6dH0pfTtmdW5jdGlvbiBhdChoKXt2YXIgdD10O2Z1bmN0aW9uIGUoKXt9dD17fTtmdW5jdGlvbiBzKF8pe3Rocm93IF99dmFyIG4scixvLGksYSxsLGMsdSxmLGQseTtmdW5jdGlvbiBiKCl7dmFyIF89eS5idWZmZXI7bj1uZXcgSW50OEFycmF5KF8pLHI9bmV3IEludDE2QXJyYXkoXyksaT1uZXcgVWludDhBcnJheShfKSxhPW5ldyBVaW50MTZBcnJheShfKSxvPW5ldyBJbnQzMkFycmF5KF8pLGw9bmV3IFVpbnQzMkFycmF5KF8pLGM9bmV3IEZsb2F0MzJBcnJheShfKSx1PW5ldyBGbG9hdDY0QXJyYXkoXyksZj1uZXcgQmlnSW50NjRBcnJheShfKSxkPW5ldyBCaWdVaW50NjRBcnJheShfKX1mb3IodmFyIEg9Xz0+e2Zvcih2YXIgRixsdCxNdD0wLEJ0PTAsTHQ9Xy5sZW5ndGgsTnQ9bmV3IFVpbnQ4QXJyYXkoKEx0KjM+PjIpLShfW0x0LTJdPT0iPSIpLShfW0x0LTFdPT0iPSIpKTtNdDxMdDtNdCs9NCxCdCs9MylGPXdbXy5jaGFyQ29kZUF0KE10KzEpXSxsdD13W18uY2hhckNvZGVBdChNdCsyKV0sTnRbQnRdPXdbXy5jaGFyQ29kZUF0KE10KV08PDJ8Rj4+NCxOdFtCdCsxXT1GPDw0fGx0Pj4yLE50W0J0KzJdPWx0PDw2fHdbXy5jaGFyQ29kZUF0KE10KzMpXTtyZXR1cm4gTnR9LHY9KCk9PnMoIiIpLEk9KCk9Pnt9LEU9e30sQz1fPT5fKCksQj0oKT0+cGVyZm9ybWFuY2Uubm93KCksaj0oXyxGKT0+e2lmKEVbX10mJihjbGVhclRpbWVvdXQoRVtfXS5pZCksZGVsZXRlIEVbX10pLCFGKXJldHVybiAwO3ZhciBsdD1zZXRUaW1lb3V0KCgpPT57ZGVsZXRlIEVbX10sQygoKT0+cShfLEIoKSkpfSxGKTtyZXR1cm4gRVtfXT17aWQ6bHQsdGltZW91dF9tczpGfSwwfSxnPU1hdGguY29zLE09Xz0+e3ZhciBGPWkubGVuZ3RoO3JldHVybiBfPj4+PTAsITF9LHA9Xz0+e3Rocm93YGV4aXQoJHtffSlgfSx3PW5ldyBVaW50OEFycmF5KDEyMyksbT0yNTttPj0wOy0tbSl3WzQ4K21dPTUyK20sd1s2NSttXT1tLHdbOTcrbV09MjYrbTt3WzQzXT02Mix3WzQ3XT02Mzt2YXIgeD17ZDp2LGM6SSxlOmosYTpnLGY6TSxiOnB9O2Z1bmN0aW9uIFQoXyl7Uz1fLmksTj1fLmosTz1fLmssUD1fLmwsVT1fLm0scT1fLm99dmFyIFMsTixPLFAsVSxxO2Z1bmN0aW9uIFR0KF8pe18uaCgpfWF0Lndhc218fE9iamVjdC5kZWZpbmVQcm9wZXJ0eShhdCwid2FzbSIse2dldDooKT0+U3RyaW5nLnJhd2BkeW5FbmNvZGUwMTNiYzU4MzUwYzHCn8OJw7B8QHxPwoAqWMKWAsOYM1J9QMKzw7nDhsO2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ZWludGVybGVhdmVkPU8sdGhpcy5vcHVzX2ZyYW1lX2RlY29kZXJfZGVzdHJveT1QfSksdGhpcyl9ZnVuY3Rpb24gRyhoPXt9KXtHLmVycm9yc3x8T2JqZWN0LmRlZmluZVByb3BlcnRpZXMoRyx7ZXJyb3JzOnt2YWx1ZTpuZXcgTWFwKFtbLTEsIk9QVVNfQkFEX0FSRzogT25lIG9yIG1vcmUgaW52YWxpZC9vdXQgb2YgcmFuZ2UgYXJndW1lbnRzIl0sWy0yLCJPUFVTX0JVRkZFUl9UT09fU01BTEw6IE5vdCBlbm91Z2ggYnl0ZXMgYWxsb2NhdGVkIGluIHRoZSBidWZmZXIiXSxbLTMsIk9QVVNfSU5URVJOQUxfRVJST1I6IEFuIGludGVybmFsIGVycm9yIHdhcyBkZXRlY3RlZCJdLFstNCwiT1BVU19JTlZBTElEX1BBQ0tFVDogVGhlIGNvbXByZXNzZWQgZGF0YSBwYXNzZWQgaXMgY29ycnVwdGVkIl0sWy01LCJPUFVTX1VOSU1QTEVNRU5URUQ6IEludmFsaWQvdW5zdXBwb3J0ZWQgcmVxdWVzdCBudW1iZXIiXSxbLTYsIk9QVVNfSU5WQUxJRF9TVEFURTogQW4gZW5jb2RlciBvciBkZWNvZGVyIHN0cnVjdHVyZSBpcyBpbnZhbGlkIG9yIGFscmVhZHkgZnJlZWQiXSxbLTcsIk9QVVNfQUxMT0NfRkFJTDogTWVtb3J5IGFsbG9jYXRpb24gaGFzIGZhaWxlZCJdXSl9fSksdGhpcy5faW5pdD0oKT0+bmV3IHRoaXMuX1dBU01BdWRpb0RlY29kZXJDb21tb24odGhpcykuaW5zdGFudGlhdGUodGhpcy5fRW1zY3JpcHRlbldBU00sdGhpcy5fbW9kdWxlKS50aGVuKGM9Pnt0aGlzLl9jb21tb249Yyx0aGlzLl9pbnB1dEJ5dGVzPTAsdGhpcy5fb3V0cHV0U2FtcGxlcz0wLHRoaXMuX2ZyYW1lTnVtYmVyPTAsdGhpcy5faW5wdXQ9dGhpcy5fY29tbW9uLmFsbG9jYXRlVHlwZWRBcnJheSh0aGlzLl9pbnB1dFNpemUsVWludDhBcnJheSksdGhpcy5fb3V0cHV0PXRoaXMuX2NvbW1vbi5hbGxvY2F0ZVR5cGVkQXJyYXkodGhpcy5fb3V0cHV0Q2hhbm5lbHMqdGhpcy5fb3V0cHV0Q2hhbm5lbFNpemUsRmxvYXQzMkFycmF5KTtsZXQgdT10aGlzLl9jb21tb24uYWxsb2NhdGVUeXBlZEFycmF5KHRoaXMuX2NoYW5uZWxzLFVpbnQ4QXJyYXkpO3UuYnVmLnNldCh0aGlzLl9jaGFubmVsTWFwcGluZ1RhYmxlKSx0aGlzLl9kZWNvZGVyPXRoaXMuX2NvbW1vbi53YXNtLm9wdXNfZnJhbWVfZGVjb2Rlcl9jcmVhdGUodGhpcy5fc2FtcGxlUmF0ZSx0aGlzLl9jaGFubmVscyx0aGlzLl9zdHJlYW1Db3VudCx0aGlzLl9jb3VwbGVkU3RyZWFtQ291bnQsdS5wdHIsdGhpcy5fcHJlU2tpcCx0aGlzLl9mb3JjZVN0ZXJlbyl9KSxPYmplY3QuZGVmaW5lUHJvcGVydHkodGhpcywicmVhZHkiLHtlbnVtZXJhYmxlOiEwLGdldDooKT0+dGhpcy5fcmVhZHl9KSx0aGlzLnJlc2V0PSgpPT4odGhpcy5mcmVlKCksdGhpcy5faW5pdCgpKSx0aGlzLmZyZWU9KCk9Pnt0aGlzLl9jb21tb24uZnJlZSgpLHRoaXMuX2NvbW1vbi53YXNtLm9wdXNfZnJhbWVfZGVjb2Rlcl9kZXN0cm95KHRoaXMuX2RlY29kZXIpLHRoaXMuX2NvbW1vbi53YXNtLmZyZWUodGhpcy5fZGVjb2Rlcil9LHRoaXMuX2RlY29kZT1jPT57aWYoIShjIGluc3RhbmNlb2YgVWludDhBcnJheSkpdGhyb3cgRXJyb3IoIkRhdGEgdG8gZGVjb2RlIG11c3QgYmUgVWludDhBcnJheS4gSW5zdGVhZCBnb3QgIit0eXBlb2YgYyk7dGhpcy5faW5wdXQuYnVmLnNldChjKTtsZXQgdT10aGlzLl9jb21tb24ud2FzbS5vcHVzX2ZyYW1lX2RlY29kZV9mbG9hdF9kZWludGVybGVhdmVkKHRoaXMuX2RlY29kZXIsdGhpcy5faW5wdXQucHRyLGMubGVuZ3RoLHRoaXMuX291dHB1dC5wdHIpLGY7cmV0dXJuIHU8MCYmKGY9ImxpYm9wdXMgIit1KyIgIisoRy5lcnJvcnMuZ2V0KHUpfHwiVW5rbm93biBFcnJvciIpLGNvbnNvbGUuZXJyb3IoZiksdT0wKSx7b3V0cHV0QnVmZmVyOnRoaXMuX2NvbW1vbi5nZXRPdXRwdXRDaGFubmVscyh0aGlzLl9vdXRwdXQuYnVmLHRoaXMuX291dHB1dENoYW5uZWxzLHUpLHNhbXBsZXNEZWNvZGVkOnUsZXJyb3I6Zn19LHRoaXMuZGVjb2RlRnJhbWU9Yz0+e2xldCB1PVtdLGY9dGhpcy5fZGVjb2RlKGMpO3JldHVybiBmLmVycm9yJiZ0aGlzLl9jb21tb24uYWRkRXJyb3IodSxmLmVycm9yLGMubGVuZ3RoLHRoaXMuX2ZyYW1lTnVtYmVyLHRoaXMuX2lucHV0Qnl0ZXMsdGhpcy5fb3V0cHV0U2FtcGxlcyksdGhpcy5fZnJhbWVOdW1iZXIrKyx0aGlzLl9pbnB1dEJ5dGVzKz1jLmxlbmd0aCx0aGlzLl9vdXRwdXRTYW1wbGVzKz1mLnNhbXBsZXNEZWNvZGVkLHRoaXMuX1dBU01BdWRpb0RlY29kZXJDb21tb24uZ2V0RGVjb2RlZEF1ZGlvTXVsdGlDaGFubmVsKHUsW2Yub3V0cHV0QnVmZmVyXSx0aGlzLl9vdXRwdXRDaGFubmVscyxmLnNhbXBsZXNEZWNvZGVkLHRoaXMuX3NhbXBsZVJhdGUpfSx0aGlzLmRlY29kZUZyYW1lcz1jPT57bGV0IHU9W10sZj1bXSxkPTAseT0wO2Zvcig7eTxjLmxlbmd0aDspe2xldCBiPWNbeSsrXSxIPXRoaXMuX2RlY29kZShiKTt1LnB1c2goSC5vdXRwdXRCdWZmZXIpLGQrPUguc2FtcGxlc0RlY29kZWQsSC5lcnJvciYmdGhpcy5fY29tbW9uLmFkZEVycm9yKGYsSC5lcnJvcixiLmxlbmd0aCx0aGlzLl9mcmFtZU51bWJlcix0aGlzLl9pbnB1dEJ5dGVzLHRoaXMuX291dHB1dFNhbXBsZXMpLHRoaXMuX2ZyYW1lTnVtYmVyKyssdGhpcy5faW5wdXRCeXRlcys9Yi5sZW5ndGgsdGhpcy5fb3V0cHV0U2FtcGxlcys9SC5zYW1wbGVzRGVjb2RlZH1yZXR1cm4gdGhpcy5fV0FTTUF1ZGlvRGVjb2RlckNvbW1vbi5nZXREZWNvZGVkQXVkaW9NdWx0aUNoYW5uZWwoZix1LHRoaXMuX291dHB1dENoYW5uZWxzLGQsdGhpcy5fc2FtcGxlUmF0ZSl9LHRoaXMuX2lzV2ViV29ya2VyPUcuaXNXZWJXb3JrZXIsdGhpcy5fV0FTTUF1ZGlvRGVjb2RlckNvbW1vbj1HLldBU01BdWRpb0RlY29kZXJDb21tb258fFcsdGhpcy5fRW1zY3JpcHRlbldBU009Ry5FbXNjcmlwdGVuV0FTTXx8YXQsdGhpcy5fbW9kdWxlPUcubW9kdWxlO2xldCB0PTgsZT1jPT50eXBlb2YgYz09Im51bWJlciIscz1oLnNhbXBsZVJhdGUsbj1oLmNoYW5uZWxzLHI9aC5zdHJlYW1Db3VudCxvPWguY291cGxlZFN0cmVhbUNvdW50LGk9aC5jaGFubmVsTWFwcGluZ1RhYmxlLGE9aC5wcmVTa2lwLGw9aC5mb3JjZVN0ZXJlbz8xOjA7aWYobj4yJiYoIWUocil8fCFlKG8pfHwhQXJyYXkuaXNBcnJheShpKSkpdGhyb3cgbmV3IEVycm9yKCJJbnZhbGlkIE9wdXMgRGVjb2RlciBPcHRpb25zIGZvciBtdWx0aWNoYW5uZWwgZGVjb2RpbmcuIik7cmV0dXJuIHRoaXMuX3NhbXBsZVJhdGU9WzhlMywxMmUzLDE2ZTMsMjRlMyw0OGUzXS5pbmNsdWRlcyhzKT9zOjQ4ZTMsdGhpcy5fY2hhbm5lbHM9ZShuKT9uOjIsdGhpcy5fc3RyZWFtQ291bnQ9ZShyKT9yOjEsdGhpcy5fY291cGxlZFN0cmVhbUNvdW50PWUobyk/bzp0aGlzLl9jaGFubmVscy0xLHRoaXMuX2NoYW5uZWxNYXBwaW5nVGFibGU9aXx8KHRoaXMuX2NoYW5uZWxzPT09Mj9bMCwxXTpbMF0pLHRoaXMuX3ByZVNraXA9YXx8MCx0aGlzLl9mb3JjZVN0ZXJlbz1uPD10JiZuIT0yP2w6MCx0aGlzLl9pbnB1dFNpemU9MzJlMyouMTIqdGhpcy5fY2hhbm5lbHMsdGhpcy5fb3V0cHV0Q2hhbm5lbFNpemU9NTc2MCx0aGlzLl9vdXRwdXRDaGFubmVscz10aGlzLl9mb3JjZVN0ZXJlbz8yOnRoaXMuX2NoYW5uZWxzLHRoaXMuX3JlYWR5PXRoaXMuX2luaXQoKSx0aGlzfXZhciBFdD1jbGFzcyBleHRlbmRzIHh0e2NvbnN0cnVjdG9yKHQpe3N1cGVyKHQsIm9wdXMtZGVjb2RlciIsRyxhdCl9YXN5bmMgZGVjb2RlRnJhbWUodCl7cmV0dXJuIHRoaXMucG9zdFRvRGVjb2RlcigiZGVjb2RlRnJhbWUiLHQpfWFzeW5jIGRlY29kZUZyYW1lcyh0KXtyZXR1cm4gdGhpcy5wb3N0VG9EZWNvZGVyKCJkZWNvZGVGcmFtZXMiLHQpfX07T3QoRywiT3B1c0RlY29kZXIiKTtPdChFdCwiT3B1c0RlY29kZXJXZWJXb3JrZXIiKTt2YXIgZ3M9e291dGxpbmU6WzEwLDI5NywyODQsMzg5LDQ1NCwzNjEsMzk3LDM3OSw0MDAsMTUyLDE3NiwxNTAsMTcyLDEzMiwyMzQsMTYyLDU0LDY3XSxsaXBzT3V0Ols2MSw0MCwzNywwLDI2NywyNzAsMjkxLDMyMSwzMTQsMTcsODQsOTFdLGxpcHNJbjpbNzgsODAsODIsMTMsMzEyLDMxMCwzMDgsMzE4LDMxNywxNCw4Nyw4OF0sZXllQTpbMzMsMTYxLDE1OSwxNTcsMTMzLDE1NCwxNDUsMTYzXSxleWVCOlsyNjMsMzg4LDM4NiwzODQsMzYyLDM4MSwzNzQsMzkwXSxicm93QTpbNzAsNjMsMTA1LDY2LDEwN10sYnJvd0I6WzMwMCwyOTMsMzM0LDI5NiwzMzZdLG5vc2U6WzYsMTk1LDQsMiwxMjksMzU4XSxpcmlzOls0NjgsNDczXX0sWT17fSxVdD1bXTtmb3IobGV0W2gsdF1vZiBPYmplY3QuZW50cmllcyhncykpWVtoXT1bVXQubGVuZ3RoLFV0Lmxlbmd0aCt0Lmxlbmd0aF0sVXQucHVzaCguLi50KTt2YXIgb3Q9VXQubGVuZ3RoO3ZhciBKPXtkYXk6IiNmZmMwMmUiLGR1c2s6IiNmNDYwM2MiLG5pZ2h0OiIjMWIxNDQwIixnb25lOiIjNDAzNDdmIixzaGlydDoiIzJhMWU2OCIsc2VhbToiIzU1NDZhOCIsaW5rOiIjMTcwZjM4IixjcmVhbToiI2ZmZjFkNiIsZ29sZDoiI2ZmYzAyZSIsY29yYWw6IiNmZjVhM2MifSxQdD1bIiM2ZjNmMmEiLCIjOTQ1NTJmIiwiI2I5NzQ0MyIsIiNkYmEwNmIiLCIjZjNjOWEwIl0sVGU9WyJzaG9ydCIsImN1cmxzIiwibG9jcyIsImJ1biIsImxvbmciLCJ3cmFwIiwibm9uZSJdLGR0PU1hdGguUEkqMixEPShoLHQsZSk9PmgrKHQtaCkqZSxvZT1oPT5oWzBdPT09IiMiP1sxLDMsNV0ubWFwKHQ9PnBhcnNlSW50KGguc2xpY2UodCx0KzIpLDE2KSk6aC5tYXRjaCgvXGQrL2cpLm1hcChOdW1iZXIpLFg9KGgsdCxlKT0+e2xldCBzPW9lKGgpLG49b2UodCk7cmV0dXJuYHJnYigke3MubWFwKChyLG8pPT5NYXRoLnJvdW5kKEQocixuW29dLGUpKSkuam9pbigpfSlgfTtmdW5jdGlvbiBWKGgsdCxlPSExLHM9ITApe2xldCBuPXQubGVuZ3RoLHI9bz0+ZT90WyhvK24pJW5dOnRbTWF0aC5tYXgoMCxNYXRoLm1pbihuLTEsbykpXTtzJiZoLm1vdmVUbyh0WzBdWzBdLHRbMF1bMV0pO2ZvcihsZXQgbz0wO288KGU/bjpuLTEpO28rKyl7bGV0IGk9cihvLTEpLGE9cihvKSxsPXIobysxKSxjPXIobysyKTtoLmJlemllckN1cnZlVG8oYVswXSsobFswXS1pWzBdKS82LGFbMV0rKGxbMV0taVsxXSkvNixsWzBdLShjWzBdLWFbMF0pLzYsbFsxXS0oY1sxXS1hWzFdKS82LGxbMF0sbFsxXSl9ZSYmaC5jbG9zZVBhdGgoKX12YXIgWj1jbGFzc3twb2ludHM9bnVsbDtob21lPW51bGw7Z2xpZGU9MDtvbkZhY2U9bnVsbDt2aWRlbz0hMTtjaGVzdD0wO2ZhZGU9e2ZlYXR1cmVzOjAsYm9keTowLGhlYXJ0OjAsYmlnOjAsZGltOjB9O2NvbnN0cnVjdG9yKHQ9e30pe3RoaXMubG9vaz17aGFpcjoic2hvcnQiLHNraW46MSxnbGFzc2VzOiExLGJlYXJkOiExLC4uLnR9fXVwZGF0ZSh0LGUpe2lmKHRoaXMucG9zdGVyPSExLHQuZmFjZSl7dGhpcy5wb2ludHM9dC5mYWNlO2xldCBvPW5lKHQuZmFjZSksaT10aGlzLmhvbWU/MS1NYXRoLmV4cCgtZS80ZTMpOjE7dGhpcy5ob21lPz89e3g6by54LHk6by55LGg6by5oLGJyb3c6by5icm93fSx0aGlzLmhvbWUueD1EKHRoaXMuaG9tZS54LG8ueCxpKSx0aGlzLmhvbWUueT1EKHRoaXMuaG9tZS55LG8ueSxpKSx0aGlzLmhvbWUuaD1EKHRoaXMuaG9tZS5oLG8uaCxpKSx0aGlzLmhvbWUuYnJvdz1EKHRoaXMuaG9tZS5icm93LG8uYnJvdyxpKX10LmJyZWF0aCE9PW51bGwmJih0aGlzLmNoZXN0Kz0odC5icmVhdGgtdGhpcy5jaGVzdCkqKDEtTWF0aC5leHAoLWUvMTQwKSkpO2xldCBzPXQubGV2ZWw9PT0iYXdheSJ8fHQubGV2ZWw9PT0ic2lsZW50Inx8dC5sZXZlbD09PSJ3YWl0aW5nIjtzfHwodGhpcy5rZXB0PXQubGV2ZWwpO2xldCBuPXM/dGhpcy5rZXB0OnQubGV2ZWwscj17ZmVhdHVyZXM6bj09PSJmYWNlIj8xOjAsYm9keTpuPT09ImZhY2UifHxuPT09ImJyZWF0aCI/MTowLGhlYXJ0OnQuaGVhcnRLbm93bnx8cyYmbj09PSJwdWxzZSImJnRoaXMuZmFkZS5oZWFydD4uNT8xOjAsYmlnOm49PT0icHVsc2UiPzE6MCxkaW06cz8xOnQuaGVsZD8uNTowfTtmb3IobGV0IG8gaW4gcil7bGV0IGk9cltvXS10aGlzLmZhZGVbb10sYT1lLzU1MDt0aGlzLmZhZGVbb109TWF0aC5hYnMoaSk8PWE/cltvXTp0aGlzLmZhZGVbb10rTWF0aC5zaWduKGkpKmF9dGhpcy5iZWF0PXQuYmVhdCx0aGlzLmdsaWRlPU1hdGgubWF4KDAsTWF0aC5taW4oMSx0aGlzLmdsaWRlKyh0aGlzLnZpZGVvP2U6LWUpLzkwMCkpfW1pZGRsZSh0KXtyZXR1cm4gbmUodCkueH1zZXR0bGVkKHQsZSl7cmV0dXJue1M6TWF0aC5taW4oZSouNCx0Ki41Niksb3g6dCouNSxveTplKkQoLjQ1LC40LEsoMS10aGlzLmZhZGUuZmVhdHVyZXMpKX19YW5jaG9yKHQsZSl7bGV0IHM9dGhpcy5zZXR0bGVkKHQsZSksbj10aGlzLm9uRmFjZSxyPUsodGhpcy5nbGlkZSk7cmV0dXJuIW58fCFyP3M6e1M6RChzLlMsbi5TLHIpLG94OkQocy5veCxuLm94LHIpLG95OkQocy5veSxuLm95LHIpfX1wb3NlKHQ9ITApe3RoaXMucG9zdGVyPSEwLHRoaXMucG9pbnRzPXZlKCksdGhpcy5ob21lPW51bGwsdGhpcy5jaGVzdD0uMyx0aGlzLmZhZGU9e2ZlYXR1cmVzOjAsYm9keToxLGhlYXJ0OjAsYmlnOjAsZGltOnQ/MDoxfX1zY2VuZSgpe2xldHtmZWF0dXJlczp0LGJpZzplLGRpbTpzfT10aGlzLmZhZGUsbj1LKHQpLHI9SyhlKSxvPUsocykqLjc0LGk9eT0+WCh5LEoubmlnaHQsbyksYT1NYXRoLm1heChuLHRoaXMucG9zdGVyPzE6MCksbD1YKFgoWChKLmR1c2ssSi5kYXksYSksSi5uaWdodCxyKSxKLmdvbmUsSyhzKSooMS1yKSouOTQpLGM9aShYKEouc2hpcnQsSi5uaWdodCxyKSksW3UsZixkXT1vZShsKTtyZXR1cm57c2t5Omwsc2hpcnQ6Yyx0ZXh0OnUqLjMrZiouNTkrZCouMTE+MTA1P0ouaW5rOkouY3JlYW0sb3V0Oml9fWRyYXcodCxlLHMpe3QuY2xlYXJSZWN0KDAsMCxlLHMpO2xldHtmZWF0dXJlczpuLGJvZHk6cn09dGhpcy5mYWRlLG89SyhuKSx7c2hpcnQ6aSxvdXQ6YX09dGhpcy5zY2VuZSgpLHtTOmx9PXRoaXMuYW5jaG9yKGUscyk7dGhpcy50b25lPXU9PlgoaSxhKHUpLG8pLHRoaXMuc2tpbj1QdFt0aGlzLmxvb2suc2tpbl0/P1B0WzFdLHRoaXMuc2hpcnQ9aSx0aGlzLnNlYW09WChpLGEoSi5zZWFtKSwuMytvKi41KSx0aGlzLmluaz10aGlzLnRvbmUoSi5pbmspLHRoaXMubHc9TWF0aC5tYXgoMixsKi4wMTkpLHQubGluZUNhcD10LmxpbmVKb2luPSJyb3VuZCIsIXRoaXMucG9pbnRzJiZyPjAmJih0aGlzLnBvaW50cz12ZSgpKTtsZXQgYz10aGlzLnBvaW50cyYmdGhpcy5wbGFjZShlLHMsbCk7aWYoYyYmcj4wKXtsZXQgdT1LKHIpO3U8MT8odGhpcy5wZXJzb24odGhpcy5zaGVldCh0KSxjLGUscyxvKSx0aGlzLmxheSh0LHUpKTp0aGlzLnBlcnNvbih0LGMsZSxzLG8pfXRoaXMuaGVhcnQodCxlLHMsbCxhKX1zaGVldCh0KXtsZXQgZT10aGlzLnNwYXJlPz89ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiY2FudmFzIikse3dpZHRoOnMsaGVpZ2h0Om59PXQuY2FudmFzOyhlLndpZHRoIT09c3x8ZS5oZWlnaHQhPT1uKSYmKGUud2lkdGg9cyxlLmhlaWdodD1uKTtsZXQgcj1lLmdldENvbnRleHQoIjJkIik7cmV0dXJuIHIuc2V0VHJhbnNmb3JtKDEsMCwwLDEsMCwwKSxyLmNsZWFyUmVjdCgwLDAscyxuKSxyLnNldFRyYW5zZm9ybSh0LmdldFRyYW5zZm9ybSgpKSxyLmxpbmVDYXA9ci5saW5lSm9pbj0icm91bmQiLHJ9bGF5KHQsZSl7dC5zYXZlKCksdC5zZXRUcmFuc2Zvcm0oMSwwLDAsMSwwLDApLHQuZ2xvYmFsQWxwaGE9ZSx0LmRyYXdJbWFnZSh0aGlzLnNwYXJlLDAsMCksdC5yZXN0b3JlKCl9cGVyc29uKHQsZSxzLG4scil7bGV0e2ZlYXR1cmVzOm99PXRoaXMuZmFkZTt0LnNhdmUoKSx0aGlzLmJhY2tIYWlyKHQsZSksdGhpcy5uZWNrKHQsZSksdGhpcy50b3Jzbyh0LGUscyxuKSx0aGlzLmhlYWRTaGFwZSh0LGUpLG8+MCYmKHQuZ2xvYmFsQWxwaGE9cix0aGlzLmZlYXR1cmVzKHQsZSksdC5nbG9iYWxBbHBoYT0xKSx0aGlzLmZyb250SGFpcih0LGUpLG8+MCYmKHQuZ2xvYmFsQWxwaGE9cix0aGlzLmJyb3dzKHQsZSksdGhpcy5sb29rLmdsYXNzZXMmJnRoaXMuZ2xhc3Nlcyh0LGUpKSx0LnJlc3RvcmUoKX1wbGFjZSh0LGUscyl7bGV0IG49dGhpcy5ob21lPz9uZSh0aGlzLnBvaW50cykscj1zL24uaCxvPUsodGhpcy5jaGVzdCksaT10aGlzLm5lYXI9SygxLXRoaXMuZmFkZS5mZWF0dXJlcykse294OmEsb3k6bH09dGhpcy5hbmNob3IodCxlKSxjPVtdO2ZvcihsZXQgeD0wO3g8b3Q7eCsrKWMucHVzaChbYSsodGhpcy5wb2ludHNbeCoyXS1uLngpKnIsbCsodGhpcy5wb2ludHNbeCoyKzFdLW4ueSkqcl0pO2xldCB1PXg9PmMuc2xpY2UoLi4uWVt4XSksZj11KCJvdXRsaW5lIiksZD1mWzBdLHk9Zls5XSxiPWZbNF0sSD1mWzE0XSx2PVsoZFswXSt5WzBdKS8yLChkWzFdK3lbMV0pLzJdLEk9TWF0aC5oeXBvdChkWzBdLXlbMF0sZFsxXS15WzFdKS8yLEU9TWF0aC5hdGFuMihkWzBdLXlbMF0seVsxXS1kWzFdKSxDPXMqLjQwNSxCPXUoIm5vc2UiKVsyXSxqPSgoQlswXS1IWzBdKS9NYXRoLm1heCgxLGJbMF0tSFswXSktLjUpKjIsZz1NYXRoLmNvcyhFKSxNPU1hdGguc2luKEUpLHA9cyouNSx3PU1hdGgubWluKC4zLE1hdGgubWF4KDAsKHRoaXMuaG9tZT8uYnJvdz8/LjUpKy4yLS44KSk7cmV0dXJue1M6cyxwOmMscGFydDp1LG86ZixtaWQ6dixoaWdoOkksbGVhbjpFLHR1cm46aixhdDooeCxULFM9MCk9PntUPi41JiYoVCs9dypNYXRoLm1pbigxLChULS41KS8uMjUpKTtsZXQgTj14KkMqKDEtTWF0aC5hYnMoaikqLjEpLVMqaipDKi41NSxPPS1UKnA7cmV0dXJuW3ZbMF0rTipnLU8qTSx2WzFdK04qTStPKmddfSxjaGluOnksYnJlYXRoOm8sb3g6YSxveTpsLHdpZGU6Q319c3Ryb2tlKHQsZT0xLHM9dGhpcy5pbmspe3QubGluZVdpZHRoPXRoaXMubHcqZSx0LnN0cm9rZVN0eWxlPXMsdC5zdHJva2UoKX1maWxsKHQsZSl7dC5maWxsU3R5bGU9ZSx0LmZpbGwoKX1zaGFwZSh0LGUscyl7dC5iZWdpblBhdGgoKSxWKHQsZSwhMCksdGhpcy5maWxsKHQscyl9YnJ1c2godCxlLHMsbj10aGlzLmluayxyPS4yNSxvPS4yNSl7bGV0IGk9ZS5sZW5ndGgsYT1bXSxsPVtdO2UuZm9yRWFjaCgoW2MsdV0sZik9PntsZXQgZD1lW01hdGgubWF4KDAsZi0xKV0seT1lW01hdGgubWluKGktMSxmKzEpXSxiPU1hdGguaHlwb3QoeVswXS1kWzBdLHlbMV0tZFsxXSl8fDEsSD1mLyhpLTEpLHY9dGhpcy5sdypzKi41KkQoSDwuNT9yOm8sMSxNYXRoLnNpbihIKk1hdGguUEkpKSxJPS0oeVsxXS1kWzFdKS9iKnYsRT0oeVswXS1kWzBdKS9iKnY7YS5wdXNoKFtjK0ksdStFXSksbC51bnNoaWZ0KFtjLUksdS1FXSl9KSx0aGlzLnNoYXBlKHQsWy4uLmEsLi4ubF0sbil9YnJvd3ModCx7UzplLHBhcnQ6c30pe2ZvcihsZXQgbiBvZlsiYnJvd0EiLCJicm93QiJdKXRoaXMuYnJ1c2godCxzKG4pLm1hcCgoW3Isb10pPT5bcixvLWUqLjAxNl0pLDIuNSx0aGlzLmluaywuMywuNzUpfW5lY2sodCxlKXtsZXR7UzpzLG95Om4sYXQ6cn09ZSxvPUQoZS5veCxlLm1pZFswXSwuOCksaT0oZS5taWRbMF0rbykvMixhPXMqLjIsbD1uK3MqLjg2LGM9W1tpLWEqMS4wNCxuK3MqLjJdLFtvLWEsbitzKi41Ml0sW28tYSoxLjUsbF0sW28rYSoxLjUsbF0sW28rYSxuK3MqLjUyXSxbaSthKjEuMDQsbitzKi4yXV07dC5iZWdpblBhdGgoKSxWKHQsYy5zbGljZSgwLDMpKSx0LmxpbmVUbyguLi5jWzNdKSxWKHQsYy5zbGljZSgzKSwhMSwhMSksdC5jbG9zZVBhdGgoKSx0aGlzLmZpbGwodCx0aGlzLnRvbmUodGhpcy5za2luKSksdC5zYXZlKCksdC5jbGlwKCksdGhpcy5zaGFwZSh0LGUuby5zbGljZSgzLDE2KS5tYXAoKFt1LGZdKT0+W3UsZitzKi4wNzVdKS5jb25jYXQoW3IoLS44LC4zKSxyKC44LC4zKV0pLHRoaXMudG9uZShYKHRoaXMuc2tpbixKLmluaywuMykpKSx0LnJlc3RvcmUoKX10b3Jzbyh0LGUscyxuKXtsZXR7UzpyLGJyZWF0aDpvLG94Omksb3k6YX09ZSxsPUQoaSxlLm1pZFswXSwuOCksYz1EKDEsMS4zNSx0aGlzLm5lYXIpLHU9bypyKi4wODUqYyxmPTErbyouMDYqYyxkPWErciouNjY1LXUqLjQ1LHk9YStyKi44OC11LGI9ciouODQqZixIPXIqLjIsdj1bW2wtSCoxLjMsZCtyKi4wMDRdLFtsLUgqMS42MixkK3IqLjAwNl0sW2wtciouNSpmLHktciouMDc1XSxbbC1iKi45Mix5K3IqLjA2XSxbbC1iKjEuMDgseStyKi40Ml0sW2wtYioxLjE2LHkrcl0sW2wtYioxLjIsbis4MF1dLEk9di5tYXAoKFtDLEJdKT0+WzIqbC1DLEJdKS5yZXZlcnNlKCksRT1bW2wrSCoxLjMsZCtyKi4wMDRdLFtsK0gqLjk4LGQrciouMTJdLFtsLGQrciouMTc4XSxbbC1IKi45OCxkK3IqLjEyXSxbbC1IKjEuMyxkK3IqLjAwNF1dO3QuYmVnaW5QYXRoKCksVih0LHYpLHQubGluZVRvKC4uLklbMF0pLFYodCxJLCExLCExKSxWKHQsRSwhMSwhMSksdC5jbG9zZVBhdGgoKSx0aGlzLmZpbGwodCx0aGlzLnNoaXJ0KSx0LmJlZ2luUGF0aCgpLFYodCxbW2wrSCoxLjYyLGQrciouMDM1XSxbbCtIKjEuMSxkK3IqLjE2NV0sW2wsZCtyKi4yMzJdLFtsLUgqMS4xLGQrciouMTY1XSxbbC1IKjEuNjIsZCtyKi4wMzVdXSksdGhpcy5zdHJva2UodCwuOSx0aGlzLnNlYW0pO2ZvcihsZXQgQyBvZlstMSwxXSl0aGlzLmJydXNoKHQsW1tsK0MqYiouNzQseStyKi40XSxbbCtDKmIqLjc5LHkrciouNjJdLFtsK0MqYiouOCx5K3IqLjk1XSxbbCtDKmIqLjgseStyKjEuNV1dLDEuMyx0aGlzLnNlYW0sLjIsMSk7dGhpcy5zcG90PVtsK3IqLjMqZiooMS10aGlzLm5lYXIpLHkrcipEKC4zMywuMjQsdGhpcy5uZWFyKV19aGVhZFNoYXBlKHQsZSl7bGV0e2F0OnMsbzpufT1lLHI9dGhpcy50b25lKHRoaXMuc2tpbiksbz10aGlzLnRvbmUoWCh0aGlzLnNraW4sSi5pbmssLjM1KSk7Zm9yKGxldCBsIG9mWy0xLDFdKXtsZXQgYz1kPT5bRChkWzBdLGUubWlkWzBdLC4zKSxEKGRbMV0sZS5taWRbMV0sLjEpXSxbdSxmXT1sPjA/W25bM10sbls1XV06W25bMTVdLG5bMTNdXTt0aGlzLnNoYXBlKHQsW2ModSksLi4uW1sxLjEyLC4yOCwuNl0sWzEuMTcsLjA5LC42Ml0sWzEuMDgsLS4xMywuNThdLFsuOTUsLS4xNywuNV1dLm1hcCgoW2QseSxiXSk9PnMobCpkLHksYikpLGMoZildLHIpLHRoaXMuYnJ1c2godCxbWzEuMDIsLjE3LC41NV0sWzEuMDksLjE2LC41OF0sWzEuMDcsLjAyLC41OF0sWzEuMDIsLS4wNCwuNTVdXS5tYXAoKFtkLHksYl0pPT5zKGwqZCx5LGIpKSwuODUsbyl9bGV0IGk9Wy4uLm4uc2xpY2UoMywxNildLGE9W1stLjg2LC44NiwuMjVdLFstLjUsMS4xNywuNF0sWzAsMS4yNywuNDVdLFsuNSwxLjE3LC40XSxbLjg2LC44NiwuMjVdXS5tYXAobD0+cyguLi5sKSk7dGhpcy5zaGFwZSh0LFsuLi5pLC4uLmFdLHIpLHRoaXMuZmFkZS5mZWF0dXJlczwxJiYodC5iZWdpblBhdGgoKSxWKHQsWy4uLmksLi4uYV0sITApLHRoaXMuc3Ryb2tlKHQsMS4xKigxLXRoaXMuZmFkZS5mZWF0dXJlcykscikpLHQuc2F2ZSgpLHQuYmVnaW5QYXRoKCksVih0LFsuLi5pLC4uLmFdLCEwKSx0LmNsaXAoKSx0Lmdsb2JhbEFscGhhKj0uMjI7Zm9yKGxldCBsIG9mWy0xLDFdKXtsZXRbYyx1XT1zKGwqLjU2LC0uMiwuMDgpO3QuYmVnaW5QYXRoKCksdC5lbGxpcHNlKGMsdSxlLlMqLjA3MixlLlMqLjA1NSxlLmxlYW4sMCxkdCksdGhpcy5maWxsKHQsdGhpcy50b25lKEouY29yYWwpKX10Lmdsb2JhbEFscGhhLz0uMjIsdGhpcy5sb29rLmJlYXJkJiZ0aGlzLmJlYXJkKHQsZSksdC5yZXN0b3JlKCl9YmVhcmQodCxlKXtsZXR7bzpzLHBhcnQ6bixTOnIsYXQ6b309ZSxpPW4oImxpcHNPdXQiKSxhPW4oIm5vc2UiKVszXSxsPVtEKGFbMF0saVszXVswXSwuNDUpLEQoYVsxXSxpWzNdWzFdLC40NSldLGM9cy5zbGljZSg0LDE1KS5tYXAoKFt5LGJdLEgpPT57bGV0IHY9MSsuMDUqTWF0aC5zaW4oSC8xMCpNYXRoLlBJKTtyZXR1cm5bZS5taWRbMF0rKHktZS5taWRbMF0pKnYsZS5taWRbMV0rKGItZS5taWRbMV0pKnZdfSksdT0oeSxiLEgpPT5vKHkqYixILC4xKSxmPVt1KC0xLC45LC0uMDIpLHUoLTEsLjc0LC0uMzYpLFtpWzBdWzBdLXIqLjAzNSxpWzBdWzFdLXIqLjAzXV0sZD1bW2lbNl1bMF0rciouMDM1LGlbNl1bMV0tciouMDNdLHUoMSwuNzQsLS4zNiksdSgxLC45LC0uMDIpXTt0aGlzLnNoYXBlKHQsWy4uLmMsLi4uZixbaVsxXVswXSxEKGlbMV1bMV0sbFsxXSwuOCldLGwsW2lbNV1bMF0sRChpWzVdWzFdLGxbMV0sLjgpXSwuLi5kXSx0aGlzLmluayksdGhpcy5zaGFwZSh0LFtbaVswXVswXStyKi4wMixpWzBdWzFdXSxbaVsyXVswXSxpWzJdWzFdLXIqLjAxMl0sW2lbNF1bMF0saVs0XVsxXS1yKi4wMTJdLFtpWzZdWzBdLXIqLjAyLGlbNl1bMV1dLFtpWzhdWzBdLGlbOF1bMV0rciouMDE4XSxbaVsxMF1bMF0saVsxMF1bMV0rciouMDE4XV0sdGhpcy50b25lKHRoaXMuc2tpbikpfWZlYXR1cmVzKHQsZSl7bGV0e3BhcnQ6cyxTOm4sdHVybjpyfT1lLG89cygibm9zZSIpLGk9dGhpcy50b25lKFgodGhpcy5za2luLEouaW5rLC43MikpLGE9cj4wPzU6NCxsPWE9PT01PzQ6NSxjPW9bM10sdT1vW2FdLGY9b1tsXTt0aGlzLmJydXNoKHQsW1tEKGZbMF0sY1swXSwuMDIpLEQoZlsxXSxjWzFdLC0uMjUpXSxbRChmWzBdLGNbMF0sLjA2KSxEKGZbMV0sY1sxXSwuMzUpXSxbRChmWzBdLGNbMF0sLjUpLGNbMV0rbiouMDA4XSxbY1swXSxjWzFdK24qLjAyXSxbRCh1WzBdLGNbMF0sLjUpLGNbMV0rbiouMDA4XSxbRCh1WzBdLGNbMF0sLjA2KSxEKHVbMV0sY1sxXSwuMzUpXSxbRCh1WzBdLGNbMF0sLjAyKSxEKHVbMV0sY1sxXSwtLjI1KV1dLDEuMTUsaSwuMiwuMik7Zm9yKGxldFtkLHldb2ZbWyJleWVBIiwwXSxbImV5ZUIiLDFdXSl0aGlzLmV5ZSh0LHMoZCkscygiaXJpcyIpW3ldLG4pO3RoaXMubW91dGgodCxzKCJsaXBzT3V0IikscygibGlwc0luIiksbil9ZXllKHQsZSxzLG4pe2xldCByPShlWzBdWzBdK2VbNF1bMF0pLzIsbz0oZVswXVsxXStlWzRdWzFdKS8yLGk9MS4yNjtlPWUubWFwKChbRSxDXSk9PltyKyhFLXIpKmksbysoQy1vKSppXSk7bGV0W2EsbCxjLHUsZixkLHksYl09ZSxIPU1hdGguaHlwb3QoZlswXS1hWzBdLGZbMV0tYVsxXSksdj0oTWF0aC5oeXBvdChsWzBdLWJbMF0sbFsxXS1iWzFdKStNYXRoLmh5cG90KGNbMF0teVswXSxjWzFdLXlbMV0pK01hdGguaHlwb3QodVswXS1kWzBdLHVbMV0tZFsxXSkpLzMsST1NYXRoLm1heCgwLE1hdGgubWluKDEsKHYvSC0uMDgpLy4xOCkpO2lmKEk+LjA2KXtsZXQgRT0ocCx3KT0+W3BbMF0scFsxXS1uKi4wMzIqdypJXSxDPVthLEUobCwxKSxFKGMsMS4zNSksRSh1LDEpLGZdLEI9W2QseSxiXS5tYXAocD0+RShwLC0uNikpLGo9biouMDQzLGc9cisoc1swXS1yKSoxLjEsTT1vKyhzWzFdLW8pKjEuMS1uKi4wMDY7dC5zYXZlKCksdC5iZWdpblBhdGgoKSxWKHQsQyksVih0LFtmLC4uLkIsYV0sITEsITEpLHQuY2xvc2VQYXRoKCksdGhpcy5maWxsKHQsdGhpcy50b25lKEouY3JlYW0pKSx0LmNsaXAoKSx0LmJlZ2luUGF0aCgpLHQuYXJjKGcsTSxqLDAsZHQpLHRoaXMuZmlsbCh0LHRoaXMuaW5rKSx0LmJlZ2luUGF0aCgpLHQuYXJjKGcraiouMzIsTS1qKi4zNixqKi4zLDAsZHQpLHRoaXMuZmlsbCh0LHRoaXMudG9uZShKLmNyZWFtKSksdC5yZXN0b3JlKCksdGhpcy5icnVzaCh0LEMsMS43NSx0aGlzLmluaywuNDUsLjQ1KX1lbHNle2xldCBFPShDLEIpPT5bKENbMF0rQlswXSkvMiwoQ1sxXStCWzFdKS8yK24qLjAxMl07dGhpcy5icnVzaCh0LFthLEUobCxiKSxFKGMseSksRSh1LGQpLGZdLDEuNyx0aGlzLmluaywuNCwuNCl9fW1vdXRoKHQsZSxzLG4pe2xldFsscixvLGksYSxsLCxjLHUsZixkLHldPXMsW2IsSF09W3NbMF0sc1s2XV0sdj1NYXRoLmh5cG90KGlbMF0tZlswXSxpWzFdLWZbMV0pL24sST0obSx4KT0+W0QobVswXSx4WzBdLC43KSxEKG1bMV0seFsxXSwuNyldLEU9KFttLHhdKT0+W20seC1uKm1zXSxDPUUoSShiLGVbMF0pKSxCPUUoSShILGVbNl0pKSxqPXRoaXMudG9uZShYKHRoaXMuc2tpbiwiI2I4MzIzYyIsLjQyKSksZz10aGlzLnRvbmUoWCh0aGlzLnNraW4sIiNkODU1NWEiLC40NikpLE09dj4uMDI/bnVsbDpbcixvLGksYSxsXS5tYXAoKG0seCk9PntsZXQgVD1beSxkLGYsdSxjXVt4XTtyZXR1cm5bKG1bMF0rVFswXSkvMiwobVsxXStUWzFdKS8yXX0pO2lmKHRoaXMuc2hhcGUodCxbQywuLi5NPz9beSxkLGYsdSxjXSxCLC4uLmUuc2xpY2UoNyldLGcpLHRoaXMuc2hhcGUodCxbQywuLi5lLnNsaWNlKDEsNiksQiwuLi4oTT8/W3IsbyxpLGEsbF0pLnNsaWNlKCkucmV2ZXJzZSgpXSxqKSxNKXt0aGlzLmJydXNoKHQsW0MsLi4uTSxCXSwxLjM1LHRoaXMuaW5rLC41LC41KTtyZXR1cm59bGV0IHA9W0MscixvLGksYSxsLEJdLHc9TWF0aC5oeXBvdChCWzBdLUNbMF0sQlsxXS1DWzFdKS9uO3Quc2F2ZSgpLHQuYmVnaW5QYXRoKCksVih0LFsuLi5wLGMsdSxmLGQseV0sITApLHRoaXMuZmlsbCh0LHRoaXMuaW5rKSx0LmNsaXAoKSx2Pi4xJiYodC5iZWdpblBhdGgoKSx0LmVsbGlwc2UoZlswXSxmWzFdK24qLjAxMix3Km4qLjI3LG4qLjA1LDAsMCxkdCksdGhpcy5maWxsKHQsdGhpcy50b25lKCIjZTA1MjVhIikpKSx3Pi4yNiYmdj4uMDM1JiYodC5iZWdpblBhdGgoKSxWKHQscCksdC5saW5lVG8oQlswXSxCWzFdKSxWKHQsW2wsYSxpLG8scl0ubWFwKChbbSx4XSk9PlttLHgrbipNYXRoLm1pbiguMDQ1LHYqLjU1KV0pLCExLCExKSx0LmNsb3NlUGF0aCgpLHRoaXMuZmlsbCh0LHRoaXMudG9uZShKLmNyZWFtKSkpLHQucmVzdG9yZSgpfWdsYXNzZXModCxlKXtsZXR7cGFydDpzLFM6bixhdDpyfT1lLG89biouMTQ4LGk9WyJleWVBIiwiZXllQiJdLm1hcChkPT57bGV0IHk9cyhkKTtyZXR1cm5bKHlbMF1bMF0reVs0XVswXSkvMiwoeVswXVsxXSt5WzRdWzFdKS8yK24qLjAxMl19KTt0LmJlZ2luUGF0aCgpO2ZvcihsZXRbZCx5XW9mIGkpdC5tb3ZlVG8oZCtvLHkpLHQuYXJjKGQseSxvLDAsZHQpO2xldFthLGxdPWksYz1NYXRoLmh5cG90KGxbMF0tYVswXSxsWzFdLWFbMV0pfHwxLHU9KGxbMF0tYVswXSkvYyxmPShsWzFdLWFbMV0pL2M7Vih0LFtbYVswXSt1Km8sYVsxXStmKm9dLFsoYVswXStsWzBdKS8yLChhWzFdK2xbMV0pLzItbiouMDJdLFtsWzBdLXUqbyxsWzFdLWYqb11dKSxWKHQsW1thWzBdLXUqbyxhWzFdLWYqb10scigtMSwuMiwuNDUpXSksVih0LFtbbFswXSt1Km8sbFsxXStmKm9dLHIoMSwuMiwuNDUpXSksdGhpcy5zdHJva2UodCwxLjA1KX1iYWNrSGFpcih0LGUpe2xldHthdDpzfT1lLG49dGhpcy5sb29rLmhhaXIscj1vPT5vLm1hcChpPT5zKC4uLmkpKTtpZihuPT09ImxvbmciJiZ0aGlzLnNoYXBlKHQscihbWy0uNiwxLjIsLjRdLFstMS4xNiwuNzUsLjddLFstMS4zLDAsLjldLFstMS4zNCwtLjcsMV0sWy0xLjQyLC0xLjM1LDFdLFstLjk1LC0xLjYyLDFdLFswLC0xLjQsMV0sWy45NSwtMS42MiwxXSxbMS40MiwtMS4zNSwxXSxbMS4zNCwtLjcsMV0sWzEuMywwLC45XSxbMS4xNiwuNzUsLjddLFsuNiwxLjIsLjRdXSksdGhpcy5pbmspLG49PT0iYnVuIiYmKHRoaXMuc2hhcGUodCxyKFtbLS40NCwxLjQyLC44XSxbLS41MiwxLjc4LC45XSxbLS4yLDIuMDgsLjk1XSxbLjIyLDIuMDgsLjk1XSxbLjUyLDEuNzgsLjldLFsuNDQsMS40MiwuOF0sWzAsMS4zLC43XV0pLHRoaXMuaW5rKSx0aGlzLmJydXNoKHQscihbWy0uMzQsMS40NywuOF0sWzAsMS40LC43NV0sWy4zNCwxLjQ3LC44XV0pLDIuNix0aGlzLnRvbmUoSi5jb3JhbCksLjgsLjgpKSxuPT09ImxvY3MiKWZvcihsZXQgbyBvZlstMSwxXSlmb3IobGV0W2ksYSxsLGNdb2ZbWy40NSwxLjIyLC0uOTUsMS42Ml0sWy42LDEuMTYsLTEuMywxLjQ0XSxbLjc2LDEuMDQsLTEuMTIsMS4yNl0sWy45LC44NCwtMS4zOCwxLjA5XV0pdC5iZWdpblBhdGgoKSxWKHQscihbW28qaSxhLC42XSxbbyooYy0uMSksLjU1LC44XSxbbyooYysuMDIpLC0uMywuOV0sW28qYyxsLC45XV0pKSx0aGlzLnN0cm9rZSh0LDUuNik7bj09PSJjdXJscyImJnRoaXMuY3VybHModCxlKX1jdXJscyh0LGUpe2xldHthdDpzfT1lLG49MTMscj1bXTtmb3IobGV0IG89MDtvPD1uO28rKyl7bGV0IGk9RCgtLjQyLE1hdGguUEkrLjQyLG8vbik7ci5wdXNoKFtNYXRoLmNvcyhpKSoxLjE2LC40NitNYXRoLnNpbihpKSoxXSl9dC5iZWdpblBhdGgoKSxWKHQsci5tYXAoKFtvLGldKT0+cyhvLGksLjUpKSwhMCksdGhpcy5maWxsKHQsdGhpcy5pbmspO2ZvcihsZXRbbyxbaSxhXV1vZiByLmVudHJpZXMoKSl7bGV0W2wsY109cyhpLGEsLjU1KTt0LmJlZ2luUGF0aCgpLHQuYXJjKGwsYyxlLlMqKC4xMjUrbyUzKi4wMTMpLDAsZHQpLHRoaXMuZmlsbCh0LHRoaXMuaW5rKX19ZnJvbnRIYWlyKHQsZSl7bGV0e2F0OnMsbzpufT1lLHI9dGhpcy5sb29rLmhhaXIsbz1kPT5kLm1hcCh5PT5zKC4uLnkpKSxpPW5bMTVdLGE9blszXSxsPXRoaXMudG9uZShYKEouaW5rLEouc2VhbSwuNzUpKTtpZihyPT09Im5vbmUiKXJldHVybjtpZihyPT09InNob3J0Iil7bGV0IGQ9eT0+W0QoeVswXSxlLm1pZFswXSwuMikseVsxXStlLlMqLjAyXTt0aGlzLnNoYXBlKHQsW2QoblsxNV0pLC4uLm8oW1stMS4wMiwuMywuMjJdLFstMS4wNSwuNywuMzVdLFstLjg2LDEuMTQsLjQyXSxbLS4zNiwxLjM4LC40NV0sWy4zNiwxLjM4LC40NV0sWy44NiwxLjE0LC40Ml0sWzEuMDUsLjcsLjM1XSxbMS4wMiwuMywuMjJdXSksZChuWzNdKSwuLi5vKFtbLjg2LC41MiwuMDhdLFsuNzksLjczLC4wNF0sWy40LC44MSwwXSxbMCwuODMsMF0sWy0uNCwuODEsMF0sWy0uNzksLjczLC4wNF0sWy0uODYsLjUyLC4wOF1dKV0sdGhpcy5pbmspO3JldHVybn1pZihyPT09ImN1cmxzIil7bGV0IGQ9W1stLjk4LC40NV0sWy0uNzYsLjc2XSxbLS40LC44Nl0sWzAsLjldLFsuNCwuODZdLFsuNzYsLjc2XSxbLjk4LC40NV1dO3RoaXMuc2hhcGUodCxbaSwuLi5vKFtbLTEuMDYsLjgsLjRdLFstLjcsMS4yNCwuNDVdLFswLDEuNDIsLjVdLFsuNywxLjI0LC40NV0sWzEuMDYsLjgsLjRdXSksYSwuLi5vKGQuc2xpY2UoMSwtMSkucmV2ZXJzZSgpLm1hcCh5PT5bLi4ueSwuMDJdKSldLHRoaXMuaW5rKTtmb3IobGV0W3ksYl1vZiBkKXtsZXRbSCx2XT1zKHksYisuMDcsLjAzKTt0LmJlZ2luUGF0aCgpLHQuYXJjKEgsdixlLlMqLjA4NSwwLGR0KSx0aGlzLmZpbGwodCx0aGlzLmluayl9Zm9yKGxldFt5LGJdb2ZbWy0uNSwxLjMyXSxbLjEsMS41XSxbLjYyLDEuMjJdLFstLjk1LC45NV0sWy0uMTQsMS4xNF1dKXRoaXMuYnJ1c2godCxvKFtbeS0uMSxiLC40XSxbeSxiKy4wOSwuNF0sW3krLjEsYiwuNF1dKSwuOSxsKTtyZXR1cm59aWYocj09PSJ3cmFwIil7bGV0IGQ9dGhpcy50b25lKEouY29yYWwpLHk9dGhpcy50b25lKCIjYTkyYTI0Iik7dGhpcy5zaGFwZSh0LFtzKC0uOTgsLjQyLC4xKSwuLi5vKFtbLTEuMTgsLjg1LC40XSxbLTEuMDYsMS40NSwuNTVdLFstLjM2LDEuODIsLjZdLFsuNSwxLjc2LC42XSxbMS4xMiwxLjM0LC41NV0sWzEuMTgsLjgsLjRdXSkscyguOTgsLjQyLC4xKSwuLi5vKFtbLjcyLC43MiwuMDJdLFswLC44NCwwXSxbLS43MiwuNzIsLjAyXV0pXSxkKTtmb3IobGV0IGIgb2ZbW1stMSwuNjIsLjFdLFstLjMsMSwuMV0sWy41LDEuNCwuNF0sWy44NiwxLjU1LC41XV0sW1stMS4wOCwuOTUsLjNdLFstLjUsMS4yNiwuM10sWy4xLDEuNjIsLjVdXSxbWzEsLjYyLC4xXSxbLjUsMSwuMV0sWy4zLDEuMTQsLjFdXV0pdGhpcy5icnVzaCh0LG8oYiksMS4xLHkpO3RoaXMuc2hhcGUodCxvKFtbLjA1LDEuMSwwXSxbLS4yLDEuMzYsMF0sWy4wOCwxLjUsMF0sWy4zOCwxLjM0LDBdLFsuMjgsMS4wOCwwXV0pLHRoaXMudG9uZSgiI2ZmOGE1YyIpKSx0aGlzLmJydXNoKHQsbyhbWy4wMiwxLjE4LDBdLFsuMSwxLjMsMF0sWy4yOCwxLjQsMF1dKSwxLHkpO3JldHVybn1sZXQgYz1vKFtbLTEuMDcsLjcyLC40XSxbLS43NCwxLjIyLC41XSxbMCwxLjQyLC41NV0sWy43NCwxLjIyLC41XSxbMS4wNywuNzIsLjRdXSksdT1vKHI9PT0ibG9uZyI/W1suOSwuNSwuMV0sWy42MiwuODIsLjAyXSxbLjE0LDEuMDYsMF0sWy0uNDIsLjg2LDBdLFstLjg2LC41LC4wNV1dOltbLjgyLC42OCwuMDVdLFsuNCwuODgsMF0sWzAsLjkzLDBdLFstLjQsLjg4LDBdLFstLjgyLC42OCwuMDVdXSk7dGhpcy5zaGFwZSh0LFtpLC4uLmMsYSwuLi51XSx0aGlzLmluayk7bGV0IGY9cj09PSJsb2NzIj9bLS42NiwtLjM0LDAsLjM0LC42Nl06cj09PSJidW4iP1stLjUsMCwuNV06W107Zm9yKGxldCBkIG9mIGYpdGhpcy5icnVzaCh0LG8oW1tkLC45Ni1kKmQqLjMsMF0sW2QqLjgsMS4xNC1kKmQqLjIsLjNdLFtkKi41NSwxLjMyLC41XV0pLC45LGwpO3I9PT0ibG9uZyImJnRoaXMuYnJ1c2godCxvKFtbLjE0LDEuMDgsMF0sWy4yLDEuMjQsLjNdLFsuMTQsMS40LC41XV0pLDEsbCl9aGVhcnQodCxlLHMsbixyKXtsZXR7aGVhcnQ6byxiaWc6aX09dGhpcy5mYWRlLGE9TWF0aC5tYXgobyxpKTtpZighYSlyZXR1cm47bGV0IGw9SyhpKSxjPXRoaXMuc3BvdD8/W2UvMixzKi40Ml0sdT1EKGNbMF0sZS8yLGwpLGY9RChjWzFdLHMqLjQsbCksZD1EKG4qRCguMDYyLC4xMyx0aGlzLm5lYXI/PzApLG4qLjUsbCkseT10aGlzLmJlYXQsYj15PT1udWxsLEg9Yj8wOnk8OTA/eS85MDpNYXRoLm1heCgwLDEtKHktOTApLzMzMCkqKjIsdj1vPjA/SyhvKTowLEk9cihKLmNvcmFsKSxFPUI9Pnt0LnNhdmUoKSx0LnRyYW5zbGF0ZSh1LGYpLHQuc2NhbGUoQixCKSx0LmJlZ2luUGF0aCgpLHQubW92ZVRvKDAsLjg4KSx0LmJlemllckN1cnZlVG8oLS4yMiwuNzQsLTEuMDQsLjI4LC0xLjAyLC0uMzIpLHQuYmV6aWVyQ3VydmVUbygtMSwtLjkyLC0uMjIsLS45OCwwLC0uNDIpLHQuYmV6aWVyQ3VydmVUbyguMjIsLS45OCwxLC0uOTIsMS4wMiwtLjMyKSx0LmJlemllckN1cnZlVG8oMS4wNCwuMjgsLjIyLC43NCwwLC44OCksdC5jbG9zZVBhdGgoKSx0LnJlc3RvcmUoKX0sQz1NYXRoLm1heChsLCh0aGlzLm5lYXI/PzApKi41NSk7aWYoIWImJnk8NjIwJiZ2JiZDPjApZm9yKGxldCBCIG9mWzAsMTMwXSl7bGV0IGo9KHktQikvNDkwO2o8PTB8fGo+PTF8fChFKGQqKDEuMStqKi43NSkpLHQuZ2xvYmFsQWxwaGE9KDEtaikqKjEuNSouNTUqQyp2LHRoaXMuc3Ryb2tlKHQsMS42LEkpKX1FKGQqKDErSCpEKC4zLC4xMyxsKSkpLHQuZ2xvYmFsQWxwaGE9SyhhKSp2LHRoaXMuZmlsbCh0LEkpLHY8MSYmKHQuZ2xvYmFsQWxwaGE9SyhhKSooMS12KSx0aGlzLnN0cm9rZSh0LDEuNSxyKCIjOGU4NmI4IikpKSx0Lmdsb2JhbEFscGhhPTF9fSxLPWg9PmgqaCooMy0yKmgpLG1zPS4wMTY7ZnVuY3Rpb24gbmUoaCl7bGV0IHQ9bD0+W2hbbCoyXSxoW2wqMisxXV0sZT10KDApLHM9dCg5KSxuPXQoMTQpLHI9dCg0KSxvPWw9PntsZXQgYz10KGwpLHU9ZVswXS1zWzBdLGY9ZVsxXS1zWzFdO3JldHVybiAyKigoY1swXS1zWzBdKSp1KyhjWzFdLXNbMV0pKmYpLyh1KnUrZipmfHwxKS0xfSxbaV09WS5icm93QSxbYV09WS5icm93QjtyZXR1cm57YnJvdzpNYXRoLm1heChvKGkrMiksbyhhKzIpKSx4OihuWzBdK3JbMF0pLzIseTooZVsxXStzWzFdKS8yLGg6TWF0aC5oeXBvdChlWzBdLXNbMF0sZVsxXS1zWzFdKX19ZnVuY3Rpb24gdmUoKXtsZXQgaD1uZXcgRmxvYXQzMkFycmF5KG90KjIpO2ZvcihsZXQgZT0wO2U8MTg7ZSsrKXtsZXQgcz1lLzE4KmR0O2hbZSoyXT0uNjY3K01hdGguc2luKHMpKi4xNDUsaFtlKjIrMV09LjQyLU1hdGguY29zKHMpKi4xOH1mb3IobGV0IGUgb2ZbWS5icm93QSxZLmJyb3dCXSlmb3IobGV0IHM9ZVswXTtzPGVbMV07cysrKWhbcyoyXT0uNjY3LGhbcyoyKzFdPS4zMjtsZXRbdF09WS5ub3NlO3JldHVybiBoWyh0KzIpKjJdPS42NjcsaFsodCsyKSoyKzFdPS40NCxofXZhciB0dD17c3RhdHVzOjAscHVsc2U6MSxicmVhdGg6MixmYWNlOjMsdm9pY2U6NCxlbXB0eToxNX0saXQ9NjAsV3Q9MTI1LHlzPTEyMDAsYnM9ODt2YXIgcmU9Y2xhc3N7YXQ9MDt1c2VkPTA7Y29uc3RydWN0b3IodCl7dGhpcy5ieXRlcz10fWJpdCgpe2lmKHRoaXMuYXQ+PXRoaXMuYnl0ZXMubGVuZ3RoKXRocm93IG5ldyBFcnJvcigicGFja2V0IHRvbyBzaG9ydCIpO2xldCB0PXRoaXMuYnl0ZXNbdGhpcy5hdF0+PjctdGhpcy51c2VkJjE7cmV0dXJuKyt0aGlzLnVzZWQ9PT04JiYodGhpcy51c2VkPTAsdGhpcy5hdCsrKSx0fWJpdHModCl7bGV0IGU9MDtmb3IoO3QtLTspZT1lPDwxfHRoaXMuYml0KCk7cmV0dXJuIGV9Zmx1c2goKXt0aGlzLnVzZWQmJih0aGlzLnVzZWQ9MCx0aGlzLmF0KyspfWJ5dGUoKXtpZih0aGlzLmZsdXNoKCksdGhpcy5hdD49dGhpcy5ieXRlcy5sZW5ndGgpdGhyb3cgbmV3IEVycm9yKCJwYWNrZXQgdG9vIHNob3J0Iik7cmV0dXJuIHRoaXMuYnl0ZXNbdGhpcy5hdCsrXX12YXJpbnQoKXtsZXQgdD0wLGU9MSxzO2RvIHM9dGhpcy5ieXRlKCksdCs9KHMmMTI3KSplLGUqPTEyODt3aGlsZShzPjEyNyk7cmV0dXJuIHR9cmljZSh0KXtsZXQgZT0wO2Zvcig7ZTxJZSYmdGhpcy5iaXQoKTspZSsrO3JldHVybiB3cyhlPT09SWU/dGhpcy5iaXRzKDEzKTplPDx0fHRoaXMuYml0cyh0KSl9fSxJZT0xMjt2YXIgd3M9aD0+aCYxPy0oaCsxKS8yOmgvMjt2YXIgX2U9NTEyLE1zPSgpPT4oe2N4OjAsY3k6MCxyZWw6bmV3IEludDMyQXJyYXkob3QqMil9KTtmdW5jdGlvbiBrcyhoLHQpe2xldCBlPW5ldyBJbnQzMkFycmF5KG90KjIpO2ZvcihsZXQgcz0wO3M8b3Q7cysrKXtsZXQgbj1oW3MqMl0scj1oW3MqMisxXTtlW3MqMl09bitNYXRoLnJvdW5kKCh0WzBdKm4rdFsxXSpyKS9fZSksZVtzKjIrMV09citNYXRoLnJvdW5kKCh0WzJdKm4rdFszXSpyKS9fZSl9cmV0dXJuIGV9dmFyIFJ0PWNsYXNze2ZhY2U9bnVsbDtkZWNvZGUodCl7aWYodFswXT09PXR0LmVtcHR5KXJldHVybiBudWxsO2xldCBlPW5ldyByZSh0KSxzPWUuYnl0ZSgpLG49ZS52YXJpbnQoKTtpZihzPT09dHQuc3RhdHVzKXtsZXQgcj1lLmJ5dGUoKTtyZXR1cm57a2luZDpzLHQ6bixwcmVzZW50OiEhKHImMSksaGVhcnRIaWRkZW46ISEociYyKX19aWYocz09PXR0LnB1bHNlKXtsZXQgcj1lLmJ5dGUoKSxvPVtdLGk9bjtmb3IobGV0IGE9MDthPChyJjYzKTthKyspaS09ZS52YXJpbnQoKSpicyxvLnVuc2hpZnQoaSk7cmV0dXJue2tpbmQ6cyx0Om4sYmVhdHM6byxoZWFydEhpZGRlbjohIShyJjEyOCksc2xvdzohIShyJjY0KX19aWYocz09PXR0LmJyZWF0aCl7bGV0IHI9ZS5ieXRlKCksbz1bXTtmb3IobGV0IGk9MDtpPChyJjEyNyk7aSsrKW8ucHVzaChlLmJ5dGUoKS8yNTUpO3JldHVybntraW5kOnMsdDpuLHZhbHVlczpvLHN0ZWFkeTohIShyJjEyOCl9fWlmKHM9PT10dC5mYWNlKXtsZXQgcj1lLmJ5dGUoKSoyLG89ZS5ieXRlKCksaT1bXTtpZihvJjEyOCYmKHRoaXMuZmFjZT1NcygpKSwhdGhpcy5mYWNlKXJldHVybiBudWxsO2ZvcihsZXQgYT0wO2E8KG8mNjMpO2ErKyl7bGV0IGw9ZS5iaXRzKDMpLGM9dGhpcy5mYWNlLmN4K2UucmljZSgzKSx1PXRoaXMuZmFjZS5jeStlLnJpY2UoMyksZD1rcyh0aGlzLmZhY2UucmVsLFtlLnJpY2UoMiksZS5yaWNlKDIpLGUucmljZSgyKSxlLnJpY2UoMildKS5tYXAoeT0+eStlLnJpY2UobCkpO3RoaXMuZmFjZT17Y3g6YyxjeTp1LHJlbDpkfSxpLnB1c2goRmxvYXQzMkFycmF5LmZyb20oZCwoeSxiKT0+KHkrKGIlMj91OmMpKS95cykpfXJldHVybntraW5kOnMsdDpuLHN0ZXA6cixmcmFtZXM6aSx0YWxraW5nOiEhKG8mNjQpfX1pZihzPT09dHQudm9pY2Upe2xldCByPVtdO2ZvcihsZXQgbz1lLmJ5dGUoKTtvPjA7by0tKXtsZXQgaT1lLnZhcmludCgpO2lmKGUuYXQraT50Lmxlbmd0aCl0aHJvdyBuZXcgRXJyb3IoInBhY2tldCB0b28gc2hvcnQiKTtyLnB1c2godC5zbGljZShlLmF0LGUuYXQraSkpLGUuYXQrPWl9cmV0dXJue2tpbmQ6cyx0Om4scGllY2VzOnJ9fXRocm93IG5ldyBFcnJvcihgdW5rbm93biBwYWNrZXQgJHtzfWApfX07dmFyIHB0PXtwdWxzZTouMyxicmVhdGg6MS41LHZvaWNlOjEwLGZhY2U6MTQsc21vb3RoRmFjZToyMH07dmFyIEVlPTE7dmFyIFBlPTQ7ZnVuY3Rpb24gYWUoaCl7bGV0IHQ9W10sZT0zO2Zvcig7ZTxoLmxlbmd0aDspe2xldCBzPWhbZSsrXTtpZihzJjEyOCYmKHM9cyYxMjd8aFtlKytdPDw3KSxlK3M+aC5sZW5ndGgpYnJlYWs7dC5wdXNoKGguc3ViYXJyYXkoZSxlK3MpKSxlKz1zfXJldHVybntzZXE6aFsxXTw8OHxoWzJdLHBhY2tldHM6dH19dmFyIENlPVsidnA4IiwiYXZjMS40MjAwMWYiXSxDdD1jbGFzc3tvbj0hMTtzZXE9MDt3YWl0aW5nPW5ldyBNYXA7c2VudD0wO2ticHM9MDtiaXRzPTE4MDtuPTA7c2luY2U9MDtjb25zdHJ1Y3Rvcih0LGUpe3RoaXMuc291cmNlPXQsdGhpcy5zZW5kPWV9c3RhdGljIGdldCBhYmxlKCl7cmV0dXJuISEoZ2xvYmFsVGhpcy5WaWRlb0VuY29kZXImJmdsb2JhbFRoaXMuVmlkZW9GcmFtZSl9c3RhcnQodCl7dGhpcy5iaXRzPU1hdGgubWluKDI2MCx0KSwhdGhpcy5vbiYmKHRoaXMub249ITAsdGhpcy53YWl0aW5nLmNsZWFyKCksdGhpcy5rZXk9ITAsdGhpcy5zaW5jZT1wZXJmb3JtYW5jZS5ub3coKSx0aGlzLnNlbnQ9MCx0aGlzLnRpbWVyPXNldEludGVydmFsKCgpPT50aGlzLnRha2UoKS5jYXRjaChlPT57Y29uc29sZS53YXJuKCJmaWxtIixlKSx0aGlzLnN0b3AoKX0pLDY2KSl9c3RvcCgpe3RoaXMub249ITEsY2xlYXJJbnRlcnZhbCh0aGlzLnRpbWVyKSx0aGlzLmVuY29kZXImJnRoaXMuZW5jb2Rlci5zdGF0ZSE9PSJjbG9zZWQiJiZ0aGlzLmVuY29kZXIuY2xvc2UoKSx0aGlzLmVuY29kZXI9bnVsbCx0aGlzLmticHM9MH1hc3luYyByZWFkeSh0LGUpe2xldCBzPWAke3R9eCR7ZX06JHtNYXRoLnJvdW5kKHRoaXMuYml0cy80MCl9YDtpZih0aGlzLmVuY29kZXImJnM9PT10aGlzLnNoYXBlKXJldHVybiEwO2lmKCF0aGlzLmNvZGVjKXtmb3IobGV0IG4gb2YgQ2UpaWYoYXdhaXQgVmlkZW9FbmNvZGVyLmlzQ29uZmlnU3VwcG9ydGVkKHRoaXMuc2V0dXAobix0LGUpKS50aGVuKHI9PnIuc3VwcG9ydGVkLCgpPT4hMSkpe3RoaXMuY29kZWM9bjticmVha319cmV0dXJuIXRoaXMuY29kZWN8fCF0aGlzLm9uPyExOih0aGlzLmVuY29kZXJ8fCh0aGlzLmVuY29kZXI9bmV3IFZpZGVvRW5jb2Rlcih7b3V0cHV0Om49PnRoaXMub3V0KG4pLGVycm9yOm49Pntjb25zb2xlLndhcm4oImZpbG0iLG4pLHRoaXMuZW5jb2Rlcj1udWxsfX0pKSx0aGlzLmVuY29kZXIuY29uZmlndXJlKHRoaXMuc2V0dXAodGhpcy5jb2RlYyx0LGUpKSx0aGlzLnNoYXBlPXMsdGhpcy5rZXk9ITAsITApfXNldHVwKHQsZSxzKXtyZXR1cm57Y29kZWM6dCx3aWR0aDplLGhlaWdodDpzLGJpdHJhdGU6dGhpcy5iaXRzKjFlMyxmcmFtZXJhdGU6MTUsbGF0ZW5jeU1vZGU6InJlYWx0aW1lIiwuLi50PT09InZwOCI/e306e2F2Yzp7Zm9ybWF0OiJhbm5leGIifX19fWFzeW5jIHRha2UoKXtpZih0aGlzLnRha2luZ3x8dGhpcy53YWl0aW5nLnNpemU+Nyl7dGhpcy53YWl0aW5nLnNpemU+NyYmKHRoaXMuaGVsZD0hMCk7cmV0dXJufWxldCB0PXRoaXMuc291cmNlKCksZT10Py52aWRlb1dpZHRofHx0Py53aWR0aCxzPXQ/LnZpZGVvSGVpZ2h0fHx0Py5oZWlnaHQ7aWYoISghZXx8IXN8fHQucmVhZHlTdGF0ZTwyKSl7dGhpcy50YWtpbmc9ITA7dHJ5e2xldCBuPTMyMC9NYXRoLm1heChlLHMpLHI9TWF0aC5yb3VuZChlKm4vMikqMixvPU1hdGgucm91bmQocypuLzIpKjI7aWYoIWF3YWl0IHRoaXMucmVhZHkocixvKXx8IXRoaXMuZW5jb2RlcilyZXR1cm47dGhpcy5jYW52YXM/Pz1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJjYW52YXMiKSwodGhpcy5jYW52YXMud2lkdGghPT1yfHx0aGlzLmNhbnZhcy5oZWlnaHQhPT1vKSYmKHRoaXMuY2FudmFzLndpZHRoPXIsdGhpcy5jYW52YXMuaGVpZ2h0PW8pLHRoaXMuY2FudmFzLmdldENvbnRleHQoIjJkIix7YWxwaGE6ITF9KS5kcmF3SW1hZ2UodCwwLDAscixvKTtsZXQgaT1uZXcgVmlkZW9GcmFtZSh0aGlzLmNhbnZhcyx7dGltZXN0YW1wOk1hdGgucm91bmQocGVyZm9ybWFuY2Uubm93KCkqMWUzKX0pO3RoaXMuZW5jb2Rlci5lbmNvZGUoaSx7a2V5RnJhbWU6dGhpcy5rZXl8fHRoaXMubiU5MD09PTB9KSx0aGlzLmtleT0hMSx0aGlzLm4rKyxpLmNsb3NlKCl9ZmluYWxseXt0aGlzLnRha2luZz0hMX19fW91dCh0KXtsZXQgZT1uZXcgVWludDhBcnJheSh0LmJ5dGVMZW5ndGgpO3QuY29weVRvKGUpLHRoaXMuc2VxPXRoaXMuc2VxKzEmNjU1MzUsdGhpcy53YWl0aW5nLnNldCh0aGlzLnNlcSxwZXJmb3JtYW5jZS5ub3coKSk7bGV0IHM9TWF0aC5jZWlsKGUubGVuZ3RoLzE1ZTMpO2ZvcihsZXQgcj0wO3I8cztyKyspe2xldCBvPWUuc3ViYXJyYXkocioxNWUzLChyKzEpKjE1ZTMpLGk9bmV3IFVpbnQ4QXJyYXkoNitvLmxlbmd0aCk7aVswXT01LGlbMV09KHQudHlwZT09PSJrZXkiPzE6MCl8KHRoaXMuY29kZWM9PT0idnA4Ij8wOjIpLGlbMl09dGhpcy5zZXE+PjgsaVszXT10aGlzLnNlcSYyNTUsaVs0XT1yLGlbNV09cyxpLnNldChvLDYpLHRoaXMuc2VuZChpKSx0aGlzLnNlbnQrPWkubGVuZ3RofWxldCBuPXBlcmZvcm1hbmNlLm5vdygpO24tdGhpcy5zaW5jZT4yZTMmJih0aGlzLmticHM9dGhpcy5zZW50KjgvKG4tdGhpcy5zaW5jZSksdGhpcy5zZW50PTAsdGhpcy5zaW5jZT1uKX1nb3QodCl7bGV0IGU9dFsxXTw8OHx0WzJdO2ZvcihsZXQgcyBvZiB0aGlzLndhaXRpbmcua2V5cygpKWlmKHRoaXMud2FpdGluZy5kZWxldGUocykscz09PWUpYnJlYWt9fSxKdD1jbGFzc3twYXJ0cz1bXTtzZXE9LTE7d2FudD0hMDtjb25zdHJ1Y3Rvcih0LGUpe3RoaXMuc2VuZD10LHRoaXMuc2hvdz1lfXRha2UodCl7bGV0IGU9dFsyXTw8OHx0WzNdLHM9ISEodFsxXSYxKSxuPUNlW3RbMV0mMj8xOjBdO2lmKGUhPT10aGlzLnNlcSYmKHRoaXMucGFydHM9W10sdGhpcy5zZXE9ZSksdGhpcy5wYXJ0cy5wdXNoKHQuc3ViYXJyYXkoNikpLHRoaXMucGFydHMubGVuZ3RoPHRbNV18fCh0aGlzLnNlbmQoVWludDhBcnJheS5vZig2LHRbMl0sdFszXSkpLCFnbG9iYWxUaGlzLlZpZGVvRGVjb2Rlcnx8dGhpcy53YW50JiYhcykpcmV0dXJuO2lmKCF0aGlzLmRlY29kZXJ8fHRoaXMuZGVjb2Rlci5zdGF0ZT09PSJjbG9zZWQifHx0aGlzLmNvZGVjIT09bil7aWYoIXMpe3RoaXMud2FudD0hMDtyZXR1cm59dGhpcy5jb2RlYz1uLHRoaXMuZGVjb2Rlcj1uZXcgVmlkZW9EZWNvZGVyKHtvdXRwdXQ6aT0+dGhpcy5kcmF3KGkpLGVycm9yOmk9Pntjb25zb2xlLndhcm4oImZpbG0iLGkpLHRoaXMud2FudD0hMCx0aGlzLmRlY29kZXI9bnVsbH19KSx0aGlzLmRlY29kZXIuY29uZmlndXJlKHtjb2RlYzpuLG9wdGltaXplRm9yTGF0ZW5jeTohMH0pfXRoaXMud2FudD0hMTtsZXQgcj1uZXcgVWludDhBcnJheSh0aGlzLnBhcnRzLnJlZHVjZSgoaSxhKT0+aSthLmxlbmd0aCwwKSksbz0wO2ZvcihsZXQgaSBvZiB0aGlzLnBhcnRzKXIuc2V0KGksbyksbys9aS5sZW5ndGg7dGhpcy5kZWNvZGVyLmRlY29kZShuZXcgRW5jb2RlZFZpZGVvQ2h1bmsoe3R5cGU6cz8ia2V5IjoiZGVsdGEiLHRpbWVzdGFtcDpNYXRoLnJvdW5kKHBlcmZvcm1hbmNlLm5vdygpKjFlMyksZGF0YTpyfSkpfWRyYXcodCl7bGV0IGU9dC5kaXNwbGF5V2lkdGgscz10LmRpc3BsYXlIZWlnaHQ7dGhpcy5jYW52YXN8fCh0aGlzLmNhbnZhcz1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJjYW52YXMiKSx0aGlzLmNhbnZhcy53aWR0aD1lLHRoaXMuY2FudmFzLmhlaWdodD1zLHRoaXMuY3R4PXRoaXMuY2FudmFzLmdldENvbnRleHQoIjJkIix7YWxwaGE6ITF9KSx0aGlzLnN0cmVhbT10aGlzLmNhbnZhcy5jYXB0dXJlU3RyZWFtKCkpLCh0aGlzLmNhbnZhcy53aWR0aCE9PWV8fHRoaXMuY2FudmFzLmhlaWdodCE9PXMpJiYodGhpcy5jYW52YXMud2lkdGg9ZSx0aGlzLmNhbnZhcy5oZWlnaHQ9cyksdGhpcy5jdHguZHJhd0ltYWdlKHQsMCwwKSx0LmNsb3NlKCksdGhpcy5zaG93KHRoaXMuc3RyZWFtKX1jbG9zZSgpe3RoaXMuZGVjb2RlciYmdGhpcy5kZWNvZGVyLnN0YXRlIT09ImNsb3NlZCImJnRoaXMuZGVjb2Rlci5jbG9zZSgpLHRoaXMuZGVjb2Rlcj1udWxsLHRoaXMud2FudD0hMCx0aGlzLnN0cmVhbT10aGlzLmNhbnZhcz1udWxsfX07dmFyIGhlPVtbMCw4LjI2Miw0LjQ4Ml0sWzMuNTI0LDguMDA2LDMuNzI5XSxbNi4yNzksNi42MTUsMS40MjZdLFs3LjU1Niw0LjEwNywtLjk5Ml0sWzcuNjY0LC42NzMsLTIuNDM2XSxbNy4yNzEsLTIuODkxLC0yLjI1Ml0sWzUuOTQxLC02LjIyNCwtLjYzMV0sWzQuMDY5LC03Ljk5MywxLjkyNV0sWzIuMzA5LC04Ljk3NCwzLjYwOV0sWzAsLTkuNDAzLDQuMjY0XSxbLTIuMzA5LC04Ljk3NCwzLjYwOV0sWy00LjA2OSwtNy45OTMsMS45MjVdLFstNS45NDEsLTYuMjI0LC0uNjMxXSxbLTcuMjcxLC0yLjg5MSwtMi4yNTJdLFstNy42NjQsLjY3MywtMi40MzZdLFstNy41NTYsNC4xMDcsLS45OTJdLFstNi4yNzksNi42MTUsMS40MjZdLFstMy41MjQsOC4wMDYsMy43MjldLFstMi40NTYsLTQuMzQzLDQuMjg0XSxbLTEuOTE1LC0zLjgwMyw1LjAyOV0sWy0uNzExLC0zLjMyOSw1Ljg3N10sWzAsLTMuNDA2LDUuOThdLFsuNzExLC0zLjMyOSw1Ljg3N10sWzEuOTE1LC0zLjgwMyw1LjAyOV0sWzIuNDU2LC00LjM0Myw0LjI4NF0sWzEuODM5LC00LjgyOSw0LjgyNF0sWy43LC01LjI5Miw1LjQ0OF0sWzAsLTUuMzY1LDUuNTM1XSxbLS43LC01LjI5Miw1LjQ0OF0sWy0xLjgzOSwtNC44MjksNC44MjRdLFstMi4xNTMsLTQuMjc2LDQuMDM4XSxbLTEuNDY5LC00LjAzNiw0LjYwNV0sWy0uNTMzLC0zLjk5Myw1LjEzOF0sWzAsLTMuOTk0LDUuMjE5XSxbLjUzMywtMy45OTMsNS4xMzhdLFsxLjQ2OSwtNC4wMzYsNC42MDVdLFsyLjE1MywtNC4yNzYsNC4wMzhdLFsxLjUzNywtNC40MjMsNC43NDVdLFsuNTgzLC00LjUxOCw1LjM0XSxbMCwtNC41NDIsNS40MDVdLFstLjU4MywtNC41MTgsNS4zNF0sWy0xLjUzNywtNC40MjMsNC43NDVdLFstNC40NDYsMi42NjQsMy4xNzNdLFstNC4wMTgsMi44NTcsMy40ODNdLFstMy4xNzcsMi45NjQsMy44NzddLFstMi4yODgsMi44ODcsMy43NzVdLFstMS44NTYsMi41ODUsMy43NThdLFstMi4yODgsMi4zOTksMy42OThdLFstMy4xNzcsMi4yOTQsMy43NzZdLFstNC4wMTgsMi40ODQsMy40NDFdLFs0LjQ0NiwyLjY2NCwzLjE3M10sWzQuMDE4LDIuODU3LDMuNDgzXSxbMy4xNzcsMi45NjQsMy44NzddLFsyLjI4OCwyLjg4NywzLjc3NV0sWzEuODU2LDIuNTg1LDMuNzU4XSxbMi4yODgsMi4zOTksMy42OThdLFszLjE3NywyLjI5NCwzLjc3Nl0sWzQuMDE4LDIuNDg0LDMuNDQxXSxbLTUuNzIxLDQuMjU1LDIuODMxXSxbLTQuOTg2LDQuODAyLDMuNzUyXSxbLTMuOTg3LDUuMTA5LDQuNDY2XSxbLTIuNzYsNS4xMDEsNS4wMTZdLFstMS4zOTYsNS4wMTIsNS4zMTZdLFs1LjcyMSw0LjI1NSwyLjgzMV0sWzQuOTg2LDQuODAyLDMuNzUyXSxbMy45ODcsNS4xMDksNC40NjZdLFsyLjc2LDUuMTAxLDUuMDE2XSxbMS4zOTYsNS4wMTIsNS4zMTZdLFswLDIuNDczLDUuNzg5XSxbMCwxLjA1OSw2Ljc3NV0sWzAsLS40NjMsNy41ODddLFswLC0yLjA4OSw2LjA1OF0sWy0xLjc4NiwtLjk3OCw0Ljg1XSxbMS43ODYsLS45NzgsNC44NV0sWy0zLjE2NCwyLjYyNywzLjY0Nl0sWzMuMTY0LDIuNjI3LDMuNjQ2XV07dmFyIHhzPVtbNjAwLDUyMDBdLFs2ZTMsODIwMF0sWzEwMjAwLDE0NjAwXSxbMzE1MDAsMzYyMDBdLFszNzIwMCw0MWUzXSxbNTUyMDAsNTg2MDBdXSxBcz1bWzQyMDAsNjYwMCwuNV0sWzgzMDAsMTA2MDAsMV0sWzE0ZTMsMTZlMywuNDVdLFs0MDIwMCw0MzUwMCwuN10sWzU0MjAwLDZlNCwuNzVdXSxIcz1bWzE0MDAsMTkwMCwuOF0sWzMzMDAsMzcwMCwuNl0sWzdlMyw3NjAwLC45XSxbMTE4MDAsMTIzMDAsLjddLFszMzIwMCwzMzgwMCwuOV0sWzM4NjAwLDM5MTAwLC43XSxbNTQzMDAsNTVlMywxXV0sdnM9W1syMzAwLDM1MDBdLFsxMjYwMCwxNGUzXSxbMzQ0MDAsMzU4MDBdLFszOTQwMCw0MDQwMF1dLFRzPVs5MDAsMzkwMCw2OTAwLDk5MDAsMTI5MDAsMTU4MDAsMTkyMDAsMjI5MDAsMjMyNTAsMjcxMDAsMzA2MDAsMzM5MDAsMzdlMyw0MDcwMCw0MjkwMCw1NDYwMCw1NzQwMCw1OWUzXSxsZT1bNDM4MDAsNTM2MDBdLFN0PWg9PihoPU1hdGgubWF4KDAsTWF0aC5taW4oMSxoKSksaCpoKigzLTIqaCkpLHVlPShoLFt0LGVdLHM9MjUwKT0+U3QoKGgtdCkvcykqU3QoKGUtaCkvcyksY2U9KGgsdCxlKT0+TWF0aC5taW4oMSx0LnJlZHVjZSgocyxuKT0+cyt1ZShoLG4sZSkqKG5bMl0/PzEpLDApKSxidD0oaCx0KT0+TWF0aC5zaW4oaC8xNzAwK3QpKi41K01hdGguc2luKGgvMjkwMCt0KjIuMykqLjM1K01hdGguc2luKGgvODMwK3QqNC4xKSouMTUsej0oaCx0KT0+WVtoXVswXSt0LElzPXtbeigibGlwc091dCIsNyldOi43NSxbeigibGlwc091dCIsOCldOjEsW3ooImxpcHNPdXQiLDkpXToxLFt6KCJsaXBzT3V0IiwxMCldOjEsW3ooImxpcHNPdXQiLDExKV06Ljc1LFt6KCJsaXBzSW4iLDcpXTouOCxbeigibGlwc0luIiw4KV06MSxbeigibGlwc0luIiw5KV06MSxbeigibGlwc0luIiwxMCldOjEsW3ooImxpcHNJbiIsMTEpXTouOCxbeigib3V0bGluZSIsOSldOi45NSxbeigib3V0bGluZSIsOCldOi45LFt6KCJvdXRsaW5lIiwxMCldOi45LFt6KCJvdXRsaW5lIiw3KV06LjY1LFt6KCJvdXRsaW5lIiwxMSldOi42NSxbeigib3V0bGluZSIsNildOi4zLFt6KCJvdXRsaW5lIiwxMildOi4zfTtmdW5jdGlvbiBTZShoKXtsZXQgdD1jZShoLHhzLDEyMCksZT1NYXRoLm1pbigxLC4xNitjZShoLEFzLDQ1MCkpLHM9Y2UoaCxIcywxNjApLG49TWF0aC5zaW4oaC81OCkqLjUrTWF0aC5zaW4oaC85MSsxKSouMzUrTWF0aC5zaW4oaC8zNysyKSouMjUscj11ZShoLFs4NTAwLDEwMjAwXSwyMDApKiguNTUrLjM1Kk1hdGguc2luKGgvNjIpKSxvPU1hdGgubWF4KHQqTWF0aC5tYXgoMCwuNDIrbiouNjIpLHIpLGk9dCpNYXRoLm1heCgwLE1hdGguc2luKGgvMTQzKy43KSkqLjgqKDEtZSouNyksYT0wO2ZvcihsZXQgdiBvZiBUcylhPU1hdGgubWF4KGEsU3QoMS1NYXRoLmFicyhoLXYpLzExNSkqMS4xNSk7YT1NYXRoLm1pbigxLGEpO2xldCBsPXZzLnJlZHVjZSgodixJKT0+dit1ZShoLEkpKk1hdGguc2luKChoLUlbMF0pLzExOCksMCksYz0uMzUrLjY1KnQsdT0uMTcqYnQoaCwxKSpjKy4wNSplLGY9LjA3KmJ0KGgsNSkqYytsKi4wODUtciouMSxkPS4wNipidChoLDkpKmMrZSouMDQ1LHk9U3QoKGgtKGxlWzBdLTcwMCkpLzkwMCkrU3QoKGxlWzFdKzcwMC1oKS85MDApKihoPmxlWzFdPzE6MCksYj1uZXcgRmxvYXQzMkFycmF5KG90KjIpLEg9W1siZXllQSIsLTFdLFsiZXllQiIsMV1dO2ZvcihsZXQgdj0wO3Y8b3Q7disrKXtsZXRbSSxFLENdPWhlW3ZdO2lmKEUtPShJc1t2XT8/MCkqbyoxLjksdj49WS5saXBzT3V0WzBdJiZ2PFkubGlwc0luWzFdKXtsZXQgeD1NYXRoLm1pbigxLE1hdGguYWJzKEkpLzIuNCksVD1NYXRoLnNpZ24oSSk7SSs9VCp4KihlKi44NS1pKi45NS1vKi4xNSksRSs9eCoqMiplKi43NS0oMS14KSplKi4xMixDKz1pKi41fXY+PVkuYnJvd0FbMF0mJnY8WS5icm93QlsxXSYmKEUrPXMqLjc1K2UqLjA4KTtmb3IobGV0W3hdb2YgSCl7bGV0W1RdPVlbeF0sUz12LVQ7Uz49MSYmUzw9MyYmKEUrPShoZVtUKyhTPT09MT83OlM9PT0yPzY6NSldWzFdLUUpKk1hdGgubWluKDEsYStlKi4yMikrcyouMTIpLFM+PTUmJlM8PTcmJihFKz1lKi4xNCooMS1hKSl9dj49WS5pcmlzWzBdJiYoSSs9LjEyKmJ0KGgsMykqKDEtdCouNSksRSs9LjA1KmJ0KGgsNykpO2xldCBqPUkqTWF0aC5jb3ModSkrQypNYXRoLnNpbih1KSxnPS1JKk1hdGguc2luKHUpK0MqTWF0aC5jb3ModSksTT1FKk1hdGguY29zKGYpK2cqTWF0aC5zaW4oZik7Zz0tRSpNYXRoLnNpbihmKStnKk1hdGguY29zKGYpO2xldCBwPWoqTWF0aC5jb3MoZCktTSpNYXRoLnNpbihkKSx3PWoqTWF0aC5zaW4oZCkrTSpNYXRoLmNvcyhkKSxtPTYwLyg2MC1nKTtiW3YqMl09LjY2NytwKi4wMjE1Km0rLjAxMipidChoLDEyKSpjK3kqLjM0LGJbdioyKzFdPS40Mi13Ki4wMjE1Km0rLjAwNipidChoLDE1KSpjK3kqLjA1fXJldHVybntwb2ludHM6Yix0YWxraW5nOnQ+LjN9fXZhciBqdD1TZSgxNWUzKS5wb2ludHMsX3M9e25vbmU6Im5vIGhhaXIiLHdyYXA6ImhlYWR3cmFwIixzaG9ydDoic2hvcnQgaGFpciIsbG9uZzoibG9uZyBoYWlyIn07ZnVuY3Rpb24gRGUoaCx0LGUpe2xldCBzPXt9LG49IiIscj0oaSxhKT0+e2kudHlwZT0iYnV0dG9uIixpLm9uY2xpY2s9YX07Zm9yKGxldCBpIG9mIFRlKXtsZXQgYT1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJidXR0b24iKSxsPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImNhbnZhcyIpO2EuY2xhc3NOYW1lPSJoZWFkIixhLmRhdGFzZXQuaGFpcj1pLGwud2lkdGg9bC5oZWlnaHQ9MTY4LGEuYXBwZW5kKGwpLGEuc2V0QXR0cmlidXRlKCJhcmlhLWxhYmVsIixfc1tpXT8/aSkscihhLCgpPT5lKHtoYWlyOml9KSksaC5hcHBlbmQoYSl9UHQuZm9yRWFjaCgoaSxhKT0+e2xldCBsPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImJ1dHRvbiIpO2wuY2xhc3NOYW1lPSJ0b25lIixsLnN0eWxlLmJhY2tncm91bmQ9aSxsLmRhdGFzZXQuc2tpbj1hLGwuc2V0QXR0cmlidXRlKCJhcmlhLWxhYmVsIixgc2tpbiAke2ErMX0gb2YgJHtQdC5sZW5ndGh9YCkscihsLCgpPT5lKHtza2luOmF9KSksdC5hcHBlbmQobCl9KTtsZXQgbz1bImdsYXNzZXMiLCJiZWFyZCJdLm1hcChpPT57bGV0IGE9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiYnV0dG9uIik7cmV0dXJuIGEuY2xhc3NOYW1lPSJjaGlwIixhLmRhdGFzZXQucGFydD1pLGEudGV4dENvbnRlbnQ9aSxyKGEsKCk9PmUoe1tpXTohc1tpXX0pKSx0LmFwcGVuZChhKSxhfSk7cmV0dXJuIGk9PntzPWk7Zm9yKGxldCBsIG9mIGguY2hpbGRyZW4pbC5zZXRBdHRyaWJ1dGUoImFyaWEtcHJlc3NlZCIsbC5kYXRhc2V0LmhhaXI9PT1zLmhhaXIpO2ZvcihsZXQgbCBvZiB0LnF1ZXJ5U2VsZWN0b3JBbGwoIi50b25lIikpbC5zZXRBdHRyaWJ1dGUoImFyaWEtcHJlc3NlZCIsTnVtYmVyKGwuZGF0YXNldC5za2luKT09PXMuc2tpbik7Zm9yKGxldCBsIG9mIG8pbC5zZXRBdHRyaWJ1dGUoImFyaWEtcHJlc3NlZCIsISFzW2wuZGF0YXNldC5wYXJ0XSk7bGV0IGE9SlNPTi5zdHJpbmdpZnkoW3Muc2tpbixzLmdsYXNzZXMscy5iZWFyZF0pO2lmKGEhPT1uKXtuPWE7Zm9yKGxldCBsIG9mIGguY2hpbGRyZW4pe2xldCBjPW5ldyBaKHsuLi5zLGhhaXI6bC5kYXRhc2V0LmhhaXJ9KSx1PWwuZmlyc3RDaGlsZC5nZXRDb250ZXh0KCIyZCIpO2MudXBkYXRlKHtsZXZlbDoiZmFjZSIsZmFjZTpqdCxicmVhdGg6bnVsbCxiZWF0Om51bGwsaGVhcnRLbm93bjohMX0sNWUzKSx1LnNldFRyYW5zZm9ybSgxLDAsMCwxLDAsMCksdS5jbGVhclJlY3QoMCwwLDE2OCwxNjgpLHUuc2V0VHJhbnNmb3JtKDEuMTIsMCwwLDEuMTIsLTksLTM2KSxjLmRyYXcodSwxNjYsMjQ2KX19fX12YXIgRnQ9e2ZhY2U6MTMwMCx2b2ljZToxNTAwLGJyZWF0aDoyOTAwLHB1bHNlOjQ1MDB9LEVzPTM4MDAsQmU9MTA1MDAsVnQ9Y2xhc3N7aXRlbXM9W107ZGVsYXk9MDtwbGF5VD0tMS8wO25ld2VzdD0tMS8wO2FkZCh0LGUpe3RoaXMuaXRlbXMucHVzaCh7dCx2YWx1ZTplfSksdGhpcy5uZXdlc3Q9TWF0aC5tYXgodGhpcy5uZXdlc3QsdCl9YXJyaXZlZCh0LGUpe3RoaXMuZGVsYXk9TWF0aC5tYXgoZS10KzQwLHRoaXMuZGVsYXkqLjk4NSl9Y2xlYXIoKXt0aGlzLml0ZW1zPVtdLHRoaXMuZGVsYXk9MH1hZHZhbmNlKHQpe2Zvcih0aGlzLnBsYXlUPU1hdGgubWF4KHRoaXMucGxheVQsdC10aGlzLmRlbGF5KTt0aGlzLml0ZW1zLmxlbmd0aD4xJiZ0aGlzLml0ZW1zWzFdLnQ8PXRoaXMucGxheVQ7KXRoaXMuaXRlbXMuc2hpZnQoKTtyZXR1cm4gdGhpcy5wbGF5VH19LExlPTE1MDAsenQ9Y2xhc3N7bXM9MDtyZWNlbnQ9W107YXJyaXZlZCh0LGUpe3RoaXMucmVjZW50PXRoaXMucmVjZW50LmZpbHRlcihzPT5lPj1zLm5vdyYmZS1zLm5vdzwzZTMpLCF0aGlzLnJlY2VudC5sZW5ndGgmJnQ8TGUmJih0aGlzLm1zPTApLHQ8TGUmJnRoaXMucmVjZW50LnB1c2goe2xhdGU6dCxub3c6ZX0pLHRoaXMubXM9TWF0aC5tYXgodGhpcy5tcyouOTUsLi4udGhpcy5yZWNlbnQubWFwKHM9PnMubGF0ZSkpfX0sZ3Q9Y2xhc3N7ZGVjb2Rlcj1uZXcgUnQ7ZmFjZT1uZXcgVnQ7YnJlYXRoPW5ldyBWdDtiZWF0cz1bXTtoZWFyZD1bXTt2b2ljZUxhZz1uZXcgenQ7dm9pY2VOZXdlc3Q9LTEvMDtwdWxzZURlbGF5PTA7cHVsc2VOZXdlc3Q9LTEvMDtmYWNlTGFnPW5ldyB6dDtvZmZzZXQ9MS8wO2xvdz0xLzA7bG93RnJvbT1udWxsO2ZhY2VBdD0wO2JyZWF0aEF0PTA7cHVsc2VBdD0wO2hlYXJkVD1udWxsO3ByZXNlbnQ9bnVsbDtzdGVhZHk9ITE7dGFsa2luZz0hMTtoZWFydEhpZGRlbj0hMTtwYWNrZXRzPTA7c2xvdz0hMTtzaG93bj0id2FpdGluZyI7YWNjZXB0KHQsZSl7bGV0IHM9dGhpcy5kZWNvZGVyLmRlY29kZSh0KTtpZighcylyZXR1cm47dGhpcy5wYWNrZXRzKyssdGhpcy5vZmZzZXQ9TWF0aC5taW4odGhpcy5vZmZzZXQsZS1zLnQpLHRoaXMubG93PU1hdGgubWluKHRoaXMubG93LGUtcy50KSx0aGlzLmxvd0Zyb20/Pz1lLChlPHRoaXMubG93RnJvbXx8ZS10aGlzLmxvd0Zyb20+MTJlMykmJih0aGlzLmxvdy10aGlzLm9mZnNldD4zZTMmJih0aGlzLm9mZnNldD10aGlzLmxvdyksdGhpcy5sb3c9MS8wLHRoaXMubG93RnJvbT1lKTtsZXQgbj1lLXRoaXMub2Zmc2V0O2lmKHMua2luZD09PXR0LnN0YXR1cyl7dGhpcy5oZWFydEhpZGRlbj1zLmhlYXJ0SGlkZGVuLHMucHJlc2VudCE9PXRoaXMucHJlc2VudCYmdGhpcy5zdG9wRXZlcnl0aGluZygpLHRoaXMucHJlc2VudD1zLnByZXNlbnQsdGhpcy5zbG93PSExLHMucHJlc2VudCYmKHRoaXMuc2VlblQ9dGhpcy5oZWFyZFQ9TWF0aC5tYXgodGhpcy5oZWFyZFQ/PzAscy50KSksdGhpcy5zZWVuVD8/PXMudDtyZXR1cm59aWYocy5raW5kPT09dHQudm9pY2Upe3RoaXMudm9pY2VOZXdlc3Q9cy50K3MucGllY2VzLmxlbmd0aCppdCx0aGlzLnZvaWNlTGFnLmFycml2ZWQobi1zLnQrNjAsZSksdGhpcy5oZWFyZC5wdXNoKHt0OnMudCxwaWVjZXM6cy5waWVjZXN9KSx0aGlzLmhlYXJkLmxlbmd0aD41MCYmdGhpcy5oZWFyZC5zaGlmdCgpLHRoaXMuaGVhcmRUPU1hdGgubWF4KHRoaXMuaGVhcmRUPz8wLHMudCk7cmV0dXJufWlmKCEodGhpcy5wcmVzZW50PT09ITEmJnMudDw9dGhpcy5hd2F5VCkpaWYodGhpcy5wcmVzZW50PSEwLHRoaXMuc2VlblQ9cy50LHRoaXMuaGVhcmRUPU1hdGgubWF4KHRoaXMuaGVhcmRUPz8wLHMudCkscy5raW5kPT09dHQuZmFjZSl7bGV0IHI9cy50LShzLmZyYW1lcy5sZW5ndGgtMSkqcy5zdGVwO3RoaXMuZmFjZUxhZy5hcnJpdmVkKG4tKHItcy5zdGVwKSs0MCxlKSx0aGlzLmZhY2UuZGVsYXk9dGhpcy5mYWNlTGFnLm1zLHMuZnJhbWVzLmZvckVhY2goKG8saSk9PnRoaXMuZmFjZS5hZGQocitpKnMuc3RlcCxvKSksdGhpcy50YWxraW5nPXMudGFsa2luZyx0aGlzLmZhY2VBdD1lfWVsc2UgaWYocy5raW5kPT09dHQuYnJlYXRoKXtsZXQgcj1zLnQtKHMudmFsdWVzLmxlbmd0aC0xKSpXdDt0aGlzLmJyZWF0aC5hcnJpdmVkKHItV3Qsbikscy52YWx1ZXMuZm9yRWFjaCgobyxpKT0+dGhpcy5icmVhdGguYWRkKHIraSpXdCxvKSksdGhpcy5zdGVhZHk9cy5zdGVhZHksdGhpcy5icmVhdGhBdD1lfWVsc2Ugcy5raW5kPT09dHQucHVsc2UmJih0aGlzLmhlYXJ0SGlkZGVuPXMuaGVhcnRIaWRkZW4sdGhpcy5wdWxzZURlbGF5PU1hdGgubWF4KHRoaXMucHVsc2VEZWxheSouOSxuLShzLmJlYXRzWzBdPz9zLnQpKzYwKSx0aGlzLnB1bHNlQXQ9ZSx0aGlzLnB1bHNlTmV3ZXN0PXMudCx0aGlzLnNsb3c9cy5zbG93LHRoaXMuYmVhdHMucHVzaCguLi5zLmJlYXRzKSl9c3RvcEV2ZXJ5dGhpbmcoKXt0aGlzLmF3YXlUPXRoaXMuc2VlblQ/P3RoaXMuaGVhcmRUPz8wLHRoaXMuZmFjZS5jbGVhcigpLHRoaXMuYnJlYXRoLmNsZWFyKCksdGhpcy5iZWF0cz1bXSx0aGlzLnB1bHNlRGVsYXk9MCx0aGlzLnB1bHNlTmV3ZXN0PS0xLzAsdGhpcy5mYWNlLm5ld2VzdD10aGlzLmJyZWF0aC5uZXdlc3Q9LTEvMCx0aGlzLnN0ZWFkeT0hMSx0aGlzLnRhbGtpbmc9ITF9Z2V0IHZvaWNlRGVsYXkoKXtyZXR1cm4gdGhpcy52b2ljZUxhZy5tc310YWtlVm9pY2UodCl7bGV0IGU9dGhpcy5oZWFyZC5tYXAocz0+KHsuLi5zLHdhaXQ6cy50K3RoaXMudm9pY2VEZWxheS0odC10aGlzLm9mZnNldCl9KSk7cmV0dXJuIHRoaXMuaGVhcmQ9W10sZX1sb29rKHQpe2xldCBlPXQtdGhpcy5vZmZzZXQscz1hPT5lLWEsbj17ZmFjZTpzKHRoaXMuZmFjZS5uZXdlc3QpPEZ0LmZhY2Usdm9pY2U6cyh0aGlzLnZvaWNlTmV3ZXN0KTxGdC52b2ljZSxicmVhdGg6cyh0aGlzLmJyZWF0aC5uZXdlc3QpPEZ0LmJyZWF0aCxwdWxzZTpzKHRoaXMucHVsc2VOZXdlc3QpPCh0aGlzLnNsb3c/QmU6RnQucHVsc2UpfTt0aGlzLmZhY2UuZGVsYXk9bi52b2ljZT9NYXRoLm1heCh0aGlzLmZhY2VMYWcubXMsdGhpcy52b2ljZURlbGF5KTp0aGlzLmZhY2VMYWcubXM7bGV0IHI9IndhaXRpbmciLG89ITE7aWYodGhpcy5oZWFyZFQhPT1udWxsKXtyPXRoaXMucHJlc2VudD09PSExPyJhd2F5IjpzKHRoaXMuaGVhcmRUKT4odGhpcy5zbG93P0JlOkVzKT8ic2lsZW50IjpuLmZhY2U/ImZhY2UiOm4uYnJlYXRoPyJicmVhdGgiOiJwdWxzZSI7bGV0IGE9e2ZhY2U6dGhpcy5mYWNlLm5ld2VzdCxicmVhdGg6dGhpcy5icmVhdGgubmV3ZXN0fVt0aGlzLnNob3duXSxsPXI9PT0icHVsc2UifHxyPT09ImJyZWF0aCImJnRoaXMuc2hvd249PT0iZmFjZSIsYz0ocj09PSJwdWxzZSI/dGhpcy5wdWxzZUF0OnRoaXMuYnJlYXRoQXQpLSh0aGlzLnNob3duPT09ImZhY2UiP3RoaXMuZmFjZUF0OnRoaXMuYnJlYXRoQXQpO2wmJmE+LTEvMCYmdGhpcy5oZWFyZFQtYTw5MDAmJmM8NzAwJiYocj10aGlzLnNob3duLG89ITApLHI9PT0icHVsc2UiJiZ0aGlzLnNsb3cmJnModGhpcy5oZWFyZFQpPjY1MDAmJihvPSEwKX10aGlzLnNob3duPXI7bGV0IGk9cj09PSJhd2F5Inx8cj09PSJzaWxlbnQifHxyPT09IndhaXRpbmciO3JldHVybntsZXZlbDpyLGxheWVyczpuLGhlbGQ6byxmYWNlOml8fCFuLmZhY2U/bnVsbDpOZSh0aGlzLmZhY2UsZSksYnJlYXRoOml8fCFuLmJyZWF0aHx8IXRoaXMuc3RlYWR5P251bGw6TmUodGhpcy5icmVhdGgsZSksYmVhdDppP251bGw6dGhpcy5iZWF0QWdlKGUpLGhlYXJ0S25vd246IWkmJiF0aGlzLmhlYXJ0SGlkZGVuJiZ0aGlzLmJlYXRzLmxlbmd0aD4wLHRhbGtpbmc6IWkmJm4uZmFjZSYmdGhpcy50YWxraW5nLHNlZW5BZ286dGhpcy5zZWVuVD09PXZvaWQgMD9udWxsOk1hdGgubWF4KDAscyh0aGlzLnNlZW5UKSksaGVhcmRBZ286dGhpcy5oZWFyZFQ9PT1udWxsP251bGw6TWF0aC5tYXgoMCxzKHRoaXMuaGVhcmRUKSl9fWJlYXRBZ2UodCl7bGV0IGU9dC10aGlzLnB1bHNlRGVsYXk7Zm9yKDt0aGlzLmJlYXRzLmxlbmd0aD4xJiZ0aGlzLmJlYXRzWzFdPD1lOyl0aGlzLmJlYXRzLnNoaWZ0KCk7bGV0IHM9ZS10aGlzLmJlYXRzWzBdO3JldHVybiBzPj0wJiZzPDI1MDA/czpudWxsfX0sbXQ9Y2xhc3N7c2luY2U9bnVsbDtkb25lPSExO2Vhc2UodCxlKXtyZXR1cm4gdGhpcy5kb25lfHx0LmxldmVsPT09IndhaXRpbmciP3Q6KHRoaXMuc2luY2U/Pz1lLHQubGV2ZWw9PT0iZmFjZSJ8fHQubGV2ZWw9PT0iYXdheSJ8fGUtdGhpcy5zaW5jZT4yNjAwPyh0aGlzLmRvbmU9ITAsdCk6ey4uLnQsbGV2ZWw6IndhaXRpbmciLG9wZW5pbmc6ITAsZmFjZTpudWxsLGJyZWF0aDpudWxsLGJlYXQ6bnVsbCxoZWFydEtub3duOiExfSl9fTtmdW5jdGlvbiBOZShoLHQpe2xldCBlPWguYWR2YW5jZSh0KSxbcyxuXT1oLml0ZW1zO2lmKCFzKXJldHVybiBudWxsO2lmKCFufHxlPD1zLnQpcmV0dXJuIHMudmFsdWU7bGV0IHI9TWF0aC5taW4oMSwoZS1zLnQpLyhuLnQtcy50KSk7cmV0dXJuIHR5cGVvZiBzLnZhbHVlPT0ibnVtYmVyIj9zLnZhbHVlKyhuLnZhbHVlLXMudmFsdWUpKnI6cy52YWx1ZS5tYXAoKG8saSk9Pm8rKG4udmFsdWVbaV0tbykqcil9dmFyIE9lPXtpY2VTZXJ2ZXJzOlt7dXJsczoic3R1bjpzdHVuLmNsb3VkZmxhcmUuY29tOjM0NzgifV19LEF0PTkwLHF0PTkwMCxQcz1bWzEyMDAsMTEwXSxbNDUwMCwzMzBdXSxDcz1oPT5oWzBdPT09NSYmaFsxXSY0LCR0PWNsYXNze3dhbnRlZD0hMDtjYXA9MS8wO2xpbmU9ImZhY2UiO3NlbmRpbmc9ITE7cmVzdFVudGlsPTA7d2FpdD01ZTM7c3RhcnRlZEF0PTA7YmFkU2luY2U9MDtzZWVuPSExO2ticHM9MDtjb25zdHJ1Y3Rvcih0LGUscyxuKXt0aGlzLnRyYWNrPXQsdGhpcy5zYXk9ZSx0aGlzLnBvc3Q9bixzJiZDdC5hYmxlJiYodGhpcy5maWxtPW5ldyBDdChzLG4pKSx0aGlzLnRpbWVyPXNldEludGVydmFsKCgpPT50aGlzLnRpY2soKSw1MDApfXRyaXBzPW5ldyBNYXA7dHVybj0wO2Fuc3dlcnM9MDt0cmlwKHQpe3JldHVybiBuZXcgUHJvbWlzZShlPT57bGV0IHM9NmU0Kyh0aGlzLnR1cm49KHRoaXMudHVybisxKSU1ZTMpLG49Y3J5cHRvLmdldFJhbmRvbVZhbHVlcyhuZXcgVWludDhBcnJheSg2K3QpKSxyPXBlcmZvcm1hbmNlLm5vdygpO24uc2V0KFs1LDQscz4+OCxzJjI1NSwwLDFdKTtsZXQgbz1hPT57Y2xlYXJUaW1lb3V0KGkpLHRoaXMudHJpcHMuZGVsZXRlKHMpLGUoYSl9LGk9c2V0VGltZW91dCgoKT0+bygxLzApLDNlMyk7dGhpcy50cmlwcy5zZXQocywoKT0+e3RoaXMuYW5zd2VycysrLG8ocGVyZm9ybWFuY2Uubm93KCktcil9KSx0aGlzLnBvc3Qobil9KX1nb3QodCl7bGV0IGU9dFsxXTw8OHx0WzJdLHM9dGhpcy50cmlwcy5nZXQoZSk7cz9zKCk6dGhpcy5maWxtPy5nb3QodCl9YXN5bmMgcm9vbXkoKXtpZighdGhpcy5wb3N0KXJldHVybiEwO2xldCB0PWF3YWl0IHRoaXMudHJpcCgyKTtpZih0PT09MS8wKXJldHVybiF0aGlzLmFuc3dlcnM7dGhpcy5zbWFsbHM9Wy4uLnRoaXMuc21hbGxzPz9bXSx0XS5zbGljZSgtMyk7bGV0IGU9TWF0aC5taW4oLi4udGhpcy5zbWFsbHMpO2ZvcihsZXRbcyxuXW9mIFBzKWlmKGF3YWl0IHRoaXMudHJpcChzKS1lPm4pcmV0dXJuITE7cmV0dXJuITB9YmVnaW4oKXtyZXR1cm4gdGhpcy5jbG9zZSgpLHRoaXMucmVzdFVudGlsPTAsdGhpcy53YWl0PTVlMyx0aGlzLmdhcD05MDAsdGhpcy5lYWdlcj10aGlzLnBhcmtlZD0hMCx0aGlzLmFwcGx5KCl9YXN5bmMgcmV0cnkoKXtpZih0aGlzLmFza2luZylyZXR1cm47dGhpcy5hc2tpbmc9ITA7bGV0IHQ9YXdhaXQgdGhpcy5yb29teSgpO2lmKHRoaXMuYXNraW5nPSExLCEoIXRoaXMucGFya2VkfHwhKHRoaXMuZWFnZXJ8fHRoaXMuYWxsb3dlZCkpKXtpZih0KXJldHVybiB0aGlzLm9wZW4oKTt0aGlzLmVhZ2VyPSExLHRoaXMucmVzdFVudGlsPURhdGUubm93KCkrdGhpcy5nYXAsdGhpcy5nYXA9TWF0aC5taW4oOWUzLE1hdGgubWF4KDNlMyx0aGlzLmdhcCoxLjMpKX19YXN5bmMgb3Blbigpe3RoaXMuc3RhbGU9ITEsdGhpcy5ieVJlbGF5PSExLHRoaXMuY2xvc2UoKTtsZXQgdD10aGlzLnBjPW5ldyBSVENQZWVyQ29ubmVjdGlvbihPZSk7dGhpcy5lYXJseT1bXSx0aGlzLnRvcD1udWxsLHRoaXMuc3RhcnRlZEF0PURhdGUubm93KCksdGhpcy5iYWRTaW5jZT0wLHRoaXMuc2Vlbj0hMSx0aGlzLnNlbmRpbmc9ITEsdGhpcy5sYXN0PW51bGwsdC5vbmljZWNhbmRpZGF0ZT0oe2NhbmRpZGF0ZTpzfSk9PntzJiZ0aGlzLnNheSh7Y2FuZGlkYXRlOnMudG9KU09OKCl9KX0sdC5vbmNvbm5lY3Rpb25zdGF0ZWNoYW5nZT0oKT0+e3Q9PT10aGlzLnBjJiYodC5jb25uZWN0aW9uU3RhdGU9PT0iY29ubmVjdGVkIj90aGlzLmxpbmtlZCgpOnQuY29ubmVjdGlvblN0YXRlPT09ImZhaWxlZCImJiF0aGlzLmJ5UmVsYXkmJih0aGlzLmZpbG0/dGhpcy5kZXRvdXIoKTp0aGlzLnJlc3QoKSkpfTtsZXQgZT10LmFkZFRyYW5zY2VpdmVyKHRoaXMudHJhY2sse2RpcmVjdGlvbjoic2VuZG9ubHkiLHNlbmRFbmNvZGluZ3M6W3ttYXhCaXRyYXRlOnF0KjFlMyxtYXhGcmFtZXJhdGU6MjR9XX0pO3RoaXMub3V0PWUuc2VuZGVyLGF3YWl0IHQuc2V0TG9jYWxEZXNjcmlwdGlvbigpLHQ9PT10aGlzLnBjJiYodGhpcy5zYXkoe3NkcDp0LmxvY2FsRGVzY3JpcHRpb24udG9KU09OKCl9KSx0aGlzLnRpY2soKSl9ZGV0b3VyKCl7dGhpcy5ieVJlbGF5fHwhdGhpcy5maWxtfHwodGhpcy5ieVJlbGF5PSEwLHRoaXMuc2VuZGluZz0hMSx0aGlzLnRvcD1udWxsLHRoaXMuc3RhcnRlZEF0PURhdGUubm93KCksdGhpcy5iYWRTaW5jZT0wLHRoaXMuYXBwbHkoKSl9bGlua2VkKCl7dGhpcy5ieVJlbGF5JiYodGhpcy5maWxtLnN0b3AoKSx0aGlzLmJ5UmVsYXk9ITEsdGhpcy5zZW5kaW5nPSExLHRoaXMudG9wPW51bGwsdGhpcy5hcHBseSgpKX1wYXJrKCl7dGhpcy5zYXkoe2dvbmU6ITB9KSx0aGlzLmNsb3NlKCksdGhpcy5wYXJrZWQ9ITAsdGhpcy5lYWdlcj0hMSx0aGlzLmdhcD0zZTN9Y2xvc2UoKXt0aGlzLnBhcmtlZD0hMSx0aGlzLmxvd1NpbmNlPTAsdGhpcy5maWxtPy5zdG9wKCksdGhpcy5wYz8uY2xvc2UoKSx0aGlzLnBjPW51bGwsdGhpcy5zZW5kaW5nPSExLHRoaXMua2Jwcz0wfWVuZCgpe2NsZWFySW50ZXJ2YWwodGhpcy50aW1lciksdGhpcy5jbG9zZSgpfWFzeW5jIGhlYXIodCl7bGV0IGU9dGhpcy5wYztpZihlKWlmKHQuc2RwKXthd2FpdCBlLnNldFJlbW90ZURlc2NyaXB0aW9uKHQuc2RwKTtmb3IobGV0IHMgb2YgdGhpcy5lYXJseS5zcGxpY2UoMCkpYXdhaXQgZS5hZGRJY2VDYW5kaWRhdGUocyl9ZWxzZSB0LmNhbmRpZGF0ZT9lLnJlbW90ZURlc2NyaXB0aW9uP2F3YWl0IGUuYWRkSWNlQ2FuZGlkYXRlKHQuY2FuZGlkYXRlKS5jYXRjaCgoKT0+e30pOnRoaXMuZWFybHkucHVzaCh0LmNhbmRpZGF0ZSk6InNlZWluZyJpbiB0JiYodGhpcy5zZWVuPXQuc2VlaW5nKX1yZXN0KCl7bGV0IHQ9RGF0ZS5ub3coKTt0PHRoaXMucmVzdFVudGlsfHwodGhpcy5yZXN0VW50aWw9dCt0aGlzLndhaXQsdGhpcy53YWl0PU1hdGgubWluKHRoaXMud2FpdCoyLDNlNCksdGhpcy5iYWRTaW5jZT0wLHRoaXMuc3RhbGU9ITAsdGhpcy5wYyYmdGhpcy5zZW5kaW5nJiYhdGhpcy5ieVJlbGF5Pyh0aGlzLnNheSh7cGljdHVyZTohMX0pLHRoaXMucGFyaygpKTp0aGlzLmFwcGx5KCkpfWdldCBhbGxvd2VkKCl7cmV0dXJuIHRoaXMud2FudGVkJiZ0aGlzLmNhcD49QXQmJkRhdGUubm93KCk+PXRoaXMucmVzdFVudGlsJiZ0aGlzLmxpbmU9PT0iZmFjZSJ9YXN5bmMgYXBwbHkoKXtpZih0aGlzLnBhcmtlZCl7dGhpcy53YW50ZWQmJnRoaXMuY2FwPj1BdCYmKHRoaXMuZWFnZXJ8fHRoaXMuYWxsb3dlZCkmJmF3YWl0IHRoaXMucmV0cnkoKTtyZXR1cm59aWYoIXRoaXMucGN8fCF0aGlzLm91dClyZXR1cm47bGV0IHQ9dGhpcy5zZW5kaW5nP3RoaXMud2FudGVkJiZ0aGlzLmNhcD49QXQmJkRhdGUubm93KCk+PXRoaXMucmVzdFVudGlsOnRoaXMuYWxsb3dlZCxlPU1hdGgucm91bmQoTWF0aC5taW4ocXQsdGhpcy5jYXApKSoxZTM7aWYoISh0PT09dGhpcy5zZW5kaW5nJiZlPT09dGhpcy50b3ApKXtpZih0JiYhdGhpcy5zZW5kaW5nJiZ0aGlzLnN0YWxlJiYhdGhpcy5ieVJlbGF5KXJldHVybiB0aGlzLm9wZW4oKTtpZih0JiYhdGhpcy5zZW5kaW5nJiYodGhpcy5zdGFydGVkQXQ9RGF0ZS5ub3coKSksdCE9PXRoaXMuc2VuZGluZyYmdGhpcy5zYXkoe3BpY3R1cmU6dH0pLHRoaXMuc2VuZGluZz10LHRoaXMudG9wPWUsdGhpcy5ieVJlbGF5KXt0P3RoaXMuZmlsbS5zdGFydChlLzFlMyk6dGhpcy5maWxtLnN0b3AoKTtyZXR1cm59dHJ5e2xldCBzPXRoaXMub3V0LmdldFBhcmFtZXRlcnMoKTtpZighcy5lbmNvZGluZ3M/Lmxlbmd0aClyZXR1cm47cy5lbmNvZGluZ3NbMF0uYWN0aXZlPXQscy5lbmNvZGluZ3NbMF0ubWF4Qml0cmF0ZT1lLHMuZGVncmFkYXRpb25QcmVmZXJlbmNlPSJiYWxhbmNlZCIsYXdhaXQgdGhpcy5vdXQuc2V0UGFyYW1ldGVycyhzKX1jYXRjaHt0aGlzLnRvcD1udWxsfX19YXN5bmMgdGljaygpe2F3YWl0IHRoaXMuYXBwbHkoKTtsZXQgdD10aGlzLnBjLGU9dCYmIXRoaXMuc2VuZGluZyYmdGhpcy5saW5lIT09ImZhY2UiJiZ0aGlzLmxpbmUhPT0idm9pY2UiO2lmKHRoaXMubG93U2luY2U9ZT90aGlzLmxvd1NpbmNlfHxEYXRlLm5vdygpOjAsZSYmRGF0ZS5ub3coKS10aGlzLmxvd1NpbmNlPjJlMylyZXR1cm4gdGhpcy5wYXJrKCk7aWYodCYmdGhpcy5maWxtJiYhdGhpcy5ieVJlbGF5JiZ0aGlzLndhbnRlZCYmRGF0ZS5ub3coKS10aGlzLnN0YXJ0ZWRBdD4yMjAwJiYhWyJjb25uZWN0ZWQiLCJkaXNjb25uZWN0ZWQiXS5pbmNsdWRlcyh0LmNvbm5lY3Rpb25TdGF0ZSkmJnRoaXMuZGV0b3VyKCksdGhpcy5ieVJlbGF5JiZ0aGlzLnNlbmRpbmcpe3RoaXMua2Jwcz10aGlzLmZpbG0ua2JwcztsZXQgYT1EYXRlLm5vdygpLXRoaXMuc3RhcnRlZEF0O2E+NmUzJiYhdGhpcy5zZWVuP3RoaXMucmVzdCgpOnRoaXMuc2VlbiYmYT4yZTQmJih0aGlzLndhaXQ9NWUzKTtyZXR1cm59aWYoIXR8fCF0aGlzLnNlbmRpbmcpe3RoaXMua2Jwcz0wO3JldHVybn1sZXQgcz0xLzAsbj0wLHI9RGF0ZS5ub3coKTtmb3IobGV0IGEgb2YoYXdhaXQgdC5nZXRTdGF0cygpKS52YWx1ZXMoKSlhLnR5cGU9PT0iY2FuZGlkYXRlLXBhaXIiJiZhLm5vbWluYXRlZCYmYS5hdmFpbGFibGVPdXRnb2luZ0JpdHJhdGUmJihzPWEuYXZhaWxhYmxlT3V0Z29pbmdCaXRyYXRlLzFlMyksYS50eXBlPT09Im91dGJvdW5kLXJ0cCImJihuKz1hLmJ5dGVzU2VudCx0aGlzLnJhdGU9YS5mcmFtZXNQZXJTZWNvbmQsdGhpcy5saW1pdD1hLnF1YWxpdHlMaW1pdGF0aW9uUmVhc29uLHRoaXMuaGlnaD1hLmZyYW1lSGVpZ2h0KTt0aGlzLmxhc3QmJih0aGlzLmticHM9KG4tdGhpcy5sYXN0LmJ5dGVzKSo4L01hdGgubWF4KDEsci10aGlzLmxhc3Qubm93KSksdGhpcy5sYXN0PXtieXRlczpuLG5vdzpyfSx0aGlzLnJvb209TWF0aC5yb3VuZChzKTtsZXQgbz1yLXRoaXMuc3RhcnRlZEF0O28+MzUwMCYmczxBdHx8bz41ZTMmJiF0aGlzLnNlZW4/dGhpcy5iYWRTaW5jZT9yLXRoaXMuYmFkU2luY2U+MTQwMCYmdGhpcy5yZXN0KCk6dGhpcy5iYWRTaW5jZT1yOnRoaXMuYmFkU2luY2U9MCx0aGlzLnNlZW4mJm8+MmU0JiYodGhpcy53YWl0PTVlMyl9fSxZdD1jbGFzc3tzaG93aW5nPSExO3RpbWVzPVtdO2FsbG93ZWQ9ITA7Z29vZFNpbmNlPTA7cGM9bnVsbDtjb25zdHJ1Y3Rvcih0LGUscyl7dGhpcy5lbD10LHRoaXMuc2F5PWUsdGhpcy5maWxtPW5ldyBKdChzLG49PnshdGhpcy5hbGxvd2VkfHx0aGlzLmVsLnNyY09iamVjdD09PW58fCh0aGlzLmVsLnNyY09iamVjdD1uLHRoaXMuZWwucGxheSgpLmNhdGNoKCgpPT57fSksdGhpcy53YXRjaCh0aGlzLnBjKSl9KX10YWtlKHQpe0NzKHQpP3RoaXMuZmlsbS5zZW5kKFVpbnQ4QXJyYXkub2YoNix0WzJdLHRbM10pKTp0aGlzLnBjJiZ0aGlzLmZpbG0udGFrZSh0KX1hc3luYyBoZWFyKHQpe2lmKHQuc2RwKXt0aGlzLmNsb3NlKCk7bGV0IGU9dGhpcy5wYz1uZXcgUlRDUGVlckNvbm5lY3Rpb24oT2UpO2lmKHRoaXMuZWFybHk9W10sdGhpcy5hbGxvd2VkPSEwLGUub25pY2VjYW5kaWRhdGU9KHtjYW5kaWRhdGU6c30pPT57cyYmdGhpcy5zYXkoe2NhbmRpZGF0ZTpzLnRvSlNPTigpfSl9LGUub250cmFjaz0oe3RyYWNrOnMscmVjZWl2ZXI6bn0pPT57dHJ5e24uaml0dGVyQnVmZmVyVGFyZ2V0PTIwMH1jYXRjaHt9dGhpcy5lbC5zcmNPYmplY3Q9bmV3IE1lZGlhU3RyZWFtKFtzXSksdGhpcy5lbC5wbGF5KCkuY2F0Y2goKCk9Pnt9KSx0aGlzLndhdGNoKGUpfSxhd2FpdCBlLnNldFJlbW90ZURlc2NyaXB0aW9uKHQuc2RwKSxhd2FpdCBlLnNldExvY2FsRGVzY3JpcHRpb24oKSxlIT09dGhpcy5wYylyZXR1cm47dGhpcy5zYXkoe3NkcDplLmxvY2FsRGVzY3JpcHRpb24udG9KU09OKCl9KTtmb3IobGV0IHMgb2YgdGhpcy5lYXJseS5zcGxpY2UoMCkpYXdhaXQgZS5hZGRJY2VDYW5kaWRhdGUocykuY2F0Y2goKCk9Pnt9KX1lbHNlIHQuY2FuZGlkYXRlP3RoaXMucGM/LnJlbW90ZURlc2NyaXB0aW9uP2F3YWl0IHRoaXMucGMuYWRkSWNlQ2FuZGlkYXRlKHQuY2FuZGlkYXRlKS5jYXRjaCgoKT0+e30pOnRoaXMuZWFybHk/LnB1c2godC5jYW5kaWRhdGUpOiJwaWN0dXJlImluIHQ/dGhpcy5hbGxvd2VkPXQucGljdHVyZTp0LmdvbmUmJnRoaXMuY2xvc2UoITApfXdhdGNoKHQpe2xldCBlPXRoaXMudHVybk5vdz17fTtpZih0aGlzLmVsLnJlcXVlc3RWaWRlb0ZyYW1lQ2FsbGJhY2spe2xldCByPSgpPT57dCE9PXRoaXMucGN8fGUhPT10aGlzLnR1cm5Ob3d8fCh0aGlzLnRpbWVzLnB1c2gocGVyZm9ybWFuY2Uubm93KCkpLHRoaXMuZWwucmVxdWVzdFZpZGVvRnJhbWVDYWxsYmFjayhyKSl9O3RoaXMuZWwucmVxdWVzdFZpZGVvRnJhbWVDYWxsYmFjayhyKTtyZXR1cm59bGV0IHM9MCxuPXNldEludGVydmFsKCgpPT57aWYodCE9PXRoaXMucGMpcmV0dXJuIGNsZWFySW50ZXJ2YWwobik7bGV0IHI9dGhpcy5lbC5nZXRWaWRlb1BsYXliYWNrUXVhbGl0eT8uKCkudG90YWxWaWRlb0ZyYW1lcz8/dGhpcy5lbC53ZWJraXREZWNvZGVkRnJhbWVDb3VudD8/MDtmb3IoO3M8cjtzKyspdGhpcy50aW1lcy5wdXNoKHBlcmZvcm1hbmNlLm5vdygpKTtzPXJ9LDYwKX1sb29rKCl7bGV0IHQ9cGVyZm9ybWFuY2Uubm93KCk7dGhpcy50aW1lcz10aGlzLnRpbWVzLmZpbHRlcihuPT50LW48MTUwMCk7bGV0IGU9dC0odGhpcy50aW1lcy5hdCgtMSk/Py0xLzApLHM9dGhpcy50aW1lcy5sZW5ndGgvMS41O3JldHVybiB0aGlzLnNob3dpbmc/KCF0aGlzLmFsbG93ZWR8fGU+NjUwfHxzPDQpJiZ0aGlzLnR1cm4oITEpOnRoaXMuYWxsb3dlZCYmZTwzMDAmJnM+Nz8odGhpcy5nb29kU2luY2V8fD10LHQtdGhpcy5nb29kU2luY2U+MjUwJiZ0aGlzLnR1cm4oITApKTp0aGlzLmdvb2RTaW5jZT0wLHRoaXMuc2hvd2luZ310dXJuKHQpe3RoaXMuc2hvd2luZz10LHRoaXMuZ29vZFNpbmNlPTAsdGhpcy5zYXkoe3NlZWluZzp0fSl9Y2xvc2UodD0hMSl7dGhpcy5maWxtLmNsb3NlKCk7bGV0IGU9dGhpcy5zaG93aW5nO3RoaXMucGM/LmNsb3NlKCksdGhpcy5wYz1udWxsLGNsZWFyVGltZW91dCh0aGlzLndpcGUpLHQ/dGhpcy53aXBlPXNldFRpbWVvdXQoKCk9Pnt0aGlzLnBjfHwodGhpcy5lbC5zcmNPYmplY3Q9bnVsbCl9LDFlMyk6dGhpcy5lbC5zcmNPYmplY3Q9bnVsbCx0aGlzLnRpbWVzPVtdLHRoaXMuc2hvd2luZz0hMSxlJiZ0aGlzLnNheSh7c2VlaW5nOiExfSl9fTtmdW5jdGlvbiBHdChoLHQsZSxzLG4pe2xldHtTOnIsb3g6byxveTppfT1lLnNldHRsZWQocy53LHMuaCksYT1lLmhvbWU/P3t4OnQvMix5Oi40NSxoOi40fSxsPXQ8MSYmbi53Pm4uaCxjPU1hdGgubWF4KGw/MDpyL2EuaCxuLmgsbD8wOm4udy90KSx1PSh5LGIpPT5NYXRoLm1pbihNYXRoLm1heCgwLGIpLE1hdGgubWF4KE1hdGgubWluKDAsYikseSkpLGY9dShzLngrby1hLngqYyxuLnctYyp0KSxkPXUocy55K2ktYS55KmMsbi5oLWMpO2Uub25GYWNlPXtTOmEuaCpjLG94OmYrYS54KmMtcy54LG95OmQrYS55KmMtcy55fSxoLnN0eWxlLndpZHRoPWAke2MqdH1weGAsaC5zdHlsZS5oZWlnaHQ9YCR7Y31weGAsaC5zdHlsZS50cmFuc2Zvcm09YHRyYW5zbGF0ZSgke2Z9cHgsJHtkfXB4KWB9dmFyIEt0PWNsYXNze2xpdD0iIjtmaWd1cmU9bmV3IFo7Y29uc3RydWN0b3IodCxlPXQucXVlcnlTZWxlY3RvcigiLnJlYWwgdmlkZW8iKSl7dGhpcy5yb290PXQsdGhpcy52aWRlbz1lLHRoaXMuY2FudmFzPXQucXVlcnlTZWxlY3RvcigiY2FudmFzIiksdGhpcy53b3Jkcz10LnF1ZXJ5U2VsZWN0b3IoIi53b3JkcyIpfWxvb2sodCl7dGhpcy5maWd1cmUubG9vaz17Li4udGhpcy5maWd1cmUubG9vaywuLi50fX1mcmVzaCh0PXRoaXMuZmlndXJlLmxvb2spe3RoaXMuZmlndXJlPW5ldyBaKHQpfWRyYXcodCxlLHtyZWFsOnM9ITEsc2F5Om49bnVsbCxzaGFycDpyPTIsb3V0bGluZTpvPSExfT17fSl7bGV0IGk9dGhpcy5jYW52YXMsYT1NYXRoLm1pbihyLGRldmljZVBpeGVsUmF0aW98fDEpLGw9aS5jbGllbnRXaWR0aCxjPWkuY2xpZW50SGVpZ2h0O2lmKCFsfHwhYylyZXR1cm47KGkud2lkdGghPT1NYXRoLnJvdW5kKGwqYSl8fGkuaGVpZ2h0IT09TWF0aC5yb3VuZChjKmEpKSYmKGkud2lkdGg9TWF0aC5yb3VuZChsKmEpLGkuaGVpZ2h0PU1hdGgucm91bmQoYyphKSk7bGV0IHU9aS5nZXRDb250ZXh0KCIyZCIpLGY9IXMmJihvfHwhdGhpcy5maWd1cmUuaG9tZSYmWyJ3YWl0aW5nIiwiYXdheSIsInNpbGVudCJdLmluY2x1ZGVzKHQubGV2ZWwpKTt1LnNldFRyYW5zZm9ybShhLDAsMCxhLDAsMCksZj8odGhpcy5zaGFwZT8/PW5ldyBaLHRoaXMuc2hhcGUubG9vaz10aGlzLmZpZ3VyZS5sb29rLHRoaXMuc2hhcGUucG9zZSghMSkpOih0aGlzLmZpZ3VyZS52aWRlbz1zLHRoaXMuZmlndXJlLnVwZGF0ZSh0LGUpKTtsZXQgZD1mP3RoaXMuc2hhcGU6dGhpcy5maWd1cmU7ZC5kcmF3KHUsbCxjKTtsZXQgeT10aGlzLnZpZGVvO3k/LnZpZGVvV2lkdGgmJkd0KHkseS52aWRlb1dpZHRoL3kudmlkZW9IZWlnaHQsZCx7eDowLHk6MCx3OmwsaDpjfSx7dzpsLGg6Y30pO2xldHtza3k6YixzaGlydDpILHRleHQ6dn09ZC5zY2VuZSgpO2lmKHRoaXMubGl0IT09YitIKXt0aGlzLmxpdD1iK0g7bGV0IEk9dGhpcy5yb290LnN0eWxlO0kuc2V0UHJvcGVydHkoIi0tc2t5IixiKSxJLnNldFByb3BlcnR5KCItLXNoaXJ0IixIKSxJLnNldFByb3BlcnR5KCItLXRleHQiLHYpfWlmKHRoaXMucm9vdC5jbGFzc0xpc3QudG9nZ2xlKCJ2aWRlbyIscyksdGhpcy53b3Jkcyl7bGV0IEk9IXMmJiEhKG4/LmJpZ3x8bj8uc21hbGwpO2lmKHRoaXMud29yZHMuY2xhc3NMaXN0LnRvZ2dsZSgib24iLEkpLEkpZm9yKGxldCBFIG9mWyJvdmVyIiwiYmlnIiwic21hbGwiXSl7bGV0IEM9dGhpcy53b3Jkcy5xdWVyeVNlbGVjdG9yKGAuJHtFfWApO0MudGV4dENvbnRlbnQhPT0obltFXT8/IiIpJiYoQy50ZXh0Q29udGVudD1uW0VdPz8iIil9fX19LFh0PWg9PntsZXQgdD1NYXRoLm1heCgxLE1hdGgucm91bmQoaC8xZTMpKTtpZih0PDYwKXJldHVybmAke3R9IHNlY29uZCR7dD09PTE/IiI6InMifSBhZ29gO2xldCBlPU1hdGguZmxvb3IodC82MCk7cmV0dXJuIGU8NjA/YCR7ZX0gbWludXRlJHtlPT09MT8iIjoicyJ9IGFnb2A6YCR7TWF0aC5mbG9vcihlLzYwKX0gaCAke2UlNjB9IG1pbiBhZ29gfTt2YXIgU3M9YHJlZ2lzdGVyUHJvY2Vzc29yKCdsaXN0ZW4nLCBjbGFzcyBleHRlbmRzIEF1ZGlvV29ya2xldFByb2Nlc3NvciB7CiAgY29uc3RydWN0b3IoKSB7IHN1cGVyKCk7IHRoaXMuYnVmID0gbmV3IEZsb2F0MzJBcnJheSgkezQ4Kml0fSk7IHRoaXMubiA9IDA7IH0KICBwcm9jZXNzKGlucHV0cykgeyBjb25zdCB4ID0gaW5wdXRzWzBdWzBdOyBpZiAoIXgpIHJldHVybiB0cnVlOwogICAgZm9yIChsZXQgaSA9IDA7IGkgPCB4Lmxlbmd0aDsgaSsrKSB7IHRoaXMuYnVmW3RoaXMubisrXSA9IHhbaV07IGlmICh0aGlzLm4gPT09IHRoaXMuYnVmLmxlbmd0aCkgeyB0aGlzLnBvcnQucG9zdE1lc3NhZ2UodGhpcy5idWYuc2xpY2UoKSk7IHRoaXMubiA9IDA7IH0gfSByZXR1cm4gdHJ1ZTsgfSB9KWA7dmFyIERzPXtjaGFubmVsQ291bnQ6MSxlY2hvQ2FuY2VsbGF0aW9uOiEwLG5vaXNlU3VwcHJlc3Npb246ITAsYXV0b0dhaW5Db250cm9sOiEwfSxVZT17Y29kZWM6Im9wdXMiLHNhbXBsZVJhdGU6NDhlMyxudW1iZXJPZkNoYW5uZWxzOjEsYml0cmF0ZTo4ZTMsYml0cmF0ZU1vZGU6InZhcmlhYmxlIixvcHVzOnthcHBsaWNhdGlvbjoidm9pcCIsc2lnbmFsOiJ2b2ljZSIsZnJhbWVEdXJhdGlvbjppdCoxZTMsY29tcGxleGl0eTo5LHVzZWR0eDohMX19LFp0PWNsYXNze211dGVkPSExO2xvdWQ9MDtxdWV1ZT1bXTtjb25zdHJ1Y3Rvcih0LGU9bnVsbCl7dGhpcy5vblBpZWNlPXQsdGhpcy5zcGFyZT1lfWFzeW5jIHN0YXJ0KHQ9bnVsbCl7dGhpcy5zdHJlYW09dD8/YXdhaXQgbmF2aWdhdG9yLm1lZGlhRGV2aWNlcy5nZXRVc2VyTWVkaWEoe2F1ZGlvOkRzfSksdGhpcy5jdHg9bmV3IEF1ZGlvQ29udGV4dCh7c2FtcGxlUmF0ZTo0OGUzfSk7bGV0IGU9VVJMLmNyZWF0ZU9iamVjdFVSTChuZXcgQmxvYihbU3NdLHt0eXBlOiJ0ZXh0L2phdmFzY3JpcHQifSkpO2lmKGF3YWl0IHRoaXMuY3R4LmF1ZGlvV29ya2xldC5hZGRNb2R1bGUoZSksVVJMLnJldm9rZU9iamVjdFVSTChlKSxnbG9iYWxUaGlzLkF1ZGlvRW5jb2RlciYmYXdhaXQgQXVkaW9FbmNvZGVyLmlzQ29uZmlnU3VwcG9ydGVkKFVlKS50aGVuKGk9Pmkuc3VwcG9ydGVkLCgpPT4hMSkpdGhpcy5lbmNvZGVyPW5ldyBBdWRpb0VuY29kZXIoe291dHB1dDppPT57bGV0IGE9dGhpcy53aGVuKGkudGltZXN0YW1wKSxsPW5ldyBVaW50OEFycmF5KGkuYnl0ZUxlbmd0aCk7aS5jb3B5VG8obCksYSE9bnVsbCYmbC5sZW5ndGg+MyYmdGhpcy5vblBpZWNlKGEsbCl9LGVycm9yOmk9Pntjb25zb2xlLmVycm9yKGkpLHRoaXMuc3RvcCgpLHRoaXMub25GYWlsPy4oaSl9fSk7ZWxzZXtpZighdGhpcy5zcGFyZSl0aHJvdyBuZXcgRXJyb3IoIlRoaXMgYnJvd3NlciBjYW4ndCBzZW5kIGEgdm9pY2UuIik7dGhpcy5vd249YXdhaXQgdGhpcy5zcGFyZSgpfXRoaXMuZW5jb2Rlcj8uY29uZmlndXJlKFVlKTtsZXQgbj1uZXcgQXVkaW9Xb3JrbGV0Tm9kZSh0aGlzLmN0eCwibGlzdGVuIix7bnVtYmVyT2ZPdXRwdXRzOjB9KTt0aGlzLmN0eC5jcmVhdGVNZWRpYVN0cmVhbVNvdXJjZSh0aGlzLnN0cmVhbSkuY29ubmVjdChuKTtsZXQgcj0wLG89OTk7bi5wb3J0Lm9ubWVzc2FnZT0oe2RhdGE6aX0pPT57aWYoIXRoaXMub3duJiZ0aGlzLmVuY29kZXIuc3RhdGUhPT0iY29uZmlndXJlZCIpcmV0dXJuO2xldCBhPTA7Zm9yKGxldCBmIG9mIGkpYSs9ZipmO2xldCBsPU1hdGguc3FydChhL2kubGVuZ3RoKTt0aGlzLmxvdWQ9TWF0aC5tYXgobCx0aGlzLmxvdWQqLjgpLG89bD4uMDA2PzA6bysxO2xldCBjPXRoaXMubXV0ZWR8fG8+OD9udWxsOkRhdGUubm93KCktaXQ7aWYodGhpcy5vd24pe2xldCBmPXRoaXMub3duKGkpO2MhPT1udWxsJiZmLmxlbmd0aD4zJiZ0aGlzLm9uUGllY2UoYyxmKTtyZXR1cm59dGhpcy5xdWV1ZS5wdXNoKHtzdGFtcDpyLGF0OmN9KTtsZXQgdT1uZXcgQXVkaW9EYXRhKHtmb3JtYXQ6ImYzMiIsc2FtcGxlUmF0ZTo0OGUzLG51bWJlck9mRnJhbWVzOmkubGVuZ3RoLG51bWJlck9mQ2hhbm5lbHM6MSx0aW1lc3RhbXA6cixkYXRhOml9KTtyKz1pdCoxZTMsdGhpcy5lbmNvZGVyLmVuY29kZSh1KSx1LmNsb3NlKCl9fXdoZW4odCl7bGV0IGU9dGhpcy5xdWV1ZTtmb3IoO2UubGVuZ3RoPjEmJk1hdGguYWJzKGVbMV0uc3RhbXAtdCk8PU1hdGguYWJzKGVbMF0uc3RhbXAtdCk7KWUuc2hpZnQoKTtyZXR1cm4gZS5zaGlmdCgpPy5hdH1zdG9wKCl7dGhpcy5zdHJlYW0/LmdldFRyYWNrcygpLmZvckVhY2godD0+dC5zdG9wKCkpLHRoaXMuZW5jb2Rlcj8uc3RhdGU9PT0iY29uZmlndXJlZCImJnRoaXMuZW5jb2Rlci5jbG9zZSgpLHRoaXMuY3R4Py5zdGF0ZSE9PSJjbG9zZWQiJiZ0aGlzLmN0eD8uY2xvc2UoKSx0aGlzLnN0cmVhbT1udWxsfX0sdGU9Y2xhc3N7ZW5kPTA7bmV4dD1udWxsO3BsYXlpbmc9bmV3IFNldDtjb25zdHJ1Y3Rvcigpe3RoaXMuY3R4PW5ldyhnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dD8/Z2xvYmFsVGhpcy53ZWJraXRBdWRpb0NvbnRleHQpLHRoaXMucm91dGUoITEpLHRoaXMuY3R4LnJlc3VtZSgpfXJvdXRlKHQpe3RyeXtuYXZpZ2F0b3IuYXVkaW9TZXNzaW9uLnR5cGU9dD8icGxheS1hbmQtcmVjb3JkIjoicGxheWJhY2sifWNhdGNoe319YXN5bmMgbG9hZCh0KXtsZXQgZT1uZXcgdCh7Y2hhbm5lbHM6MSxzdHJlYW1Db3VudDoxLGNvdXBsZWRTdHJlYW1Db3VudDowLGNoYW5uZWxNYXBwaW5nVGFibGU6WzBdfSk7cmV0dXJuIGF3YWl0IGUucmVhZHksdGhpcy5kZWNvZGVyPWUsdGhpc31wbGF5KHt0LHBpZWNlczplLHdhaXQ6c30pe2lmKCF0aGlzLmRlY29kZXJ8fHRoaXMuY3R4LnN0YXRlIT09InJ1bm5pbmciKXJldHVybjtsZXQgbj10aGlzLmN0eC5jdXJyZW50VGltZTtlLmZvckVhY2goKHIsbyk9PntsZXR7Y2hhbm5lbERhdGE6aSxzYW1wbGVzRGVjb2RlZDphfT10aGlzLmRlY29kZXIuZGVjb2RlRnJhbWUocik7aWYoIWEpcmV0dXJuO2xldCBsPXQrbyppdCxjPW4rKHMrbyppdCkvMWUzO2lmKHRoaXMubmV4dCE9PW51bGwmJk1hdGguYWJzKGwtdGhpcy5uZXh0KTw1JiZNYXRoLmFicyh0aGlzLmVuZC1jKTwuMjUmJnRoaXMuZW5kPm4pYz10aGlzLmVuZDtlbHNle2lmKHRoaXMuZW5kPk1hdGgubWF4KG4sYykrLjAyKXJldHVybjtjPU1hdGgubWF4KGMsdGhpcy5lbmQpfWlmKHRoaXMubmV4dD1sK2l0LGM8bi0uMDIpe2lmKGM8bi0uMylyZXR1cm47Yz1ufWxldCB1PXRoaXMuY3R4LmNyZWF0ZUJ1ZmZlcigxLGEsNDhlMyk7dS5jb3B5VG9DaGFubmVsKGlbMF0uc3ViYXJyYXkoMCxhKSwwKTtsZXQgZj10aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtmLmJ1ZmZlcj11LGYuY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbiksZi5zdGFydChjKSx0aGlzLnBsYXlpbmcuYWRkKGYpLGYub25lbmRlZD0oKT0+dGhpcy5wbGF5aW5nLmRlbGV0ZShmKSx0aGlzLmVuZD1jK2EvNDhlMyx0aGlzLmhlYXJkPSh0aGlzLmhlYXJkPz8wKSsxfSl9aHVzaCgpe2ZvcihsZXQgdCBvZiB0aGlzLnBsYXlpbmcpdHJ5e3Quc3RvcCgpfWNhdGNoe310aGlzLnBsYXlpbmcuY2xlYXIoKSx0aGlzLm5leHQ9bnVsbCx0aGlzLmVuZD0wfX07dmFyIEE9aD0+ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaCksTD0oaCx0KT0+e0EoaCkudGV4dENvbnRlbnQhPT10JiYoQShoKS50ZXh0Q29udGVudD10KX0saz1udWxsLHN0LHZ0PW5ldyBndCxkZT1uZXcgbXQsZXQ9bmV3IFooe2hhaXI6InNob3J0In0pLFJlPW51bGwsaHQ9bnVsbCxEdD0iIixIdD1udWxsLFZlPSIiLHl0PW5ldyBndCx6ZT1uZXcgbXQ7dmFyIHFlPWg9PntzdD8ucmVhZHlTdGF0ZT09PTEmJnN0LnNlbmQoaCl9LFE9aD0+e3N0Py5yZWFkeVN0YXRlPT09MSYmc3Quc2VuZChKU09OLnN0cmluZ2lmeShoKSl9O2Z1bmN0aW9uIE5zKCl7c3Q9bmV3IFdlYlNvY2tldChgd3M6Ly8ke2xvY2F0aW9uLmhvc3R9L2ApLHN0LmJpbmFyeVR5cGU9ImFycmF5YnVmZmVyIjtsZXQgaD1zdDtzdC5vbm1lc3NhZ2U9KHtkYXRhOnR9KT0+e2lmKHR5cGVvZiB0PT0ic3RyaW5nIilyZXR1cm4gSnMoSlNPTi5wYXJzZSh0KSk7bGV0IGU9bmV3IFVpbnQ4QXJyYXkodCk7aWYoZVswXT09PUVlKXtmb3IobGV0IHMgb2YgYWUoZSkucGFja2V0cyl2dC5hY2NlcHQocyxEYXRlLm5vdygpKTt2dC50YWtlVm9pY2UoRGF0ZS5ub3coKSl9ZWxzZSBpZihlWzBdPT09UGUpZm9yKGxldCBzIG9mIGFlKGUpLnBhY2tldHMpdHJ5e3l0LmFjY2VwdChzLERhdGUubm93KCkpfWNhdGNoKG4pe2NvbnNvbGUud2FybihuKX1lbHNlIGVbMF09PT05P09zKGUpOmVbMF09PT01P3J0LnRha2UoZSk6ZVswXT09PTYmJlI/LmdvdChlKX0sc3Qub25jbG9zZT0oe2NvZGU6dH0pPT57aWYoaD09PXN0KXtSPy5jbG9zZSgpLHJ0LmNsb3NlKCksaHQ/LnN0b3AoKSxodD1udWxsLGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnJlbW92ZSgiaW5jYWxsIiwiZGV0YWlscyIpLEEoInRoZW0iKS5oaWRkZW49QSgiYmFyIikuaGlkZGVuPSEwO2ZvcihsZXQgZSBvZlsic2V0dXAiLCJzdGFydGluZyIsIm9uIiwia2VwdGJveCJdKUEoZSkuaGlkZGVuPSEwO0EoImJhZCIpLmhpZGRlbj0hMSxMKCJiYWR0ZXh0Iix0PT09NDAwMT8iU3RpbGwgSGVyZSBpcyBvcGVuIGluIGFub3RoZXIgd2luZG93LiI6IlRoZSBibGFjayB3aW5kb3cgd2FzIGNsb3NlZCwgc28gdGhlIGNhbWVyYSBpcyBvZmYuIiksTCgiYmFkbW9yZSIsdD09PTQwMDE/IiI6IlN0YXJ0IGl0IGFnYWluLCB0aGVuIHJlZnJlc2ggdGhpcyBwYWdlLiIpfX19dmFyIFI9bnVsbCxzZT1udWxsLCRlPTAsbnQ9QSgiY2FtIikuZ2V0Q29udGV4dCgiMmQiLHthbHBoYTohMX0pO2Z1bmN0aW9uIE9zKGgpe2xldCB0PW5ldyBEYXRhVmlldyhoLmJ1ZmZlcixoLmJ5dGVPZmZzZXQpLGU9dC5nZXRVaW50MTYoMiwhMCkscz10LmdldFVpbnQxNig0LCEwKSxuPW5ldyBWaWRlb0ZyYW1lKGguc3ViYXJyYXkoOCkse2Zvcm1hdDoiSTQyMCIsY29kZWRXaWR0aDplLGNvZGVkSGVpZ2h0OnMsdGltZXN0YW1wOk1hdGgucm91bmQocGVyZm9ybWFuY2Uubm93KCkqMWUzKX0pOyhudC5jYW52YXMud2lkdGghPT1lfHxudC5jYW52YXMuaGVpZ2h0IT09cykmJihudC5jYW52YXMud2lkdGg9ZSxudC5jYW52YXMuaGVpZ2h0PXMpLG50LmRyYXdJbWFnZShuLDAsMCksJGU9RGF0ZS5ub3coKSxzZSYmc2UuZGVzaXJlZFNpemU+MD9zZS53cml0ZShuKS5jYXRjaCgoKT0+e30pOm4uY2xvc2UoKX1mdW5jdGlvbiBVcygpe2lmKGdsb2JhbFRoaXMuTWVkaWFTdHJlYW1UcmFja0dlbmVyYXRvcil7bGV0IGg9bmV3IE1lZGlhU3RyZWFtVHJhY2tHZW5lcmF0b3Ioe2tpbmQ6InZpZGVvIn0pO3JldHVybiBoLmNvbnRlbnRIaW50PSJtb3Rpb24iLHNlPWgud3JpdGFibGUuZ2V0V3JpdGVyKCksaH1yZXR1cm4gbnQuY2FudmFzLmNhcHR1cmVTdHJlYW0oMjQpLmdldFZpZGVvVHJhY2tzKClbMF19ZnVuY3Rpb24gcGUoKXshaz8udmlkZW98fCFnbG9iYWxUaGlzLlJUQ1BlZXJDb25uZWN0aW9ufHwoUj8/PW5ldyAkdChVcygpLGg9PlEoe2RvOiJydGMiLG1lc3NhZ2U6aH0pLCgpPT5udC5jYW52YXMscWUpLFIuYmVnaW4oKS5jYXRjaChoPT5jb25zb2xlLndhcm4oInZpZGVvIixoKSkpfXZhciBnZT1uZXcgS3QoQSgidGhlbSIpKSxydD1uZXcgWXQoQSgidGhlbXYiKSxoPT5RKHtkbzoicnRjIixtZXNzYWdlOnsuLi5oLHdheToidXAifX0pLHFlKSxScz1BKCJzb2Z0IikuZ2V0Q29udGV4dCgiMmQiLHthbHBoYTohMX0pLFdlPTAsSmU9IiI7ZnVuY3Rpb24gV3MoaCx0KXtsZXQgZT1rLnBob25lLHM9ZS5tZT8/e30sbj1rLnRoZW18fCJUaGV5IixyPXplLmVhc2UoeXQubG9vayh0KSx0KSxvPXJ0Lmxvb2soKSYmcy5jYW1lcmE9PT0ib24iLGk9ay5xdWlldD42ZTM7Zm9yKGxldCBkIG9mIHl0LnRha2VWb2ljZSh0KSlIdD8ucGxheShkKTtsZXQgYT1udWxsLGw9bz8iIjoiVGhlaXIgbmV0d29yayBjYW4ndCBjYXJyeSB2aWRlbyIsYz0oZCx5LGIpPT4oe292ZXI6ZCxiaWc6WHQoeSksc21hbGw6Yn0pO2lmKCFlLmFuc3dlcmVkfHxpKWE9YyhgTGFzdCBoZWFyZCBmcm9tICR7ay50aGVtfHwidGhlbSJ9YCxrLnF1aWV0LCJOb3RoaW5nIGlzIGdldHRpbmcgdGhyb3VnaC4iKSxsPSJUcnlpbmcgdG8gcmVhY2ggdGhlbSI7ZWxzZSBpZihzLmNhbWVyYT09PSJhc2tpbmciKWE9e2JpZzoidGhleSBhbnN3ZXJlZCIsc21hbGw6IldhaXRpbmcgZm9yIHRoZW0gdG8gYWxsb3cgdGhlIGNhbWVyYS4ifSxsPSIiO2Vsc2UgaWYocy5jYW1lcmEhPT0ib24iKWE9e2JpZzpuPT09IlRoZXkiPyJvbiB0aGUgY2FsbCI6bixzbWFsbDpzLm1pYz09PSJvbiI/IlRoZWlyIGNhbWVyYSBpcyBvZmYuIFlvdSBjYW4gaGVhciB0aGVtLiI6cy5jYW1lcmE9PT0ibm9uZSImJnMubWljPT09Im5vbmUiPyJUaGV5IGNhbiBzZWUgYW5kIGhlYXIgeW91LiBUaGlzIGxpbmsgY2FuJ3QgdXNlIHRoZWlyIGNhbWVyYS4iOiJUaGVpciBjYW1lcmEgaXMgb2ZmLiJ9LGw9IiI7ZWxzZSBpZihyLmxldmVsPT09ImF3YXkiJiZzLnRyYWNrZXI9PT0icmVhZHkiKXtsZXQgZD1yLmxheWVycy52b2ljZTthPWMoYExhc3Qgc2F3ICR7ay50aGVtfHwidGhlbSJ9YCxyLnNlZW5BZ28/PzAsZD8iWW91IGNhbiBzdGlsbCBoZWFyIHRoZW0uIjoiVGhlaXIgY2FtZXJhIGNhbid0IHNlZSB0aGVtLiIpLGw9IiJ9ZWxzZSByLmxldmVsPT09InNpbGVudCImJnMudHJhY2tlcj09PSJyZWFkeSI/KGE9YyhgTGFzdCBoZWFyZCBmcm9tICR7ay50aGVtfHwidGhlbSJ9YCxyLmhlYXJkQWdvLCJOb3RoaW5nIGlzIGdldHRpbmcgdGhyb3VnaC4iKSxsPSJUcnlpbmcgdG8gcmVhY2ggdGhlbSIpOnIuaGVsZD9sPSJUaGVpciBuZXR3b3JrIGp1c3QgZHJvcHBlZCI6ci5sZXZlbD09PSJmYWNlIj9sPSJUaGVpciBuZXR3b3JrIGlzIHdlYWssIHNvIHRoaXMgaXMgYSBkcmF3aW5nIHRoYXQgbW92ZXMgYXMgdGhleSBkbyI6ci5sZXZlbD09PSJwdWxzZSImJnl0LnNlZW5UIT09dm9pZCAwPyhhPXtiaWc6InN0aWxsIGhlcmUiLHNtYWxsOmAke249PT0iVGhleSI/IlRoZXkncmUiOmAke259IGlzYH0gdGhlcmUuIFRoZSBuZXR3b3JrIGlzIHRvbyB3ZWFrIGZvciBhIHBpY3R1cmUuYH0sbD0iIik6KGE9e2JpZzpEYXRlLm5vdygpLShlLnNpbmNlPz8wKTw2ZTM/Im9uZSBtb21lbnQiOiJjb25uZWN0ZWQiLHNtYWxsOnIubGF5ZXJzLnZvaWNlPyJZb3UgY2FuIGhlYXIgdGhlbS4gVGhlaXIgcGljdHVyZSBpc24ndCB0aHJvdWdoIHlldC4iOiJUaGVpciBwaWN0dXJlIGlzbid0IHRocm91Z2ggeWV0LiJ9LGw9IiIpO28mJihhPW51bGwpO2xldCB1PW8/InZpZGVvIjpgJHtyLmxldmVsfSR7bH0ke2E/Lm92ZXI/P2E/LmJpZz8/IiJ9YDt1IT09SmUmJihKZT11LEwoInNwb2tlbiIsbz9gWW91IGNhbiBzZWUgJHtrLnRoZW18fCJ0aGVtIn0gb24gdmlkZW8uYDpbYT8ub3ZlcixhPy5iaWcsYT8uc21hbGwsbF0uZmlsdGVyKEJvb2xlYW4pLmpvaW4oIi4gIikpKTtsZXQgZj0hZS5hbnN3ZXJlZHx8aT97Li4ucixsZXZlbDoic2lsZW50IixmYWNlOm51bGwsYnJlYXRoOm51bGwsYmVhdDpudWxsLGhlYXJ0S25vd246ITF9OnI7Z2UuZHJhdyhmLGgse3JlYWw6byxzYXk6YSxvdXRsaW5lOnMuY2FtZXJhIT09Im9uIn0pLEwoInRoZW1uYW1lIixrLnRoZW18fCIiKSxMKCJ0aGVtbGluZSIsbz8iIjpsKSxvJiZ0LVdlPjE2MCYmKFdlPXQsUnMuZHJhd0ltYWdlKEEoInRoZW12IiksMCwwLDMyLDI0KSl9ZnVuY3Rpb24gSnMoaCl7aWYoaC50eXBlPT09InNlc3Npb24iKXZ0PW5ldyBndCxkZT1uZXcgbXQsZXQ9bmV3IFooaz8ubG9vaz8/e2hhaXI6InNob3J0In0pO2Vsc2UgaWYoaC50eXBlPT09ImFuc3dlcmVkIil2dD1uZXcgZ3QsZGU9bmV3IG10LGguYmFja3x8KHl0PW5ldyBndCx6ZT1uZXcgbXQsZ2UuZnJlc2goKSx3dChgJHtrPy50aGVtfHwiVGhleSJ9IGFuc3dlcmVkYCkpLHBlKCk7ZWxzZSBpZihoLnR5cGU9PT0iaHVuZyIpcnQuY2xvc2UoKSx3dChgJHtrPy50aGVtfHwiVGhleSJ9IGxlZnQgdGhlIGNhbGxgKTtlbHNlIGlmKGgudHlwZT09PSJydGMiKShoLndheT09PSJ1cCI/cnQuaGVhcihoKTpSPy5oZWFyKGgpKT8uY2F0Y2godD0+Y29uc29sZS53YXJuKCJ2aWRlbyIsdCkpO2Vsc2UgaWYoaC50eXBlPT09ImNyb3dkZWQiKVI/LnJlc3QoKTtlbHNlIGlmKGgudHlwZT09PSJvb3BzIil3dChoLnRleHQpLEEoImtlZXAiKS5kaXNhYmxlZD0hMTtlbHNlIGlmKGgudHlwZT09PSJzdGF0ZSIpe2xldCB0PWs7az1oLFFlKHQpfX12YXIgamU7ZnVuY3Rpb24gd3QoaCl7TCgidG9hc3QiLGgpLEEoInRvYXN0IikuaGlkZGVuPSExLGNsZWFyVGltZW91dChqZSksamU9c2V0VGltZW91dCgoKT0+e0EoInRvYXN0IikuaGlkZGVuPSEwfSwzNTAwKX12YXIgWWU9YXN5bmMgaD0+e3RyeXthd2FpdCBuYXZpZ2F0b3IuY2xpcGJvYXJkLndyaXRlVGV4dChoKSx3dCgiTGluayBjb3BpZWQiKX1jYXRjaHt3dCgiU2VsZWN0IHRoZSBsaW5rIGFuZCBwcmVzcyBDdHJsK0MiKX19LGpzPWg9PntrLmxvb2s9ey4uLmsubG9vaywuLi5ofSxRKHtkbzoic2V0dXAiLGxvb2s6ay5sb29rfSksUWUoayl9LEZzPURlKEEoImhhaXIiKSxBKCJ5b3UiKSxqcyk7QSgicmVsYXkiKS5vbmNoYW5nZT0oKT0+USh7ZG86InNldHVwIixyZWxheTpBKCJyZWxheSIpLnZhbHVlfSk7QSgidGhlbWluIikub25pbnB1dD0oKT0+USh7ZG86InRoZW0iLG5hbWU6QSgidGhlbWluIikudmFsdWV9KTtBKCJuYW1lIikub25jaGFuZ2U9KCk9PlEoe2RvOiJzZXR1cCIsbmFtZTpBKCJuYW1lIikudmFsdWV9KTtBKCJzdGFydCIpLm9uY2xpY2s9YXN5bmMoKT0+e2lmKCFBKCJuYW1lIikudmFsdWUudHJpbSgpKXJldHVybiBBKCJuYW1lIikuZm9jdXMoKSx3dCgiQWRkIHlvdXIgbmFtZSBmaXJzdCIpO2lmKEEoInN0YXJ0IikuZGlzYWJsZWQ9ITAsUSh7ZG86InNldHVwIixuYW1lOkEoIm5hbWUiKS52YWx1ZSwuLi5BKCJrZXkiKS52YWx1ZS50cmltKCk/e2tleTpBKCJrZXkiKS52YWx1ZX06e319KSxBKCJrZXkiKS52YWx1ZT0iIixIdD8/PW5ldyB0ZSxIdC5kZWNvZGVyfHxIdC5sb2FkKEcpLCFodCl7bGV0IGg9bmV3IFp0KCh0LGUpPT57aWYoc3Q/LnJlYWR5U3RhdGUhPT0xKXJldHVybjtsZXQgcz1uZXcgVWludDhBcnJheSg5K2UubGVuZ3RoKTtuZXcgRGF0YVZpZXcocy5idWZmZXIpLnNldEZsb2F0NjQoMSx0LCEwKSxzLnNldChlLDkpLHN0LnNlbmQocyl9KTt0cnl7YXdhaXQgaC5zdGFydCgpLGh0PWgsRHQ9IiJ9Y2F0Y2godCl7RHQ9dC5uYW1lPT09Ik5vdEFsbG93ZWRFcnJvciI/Ik1pY3JvcGhvbmUgYmxvY2tlZCI6Ik5vIG1pY3JvcGhvbmUifX1RKHtkbzoic3RhcnQifSksc2V0VGltZW91dCgoKT0+e0EoInN0YXJ0IikuZGlzYWJsZWQ9ITF9LDE1MDApfTtBKCJiYXJtb3JlIikub25jbGljaz0oKT0+e2xldCBoPWRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnRvZ2dsZSgiZGV0YWlscyIpO0EoImJhcm1vcmUiKS5zZXRBdHRyaWJ1dGUoImFyaWEtcHJlc3NlZCIsaCl9O0EoImJhcm1pYyIpLm9uY2xpY2s9KCk9PkEoIm11dGUiKS5jbGljaygpO0EoImJhcmNhbSIpLm9uY2xpY2s9KCk9PkEoInZpZGVvYnV0dG9uIikuY2xpY2soKTtBKCJiYXJlbmQiKS5vbmNsaWNrPUEoInN0b3AiKS5vbmNsaWNrPUEoImNhbmNlbCIpLm9uY2xpY2s9KCk9PntydC5jbG9zZSgpLGh0Py5zdG9wKCksaHQ9bnVsbCxIdD8uaHVzaCgpLFEoe2RvOiJzdG9wIn0pfTtBKCJjb3B5Iikub25jbGljaz0oKT0+WWUoay5saW5rKTtBKCJ3aGF0c2FwcCIpLm9uY2xpY2s9KCk9Pm9wZW4oYGh0dHBzOi8vd2EubWUvP3RleHQ9JHtlbmNvZGVVUklDb21wb25lbnQoYEknbSBjYWxsaW5nIHlvdS4gT3BlbiB0aGlzOiAke2subGlua31gKX1gLCJfYmxhbmsiLCJub29wZW5lciIpO0EoInZpZGVvYnV0dG9uIikub25jbGljaz0oKT0+USh7ZG86InZpZGVvIixvbjohay52aWRlb30pO0EoIm11dGUiKS5vbmNsaWNrPSgpPT5RKHtkbzoibXV0ZSIsb246IWsubXV0ZWR9KTtBKCJoZWFydCIpLm9uY2xpY2s9KCk9PlEoe2RvOiJoaWRlSGVhcnQiLG9uOiFrLmhlYXJ0SGlkZGVufSk7QSgia2VlcCIpLm9uY2xpY2s9KCk9PntBKCJrZWVwIikuZGlzYWJsZWQ9ITAsVmU9ay5sYXN0S2VwdD8/Im5vbmUiLFEoe2RvOiJrZWVwIn0pfTt2YXIgZWU9W1swLHB0LnB1bHNlXSxbLjE5LHB0LmJyZWF0aCouOThdLFsuMixwdC5icmVhdGhdLFsuMzkscHQudm9pY2UqLjk4XSxbLjQscHQudm9pY2VdLFsuNTkscHQuZmFjZSouOThdLFsuNixwdC5mYWNlXSxbLjc5LDMwXSxbLjgsQXRdLFsuOTkscXRdXTtBKCJjYXAiKS5vbmlucHV0PSgpPT57bGV0IGg9QSgiY2FwIikudmFsdWUvMWUzO0EoImNhcCIpLnN0eWxlLnNldFByb3BlcnR5KCItLWF0IixgJHtoKjEwMH0lYCk7bGV0IHQ9bnVsbDtmb3IobGV0IGU9MTtlPGVlLmxlbmd0aDtlKyspaWYoaDw9ZWVbZV1bMF0pe2xldFtzLG5dPWVlW2UtMV0sW3Isb109ZWVbZV07dD1uKihvL24pKiooKGgtcykvKHItcykpO2JyZWFrfVEoe2RvOiJjYXAiLGticHM6dH0pfTtmdW5jdGlvbiBRZShoKXtSPyhSLndhbnRlZD1rLnZpZGVvLFIuY2FwPWsuY2FwPz8xLzAsUi5saW5lPShrLm5ldD8ubGF0ZT8/MCk+MWUzPyJidXN5IjprLm5ldD8ubGV2ZWw/PyJub25lIixrLnN0YWdlIT09Im9uInx8IWsucGhvbmUuYW5zd2VyZWQmJihSLnBjfHxSLnBhcmtlZCk/Ui5jbG9zZSgpOmsudmlkZW8mJmsucGhvbmUuYW5zd2VyZWQmJiFSLnBjJiYhUi5wYXJrZWQ/cGUoKTpSLmFwcGx5KCkpOmsuc3RhZ2U9PT0ib24iJiZrLnBob25lLmFuc3dlcmVkJiZrLnZpZGVvJiZwZSgpO2xldCB0PWsuc3RhZ2U9PT0ib24iJiYhIWsucGhvbmUuaW5jYWxsO2lmKGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnRvZ2dsZSgiaW5jYWxsIix0KSxBKCJ0aGVtIikuaGlkZGVuPUEoImJhciIpLmhpZGRlbj0hdCx0PyhrLnBob25lLm1lPy5sb29rJiZnZS5sb29rKGsucGhvbmUubWUubG9vayksQSgiYmFybWljIikuaGlkZGVuPSEhRHQsQSgiYmFybWljIikuc2V0QXR0cmlidXRlKCJhcmlhLXByZXNzZWQiLGsubXV0ZWQpLEwoImJhcm1pY3RleHQiLGsubXV0ZWQ/IlVubXV0ZSI6Ik11dGUiKSxBKCJiYXJjYW0iKS5oaWRkZW49ay5wcmFjdGljZSxBKCJiYXJjYW0iKS5zZXRBdHRyaWJ1dGUoImFyaWEtcHJlc3NlZCIsIWsudmlkZW8pLEwoImJhcmNhbXRleHQiLGsudmlkZW8/IlZpZGVvIG9mZiI6IlZpZGVvIG9uIikpOihkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5yZW1vdmUoImRldGFpbHMiKSxBKCJiYXJtb3JlIikuc2V0QXR0cmlidXRlKCJhcmlhLXByZXNzZWQiLCExKSxydC5wYyYmcnQuY2xvc2UoKSksay5zdGFnZSE9PSJvbiImJmg/LnN0YWdlPT09Im9uIiYmKEEoInRoZW1pbiIpLnZhbHVlPSIiKSxBKCJzZXR1cCIpLmhpZGRlbj1rLnN0YWdlIT09InNldHVwIixBKCJzdGFydGluZyIpLmhpZGRlbj1rLnN0YWdlIT09InN0YXJ0aW5nIixBKCJvbiIpLmhpZGRlbj1rLnN0YWdlIT09Im9uIixBKCJiYWQiKS5oaWRkZW49IWsudHJvdWJsZSxMKCJiYWR0ZXh0IixrLnRyb3VibGUpLEwoImJhZG1vcmUiLGsuZGV0YWlsPz8iIiksaHx8KEEoIm5hbWUiKS52YWx1ZT1rLm5hbWUsQSgicmVsYXkiKS52YWx1ZT1rLnJlbGF5Pz8iIiksTCgid2hlcmVzdW0iLGsuaG9zdGVkPyJZb3VyIGxpbmsgb3BlbnMgb24gYW55IHBob25lIjoiWW91ciBsaW5rIHdvcmtzIG9uIHRoaXMgV2ktRmkgb25seS4gQ2hhbmdlIHRoYXQiKSxBKCJrZXlmaWVsZCIpLmhpZGRlbj1rLmhhc0tleSxMKCJjb3N0IixrLnByYWN0aWNlPyJQcmFjdGljZTogbWFkZS11cCBtb3ZlbWVudCwgbm8gY2FtZXJhLCBubyBjcmVkaXRzLiI6IlVzZXMgYWJvdXQgMiBQcmVzYWdlIGNyZWRpdHMgYSBtaW51dGUgd2hpbGUgdGhlIGNhbWVyYSBpcyBvbi4iKSxMKCJzdGFydCIsay5wcmFjdGljZT8iU3RhcnQgcHJhY3RpY2UiOiJUdXJuIG9uIHRoZSBjYW1lcmEiKSxGcyhrLmxvb2spLGV0Lmxvb2s9ey4uLmV0Lmxvb2ssLi4uay5sb29rfSxMKCJoaW50MSIsay5oaW50KSxrLnN0YWdlPT09InNldHVwIiYmaHQmJmg/LnN0YWdlIT09InNldHVwIiYmKGh0LnN0b3AoKSxodD1udWxsKSxrLmxpbmsmJkEoImxpbmsiKS50ZXh0Q29udGVudCE9PWsubGluayl7TCgibGluayIsay5saW5rKTtsZXQgbj1rZSgwLCJNIik7bi5hZGREYXRhKGsubGluayksbi5tYWtlKCksQSgicXIiKS5pbm5lckhUTUw9bi5jcmVhdGVTdmdUYWcoe2NlbGxTaXplOjQsbWFyZ2luOjAsc2NhbGFibGU6ITB9KSxBKCJxciIpLnF1ZXJ5U2VsZWN0b3IoInBhdGgiKS5zZXRBdHRyaWJ1dGUoImZpbGwiLCIjMWIxNDQwIiksQSgicXIiKS5xdWVyeVNlbGVjdG9yKCJyZWN0Iik/LnNldEF0dHJpYnV0ZSgiZmlsbCIsIiNmZmYxZDYiKX1sZXQgZT1rLnBob25lO2lmKEEoInNoYXJlIikuaGlkZGVuPWUuYW5zd2VyZWQsQSgidGhlbWZpZWxkIikuaGlkZGVuPUEoInN0b3AiKS5oaWRkZW49ISFlLmluY2FsbCxBKCJuZXR3b3JrIikuaGlkZGVuPSFlLmFuc3dlcmVkLEwoIndobyIsZS5hbnN3ZXJlZD8id2hhdCB0aGV5IGdldCI6ZS5pbmNhbGw/InRoZXkgZHJvcHBlZCBvZmYiOmUuaGVyZT8icmluZ2luZyI6InNlbmQgdGhlIGxpbmsiKSxMKCJoaW50IixrLnJlbGF5UHJvYmxlbXx8ay5oaW50fHwoZS5hbnN3ZXJlZD8iIjplLmluY2FsbD8iVGhleSBjYW4gY29tZSBiYWNrIHdpdGggdGhlIHNhbWUgbGluay4iOmUuaGVyZT8iVGhleSBvcGVuZWQgdGhlIGxpbmsuIFdhaXRpbmcgZm9yIHRoZW0gdG8gYW5zd2VyLiI6IiIpKSxMKCJuZWFyYnkiLGsuaG9zdGVkPyJPcGVucyBvbiBhbnkgcGhvbmUuIjoiRm9yIG5vdyB0aGlzIGxpbmsgb3BlbnMgb25seSBvbiBwaG9uZXMgdXNpbmcgdGhlIHNhbWUgV2ktRmkgYXMgdGhpcyBsYXB0b3AuIiksQSgibXV0ZSIpLmhpZGRlbj0hIUR0LEwoInZvaWNldGV4dCIsRHR8fChrLm11dGVkPyJNdXRlZCI6IlZvaWNlIikpLEEoInMtdmlkZW8iKS5oaWRkZW49ay5wcmFjdGljZSxMKCJ2aWRlb3RleHQiLGsudmlkZW8/ZS5hbnN3ZXJlZCYmIWUudmlkZW8/IlZpZGVvLCB3aGVuIHRoZWlyIG5ldHdvcmsgY2FuIHRha2UgaXQiOiJWaWRlbyI6IlZpZGVvIGlzIG9mZiIpLEwoInZpZGVvYnV0dG9uIixrLnZpZGVvPyJUdXJuIG9mZiI6IlR1cm4gb24iKSxMKCJtdXRlIixrLm11dGVkPyJVbm11dGUiOiJNdXRlIiksTCgiaGVhcnQiLGsuaGVhcnRIaWRkZW4/IlNob3ciOiJIaWRlIiksTCgic2VudGhlYWQiLGUuYW5zd2VyZWQ/IldoYXQncyByZWFjaGluZyB0aGVtIjoiV2hhdCB0aGV5J2xsIGdldCIpLGsubmV0KXtMKCJuZXR3b3JkIixrLnBob25lLnZpZGVvPyJUaGVpciBuZXR3b3JrOiBzdHJvbmcgZW5vdWdoIGZvciB2aWRlbyI6e2ZhY2U6IlRoZWlyIG5ldHdvcms6IHN0cm9uZyBlbm91Z2ggZm9yIHRoZSBkcmF3aW5nIix2b2ljZToiVGhlaXIgbmV0d29yazogdm9pY2UgYW5kIGJyZWF0aGluZyIsYnJlYXRoOiJUaGVpciBuZXR3b3JrOiBvbmx5IHlvdXIgYnJlYXRoaW5nIixwdWxzZToiVGhlaXIgbmV0d29yazogb25seSB5b3VyIGhlYXJ0YmVhdCIsbm9uZToiVGhlaXIgbmV0d29yazogYWxtb3N0IG5vdGhpbmcifVtrLm5ldC5sZXZlbF0pO2xldCBuPWsubmV0LnVzaW5nKyhSPy5rYnBzPz8wKTtMKCJyYXRlIixgJHtuLnRvRml4ZWQobjwxMD8xOjApfSBrYml0L3NgKSxMKCJjYXB0aW9uIixrLmNhcD09PW51bGw/IkRyYWcgdG8gcHJldGVuZCB0aGVpciBuZXR3b3JrIGlzIHdlYWtlci4iOiJZb3UncmUgcHJldGVuZGluZyB0aGVpciBuZXR3b3JrIGlzIHdlYWtlci4gRHJhZyByaWdodCB0byBzdG9wLiIpfUEoImtlZXAiKS5kaXNhYmxlZCYmay5sYXN0S2VwdCYmay5sYXN0S2VwdCE9PVZlJiYoQSgia2VlcCIpLmRpc2FibGVkPSExLHd0KCJLZXB0LiBUaGUgbGluayBpcyBiZWxvdy4iKSxBKCJrZXB0Ym94Iikuc2Nyb2xsSW50b1ZpZXcoe2JlaGF2aW9yOiJzbW9vdGgiLGJsb2NrOiJlbmQifSkpLEEoImtlcHRib3giKS5oaWRkZW49IWsubWludXRlcy5sZW5ndGh8fGsuc3RhZ2U9PT0ic3RhcnRpbmciLEwoImtlcHRub3RlIiwiQW55b25lIHdpdGggYSBsaW5rIGNhbiBwbGF5IHRoYXQgbWludXRlIHVudGlsIHlvdSBkZWxldGUgaXQuIik7bGV0IHM9ay5taW51dGVzLm1hcChuPT5uLmlkKS5qb2luKCk7QSgia2VwdCIpLmRhdGFzZXQuaWRzIT09cyYmKEEoImtlcHQiKS5kYXRhc2V0Lmlkcz1zLEEoImtlcHQiKS5yZXBsYWNlQ2hpbGRyZW4oLi4uay5taW51dGVzLm1hcChuPT57bGV0IHI9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgibGkiKSxvPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoInNwYW4iKSxpPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImEiKSxhPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImJ1dHRvbiIpLGw9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiYnV0dG9uIik7cmV0dXJuIG8udGV4dENvbnRlbnQ9bmV3IERhdGUobi5hdCkudG9Mb2NhbGVTdHJpbmcodm9pZCAwLHtkYXk6Im51bWVyaWMiLG1vbnRoOiJzaG9ydCIsaG91cjoibnVtZXJpYyIsbWludXRlOiIyLWRpZ2l0In0pLGkuaHJlZj1uLmxpbmssaS50YXJnZXQ9Il9ibGFuayIsaS5yZWw9Im5vb3BlbmVyIixpLnRleHRDb250ZW50PSJQbGF5IixhLnRleHRDb250ZW50PSJDb3B5IGxpbmsiLGEub25jbGljaz0oKT0+WWUobi5saW5rKSxsLnRleHRDb250ZW50PSJEZWxldGUiLGwub25jbGljaz0oKT0+e2wudGV4dENvbnRlbnQ9PT0iRGVsZXRlIj8obC50ZXh0Q29udGVudD0iRGVsZXRlIGZvciBnb29kPyIsc2V0VGltZW91dCgoKT0+e2wudGV4dENvbnRlbnQ9IkRlbGV0ZSJ9LDRlMykpOlEoe2RvOiJmb3JnZXQiLGlkOm4uaWR9KX0sci5hcHBlbmQobyxpLGEsbCkscn0pKSl9dmFyIEZlPSIiO2Z1bmN0aW9uIEdlKGgpe2xldCB0PU1hdGgubWluKDEwMCxoLShSZT8/aCkpO1JlPWg7bGV0IGU9QSgiY2FudmFzIikscz1kZXZpY2VQaXhlbFJhdGlvfHwxLG49ZS5jbGllbnRXaWR0aCxyPWUuY2xpZW50SGVpZ2h0OyhlLndpZHRoIT09TWF0aC5yb3VuZChuKnMpfHxlLmhlaWdodCE9PU1hdGgucm91bmQocipzKSkmJihlLndpZHRoPU1hdGgucm91bmQobipzKSxlLmhlaWdodD1NYXRoLnJvdW5kKHIqcykpO2xldCBvPWUuZ2V0Q29udGV4dCgiMmQiKTtpZihvLnNldFRyYW5zZm9ybShzLDAsMCxzLDAsMCksayl7bGV0IGk9IiIsYT0iIixsPSIiLGM9e30sdT0hMTtpZihrLnN0YWdlIT09Im9uIilldC5ob21lJiZNYXRoLmFicyhldC5ob21lLngtVnMpPi4wMiYmKGV0PW5ldyBaKGsubG9vaykpLGV0LnVwZGF0ZSh7bGV2ZWw6ImZhY2UiLGZhY2U6anQsYnJlYXRoOm51bGwsYmVhdDpudWxsLGhlYXJ0S25vd246ITF9LDFlMyksTCgidGFnIixrLnN0YWdlPT09InNldHVwIj8iQSBzYW1wbGUuIE1ha2UgaXQgbG9vayBsaWtlIHlvdS4iOiJZb3UnbGwgdGFrZSBvdmVyIHRoaXMgZHJhd2luZyBpbiBhIG1vbWVudC4iKTtlbHNle2xldCBiPWRlLmVhc2UodnQubG9vayhEYXRlLm5vdygpKSxEYXRlLm5vdygpKTtldC52aWRlbz1BKCJwaWN0dXJlIikuY2xhc3NMaXN0LmNvbnRhaW5zKCJ2aWRlbyIpLGV0LnVwZGF0ZShiLHQpLHU9ay52aWRlbyYmRGF0ZS5ub3coKS0kZTw4MDAmJihrLnBob25lLmFuc3dlcmVkP2sucGhvbmUudmlkZW86ay5jYXA9PT1udWxsKSxjLnZpZGVvPXUmJmsucGhvbmUuYW5zd2VyZWQ7bGV0IEg9WyJhd2F5Iiwic2lsZW50Iiwid2FpdGluZyJdLmluY2x1ZGVzKGIubGV2ZWwpLHY9ay5waG9uZS5pbmNhbGwmJighay5waG9uZS5hbnN3ZXJlZHx8ay5xdWlldD42ZTMpO0EoInBpY3R1cmUiKS5jbGFzc0xpc3QudG9nZ2xlKCJmYWludCIsdik7bGV0IEk9dj8iTm90IHJlYWNoaW5nIHRoZW0iOnV8fGIuaGVsZD8iIjpIPyJOb3QgcmVhY2hpbmcgdGhlbSI6e2ZhY2U6IlRoZXkgc2VlIHlvdXIgZHJhd2luZyIsYnJlYXRoOiJUaGV5IHNlZSB5b3UgYnJlYXRoaW5nIixwdWxzZToiVGhleSBzZWUgeW91ciBoZWFydGJlYXQifVtiLmxldmVsXT8/IiI7TCgidGFnIixrLnBob25lLmluY2FsbD9rLnByYWN0aWNlJiYhdj8iTWFkZS11cCBtb3ZlbWVudCI6STpgV2hhdCB0aGV5J2xsIHNlZSR7ay5wcmFjdGljZT8iLiBNYWRlLXVwIG1vdmVtZW50LiI6IiJ9YCksYi5sZXZlbD09PSJhd2F5Ij8obD0iTGFzdCBoZWFyZCBmcm9tIHlvdSIsaT1YdChiLmhlYXJkQWdvKSxhPSJUaGUgY2FtZXJhIGNhbid0IHNlZSB5b3UuIik6Yi5sZXZlbD09PSJzaWxlbnQiPyhsPSJMYXN0IGhlYXJkIGZyb20geW91IixpPVh0KGIuaGVhcmRBZ28pLGE9Ik5vdGhpbmcgaXMgYmVpbmcgcmVhZC4iKTpiLmxldmVsPT09IndhaXRpbmciP2E9Yi5vcGVuaW5nPyJPbmUgbW9tZW50LiI6Ikxvb2tpbmcgZm9yIHlvdS4gU2l0IHdoZXJlIHRoZSBjYW1lcmEgY2FuIHNlZSB5b3VyIGZhY2UgYW5kIGNoZXN0LiI6Yi5sZXZlbD09PSJwdWxzZSI/KGk9InN0aWxsIGhlcmUiLGE9Yi5oZWFydEtub3duPyJUaGF0J3MgeW91ciBoZWFydGJlYXQuIjoiWW91ciBoZWFydGJlYXQgaXNuJ3QgcmVhZGFibGUgcmlnaHQgbm93LiIpOmIubGV2ZWw9PT0iYnJlYXRoIiYmKGE9Yi5icmVhdGg9PT1udWxsPyJUb28gd2VhayBmb3IgeW91ciBmYWNlLiI6IlRvbyB3ZWFrIGZvciB5b3VyIGZhY2UuIFRoYXQncyB5b3VyIGJyZWF0aGluZy4iKSxjPXt2aWRlbzpjLnZpZGVvLGZhY2U6IUgmJmIubGF5ZXJzLmZhY2Usdm9pY2U6Yi5sYXllcnMudm9pY2UsYnJlYXRoOiFIJiZiLmJyZWF0aCE9PW51bGwscHVsc2U6Yi5oZWFydEtub3dufSxMKCJicmVhdGh0ZXh0IiwhSCYmYi5icmVhdGg9PT1udWxsJiZiLmxheWVycy5icmVhdGg/IkJyZWF0aGluZzogc2l0IHN0aWxsIjoiQnJlYXRoaW5nIil9ZXQuZHJhdyhvLG4sciksbnQuY2FudmFzLndpZHRoPjMwMCYmR3QobnQuY2FudmFzLG50LmNhbnZhcy53aWR0aC9udC5jYW52YXMuaGVpZ2h0LGV0LHt4OjAseTowLHc6bixoOnJ9LHt3Om4saDpyfSksQSgicGljdHVyZSIpLmNsYXNzTGlzdC50b2dnbGUoInZpZGVvIix1KSx1JiYoaT1hPSIiKTtsZXR7c2t5OmYsc2hpcnQ6ZCx0ZXh0Onl9PWV0LnNjZW5lKCk7aWYoRmUhPT1mK2Qpe0ZlPWYrZDtsZXQgYj1BKCJwaWN0dXJlIikuc3R5bGU7Yi5zZXRQcm9wZXJ0eSgiLS1za3kiLGYpLGIuc2V0UHJvcGVydHkoIi0tc2hpcnQiLGQpLGIuc2V0UHJvcGVydHkoIi0tdGV4dCIseSl9QSgid29yZHMiKS5oaWRkZW49IShpfHxhKSxMKCJvdmVyIixsKSxMKCJiaWciLGkpLEwoInNtYWxsIixhKTtmb3IobGV0IGIgb2ZbInZpZGVvIiwiZmFjZSIsInZvaWNlIiwiYnJlYXRoIiwicHVsc2UiXSlBKGBzLSR7Yn1gKS5jbGFzc0xpc3QudG9nZ2xlKCJvbiIsISFjW2JdKX1rPy5zdGFnZT09PSJvbiImJmsucGhvbmUuaW5jYWxsJiZXcyh0LERhdGUubm93KCkpLHJlcXVlc3RBbmltYXRpb25GcmFtZShHZSl9dmFyIFZzPW5ldyBaKCkubWlkZGxlKGp0KTtOcygpO3JlcXVlc3RBbmltYXRpb25GcmFtZShHZSk7bG9jYXRpb24uc2VhcmNoLmluY2x1ZGVzKCJ0ZXN0IikmJihnbG9iYWxUaGlzLnN0aWxsSGVyZT17Z2V0IGxhdGUoKXtyZXR1cm4gTWF0aC5yb3VuZCh5dC52b2ljZURlbGF5KX0sZ2V0IHZpZGVvKCl7cmV0dXJuIFImJntzZW5kaW5nOlIuc2VuZGluZyxrYnBzOk1hdGgucm91bmQoUi5rYnBzKSxyb29tOlIucm9vbSxmcHM6Ui5yYXRlLGxpbWl0OlIubGltaXQsaGlnaDpSLmhpZ2gsc3RhdGU6Ui5wYz8uY29ubmVjdGlvblN0YXRlLHJlc3Q6TWF0aC5tYXgoMCxSLnJlc3RVbnRpbC1EYXRlLm5vdygpKX19LGdldCBzdGF0ZSgpe3JldHVybiBrfSxnZXQgc2Vlbigpe3JldHVybiB2dC5sb29rKERhdGUubm93KCkpfSxnZXQgdGhlbSgpe3JldHVybntsZXZlbDp5dC5sb29rKERhdGUubm93KCkpLmxldmVsLHZvaWNlOnl0Lmxvb2soRGF0ZS5ub3coKSkubGF5ZXJzLnZvaWNlLHZpZGVvOnJ0LnNob3dpbmcsZnJhbWVzOnJ0LnRpbWVzLmxlbmd0aCxiaWc6QSgidGhlbSIpLnF1ZXJ5U2VsZWN0b3IoIi53b3Jkcy5vbiAuYmlnIik/LnRleHRDb250ZW50Pz8iIixsaW5lOkEoInRoZW1saW5lIikudGV4dENvbnRlbnR9fSxnZXQgaGVhcmQoKXtyZXR1cm4gSHQ/LmhlYXJkPz8wfX0pOwo=", "base64") } } };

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
