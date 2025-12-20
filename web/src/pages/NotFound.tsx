import { Page } from "../components/Page";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <Page title="Not found">
      <div>Page not found. <Link to="/">Go home</Link></div>
    </Page>
  );
}
