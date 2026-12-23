"use client";

import { Suspense, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { signInWithGoogle } from "./actions";
import "./entry.css";

function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next");
  const [report, setReport] = useState(params.get("intent") === "report" || next?.includes("intent=report") === true);
  const [error, setError] = useState(params.get("error") === "signin");
  const [isPending, startTransition] = useTransition();
  const returning = next && next !== "/" && !/^\/orgs\?intent=(report|search)$/.test(next);
  const destination = returning ? next : "/orgs?intent=" + (report ? "report" : "search");

  function continueToDesk() {
    setError(false);
    startTransition(async () => {
      const result = await signInWithGoogle(destination);
      if (result?.failed) setError(true);
    });
  }

  return (
    <main className="entry">
      <div className="entry-paper">
        <header><strong>FindR</strong><span>Lost &amp; found</span></header>
        <section>
          <h1>{returning ? "Welcome back" : report ? "Found something?" : "Lost something?"}</h1>
          {!returning && <div className="entry-switch" role="group" aria-label="What happened?">
            <button disabled={isPending} aria-pressed={!report} onClick={() => setReport(false)}>I lost an item</button>
            <button disabled={isPending} aria-pressed={report} onClick={() => setReport(true)}>I found an item</button>
          </div>}
          <p aria-live="polite">{returning ? "Sign in to return to the page you opened." : report
            ? "Choose where you found it, then tell the desk what you picked up and where you handed it in."
            : "Choose the place or event where you last saw it, then describe the item to check for a match."}</p>
          <button className="entry-google" disabled={isPending} onClick={continueToDesk}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z" />
                <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18Z" />
                <path fill="#FBBC05" d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33Z" />
                <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.9 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z" />
              </svg>
            {isPending ? "Opening Google…" : "Continue with Google"}
          </button>
          {error && <p role="alert">Sign-in didn’t finish. Please try again.</p>}
          <details key={String(report)}>
            <summary>{report ? "What should I keep private?" : "How do I prove it’s mine?"}</summary>
            <p>{report
              ? "Leave names, ID numbers and distinctive details out of public descriptions. Give those details to the desk."
              : "The desk may ask about a detail only you would know, like a keychain, a sticker or what’s inside a pocket."}</p>
          </details>
        </section>
      </div>
      <div className="entry-art" role="img" aria-label="A red backpack left on a blue seat, with a star on its zipper" />
    </main>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
