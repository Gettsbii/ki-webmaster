import type { Metadata } from "next";
import { WorkspaceEntry } from "@/components/workspace/workspace-entry";

export const metadata: Metadata = { title: "Arbeitsbereich" };

export default async function WorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string | string[]; beispiel?: string | string[]; wunsch?: string | string[] }>;
}) {
  const { url, beispiel, wunsch } = await searchParams;
  return (
    <WorkspaceEntry
      url={typeof url === "string" ? url : ""}
      example={typeof beispiel === "string" ? beispiel : undefined}
      wish={typeof wunsch === "string" ? wunsch : undefined}
    />
  );
}
