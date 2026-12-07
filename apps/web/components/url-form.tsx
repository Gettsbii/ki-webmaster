"use client";

import { ArrowRight, Globe } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { normalizeWebsiteUrl } from "@/lib/website-url";

export function UrlForm({ className, autoFocus = false }: { className?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const id = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = normalizeWebsiteUrl(value);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    setPending(true);
    router.push(`/arbeitsbereich?url=${encodeURIComponent(result.url)}`);
  }

  return (
    <form onSubmit={onSubmit} noValidate className={cn("w-full max-w-xl", className)}>
      <label htmlFor={id} className="sr-only">
        Adresse Ihrer bestehenden Webseite
      </label>
      <div className="flex flex-col gap-2 rounded-2xl border bg-background p-2 shadow-lg shadow-primary/5 sm:flex-row">
        <div className="relative flex-1">
          <Globe className="-translate-y-1/2 absolute top-1/2 left-3 size-4 text-muted-foreground" aria-hidden />
          <Input
            id={id}
            name="url"
            inputMode="url"
            autoComplete="url"
            autoFocus={autoFocus}
            placeholder="www.ihre-webseite.de"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            aria-invalid={error !== null}
            aria-describedby={error ? `${id}-error` : undefined}
            className="h-11 border-0 pl-9 text-base shadow-none focus-visible:ring-0"
          />
        </div>
        <Button type="submit" size="lg" className="h-11" disabled={pending}>
          {pending ? "Wird geöffnet …" : "Entwurf erstellen"}
          <ArrowRight aria-hidden />
        </Button>
      </div>
      <p id={`${id}-error`} role="alert" className="mt-2 min-h-5 text-destructive text-sm">
        {error}
      </p>
    </form>
  );
}
