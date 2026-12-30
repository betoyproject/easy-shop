import { useLayoutEffect, useRef } from "react";

// Keep reaction choices aligned with validEdit in firestore.rules.
const moreUseEmojis = [
  "❤️",
  "🙏",
  "✍️",
  "🔥",
  "🙌",
  "😂",
  "👍",
  "🎉",
  "👀",
  "😊",
  "😎",
  "✨",
  "💔",
  "👊",
  "💦",
  "✌️",
];

const reactionEmojis = [
  "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎",
  "💖", "💗", "💓", "💞", "💕", "💘", "💝", "💔", "😍", "🥰", "😘", "😻",
  "😂", "🤣", "😅", "😊", "😎", "🥹", "😭", "🥺", "😢", "😤",
  "😡", "🤬", "🤯", "😱", "😳", "🤔", "🫠", "🙄", "😴", "🤤",
  "😏", "🤨", "😬", "🤡", "💀", "👻", "🤖", "👽", "😈", "👿",
  "👍", "👎", "👊", "✊", "🤝", "👏", "🙌", "👐", "🤲",
  "🙏", "💪", "🫶", "🫰", "🤌", "👌", "✌️", "🤞", "🤟",
  "🤘", "👋", "🖐️", "☝️", "👇", "👀",
  "🔥", "💯", "🚀", "⚡", "✨", "🌟", "💥", "🎯", "🏆",
  "👑", "💎", "🤑", "😮‍💨", "🗿", "🫡",
  "🤪", "😜", "😝", "😛", "🤭", "🤫", "🥴", "🤧",
  "💦", "🍑", "🍆", "🧌", "🐸", "🐒", "🦍", "🦆",
  "🎉", "🎊", "🥳", "🍾", "🎂", "🎁", "🎈", "🏅", "🥇",
  "🎶", "🎵", "💃", "🕺",
  "🌈", "☀️", "🌙", "⭐", "🌸", "🌹", "🌻", "🍀",
  "☕", "🍕", "🍔", "🍟", "🍿", "🍺", "🥂",
  "✍️", "📝", "💬", "💭", "❣️", "💤", "💢", "💫",
  "❤️‍🔥", "❤️‍🩹", "🫣", "🫢", "🫨", "🫥", "🫤",
];
const draftEmojis = {
  Favorites: moreUseEmojis,
  Faces: "😀 😃 😄 😁 😆 😅 🤣 🙂 🙃 🫠 😉 😇 🥰 🤩 😘 😗 😚 😙 🥲 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🫢 🫣 🤫 🤔 🫡 🤐 🤨 😐 😑 😶 🙄 😏 😬 🤥 😌 😔 😪 🤤 😴 😷 🤒 🤕 🤢 🤮 🤧 🥵 🥶 🥴 😵 🤯 🤠 🥳 🥸 🤓 🧐 😕 😟 🙁 😮 😯 😲 😳 🥺 🥹 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 👿 💀 💩 🤡 👻 👽 🤖 😺 😹 😻 🙈 🙉 🙊".split(" "),
  Gestures: "👋 🤚 ✋ 🖐️ 🖖 🫶 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👎 ✊ 👊 🤛 🤜 👏 👐 🤲 🤝 🙏 ✍️ 💅 💪 🫂 🤷 🤦".split(" "),
  "Hearts and symbols": "🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❤️‍🔥 ❤️‍🩹 💕 💞 💓 💗 💖 💘 💝 💟 💋 💌 💯 💢 💥 💫 💦 💨 💬 💭 ✅ ❌ ❓ ❗ ⭐ 🌟 ⚡ 🎶".split(" "),
  Nature: "🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐣 🐧 🦆 🦉 🦄 🐝 🦋 🐢 🐍 🐬 🐳 🐙 🌹 🌷 🌸 🌻 🌱 🌴 🍀 🌈 ☀️ 🌙 ☁️ 🌧️ ❄️ 🌊".split(" "),
  "Food and drinks": "🍎 🍊 🍋 🍌 🍉 🍇 🍓 🥭 🍍 🥑 🍞 🥐 🧀 🍔 🍟 🍕 🌮 🍜 🍲 🍚 🍣 🍤 🍳 🍿 🍩 🍪 🎂 🍰 🍫 🍦 🍭 ☕ 🍵 🧋 🥤 🍺 🥂".split(" "),
  "Activities and travel": "🎊 🎈 🎁 🎀 🎆 🎇 🏆 🥇 ⚽ 🏀 🏐 🎾 🎯 🎮 🎲 🎨 🎤 🎧 🎸 🎬 📸 📱 💻 💡 📚 💰 💎 🚗 🚕 🛵 🚲 🚂 ✈️ 🚢 🏠 🏝️ 🌅 🌍".split(" "),
};


export type PickerTarget = { id: string; anchor: HTMLButtonElement };

export function EmojiPicker({ target, selected, onSelect }: {
  target: PickerTarget;
  selected: string[];
  onSelect: (emoji: string) => void;
}) {
  const bubble = useRef<HTMLDivElement>(null);
  const groups = { Reactions: reactionEmojis };

  useLayoutEffect(() => {
    const panel = bubble.current;
    if (!panel) return;
    const anchor = target.anchor;
    function position() {
      if (!panel) return;
      const rect = anchor.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const left = Math.max(8, Math.min(center - panel.offsetWidth / 2, window.innerWidth - panel.offsetWidth - 8));
      const above = rect.top >= panel.offsetHeight + 20;
      panel.style.left = left + "px";
      panel.style.top = (above ? rect.top - panel.offsetHeight - 12 : rect.bottom + 12) + "px";
      panel.style.setProperty("--tip", Math.max(16, Math.min(center - left, panel.offsetWidth - 16)) + "px");
      panel.classList.toggle("below", !above);
    }
    position();
    window.addEventListener("resize", position);
    return () => window.removeEventListener("resize", position);
  }, [target]);

  return (
    <div ref={bubble} className="emojiBubble reactionBubble">
      <div className="emojiChoices" role="group" aria-label="Reaction emojis">
        {Object.entries(groups).map(([group, choices]) => (
          <div key={group} className="emojiGroup">
            <span>{group}</span>
            {choices.map((emoji: string) => (
              <button
                type="button"
                key={emoji}
                aria-pressed={selected.includes(emoji)}
                onClick={() => onSelect(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DraftEmojiChoices({ onSelect }: { onSelect: (emoji: string) => void }) {
  return (
    <div className="emojiChoices" role="group" aria-label="Message emojis">
      {Object.entries(draftEmojis).map(([group, choices]) => (
        <div key={group} className="emojiGroup">
          <span>{group}</span>
          {choices.map((emoji: string) => (
            <button type="button" key={emoji} onClick={() => onSelect(emoji)}>
              {emoji}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
