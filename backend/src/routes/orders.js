
const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// Patient places an order
router.post("/", authMiddleware, roleMiddleware("patient"), async (req, res) => {
  const { medicines } = req.body;

  if (!Array.isArray(medicines) || medicines.length === 0) {
    return res.status(400).json({ message: "Please provide at least one medicine" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    let totalAmount = 0;
    const orderItems = [];

    for (const item of medicines) {
      const quantity = Number(item.quantity);
      const medicineId = Number(item.medicine_id);

      if (!Number.isInteger(medicineId) || medicineId <= 0 ||
          !Number.isInteger(quantity) || quantity <= 0) {
        throw new Error("Invalid medicine ID or quantity");
      }

      const result = await client.query(
        "SELECT * FROM medicines WHERE id = $1 FOR UPDATE",
        [medicineId]
      );

      if (!result.rows.length) throw new Error("Medicine not found");

      const medicine = result.rows[0];

      if (medicine.expiry_date && new Date(medicine.expiry_date) < new Date()) {
        throw new Error(`${medicine.name} has expired`);
      }

      if (medicine.stock_quantity < quantity) {
        throw new Error(`Insufficient stock for ${medicine.name}`);
      }

      const unitPrice = Number(medicine.price);
      totalAmount += unitPrice * quantity;

      orderItems.push({ medicine_id: medicineId, quantity, unit_price: unitPrice });

      await client.query(
        "UPDATE medicines SET stock_quantity = stock_quantity - $1 WHERE id = $2",
        [quantity, medicineId]
      );
    }

    const orderResult = await client.query(
      `INSERT INTO medicine_orders (patient_id, total_amount, status)
       VALUES ($1, $2, 'pending') RETURNING *`,
      [req.user.id, totalAmount]
    );

    const order = orderResult.rows[0];

    for (const item of orderItems) {
      await client.query(
        `INSERT INTO medicine_order_items (order_id, medicine_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4)`,
        [order.id, item.medicine_id, item.quantity, item.unit_price]
      );
    }

    await client.query("COMMIT");
    res.status(201).json({ message: "Medicine order placed successfully", order, items: orderItems });
  } catch (error) {
    await client.query("ROLLBACK");
    res.status(400).json({ message: error.message });
  } finally {
    client.release();
  }
});

// Patient views their orders
router.get("/patient", authMiddleware, roleMiddleware("patient"), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.id AS order_id, o.total_amount, o.status, o.created_at,
       COALESCE(json_agg(json_build_object(
         'medicine_id', m.id, 'medicine_name', m.name,
         'quantity', oi.quantity, 'unit_price', oi.unit_price
       )) FILTER (WHERE oi.id IS NOT NULL), '[]') AS items
       FROM medicine_orders o
       LEFT JOIN medicine_order_items oi ON o.id = oi.order_id
       LEFT JOIN medicines m ON oi.medicine_id = m.id
       WHERE o.patient_id = $1
       GROUP BY o.id ORDER BY o.created_at DESC`,
      [req.user.id]
    );

    res.json({ message: "Patient orders fetched successfully", orders: result.rows });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Pharmacist/admin views all orders
router.get("/", authMiddleware, roleMiddleware("pharmacist", "admin"), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.id AS order_id, o.patient_id, u.full_name AS patient_name,
       o.total_amount, o.status, o.created_at,
       COALESCE(json_agg(json_build_object(
         'medicine_id', m.id, 'medicine_name', m.name,
         'quantity', oi.quantity, 'unit_price', oi.unit_price
       )) FILTER (WHERE oi.id IS NOT NULL), '[]') AS items
       FROM medicine_orders o
       JOIN users u ON o.patient_id = u.id
       LEFT JOIN medicine_order_items oi ON o.id = oi.order_id
       LEFT JOIN medicines m ON oi.medicine_id = m.id
       GROUP BY o.id, u.full_name ORDER BY o.created_at DESC`
    );

    res.json({ message: "All medicine orders fetched successfully", orders: result.rows });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Pharmacist/admin updates order status
router.patch("/:id/status", authMiddleware, roleMiddleware("pharmacist", "admin"), async (req, res) => {
  try {
    console.log("ORDER STATUS UPDATE REQUEST:", {
  id: req.params.id,
  body: req.body,
  user: req.user
});

const { status } = req.body;
    const allowedStatuses = ["pending", "processing", "completed", "cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }
console.log("UPDATING ORDER:", req.params.id, status);
    const result = await pool.query(
  `UPDATE medicine_orders SET status = $1
   WHERE id = $2 RETURNING *`,
  [status, req.params.id]
);

    if (!result.rows.length) {
console.log("NO ORDER ROW FOUND:", req.params.id);
      return res.status(404).json({ message: "Order not found or cannot be updated" });
    }

    res.json({ message: "Order status updated successfully", order: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
