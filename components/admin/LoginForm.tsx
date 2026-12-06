"use client";
import { useActionState } from "react";
import { login } from "@/app/(admin)/admin/actions";
import Star from "@/components/Star";

export default function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="ad-login-card">
      <Star className="ad-login-star" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/deusx-lockup.png" alt="DeusX" width={756} height={329} className="ad-login-logo" />
      <p className="mono">Studio CRM</p>
      <label className="ad-field">
        <span className="mono">Password</span>
        <input type="password" name="password" autoComplete="current-password" autoFocus required />
      </label>
      <button className="ad-btn ad-btn-primary" type="submit" disabled={pending || !configured}>
        {pending ? "Checking" : "Enter"} <span aria-hidden="true">{"→"}</span>
      </button>
      {state?.error && (
        <p className="mono ad-err" role="alert">
          {state.error}
        </p>
      )}
      {!configured && <p className="mono ad-err">ADMIN_PASSWORD is not set. Add it to .env.local and restart.</p>}
    </form>
  );
}
