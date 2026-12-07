"use client";

import type { SiteModel } from "@kiw/website-schema";
import { useEffect, useRef, useState } from "react";
import { SiteFrame } from "./site-frame";

/** Zeigt eine erzeugte Seite in Desktopbreite, verkleinert auf die Breite des Containers. */
export function ScaledSite({
  site,
  viewportWidth = 1280,
  title,
}: {
  site: SiteModel;
  viewportWidth?: number;
  title: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const scale = size.w > 0 ? size.w / viewportWidth : 0;
  return (
    <div ref={box} className="relative h-full w-full overflow-hidden">
      {scale > 0 && (
        <div
          className="pointer-events-none absolute top-0 left-0 origin-top-left"
          style={{ width: viewportWidth, height: size.h / scale, transform: `scale(${scale})` }}
          inert
        >
          <SiteFrame site={site} interactive={false} title={title} />
        </div>
      )}
    </div>
  );
}
