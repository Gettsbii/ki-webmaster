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
      <div className="rounded-[22px] bg-gradient-to-b from-primary/35 to-primary/5 p-[1.5px] shadow-[0_24px_60px_-28px_rgb(18_64_224/0.55)]">
        <div className="rounded-[20.5px] bg-background">
          <div className="flex items-center gap-3 border-b px-5 py-3.5">
            <Globe className="size-5 shrink-0 text-primary" aria-hidden />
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
            className="block w-full resize-none bg-transparent px-5 pt-4 pb-2 text-[16px] leading-relaxed outline-none placeholder:text-muted-foreground/80"
          />
          <div className="flex flex-wrap items-end justify-between gap-3 px-4 pb-4">
            <ul className="flex min-w-0 flex-1 flex-wrap gap-1.5" aria-label="Vorschläge">
              {SUGGESTIONS.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => addSuggestion(s)}
                    className="inline-flex items-center gap-1 rounded-full border bg-muted/60 px-2.5 py-1 text-[13px] text-muted-foreground transition hover:border-primary/40 hover:bg-secondary hover:text-foreground"
                  >
                    <Plus className="size-3" aria-hidden /> {s}
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary pr-2 pl-5 font-medium text-primary-foreground transition hover:bg-cobalt-deep disabled:opacity-70"
            >
              {pending ? "Wird geöffnet …" : "Webseite erstellen"}
              <span className="grid size-7 place-items-center rounded-full bg-white/20">
                <ArrowUp className="size-4 rotate-45" aria-hidden />
              </span>
            </button>
          </div>
        </div>
      </div>
      <p id={`${urlId}-error`} role="alert" className="mt-2 min-h-5 px-2 text-destructive text-sm">
        {error}
      </p>
    </form>
  );
}
