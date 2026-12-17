"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Category, LabelColor, Memo, Section } from "./memos";
import { requireSupabase } from "./supabase";

type SavedMemo = Omit<Memo, "date" | "detailDate" | "section"> & { createdAt: number };
export type Draft = { title: string; category: Category; color: LabelColor; html: string };
type MemoValues = Pick<Memo, "title" | "preview" | "category" | "color" | "body">;
type MemoPatch = Partial<MemoValues & Pick<Memo, "pinned">>;
type Row = MemoValues & { id: string; pinned: boolean; created_at: string };

type State = { status: "loading" | "ready" | "error"; memos: SavedMemo[]; importFailed: boolean };

const COLUMNS = "id, title, preview, category, color, pinned, body, created_at";
// Memos from before Supabase. Kept in place as a backup after they are imported.
const LOCAL_MEMOS_KEY = "memo:memos";
const IMPORT_OWNER_KEY = "memo:import-owner";
const IMPORT_DONE_KEY = "memo:import-done";

const initial: State = { status: "loading", memos: [], importFailed: false };
let state = initial;
let userId: string | null = null;
// Bumped on every account change, so late responses for the previous account are dropped.
let generation = 0;
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const fromRow = ({ created_at, ...row }: Row): SavedMemo => ({ ...row, createdAt: Date.parse(created_at) });

/** Copies this browser's old memos into the first account that signs in here. */
async function importLocalMemos(id: string) {
  if (localStorage.getItem(IMPORT_DONE_KEY)) return;
  const owner = localStorage.getItem(IMPORT_OWNER_KEY);
  if (owner && owner !== id) return;
  const value: unknown = JSON.parse(localStorage.getItem(LOCAL_MEMOS_KEY) ?? "[]");
  if (!Array.isArray(value)) throw new Error("unreadable local memos");
  localStorage.setItem(IMPORT_OWNER_KEY, id);
  if (value.length) {
    const rows = (value as SavedMemo[]).map((memo) => ({
      id: memo.id,
      user_id: id,
      title: memo.title,
      preview: memo.preview ?? "",
      category: memo.category,
      color: memo.color,
      pinned: memo.pinned ?? false,
      body: memo.body ?? [],
      created_at: new Date(memo.createdAt).toISOString(),
    }));
    const { error } = await requireSupabase()
      .from("memos")
      .upsert(rows, { onConflict: "id", ignoreDuplicates: true });
    if (error) throw error;
  }
  localStorage.setItem(IMPORT_DONE_KEY, "1");
}

async function load() {
  const id = userId;
  const current = generation;
  if (!id) return;
  set({ status: "loading", importFailed: false });
  try {
    await importLocalMemos(id);
  } catch (error) {
    console.error("memo import failed", error);
    if (current === generation) set({ importFailed: true });
  }
  if (current !== generation) return;
  const { data, error } = await requireSupabase()
    .from("memos")
    .select(COLUMNS)
    .order("created_at", { ascending: false });
  if (current !== generation) return;
  if (error) return set({ status: "error" });
  set({ status: "ready", memos: (data as Row[]).map(fromRow) });
}

/** Called by AuthGate with the signed-in user's id, or null. */
export function setUser(id: string | null) {
  if (id === userId) return;
  userId = id;
  generation++;
  state = initial;
  listeners.forEach((listener) => listener());
  if (id) void load();
}

export const reloadMemos = () => void load();

function withDates({ createdAt, ...memo }: SavedMemo): Memo {
  const d = new Date(createdAt);
  const today = new Date();
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  // Weeks start on Monday.
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7));
  const section: Section =
    d.toDateString() === today.toDateString()
      ? "오늘"
      : d.toDateString() === yesterday.toDateString()
        ? "어제"
        : d >= monday
          ? "이번 주"
          : "이전";
  const two = (n: number) => String(n).padStart(2, "0");
  const date =
    d.toDateString() === today.toDateString()
      ? "오늘"
      : d.toDateString() === yesterday.toDateString()
        ? "어제"
        : `${two(d.getMonth() + 1)}.${two(d.getDate())}`;
  const h = d.getHours();
  const detailDate = `${d.getMonth() + 1}월 ${d.getDate()}일 ${h < 12 ? "오전" : "오후"} ${h % 12 || 12}:${two(d.getMinutes())}`;
  return { ...memo, date, detailDate, section };
}

/** The signed-in user's memos, newest first. */
export function useMemos() {
  const saved = useSyncExternalStore(subscribe, () => state.memos, () => initial.memos);
  return useMemo(() => saved.map(withDates), [saved]);
}

export function useMemoStatus() {
  return useSyncExternalStore(subscribe, () => state.status, () => initial.status);
}

export function useImportFailed() {
  return useSyncExternalStore(subscribe, () => state.importFailed, () => false);
}

/** Throws if the memo could not be saved. */
export async function saveMemo(values: MemoValues) {
  const current = generation;
  const { data, error } = await requireSupabase().from("memos").insert(values).select(COLUMNS).single();
  if (error) throw error;
  if (current === generation) set({ memos: [fromRow(data as Row), ...state.memos] });
}

/** Throws if the memo is gone or the change could not be saved. */
export async function updateMemo(id: string, patch: MemoPatch) {
  const current = generation;
  const { data, error } = await requireSupabase().from("memos").update(patch).eq("id", id).select(COLUMNS).single();
  if (error) throw error;
  const next = fromRow(data as Row);
  if (current === generation) set({ memos: state.memos.map((memo) => (memo.id === id ? next : memo)) });
}

/** Throws if the memo is gone or could not be deleted. */
export async function deleteMemo(id: string) {
  const current = generation;
  const { error } = await requireSupabase().from("memos").delete().eq("id", id).select("id").single();
  if (error) throw error;
  writeDraft(null, id);
  if (current === generation) set({ memos: state.memos.filter((memo) => memo.id !== id) });
}

const draftKey = (id?: string) => `memo:draft:${userId}:${id ?? "new"}`;

export function readDraft(id?: string): Draft | null {
  try {
    return JSON.parse(localStorage.getItem(draftKey(id)) ?? "null");
  } catch {
    return null;
  }
}

export function writeDraft(draft: Draft | null, id?: string) {
  try {
    if (draft) localStorage.setItem(draftKey(id), JSON.stringify(draft));
    else localStorage.removeItem(draftKey(id));
    return true;
  } catch {
    return false;
  }
}
