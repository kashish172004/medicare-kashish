
const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET LOGGED-IN USER PROFILE
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, phone, role
       FROM users
       WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json({
      message: "Profile fetched successfully",
      user: result.rows[0]
    });
  } catch (error) {
    console.error("PROFILE FETCH ERROR:", error.message);
    res.status(500).json({
      message: "Server error while fetching profile"
    });
  }
});
// UPDATE LOGGED-IN USER PROFILE
router.put("/profile", authMiddleware, async (req, res) => {
  try {
    const { full_name, phone } = req.body;

    if (!full_name || !full_name.trim()) {
      return res.status(400).json({
        message: "Full name is required"
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET full_name = $1, phone = $2
       WHERE id = $3
       RETURNING id, full_name, email, phone, role`,
      [full_name.trim(), phone || null, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json({
      message: "Profile updated successfully",
      user: result.rows[0]
    });
  } catch (error) {
    console.error("PROFILE UPDATE ERROR:", error.message);
    res.status(500).json({
      message: "Server error while updating profile"
    });
  }
});

module.exports = router;
