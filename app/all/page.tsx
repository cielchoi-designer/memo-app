"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "../_components/icon";
import { MemoItem } from "../_components/memo-item";
import { plain } from "../_lib/editor";
import type { Category, Memo, Section } from "../_lib/memos";
import { MemosPending } from "../_components/memos-pending";
import { useMemoStatus, useMemos } from "../_lib/store";

const filters = ["전체", "업무", "개인", "아이디어"] as const;
const sections: Section[] = ["오늘", "어제", "이번 주", "이전"];
const sorts = ["최신순", "오래된순"] as const;
const PAGE_SIZE = 20;

function searchable(memo: Memo) {
  const body = memo.body.map((block) =>
    block.type === "paragraph"
      ? plain(block.content)
      : block.type === "list"
        ? block.items.map(plain).join(" ")
        : block.text,
  );
  return [memo.title, ...body].join(" ").toLocaleLowerCase();
}

export default function AllPage() {
  const memos = useMemos();
  const status = useMemoStatus();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"전체" | Category>("전체");
  const [sort, setSort] = useState<(typeof sorts)[number]>("최신순");
  const [menuOpen, setMenuOpen] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const needle = query.trim().toLocaleLowerCase();
  const found = memos.filter(
    (m) => (filter === "전체" || m.category === filter) && (!needle || searchable(m).includes(needle)),
  );
  const oldest = sort === "오래된순";
  if (oldest) found.reverse();
  const shown = found.slice(0, limit);
  const rest = found.length - shown.length;
  const order = oldest ? [...sections].reverse() : sections;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-space-16 px-space-16 pt-space-48 pb-space-34">
      <nav className="flex items-center">
        <Link href="/" aria-label="뒤로가기" className="flex size-10 items-center justify-center rounded-sm text-text-primary">
          <Icon name="chevron-left" />
        </Link>
        <div className="flex min-w-0 flex-1 items-baseline gap-space-8 px-space-4">
          <h1 className="text-title-lg text-text-primary">전체 메모</h1>
          <span className="text-caption-md text-text-muted">{memos.length}</span>
        </div>
        <div className="relative">
          <button
            type="button"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-space-4 text-caption-md text-text-muted"
          >
            {sort}
            <Icon name="chevron-down" />
          </button>
          {menuOpen && (
            <div className="absolute top-full right-0 z-20 mt-space-4 flex w-32 flex-col rounded-md border border-border-default bg-surface-card py-space-8">
              {sorts.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={s === sort}
                  onClick={() => {
                    setSort(s);
                    setMenuOpen(false);
                  }}
                  className={`px-space-16 py-space-8 text-left text-label-md ${s === sort ? "text-primary" : "text-text-secondary"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>
      <label className="flex h-12 items-center gap-space-8 rounded-md bg-surface-card px-space-16 text-text-muted">
        <Icon name="search" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(PAGE_SIZE);
          }}
          aria-label="메모 검색"
          placeholder="제목이나 내용으로 찾기"
          className="min-w-0 flex-1 text-body-md text-text-primary outline-none placeholder:text-text-muted"
        />
      </label>
      <div className="flex gap-space-8 overflow-x-auto px-space-4">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={f === filter}
            onClick={() => {
              setFilter(f);
              setLimit(PAGE_SIZE);
            }}
            className={`flex h-9 shrink-0 items-center rounded-full px-space-16 text-label-md ${
              f === filter ? "bg-primary text-text-on-primary" : "bg-surface-card text-text-secondary"
            }`}
          >
            {f}
          </button>
        ))}
      </div>
      {status !== "ready" ? (
        <MemosPending status={status} />
      ) : found.length === 0 ? (
        <p role="status" className="py-space-48 text-center text-body-md text-text-muted">찾는 메모가 없어요</p>
      ) : (
        <div className="flex flex-col gap-space-20">
          {order.map((section) => {
            const items = shown.filter((m) => m.section === section);
            if (!items.length) return null;
            return (
              <section key={section} className="flex flex-col gap-space-8">
                <h2 className="sticky top-0 z-10 bg-surface-page px-space-8 text-caption-md text-text-muted">{section}</h2>
                <div className="flex flex-col rounded-xl bg-surface-card py-space-8">
                  {items.map((m) => <MemoItem key={m.id} memo={m} />)}
                </div>
              </section>
            );
          })}
        </div>
      )}
      {rest > 0 && (
        <button
          type="button"
          onClick={() => setLimit(limit + PAGE_SIZE)}
          className="flex h-13 items-center justify-center rounded-md bg-surface-card px-space-24 text-label-md text-primary"
        >
          메모 {Math.min(rest, PAGE_SIZE)}개 더 보기
        </button>
      )}
    </div>
  );
}
