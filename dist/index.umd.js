(function(global, factory) {
  typeof exports === "object" && typeof module !== "undefined" ? factory(exports, require("ts-util")) : typeof define === "function" && define.amd ? define(["exports", "ts-util"], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, factory(global["ts-util"] = {}, global["ts-util"]));
})(this, (function(exports2, tsUtil) {
  "use strict";
  class Fault {
    constructor(reason, details) {
      this._reason = reason;
      this._details = details;
    }
    /**
     * Fault name in capitalized "slug" form (e.g "BadConfig").
     */
    get reason() {
      return this._reason;
    }
    /**
     * Brief description of the error (fault).
     */
    get details() {
      return this._details;
    }
    toString(preSpace = `  `) {
      let detailsPart = "";
      if (this._details instanceof Error) {
        detailsPart = "; Details: " + this._details.message;
      } else if (this._details instanceof Fault) {
        detailsPart = "\n" + this._details.toString(preSpace + `  `);
      } else if (typeof this._details === "string") {
        detailsPart = "; Details: " + this._details;
      }
      return `${preSpace}Reason: "${this._reason}"${detailsPart}`;
    }
  }
  const steady = (result) => {
    return [null, result];
  };
  const fault = (...args) => {
    const arg0 = args[0];
    const arg1 = args[1];
    if (Array.isArray(arg0)) {
      return arg0;
    } else if (typeof arg0 === "object") {
      return [new Fault(arg0.reason, arg0.details), null];
    } else {
      if (Array.isArray(arg1))
        return [new Fault(arg0, $(arg1).err), null];
      else return [new Fault(arg0, arg1), null];
    }
  };
  const $ = (probed) => {
    return {
      err: probed[0],
      yield: probed[1]
    };
  };
  async function probeAsync(...args) {
    const arg0 = args[0];
    const arg1 = args[1];
    const baseErrName = "SteadilyCaughtError";
    let cb, errName;
    if (typeof arg0 === "object") {
      cb = arg0.cb;
      errName = arg0.errName ? arg0.errName : baseErrName;
    } else {
      cb = arg0;
      errName = arg1 ? arg1 : baseErrName;
    }
    try {
      return steady(
        tsUtil.is.asyncFunction(cb) ? await cb() : cb()
      );
    } catch (e) {
      if (typeof e === "string") {
        return fault(errName, e);
      } else if (e instanceof Error) {
        return fault(errName, e);
      } else {
        return fault(errName, e);
      }
    }
  }
  function probeSync(...args) {
    const arg0 = args[0];
    const arg1 = args[1];
    const baseErrName = "SteadilyCaughtError";
    let cb, errName;
    if (typeof arg0 === "object") {
      cb = arg0.cb;
      errName = arg0.errName ? arg0.errName : baseErrName;
    } else {
      cb = arg0;
      errName = arg1 ? arg1 : baseErrName;
    }
    try {
      return steady(cb());
    } catch (e) {
      if (typeof e === "string") {
        return fault(errName, e);
      } else if (e instanceof Error) {
        return fault(errName, e);
      } else {
        return fault(errName, e);
      }
    }
  }
  function probe(...args) {
    const arg0 = args[0];
    const arg1 = args[1];
    const baseErrName = "SteadilyCaughtError";
    let cb, errName;
    if (typeof arg0 === "object") {
      cb = arg0.cb;
      errName = arg0.errName ? arg0.errName : baseErrName;
    } else {
      cb = arg0;
      errName = arg1 ? arg1 : baseErrName;
    }
    return tsUtil.is.asyncFunction(cb) ? probeAsync(cb, errName) : probeSync(cb, errName);
  }
  exports2.$ = $;
  exports2.Fault = Fault;
  exports2.fault = fault;
  exports2.probe = probe;
  exports2.probeAsync = probeAsync;
  exports2.probeSync = probeSync;
  exports2.steady = steady;
  Object.defineProperty(exports2, Symbol.toStringTag, { value: "Module" });
}));
