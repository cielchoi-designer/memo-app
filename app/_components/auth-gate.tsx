"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import { setUser } from "../_lib/store";
import { requireSupabase, supabase } from "../_lib/supabase";

/** Gives this browser an anonymous account if it has none. */
function ensureSession() {
  // Locked across tabs, so two tabs opening at once don't create two accounts.
  return navigator.locks.request("memo:anonymous-sign-in", async () => {
    const { auth } = requireSupabase();
    const { data, error } = await auth.getSession();
    if (error) throw error;
    if (data.session) return;
    const result = await auth.signInAnonymously();
    if (result.error) throw result.error;
  });
}

function messageOf(error: unknown) {
  return (error as { code?: string })?.code === "anonymous_provider_disabled"
    ? "Supabase 대시보드에서 익명 로그인(Allow anonymous sign-ins)을 켜 주세요."
    : "연결하지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.";
}

export function AuthGate({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const id = session?.user.id ?? null;
      // Supabase calls must not run inside this callback, or the auth lock deadlocks.
      setTimeout(() => {
        setUser(id);
        setUserId(id);
      });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase) return;
    ensureSession().catch((e: unknown) => setError(messageOf(e)));
  }, [attempt]);

  if (!supabase)
    return (
      <p role="alert" className="m-auto max-w-md px-space-16 text-center text-body-md text-text-muted">
        Supabase 설정이 없어요. .env.local을 만든 뒤 개발 서버를 다시 시작해 주세요.
      </p>
    );
  if (userId === null)
    return error ? (
      <div className="m-auto flex max-w-md flex-col items-center gap-space-16 px-space-16 text-center">
        <p role="alert" className="text-body-md text-text-muted">{error}</p>
        <button
          type="button"
          onClick={() => {
            setError("");
            setAttempt(attempt + 1);
          }}
          className="text-label-md text-primary"
        >
          다시 시도
        </button>
      </div>
    ) : null;
  // Remount everything on an account change, so no screen keeps the previous account's state.
  return <Fragment key={userId}>{children}</Fragment>;
}
