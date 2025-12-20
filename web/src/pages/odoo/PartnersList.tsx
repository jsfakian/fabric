import { useEffect, useState } from "react";
import { apiGet } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { Page } from "../../components/Page";
import { Table, Td } from "../../components/Table";

interface Partner {
  id?: string | number;
  [key: string]: unknown;
}

export default function PartnersList() {
  const [data, setData] = useState<Partner[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    apiGet<Partner[]>(endpoints.odoo.partners)
      .then(setData)
      .catch((e: Error) => setErr(e?.message ?? "Failed"));
  }, []);

  return (
    <Page title="Odoo · Partners">
      {err && <div style={{ color: "crimson" }}>{err}</div>}
      {!data && !err && <div>Loading...</div>}
      {data && (
        <Table head={["#", "JSON"]}>
          {data.map((p, i) => (
            <tr key={p?.id ?? i}>
              <Td>{p?.id ?? i + 1}</Td>
              <Td>
                <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                  {JSON.stringify(p, null, 2)}
                </pre>
              </Td>
            </tr>
          ))}
        </Table>
      )}
    </Page>
  );
}
