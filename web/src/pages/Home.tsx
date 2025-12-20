import { Page } from "../components/Page";

export default function Home() {
  return (
    <Page title="Home">
      <div style={{ border: "1px solid #eee", borderRadius: 10, padding: 14 }}>
        <div style={{ fontWeight: 600, marginBottom: 6 }}>What is this?</div>
        <div style={{ opacity: 0.8 }}>
          Admin UI for bridge endpoints: Odoo sync, webhooks, scheduled jobs.
        </div>
      </div>
    </Page>
  );
}
