"use client";

import { useState } from "react";

export function useRiskScore() {
  const [keystrokeRisk, setKeystrokeRisk] = useState(0);

  const evaluateTypingSpeed = (wpm) => {
    // Dynamic risk assessment based on speed variance
    if (wpm < 40) {
      setKeystrokeRisk(25); // too slow
    } else if (wpm > 220) {
      setKeystrokeRisk(45); // bot-like speed burst
    } else {
      setKeystrokeRisk(5); // healthy typing speed
    }
  };

  return {
    keystrokeRisk,
    evaluateTypingSpeed,
  };
}
