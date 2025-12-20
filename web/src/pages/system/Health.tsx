import { useEffect, useState } from "react";
import { apiGet } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import type { Health } from "../../api/types";
import { Page } from "../../components/Page";

export default function HealthPage() {
  const [data, setData] = useState<Health | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    apiGet<Health>(endpoints.system.health)
      .then(setData)
      .catch((e: Error) => setErr(e?.message ?? "Failed"));
  }, []);

  return (
    <Page title="System · Health">
      {err && <div style={{ color: "crimson" }}>{err}</div>}
      {!data && !err && <div>Loading...</div>}
      {data && (
        <pre style={{ border: "1px solid #eee", borderRadius: 10, padding: 12 }}>
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </Page>
  );
}
