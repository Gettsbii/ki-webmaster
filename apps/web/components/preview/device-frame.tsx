"use client";

import { Monitor, Smartphone, Tablet } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Device = "mobile" | "tablet" | "desktop";

const DEVICES: { id: Device; label: string; width: string; icon: typeof Monitor }[] = [
  { id: "mobile", label: "Mobil", width: "390px", icon: Smartphone },
  { id: "tablet", label: "Tablet", width: "768px", icon: Tablet },
  { id: "desktop", label: "Desktop", width: "100%", icon: Monitor },
];

export function DeviceSwitcher({ value, onChange }: { value: Device; onChange: (d: Device) => void }) {
  return (
    <fieldset className="inline-flex rounded-lg border bg-background p-0.5">
      <legend className="sr-only">Vorschaugröße</legend>
      {DEVICES.map(({ id, label, icon: Icon }) => (
        <label
          key={id}
          className={cn(
            "flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
            value === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <input
            type="radio"
            name="device"
            value={id}
            checked={value === id}
            onChange={() => onChange(id)}
            className="sr-only"
          />
          <Icon className="size-4" aria-hidden />
          <span className="hidden md:inline">{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Browserrahmen mit fester Breite je Gerät. Inhalt scrollt innerhalb des Rahmens. */
export function DeviceFrame({ device, address, children }: { device: Device; address: string; children: ReactNode }) {
  const width = DEVICES.find((d) => d.id === device)?.width ?? "100%";
  return (
    <div
      className="mx-auto flex h-full max-w-full flex-col overflow-hidden rounded-xl border bg-background shadow-xl transition-[width] duration-300"
      style={{ width }}
    >
      <div className="flex items-center gap-2 border-b bg-muted/60 px-3 py-2">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-red-400" />
          <span className="size-2.5 rounded-full bg-amber-400" />
          <span className="size-2.5 rounded-full bg-emerald-400" />
        </span>
        <span className="mx-auto truncate rounded-md bg-background px-3 py-0.5 text-muted-foreground text-xs">
          {address}
        </span>
      </div>
      <div className="flex-1 overflow-auto">{children}</div>
    </div>
  );
}
