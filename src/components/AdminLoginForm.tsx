"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CircleAlert, LoaderCircle, Lock } from "lucide-react";

const inputClass =
  "mt-1.5 block w-full rounded-xl border border-navy-100 bg-white px-3.5 py-3 text-base text-navy-900 placeholder:text-navy-200 transition hover:border-navy-200 focus:border-navy-900 focus:outline-none focus:ring-4 focus:ring-navy-900/8";

export function AdminLoginForm({ next = "/admin" }: { next?: string }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign in failed");

      router.replace(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-900 px-4">
      <div aria-hidden className="pointer-events-none fixed -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-brand-500/20 blur-[120px]" />
      <div className="relative w-full max-w-sm">
        <Image
          src="/brand/elevate-logo-white.png"
          alt="Elevate Living Estates"
          width={1777}
          height={781}
          className="mx-auto h-12 w-auto"
          preload
        />
        <div className="mt-8 rounded-[28px] bg-white p-7 shadow-2xl shadow-black/30 sm:p-8">
          <h1 className="font-display font-medium tracking-tight text-3xl text-navy-900">Team sign in</h1>
          <p className="mt-1 text-sm text-muted">
            {next.startsWith("/intake")
              ? "Sign in to log a landlord call."
              : "Landlord enquiries, call intake and Zapier status."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-xl bg-brand-50 px-3.5 py-2.5 text-sm text-brand-700">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                {error}
              </p>
            )}

            <div>
              <label htmlFor="username" className="text-sm font-medium text-navy-900">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="password" className="text-sm font-medium text-navy-900">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-4 py-3.5 text-[15px] font-medium text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
                  Signing in…
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden />
                  Sign in
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
