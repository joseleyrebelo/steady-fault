/**
 * Object containing aspect relating for a fault, the reason and details to
 * further handle/investigate it.
 */
export class Fault<const R extends string> {
  protected _reason: R;
  protected _details?: any;
  constructor(reason: R, details?: any) {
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
