import Link from "next/link";
import type { LabelColor, Memo } from "../_lib/memos";
import { Icon } from "./icon";

const tile: Record<LabelColor, string> = {
  blue: "bg-label-blue-soft text-label-blue",
  green: "bg-label-green-soft text-label-green",
  orange: "bg-label-orange-soft text-label-orange",
  pink: "bg-label-pink-soft text-label-pink",
};

export function MemoItem({ memo }: { memo: Memo }) {
  return (
    <Link href={`/memo/${memo.id}`} className="flex h-18 w-full items-center gap-space-16 px-space-20 py-space-12">
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-sm ${tile[memo.color]}`}>
        <Icon name="note" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-space-4">
        <span className="truncate text-title-md text-text-primary">{memo.title}</span>
        <span className="truncate text-body-sm text-text-secondary">{memo.preview}</span>
      </span>
      <span className="shrink-0 text-caption-sm text-text-muted">{memo.date}</span>
    </Link>
  );
}
