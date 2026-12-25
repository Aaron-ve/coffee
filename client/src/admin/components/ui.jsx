import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function PageHeader({ title, description, actions }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
      <div>
        <h1 className="text-3xl md:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-charcoal/70 max-w-2xl">{description}</p>}
      </div>
      {actions && <div className="flex gap-3">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = '' }) {
  return <div className={`bg-white border border-cream/80 ${className}`}>{children}</div>;
}

export function Button({ variant = 'primary', size = 'md', className = '', ...props }) {
  const variants = {
    primary: 'bg-espresso text-cream hover:bg-coffee',
    gold: 'bg-gold text-espresso hover:bg-cream',
    ghost: 'border border-charcoal/20 text-charcoal hover:border-gold hover:text-espresso',
    danger: 'border border-red-900/30 text-red-900 hover:bg-red-900 hover:text-cream',
    text: 'text-espresso underline underline-offset-4 hover:text-gold',
  };
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-5 py-2.5 text-sm' };
  return (
    <button
      type={props.type ?? 'button'}
      className={`inline-flex items-center justify-center gap-2 font-medium tracking-wide transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}

export function Field({ label, error, hint, children, htmlFor }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs uppercase tracking-eyebrow text-charcoal/70">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-charcoal/50">{hint}</p>}
      {error && <p className="text-xs text-red-900">{error}</p>}
    </div>
  );
}

const inputCls = 'w-full bg-white border border-charcoal/20 px-3 py-2.5 text-sm text-charcoal focus:outline-none focus:border-gold disabled:bg-cream/40';

export function Input(props) {
  return <input className={inputCls} {...props} />;
}

export function Textarea(props) {
  return <textarea rows={4} className={`${inputCls} resize-y`} {...props} />;
}

export function Select({ children, ...props }) {
  return <select className={inputCls} {...props}>{children}</select>;
}

export function Toggle({ checked, onChange, label, disabled }) {
  return (
    <label className="inline-flex items-center gap-3 cursor-pointer select-none">
      <input type="checkbox" className="sr-only peer" checked={checked} onChange={(e) => onChange(e.target.checked)} disabled={disabled} />
      <span className="relative h-5 w-9 rounded-full bg-charcoal/20 transition-colors peer-checked:bg-gold peer-disabled:opacity-50">
        <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-4' : ''}`} />
      </span>
      {label && <span className="text-sm text-charcoal/80">{label}</span>}
    </label>
  );
}

export function Alert({ tone = 'error', children }) {
  const tones = {
    error: 'border-red-900/30 bg-red-50 text-red-900',
    success: 'border-gold/40 bg-gold/10 text-espresso',
    info: 'border-charcoal/20 bg-cream/40 text-charcoal',
  };
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`border px-4 py-3 text-sm ${tones[tone]}`}>{children}</div>;
}

export function Spinner({ label = 'Loading' }) {
  return <p className="text-sm text-charcoal/60" role="status">{label}…</p>;
}

export function EmptyState({ title, body, action }) {
  return (
    <div className="border border-dashed border-charcoal/20 p-10 text-center">
      <p className="font-display text-2xl">{title}</p>
      {body && <p className="mt-2 text-sm text-charcoal/60">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Modal({ title, onClose, children, footer }) {
  const panelRef = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    panelRef.current?.querySelector('input,select,textarea,button')?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-charcoal/60 p-4 overflow-y-auto" onMouseDown={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="bg-ivory w-full max-w-2xl my-8"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-cream">
          <h2 className="text-2xl">{title}</h2>
          <button type="button" onClick={onClose} className="p-1 text-charcoal/60 hover:text-espresso" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="px-6 py-6">{children}</div>
        {footer && <div className="px-6 py-4 border-t border-cream flex justify-end gap-3">{footer}</div>}
      </div>
    </div>
  );
}

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between mt-6 text-sm">
      <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button>
      <span className="text-charcoal/60">Page {page} of {totalPages}</span>
      <Button variant="ghost" size="sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next</Button>
    </div>
  );
}

// Turns API validation details ({ field: ['message'] }) into a flat lookup for form fields.
export const fieldError = (details, name) => (details?.[name]?.[0] ?? null);
