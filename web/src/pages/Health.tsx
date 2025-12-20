import { useEffect, useState } from "react";
import { apiGet } from "../api/client";
import { endpoints } from "../api/endpoints";
import { Page } from "../components/Page";


export default function Health() {
  const [data, setData] = useState<unknown>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    apiGet(endpoints.health)
      .then(setData)
      .catch((e: Error) => setErr(e?.message ?? "Failed"));
  }, []);

  return (
    <Page title="Health">
      {err && <div style={{ color: "crimson" }}>{err}</div>}
      {!data && !err && <div>Loading...</div>}
      {data !== null && data !== undefined && (
        <pre style={{ border: "1px solid #eee", borderRadius: 10, padding: 12 }}>
          {JSON.stringify(data, null, 2)}
        </pre>
      )}

    </Page>
  );
}
