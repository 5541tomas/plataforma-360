/** Podcast «Conversas para Vencer»: que mensagens saem e quando, a partir da data da gravação (hora de Lisboa). */
import { lisbonDate, lisbonToUtc } from "./booking";

export const PODCAST_STEPS = ["c1", "d7", "d2", "day", "p1", "p3", "p7", "p14", "p21"] as const;
export type PodcastStep = (typeof PODCAST_STEPS)[number];

export const STEP_LABEL: Record<PodcastStep, string> = {
  c1: "Confirmação", d7: "7 dias antes", d2: "2 dias antes", day: "Dia da gravação",
  p1: "Dia seguinte", p3: "3 dias depois", p7: "7 dias depois", p14: "14 dias depois", p21: "21 dias depois",
};

const addDays = (date: string, n: number): string => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};
/** Fins de semana passam para segunda-feira */
const businessDay = (date: string): string => {
  const [y, m, d] = date.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return wd === 6 ? addDays(date, 2) : wd === 0 ? addDays(date, 1) : date;
};

export type Planned = { readonly step: PodcastStep; readonly sendAt: Date };

/**
 * Datas de envio de cada mensagem. As que já passaram (gravação marcada de véspera) não entram.
 * A confirmação sai logo; as outras às 10h de Lisboa (a de «dia da gravação» às 9h).
 * As mensagens de 3, 7, 14 e 21 dias depois só saem em dias úteis.
 */
export function planMessages(recordingAt: Date, now: Date): Planned[] {
  const day = lisbonDate(recordingAt);
  const at = (date: string, time: string): Date => lisbonToUtc(date, time);
  const plan: Planned[] = [{ step: "c1", sendAt: now }];
  const add = (step: PodcastStep, sendAt: Date): void => { if (sendAt.getTime() > now.getTime()) plan.push({ step, sendAt }); };
  const d7 = at(addDays(day, -7), "10:00"), d2 = at(addDays(day, -2), "10:00");
  add("d7", d7);
  // Marcada com menos de 7 dias: o aviso de «uma semana» sai no dia seguinte, se ainda houver pelo menos um dia até ao dos 2 dias
  if (d7.getTime() <= now.getTime()) {
    const late = at(addDays(lisbonDate(now), 1), "10:00");
    if (late.getTime() <= d2.getTime() - 20 * 3600000) plan.push({ step: "d7", sendAt: late });
  }
  add("d2", d2);
  const morning = at(day, "09:00");
  if (morning.getTime() < recordingAt.getTime() - 30 * 60000) add("day", morning);
  add("p1", at(addDays(day, 1), "10:00"));
  for (const [step, n] of [["p3", 3], ["p7", 7], ["p14", 14], ["p21", 21]] as const) add(step, at(businessDay(addDays(day, n)), "10:00"));
  return plan;
}

/** Valor de um campo datetime-local («AAAA-MM-DDTHH:MM», hora de Lisboa) → instante */
export function parseLocal(value: string): Date | null {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(value);
  if (!m) return null;
  const d = lisbonToUtc(m[1], m[2]);
  return Number.isNaN(d.getTime()) ? null : d;
}
