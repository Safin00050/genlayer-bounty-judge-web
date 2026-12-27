import { createClient } from "genlayer-js";
import { studionet } from "genlayer-js/chains";

const CONTRACT_ADDRESS = "0x42cbe8f3e10894cb36C2eA76bD36FCDd94395Aa7";

const client = createClient({
  chain: studionet,
  endpoint: "https://studio.genlayer.com/api",
});

const stats = await client.readContract({
  address: CONTRACT_ADDRESS,
  functionName: "get_stats",
  args: [],
});

const bounties = await client.readContract({
  address: CONTRACT_ADDRESS,
  functionName: "list_bounties",
  args: [0, 50],
});

if (!stats || Number(stats.total_bounties) < 1) {
  throw new Error("Expected at least 1 live bounty from get_stats()");
}
if (!Array.isArray(bounties) || bounties.length < 1) {
  throw new Error("Expected live bounties array from list_bounties()");
}

const subs0 = await client.readContract({
  address: CONTRACT_ADDRESS,
  functionName: "list_submissions",
  args: [0],
});

console.log("LIVE STUDIONET READ TEST PASSED:");
console.log("  total_bounties:", stats.total_bounties);
console.log("  awarded_bounties:", stats.awarded_bounties);
console.log("  open_bounties:", stats.open_bounties);
console.log("  cancelled_bounties:", stats.cancelled_bounties);
console.log("  total_submissions:", stats.total_submissions);
console.log("  bounty 0 submissions:", Array.isArray(subs0) ? subs0.length : 0);
