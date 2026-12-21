import { ReactNode, useEffect, useId } from 'react';
import { Check, ChevronLeft, Minus, Plus, X } from 'lucide-react';
import { sheetClosed, sheetOpened } from '../lib/native';

/* ----------------------------------------------------------------------- */
/* Hoja inferior (bottom sheet)                                             */
/* ----------------------------------------------------------------------- */

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  headerRight?: ReactNode;
  footer?: ReactNode;
  tall?: boolean;
  children: ReactNode;
  titleAlign?: 'center' | 'left';
}

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  onBack,
  headerRight,
  footer,
  tall,
  children,
  titleAlign = 'center'
}: SheetProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    sheetOpened();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      sheetClosed();
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-labelledby={title ? titleId : undefined}>
      <button type="button" aria-label="Cerrar" className="absolute inset-0 bg-overlay animate-fade cursor-default" onClick={onClose} />
      <div
        className={`relative w-full max-w-[560px] bg-surface rounded-t-[28px] flex flex-col animate-sheet shadow-2xl ${
          tall ? 'h-[92dvh]' : 'max-h-[92dvh]'
        }`}
      >
        <div className="flex items-center gap-3 px-4 pt-4">
          {onBack ? (
            <RoundButton label="Volver" onClick={onBack}>
              <ChevronLeft className="w-5 h-5" />
            </RoundButton>
          ) : (
            <span className="w-11" />
          )}
          <div className="flex-1" />
          {headerRight ?? (
            <RoundButton label="Cerrar" onClick={onClose}>
              <X className="w-5 h-5" />
            </RoundButton>
          )}
        </div>
        {title && (
          <div className={`px-6 pb-2 ${titleAlign === 'center' ? 'text-center' : ''}`}>
            <h2 id={titleId} className="font-display text-[30px] leading-[1.05] font-bold">
              {title}
            </h2>
            {subtitle && <p className="text-muted mt-1.5 text-sm">{subtitle}</p>}
          </div>
        )}
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4">{children}</div>
        {footer && <div className="px-4 pt-2 pb-safe">{footer}</div>}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/* Botones                                                                  */
/* ----------------------------------------------------------------------- */

export function RoundButton({
  label,
  onClick,
  children,
  variant = 'default',
  className = ''
}: {
  label: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: 'default' | 'accent';
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`w-11 h-11 shrink-0 rounded-full grid place-items-center border transition-colors ${
        variant === 'accent'
          ? 'bg-accent-soft border-accent/40 text-acc'
          : 'bg-surface-2 border-line text-text hover:border-dim'
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  className = '',
  type = 'button'
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`h-14 w-full rounded-full bg-accent text-accent-ink font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.99] transition disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  className = '',
  danger
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-12 px-4 rounded-2xl bg-surface-2 font-semibold text-sm flex items-center justify-center gap-2 hover:brightness-105 ${
        danger ? 'text-danger' : 'text-text'
      } ${className}`}
    >
      {children}
    </button>
  );
}

/* ----------------------------------------------------------------------- */
/* Opciones                                                                 */
/* ----------------------------------------------------------------------- */

export function OptionRow({
  selected,
  onClick,
  title,
  hint,
  kind = 'radio',
  leading
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  hint?: string;
  kind?: 'radio' | 'check';
  leading?: ReactNode;
}) {
  return (
    <button
      type="button"
      role={kind === 'radio' ? 'radio' : 'checkbox'}
      aria-checked={selected}
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-4 rounded-[20px] border-2 text-left transition-colors ${
        selected ? 'bg-accent-soft border-accent' : 'bg-surface-2 border-transparent'
      }`}
    >
      {leading}
      <span className="flex-1 min-w-0">
        <span className="block font-semibold">{title}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
      {kind === 'radio' ? <RadioDot on={selected} /> : <CheckDot on={selected} />}
    </button>
  );
}

export function RadioDot({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`w-6 h-6 shrink-0 rounded-full border-2 grid place-items-center ${on ? 'border-acc' : 'border-line'}`}
    >
      {on && <span className="w-3 h-3 rounded-full bg-acc" />}
    </span>
  );
}

export function CheckDot({ on, size = 28 }: { on: boolean; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`shrink-0 rounded-full grid place-items-center border-2 ${
        on ? 'bg-accent border-accent text-accent-ink' : 'border-line text-transparent'
      }`}
    >
      <Check className="w-4 h-4" strokeWidth={3} />
    </span>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative w-12 h-7 shrink-0 rounded-full transition-colors ${on ? 'bg-accent' : 'bg-line'}`}
    >
      <span
        className={`absolute top-[3px] left-[3px] w-[22px] h-[22px] rounded-full transition-transform ${
          on ? 'translate-x-5 bg-accent-ink' : 'bg-text'
        }`}
      />
    </button>
  );
}

export function Stepper({
  label,
  hint,
  value,
  display,
  onChange,
  step,
  min,
  max
}: {
  label: string;
  hint?: string;
  value: number;
  display?: string;
  onChange: (v: number) => void;
  step: number;
  min: number;
  max: number;
}) {
  const round = (v: number) => Math.round(v * 100) / 100;
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-line last:border-b-0">
      <div className="min-w-0">
        <div className="font-semibold">{label}</div>
        {hint && <div className="text-xs text-muted">{hint}</div>}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Menos ${label.toLowerCase()}`}
          onClick={() => onChange(Math.max(min, round(value - step)))}
          className="w-9 h-9 rounded-full bg-surface grid place-items-center"
        >
          <Minus className="w-4 h-4" />
        </button>
        <output className="min-w-[64px] text-center font-bold text-lg tabular-nums">{display ?? value}</output>
        <button
          type="button"
          aria-label={`Más ${label.toLowerCase()}`}
          onClick={() => onChange(Math.min(max, round(value + step)))}
          className="w-9 h-9 rounded-full bg-surface grid place-items-center"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`bg-surface rounded-[22px] p-4 ${className}`}>{children}</section>;
}

export function Tag({ children, accent }: { children: ReactNode; accent?: boolean }) {
  return (
    <span
      className={`inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${
        accent ? 'bg-accent-soft text-acc' : 'bg-surface-2 text-muted'
      }`}
    >
      {children}
    </span>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 mt-7 mb-3">
      <h2 className="font-display text-[23px] font-bold leading-none">{children}</h2>
      {right}
    </div>
  );
}

export function PageTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 mb-4">
      <h1 className="font-display text-[36px] font-bold leading-none">{children}</h1>
      {right}
    </div>
  );
}

export function fmtNum(n: number, digits = 1): string {
  return Number(n).toLocaleString('es-ES', { maximumFractionDigits: digits });
}
