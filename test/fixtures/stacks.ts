import type { Stack } from "../../src/types.js";

/** gap = pocket − board; worst case 0.5 ± (p + b). */
export const pocket = (p: number, b: number, req: Stack["requirement"], extra: Partial<Stack> = {}): Stack => ({
  id: "pocket", title: "보드-자리", titleEn: "board in pocket",
  contributors: [
    { id: "pocket", label: "자리 폭", nominal: 24.5, tolerance: p, direction: 1 },
    { id: "board", label: "보드 폭", nominal: 24, tolerance: b, direction: -1 }
  ],
  requirement: req, ...extra
});
