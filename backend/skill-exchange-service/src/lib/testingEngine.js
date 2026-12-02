// Reads the student's mastery for one topic from the Testing Engine so mentors can be
// matched by skill gap. Returns null if the service is down — matching still works.
export async function fetchTopicMastery(authHeader, topic) {
  const base = process.env.TESTING_ENGINE_URL || "http://localhost:4001";
  try {
    const res = await fetch(`${base}/tests/mastery`, {
      headers: { Authorization: authHeader },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const row = Array.isArray(data.mastery) ? data.mastery.find((m) => m.topic === topic) : null;
    return row ? row.mastery_score : null;
  } catch {
    return null;
  }
}
