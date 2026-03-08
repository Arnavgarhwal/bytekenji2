import linecraftImage from "@/assets/linecraft-studios.png";

export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  tags: string[];
  featured?: boolean;
  client?: string;
  year?: string;
  liveUrl?: string;
  details?: string;
}

export const projects: Project[] = [
  {
    id: "linecraft-studios",
    title: "Linecraft Studios",
    category: "Web Design & Development",
    description: "A stunning creative studio website showcasing animation and visual storytelling expertise.",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop",
    tags: ["React", "Framer Motion", "Tailwind CSS"],
    featured: true,
    client: "Linecraft Studios",
    year: "2024",
    liveUrl: "https://linecraftstudios.com",
    details: "We partnered with Linecraft Studios to build a visually immersive website that reflects their passion for animation and creative storytelling. The site features smooth animations, bold typography, and a showcase of their finest work.",
  },
];

export const getProjectById = (id: string): Project | undefined => {
  return projects.find(project => project.id === id);
};

export const getFeaturedProjects = (): Project[] => {
  return projects.filter(project => project.featured);
};
