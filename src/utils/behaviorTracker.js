import fpPromise from '@fingerprintjs/fingerprintjs';

export const getBrowserFingerprint = async () => {
  const fp = await fpPromise.load();
  const result = await fp.get();
  return result.visitorId;
};

export const getBrowserInfo = () => {
  const userAgent = navigator.userAgent;
  let browserName = "Unknown";
  
  if (userAgent.match(/chrome|chromium|crios/i)) browserName = "Chrome";
  else if (userAgent.match(/firefox|fxios/i)) browserName = "Firefox";
  else if (userAgent.match(/safari/i)) browserName = "Safari";
  else if (userAgent.match(/opr\//i)) browserName = "Opera";
  else if (userAgent.match(/edg/i)) browserName = "Edge";
  
  return browserName;
};

export const getDeviceType = () => {
  const ua = navigator.userAgent;
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return "tablet";
  }
  if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
    return "mobile";
  }
  return "desktop";
};
