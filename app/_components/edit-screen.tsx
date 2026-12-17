"use client";

import { useMemoStatus, useMemos } from "../_lib/store";
import { MemoForm } from "./memo-form";
import { MemosPending } from "./memos-pending";
import { MissingMemo } from "./missing-memo";

export function EditScreen({ id }: { id: string }) {
  const memo = useMemos().find((m) => m.id === id);
  const status = useMemoStatus();
  if (status !== "ready") return <MemosPending status={status} />;
  return memo ? <MemoForm key={id} memo={memo} /> : <MissingMemo />;
}
