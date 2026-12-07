import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAdjacentMergedProjects,
  getMergedProjectBySlug,
} from "@/lib/portfolioData";
import { ProjectDetailView } from "@/components/projects/ProjectDetailView";

export const dynamic = "force-dynamic";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getMergedProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found | Kibriya Amit",
    };
  }

  return {
    title: `${project.shortTitle} — Project Details | Kibriya Amit`,
    description: project.desc,
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getMergedProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const { prev, next, index, total } = await getAdjacentMergedProjects(slug);

  return (
    <ProjectDetailView
      project={project}
      projectIndex={index}
      totalProjects={total}
      prevProject={prev}
      nextProject={next}
    />
  );
}
