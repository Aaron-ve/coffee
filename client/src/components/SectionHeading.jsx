import Reveal from './Reveal.jsx';

export default function SectionHeading({ eyebrow, title, align = 'left', tone = 'light' }) {
  const alignCls = align === 'center' ? 'text-center items-center' : 'text-left items-start';
  const titleCls = tone === 'dark' ? 'text-cream' : 'text-espresso';
  return (
    <Reveal className={`flex flex-col gap-4 ${alignCls}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {title && <h2 className={`text-4xl md:text-5xl leading-tight ${titleCls}`}>{title}</h2>}
    </Reveal>
  );
}
