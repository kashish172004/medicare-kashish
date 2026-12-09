
const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// BOOK AN APPOINTMENT (PATIENT ONLY)
router.post(
  "/",
  authMiddleware,
  roleMiddleware("patient"),
  async (req, res) => {
    try {
      const { doctor_id, appointment_date, appointment_time } = req.body;

      if (!doctor_id || !appointment_date || !appointment_time) {
        return res.status(400).json({
          message: "Doctor, date and time are required"
        });
      }

      const doctor = await pool.query(
        "SELECT id FROM doctor_profiles WHERE id = $1 AND available = TRUE",
        [doctor_id]
      );

      if (doctor.rows.length === 0) {
        return res.status(404).json({
          message: "Doctor not found or unavailable"
        });
      }

      const result = await pool.query(
        `INSERT INTO appointments
         (patient_id, doctor_id, appointment_date, appointment_time)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [req.user.id, doctor_id, appointment_date, appointment_time]
      );

      res.status(201).json({
        message: "Appointment booked successfully",
        appointment: result.rows[0]
      });

    } catch (error) {
      if (error.code === "23505") {
        return res.status(409).json({
          message: "This doctor already has an appointment at that time"
        });
      }

      console.error("Booking error:", error.message);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// GET PATIENT'S APPOINTMENTS
router.get(
  "/patient",
  authMiddleware,
  roleMiddleware("patient"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT a.*, u.full_name AS doctor_name,
                dp.specialization
         FROM appointments a
         JOIN doctor_profiles dp ON a.doctor_id = dp.id
         JOIN users u ON dp.user_id = u.id
         WHERE a.patient_id = $1
         ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
        [req.user.id]
      );

      res.json({
        message: "Patient appointments fetched successfully",
        appointments: result.rows
      });

    } catch (error) {
      console.error(error.message);
      res.status(500).json({ message: "Server error" });
    }
  }
);
// GET APPOINTMENTS FOR LOGGED-IN DOCTOR
router.get(
  "/doctor",
  authMiddleware,
  roleMiddleware("doctor"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT a.*, u.full_name AS patient_name
         FROM appointments a
         JOIN doctor_profiles dp ON a.doctor_id = dp.id
         JOIN users u ON a.patient_id = u.id
         WHERE dp.user_id = $1
         ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
        [req.user.id]
      );

      res.json({
        message: "Doctor appointments fetched successfully",
        appointments: result.rows
      });
    } catch (error) {
      console.error(error.message);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// CANCEL APPOINTMENT (PATIENT ONLY)
router.patch(
  "/:id/cancel",
  authMiddleware,
  roleMiddleware("patient"),
  async (req, res) => {
    try {
      const appointmentId = Number(req.params.id);

      if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
        return res.status(400).json({
          message: "Invalid appointment ID"
        });
      }

      const result = await pool.query(
        `UPDATE appointments
         SET status = 'cancelled'
         WHERE id = $1
         AND patient_id = $2
         AND status = 'pending'
         RETURNING *`,
        [appointmentId, req.user.id]
      );

      if (result.rows.length === 0) {
        return res.status(400).json({
          message: "Appointment not found or cannot be cancelled"
        });
      }

      res.json({
        message: "Appointment cancelled successfully",
        appointment: result.rows[0]
      });

    } catch (error) {
      console.error("Cancellation error:", error.message);
      res.status(500).json({
        message: "Server error"
      });
    }
  }
);

// GET DOCTOR'S APPOINTMENTS
router.get(
  "/doctor",
  authMiddleware,
  roleMiddleware("doctor"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT a.*, u.full_name AS patient_name
         FROM appointments a
         JOIN doctor_profiles dp ON a.doctor_id = dp.id
         JOIN users u ON a.patient_id = u.id
         WHERE dp.user_id = $1
         ORDER BY a.appointment_date, a.appointment_time`,
        [req.user.id]
      );

      res.json({
        message: "Doctor appointments fetched successfully",
        appointments: result.rows
      });

    } catch (error) {
      console.error(error.message);
      res.status(500).json({ message: "Server error" });
    }
  }
);


 // UPDATE APPOINTMENT STATUS (DOCTOR ONLY)
router.patch(
  "/:id/status",
  authMiddleware,
  roleMiddleware("doctor"),
  async (req, res) => {
    try {
      const { status } = req.body;
      const appointmentId = Number(req.params.id);

      const allowedStatuses = ["confirmed", "completed", "no_show"];

      if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
        return res.status(400).json({ message: "Invalid appointment ID" });
      }

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: "Status must be confirmed, completed, or no_show"
        });
      }

      const result = await pool.query(
        `UPDATE appointments
         SET status = $1
         WHERE id = $2
           AND status IN ('pending', 'confirmed')
           AND doctor_id IN (
             SELECT id FROM doctor_profiles WHERE user_id = $3
           )
         RETURNING *`,
        [status, appointmentId, req.user.id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          message: "Appointment not found, not assigned to you, or already closed"
        });
      }

      res.json({
        message: "Appointment status updated successfully",
        appointment: result.rows[0]
      });
    } catch (error) {
      console.error("Appointment status update error:", error.message);
      res.status(500).json({ message: "Server error" });
    }
  }
);
console.log("Appointment routes loaded successfully");
module.exports = router;
