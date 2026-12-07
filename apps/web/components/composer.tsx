"use client";

import { ArrowUp, Globe, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState } from "react";
import { cn } from "@/lib/utils";
import { normalizeWebsiteUrl } from "@/lib/website-url";

const SUGGESTIONS = [
  "Modern und aufgeräumt",
  "Termine groß herausstellen",
  "Warm und persönlich",
  "Für Handy optimiert",
  "Kontakt auf jeder Seite",
  "Dunkles, edles Design",
];

/** Großes Eingabefeld der Startseite: Adresse der alten Webseite plus optionale Wünsche. */
export function Composer({ className }: { className?: string }) {
  const router = useRouter();
  const urlId = useId();
  const wishId = useId();
  const [url, setUrl] = useState("");
  const [wish, setWish] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = normalizeWebsiteUrl(url);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    setPending(true);
    const params = new URLSearchParams({ url: result.url });
    if (wish.trim()) params.set("wunsch", wish.trim().slice(0, 1000));
    router.push(`/arbeitsbereich?${params.toString()}`);
  }

  function addSuggestion(text: string) {
    setWish((current) =>
      current.includes(text) ? current : current ? `${current.replace(/[.\s]*$/, "")}. ${text}` : text,
    );
  }

  return (
    <form onSubmit={submit} noValidate className={cn("w-full", className)}>
      <div className="glow-ring rounded-[24px]">
        <div className="glow-ring-spinner" aria-hidden />
        <div className="rounded-[23px] bg-[#0b0d18] text-left backdrop-blur-xl">
          <div className="flex items-center gap-3 border-white/[0.07] border-b px-5 py-4">
            <Globe className="size-5 shrink-0 text-[#a99dff]" aria-hidden />
            <label htmlFor={urlId} className="sr-only">
              Adresse Ihrer bestehenden Webseite
            </label>
            <input
              id={urlId}
              name="url"
              inputMode="url"
              autoComplete="url"
              placeholder="www.ihre-alte-webseite.de"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              aria-invalid={error !== null}
              aria-describedby={error ? `${urlId}-error` : undefined}
              className="h-9 w-full bg-transparent font-medium text-[17px] outline-none placeholder:font-normal placeholder:text-muted-foreground/80"
            />
          </div>
          <label htmlFor={wishId} className="sr-only">
            Ihre Wünsche für die neue Webseite (optional)
          </label>
          <textarea
            id={wishId}
            value={wish}
            onChange={(e) => setWish(e.target.value.slice(0, 1000))}
            rows={3}
            placeholder="Was soll die neue Seite besser machen? Zum Beispiel: mehr Platz für Termine, ruhigere Farben, ein Bereich für Sponsoren …"
            className="block w-full resize-none bg-transparent px-5 pt-4 pb-2 text-[15.5px] leading-relaxed outline-none placeholder:text-muted-foreground/70"
          />
          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-end sm:justify-between">
            <ul className="flex min-w-0 flex-1 flex-wrap gap-1.5" aria-label="Vorschläge">
              {SUGGESTIONS.map((s, i) => (
                <li key={s} className={i > 2 ? "hidden sm:block" : undefined}>
                  <button
                    type="button"
                    onClick={() => addSuggestion(s)}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[12.5px] text-muted-foreground transition hover:border-[#8b7dff]/50 hover:bg-[#8b7dff]/10 hover:text-foreground"
                  >
                    <Plus className="size-3" aria-hidden /> {s}
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="submit"
              disabled={pending}
              className="bg-brand-gradient inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full pr-2 pl-5 font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_10px_30px_-10px_rgb(106_90_249/0.9)] transition hover:brightness-110 disabled:opacity-70"
            >
              {pending ? "Wird geöffnet …" : "Webseite erstellen"}
              <span className="grid size-7 place-items-center rounded-full bg-white/20">
                <ArrowUp className="size-4 rotate-45" aria-hidden />
              </span>
            </button>
          </div>
        </div>
      </div>
      <p id={`${urlId}-error`} role="alert" className="mt-2 min-h-5 px-2 text-left text-destructive text-sm">
        {error}
      </p>
    </form>
  );
}
