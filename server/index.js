import express from "express";
import cors from "cors";
import redis from "redis";

const app = express();
app.use(cors());
app.use(express.json());

const redisClient = redis.createClient();
await redisClient.connect();

/* -------- Helpers -------- */
const today = () => new Date().toISOString().split("T")[0];

/* -------- Save analysis -------- */
app.post("/save-analysis", async (req, res) => {
  const { sessionId, explanation } = req.body;

  const key = `analysis:${today()}:${sessionId}`;

  await redisClient.setEx(
    key,
    86400, // 1 day TTL
    explanation
  );

  res.json({ success: true });
});

/* -------- Get today's analyses -------- */
app.get("/analysis-history", async (req, res) => {
  const keys = await redisClient.keys(`analysis:${today()}:*`);
  const results = [];

  for (const key of keys) {
    const value = await redisClient.get(key);
    results.push({
      id: key.split(":").pop(),
      explanation: value,
    });
  }

  res.json(results);
});

app.listen(4000, () => {
  console.log("Redis microservice running on port 4000");
});
