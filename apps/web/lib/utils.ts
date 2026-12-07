import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Verbindet Klassennamen und löst Tailwind-Konflikte auf (letzte Angabe gewinnt). */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
