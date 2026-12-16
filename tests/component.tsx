// Isolated layout only. No session or API fixtures.
import React from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Shell } from "../src/layouts/Shell";
import { Catalog } from "../src/pages/Catalog";
import "@fontsource-variable/cairo";
import "../src/styles/base.css";
import "../src/styles/layout.css";
import "../src/styles/visual.css";
document.documentElement.dataset.theme = matchMedia(
  "(prefers-color-scheme: dark)",
).matches
  ? "dark"
  : "light";
createRoot(document.querySelector("#root")!).render(
  <QueryClientProvider client={new QueryClient()}>
    <Shell user={{}}>
      <Catalog user={{}} />
    </Shell>
  </QueryClientProvider>,
);
