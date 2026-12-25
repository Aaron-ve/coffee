import { storyContent, philosophy } from '../data/siteContent.js';
import { useSiteData } from '../context/SiteDataContext.jsx';
import PlaceholderImage from '../components/PlaceholderImage.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Reveal from '../components/Reveal.jsx';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';

export default function Story() {
  useDocumentMeta('Our Story', 'The story, vision, mission, and values behind BUNA COFFEE.');
  const { getContent } = useSiteData();
  const intro = getContent('story.intro', storyContent.intro);
  const vision = getContent('story.vision', storyContent.vision);
  const mission = getContent('story.mission', storyContent.mission);
  return (
    <>
      <section className="relative min-h-[70svh] flex items-end bg-espresso pt-40 pb-20 px-6 md:px-12 lg:px-20 overflow-hidden">
        <PlaceholderImage tone="coffee" label="Story photograph" className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso to-transparent" aria-hidden="true" />
        <div className="relative w-full max-w-4xl">
          <p className="eyebrow mb-6">{storyContent.intro.eyebrow}</p>
          <h1 className="font-display text-cream text-5xl md:text-7xl leading-tight">{intro.title}</h1>
        </div>
      </section>

      <section className="section bg-ivory">
        <div className="container-wide grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <PlaceholderImage tone="cream" label="Founder or café photograph" className="aspect-[4/5] w-full" />
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7 flex flex-col gap-8">
            <p className="text-lg leading-relaxed text-charcoal/85">{intro.body}</p>
            <p className="font-display italic text-2xl text-coffee">{philosophy.body}</p>
          </div>
        </div>
      </section>

      <section className="section bg-cream/40">
        <div className="container-wide grid gap-16 md:grid-cols-2">
          {[vision, mission].map((block, i) => (
            <Reveal key={block.title} delay={0.1 * i} className="flex flex-col gap-5">
              <h2 className="text-4xl">{block.title}</h2>
              <p className="text-lg leading-relaxed text-charcoal/80">{block.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section bg-espresso text-cream grain">
        <div className="container-wide">
          <SectionHeading eyebrow="Our Values" title="What guides us" tone="dark" />
          <div className="mt-16 grid gap-px bg-cream/15 sm:grid-cols-2 lg:grid-cols-4">
            {storyContent.values.map((v, i) => (
              <Reveal key={v.title} delay={0.08 * i} className="bg-espresso p-8 flex flex-col gap-4">
                <span className="text-gold font-display text-3xl">0{i + 1}</span>
                <h3 className="text-2xl text-cream">{v.title}</h3>
                <p className="text-sm leading-relaxed text-cream/75">{v.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
