const bcrypt = require("bcryptjs");
const pool = require("./db");

async function createPharmacist() {
  try {
    const passwordHash = await bcrypt.hash("PharmaPass123!", 12);

    const result = await pool.query(
      `INSERT INTO users
       (full_name, email, password_hash, phone, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, full_name, email, role`,
      [
        "Demo Pharmacist",
        "pharmacist@example.com",
        passwordHash,
        "8888888888",
        "pharmacist"
      ]
    );

    console.log(result.rows[0] || "Pharmacist account already exists");
  } catch (error) {
    console.error(error.message);
  } finally {
    await pool.end();
  }
}

createPharmacist();
