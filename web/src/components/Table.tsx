import type { ReactNode } from "react";

export function Table({
  head,
  children,
}: {
  head: string[];
  children: ReactNode;
}) {
  return (
    <div style={{ border: "1px solid #eee", borderRadius: 10, overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead style={{ background: "#fafafa" }}>
          <tr>
            {head.map((h) => (
              <th key={h} style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #eee", fontWeight: 600 }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children }: { children: ReactNode }) {
  return <td style={{ padding: 10, borderBottom: "1px solid #f0f0f0" }}>{children}</td>;
}
