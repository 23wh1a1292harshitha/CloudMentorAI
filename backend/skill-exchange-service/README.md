# Skill Exchange Service

Mentor discovery, rule-based matching, booking and feedback.

## Run
```
cp .env.example .env   # JWT_SECRET must match the other services
npm install
npm run dev            # http://localhost:4002
```

## Endpoints (all except /health need `Authorization: Bearer <token>`)
| Method | Path | Purpose |
|---|---|---|
| GET | `/mentors?topic=&q=` | Browse / search mentors |
| GET | `/mentors/recommend?topic=` | Ranked shortlist with match % and factor breakdown |
| GET | `/mentors/:id` | One mentor |
| GET | `/mentors/:id/slots` | Open one-hour slots |
| POST | `/sessions/book` | `{ mentor_id, topic, slot_id }` |
| GET | `/sessions/history` | The student's sessions |
| POST | `/sessions/:id/cancel` | Cancel a scheduled session |
| POST | `/sessions/:id/complete` | Demo shortcut to mark a session done |
| POST | `/sessions/:id/feedback` | `{ rating: 1-5, comment? }`, updates the mentor's average |

## How matching works
Rule-based weighted scoring, **not** machine learning: rating 35%, experience 25%, availability 25%,
skill gap 15% (best when the mentor is about 40 points ahead of the student's mastery).
Weights live in `src/lib/matching.js`.

## Limits
Mentors and sessions are in memory, so a restart clears bookings. Real-time chat is not built yet.
