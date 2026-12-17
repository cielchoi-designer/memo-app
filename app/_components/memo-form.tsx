"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icon";
import { previewOf, titleOf, toBlocks, toHtml } from "../_lib/editor";
import type { Category, LabelColor, Memo } from "../_lib/memos";
import { readDraft, saveMemo, updateMemo, writeDraft } from "../_lib/store";

const categories: Category[] = ["업무", "개인", "아이디어"];
const colors: { value: LabelColor; name: string; dot: string }[] = [
  { value: "blue", name: "파랑", dot: "bg-label-blue" },
  { value: "green", name: "초록", dot: "bg-label-green" },
  { value: "orange", name: "주황", dot: "bg-label-orange" },
  { value: "pink", name: "분홍", dot: "bg-label-pink" },
];
const formats = [
  { id: "bold", label: "B" },
  { id: "h2", label: "제목" },
  { id: "h3", label: "소제목" },
  { id: "list", label: "목록" },
] as const;
type Format = (typeof formats)[number]["id"];

/** New memo form, or the edit form when a memo is given. */
export function MemoForm({ memo }: { memo?: Memo }) {
  const id = memo?.id;
  const backHref = id ? `/memo/${id}` : "/";
  const router = useRouter();
  const editor = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("개인");
  const [color, setColor] = useState<LabelColor>("blue");
  const [html, setHtml] = useState("");
  const [autosaved, setAutosaved] = useState(false);
  const [active, setActive] = useState<Format[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    const stored = readDraft(id);
    const draft =
      stored ?? (memo && { title: memo.title, category: memo.category, color: memo.color, html: toHtml(memo.body) });
    if (!draft) return;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore from localStorage */
    setTitle(draft.title);
    setCategory(draft.category);
    setColor(draft.color);
    setHtml(draft.html);
    setAutosaved(stored !== null);
    /* eslint-enable react-hooks/set-state-in-effect */
    if (editor.current) editor.current.innerHTML = draft.html;
  }, [id, memo]);

  useEffect(() => {
    const update = () => {
      const el = editor.current;
      const node = document.getSelection()?.anchorNode;
      if (!el || !node || !el.contains(node)) return;
      const block = String(document.queryCommandValue("formatBlock")).toLowerCase();
      const next: Format[] = [];
      if (block === "h2" || block === "h3") next.push(block);
      else if (document.queryCommandState("bold")) next.push("bold");
      if (document.queryCommandState("insertUnorderedList")) next.push("list");
      setActive(next);
    };
    document.addEventListener("selectionchange", update);
    return () => document.removeEventListener("selectionchange", update);
  }, []);

  function change(patch: Partial<{ title: string; category: Category; color: LabelColor; html: string }>) {
    const next = { title, category, color, html, ...patch };
    setTitle(next.title);
    setCategory(next.category);
    setColor(next.color);
    setHtml(next.html);
    setError("");
    setAutosaved(writeDraft(next, id));
  }

  function format(id: Format) {
    const el = editor.current;
    if (!el) return;
    if (!el.contains(document.getSelection()?.anchorNode ?? null)) el.focus();
    if (id === "bold") document.execCommand("bold");
    else if (id === "list") document.execCommand("insertUnorderedList");
    else document.execCommand("formatBlock", false, active.includes(id) ? "div" : id);
    change({ html: el.innerHTML });
    document.dispatchEvent(new Event("selectionchange"));
  }

  async function save() {
    if (saving) return;
    const el = editor.current;
    if (!el) return;
    const body = toBlocks(el);
    const finalTitle = title.trim() || titleOf(body);
    if (!finalTitle) return setError("제목이나 내용을 입력해 주세요.");
    setSaving(true);
    setError("");
    try {
      const values = { title: finalTitle, category, color, body, preview: previewOf(body) };
      if (id) await updateMemo(id, values);
      else await saveMemo(values);
    } catch {
      return setError("저장하지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.");
    } finally {
      setSaving(false);
    }
    writeDraft(null, id);
    if (id) return router.replace(backHref);
    // The route can stay mounted while hidden, so clear the form for the next memo.
    el.innerHTML = "";
    setTitle("");
    setCategory("개인");
    setColor("blue");
    setHtml("");
    setAutosaved(false);
    setActive([]);
    router.push("/");
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-space-16 px-space-16 pt-space-48">
      <nav className="flex items-center justify-between">
        <Link href={backHref} aria-label="뒤로가기" className="flex size-10 items-center justify-center rounded-sm text-text-primary">
          <Icon name="chevron-left" />
        </Link>
        {autosaved && <p role="status" className="text-caption-sm text-text-muted">자동 저장됨</p>}
      </nav>
      <main className="flex flex-1 flex-col gap-space-12">
        <label className="flex flex-col gap-space-4 rounded-lg bg-surface-card px-space-20 py-space-16 outline-2 -outline-offset-2 outline-transparent focus-within:outline-primary">
          <span className="text-caption-sm text-text-muted">제목</span>
          <input
            value={title}
            onChange={(e) => change({ title: e.target.value })}
            placeholder="비워 두면 알아서 붙여요"
            className="w-full text-title-md text-text-primary outline-none placeholder:text-text-muted"
          />
        </label>
        <div className="flex flex-col gap-space-12 px-space-8 py-space-4">
          <div role="group" aria-label="분류" className="flex items-center gap-space-8">
            <span className="text-caption-sm text-text-muted">분류</span>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={c === category}
                onClick={() => change({ category: c })}
                className={`flex h-9 items-center rounded-full px-space-16 text-label-md ${
                  c === category ? "bg-primary text-text-on-primary" : "bg-surface-card text-text-secondary"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div role="group" aria-label="색" className="flex items-center gap-space-8">
            <span className="text-caption-sm text-text-muted">색</span>
            {colors.map((c) => (
              <button
                key={c.value}
                type="button"
                aria-label={c.name}
                aria-pressed={c.value === color}
                onClick={() => change({ color: c.value })}
                className={`flex size-8 items-center justify-center rounded-full border-2 ${
                  c.value === color ? "border-primary" : "border-transparent"
                }`}
              >
                <span className={`size-5.5 rounded-full ${c.dot}`} />
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col rounded-lg border-2 border-transparent bg-surface-card focus-within:border-primary">
          <div role="toolbar" aria-label="서식" className="flex h-13 items-center gap-space-4 px-space-12">
            {formats.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={active.includes(f.id)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => format(f.id)}
                className={`flex h-9 items-center justify-center rounded-sm px-space-12 text-label-md ${
                  active.includes(f.id) ? "bg-label-blue-soft text-primary" : "text-text-secondary"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="h-px bg-border-default" />
          <div className="relative">
            {!html.replace(/<(?!li)[^>]*>/g, "") && (
              <p aria-hidden className="pointer-events-none absolute top-space-16 left-space-20 text-body-md text-text-muted">
                내용을 입력하세요
              </p>
            )}
            <div
              ref={editor}
              role="textbox"
              aria-multiline
              aria-label="본문"
              contentEditable
              suppressContentEditableWarning
              onInput={(e) => change({ html: e.currentTarget.innerHTML })}
              onPaste={(e) => {
                e.preventDefault();
                document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
              }}
              className="flex min-h-48 flex-col gap-space-8 px-space-20 py-space-16 text-body-md wrap-anywhere text-text-secondary outline-none [&_b]:text-text-primary [&_h2]:text-title-lg [&_h2]:text-text-primary [&_h3]:text-title-md [&_h3]:text-text-primary [&_li]:relative [&_li]:pl-space-16 [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:content-['•'] [&_strong]:text-text-primary [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-space-4"
            />
          </div>
        </div>
        {error && <p role="alert" className="px-space-8 text-body-sm text-label-pink">{error}</p>}
      </main>
      <div className="sticky bottom-0 bg-surface-page pb-space-34">
        <button type="button" onClick={save} disabled={saving} className="flex h-14 w-full items-center justify-center rounded-md bg-primary px-space-24 text-button-md text-text-on-primary disabled:opacity-50">
          {saving ? "저장하는 중" : "저장하기"}
        </button>
      </div>
    </div>
  );
}
