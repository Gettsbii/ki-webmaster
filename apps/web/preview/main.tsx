/**
 * Einstieg der statischen Vorschau: dieselben Seiten und Komponenten wie die Next.js-App,
 * aber als eine einzige Seite mit Hash-Navigation, damit sie ohne Server (z. B. als Claude-Artefakt) läuft.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import NotFound from "@/app/not-found";
import HomePage from "@/app/page";
import ProjectsPage from "@/app/projekte/page";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WorkspaceEntry } from "@/components/workspace/workspace-entry";
import "@/app/globals.css";
import { useRoute } from "./hash-router";

function Page() {
  const route = useRoute();
  switch (route.path) {
    case "/":
      return <HomePage />;
    case "/projekte":
      return <ProjectsPage />;
    case "/arbeitsbereich": {
      const url = route.query.get("url") ?? "";
      const example = route.query.get("beispiel") ?? undefined;
      const wish = route.query.get("wunsch") ?? undefined;
      return <WorkspaceEntry key={`${url}|${example}`} url={url} example={example} wish={wish} />;
    }
    default:
      return <NotFound />;
  }
}

function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="inhalt" className="flex-1">
        <Page />
      </main>
      <SiteFooter />
    </div>
  );
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
