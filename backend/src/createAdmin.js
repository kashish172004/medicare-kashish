
const bcrypt = require("bcryptjs");
const pool = require("./db");

async function createAdmin() {
  try {
    const passwordHash = await bcrypt.hash("AdminPass123!", 12);

    const result = await pool.query(
      `INSERT INTO users
       (full_name, email, password_hash, phone, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, full_name, email, role`,
      [
        "MediCare Admin",
        "admin@medicare.com",
        passwordHash,
        "7777777777",
        "admin"
      ]
    );

    console.log(result.rows[0] || "Admin account already exists");
  } catch (error) {
    console.error(error.message);
  } finally {
    await pool.end();
  }
}

createAdmin();
