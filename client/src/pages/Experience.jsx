import { experienceSteps } from '../data/siteContent.js';
import PlaceholderImage from '../components/PlaceholderImage.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Reveal from '../components/Reveal.jsx';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';

export default function Experience() {
  useDocumentMeta('The Coffee Ceremony', 'Discover the Ethiopian coffee ceremony: roasting, grinding, brewing, and sharing.');
  return (
    <>
      <section className="relative min-h-[70svh] flex items-end bg-espresso pt-40 pb-20 px-6 md:px-12 lg:px-20 overflow-hidden">
        <PlaceholderImage tone="gold" label="Coffee ceremony photograph" className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso to-transparent" aria-hidden="true" />
        <div className="relative w-full max-w-4xl">
          <p className="eyebrow mb-6">The Experience</p>
          <h1 className="font-display text-cream text-5xl md:text-7xl leading-tight">The Ethiopian coffee ceremony</h1>
        </div>
      </section>

      <section className="section bg-ivory">
        <div className="container-wide max-w-3xl">
          <Reveal>
            <p className="text-lg leading-relaxed text-charcoal/85">
              The ceremony is more than a way to make coffee. It is a ritual of welcome. Traditionally it is held
              at home, and guests are invited to stay, talk, and share time together.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section bg-cream/40">
        <div className="container-wide">
          <SectionHeading eyebrow="The Ritual" title="Four steps, one shared moment" />
          <ol className="mt-16 flex flex-col gap-20">
            {experienceSteps.map((s, i) => (
              <li key={s.title} className={`grid gap-10 lg:grid-cols-12 items-center ${i % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
                <Reveal className="lg:col-span-6">
                  <PlaceholderImage tone={['coffee', 'cream', 'gold', 'coffee'][i]} label={s.title} className="aspect-[4/3] w-full" />
                </Reveal>
                <Reveal delay={0.1} className="lg:col-span-5 lg:col-start-8 flex flex-col gap-4">
                  <span className="text-gold font-display text-4xl">0{i + 1}</span>
                  <h2 className="text-4xl">{s.title}</h2>
                  <p className="text-lg leading-relaxed text-charcoal/80">{s.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
