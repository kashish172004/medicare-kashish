
const bcrypt = require("bcryptjs");
const pool = require("./db");

async function createPharmacist() {
  try {
    const passwordHash = await bcrypt.hash("PharmaPass123!", 12);

    const result = await pool.query(
      `INSERT INTO users
       (full_name, email, password_hash, phone, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email)
       DO UPDATE SET
         password_hash = EXCLUDED.password_hash,
         role = EXCLUDED.role
       RETURNING id, full_name, email, role`,
      [
        "Demo Pharmacist",
        "pharmacist@example.com",
        passwordHash,
        "8888888888",
        "pharmacist"
      ]
    );

    console.log("Pharmacist account updated:", result.rows[0]);
  } catch (error) {
    console.error(error);
  } finally {
    await pool.end();
  }
}

createPharmacist();
