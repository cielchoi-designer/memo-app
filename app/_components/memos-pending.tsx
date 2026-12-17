"use client";

import { reloadMemos } from "../_lib/store";

/** Shown in place of memo content while it loads or when loading failed. */
export function MemosPending({ status }: { status: "loading" | "error" }) {
  return (
    <div className="flex flex-col items-center gap-space-16 px-space-16 py-space-48">
      <p role="status" className="text-body-md text-text-muted">
        {status === "loading" ? "메모를 불러오는 중이에요" : "메모를 불러오지 못했어요"}
      </p>
      {status === "error" && (
        <button type="button" onClick={reloadMemos} className="text-label-md text-primary">
          다시 시도
        </button>
      )}
    </div>
  );
}
