"use client";

import { renderPreviewDocument } from "@kiw/website-renderer";
import type { SiteModel } from "@kiw/website-schema";
import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Zeigt die vom Renderer erzeugte Webseite in einem abgeschotteten iframe (ohne Skripte).
 * Dieselbe Rendering-Funktion erzeugt später den Export (ADR-003).
 * Links innerhalb der Seite wechseln die Vorschauseite; externe Links werden in der Vorschau nicht geöffnet.
 */
export function SiteFrame({
  site,
  pageId,
  onNavigate,
  title = "Vorschau der Webseite",
  className,
  interactive = true,
}: {
  site: SiteModel;
  pageId?: string | undefined;
  onNavigate?: (pageId: string) => void;
  title?: string;
  className?: string;
  interactive?: boolean;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const scroll = useRef<{ pageId: string | undefined; y: number }>({ pageId: undefined, y: 0 });
  const html = useMemo(
    () => renderPreviewDocument(site, pageId ?? site.pages[0]?.id ?? "", { mode: "preview" }),
    [site, pageId],
  );
  const navigate = useRef(onNavigate);
  navigate.current = onNavigate;

  // Scrollposition merken, damit Bearbeitungen die Vorschau nicht nach oben springen lassen.
  useEffect(() => {
    const win = frame.current?.contentWindow;
    return () => {
      scroll.current = { pageId, y: win?.scrollY ?? 0 };
    };
  }, [pageId]);

  function onLoad() {
    const doc = frame.current?.contentDocument;
    const win = frame.current?.contentWindow;
    if (!doc || !win) return;
    if (scroll.current.pageId === pageId && scroll.current.y > 0) win.scrollTo(0, scroll.current.y);
    win.addEventListener("scroll", () => {
      scroll.current = { pageId, y: win.scrollY };
    });
    doc.addEventListener("click", (event) => {
      const link = (event.target as Element | null)?.closest?.("a");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      if (href.startsWith("#")) return;
      event.preventDefault();
      const target = link.getAttribute("data-page-id");
      if (target && interactive) {
        scroll.current = { pageId: target, y: 0 };
        navigate.current?.(target);
      }
    });
  }

  return (
    <iframe
      ref={frame}
      title={title}
      srcDoc={html}
      // Ohne allow-scripts: die erzeugte Seite enthält keine Skripte. allow-same-origin nur, damit die App Klicks abfangen kann.
      sandbox="allow-same-origin"
      onLoad={onLoad}
      className={cn("block h-full w-full border-0 bg-white", className)}
    />
  );
}
