import MarkdownIt from "markdown-it";
import { MarkdownParser, MarkdownSerializer, defaultMarkdownSerializer } from "prosemirror-markdown";
import type { Node } from "@tiptap/pm/model";
import { getSchema } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";

export const kit = StarterKit.configure({
  heading: false, horizontalRule: false, codeBlock: false, link: false,
  underline: false, trailingNode: false,
});

// Two invisible separators distinguish new Markdown from legacy literal text.
const prefix = "\u2063\u2063";
const tokenizer = new MarkdownIt("commonmark", { html: false })
  .disable(["image", "link", "autolink", "heading", "lheading", "hr", "code", "fence"])
  .enable("strikethrough");
const parser = new MarkdownParser(getSchema([kit]), tokenizer, {
  paragraph: { block: "paragraph" },
  blockquote: { block: "blockquote" },
  bullet_list: { block: "bulletList" },
  ordered_list: { block: "orderedList", getAttrs: token => ({ start: Number(token.attrGet("start")) || 1 }) },
  list_item: { block: "listItem" },
  hardbreak: { node: "hardBreak" },
  em: { mark: "italic" },
  strong: { mark: "bold" },
  s: { mark: "strike" },
  code_inline: { mark: "code", noCloseToken: true },
});

const { nodes, marks } = defaultMarkdownSerializer;
const writer = new MarkdownSerializer({
  ...nodes,
  hardBreak: nodes.hard_break,
  listItem: nodes.list_item,
  bulletList: nodes.bullet_list,
  orderedList(state, node) {
    const start = node.attrs.start ?? 1;
    const width = String(start + node.childCount - 1).length;
    state.renderList(node, " ".repeat(width + 2), i => String(start + i).padStart(width) + ". ");
  },
}, {
  bold: marks.strong, italic: marks.em, code: marks.code,
  strike: { open: "~~", close: "~~", mixable: true, expelEnclosingWhitespace: true },
}, { hardBreakNodeName: "hardBreak", escapeExtraCharacters: /~/g });

function plain(doc: Node) {
  return doc.textBetween(0, doc.content.size, "\n", "\n").trim();
}

export function encodeMessage(doc: Node) {
  const text = plain(doc);
  if (!text) return "";
  if (doc.childCount === 1 && doc.firstChild?.isTextblock &&
      !doc.firstChild.content.content.some(node => node.marks.length) && !text.startsWith(prefix)) {
    return text;
  }
  return prefix + writer.serialize(doc, { tightLists: true });
}

export function decodeMessage(text: string) {
  if (!text.startsWith(prefix)) return null;
  try {
    const doc = parser.parse(text.slice(prefix.length));
    doc.check();
    return doc;
  } catch {
    return null;
  }
}

export function previewText(text: string) {
  const doc = decodeMessage(text);
  return doc ? plain(doc) : text;
}
