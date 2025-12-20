import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { apiGet } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import type { JobRun } from "../../api/types";
import { Page } from "../../components/Page";
import { Table, Td } from "../../components/Table";

export default function JobRunsList() {
  const { id } = useParams();
  const [data, setData] = useState<JobRun[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    apiGet<JobRun[]>(endpoints.jobs.runs(id))
      .then(setData)
      .catch((e: Error) => setErr(e?.message ?? "Failed"));
  }, [id]);

  return (
    <Page title={`Job #${id} · Runs`} actions={<Link to="/jobs">Back</Link>}>
      {err && <div style={{ color: "crimson" }}>{err}</div>}
      {!data && !err && <div>Loading...</div>}
      {data && (
        <Table head={["Run ID", "Status", "Started", "Finished"]}>
          {data.map((r) => (
            <tr key={r.id}>
              <Td>{r.id}</Td>
              <Td>{r.status}</Td>
              <Td>{r.started_at ?? "-"}</Td>
              <Td>{r.finished_at ?? "-"}</Td>
            </tr>
          ))}
        </Table>
      )}
    </Page>
  );
}
