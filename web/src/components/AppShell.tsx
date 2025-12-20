import type { ReactNode } from "react";
import { Nav } from "./Nav";

export function AppShell({ children }: { children: ReactNode }) {
    return (
        <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", minHeight: "100vh" }}>
            <aside style={{ borderRight: "1px solid #eee", padding: 16 }}>
                <div style={{ fontWeight: 700, marginBottom: 12 }}>mycrm</div>
                <Nav />
            </aside>
            <main style={{ padding: 24 }}>{children}</main>
        </div>
    );
}
