import { AsyncFunction } from 'ts-util';

/**
 * Produces a "readable" take of a Probed variable. Readable as in being an
 * object with (named) `yield` and `err` properties)
 *
 * @param probed - The probed variable to extrapolate a readable form from.
 */
export declare const $: <const R extends string, const T extends any>(probed: Probed<T, Fault<R>>) => {
    err: Fault<R> | null;
    yield: T | null;
};

/**
 * Object containing aspect relating for a fault, the reason and details to
 * further handle/investigate it.
 */
export declare class Fault<const R extends string> {
    protected _reason: R;
    protected _details?: any;
    constructor(reason: R, details?: any);
    /**
     * Fault name in capitalized "slug" form (e.g "BadConfig").
     */
    get reason(): R;
    /**
     * Brief description of the error (fault).
     */
    get details(): any;
    toString(preSpace?: string): string;
}

/**
 * Ensures/produces a Faulty (Probed) value.
 *
 * @param args - "Composed" variance of what should pertain to a Fault object
 * or a new Fault instantiation.
 */
export declare const fault: <const R extends string>(...args: [R, Fault<any> | string | Error | Probed<never, Fault<R>>] | [{
    reason: R;
    details?: any;
}] | [Probed<never, Fault<R>>]) => Faulty<Fault<R>>;

export declare type Faulty<F extends Fault<string>> = Probed<never, F>;

/**
 * Ensures that errors thrown (within the callback run) fall into the
 * steadyFault flow.
 * - Note, if no errName is defined it defaults to "SteadilyCaughtError"
 *
 * @param callback - The callback function contain code meant to be sandboxed.
 */
export declare function probe<F extends AsyncFunction<any[], any>, const E extends string = "SteadilyCaughtError", R = Awaited<F>>(...args: [F, E?] | [{
    cb: F;
    errName?: E;
}]): Promise<Probed<R, Fault<E>>>;

export declare function probe<F extends () => any, const E extends string = "SteadilyCaughtError", R = ReturnType<F>>(...args: [F, E?] | [{
    cb: F;
    errName?: E;
}]): Probed<R, Fault<E>>;

/**
 * Ensures that errors thrown (within the callback run) fall into the
 * steadyFault flow.
 * - Note, if no errName is defined it defaults to "SteadilyCaughtError"
 *
 * @param callback - The callback function contain code meant to be sandboxed.
 */
export declare function probeAsync<const E extends string = "SteadilyCaughtError", T extends any = any, R = T extends Promise<unknown> ? Awaited<T> : T>(...args: [() => T, E?] | [
    {
    cb: () => T;
    errName?: E;
}
]): Promise<Probed<R, Fault<E>>>;

export declare type Probed<S extends NonNullable<any>, F extends Fault<string> | null = Fault<string>> = [F, null] | [null, S];

export declare function probeSync<const E extends string = "SteadilyCaughtError", T extends any = any>(...args: [() => T, E?] | [
    {
    cb: () => T;
    errName?: E;
}
]): Probed<T, Fault<E>>;

export declare type Steady<S extends NonNullable<any>> = Probed<S, never>;

/**
 * Ensures/produces a Steady (Probed) value.
 *
 * @param result - Value to be taken as the yield to be returned in a Probed
 * value.
 */
export declare const steady: <S extends NonNullable<any>>(result: S) => Steady<S>;

export { }
