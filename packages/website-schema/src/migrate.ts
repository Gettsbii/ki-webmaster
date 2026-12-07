import { CURRENT_SCHEMA_VERSION } from "./site";
import { type SiteValidationResult, validateSite } from "./validate";

/**
 * Bringt ein gespeichertes Modell auf die aktuelle Schemaversion und validiert es.
 * Bisher existiert nur Version 1; künftige Migrationen `vN -> vN+1` werden hier verkettet.
 */
export function migrateSite(input: unknown): SiteValidationResult {
  const version =
    typeof input === "object" && input !== null ? (input as { schemaVersion?: unknown }).schemaVersion : undefined;
  if (version !== CURRENT_SCHEMA_VERSION) {
    return {
      ok: false,
      errors: [
        {
          code: "UNSUPPORTED_SCHEMA_VERSION",
          message: `Schemaversion ${String(version)} wird nicht unterstützt (aktuell: ${CURRENT_SCHEMA_VERSION})`,
          path: ["schemaVersion"],
        },
      ],
      warnings: [],
    };
  }
  return validateSite(input);
}
