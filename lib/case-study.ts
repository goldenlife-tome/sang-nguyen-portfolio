import { readContent, slugify, splitSections } from "./content";

export type CaseSection = { id: string; title: string; body: string };

export type CaseStudy = {
  title: string;
  tagline: string;
  meta: Record<string, string>;
  summary: string;
  sections: CaseSection[];
};

const INTERNAL_SECTIONS =
  /^(visual brief|optional local demonstration|supplied reference links|review)/i;

export function getCaseStudy(slug: string): CaseStudy {
  const markdown = readContent(`projects/${slug}.md`);
  const { intro, sections } = splitSections(markdown);

  const title = intro.match(/^#\s+(.+)$/m)?.[1].trim() ?? slug;

  const meta: Record<string, string> = {};
  let tagline = "";
  for (const raw of intro.split(/\r?\n/).slice(1)) {
    const line = raw.trim();
    if (!line || line.startsWith(">")) continue;
    const field = line.match(/^-\s+([^:]+):\s+(.+)$/);
    if (field) {
      meta[field[1].trim().toLowerCase()] = field[2].trim();
    } else if (!tagline) {
      tagline = line;
    }
  }

  const publicSections = sections.filter(
    (section) => !INTERNAL_SECTIONS.test(section.title),
  );
  const summarySection = publicSections.find((section) =>
    /^project summary/i.test(section.title),
  );

  return {
    title,
    tagline,
    meta,
    summary: summarySection?.body ?? "",
    sections: publicSections
      .filter((section) => section !== summarySection)
      .map((section) => ({
        id: slugify(section.title),
        title: section.title,
        body: section.body,
      })),
  };
}
