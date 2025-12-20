import { useState } from "react";
import { apiPost } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { Page } from "../../components/Page";
import styles from "./OdooWebhookTester.module.css";

const defaultPayload = {
  event_type: "product.updated",
  model: "product.product",
  id: 123,
  data: { name: "Example", list_price: 10.0 },
};

export default function OdooWebhookTester() {
  const [text, setText] = useState(JSON.stringify(defaultPayload, null, 2));
  const [out, setOut] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function send() {
    setLoading(true);
    setErr(null);
    setOut(null);

    try {
      const payload = JSON.parse(text);
      const res = await apiPost<unknown>(endpoints.webhooks.odoo, payload);
      setOut(typeof res === "string" ? res : JSON.stringify(res, null, 2));
    } catch (e: unknown) {
      // if JSON.parse fails, it throws a SyntaxError -> show that
      setErr(e instanceof Error ? e.message : "Failed");
      setOut(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Page title="Odoo Webhook Tester">
      <div className={styles.container}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={14}
          placeholder="Enter JSON payload here"
          className={styles.textarea}
        />

        <div className={styles.buttonGroup}>
          <button
            onClick={send}
            disabled={loading}
            className={styles.button}
          >
            {loading ? "Sending…" : "POST /api/webhooks/odoo/"}
          </button>

          <button
            onClick={() => { setText(JSON.stringify(defaultPayload, null, 2)); setErr(null); setOut(null); }}
            className={styles.button}
          >
            Reset
          </button>
        </div>

        {err && <div className={styles.error}>{err}</div>}
        {out !== null && (
          <pre className={styles.output}>{out}</pre>
        )}
      </div>
    </Page>
  );
}
