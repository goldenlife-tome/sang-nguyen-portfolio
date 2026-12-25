import visuals from "../content/project-visuals.json";
import assetManifest from "../content/asset-manifest.json";
import { readContent, splitSections, findSection } from "./content";

export type ProjectVisual = (typeof visuals.projects)[number];

export type Asset = {
  url: string;
  width: number;
  height: number;
  alt: string;
  disclosure: string;
};

const assetsByUrl = new Map<string, Asset>(
  assetManifest.assets.map((asset) => [asset.url, asset]),
);

export function getAsset(url: string): Asset {
  const asset = assetsByUrl.get(url);
  if (!asset) {
    throw new Error(`Asset missing from content/asset-manifest.json: ${url}`);
  }
  return asset;
}

export const allProjects: ProjectVisual[] = visuals.projects;

export function getProject(slug: string): ProjectVisual | undefined {
  return allProjects.find((project) => project.slug === slug);
}

function readApprovedSlugs(): string[] {
  const { sections } = splitSections(readContent("projects/index.md"));
  const featured = findSection(sections, /^featured projects/i);
  return [...featured.body.matchAll(/\]\(([a-z0-9-]+)\.md\)/g)].map(
    (match) => match[1],
  );
}

const approvedSlugs = readApprovedSlugs();

export function isApproved(slug: string): boolean {
  return approvedSlugs.includes(slug);
}

export function getFeaturedProjects(): ProjectVisual[] {
  return approvedSlugs.map((slug) => {
    const project = getProject(slug);
    if (!project) {
      throw new Error(`Featured project missing from project-visuals.json: ${slug}`);
    }
    return project;
  });
}

export function getReviewProjects(): ProjectVisual[] {
  return allProjects.filter((project) => !isApproved(project.slug));
}
