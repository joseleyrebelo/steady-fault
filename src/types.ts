import { Fault } from "./Fault";

export type Probed<
  S extends NonNullable<any>,
  F extends Fault<string> | null = Fault<string>,
> = [F, null] | [null, S];

export type Steady<S extends NonNullable<any>> = Probed<S, never>;
export type Faulty<F extends Fault<string>> = Probed<never, F>;
