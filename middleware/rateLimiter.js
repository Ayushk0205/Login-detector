const ipCache = new Map();

export function rateLimiter(ip, limit = 100, windowMs = 60000) {
  const now = Date.now();
  if (!ipCache.has(ip)) {
    ipCache.set(ip, []);
  }

  const timestamps = ipCache.get(ip);
  // Keep only logs inside the sliding window
  const activeTimestamps = timestamps.filter((t) => now - t < windowMs);
  activeTimestamps.push(now);
  ipCache.set(ip, activeTimestamps);

  return {
    success: activeTimestamps.length <= limit,
    count: activeTimestamps.length,
    limit,
  };
}
