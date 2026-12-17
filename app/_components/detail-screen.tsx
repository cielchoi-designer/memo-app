"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deleteMemo, updateMemo, useMemoStatus, useMemos } from "../_lib/store";
import { Icon } from "./icon";
import { MemoCard } from "./memo-card";
import { MemosPending } from "./memos-pending";
import { MissingMemo } from "./missing-memo";

const iconButton = "flex size-10 items-center justify-center rounded-sm";
const menuItem = "px-space-16 py-space-8 text-left text-label-md";

export function DetailScreen({ id }: { id: string }) {
  const router = useRouter();
  const memo = useMemos().find((m) => m.id === id);
  const status = useMemoStatus();
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState("");

  if (status !== "ready") return <MemosPending status={status} />;
  if (!memo) return <MissingMemo />;

  const editHref = `/memo/${id}/edit`;
  const pinLabel = memo.pinned ? "고정 해제" : "고정";

  async function togglePin() {
    if (busy) return;
    setBusy(true);
    setMenuOpen(false);
    setError("");
    try {
      await updateMemo(id, { pinned: !memo!.pinned });
    } catch {
      setError("고정 상태를 바꾸지 못했어요. 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (busy) return;
    setBusy(true);
    dialog.current?.close();
    setError("");
    try {
      await deleteMemo(id);
    } catch {
      return setError("메모를 삭제하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
    router.replace("/");
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-space-16 px-space-16 pt-space-48">
      <nav className="flex items-center justify-between">
        <Link href="/" aria-label="뒤로가기" className={`${iconButton} text-text-primary`}>
          <Icon name="chevron-left" />
        </Link>
        <div className="relative flex">
          <button
            type="button"
            aria-label={pinLabel}
            aria-pressed={memo.pinned}
            onClick={togglePin}
            className={`${iconButton} ${memo.pinned ? "bg-label-blue-soft text-primary" : "text-text-primary"}`}
          >
            <Icon name="pin-24" />
          </button>
          <button type="button" aria-label="공유" className={`${iconButton} text-text-primary`}>
            <Icon name="share" />
          </button>
          <button
            type="button"
            aria-label="더보기"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className={`${iconButton} text-text-primary`}
          >
            <Icon name="more" />
          </button>
          {menuOpen && (
            <div className="absolute top-full right-0 z-20 mt-space-4 flex w-36 flex-col rounded-md border border-border-default bg-surface-card py-space-8">
              <Link href={editHref} onClick={() => setMenuOpen(false)} className={`${menuItem} text-text-secondary`}>
                수정
              </Link>
              <button type="button" onClick={togglePin} className={`${menuItem} text-text-secondary`}>
                {pinLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  dialog.current?.showModal();
                }}
                className={`${menuItem} text-label-pink`}
              >
                삭제
              </button>
            </div>
          )}
        </div>
      </nav>
      <main className="flex flex-1 flex-col gap-space-12">
        <MemoCard memo={memo} />
        {error && <p role="alert" className="px-space-8 text-body-sm text-label-pink">{error}</p>}
      </main>
      <div className="sticky bottom-0 bg-surface-page pb-space-34">
        <Link href={editHref} className="flex h-14 w-full items-center justify-center rounded-md bg-primary px-space-24 text-button-md text-text-on-primary">
          수정하기
        </Link>
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="delete-title"
        className="m-auto w-72 rounded-xl bg-surface-card p-space-24 text-text-primary"
      >
        <h2 id="delete-title" className="text-title-md">이 메모를 삭제할까요?</h2>
        <p className="mt-space-8 text-body-sm text-text-secondary">삭제하면 되돌릴 수 없어요.</p>
        <div className="mt-space-20 flex gap-space-8">
          <button type="button" autoFocus onClick={() => dialog.current?.close()} className="h-12 flex-1 rounded-md bg-surface-page text-label-md text-text-secondary">
            취소
          </button>
          <button type="button" onClick={remove} className="h-12 flex-1 rounded-md bg-label-pink text-label-md text-text-on-primary">
            삭제
          </button>
        </div>
      </dialog>
    </div>
  );
}
