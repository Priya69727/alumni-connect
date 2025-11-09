const express = require("express");
const router = express.Router();
const db = require('../db');

// ✅ Register alumni (plain password, no hashing)
router.post("/register", async (req, res) => {
  const { name, email, password, batch_year } = req.body;

  if (!name || !email || !password || !batch_year) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const [existing] = await db.query("SELECT * FROM alumni WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const [result] = await db.query(
      "INSERT INTO alumni (name, email, password, batch_year) VALUES (?, ?, ?, ?)",
      [name, email, password, batch_year]
    );

    res.json({ alumni_id: result.insertId });
  } catch (err) {
    console.error("Registration failed:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ✅ Login alumni (plain password check)
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const [results] = await db.query("SELECT * FROM alumni WHERE email = ?", [email]);

    if (results.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const user = results[0];
    if (user.password !== password) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    res.json({ success: true, alumni: user });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Database error" });
  }
});
router.get("/auth/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query("SELECT * FROM alumni WHERE alumni_id = ?", [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Alumni not found" });
    }

    const alumni = rows[0];
    res.json({
      success: true,
      name: alumni.name,
      email: alumni.email,
      batch_year: alumni.batch_year,
      job_title: alumni.job_title || ""
    });
  } catch (err) {
    console.error("Error fetching profile:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
