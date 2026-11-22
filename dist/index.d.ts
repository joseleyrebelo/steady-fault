/**
 * Tooling to returns a "readable" form of a Probing, returns and object with yield and err entries.
 *
 * @param probing - The probing to inferred the readable form from.
 */
export declare const $: <const R extends string, const T extends any>(probing: Probing<T, Fault<R>>) => {
    err: Fault<R> | null;
    yield: T | null;
};

/**
 * Object containing aspect relating for a fault, the reason and details to further handle/investigate it.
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
 * Returns a Probing format open receiving a fault.
 * - Ensure that the values it's receiving pertains to a Fault (or the instantiation of a new fault).
 *
 * @param args - Composed variance of what should pertain to a Fault object or a new Fault instantiation.
 */
export declare const fault: <const R extends string>(...args: [R, Fault<any> | string | Error | Probing<never, Fault<R>>] | [{
    reason: R;
    details?: any;
}] | [Probing<never, Fault<R>>]) => Probing<never, Fault<R>>;

export declare type Probing<S extends NonNullable<any>, F extends Fault<string> | null> = [F, null] | [null, S];

export declare const steady: <S extends NonNullable<any>>(result: S) => Probing<S, never>;

/**
 * Ensures that errors thrown (within the callback run) fall into the steadyFault flow.
 * - Note, if no errName is defined it defaults to "SteadilyCaughtError"
 *
 * @param callback - The callback function contain code meant to be sandboxed.
 */
export declare function steadyFaulter<const E extends string = "SteadilyCaughtError", T extends any = any, R = T extends Promise<unknown> ? Awaited<T> : T>(...args: [() => T, E?] | [
    {
    cb: () => T;
    errName?: E;
}
]): Promise<Probing<R, Fault<E>>>;

export { }
