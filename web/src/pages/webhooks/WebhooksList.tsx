import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet, apiPost } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import type { WebhookEvent } from "../../api/types";
import { Page } from "../../components/Page";
import { Table, Td } from "../../components/Table";

export default function WebhooksList() {
  const [data, setData] = useState<WebhookEvent[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    setErr(null);
    try {
      setData(await apiGet<WebhookEvent[]>(endpoints.webhooks.list));
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed");
    }
  }

  useEffect(() => { 
    (async () => { await load(); })();
  }, []);

  return (
    <Page
      title="Webhooks · Events"
      actions={
        <button onClick={load} style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #ddd", background: "white" }}>
          Refresh
        </button>
      }
    >
      {err && <div style={{ color: "crimson" }}>{err}</div>}
      {!data && !err && <div>Loading...</div>}
      {data && (
        <Table head={["ID", "Provider", "Type", "Status", "Created"]}>
          {data.map((e) => (
            <tr key={e.id}>
              <Td><Link to={`/webhooks/${e.id}`}>{e.id}</Link></Td>
              <Td>{e.provider}</Td>
              <Td>{e.event_type}</Td>
              <Td>{e.status}</Td>
              <Td>{e.created_at ?? "-"}</Td>
            </tr>
          ))}
        </Table>
      )}

      <div style={{ height: 12 }} />
      <button
        onClick={() => apiPost(endpoints.webhooks.retryUnprocessed).then(load).catch((e:unknown)=>setErr(e instanceof Error ? e.message : "Failed"))}
        style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd", background: "white" }}
      >
        Retry unprocessed
      </button>
    </Page>
  );
}
