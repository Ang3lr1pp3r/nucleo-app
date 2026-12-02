import { FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, Sparkles, Trash2, X } from 'lucide-react';
import { EXERCISE_BY_ID, EXPERIENCE, GOALS, GROUP_LABELS, RESTRICTION_LABELS, SPLITS, EQUIPMENT_LABELS } from '../data/catalog';
import { generatePlan } from '../lib/generator';
import { CoachEdit, CoachRequest, CoachResponse, CoachStatus, CoachTurn } from '../lib/coachTypes';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useStore } from '../state/store';
import { EquipmentType, PlanSettings } from '../types';
import { Sheet } from './ui';

interface ChatMessage extends CoachTurn {
  id: string;
  proposal?: CoachResponse;
  applied?: boolean;
  dismissed?: boolean;
  error?: boolean;
}

const QUICK = [
  'Hoy solo tengo 30 minutos',
  'Hoy entreno en casa con mancuernas',
  'Quiero más trabajo de abdomen',
  'Me molesta la rodilla',
  'Revisa mi última semana'
];

function describeEdit(e: CoachEdit, dayTitle: (i: number) => string): string {
  const name = EXERCISE_BY_ID[e.exerciseId]?.name ?? e.exerciseId;
  const day = dayTitle(e.dayIndex);
  switch (e.type) {
    case 'swap':
      return `${day}: cambiar ${name} por ${EXERCISE_BY_ID[e.newExerciseId ?? '']?.name ?? '?'}`;
    case 'add':
      return `${day}: añadir ${name}`;
    case 'remove':
      return `${day}: quitar ${name}`;
    case 'adjust': {
      const parts = [
        e.sets !== undefined ? `${e.sets} series` : '',
        e.reps ? `${e.reps} reps` : '',
        e.weightKg !== undefined ? `${e.weightKg} kg` : '',
        e.restSec !== undefined ? `${e.restSec} s de descanso` : ''
      ].filter(Boolean);
      return `${day}: ${name} → ${parts.join(', ')}`;
    }
  }
}

function describeSettings(c: NonNullable<CoachResponse['settingsChanges']>): string[] {
  const out: string[] = [];
  if (c.goal) out.push(`Objetivo: ${GOALS[c.goal].label}`);
  if (c.experience) out.push(`Experiencia: ${EXPERIENCE[c.experience].label}`);
  if (c.daysPerWeek) out.push(`${c.daysPerWeek} días por semana`);
  if (c.durationMin) out.push(`Sesiones de ${c.durationMin} min`);
  if (c.focusZones) out.push(`Enfoque: ${c.focusZones.length ? c.focusZones.map((z) => GROUP_LABELS[z]).join(', ') : 'equilibrado'}`);
  if (c.restrictions) out.push(`Molestias: ${c.restrictions.length ? c.restrictions.map((r) => RESTRICTION_LABELS[r]).join(', ') : 'ninguna'}`);
  if (c.split) out.push(`División: ${SPLITS[c.split].label}`);
  if (c.finisher !== undefined) out.push(`Finisher: ${c.finisher ? 'sí' : 'no'}`);
  if (c.warmup !== undefined) out.push(`Calentamiento: ${c.warmup ? 'sí' : 'no'}`);
  if (c.equipment) {
    Object.entries(c.equipment).forEach(([k, v]) => out.push(`${EQUIPMENT_LABELS[k as EquipmentType]}: ${v ? 'sí' : 'no'}`));
  }
  return out;
}

export function CoachSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const store = useStore();
  const { plan, settings, week, workouts, measurements, selectedDay } = store;
  const [messages, setMessages] = useLocalStorage<ChatMessage[]>('nucleo_coach_v2', []);
  const [status, setStatus] = useState<CoachStatus | null>(null);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || status) return;
    fetch(`${import.meta.env.BASE_URL}api/coach/status`)
      .then((r) => (r.ok ? r.json() : { available: false }))
      .then((s: CoachStatus) => setStatus(s))
      .catch(() => setStatus({ available: false }));
  }, [open, status]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open]);

  const dayTitle = (i: number) => (plan.days[i] ? `Día ${i + 1} (${plan.days[i].title})` : `Día ${i + 1}`);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || busy) return;
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: message };
    const history: CoachTurn[] = messages.filter((m) => !m.error).slice(-8).map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev.slice(-30), userMsg]);
    setDraft('');
    setBusy(true);
    const body: CoachRequest = {
      message,
      history,
      context: {
        settings,
        week,
        planName: plan.name,
        selectedDayIndex: Math.max(0, plan.days.findIndex((d) => d.id === selectedDay?.id)),
        days: plan.days.map((d, index) => ({
          index,
          title: d.title,
          items: d.items.map((i) => ({ exerciseId: i.exerciseId, sets: i.sets, reps: i.reps, restSec: i.restSec, weightKg: i.weightKg }))
        })),
        recentWorkouts: [...workouts]
          .sort((a, b) => b.date.localeCompare(a.date))
          .slice(0, 6)
          .map((w) => ({
            date: w.date,
            dayTitle: w.dayTitle,
            durationMinutes: w.durationMinutes,
            setsCompleted: w.setsCompleted,
            exercises: (w.exercises ?? []).map((e) => ({ exerciseId: e.exerciseId, sets: e.sets.map((s) => `${s.weightKg}x${s.reps}`).join(', ') }))
          })),
        measurements: [...measurements]
          .sort((a, b) => a.date.localeCompare(b.date))
          .slice(-8)
          .map((m) => ({ date: m.date, weightKg: m.weightKg, waistCm: m.waistCm }))
      }
    };
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/coach`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'No se pudo contactar con el entrenador.');
      const out = data as CoachResponse;
      const hasProposal = Boolean(out.edits?.length || out.settingsChanges);
      setMessages((prev) => [...prev, { id: `m-${Date.now()}`, role: 'model', text: out.reply, proposal: hasProposal ? out : undefined }]);
    } catch (err) {
      const msg = err instanceof TypeError ? 'No hay conexión con el servidor de la app.' : (err as Error).message;
      setMessages((prev) => [...prev, { id: `e-${Date.now()}`, role: 'model', text: msg, error: true }]);
    } finally {
      setBusy(false);
    }
  };

  const apply = (m: ChatMessage) => {
    const p = m.proposal;
    if (!p) return;
    if (p.settingsChanges) {
      const next: PlanSettings = {
        ...settings,
        ...p.settingsChanges,
        equipment: { ...settings.equipment, ...(p.settingsChanges.equipment ?? {}) }
      } as PlanSettings;
      store.setSettings(next);
      if (p.regenerate) {
        const fresh = generatePlan(next);
        store.setPlan(fresh);
        store.setSelectedDayId(fresh.days[0]?.id ?? '');
      }
    }
    if (p.edits && !p.regenerate) {
      p.edits.forEach((e) => {
        const day = plan.days[e.dayIndex];
        if (!day) return;
        const item = day.items.find((i) => i.exerciseId === e.exerciseId);
        if (e.type === 'add') store.addItem(day.id, e.exerciseId);
        if (!item) return;
        if (e.type === 'remove') store.removeItem(day.id, item.uid);
        if (e.type === 'swap' && e.newExerciseId) store.swapItem(day.id, item.uid, e.newExerciseId);
        if (e.type === 'adjust') {
          store.updateItem(day.id, item.uid, {
            ...(e.sets !== undefined ? { sets: e.sets } : {}),
            ...(e.reps ? { reps: e.reps } : {}),
            ...(e.restSec !== undefined ? { restSec: e.restSec } : {}),
            ...(e.weightKg !== undefined ? { weightKg: e.weightKg } : {})
          });
        }
      });
    }
    setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, applied: true } : x)));
    store.toast('Cambios aplicados al plan');
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };

  const offline = status && !status.available;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      tall
      title="Entrenador IA"
      subtitle={status?.available ? 'Pregúntale por tu plan, tu técnica o tu progreso' : undefined}
      footer={
        <form onSubmit={submit} className="flex items-end gap-2">
          <textarea
            id="coach-input"
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send(draft);
              }
            }}
            placeholder={offline ? 'El entrenador IA no está disponible' : 'Escribe tu pregunta'}
            disabled={Boolean(offline)}
            className="flex-1 min-h-12 max-h-32 resize-none rounded-3xl bg-surface-2 px-4 py-3 outline-none placeholder:text-dim disabled:opacity-50"
          />
          <button
            type="submit"
            aria-label="Enviar"
            disabled={!draft.trim() || busy || Boolean(offline)}
            className="w-12 h-12 rounded-full bg-accent text-accent-ink grid place-items-center disabled:opacity-40 shrink-0"
          >
            <ArrowUp className="w-5 h-5" strokeWidth={2.6} />
          </button>
        </form>
      }
      headerRight={
        <div className="flex gap-2">
          {messages.length > 0 && (
            <button
              type="button"
              aria-label="Borrar conversación"
              title="Borrar conversación"
              onClick={() => setMessages([])}
              className="w-11 h-11 rounded-full grid place-items-center bg-surface-2 border border-line text-muted"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button type="button" aria-label="Cerrar" onClick={onClose} className="w-11 h-11 rounded-full grid place-items-center bg-surface-2 border border-line">
            <X className="w-5 h-5" />
          </button>
        </div>
      }
    >
      <div ref={listRef} className="space-y-3">
        {offline && (
          <div className="rounded-2xl bg-surface-2 p-4 text-sm">
            <p className="font-semibold">El entrenador IA necesita el servidor de la app con tu clave de Gemini.</p>
            <p className="text-muted mt-1">
              La versión publicada en GitHub Pages no tiene servidor, así que aquí solo están los ajustes rápidos.
            </p>
            <p className="text-muted mt-1">
              En AI Studio, añade <code className="font-mono text-text">GEMINI_API_KEY</code> en Secrets. En local, ponla en el archivo <code className="font-mono text-text">.env.local</code> y arranca con <code className="font-mono text-text">npm run dev</code>.
            </p>
          </div>
        )}

        {messages.length === 0 && !offline && (
          <div className="text-center py-4">
            <div className="w-14 h-14 rounded-full bg-accent-soft text-acc grid place-items-center mx-auto">
              <Sparkles className="w-7 h-7" />
            </div>
            <p className="text-sm text-muted mt-3 max-w-xs mx-auto">
              Conoce tu plan, tus últimas sesiones y tus medidas. Si propone cambios, tú decides si aplicarlos.
            </p>
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[88%] rounded-3xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap ${
                m.role === 'user' ? 'bg-accent text-accent-ink rounded-br-lg' : m.error ? 'bg-surface-2 text-danger rounded-bl-lg' : 'bg-surface-2 rounded-bl-lg'
              }`}
            >
              {m.text}
              {m.proposal && !m.dismissed && (
                <div className="mt-3 rounded-2xl bg-surface p-3 text-sm">
                  <div className="text-xs font-bold uppercase tracking-wider text-acc mb-1.5">
                    {m.proposal.regenerate ? 'Rehacer el plan con' : 'Cambios propuestos'}
                  </div>
                  <ul className="space-y-1 text-muted">
                    {m.proposal.settingsChanges && describeSettings(m.proposal.settingsChanges).map((t) => <li key={t}>• {t}</li>)}
                    {!m.proposal.regenerate && m.proposal.edits?.map((e, i) => <li key={i}>• {describeEdit(e, dayTitle)}</li>)}
                  </ul>
                  {m.applied ? (
                    <div className="mt-3 inline-flex items-center gap-1.5 text-acc font-bold">
                      <Check className="w-4 h-4" /> Aplicado
                    </div>
                  ) : (
                    <div className="flex gap-2 mt-3">
                      <button type="button" onClick={() => apply(m)} className="flex-1 h-10 rounded-full bg-accent text-accent-ink font-bold">
                        Aplicar
                      </button>
                      <button
                        type="button"
                        onClick={() => setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, dismissed: true } : x)))}
                        className="h-10 px-4 rounded-full bg-surface-2 font-semibold"
                      >
                        Descartar
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {busy && (
          <div className="flex justify-start">
            <div className="rounded-3xl rounded-bl-lg bg-surface-2 px-4 py-3 text-muted text-sm animate-pulse">Pensando…</div>
          </div>
        )}

        {!offline && (
          <div className="flex flex-wrap gap-2 pt-2">
            {QUICK.map((q) => (
              <button
                key={q}
                type="button"
                disabled={busy}
                onClick={() => send(q)}
                className="h-9 px-3.5 rounded-full border border-line text-sm font-semibold text-muted hover:text-text disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {offline && <LocalAdjustments />}
      </div>
    </Sheet>
  );
}

/** Ajustes rápidos sin IA, para cuando no hay servidor. */
function LocalAdjustments() {
  const store = useStore();
  const { settings, selectedDay, plan } = store;
  const actions: { label: string; hint: string; run: () => void }[] = [
    {
      label: 'Hoy solo tengo 30 minutos',
      hint: 'Deja los 4 primeros ejercicios del día',
      run: () => {
        if (!selectedDay) return;
        selectedDay.items.slice(4).forEach((i) => store.removeItem(selectedDay.id, i.uid));
        store.toast('Día recortado a 4 ejercicios');
      }
    },
    {
      label: 'Entreno en casa',
      hint: 'Mancuernas, kettlebell y peso corporal',
      run: () => {
        const next = { ...settings, equipment: { mancuernas: true, kettlebell: true, barra: false, maquinas: false, corporal: true } };
        store.setSettings(next);
        const fresh = generatePlan(next);
        store.setPlan(fresh);
        store.setSelectedDayId(fresh.days[0]?.id ?? '');
        store.toast('Plan adaptado a casa');
      }
    },
    {
      label: 'Más foco en abdomen',
      hint: 'Añade abdomen como zona de enfoque y el finisher',
      run: () => {
        const next = { ...settings, finisher: true, focusZones: settings.focusZones.includes('abdomen') ? settings.focusZones : [...settings.focusZones, 'abdomen' as const] };
        store.setSettings(next);
        const fresh = generatePlan(next);
        store.setPlan(fresh);
        store.setSelectedDayId(fresh.days[0]?.id ?? '');
        store.toast('Más trabajo de abdomen');
      }
    },
    {
      label: 'Estoy cansado',
      hint: 'Pasa a la semana de descarga',
      run: () => {
        store.setWeek(4);
        store.toast('Semana de descarga activa');
      }
    }
  ];
  return (
    <div className="pt-2">
      <div className="text-xs font-bold uppercase tracking-wider text-muted mb-2 px-1">Ajustes rápidos sin IA · {plan.name}</div>
      <div className="space-y-2">
        {actions.map((a) => (
          <button key={a.label} type="button" onClick={a.run} className="w-full text-left rounded-2xl bg-surface-2 px-4 py-3">
            <span className="block font-semibold">{a.label}</span>
            <span className="block text-sm text-muted">{a.hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
