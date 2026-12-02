import { Router } from "express";
import { mentors, findMentor } from "../data/mentors.js";
import { slotsForMentor, nextSlot } from "../lib/slots.js";
import { recommendMentors } from "../lib/matching.js";
import { fetchTopicMastery } from "../lib/testingEngine.js";

const router = Router();

function publicMentor(m) {
  const next = nextSlot(m);
  return {
    id: m.id,
    name: m.name,
    headline: m.headline,
    rating: m.rating,
    ratings_count: m.ratings_count,
    sessions_completed: m.sessions_completed,
    topics: Object.keys(m.proficiency),
    next_available: next ? next.start : null,
  };
}

// GET /mentors?topic=recursion&q=python — browse and search
router.get("/", (req, res) => {
  const topic = (req.query.topic || "").trim();
  const q = (req.query.q || "").trim().toLowerCase();
  let list = mentors;
  if (topic) list = list.filter((m) => m.proficiency[topic] != null);
  if (q) {
    list = list.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.headline.toLowerCase().includes(q) ||
        Object.keys(m.proficiency).some((t) => t.replace(/_/g, " ").includes(q))
    );
  }
  res.json({ mentors: list.map(publicMentor) });
});

// GET /mentors/recommend?topic=recursion — ranked shortlist with match % and reasons
router.get("/recommend", async (req, res) => {
  const topic = (req.query.topic || "").trim();
  if (!topic) return res.status(400).json({ error: "topic is required" });

  const mastery = await fetchTopicMastery(req.headers.authorization, topic);
  const ranked = recommendMentors(mentors, topic, mastery, 5);

  res.json({
    topic,
    method: "rule-based weighted scoring (rating, experience, availability, skill gap)",
    student_mastery: mastery,
    recommendations: ranked.map(({ mentor, match }) => ({
      ...publicMentor(mentor),
      match_percent: match.match_percent,
      breakdown: match.breakdown,
      proficiency_on_topic: match.proficiency_on_topic,
    })),
  });
});

// GET /mentors/:id
router.get("/:id", (req, res) => {
  const m = findMentor(req.params.id);
  if (!m) return res.status(404).json({ error: "Mentor not found" });
  res.json({ mentor: { ...publicMentor(m), proficiency: m.proficiency } });
});

// GET /mentors/:id/slots — open one-hour slots in the next few days
router.get("/:id/slots", (req, res) => {
  const m = findMentor(req.params.id);
  if (!m) return res.status(404).json({ error: "Mentor not found" });
  res.json({ mentor_id: m.id, slots: slotsForMentor(m) });
});

export default router;
