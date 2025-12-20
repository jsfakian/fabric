import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { apiGet } from "../../api/client";
import { endpoints } from "../../api/endpoints";
import type { Product } from "../../api/types";
import { Page } from "../../components/Page";

export default function ProductDetail() {
  const { id } = useParams();
  const [data, setData] = useState<Product | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    apiGet<Product>(endpoints.odoo.productById(id))
      .then(setData)
      .catch((e) => setErr(e?.message ?? "Failed"));
  }, [id]);

  return (
    <Page title={`Product #${id}`} actions={<Link to="/odoo/products">Back</Link>}>
      {err && <div style={{ color: "crimson" }}>{err}</div>}
      {!data && !err && <div>Loading...</div>}
      {data && (
        <pre style={{ border: "1px solid #eee", borderRadius: 10, padding: 12, overflow: "auto" }}>
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </Page>
  );
}
