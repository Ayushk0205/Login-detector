import axios from "axios";

export async function getGeoLocation(ipAddress) {
  // Clean loopbacks
  const cleanIp = ipAddress === "::1" || ipAddress === "127.0.0.1" ? "" : ipAddress;
  
  try {
    const res = await axios.get(`http://ip-api.com/json/${cleanIp}`, { timeout: 3000 });
    if (res.data && res.data.status === "success") {
      return {
        country: res.data.country || "Unknown",
        city: res.data.city || "Unknown City",
        region: res.data.regionName || "Unknown Region",
        timezone: res.data.timezone || "UTC",
        latitude: res.data.lat || 0,
        longitude: res.data.lon || 0,
      };
    }
  } catch (error) {
    console.error("GeoLocation lookup failed, returning default coordinate maps:", error.message);
  }

  // Live Fallback Mock Coordinates
  return {
    country: "Local Network",
    city: "Local Zone",
    region: "Intranet",
    timezone: "UTC",
    latitude: 40.7128,
    longitude: -74.0060,
  };
}
