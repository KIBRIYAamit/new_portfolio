import { HomeClient } from "@/components/HomeClient";
import { getCustomTechnologies, getMergedProjects } from "@/lib/portfolioData";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [projects, technologies] = await Promise.all([
    getMergedProjects(),
    getCustomTechnologies(),
  ]);

  return (
    <HomeClient
      initialProjects={projects}
      initialTechnologies={technologies}
    />
  );
}
