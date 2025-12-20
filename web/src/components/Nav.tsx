import { NavLink } from "react-router-dom";

function Item({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        display: "block",
        padding: "8px 10px",
        borderRadius: 8,
        textDecoration: "none",
        color: "inherit",
        background: isActive ? "#f3f3f3" : "transparent",
      })}
    >
      {label}
    </NavLink>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 12, opacity: 0.7, margin: "10px 8px 6px" }}>{title}</div>
      <div style={{ display: "grid", gap: 6 }}>{children}</div>
    </div>
  );
}

export function Nav() {
  return (
    <nav>
      <Section title="System">
        <Item to="/health" label="Health" />
      </Section>

      <Section title="Odoo">
        <Item to="/odoo/products" label="Products" />
        <Item to="/odoo/partners" label="Partners" />
      </Section>

      <Section title="Sync">
        <Item to="/sync" label="Run manual sync" />
      </Section>

      <Section title="Webhooks">
        <Item to="/webhooks/odoo" label="Odoo webhook tester" />
      </Section>
    </nav>
  );
}
