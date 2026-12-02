// ── Mentor matching: RULE-BASED weighted scoring (not machine learning) ─────────
// A mentor must teach the requested topic to be considered at all. Among those,
// each mentor gets a 0-100 match percentage from four weighted factors:
//
//   rating        35%   mentor.rating / 5
//   experience    25%   completed sessions, capped at 30
//   availability  25%   how soon the next free slot is (<=24h full, <=48h partial)
//   skill gap     15%   mentor proficiency minus student mastery; best when the
//                       mentor is ~40 points ahead (close enough to relate to,
//                       far enough ahead to help)
//
// Weights are kept in one object so they are easy to tune and to explain.

import { nextSlot } from "./slots.js";

export const WEIGHTS = { rating: 0.35, experience: 0.25, availability: 0.25, skillGap: 0.15 };
const IDEAL_GAP = 40;
const DEFAULT_STUDENT_MASTERY = 40; // used when mastery is unknown

const clamp01 = (x) => Math.max(0, Math.min(1, x));

export function scoreMentor(mentor, topic, studentMastery, now = new Date()) {
  const proficiency = mentor.proficiency[topic];
  if (proficiency == null) return null; // does not teach this topic

  const slot = nextSlot(mentor, now);
  const hoursAway = slot ? (new Date(slot.start) - now) / 3600000 : Infinity;

  const mastery = studentMastery ?? DEFAULT_STUDENT_MASTERY;
  const gap = proficiency - mastery;

  const factors = {
    rating: clamp01(mentor.rating / 5),
    experience: clamp01(mentor.sessions_completed / 30),
    availability: hoursAway <= 24 ? 1 : hoursAway <= 48 ? 0.7 : hoursAway < Infinity ? 0.4 : 0,
    skillGap: clamp01(1 - Math.abs(gap - IDEAL_GAP) / 60),
  };

  const total =
    factors.rating * WEIGHTS.rating +
    factors.experience * WEIGHTS.experience +
    factors.availability * WEIGHTS.availability +
    factors.skillGap * WEIGHTS.skillGap;

  return {
    match_percent: Math.round(total * 100),
    breakdown: Object.fromEntries(Object.entries(factors).map(([k, v]) => [k, Math.round(v * 100)])),
    proficiency_on_topic: proficiency,
    student_mastery_used: mastery,
    next_slot: slot,
  };
}

export function recommendMentors(mentors, topic, studentMastery, limit = 5, now = new Date()) {
  return mentors
    .map((m) => ({ mentor: m, match: scoreMentor(m, topic, studentMastery, now) }))
    .filter((x) => x.match)
    .sort((a, b) => b.match.match_percent - a.match.match_percent)
    .slice(0, limit);
}
