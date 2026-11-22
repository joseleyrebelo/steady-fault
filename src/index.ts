import { is } from "ts-util";

export type Probing<
  S extends NonNullable<any>,
  F extends Fault<string> | null,
> = [F, null] | [null, S];

export const steady = <S extends NonNullable<any>>(
  result: S,
): Probing<S, never> => {
  // @Refactor - make sure it doesn't allow for err.
  return [null, result];
};

/**
 * Tooling to returns a "readable" form of a Probing, returns and object with yield and err entries.
 *
 * @param probing - The probing to inferred the readable form from.
 */
export const $ = <const R extends string, const T extends any>(
  probing: Probing<T, Fault<R>>,
) => {
  return {
    err: probing[0],
    yield: probing[1],
  };
};

/**
 * Returns a Probing format open receiving a fault.
 * - Ensure that the values it's receiving pertains to a Fault (or the instantiation of a new fault).
 *
 * @param args - Composed variance of what should pertain to a Fault object or a new Fault instantiation.
 */
export const fault = <const R extends string>(
  // @Document- having { reason: R; details?: any } stated as
  // `E extends { reason: R; details?: any }` woudln't propagate the R accross,
  // but now it can.
  ...args:
    | [R, Fault<any> | string | Error | Probing<never, Fault<R>>]
    | [{ reason: R; details?: any }]
    | [Probing<never, Fault<R>>]
): Probing<never, Fault<R>> => {
  // @Consider renaming it to falter (same logic as expected above)
  // @consider: infer callee function name as part of the Error  ??
  // @consider - if receive a Probing without an error set details as "yield is "
  // - This allow for "redirecting non errors into errors" (higher control of error explicit )
  // - `if (!isJsonExt.yield) return fault({ reason: "WrongFileFormat", details : isJsonExt.yield});`

  const arg0 = args[0];
  const arg1 = args[1];

  if (Array.isArray(arg0)) {
    return arg0;
  } else if (typeof arg0 === "object") {
    return [new Fault(arg0.reason, arg0.details), null as never];
  } else {
    if (Array.isArray(arg1))
      return [new Fault(arg0, $(arg1).err), null as never];
    else return [new Fault(arg0, arg1), null as never];
  }
};

/**
 * Ensures that errors thrown (within the callback run) fall into the steadyFault flow.
 * - Note, if no errName is defined it defaults to "SteadilyCaughtError"
 *
 * @param callback - The callback function contain code meant to be sandboxed.
 */
export async function steadyFaulter<
  const E extends string = "SteadilyCaughtError",
  T extends any = any,
  R = T extends Promise<unknown> ? Awaited<T> : T,
>(
  ...args:
    | [() => T, E?]
    | [
        {
          cb: () => T;
          // @Evaluate - rename to faultDomain
          // - also rename steadyFaulter to steadyFault
          errName?: E;
        },
      ]
): Promise<Probing<R, Fault<E>>> {
  // @Consider: Potential names : errIfThrow; catchOrOk
  // @Document -previous name sandboxed

  // @Postponed
  // * Development mode - looks into the function being referenced to in
  // the callback param and checks if they could be a servicer function already
  // ok-err handles
  // * * This involves registering the services functions instead of simply naming
  // them (whilst implementation)
  const arg0 = args[0];
  const arg1 = args[1];
  const baseErrName = "SteadilyCaughtError" as E;
  let cb, errName;
  if (typeof arg0 === "object") {
    cb = arg0.cb;
    errName = arg0.errName ? arg0.errName : baseErrName;
  } else {
    cb = arg0;
    errName = arg1 ? arg1 : baseErrName;
  }

  // console.log(is.asyncFunction(cb), "cB <------");
  // console.log(is.promise(cb) ? "yess its promise" : "no it's not promise");
  try {
    return steady(
      is.asyncFunction(cb) ? ((await cb()) as R) : (cb() as unknown as R),
    );
  } catch (e) {
    // @Versioning
    // - This same TS inference techniques can be useful when handling "details"
    // contents directly. Since it can contains string, errors, and other things
    //  this type guarding techniques are very useful. This could become their
    // own type guarding functions.

    if (typeof e === "string") {
      return fault(errName, e);
    } else if (e instanceof Error) {
      // @Performance pass only message and code??
      return fault(errName, e);
    } else {
      return fault(errName, e as any);
    }
  }
}

/**
 * Object containing aspect relating for a fault, the reason and details to further handle/investigate it.
 */
export class Fault<const R extends string> {
  protected _reason: R;
  protected _details?: any;
  constructor(reason: R, details?: any) {
    // @Refactor
    // * Should also receive the callee function/stack??

    this._reason = reason;

    // @Postponed
    // * Could contain/require developer notes. ??
    // * Require as in `BadConfig` should inform the developer on what went wrong??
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
