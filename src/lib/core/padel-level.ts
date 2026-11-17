/**
 * PRD PD1: padel level 1–7 from a 5-question self-assessment.
 * Each answer is scored 0 (beginner) to 3 (advanced).
 *
 * NOTE: PRD open question — which scale to match so Playtomic players recognise
 * their level. When decided, only this file changes.
 */
export const PADEL_QUESTIONS = 5;
export const PADEL_MIN = 1;
export const PADEL_MAX = 7;

export function startingPadelLevel(answers: number[]): number {
  if (answers.length !== PADEL_QUESTIONS) throw new Error(`need ${PADEL_QUESTIONS} answers`);
  if (answers.some((a) => !Number.isInteger(a) || a < 0 || a > 3)) throw new Error("answers must be 0–3");
  const total = answers.reduce((s, a) => s + a, 0); // 0..15
  return Math.min(PADEL_MAX, Math.max(PADEL_MIN, PADEL_MIN + Math.round((total * 6) / 15)));
}

/** PRD PD2: can this player join a match with this level range? */
export const withinLevel = (level: number, min: number, max: number) => level >= min && level <= max;
