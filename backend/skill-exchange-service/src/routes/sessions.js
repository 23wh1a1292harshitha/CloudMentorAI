import { Router } from "express";
import { findMentor } from "../data/mentors.js";
import { slotsForMentor } from "../lib/slots.js";
import {
  createSession, getSession, sessionsForStudent, studentHasClash, withMentor, applyRating,
} from "../data/sessions.js";

const router = Router();

// POST /sessions/book { mentor_id, topic, slot_id }
router.post("/book", (req, res) => {
  const { mentor_id, topic, slot_id } = req.body;
  if (!mentor_id || !topic || !slot_id) {
    return res.status(400).json({ error: "mentor_id, topic and slot_id are required" });
  }
  const mentor = findMentor(mentor_id);
  if (!mentor) return res.status(404).json({ error: "Mentor not found" });
  if (mentor.proficiency[topic] == null) {
    return res.status(400).json({ error: `${mentor.name} does not mentor "${topic}"` });
  }

  const slot = slotsForMentor(mentor).find((s) => s.slot_id === slot_id);
  if (!slot) return res.status(409).json({ error: "That slot is no longer available" });
  if (studentHasClash(req.user.id, slot.start)) {
    return res.status(409).json({ error: "You already have a session at that time" });
  }

  const session = createSession({ studentId: req.user.id, mentorId: mentor.id, topic, start: slot.start });
  res.status(201).json({ session: withMentor(session) });
});

// GET /sessions/history — the logged-in student's sessions
router.get("/history", (req, res) => {
  res.json({ sessions: sessionsForStudent(req.user.id) });
});

function ownSession(req, res) {
  const s = getSession(req.params.id);
  if (!s || s.student_id !== req.user.id) {
    res.status(404).json({ error: "Session not found" });
    return null;
  }
  return s;
}

// POST /sessions/:id/cancel
router.post("/:id/cancel", (req, res) => {
  const s = ownSession(req, res);
  if (!s) return;
  if (s.status !== "scheduled") return res.status(409).json({ error: `Cannot cancel a ${s.status} session` });
  s.status = "cancelled";
  res.json({ session: withMentor(s) });
});

// POST /sessions/:id/complete — DEMO SHORTCUT: in a real deployment the mentor confirms this.
router.post("/:id/complete", (req, res) => {
  const s = ownSession(req, res);
  if (!s) return;
  if (s.status !== "scheduled") return res.status(409).json({ error: `Cannot complete a ${s.status} session` });
  s.status = "completed";
  res.json({ session: withMentor(s) });
});

// POST /sessions/:id/feedback { rating: 1-5, comment? }
router.post("/:id/feedback", (req, res) => {
  const s = ownSession(req, res);
  if (!s) return;
  if (s.status !== "completed") return res.status(409).json({ error: "Feedback is only allowed after a session is completed" });
  if (s.rating != null) return res.status(409).json({ error: "Feedback already submitted" });

  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: "rating must be a whole number from 1 to 5" });
  }
  s.rating = rating;
  s.feedback = (req.body.comment || "").toString().slice(0, 500) || null;
  applyRating(findMentor(s.mentor_id), rating);
  res.json({ session: withMentor(s) });
});

export default router;
