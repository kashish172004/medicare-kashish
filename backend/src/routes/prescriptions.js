
const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// CREATE PRESCRIPTION (DOCTOR ONLY)
router.post(
  "/",
  authMiddleware,
  roleMiddleware("doctor"),
  async (req, res) => {
    const client = await pool.connect();

    try {
      const {
        appointment_id,
        diagnosis,
        notes,
        medicines
      } = req.body;

      if (!appointment_id || !Array.isArray(medicines) || medicines.length === 0) {
        return res.status(400).json({
          message: "Appointment ID and at least one medicine are required"
        });
      }

      await client.query("BEGIN");

      const appointment = await client.query(
        `SELECT a.id, a.patient_id, a.status
         FROM appointments a
         JOIN doctor_profiles dp ON a.doctor_id = dp.id
         WHERE a.id = $1 AND dp.user_id = $2
         FOR UPDATE`,
        [appointment_id, req.user.id]
      );

      if (appointment.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({
          message: "Appointment not found for this doctor"
        });
      }

      if (appointment.rows[0].status !== "confirmed") {
        await client.query("ROLLBACK");
        return res.status(400).json({
          message: "Only confirmed appointments can receive prescriptions"
        });
      }

      const patientId = appointment.rows[0].patient_id;

      const prescription = await client.query(
        `INSERT INTO prescriptions
         (appointment_id, doctor_id, patient_id, diagnosis, notes)
         VALUES (
           $1,
           (SELECT id FROM doctor_profiles WHERE user_id = $2),
           $3, $4, $5
         )
         RETURNING *`,
        [appointment_id, req.user.id, patientId, diagnosis || null, notes || null]
      );

      const prescriptionId = prescription.rows[0].id;

      for (const medicine of medicines) {
        if (
          !Number.isInteger(Number(medicine.medicine_id)) ||
          !Number.isInteger(Number(medicine.quantity)) ||
          Number(medicine.quantity) <= 0
        ) {
          throw new Error("Invalid medicine ID or quantity");
        }

        const medicineCheck = await client.query(
          "SELECT id FROM medicines WHERE id = $1",
          [medicine.medicine_id]
        );

        if (medicineCheck.rows.length === 0) {
          throw new Error(`Medicine ${medicine.medicine_id} does not exist`);
        }

        await client.query(
          `INSERT INTO prescription_items
           (prescription_id, medicine_id, dosage, duration, quantity)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            prescriptionId,
            medicine.medicine_id,
            medicine.dosage || null,
            medicine.duration || null,
            Number(medicine.quantity)
          ]
        );
      }

      await client.query("COMMIT");

      res.status(201).json({
        message: "Prescription created successfully",
        prescription: prescription.rows[0]
      });

    } catch (error) {
      await client.query("ROLLBACK");
      console.error("Prescription error:", error.message);
      res.status(400).json({ message: error.message });

    } finally {
      client.release();
    }
  }
);

// GET PATIENT PRESCRIPTIONS
router.get(
  "/patient",
  authMiddleware,
  roleMiddleware("patient"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT p.*, u.full_name AS doctor_name
         FROM prescriptions p
         JOIN doctor_profiles dp ON p.doctor_id = dp.id
         JOIN users u ON dp.user_id = u.id
         WHERE p.patient_id = $1
         ORDER BY p.created_at DESC`,
        [req.user.id]
      );

      res.json({
        message: "Patient prescriptions fetched successfully",
        prescriptions: result.rows
      });

    } catch (error) {
      console.error(error.message);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// GET DOCTOR PRESCRIPTIONS
router.get(
  "/doctor",
  authMiddleware,
  roleMiddleware("doctor"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT p.*, u.full_name AS patient_name
         FROM prescriptions p
         JOIN users u ON p.patient_id = u.id
         JOIN doctor_profiles dp ON p.doctor_id = dp.id
         WHERE dp.user_id = $1
         ORDER BY p.created_at DESC`,
        [req.user.id]
      );

      res.json({
        message: "Doctor prescriptions fetched successfully",
        prescriptions: result.rows
      });

    } catch (error) {
      console.error(error.message);
      res.status(500).json({ message: "Server error" });
    }
  }
);

module.exports = router;
