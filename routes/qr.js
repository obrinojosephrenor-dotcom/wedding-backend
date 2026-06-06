import express from "express";
import QRCode from "qrcode";
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();

const SITE_URL = process.env.SITE_URL || "http://localhost:5173";

// GET /api/qr/table/:number — generate QR code for a table
router.get("/table/:number", async (req, res) => {
  try {
    const { number } = req.params;
    const uploadUrl = `${SITE_URL}/upload?table=${number}`;

    const qrCode = await QRCode.toDataURL(uploadUrl, {
      width: 400,
      margin: 2,
      color: {
        dark:  "#C8A96E",  // champagne gold
        light: "#FAF6F0",  // ivory background
      },
    });

    res.json({
      success:     true,
      tableNumber: number,
      uploadUrl,
      qrCode,       // base64 PNG — paste into <img src="..."> directly
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/qr/all/:tables — generate QR codes for all tables at once
router.get("/all/:tables", async (req, res) => {
  try {
    const total = parseInt(req.params.tables);
    if (isNaN(total) || total > 50) {
      return res.status(400).json({ error: "Invalid table count (max 50)" });
    }

    const results = await Promise.all(
      Array.from({ length: total }, async (_, i) => {
        const number = i + 1;
        const uploadUrl = `${SITE_URL}/upload?table=${number}`;
        const qrCode = await QRCode.toDataURL(uploadUrl, {
          width: 400,
          margin: 2,
          color: { dark: "#C8A96E", light: "#FAF6F0" },
        });
        return { tableNumber: number, uploadUrl, qrCode };
      })
    );

    res.json({ success: true, tables: results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;