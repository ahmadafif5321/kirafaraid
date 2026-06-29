import { getSadaqahStats, getRecentPledges } from "../../../../lib/sadaqah/store";

export async function GET() {
  const [stats, recent] = await Promise.all([
    getSadaqahStats(),
    getRecentPledges(10),
  ]);
  return Response.json({ stats, recent });
}
