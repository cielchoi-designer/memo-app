import type { Block, Inline } from "./memos";

function inlines(node: Node, bold = false): Inline[] {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = (node.textContent ?? "").replace(/ /g, " ");
    if (!text) return [];
    return [bold ? { bold: text } : text];
  }
  if (!(node instanceof HTMLElement)) return [];
  if (node.tagName === "BR") return ["\n"];
  const isBold = bold || /^(B|STRONG)$/.test(node.tagName) || Number(node.style.fontWeight) >= 600;
  return [...node.childNodes].flatMap((child) => inlines(child, isBold));
}

export const plain = (content: Inline[]) =>
  content.map((part) => (typeof part === "string" ? part : part.bold)).join("");

/** Converts the contenteditable DOM into the blocks the detail screen renders. */
export function toBlocks(root: HTMLElement): Block[] {
  const blocks: Block[] = [];
  let line: Inline[] = [];
  const flush = () => {
    if (plain(line).trim()) blocks.push({ type: "paragraph", content: line });
    line = [];
  };
  const walk = (parent: Node) => {
    for (const node of parent.childNodes) {
      const tag = node instanceof HTMLElement ? node.tagName : "";
      if (tag === "UL" || tag === "OL") {
        flush();
        const items = [...(node as HTMLElement).querySelectorAll("li")]
          .map((li) => inlines(li).filter((part) => part !== "\n"))
          .filter((item) => plain(item).trim());
        if (items.length) blocks.push({ type: "list", items });
      } else if (tag === "H2" || tag === "H3") {
        flush();
        const text = (node.textContent ?? "").trim();
        if (text) blocks.push({ type: tag === "H2" ? "heading-lg" : "heading-md", text });
      } else if (tag === "DIV" || tag === "P") {
        flush();
        walk(node);
        flush();
      } else {
        line.push(...inlines(node));
      }
    }
  };
  walk(root);
  flush();
  return blocks;
}

export function previewOf(blocks: Block[]) {
  return blocks
    .map((block) =>
      block.type === "paragraph"
        ? plain(block.content)
        : block.type === "list"
          ? block.items.map(plain).join(", ")
          : block.text,
    )
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

/** A title for a memo saved without one: its first non-empty line, shortened. */
export function titleOf(blocks: Block[]) {
  const first = blocks[0];
  if (!first) return "";
  const text =
    first.type === "paragraph" ? plain(first.content) : first.type === "list" ? plain(first.items[0]) : first.text;
  const line = text.trim().split("\n")[0];
  const sentence = line.split(/(?<=[.!?。])\s/)[0].replace(/[.。]+$/, "") || line;
  const chars = [...sentence];
  return chars.length > 24 ? chars.slice(0, 24).join("").trimEnd() + "…" : sentence;
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const inlineHtml = (content: Inline[]) =>
  content
    .map((part) =>
      typeof part === "string" ? escapeHtml(part).replace(/\n/g, "<br>") : `<b>${escapeHtml(part.bold)}</b>`,
    )
    .join("");

/** The reverse of toBlocks, for loading a saved memo back into the editor. */
export function toHtml(blocks: Block[]) {
  return blocks
    .map((block) => {
      switch (block.type) {
        case "heading-lg":
          return `<h2>${escapeHtml(block.text)}</h2>`;
        case "heading-md":
          return `<h3>${escapeHtml(block.text)}</h3>`;
        case "list":
          return `<ul>${block.items.map((item) => `<li>${inlineHtml(item)}</li>`).join("")}</ul>`;
        case "paragraph":
          return `<div>${inlineHtml(block.content)}</div>`;
      }
    })
    .join("");
}
