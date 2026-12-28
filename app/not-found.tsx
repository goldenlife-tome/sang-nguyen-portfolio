import { ButtonLink } from "@/components/button-link";
import { PageHeader } from "@/components/page-header";

export default function NotFound() {
  return (
    <>
      <PageHeader eyebrow="404" title="This page is not available.">
        <p>It may not exist, or it may not be published yet.</p>
      </PageHeader>
      <section className="section-y">
        <div className="container-page flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/projects" variant="secondary">View projects</ButtonLink>
        </div>
      </section>
    </>
  );
}
