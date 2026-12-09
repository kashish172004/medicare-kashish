const bcrypt = require("bcryptjs");
const pool = require("./db");

async function createDoctor() {
  try {
    const passwordHash = await bcrypt.hash("DoctorPass123!", 12);

    const result = await pool.query(
      `INSERT INTO users
       (full_name, email, password_hash, phone, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, full_name, email, role`,
      [
        "Dr Demo",
        "doctor@example.com",
        passwordHash,
        "9999999999",
        "doctor"
      ]
    );

    console.log(result.rows[0] || "Doctor account already exists");
  } catch (error) {
    console.error(error.message);
  } finally {
    await pool.end();
  }
}

createDoctor();