"use client";

import { useEffect, useState } from "react";

type Variant = "A" | "B";

export default function Page() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [reason, setReason] = useState("");
  const [accepted, setAccepted] = useState<boolean | null>(null);
  const [variant, setVariant] = useState<Variant | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 1) Fetch deterministic A/B from server on first mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/ab-assign", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to assign variant");
        const data = (await res.json()) as { variant: Variant };
        if (!cancelled) setVariant(data.variant);
      } catch (e: any) {
        if (!cancelled) setError(e.message ?? "Unable to fetch variant");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // 2) UI
  if (loading) {
    return (
      <main className="max-w-lg mx-auto p-6">
        <p className="text-sm text-gray-500">Loading…</p>
      </main>
    );
  }

  if (error || !variant) {
    return (
      <main className="max-w-lg mx-auto p-6">
        <p className="text-sm text-red-600">Error: {error ?? "Unknown error"}</p>
      </main>
    );
  }

  async function confirm() {
    setSaving(true);
    setError(null);
    try {
      // Mark subscription as pending cancellation
      const subRes = await fetch("/api/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "pending_cancellation" }),
      });
      if (!subRes.ok) throw new Error("Failed to update subscription");

      // Save cancellation record
      const cancelRes = await fetch("/api/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason,
          variant,                 // server-provided "A" | "B"
          accepted,                // true if downsell accepted
        }),
      });
      if (!cancelRes.ok) throw new Error("Failed to save cancellation");

      alert("Saved! ✅");
    } catch (e: any) {
      setError(e.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="max-w-lg mx-auto p-6 space-y-6">
      <h1 className="text-xl font-bold">Cancel Subscription</h1>

      {/* Step 1: Reason */}
      {step === 1 && (
        <section className="space-y-3">
          <h2 className="text-lg font-medium">Why are you leaving?</h2>
          <select
            className="w-full border rounded p-2"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          >
            <option value="">Select reason…</option>
            <option value="too_expensive">Too expensive</option>
            <option value="not_using_enough">Not using enough</option>
            <option value="temporary_break">Temporary break</option>
            <option value="technical_issues">Technical issues</option>
          </select>

          <div className="flex gap-2">
            <button
              className="border rounded px-4 py-2 bg-gray-900 text-white disabled:opacity-50"
              onClick={() => setStep(2)}
              disabled={!reason}
            >
              Continue
            </button>
          </div>
        </section>
      )}

      {/* Step 2: Downsell offer (A/B from server) */}
      {step === 2 && (
        <section className="space-y-3">
          <h2 className="text-lg font-medium">Special offer</h2>
          <p className="text-sm">
            {variant === "A" ? "Drop from $25 → $15" : "Drop from $29 → $19"}
          </p>
          <div className="flex gap-2">
            <button
              className="border rounded px-4 py-2"
              onClick={() => {
                setAccepted(true);
                setStep(3);
              }}
            >
              Accept offer
            </button>
            <button
              className="border rounded px-4 py-2"
              onClick={() => {
                setAccepted(false);
                setStep(3);
              }}
            >
              Continue to cancel
            </button>
          </div>
        </section>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <section className="space-y-3">
          <h2 className="text-lg font-medium">Confirm</h2>
          <p className="text-sm text-gray-600">
            Reason: <span className="font-medium">{reason || "—"}</span> · Offer accepted:{" "}
            <span className="font-medium">
              {accepted === null ? "—" : accepted ? "Yes" : "No"}
            </span>{" "}
            · Variant: <span className="font-medium">{variant}</span>
          </p>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            className="border rounded px-4 py-2 bg-red-600 text-white disabled:opacity-50"
            onClick={confirm}
            disabled={saving}
          >
            {saving ? "Saving…" : "Confirm"}
          </button>
        </section>
      )}
    </main>
  );
}