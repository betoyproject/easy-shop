import { useEffect, useState } from "react";
import { DraftEmojiChoices } from "./EmojiPicker";
import { searchKlipy, type KlipyAsset } from "./klipy";

type Tab = "emoji" | "sticker" | "gifs";

export function ChatMediaPicker({
  onEmoji,
  onSticker,
  onGif,
}: {
  onEmoji: (emoji: string) => void;
  onSticker: (sticker: KlipyAsset) => void;
  onGif: (gif: KlipyAsset) => void;
}) {
  const [tab, setTab] = useState<Tab>("emoji");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<KlipyAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const mediaTab = tab !== "emoji";

  useEffect(() => {
    if (!mediaTab) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      void searchKlipy(query, controller.signal, tab === "sticker" ? "sticker" : "gif")
        .then(setItems)
        .catch(reason => {
          if (!controller.signal.aborted) {
            setItems([]);
            setError(reason instanceof Error ? reason.message : "Could not load KLIPY media.");
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [mediaTab, query, tab]);

  return (
    <section className="mediaPicker" aria-label="Choose chat media">
      <div className="mediaTabs" role="group" aria-label="Message media categories">
        {(["emoji", "sticker", "gifs"] as const).map(item => (
          <button
            type="button"
            key={item}
            aria-pressed={tab === item}
            onClick={() => setTab(item)}
          >
            {item === "gifs" ? "GIFs" : item[0].toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>
      {tab === "emoji" ? (
        <DraftEmojiChoices onSelect={onEmoji} />
      ) : (
        <>
          <div className="klipyPickerHeader">
            <strong>{tab === "sticker" ? "Stickers" : "GIFs"}</strong>
            <a href="https://klipy.com" target="_blank" rel="noreferrer">Powered by KLIPY</a>
          </div>
          <input
            type="search"
            value={query}
            placeholder={`Search Klipy`}
            aria-label={`Search Klipy`}
            onChange={event => setQuery(event.target.value)}
            onKeyDown={event => {
              if (event.key === "Enter") event.preventDefault();
            }}
          />
          {error ? <p role="alert">{error}</p> : loading ? (
            <p role="status">Loading {tab === "sticker" ? "stickers" : "GIFs"}…</p>
          ) : items.length ? (
            <div className="klipyGrid" role="list">
              {items.map(item => (
                <button
                  type="button"
                  key={item.slug}
                  title={item.title || `Choose ${tab}`}
                  aria-label={`Send ${item.title || tab}`}
                  onClick={() => tab === "sticker" ? onSticker(item) : onGif(item)}
                >
                  <img src={item.url} alt={item.title || tab} loading="lazy" />
                </button>
              ))}
            </div>
          ) : <p>No {tab === "sticker" ? "stickers" : "GIFs"} found.</p>}
        </>
      )}
    </section>
  );
}
