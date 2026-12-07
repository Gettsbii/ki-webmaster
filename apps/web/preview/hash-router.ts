/**
 * Hash-Router für die statische Vorschau (Claude-Artefakt).
 * Das Artefakt läuft in einem Rahmen ohne Server; dort funktionieren nur Sprünge im #-Teil der Adresse.
 * App-Pfade wie "/projekte" oder "/arbeitsbereich?url=…" werden deshalb als "#/projekte" usw. abgebildet.
 * Reine Ankerlinks ("/#ablauf") springen auf der Startseite zum Abschnitt.
 */
import { useSyncExternalStore } from "react";

export type PreviewRoute = { path: string; query: URLSearchParams; anchor: string | null };

const listeners = new Set<() => void>();
let current = parse(typeof window === "undefined" ? "" : window.location.hash);

function parse(hash: string): PreviewRoute {
  const raw = hash.replace(/^#/, "");
  if (!raw.startsWith("/")) return { path: "/", query: new URLSearchParams(), anchor: raw || null };
  const [path = "/", search = ""] = raw.split("?");
  return { path, query: new URLSearchParams(search), anchor: null };
}

function emit() {
  for (const listener of listeners) listener();
}

if (typeof window !== "undefined") {
  window.addEventListener("hashchange", () => {
    current = parse(window.location.hash);
    emit();
  });
}

function scrollToAnchor(anchor: string | null) {
  requestAnimationFrame(() => {
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0 });
  });
}

/** Wandelt einen App-Pfad in den passenden #-Teil um. */
export function toHash(href: string): string {
  if (href.startsWith("#")) return href;
  const [pathAndQuery = "/", anchor] = href.split("#");
  if (pathAndQuery === "/" || pathAndQuery === "") return anchor ? `#${anchor}` : "#/";
  return `#${pathAndQuery}`;
}

export function navigate(href: string) {
  const hash = toHash(href);
  const next = parse(hash);
  if (window.location.hash !== hash) window.location.hash = hash;
  current = next;
  emit();
  scrollToAnchor(next.anchor);
}

export function useRoute(): PreviewRoute {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
  );
}
