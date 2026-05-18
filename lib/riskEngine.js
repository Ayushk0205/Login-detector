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

export function evaluateDeterministicRisk(currentEvent, historicalEvents = []) {
  let score = 0;
  const reasons = [];

  if (historicalEvents.length === 0) {
    // New account signup / first-time login
    return { score: 10, reasons: ["Initial user authentication event"] };
  }

  const lastEvent = historicalEvents[0];

  // 1. Time anomaly (Login at unusual hours, e.g. 2:00 AM - 5:00 AM local time)
  const currentHour = new Date().getHours();
  if (currentHour >= 1 && currentHour <= 5) {
    score += 20;
    reasons.push("Off-hours authentication attempt");
  }

  // 2. Browser/Device change
  const browserChanged = currentEvent.browser !== lastEvent.browser;
  const deviceChanged = currentEvent.deviceType !== lastEvent.deviceType;
  if (browserChanged && deviceChanged) {
    score += 25;
    reasons.push("Multiple browser and operating system identifiers modified");
  } else if (browserChanged || deviceChanged) {
    score += 15;
    reasons.push("Alternate device signature detected");
  }

  // 3. Geographical travel velocity (Impossible Travel)
  if (currentEvent.location && lastEvent.location) {
    const lat1 = lastEvent.location.latitude;
    const lon1 = lastEvent.location.longitude;
    const lat2 = currentEvent.location.latitude;
    const lon2 = currentEvent.location.longitude;
    
    const timeDeltaMs = new Date(currentEvent.timestamp) - new Date(lastEvent.timestamp);
    const timeDeltaHours = timeDeltaMs / (1000 * 60 * 60);

    if (timeDeltaHours > 0) {
      const speedKmh = calculateTravelSpeed(lat1, lon1, lat2, lon2, timeDeltaHours);
      if (speedKmh > 800) { // faster than commercial jet speed
        score += 45;
        reasons.push("Impossible travel distance velocity detected");
      }
    }
  }

  // 4. Failed attempts weight
  const consecutiveFailures = historicalEvents
    .slice(0, 5)
    .filter((e) => e.status === "FAILED").length;
  if (consecutiveFailures >= 3) {
    score += 30;
    reasons.push("Repetitive authentication failure spikes detected");
  }

  return {
    score: Math.min(100, score),
    reasons,
  };
}
