import { useState } from "react";

import { apiPost } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { Page } from "../../components/Page";
import styles from "./Sync.module.css";

function hasMessage(value: unknown): value is { message: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof (value as Record<string, unknown>).message === "string"
  );
}

function hasDetails(value: unknown): value is { details: unknown } {
  return (
    typeof value === "object" &&
    value !== null &&
    "details" in value
  );
}


function Btn({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      style={{
        padding: "10px 12px",
        borderRadius: 10,
        border: "1px solid #ddd",
        background: disabled ? "#f5f5f5" : "white",
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {label}
    </button>
  );
}

export default function ManualSync() {
  const [loading, setLoading] = useState(false);
  const [out, setOut] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function run(url: string) {
    setLoading(true);
    setErr(null);
    setOut(null);
    try {
      const res = await apiPost<unknown>(url);
      setOut(typeof res === "string" ? res : JSON.stringify(res, null, 2));
    } catch (e: unknown) {
      const error = e instanceof Error ? e : new Error(String(e));
      setErr(error?.message ?? "Failed");
      setOut(
        hasDetails(e)
          ? JSON.stringify(e.details, null, 2)
          : typeof e === "string"
            ? e
            : hasMessage(e)
              ? e.message
              : JSON.stringify(e, null, 2)
      );

      setLoading(false);
    }
  }

  return (
    <Page title="Manual Sync">
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Btn disabled={loading} label={loading ? "Running…" : "Sync partners"} onClick={() => run(endpoints.sync.partners)} />
        <Btn disabled={loading} label={loading ? "Running…" : "Sync products"} onClick={() => run(endpoints.sync.products)} />
        <Btn disabled={loading} label={loading ? "Running…" : "Reconcile"} onClick={() => run(endpoints.sync.reconcile)} />
      </div>

      <div style={{ height: 14 }} />
      {err && <div className={styles.error}>{err}</div>}
      {out !== null && (
      <pre className={styles.output}>
        {out}
      </pre>
    )}

    </Page>
  );
}
