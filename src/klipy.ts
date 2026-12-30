export type KlipyAsset = {
  url: string;
  slug: string;
  title: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isKlipyAsset(value: unknown): value is KlipyAsset {
  if (!isRecord(value) || typeof value.url !== "string" ||
      typeof value.slug !== "string" || typeof value.title !== "string") return false;
  try {
    const url = new URL(value.url);
    return url.protocol === "https:" &&
      (url.hostname === "klipy.com" || url.hostname.endsWith(".klipy.com"));
  } catch {
    return false;
  }
}

function parseAsset(value: unknown, sticker: boolean): KlipyAsset | null {
  if (!isRecord(value) || !isRecord(value.file)) return null;
  const file = value.file;
  const hd = isRecord(file.hd) ? file.hd : undefined;
  const sm = isRecord(file.sm) ? file.sm : undefined;
  const formats = sticker ? ["gif", "webp", "png"] : ["gif", "webp"];
  const url = formats
    .map(format => {
      const hdFormat = hd && isRecord(hd[format]) ? hd[format] : undefined;
      const smFormat = sm && isRecord(sm[format]) ? sm[format] : undefined;
      return hdFormat?.url ?? smFormat?.url;
    })
    .find((candidate): candidate is string => typeof candidate === "string");
  const gif = {
    url,
    slug: value.slug,
    title: value.title,
  };
  return isKlipyAsset(gif) ? gif : null;
}

export async function searchKlipy(query: string, signal: AbortSignal, kind: "gif" | "sticker") {
  const appKey = import.meta.env.VITE_KLIPY_API_KEY?.trim();
  if (!appKey) throw new Error("Set VITE_KLIPY_API_KEY in .env.local to enable KLIPY media.");

  const params = new URLSearchParams({
    per_page: "24",
    content_filter: "high",
    format_filter: kind === "sticker" ? "gif,webp,png" : "gif",
  });
  if (query.trim()) params.set("q", query.trim());
  const endpoint = kind === "sticker" ? "stickers" : "gifs";
  const response = await fetch(
    `https://api.klipy.com/api/v1/${encodeURIComponent(appKey)}/${endpoint}/search?${params}`,
    { signal },
  );
  if (!response.ok) throw new Error(`KLIPY ${endpoint} search failed (${response.status}).`);

  const payload: unknown = await response.json();
  if (!isRecord(payload) || !isRecord(payload.data) || !Array.isArray(payload.data.data)) {
    throw new Error(`KLIPY returned an unexpected ${endpoint} response.`);
  }
  return payload.data.data
    .map(item => parseAsset(item, kind === "sticker"))
    .filter((asset): asset is KlipyAsset => asset !== null);
}
