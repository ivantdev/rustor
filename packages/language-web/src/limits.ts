import { LANGUAGE_LIMITS, type LimitKind } from "@rustor/contracts-web";

export class LimitExceededError extends Error {
  constructor(
    readonly limit: LimitKind,
    readonly maximum: number,
  ) {
    super(`se superó el límite ${limit} (${maximum})`);
    this.name = "LimitExceededError";
  }
}

export function nestingLimit(): LimitExceededError {
  return new LimitExceededError("nesting_depth", LANGUAGE_LIMITS.maxNestingDepth);
}

export function enter(depth: number): void {
  if (depth > LANGUAGE_LIMITS.maxNestingDepth) {
    throw nestingLimit();
  }
}
