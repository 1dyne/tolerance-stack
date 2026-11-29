import { describe, expect, it } from "vitest";
import { josa, particle } from "../src/messages/particle.js";

describe("Korean particle helper", () => {
  it.each([
    // Hangul with and without 받침
    ["보드", "을/를", "보드를"], ["받침대", "을/를", "받침대를"], ["몸통", "을/를", "몸통을"],
    ["앞벽", "이/가", "앞벽이"], ["저울판", "은/는", "저울판은"], ["뚜껑", "과/와", "뚜껑과"], ["나사", "과/와", "나사와"],
    // ㄹ takes 로, not 으로
    ["테이블", "으로/로", "테이블로"], ["홈", "으로/로", "홈으로"], ["보드", "으로/로", "보드로"],
    // numbers and units
    ["0.00mm 이상", "을/를", "0.00mm 이상을"], ["0.50mm", "을/를", "0.50mm를"], ["2", "을/를", "2를"], ["3", "을/를", "3을"],
    ["1", "으로/로", "1로"], ["6", "으로/로", "6으로"], ["10", "이/가", "10이"], ["100", "은/는", "100은"], ["0.50", "이/가", "0.50이"],
    ["5kg", "이/가", "5kg이"], ["9.7%", "이/가", "9.7%가"], ["20 K", "을/를", "20 K를"], ["3σ", "은/는", "3σ는"],
    // Latin letters / ids: letter names (엘 엠 엔 알 have 받침)
    ["ATOMS3 Lite", "을/를", "ATOMS3 Lite를"], ["HX711", "이/가", "HX711이"], ["USB", "이/가", "USB가"], ["PCB", "을/를", "PCB를"],
    ["board-depth", "이/가", "board-depth가"], ["model", "이/가", "model이"], ["pan", "을/를", "pan을"], ["usb-notch-x", "은/는", "usb-notch-x는"],
    // closing marks and trailing parentheses are skipped
    ["「보드-자리」", "을/를", "「보드-자리」를"], ["ATOMS3 Lite 깊이 (24mm)", "이/가", "ATOMS3 Lite 깊이 (24mm)가"], ["‘들어가야 해요’", "이/가", "‘들어가야 해요’가"],
    ["앞벽 두께", "이에요/예요", "앞벽 두께예요"], ["받침대 턱 위치", "이에요/예요", "받침대 턱 위치예요"], ["저울판", "이에요/예요", "저울판이에요"]
  ] as const)("%s + %s → %s", (w, pair, out) => {
    expect(josa(w, pair)).toBe(out);
  });
  it("empty input does not throw", () => {
    expect(particle("", "을/를")).toBe("를");
  });
});
