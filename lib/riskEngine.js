export function calculateTravelSpeed(lat1, lon1, lat2, lon2, timeDeltaHours) {
  if (!lat1 || !lon1 || !lat2 || !lon2 || timeDeltaHours <= 0) return 0;
  
  // Haversine formula to compute great-circle distance
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = R * c;

  return distanceKm / timeDeltaHours; // km/h
}

/**
 * Evaluates real-time deterministic threat vectors and computes a risk score.
 * 
 * @param {object} currentEvent 
 * @param {array} historicalEvents 
 * @returns {object} { score, reasons, threatLevel, action }
 */
export function evaluateDeterministicRisk(currentEvent, historicalEvents = []) {
  let score = 0;
  const reasons = [];

  if (historicalEvents.length === 0) {
    // New account signup / first-time login
    return {
      score: 10,
      reasons: ["Initial user authentication event"],
      threatLevel: "SAFE",
      action: "ALLOW"
    };
  }

  // Retrieve past successful logs for baseline comparison
  const successfulHistory = historicalEvents.filter(e => e.status === "SUCCESS");
  const lastSuccess = successfulHistory[0] || historicalEvents[0];

  // --- Feature 1: Unusual Login Location (New Country / New City) ---
  if (currentEvent.location && lastSuccess.location) {
    const countryChanged = currentEvent.location.country && lastSuccess.location.country && currentEvent.location.country !== lastSuccess.location.country;
    const cityChanged = currentEvent.location.city && lastSuccess.location.city && currentEvent.location.city !== lastSuccess.location.city;
    
    if (countryChanged) {
      score += 40;
      reasons.push(`Unusual Login Country: Attempt from ${currentEvent.location.country} (Normally: ${lastSuccess.location.country})`);
    } else if (cityChanged) {
      score += 15;
      reasons.push(`Unusual Login City: Attempt from ${currentEvent.location.city} (Normally: ${lastSuccess.location.city})`);
    }
  }

  // --- Feature 2: Unusual Login Time (+10) ---
  const currentHour = new Date(currentEvent.timestamp || Date.now()).getHours();
  // Normal hours are defined as 9 AM - 11 PM (9 to 23). Off-hours: 12 AM - 8 AM.
  if (currentHour >= 0 && currentHour < 9) {
    score += 10;
    reasons.push(`Unusual Login Time: Attempt at ${currentHour}:00 AM (Outside typical 9 AM - 11 PM window)`);
  }

  // --- Feature 3 & 8: Unknown Device / Fingerprint Mismatch (+20) ---
  const knownFingerprints = new Set(successfulHistory.map(e => e.behaviorMetrics?.fingerprintId).filter(Boolean));
  const knownDevices = new Set(successfulHistory.map(e => e.deviceType).filter(Boolean));
  const knownBrowsers = new Set(successfulHistory.map(e => e.browser).filter(Boolean));

  if (currentEvent.fingerprintId && knownFingerprints.size > 0 && !knownFingerprints.has(currentEvent.fingerprintId)) {
    score += 20;
    reasons.push("Device Fingerprint Mismatch: Browser fingerprint does not match known profiles");
  } else if ((currentEvent.deviceType && knownDevices.size > 0 && !knownDevices.has(currentEvent.deviceType)) || 
             (currentEvent.browser && knownBrowsers.size > 0 && !knownBrowsers.has(currentEvent.browser))) {
    score += 20;
    reasons.push("Unknown Device Detected: Login attempted from a new device/browser");
  }

  // --- Feature 4: Impossible Travel Detection (+45) ---
  if (currentEvent.location && lastSuccess.location) {
    const lat1 = lastSuccess.location.latitude;
    const lon1 = lastSuccess.location.longitude;
    const lat2 = currentEvent.location.latitude;
    const lon2 = currentEvent.location.longitude;
    
    const timeDeltaMs = new Date(currentEvent.timestamp) - new Date(lastSuccess.timestamp);
    const timeDeltaHours = timeDeltaMs / (1000 * 60 * 60);

    if (timeDeltaHours > 0) {
      const speedKmh = calculateTravelSpeed(lat1, lon1, lat2, lon2, timeDeltaHours);
      if (speedKmh > 800) { // faster than passenger commercial jet
        score += 45;
        reasons.push(`Geographically Impossible Travel: Speed of ${Math.round(speedKmh)} km/h exceeds physical jet capability`);
      }
    }
  }

  // --- Feature 5: Multiple Failed Login Attempts (+25) ---
  if (currentEvent.recentFailedAttempts && currentEvent.recentFailedAttempts >= 5) {
    score += 25;
    reasons.push(`Multiple Failed Login Attempts: ${currentEvent.recentFailedAttempts} failed password tries in the last 1 minute`);
  }

  // --- Feature 6: Abnormal Typing Pattern (+20) ---
  if (currentEvent.typingSpeed && successfulHistory.length > 0) {
    const pastSpeeds = successfulHistory.map(e => e.behaviorMetrics?.typingSpeed).filter(Boolean);
    if (pastSpeeds.length > 0) {
      const avgPastSpeed = pastSpeeds.reduce((a, b) => a + b, 0) / pastSpeeds.length;
      // If typing speed is twice as fast or half as slow as average, trigger mismatch
      const variance = Math.abs(currentEvent.typingSpeed - avgPastSpeed) / avgPastSpeed;
      if (variance > 0.6) { 
        score += 20;
        reasons.push(`Abnormal Typing Rhythm: Cadence variance of ${Math.round(variance * 100)}% differs from typical rhythm`);
      }
    }
  }

  // --- Feature 7: VPN / TOR / Proxy Usage (+15) ---
  if (currentEvent.isVpn) {
    score += 15;
    reasons.push("VPN / Proxy / TOR Browser Usage: IP address masks geographical location");
  }

  // --- Feature 9: Unusual Login Frequency (+30) ---
  if (currentEvent.loginFrequency5Min && currentEvent.loginFrequency5Min >= 20) {
    score += 30;
    reasons.push(`Unusual Login Frequency: ${currentEvent.loginFrequency5Min} authentication triggers within 5 minutes`);
  }

  // --- Feature 11: Blacklisted IP Address (+50) ---
  if (currentEvent.isIpBlacklisted) {
    score += 50;
    reasons.push("Blacklisted IP Detected: IP exists in global cybersecurity threat database");
  }

  // --- Feature 12: Credential Stuffing Detection (+30) ---
  if (currentEvent.credentialStuffingDetected) {
    score += 30;
    reasons.push("Credential Stuffing Signature: Multiple user accounts targeted from this single IP");
  }

  // Cap score at 100
  const finalScore = Math.min(100, score);

  // Determine threat level and corresponding action based on constraints
  let threatLevel = "SAFE";
  let action = "ALLOW";

  if (finalScore >= 86) {
    threatLevel = "CRITICAL";
    action = "LOCK";
  } else if (finalScore >= 61) {
    threatLevel = "HIGH";
    action = "BLOCK";
  } else if (finalScore >= 31) {
    threatLevel = "MEDIUM";
    action = "MFA";
  }

  return {
    score: finalScore,
    reasons,
    threatLevel,
    action
  };
}
