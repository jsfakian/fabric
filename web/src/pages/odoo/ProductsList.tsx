import { useEffect, useState } from "react";
import { apiGet } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import { Page } from "../../components/Page";
import { Table, Td } from "../../components/Table";

type Product = {
  id?: string | number;
  [key: string]: unknown;
}; // keep flexible until you stabilize response schema

export default function ProductsList() {
  const [data, setData] = useState<Product[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    apiGet<Product[]>(endpoints.odoo.products)
      .then(setData)
      .catch((e: unknown) => setErr(e instanceof Error ? e.message : "Failed"));
  }, []);

  return (
    <Page title="Odoo · Products">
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
