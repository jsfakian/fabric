import type { ReactNode } from "react";

export function Page({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>{title}</h1>
        <div>{actions}</div>
      </div>
      <div style={{ height: 12 }} />
      {children}
    </div>
  );
}
