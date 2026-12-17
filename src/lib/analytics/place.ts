import "server-only";
import { isIP } from "node:net";

export type Place = { city: string; region: string; country: string };

const unknown = "Unknown";
const countryNames = new Intl.DisplayNames("en", { type: "region" });

function countryName(code: string | null | undefined) {
  if (!code || !/^[A-Z]{2}$/.test(code) || code === "XX") return unknown;
  return countryNames.of(code) ?? code;
}

/** Hosts send city names percent-encoded or as they are. */
function clean(value: string | null | undefined) {
  if (!value) return unknown;
  try {
    return decodeURIComponent(value).trim().slice(0, 80) || unknown;
  } catch {
    return value.trim().slice(0, 80) || unknown;
  }
}

/** Location that Netlify sends as encoded JSON. */
function netlifyPlace(header: string | null): Place | null {
  if (!header) return null;
  try {
    const geo = JSON.parse(Buffer.from(header, "base64").toString("utf8")) as {
      city?: string;
      subdivision?: { name?: string };
      country?: { code?: string };
    };
    return { city: clean(geo.city), region: clean(geo.subdivision?.name), country: countryName(geo.country?.code) };
  } catch {
    return null;
  }
}

/** Location from the headers of Vercel, Netlify or Cloudflare. "Unknown" when the host sends none. */
export function placeFromHeaders(headers: Headers): Place {
  for (const [city, region, country] of [
    ["x-vercel-ip-city", "x-vercel-ip-country-region", "x-vercel-ip-country"],
    ["cf-ipcity", "cf-region", "cf-ipcountry"],
  ] as const) {
    if (headers.get(city)) {
      return {
        city: clean(headers.get(city)),
        region: clean(headers.get(region)),
        country: countryName(headers.get(country)),
      };
    }
  }
  return netlifyPlace(headers.get("x-nf-geo")) ?? { city: unknown, region: unknown, country: unknown };
}

const privateAddress = /^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|f[cd]|fe80|::ffff:)/i;

/** Asks ipapi.co, as the old website did. Only used when the host sends no location. */
export async function lookUpPlace(ip: string): Promise<Place | null> {
  if (!isIP(ip) || privateAddress.test(ip)) return null;
  try {
    const response = await fetch(`https://ipapi.co/${ip}/json/`, {
      // The service turns away requests with Node's own name.
      headers: { "User-Agent": "visit-counter/1.0" },
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    const data = (await response.json()) as { error?: boolean; city?: string; region?: string; country_name?: string };
    if (!response.ok || data.error) {
      console.warn(`City lookup refused with status ${response.status}. The visit keeps an unknown city.`);
      return null;
    }
    return { city: clean(data.city), region: clean(data.region), country: clean(data.country_name) };
  } catch {
    return null;
  }
}
