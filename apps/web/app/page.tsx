import { TravelWall } from "@/components/travel-wall";
import { getWorld } from "@/lib/world";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const [world, params] = await Promise.all([getWorld(), searchParams]);
  return <TravelWall world={world} initialCitySlug={params.city} />;
}
