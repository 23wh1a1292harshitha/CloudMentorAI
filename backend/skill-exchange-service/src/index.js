import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mentorRoutes from "./routes/mentors.js";
import sessionRoutes from "./routes/sessions.js";
import { requireAuth } from "./middleware/auth.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok", service: "skill-exchange-service" }));

app.use("/mentors", requireAuth, mentorRoutes);
app.use("/sessions", requireAuth, sessionRoutes);

const PORT = process.env.PORT || 4002;
app.listen(PORT, () => {
  console.log(`Skill Exchange running on http://localhost:${PORT}`);
});
