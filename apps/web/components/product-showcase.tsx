"use client";

import { loadFixture } from "@kiw/website-schema/fixtures";
import { ArrowUp, Check, Monitor, Smartphone, Tablet } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { BrandMark } from "@/components/brand-mark";
import { ScaledSite } from "@/components/preview/scaled-site";

/**
 * Geneigte 3D-Produktansicht: zeigt den Arbeitsbereich mit einer echten, vom Renderer erzeugten (fiktiven) Beispielseite.
 * Beim Scrollen richtet sich das Fenster auf. Bei „Bewegung reduzieren“ bleibt es flach.
 */
export function ProductShowcase() {
  const card = useRef<HTMLDivElement>(null);
  const site = useMemo(() => loadFixture("handwerk"), []);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.transform = "none";
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 = Fenster taucht unten auf, 1 = Fenster steht im oberen Drittel
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.75)));
      const tilt = 26 * (1 - progress);
      const scale = 0.9 + 0.1 * progress;
      el.style.transform = `rotateX(${tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="relative mx-auto max-w-[1120px] [perspective:1400px]">
      {/* Lichtkegel unter dem Fenster */}
      <div
        aria-hidden
        className="-z-10 absolute inset-x-[8%] top-[18%] bottom-[-6%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(106_90_249/0.55),rgb(54_228_255/0.18)_55%,transparent)] blur-2xl"
      />
      <div
        ref={card}
        className="hairline-gradient origin-[50%_0%] overflow-hidden rounded-[22px] bg-[#0b0d18] shadow-[0_60px_120px_-40px_rgb(0_0_0/0.9),0_0_0_1px_rgb(255_255_255/0.06)] will-change-transform"
        style={{ transform: "rotateX(26deg) scale(0.9)" }}
      >
        {/* Kopfleiste */}
        <div className="flex items-center gap-3 border-white/[0.07] border-b px-4 py-3" aria-hidden>
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
          </span>
          <span className="hidden rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1 text-[11px] text-muted-foreground sm:inline">
            tischlerei-muster.example · Beispiel (fiktiv)
          </span>
          <span className="ml-auto flex items-center gap-1 rounded-full border border-white/[0.07] p-0.5 text-muted-foreground">
            <Smartphone className="size-6 p-1" />
            <Tablet className="size-6 p-1" />
            <Monitor className="size-6 rounded-full bg-white/10 p-1 text-foreground" />
          </span>
        </div>
        <div className="grid md:grid-cols-[300px_1fr]">
          {/* Assistent */}
          <div className="hidden flex-col gap-3 border-white/[0.07] border-r p-4 text-[12.5px] md:flex" aria-hidden>
            <div className="flex items-center gap-2 text-muted-foreground text-xs">
              <BrandMark className="size-4" /> Assistent
            </div>
            <ul className="space-y-1.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              {["Inhalte gelesen", "Plan freigegeben", "3 Seiten geschrieben", "Angaben abgeglichen"].map((t) => (
                <li key={t} className="flex items-center gap-2 text-muted-foreground">
                  <span className="grid size-4 place-items-center rounded-full bg-emerald-400/15 text-emerald-300">
                    <Check className="size-2.5" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <p className="ml-8 rounded-2xl rounded-br-md bg-brand-gradient px-3 py-2 text-white">
              Mach die Startseite wärmer und hebe die Öffnungszeiten hervor.
            </p>
            <p className="mr-4 rounded-2xl rounded-tl-md bg-white/[0.05] px-3 py-2 text-foreground/90">
              Erledigt: wärmere Holztöne, Öffnungszeiten direkt unter dem Einstieg.
            </p>
            <div className="mt-auto flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-muted-foreground">
              Was soll ich ändern?
              <span className="grid size-6 place-items-center rounded-full bg-brand-gradient text-white">
                <ArrowUp className="size-3.5" />
              </span>
            </div>
          </div>
          {/* Vorschau */}
          <div className="bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] p-3 [background-size:16px_16px] sm:p-5">
            <div className="aspect-[16/10] overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-black/5">
              <ScaledSite site={site} title="Beispielseite Tischlerei (fiktiv)" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
