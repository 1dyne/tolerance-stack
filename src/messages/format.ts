export const n2 = (x: number) => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace("-", "−");
export const signed = (x: number) => (x > 0 ? "+" : "") + n2(x);
export const pct = (p: number) => (p === 0 ? "0" : p < 0.001 ? "<0.1" : (p * 100).toFixed(1)) + "%";
/** "out of 100 builds" count, rounded, at least 1 if > 0. */
export const per100 = (p: number) => (p <= 0 ? 0 : Math.max(1, Math.round(p * 100)));
