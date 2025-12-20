import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "./components/AppShell";

import NotFound from "./pages/NotFound";
import Health from "./pages/Health";

import ProductsList from "./pages/odoo/ProductsList";
import PartnersList from "./pages/odoo/PartnersList";

import ManualSync from "./pages/odoo/Sync";
import OdooWebhookTester from "./pages/webhooks/OdooWebhookTester";

function Shell({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

export const router = createBrowserRouter([
  { path: "/", element: <Shell><Health /></Shell> },          // make / default to health
  { path: "/health", element: <Shell><Health /></Shell> },

  { path: "/odoo/products", element: <Shell><ProductsList /></Shell> },
  { path: "/odoo/partners", element: <Shell><PartnersList /></Shell> },

  { path: "/sync", element: <Shell><ManualSync /></Shell> },

  { path: "/webhooks/odoo", element: <Shell><OdooWebhookTester /></Shell> },

  { path: "*", element: <Shell><NotFound /></Shell> },
]);
