export function checkSuspiciousSignature(riskScore) {
  if (riskScore > 75) {
    return { block: true, challenge: false };
  } else if (riskScore > 35) {
    return { block: false, challenge: true };
  }
  return { block: false, challenge: false };
}
