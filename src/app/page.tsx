import React from "react";
import { AppWorkspace } from "@/components/AppWorkspace";
import { fetchBounties, fetchStats, fetchSubmissions } from "@/lib/genlayer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let stats = null;
  let bounties: Awaited<ReturnType<typeof fetchBounties>> = [];
  let submissions: Awaited<ReturnType<typeof fetchSubmissions>> = [];

  try {
    const [s, b] = await Promise.all([fetchStats(), fetchBounties(0, 50)]);
    stats = s;
    bounties = b;
    if (b.length > 0) {
      submissions = await fetchSubmissions(b[0].id);
    }
  } catch {
    // Client side refresh remains available if upstream RPC is momentarily slow
  }

  return (
    <AppWorkspace
      initialStats={stats}
      initialBounties={bounties}
      initialSubmissions={submissions}
    />
  );
}
