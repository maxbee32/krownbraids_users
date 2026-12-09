"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";

export default function ResetPassword() {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("confirm")) {
      setMessage("Passwords must match.");
      return;
    }
    setPending(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), challenge: String(form.get("challenge")).trim(), password: form.get("password") }),
      });
      setDone(response.ok);
      setMessage(response.ok ? "Password updated." : response.status === 400 ? "This recovery code is invalid or expired." : "Unable to reset your password. Try again.");
    } catch {
      setMessage("Unable to reset your password. Try again.");
    } finally {
      setPending(false);
    }
  }

  return <main className="mx-auto max-w-lg px-6 py-16">
    <h1 className="mb-6 text-3xl font-semibold">Reset your password</h1>
    {done ? <Link className="underline" href="/login">Sign in</Link> : <form onSubmit={submit} className="grid gap-4">
      <label>Email<input className="block w-full rounded-lg border p-3" type="email" name="email" autoComplete="email" required /></label>
      <label>Recovery code<input className="block w-full rounded-lg border p-3" name="challenge" autoComplete="one-time-code" maxLength={43} required /></label>
      <label>New password<input className="block w-full rounded-lg border p-3" type="password" name="password" autoComplete="new-password" minLength={12} maxLength={72} required /></label>
      <label>Confirm password<input className="block w-full rounded-lg border p-3" type="password" name="confirm" autoComplete="new-password" minLength={12} maxLength={72} required /></label>
      <button className="rounded-lg bg-stone-900 px-5 py-3 text-white" disabled={pending}>{pending ? "Updating?" : "Update password"}</button>
    </form>}
    <p className="mt-4" role="status">{message}</p>
  </main>;
}
