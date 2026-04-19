import express from "express";
import cors from "cors";
import searchRouter from "./routes/search";

const app = express();
const PORT = process.env.PORT || 8080;

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      process.env.FRONTEND_URL || "",
    ].filter(Boolean),
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json({ limit: "5mb" }));

app.use("/api", searchRouter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route tidak ditemukan" });
});

app.listen(PORT, () => {
  console.log(`URL: http://localhost:${PORT}`);
  console.log(`API: POST http://localhost:${PORT}/api/search`);
});

export default app;
