import { isSlotTaken } from "../data/sessions.js";

const DAYS_AHEAD = 4;
const MIN_LEAD_MINUTES = 30;

// One-hour slots at the mentor's offered hours for the next few days.
// Slot id = "<mentorId>_<ISO start>" so it can be passed straight back to /sessions/book.
export function slotsForMentor(mentor, now = new Date()) {
  const out = [];
  for (let d = 0; d < DAYS_AHEAD; d++) {
    for (const hour of mentor.hours) {
      const start = new Date(now);
      start.setDate(start.getDate() + d);
      start.setHours(hour, 0, 0, 0);
      if (start.getTime() < now.getTime() + MIN_LEAD_MINUTES * 60000) continue;
      const iso = start.toISOString();
      if (isSlotTaken(mentor.id, iso)) continue;
      out.push({ slot_id: `${mentor.id}_${iso}`, start: iso });
    }
  }
  return out;
}

export function nextSlot(mentor, now = new Date()) {
  return slotsForMentor(mentor, now)[0] || null;
}
