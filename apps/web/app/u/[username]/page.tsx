import { notFound } from "next/navigation";
import { TravelWall } from "@/components/travel-wall";
import { getPublicWorld } from "@/lib/public-world";

export default async function PublicWorldPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ city?: string }>;
}) {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  const world = await getPublicWorld(username);
  if (!world) notFound();
  return <TravelWall world={world} initialCitySlug={query.city} editable={false} />;
}
