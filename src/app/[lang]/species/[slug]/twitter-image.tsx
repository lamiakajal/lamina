import { renderSpeciesCard } from "@/lib/speciesCard";

export const alt = "An animal from the Lamina field guide";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { slug } = await params;
  return renderSpeciesCard(slug);
}
