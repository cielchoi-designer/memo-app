import type { Block, Inline, LabelColor, Memo } from "../_lib/memos";

function Text({ content }: { content: Inline[] }) {
  return content.map((part, i) =>
    typeof part === "string" ? part : <strong key={i} className="font-bold text-text-primary">{part.bold}</strong>,
  );
}

const badge: Record<LabelColor, string> = {
  blue: "bg-label-blue-soft text-label-blue",
  green: "bg-label-green-soft text-label-green",
  orange: "bg-label-orange-soft text-label-orange",
  pink: "bg-label-pink-soft text-label-pink",
};

function BodyBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "heading-lg":
      return <h2 className="text-title-lg text-text-primary">{block.text}</h2>;
    case "heading-md":
      return <h3 className="text-title-md text-text-primary">{block.text}</h3>;
    case "list":
      return (
        <ul className="flex flex-col gap-space-4">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-space-8 text-body-md text-text-secondary">
              <span aria-hidden>•</span>
              <span className="min-w-0 flex-1 wrap-anywhere"><Text content={item} /></span>
            </li>
          ))}
        </ul>
      );
    case "paragraph":
      return (
        <p className="text-body-md whitespace-pre-wrap wrap-anywhere text-text-secondary">
          <Text content={block.content} />
        </p>
      );
  }
}

export function MemoCard({ memo }: { memo: Memo }) {
  return (
    <article className="flex flex-col gap-space-12 rounded-xl bg-surface-card px-space-20 py-space-24">
      <div className="flex items-center gap-space-8">
        <span className={`flex h-6.5 items-center rounded-full px-space-8 text-caption-sm ${badge[memo.color]}`}>
          {memo.category}
        </span>
        <span className="text-caption-sm text-text-muted">{memo.detailDate}</span>
      </div>
      <h1 className="text-heading-lg text-text-primary">{memo.title}</h1>
      <div className="h-px bg-border-default" />
      {memo.body.map((block, i) => <BodyBlock key={i} block={block} />)}
    </article>
  );
}

