
const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// CREATE DOCTOR PROFILE
router.post("/profile", authMiddleware, roleMiddleware("doctor"), async (req, res) => {
  try {
    const { specialization, qualification, consultation_fee } = req.body;

    if (!specialization) {
      return res.status(400).json({
        message: "Specialization is required"
      });
    }

    const result = await pool.query(
      `INSERT INTO doctor_profiles
       (user_id, specialization, qualification, consultation_fee)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        req.user.id,
        specialization,
        qualification || null,
        consultation_fee || 0
      ]
    );

    res.status(201).json({
      message: "Doctor profile created successfully",
      doctor: result.rows[0]
    });

  } catch (error) {
    console.error("Doctor profile error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        message: "Doctor profile already exists"
      });
    }

    res.status(500).json({ message: "Server error" });
  }
});

// GET ALL AVAILABLE DOCTORS
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT dp.id, u.full_name, u.email, u.phone,
              dp.specialization, dp.qualification,
              dp.consultation_fee
       FROM doctor_profiles dp
       JOIN users u ON dp.user_id = u.id
       WHERE dp.available = TRUE
       ORDER BY u.full_name`
    );

    res.json({
      message: "Doctors fetched successfully",
      doctors: result.rows
    });

  } catch (error) {
    console.error("Fetch doctors error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// GET DOCTOR BY ID
router.get("/:id", async (req, res) => {
  try {
    const doctorId = Number(req.params.id);

    if (!Number.isInteger(doctorId) || doctorId <= 0) {
      return res.status(400).json({ message: "Invalid doctor ID" });
    }

    const result = await pool.query(
      `SELECT dp.id, u.full_name, u.email, u.phone,
              dp.specialization, dp.qualification,
              dp.consultation_fee
       FROM doctor_profiles dp
       JOIN users u ON dp.user_id = u.id
       WHERE dp.id = $1 AND dp.available = TRUE`,
      [doctorId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json({ doctor: result.rows[0] });

  } catch (error) {
    console.error("Doctor fetch error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
