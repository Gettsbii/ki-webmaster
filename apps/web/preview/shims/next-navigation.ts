// Ersatz für next/navigation in der statischen Vorschau (siehe preview/hash-router.ts).
import { navigate } from "../hash-router";

export function useRouter() {
  return { push: navigate, replace: navigate, back: () => window.history.back(), refresh: () => {} };
}
