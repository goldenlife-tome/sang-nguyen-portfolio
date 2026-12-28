import {
  Approach,
  Career,
  ContactCta,
  Expertise,
  FeaturedWork,
  Hero,
  Impact,
} from "@/components/home-sections";
import { getExpertise, getExperience, getHome } from "@/lib/pages";

export default function HomePage() {
  const home = getHome();
  const { capabilities } = getExpertise();
  const { roles } = getExperience();

  return (
    <>
      <Hero hero={home.hero} />
      <Impact impact={home.impact} />
      <Expertise what={home.what} capabilities={capabilities} />
      <FeaturedWork work={home.work} />
      <Approach approach={home.approach} />
      <Career career={home.career} roles={roles} />
      <ContactCta contact={home.contact} />
    </>
  );
}
