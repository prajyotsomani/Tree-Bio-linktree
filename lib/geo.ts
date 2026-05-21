// utils/geo.ts
import geoip from "geoip-lite";

export const getCountryFromIP = (ip: string): string | null => {
  if (!ip || ip === "unknown" || ip.startsWith("127.") || ip.startsWith("192.168.")) {
    return null;
  }
  const geo = geoip.lookup(ip);
  return geo?.country ?? null;
};