import { resolveContributor } from "../src/resolve.js";
import type { Contributor, ResolvedContributor } from "../src/types.js";

/** Resolve a list of contributors or throw (tests only). */
export function rc(cs: Contributor[]): ResolvedContributor[] {
  return cs.map((c) => {
    const r = resolveContributor(c);
    if (typeof r === "string") throw new Error(r);
    return r;
  });
}

/** Shorthand: [id, nominal, plus, minus, direction]. */
export const d = (id: string, nominal: number, plus: number, minus: number, direction: 1 | -1): Contributor => ({ id, nominal, tolerance: { plus, minus }, direction });
