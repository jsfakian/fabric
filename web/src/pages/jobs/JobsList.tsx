import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import type { Job } from "../../api/types";
import { Page } from "../../components/Page";
import { Table, Td } from "../../components/Table";

export default function JobsList() {
  const [data, setData] = useState<Job[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    apiGet<Job[]>(endpoints.jobs.list)
      .then(setData)
      .catch((e: Error) => setErr(e?.message ?? "Failed"));
  }, []);

  return (
    <Page title="Jobs">
      {err && <div style={{ color: "crimson" }}>{err}</div>}
      {!data && !err && <div>Loading...</div>}
      {data && (
        <Table head={["ID", "Name", "Schedule", "Enabled", "Runs"]}>
          {data.map((j) => (
            <tr key={j.id}>
              <Td>{j.id}</Td>
              <Td>{j.name}</Td>
              <Td>{String(j.schedule ?? "-")}</Td>
              <Td>{String(j.enabled ?? "-")}</Td>
              <Td><Link to={`/jobs/${j.id}/runs`}>View runs</Link></Td>
            </tr>
          ))}
        </Table>
      )}
    </Page>
  );
}
