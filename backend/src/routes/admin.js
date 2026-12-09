
const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();
console.log("USER ROUTES LOADED - PROFILE UPDATE ENABLED");
// Get all users
router.get("/users", authMiddleware, roleMiddleware("admin"), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, phone, role, created_at
       FROM users ORDER BY id`
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

// Get all doctors
router.get("/doctors", authMiddleware, roleMiddleware("admin"), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.full_name, u.email, d.specialization,
              d.qualification, d.consultation_fee
       FROM users u
       JOIN doctor_profiles d ON d.user_id = u.id
       ORDER BY u.id`
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch doctors" });
  }
});

// Get all appointments
router.get("/appointments", authMiddleware, roleMiddleware("admin"), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.*, p.full_name AS patient_name,
              d.full_name AS doctor_name
       FROM appointments a
       JOIN users p ON p.id = a.patient_id
       JOIN doctor_profiles dp ON dp.id = a.doctor_id
       JOIN users d ON d.id = dp.user_id
       ORDER BY a.id DESC`
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
});

// Get all medicine orders
router.get("/orders", authMiddleware, roleMiddleware("admin"), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, u.full_name AS patient_name
       FROM medicine_orders o
       JOIN users u ON u.id = o.patient_id
       ORDER BY o.id DESC`
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch orders" });
  }
});

// Update user role
router.patch("/users/:id/role", authMiddleware, roleMiddleware("admin"), async (req, res) => {
  try {
    const { role } = req.body;
    const allowedRoles = ["patient", "doctor", "pharmacist", "admin"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const result = await pool.query(
      `UPDATE users SET role = $1
       WHERE id = $2
       RETURNING id, full_name, email, role`,
      [role, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: "User role updated successfully",
      user: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update user role" });
  }
});

  // Update patient details
router.put("/users/:id", authMiddleware, roleMiddleware("admin"), async (req, res) => {
  try {
    const { full_name, email, phone } = req.body;

    const result = await pool.query(
      `UPDATE users
       SET full_name = $1, email = $2, phone = $3
       WHERE id = $4 AND role = 'patient'
       RETURNING id, full_name, email, phone, role`,
      [full_name, email, phone, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json({
      message: "Patient updated successfully",
      patient: result.rows[0]
    });
  } catch (error) {
    console.error("Patient update error:", error);
    res.status(500).json({ message: "Failed to update patient" });
  }
}); 

 // Delete patient
router.delete("/users/:id", authMiddleware, roleMiddleware("admin"), async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM users
       WHERE id = $1 AND role = 'patient'
       RETURNING id, full_name`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json({
      message: "Patient deleted successfully",
      patient: result.rows[0]
    });
  } catch (error) {
    console.error("Patient deletion error:", error);

    if (error.code === "23503") {
      return res.status(409).json({
        message: "Cannot delete patient because related records exist."
      });
    }

    res.status(500).json({ message: "Failed to delete patient" });
  }
});
 
// Get admin dashboard statistics
router.get("/stats", authMiddleware, roleMiddleware("admin"), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'patient') AS total_patients,
        (SELECT COUNT(*) FROM users WHERE role = 'doctor') AS total_doctors,
        (SELECT COUNT(*) FROM appointments) AS total_appointments,
        (SELECT COUNT(*) FROM medicine_orders) AS total_orders
    `);

    res.json({
      stats: result.rows[0]
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({ message: "Failed to fetch dashboard statistics" });
  }
});

module.exports = router;
