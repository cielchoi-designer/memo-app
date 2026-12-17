"use client";

import Link from "next/link";
import { useState } from "react";
import type { Category } from "../_lib/memos";
import { useImportFailed, useMemoStatus, useMemos } from "../_lib/store";
import { Icon } from "./icon";
import { MemoItem } from "./memo-item";
import { MemosPending } from "./memos-pending";

const filters = ["전체", "업무", "개인", "아이디어"] as const;

export function Home() {
  const memos = useMemos();
  const status = useMemoStatus();
  const importFailed = useImportFailed();
  // A newly saved memo resets the filter, so it is always visible on return.
  const newest = memos[0]?.id;
  const [selection, setSelection] = useState<{ filter: "전체" | Category; newest?: string }>({ filter: "전체" });
  const filter = !selection.newest || selection.newest === newest ? selection.filter : "전체";
  const visible = memos.filter((m) => filter === "전체" || m.category === filter);
  const pinned = visible.filter((m) => m.pinned);
  const recent = visible.filter((m) => !m.pinned);
  const card = "flex flex-col overflow-hidden rounded-xl bg-surface-card py-space-8";
  const header = "flex h-10 items-center gap-space-4 pt-space-12 pr-space-16 pb-space-4 pl-space-20";

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-space-16 px-space-16 pt-space-64">
      <main className="flex flex-1 flex-col gap-space-16">
        <header className="flex flex-col gap-space-8 px-space-8">
          <p className="text-caption-md text-text-muted">10월 30일 금요일</p>
          <h1 className="text-heading-xl text-text-primary">
            오늘까지 메모를
            <br />
            <span className="text-primary">128개</span> 남겼어요
          </h1>
        </header>
        <div className="flex gap-space-8 overflow-x-auto px-space-4">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={f === filter}
              onClick={() => setSelection({ filter: f, newest })}
              className={`flex h-9 shrink-0 items-center rounded-full px-space-16 text-label-md ${
                f === filter ? "bg-primary text-text-on-primary" : "bg-surface-card text-text-secondary"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        {importFailed && (
          <p role="alert" className="px-space-8 text-body-sm text-label-pink">
            이 브라우저에 있던 메모를 계정으로 옮기지 못했어요. 새로고침하면 다시 시도해요.
          </p>
        )}
        {status !== "ready" && <MemosPending status={status} />}
        {pinned.length > 0 && (
          <section className={card}>
            <div className={header}>
              <Icon name="pin-16" />
              <h2 className="flex-1 text-label-md text-text-primary">고정한 메모</h2>
            </div>
            {pinned.map((m) => <MemoItem key={m.id} memo={m} />)}
          </section>
        )}
        {status === "ready" && (
        <section className={card}>
            <div className={header}>
              <h2 className="flex-1 text-label-md text-text-primary">최근 메모</h2>
              <Link href="/all" className="flex items-center gap-space-4 text-caption-md text-text-muted">
                전체 보기
                <Icon name="chevron-right" />
              </Link>
            </div>
            {recent.map((m) => <MemoItem key={m.id} memo={m} />)}
            {recent.length === 0 && (
              <p className="px-space-20 py-space-24 text-center text-body-sm text-text-muted">최근 메모가 없어요</p>
            )}
        </section>
        )}
      </main>
      <div className="sticky bottom-0 bg-surface-page pb-space-34">
        <Link href="/write" className="flex h-14 w-full items-center justify-center gap-space-8 rounded-md bg-primary px-space-24 text-button-md text-text-on-primary">
          <Icon name="plus" />새 메모 쓰기
        </Link>
      </div>
    </div>
  );
}
