import { V4CommandHub } from "@/components/v4/V4CommandHub";
import { createWukongDataSeed } from "@/lib/config/v4CommandHub";
import { loadWukongData } from "@/lib/data/loadWukongData";

export default async function Home() {
  const { dashboardData } = await loadWukongData();
  const wukongSeed = createWukongDataSeed(dashboardData);

  return <V4CommandHub wukongSeed={wukongSeed} />;
}
