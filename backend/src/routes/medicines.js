
const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// GET: View all medicines
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM medicines ORDER BY name ASC`
    );

    res.json({
      message: "Medicines fetched successfully",
      medicines: result.rows
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET: View one medicine
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM medicines WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Medicine not found" });
    }

    res.json({
      message: "Medicine fetched successfully",
      medicine: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Add medicine (pharmacist or admin only)
router.post(
  "/",
  authMiddleware,
  roleMiddleware("pharmacist", "admin"),
  async (req, res) => {
    try {
      const { name, description, price, stock_quantity, expiry_date } = req.body;

      if (
        !name ||
        price === undefined ||
        stock_quantity === undefined ||
        Number(price) < 0 ||
        !Number.isInteger(Number(stock_quantity)) ||
        Number(stock_quantity) < 0
      ) {
        return res.status(400).json({
          message: "Valid name, price and stock quantity are required"
        });
      }

      const result = await pool.query(
        `INSERT INTO medicines
         (name, description, price, stock_quantity, expiry_date)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [name, description || null, price, stock_quantity, expiry_date || null]
      );

      res.status(201).json({
        message: "Medicine added successfully",
        medicine: result.rows[0]
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// PUT: Update medicine (pharmacist or admin only)
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("pharmacist", "admin"),
  async (req, res) => {
    try {
      const { name, description, price, stock_quantity, expiry_date } = req.body;

      if (
        !name ||
        price === undefined ||
        stock_quantity === undefined ||
        Number(price) < 0 ||
        !Number.isInteger(Number(stock_quantity)) ||
        Number(stock_quantity) < 0
      ) {
        return res.status(400).json({
          message: "Valid name, price and stock quantity are required"
        });
      }

      const result = await pool.query(
        `UPDATE medicines
         SET name = $1,
             description = $2,
             price = $3,
             stock_quantity = $4,
             expiry_date = $5
         WHERE id = $6
         RETURNING *`,
        [
          name,
          description || null,
          price,
          stock_quantity,
          expiry_date || null,
          req.params.id
        ]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Medicine not found" });
      }

      res.json({
        message: "Medicine updated successfully",
        medicine: result.rows[0]
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// DELETE: Delete medicine (admin only)
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  async (req, res) => {
    try {
      const result = await pool.query(
        "DELETE FROM medicines WHERE id = $1 RETURNING id",
        [req.params.id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Medicine not found" });
      }

      res.json({ message: "Medicine deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;
