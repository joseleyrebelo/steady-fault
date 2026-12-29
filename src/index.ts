import { is } from "ts-util";
import { Faulty, Probed, Steady } from "./types";
import { Fault } from "./Fault";

export * from "./Fault";
export * from "./types";

/**
 * Ensures/produces a Steady (Probed) value.
 *
 * @param result - Value to be taken as the yield to be returned in a Probed
 * value.
 */
export const steady = <S extends NonNullable<any>>(result: S): Steady<S> => {
  return [null, result];
};

/**
 * Ensures/produces a Faulty (Probed) value.
 *
 * @param args - "Composed" variance of what should pertain to a Fault object
 * or a new Fault instantiation.
 */
export const fault = <const R extends string>(
  ...args:
    | [R, Fault<any> | string | Error | Probed<never, Fault<R>>]
    | [{ reason: R; details?: any }]
    | [Probed<never, Fault<R>>]
): Faulty<Fault<R>> => {
  // Note, args are numbered named here since their contents are still
  // undetermined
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
 * Returns ad "readable" object structure of a Probed variable (as per having
 * `yield` and `err` properties)
 *
 * @param probed - The probed variable to extrapolate a readable form from.
 */
export const $ = <const R extends string, const T extends any>(
  probed: Probed<T, Fault<R>>,
) => {
  return {
    err: probed[0],
    yield: probed[1],
  };
};

/**
 * Ensures that errors thrown (within the callback run) fall into the
 * steadyFault flow.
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
          // #etd
          errName?: E;
        },
      ]
): Promise<Probed<R, Fault<E>>> {
  // #etd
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

  try {
    return steady(
      is.asyncFunction(cb) ? ((await cb()) as R) : (cb() as unknown as R),
    );
  } catch (e) {
    // #etd

    if (typeof e === "string") {
      return fault(errName, e);
    } else if (e instanceof Error) {
      // #etd
      return fault(errName, e);
    } else {
      return fault(errName, e as any);
    }
  }
}
