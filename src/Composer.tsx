import { createElement, useEffect, useRef, useState, type ReactNode } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import { kit, encodeMessage, decodeMessage } from "./messageFormat";
import { isKlipyAsset, type KlipyAsset } from "./klipy";
import { ChatMediaPicker } from "./ChatMediaPicker";
import type { Node } from "@tiptap/pm/model";
import { Bold, Italic, Strikethrough, Code, List, ListOrdered, Quote, SendHorizontal, Smile, X } from "lucide-react";

const ignoreTyping = () => {};

export function Composer({ placeholder, send, onTyping = ignoreTyping }: {
  placeholder: string;
  send: (content: { text: string; gif?: KlipyAsset; sticker?: KlipyAsset }) => void;
  onTyping?: (typing: boolean) => void;
}) {
  const [open, toggle] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [gif, setGif] = useState<KlipyAsset | undefined>();
  const [sticker, setSticker] = useState<KlipyAsset | undefined>();
  const typingTimer = useRef<number | undefined>(undefined);
  const typingCallback = useRef(onTyping);
  useEffect(() => {
    typingCallback.current = onTyping;
  }, [onTyping]);
  const editor = useEditor({
    extensions: [kit],
    shouldRerenderOnTransaction: true,
    onUpdate({ editor }) {
      if (typingTimer.current !== undefined) window.clearTimeout(typingTimer.current);
      typingCallback.current(!editor.isEmpty);
      if (!editor.isEmpty) {
        typingTimer.current = window.setTimeout(() => {
          typingCallback.current(false);
          typingTimer.current = undefined;
        }, 2000);
      } else {
        typingTimer.current = undefined;
      }
    },
    editorProps: {
      attributes: { role: "textbox", "aria-multiline": "true", "aria-label": placeholder },
      handleKeyDown(view, event) {
        if (event.key !== "Enter" || event.shiftKey || event.isComposing || view.composing ||
            window.matchMedia("(pointer: coarse)").matches) return false;
        const { $from } = view.state.selection;
        for (let depth = $from.depth; depth > 0; depth--) {
          if ($from.node(depth).type.name === "listItem") return false;
        }
        view.dom.closest("form")?.requestSubmit();
        return true;
      },
    },
  });
  useEffect(() => () => {
    if (typingTimer.current !== undefined) window.clearTimeout(typingTimer.current);
    typingCallback.current(false);
  }, []);
  if (!editor) return null;

  const text = encodeMessage(editor.state.doc);
  const error = text.length > 4000 ? "Messages can contain up to 4,000 characters including formatting." : "";
  const chain = () => editor.chain().focus();
  const actions = [
    ["bold", Bold, () => chain().toggleBold().run()],
    ["italic", Italic, () => chain().toggleItalic().run()],
    ["strike", Strikethrough, () => chain().toggleStrike().run()],
    ["code", Code, () => chain().toggleCode().run()],
    ["bulletList", List, () => chain().toggleBulletList().run()],
    ["orderedList", ListOrdered, () => chain().toggleOrderedList().run()],
    ["blockquote", Quote, () => chain().toggleBlockquote().run()],
  ] as const;

  return <>
  {mediaOpen && <ChatMediaPicker
    onEmoji={emoji => {
      editor.chain().focus().insertContent(emoji).run();
      setMediaOpen(false);
    }}
    onGif={selected => {
      setGif(selected);
      setSticker(undefined);
      setMediaOpen(false);
    }}
    onSticker={selected => {
      setSticker(selected);
      setGif(undefined);
      setMediaOpen(false);
    }}
  />}
  <form className="composer" onSubmit={event => {
    event.preventDefault();
    if ((!text && !gif && !sticker) || error) return;
    if (typingTimer.current !== undefined) window.clearTimeout(typingTimer.current);
    typingTimer.current = undefined;
    onTyping(false);
    send({ text, ...(gif ? { gif } : {}), ...(sticker ? { sticker } : {}) });
    editor.commands.clearContent();
    editor.commands.unsetAllMarks();
    setGif(undefined);
    setSticker(undefined);
  }}>
    {(gif || sticker) && <div className={`gifDraft${sticker ? " stickerDraft" : ""}`}>
      <img src={(sticker || gif)?.url} alt={(sticker || gif)?.title || `Selected ${sticker ? "sticker" : "GIF"}`} />
      <span>{sticker ? "Sticker" : "GIF"} ready to send</span>
      <button type="button" title={`Remove ${sticker ? "sticker" : "GIF"}`}
        aria-label={`Remove ${sticker ? "sticker" : "GIF"}`}
        onClick={() => {
          setGif(undefined);
          setSticker(undefined);
        }}>
        <X size={17} />
      </button>
    </div>}
    {open && <div className="formats">
      {actions.map(([name, Icon, run]) =>
        <button key={name} type="button" title={name.replace("List", " list")}
          aria-pressed={editor.isActive(name)} onMouseDown={e => e.preventDefault()} onClick={run}>
          <Icon size={17} />
        </button>)}
    </div>}
    <button type="button" title="Formatting" aria-expanded={open} onClick={() => toggle(!open)}>Aa</button>
    <EditorContent className="writing rich" editor={editor}
      data-hint={editor.isEmpty && !editor.isActive("listItem") ? placeholder : ""} />
    <button type="button" title="Emoji, Sticker, GIFs" aria-label="Emoji, Sticker, GIFs"
      aria-expanded={mediaOpen} onClick={() => setMediaOpen(!mediaOpen)}><Smile size={22} /></button>
    <button title="Send" className="send" disabled={(!text && !gif && !sticker) || !!error}>
      <SendHorizontal />
    </button>
    {error && <small role="alert">{error}</small>}
  </form>
  </>;
}

// Only fixed React elements are allowed for content from Firestore.
const tags = new Map(Object.entries({
  paragraph: "p", bulletList: "ul", orderedList: "ol", listItem: "li",
  blockquote: "blockquote", bold: "strong", italic: "em", strike: "s", code: "code",
}));

function renderNode(node: Node, key: number, depth = 0): ReactNode {
  if (depth > 40) throw new Error("Too many nested lists");
  if (node.isText) {
    let value: ReactNode = node.text;
    for (const mark of node.marks) {
      value = createElement(tags.get(mark.type.name) ?? "span", { key }, value);
    }
    return value;
  }
  if (node.type.name === "hardBreak") return <br key={key} />;
  const start = node.type.name === "orderedList" && Number.isInteger(node.attrs.start)
    ? node.attrs.start : undefined;
  const children: ReactNode[] = [];
  node.forEach((child, offset) => children.push(renderNode(child, offset, depth + 1)));
  return createElement(tags.get(node.type.name) ?? "div", { key, start }, children);
}

export function MessageText({ text, gif, sticker }: {
  text: string;
  gif?: KlipyAsset;
  sticker?: KlipyAsset;
}) {
  const doc = decodeMessage(text);
  return <>
    {text && (doc ? <div className="rich">{renderNode(doc, 0)}</div> : <p>{text}</p>)}
    {gif && isKlipyAsset(gif) && <div className="messageGif">
      <img src={gif.url} alt={gif.title || "GIF from KLIPY"} loading="lazy" />
      <span>KLIPY</span>
    </div>}
    {sticker && isKlipyAsset(sticker) && <div className="messageSticker">
      <img src={sticker.url} alt={sticker.title || "Sticker from KLIPY"} loading="lazy" />
      <span>KLIPY</span>
    </div>}
  </>;
}
