import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import rsvpRoutes   from "./routes/rsvp.js";
import photoRoutes  from "./routes/photos.js";
import qrRoutes     from "./routes/qr.js";

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  process.env.FRONTEND_URL,         // ← your Vercel URL goes here later
].filter(Boolean);

app.use(cors({
  origin:      (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/rsvp",   rsvpRoutes);
app.use("/api/photos", photoRoutes);
app.use("/api/qr",     qrRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Wedding API is running ✦" });
});

app.listen(PORT, () => {
  console.log(`✦ Server running on http://localhost:${PORT}`);
});