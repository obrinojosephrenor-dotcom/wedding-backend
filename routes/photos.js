import express from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
});

const router = express.Router();

// POST /api/photos/upload — guest uploads photo via QR code
router.post("/upload", upload.single("photo"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No photo file provided" });
    }

    const { tableNumber, guestName } = req.body;

    // Upload to Cloudinary
    const cloudResult = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: "wedding-guests",
          tags:   [`table-${tableNumber}`],
          transformation: [{ quality: "auto", fetch_format: "auto" }],
        },
        (err, result) => (err ? reject(err) : resolve(result))
      ).end(req.file.buffer);
    });

    // Save metadata to Supabase
    const { data, error } = await supabase.from("photos").insert([{
      url:          cloudResult.secure_url,
      public_id:    cloudResult.public_id,
      table_number: tableNumber || "unknown",
      guest_name:   guestName  || "Anonymous",
    }]).select();

    if (error) throw error;

    res.json({ success: true, url: cloudResult.secure_url, data });
  } catch (err) {
    console.error("Upload Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/photos — fetch all guest photos for gallery
router.get("/", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("photos")
      .select("*")
      .order("uploaded_at", { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;