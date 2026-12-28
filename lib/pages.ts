import {
  findSection,
  parseBlock,
  readContent,
  slugify,
  splitSections,
  stripEmphasis,
  type Action,
} from "./content";
import { getProject, isApproved, type ProjectVisual } from "./projects";

export type Capability = {
  id: string;
  title: string;
  kind: "foundation" | "capability";
  skills: string[];
  related: ProjectVisual[];
};

const RELATED_PROJECTS: Record<string, string[]> = {
  "power-platform": ["enterprise-power-platform", "intelligent-invoice-automation"],
  "c-net-backend-engineering": ["aspnet-core-rest-api-engineering"],
  "azure-cloud": ["enterprise-api-integration"],
  "ai-intelligent-automation": ["enterprise-ai-agent-engineering", "intelligent-invoice-automation"],
  "api-enterprise-integration": ["enterprise-api-integration"],
  "data-analytics-engineering": ["power-bi-performance"],
  "alm-devops-governance": ["enterprise-alm-devops"],
  "microsoft-365-digital-workplace": ["microsoft-365-modern-workplace"],
};

function capabilitiesFrom(body: string, kind: Capability["kind"]): Capability[] {
  return splitSections(body, 3).sections.map((section) => {
    const id = slugify(section.title);
    return {
      id,
      title: section.title,
      kind,
      skills: parseBlock(section.body).bullets,
      related: (RELATED_PROJECTS[id] ?? [])
        .filter(isApproved)
        .map((slug) => getProject(slug))
        .filter((project): project is ProjectVisual => Boolean(project)),
    };
  });
}

export function getExpertise() {
  const { sections } = splitSections(readContent("expertise.md"));
  const lead = sections[0];
  const foundations = findSection(sections, /^core foundations/i);
  const connecting = findSection(sections, /^connecting capabilities/i);
  const concept = findSection(sections, /^architecture concept/i);
  const conceptBlock = parseBlock(concept.body);

  return {
    heading: lead.title,
    intro: parseBlock(lead.body).paragraphs[0] ?? "",
    capabilities: [
      ...capabilitiesFrom(foundations.body, "foundation"),
      ...capabilitiesFrom(connecting.body, "capability"),
    ],
    conceptNote: conceptBlock.paragraphs.join(" "),
    actions: conceptBlock.actions,
  };
}

export type Metric = { metric: string; detail: string };
export type Role = { role: string; company: string; dates: string; paragraphs: string[] };

export function getExperience(): { heading: string; roles: Role[] } {
  const { sections } = splitSections(readContent("experience.md"));
  const roles = sections
    .filter((section) => section.title.includes(" — "))
    .map((section) => {
      const separator = section.title.lastIndexOf(" — ");
      const block = parseBlock(section.body);
      const [dates, ...paragraphs] = block.paragraphs;
      return {
        role: section.title.slice(0, separator),
        company: section.title.slice(separator + 3),
        dates: stripEmphasis(dates),
        paragraphs,
      };
    });
  return { heading: sections[0].title, roles };
}

export function getHome() {
  const { sections } = splitSections(readContent("homepage.md"));

  const hero = parseBlock(findSection(sections, /^hero/i).body);

  const [positioning, headlineLine, ...heroCopy] = hero.paragraphs;
  const [heroName, ...heroTitle] = positioning.split(" — ");

  const impactSection = findSection(sections, /^impact/i);
  const impact = parseBlock(impactSection.body);
  const metrics: Metric[] = impact.bullets.map((bullet) => {
    const [metric, ...detail] = bullet.split(" — ");
    return { metric, detail: detail.join(" — ") };
  });

  const whatSection = findSection(sections, /^what i do/i);
  const what = splitSections(whatSection.body, 3);
  const whatIntro = parseBlock(what.intro);

  const workSection = findSection(sections, /^selected work/i);
  const work = splitSections(workSection.body, 3);
  const workItems = work.sections.map((item) => {
    const block = parseBlock(item.body);
    return {
      title: item.title,
      slug: block.fields.route?.replace("/projects/", "") ?? "",
      description: block.paragraphs.join(" "),
    };
  });
  const workActions = work.sections.flatMap((item) => parseBlock(item.body).actions);

  const approach = parseBlock(findSection(sections, /^my approach/i).body);

  const career = parseBlock(findSection(sections, /^career journey/i).body);
  const contact = parseBlock(findSection(sections, /^contact/i).body);

  return {
    hero: {
      name: heroName,
      title: heroTitle.join(" — "),
      headline: stripEmphasis(headlineLine),
      copy: heroCopy,
      actions: hero.actions,
    },
    impact: {
      heading: impact.paragraphs[0],
      intro: impact.paragraphs[1],
      disclaimer: impact.paragraphs[impact.paragraphs.length - 1],
      metrics,
    },
    what: {
      heading: whatIntro.paragraphs[0],
      items: what.sections.map((item) => ({
        title: item.title,
        description: parseBlock(item.body).paragraphs[0],
      })),
      actions: [...whatIntro.actions, ...what.sections.flatMap((item) => parseBlock(item.body).actions)],
    },
    work: {
      heading: parseBlock(work.intro).paragraphs[0],
      items: workItems,
      actions: workActions,
    },
    approach: {
      heading: approach.paragraphs[0],
      steps: approach.bullets.map((bullet) => {
        const [title, ...rest] = bullet.split(": ");
        return { title, description: rest.join(": ") };
      }),
    },
    career: {
      heading: career.paragraphs[0],
      intro: career.paragraphs[1],
      roles: career.bullets,
      actions: career.actions,
    },
    contact: {
      heading: contact.paragraphs[0],
      intro: contact.paragraphs[1],
      actions: contact.actions,
    },
  };
}

export function getAbout() {
  const { sections } = splitSections(readContent("about.md"));
  const lead = sections[0];
  const philosophy = findSection(sections, /^professional philosophy/i);
  const help = findSection(sections, /^how i help/i);
  const principles = findSection(sections, /^engineering principles/i);
  const industries = findSection(sections, /^industries/i);
  const industriesBlock = parseBlock(industries.body);

  return {
    heading: lead.title,
    intro: parseBlock(lead.body).paragraphs,
    philosophy: { title: philosophy.title, text: parseBlock(philosophy.body).paragraphs.join(" ") },
    help: {
      title: help.title,
      items: parseBlock(help.body).bullets.map((bullet) => {
        const [title, ...rest] = stripEmphasis(bullet).split(" — ");
        return { title, description: rest.join(" — ") };
      }),
    },
    principles: {
      title: principles.title.replace(/\s*\(proposed\)\s*$/i, ""),
      items: parseBlock(principles.body).bullets,
    },
    industries: {
      title: industries.title,
      items: industriesBlock.bullets.map((item) => item.charAt(0).toUpperCase() + item.slice(1)),
    },
    actions: industriesBlock.actions as Action[],
  };
}

export function getContact() {
  const { sections } = splitSections(readContent("contact.md"));
  const lead = sections[0];
  const fields = findSection(sections, /^brief builder fields/i);
  const fieldsBlock = parseBlock(fields.body);

  return {
    heading: lead.title,
    intro: parseBlock(lead.body).paragraphs[0],
    builderNote: fieldsBlock.paragraphs[0],
  };
}

export function getArchitecture() {
  const { intro, sections } = splitSections(readContent("architecture.md"));
  const gallery = findSection(sections, /^conceptual gallery/i);
  const simulations = findSection(sections, /^optional local simulations/i);
  const disclosure = findSection(sections, /^disclosure/i);

  return {
    intro: parseBlock(intro.replace(/^#.*$/m, "")).paragraphs[0],
    gallery: parseBlock(gallery.body).bullets,
    simulations: splitSections(simulations.body, 3).sections.map((item) => ({
      title: item.title,
      description: parseBlock(item.body).paragraphs.join(" "),
    })),
    disclosure: parseBlock(disclosure.body).paragraphs.join(" "),
  };
}
