// Uses real editorial coffee photography until the owner uploads approved brand images.
export default function PlaceholderImage({ label, alt, src, className = '', tone = 'coffee' }) {
  const position = className.includes('absolute') ? '' : 'relative';
  const images = {
    coffee: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1400&q=85',
    cream: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1400&q=85',
    gold: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=85',
    espresso: 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?auto=format&fit=crop&w=1400&q=85',
  };
  return (
    <div className={`${position} overflow-hidden bg-espresso ${className}`}>
      <img
        src={src || images[tone] || images.coffee}
        alt={alt ?? label ?? ''}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 hover:scale-[1.025]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/35 via-transparent to-transparent" />
    </div>
  );
}
