import type { Fact, SiteModel } from "@kiw/website-schema";

/** Sammelt verständliche Hinweise zu fehlenden oder zu prüfenden Faktenangaben (ohne Rechtstexte – die meldet validateSite). */
export function collectFactHints(site: SiteModel): string[] {
  const hints: string[] = [];
  const check = (fact: Fact<unknown> | undefined, label: string) => {
    if (!fact) return;
    if (fact.value === null) hints.push(`${label} fehlt`);
    else if (fact.needsReview) hints.push(`${label} bitte prüfen`);
  };
  const b = site.business;
  check(b.name, "Name");
  check(b.email, "E-Mail-Adresse");
  check(b.phone, "Telefonnummer");
  check(b.address, "Adresse");
  check(b.openingHours, "Öffnungszeiten");
  for (const page of site.pages) {
    for (const section of page.sections) {
      if (section.type === "events") {
        for (const item of section.items) {
          const name = item.title.value ?? "Termin";
          check(item.date, `Datum bei „${name}“`);
          check(item.location, `Ort bei „${name}“`);
        }
      }
      if (section.type === "team") {
        for (const item of section.items) {
          check(item.name, "Name eines Teammitglieds");
          check(item.role, `Funktion bei „${item.name.value ?? "Teammitglied"}“`);
        }
      }
      if (section.type === "gigs") {
        for (const item of section.items) check(item.venue, "Ort eines Auftritts");
      }
    }
  }
  return hints;
}
