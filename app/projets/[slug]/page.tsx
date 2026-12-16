import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectCase from "../../components/project/ProjectCase";
import { adjacentProjects, projects, toCard } from "../../data/projects";
import JsonLd from "../../components/JsonLd";
import { projectJsonLd } from "../../lib/machine-readable";
import { plainText } from "../../lib/plain-text";

/** Une page statique par étude de cas */
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  const description = plainText(project.summary);
  return {
    title: project.title,
    description,
    keywords: [...project.tags, ...project.tools],
    alternates: { canonical: `/projets/${project.slug}` },
    openGraph: { type: "article", title: project.title, description, images: project.cover ? [project.cover] : undefined },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const nav = adjacentProjects(slug);
  if (!nav) notFound();
  const project = projects.find((p) => p.slug === slug)!;
  return (
    <>
      <JsonLd data={projectJsonLd(project)} />
      {/* Le navigateur ne reçoit que ce projet et deux cartes : pas le contenu des autres études */}
      <ProjectCase
        project={project}
        nav={{
          index: nav.index,
          total: nav.total,
          prev: { ...toCard(nav.prev.project), index: nav.prev.index },
          next: { ...toCard(nav.next.project), index: nav.next.index },
        }}
      />
    </>
  );
}
