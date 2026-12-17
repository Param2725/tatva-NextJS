import { readUrl } from "@/lib/analytics/url";
import { site } from "@/lib/site";

/* Works out where a visit came from, such as "Google" or "Instagram". */

/** Checked in order against the address of the linking site. */
const sites: [RegExp, string][] = [
  [/^(mail\.google\.com|com\.google\.android\.gm)$/, "Gmail"],
  [/^gemini\.google\.com$/, "Gemini"],
  [/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$|^com\.google\.android\.googlequicksearchbox$/, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)yahoo\.(com|co\.in)$/, "Yahoo"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$|^com\.facebook\.katana$/, "Facebook"],
  [/(^|\.)instagram\.com$|^com\.instagram\.android$/, "Instagram"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$|^com\.linkedin\.android$/, "LinkedIn"],
  [/^(t\.co|(.*\.)?twitter\.com|(.*\.)?x\.com)$|^com\.twitter\.android$/, "X"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)(whatsapp\.com|wa\.me)$|^com\.whatsapp$/, "WhatsApp"],
  [/(^|\.)justdial\.com$/, "Justdial"],
  [/(^|\.)indiamart\.com$/, "IndiaMART"],
  [/^(chatgpt\.com|chat\.openai\.com)$/, "ChatGPT"],
  [/(^|\.)perplexity\.ai$/, "Perplexity"],
];

/** Names used in campaign links (utm_source). */
const campaigns: [RegExp, string][] = [
  [/^(google|gmb|gbp|google[-_ ]?(business|my[-_ ]?business|maps).*)$/, "Google"],
  [/^(facebook|fb|meta)(\.com)?$/, "Facebook"],
  [/^(instagram|ig)(\.com)?$/, "Instagram"],
  [/^(whatsapp|wa)$/, "WhatsApp"],
  [/^(linkedin|youtube|bing|justdial|indiamart|chatgpt)(\.com)?$/, ""],
];

const ownHost = new URL(site.url).hostname.replace(/^www\./, "");
const paidMedium = /^(cpc|ppc|paid.*|.*ads?)$/;

function fromCampaign(value: string) {
  const name = value.trim().toLowerCase();
  const known = campaigns.find(([pattern]) => pattern.test(name));
  if (known?.[1]) return known[1];
  // The rest are spelled as in the list above.
  if (known) return sites.find(([, label]) => label.toLowerCase() === name.replace(".com", ""))?.[1] ?? name;
  return name.replace(/[^\p{L}\p{N} ._-]/gu, "").slice(0, 40).trim();
}

export type Arrival = {
  /** Full address of the page with the link, or empty. */
  referrer: string;
  /** Query string of the page that was opened. */
  search: string;
  /** Host that served the page. Links from it are not a source. */
  host?: string;
  userAgent?: string;
};

/** Returns null for a link within this website. */
export function sourceOf({ referrer, search, host, userAgent = "" }: Arrival): string | null {
  const params = new URLSearchParams(search);
  if (["gclid", "gbraid", "wbraid"].some((name) => params.has(name))) return "Google Ads";

  const campaign = fromCampaign(params.get("utm_source") ?? "");
  if (campaign) {
    const isAd = paidMedium.test((params.get("utm_medium") ?? "").toLowerCase());
    return isAd ? `${campaign} Ads` : campaign;
  }

  const from = readUrl(referrer)?.hostname.toLowerCase().replace(/^www\./, "");
  if (from) {
    if (from === ownHost || from === host?.replace(/:\d+$/, "").replace(/^www\./, "")) return null;
    return sites.find(([pattern]) => pattern.test(from))?.[1] ?? from.slice(0, 100);
  }

  // Apps open links in their own browser and often leave out the referrer.
  if (/\bInstagram\b/.test(userAgent)) return "Instagram";
  if (params.has("fbclid") || /\bFB(AN|AV)\b/.test(userAgent)) return "Facebook";
  return "Direct";
}

/** The linking page without its query string, which may hold private details. */
export function cleanReferrer(referrer: string) {
  const url = readUrl(referrer);
  return url?.host ? `${url.protocol}//${url.host}${url.pathname}`.slice(0, 300) : "";
}
