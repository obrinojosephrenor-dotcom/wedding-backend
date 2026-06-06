import express from "express";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const router = express.Router();

// POST /api/rsvp — guest submits RSVP
router.post("/", async (req, res) => {
  try {
    const {
      guestName, email, mobile,
      attending, guestCount,
      dietary, message
    } = req.body;

    if (!guestName) {
      return res.status(400).json({ error: "Guest name is required" });
    }

    const { data, error } = await supabase.from("rsvps").insert([{
      guest_name:  guestName,
      email:       email || null,
      mobile:      mobile || null,
      attending:   attending || "yes",
      guest_count: Number(guestCount) || 1,
      dietary:     dietary || null,
      message:     message || null,
    }]).select();

    if (error) throw error;

    res.json({ success: true, message: "RSVP received! See you at the wedding ✦", data });
  } catch (err) {
    console.error("RSVP Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/rsvp — fetch all RSVPs (admin use)
router.get("/", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("rsvps")
      .select("*")
      .order("submitted_at", { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;