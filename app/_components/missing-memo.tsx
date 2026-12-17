import Link from "next/link";

export function MissingMemo() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-space-16 px-space-16">
      <p className="text-body-md text-text-muted">메모를 찾을 수 없어요</p>
      <Link href="/" className="text-label-md text-primary">홈으로</Link>
    </div>
  );
}
