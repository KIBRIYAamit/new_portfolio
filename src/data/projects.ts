import projectsData from "./projects.json";

export interface ProjectItem {
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  category: string;
  tags: string[];
  desc: string;
  overview: string;
  highlights: {
    icon: string;
    title: string;
    description: string;
  }[];
  techDetails: {
    name: string;
    role: string;
  }[];
  image: string;
  github: string;
  githubBackend?: string;
  live: string;
  problem?: string;
  solution?: string;
  status?: "Completed" | "In Development" | "Prototype" | "Archived";
  architecture?: {
    description: string;
    components: string[];
    dataFlow?: string;
  };
  technicalChallenges?: {
    challenge: string;
    solution: string;
  }[];
  myContribution?: string[];
  learningOutcomes?: string[];
}

export const projects: ProjectItem[] = projectsData as ProjectItem[];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getAdjacentProjects(slug: string): {
  prev: ProjectItem | null;
  next: ProjectItem | null;
} {
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) return { prev: null, next: null };

  return {
    prev: index > 0 ? projects[index - 1] : projects[projects.length - 1],
    next: index < projects.length - 1 ? projects[index + 1] : projects[0],
  };
}
