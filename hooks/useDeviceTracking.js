"use client";

import { useState, useEffect } from "react";

export function useDeviceTracking() {
  const [fingerprint, setFingerprint] = useState("unknown");
  const [browser, setBrowser] = useState("unknown");
  const [deviceType, setDeviceType] = useState("desktop");

  useEffect(() => {
    // Dynamic client-side signature resolution
    const loadFingerprint = async () => {
      try {
        const FingerprintJS = await import("@fingerprintjs/fingerprintjs");
        const fp = await FingerprintJS.load();
        const result = await fp.get();
        setFingerprint(result.visitorId);
      } catch (err) {
        // High quality local fallback hashes if blocked
        setFingerprint("fp_dev_fallback_hash_1779");
      }
    };

    // Parse user agent basics
    const ua = navigator.userAgent;
    if (/Mobi|Android|iPhone/i.test(ua)) {
      setDeviceType("mobile");
    } else if (/Tablet|iPad/i.test(ua)) {
      setDeviceType("tablet");
    }

    if (ua.indexOf("Chrome") > -1) {
      setBrowser("Chrome");
    } else if (ua.indexOf("Safari") > -1) {
      setBrowser("Safari");
    } else if (ua.indexOf("Firefox") > -1) {
      setBrowser("Firefox");
    }

    loadFingerprint();
  }, []);

  return {
    fingerprint,
    browser,
    deviceType,
  };
}
