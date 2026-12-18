import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { App } from "./App";
import "@fontsource-variable/cairo";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/visual.css";
import "./styles/customer.css";
import "./styles/orders.css";
import "./seo/seo.css";
document.documentElement.dataset.theme =
  localStorage.getItem("theme") ||
  (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient()}>
    <App />
  </QueryClientProvider>,
);
window.addEventListener("session-expired", () =>
  location.replace(
    "/login?next=" + encodeURIComponent(location.pathname + location.search),
  ),
);
