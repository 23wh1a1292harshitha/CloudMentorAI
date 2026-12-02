// In-memory session store (prototype). Swap for a database table later.
// status: scheduled | completed | cancelled
import { findMentor } from "./mentors.js";

const sessions = [];
let nextId = 1;

export function isSlotTaken(mentorId, startISO) {
  return sessions.some((s) => s.mentor_id === mentorId && s.start === startISO && s.status !== "cancelled");
}

export function studentHasClash(studentId, startISO) {
  return sessions.some((s) => s.student_id === studentId && s.start === startISO && s.status !== "cancelled");
}

export function createSession({ studentId, mentorId, topic, start }) {
  const session = {
    id: `ses_${nextId++}`,
    student_id: studentId,
    mentor_id: mentorId,
    topic,
    start,
    status: "scheduled",
    rating: null,
    feedback: null,
    created_at: new Date().toISOString(),
  };
  sessions.push(session);
  return session;
}

export function getSession(id) {
  return sessions.find((s) => s.id === id);
}

export function sessionsForStudent(studentId) {
  return sessions
    .filter((s) => s.student_id === studentId)
    .sort((a, b) => new Date(b.start) - new Date(a.start))
    .map(withMentor);
}

export function withMentor(s) {
  const m = findMentor(s.mentor_id);
  return { ...s, mentor_name: m ? m.name : "Unknown mentor" };
}

// Updates the mentor's running average when a student leaves a rating.
export function applyRating(mentor, rating) {
  const total = mentor.rating * mentor.ratings_count + rating;
  mentor.ratings_count += 1;
  mentor.rating = Math.round((total / mentor.ratings_count) * 100) / 100;
}
