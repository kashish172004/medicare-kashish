
const bcrypt = require("bcryptjs");
const pool = require("./db");

async function createDoctor() {
  try {
    const passwordHash = await bcrypt.hash("DoctorPass123!", 12);

    const userResult = await pool.query(
      `INSERT INTO users
       (full_name, email, password_hash, phone, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email)
       DO UPDATE SET
         password_hash = EXCLUDED.password_hash,
         role = EXCLUDED.role
       RETURNING id, full_name, email, role`,
      [
        "Dr Demo",
        "doctor@example.com",
        passwordHash,
        "9999999999",
        "doctor"
      ]
    );

    const doctor = userResult.rows[0];

    const profileResult = await pool.query(
      `INSERT INTO doctor_profiles
       (user_id, specialization, qualification, consultation_fee, available)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id)
       DO UPDATE SET
         specialization = EXCLUDED.specialization,
         qualification = EXCLUDED.qualification
       RETURNING *`,
      [doctor.id, "Cardiology", "MBBS, MD", 500, true]
    );

    console.log("Doctor account created successfully!");
    console.log(doctor);
    console.log("Doctor profile:");
    console.log(profileResult.rows[0]);

  } catch (error) {
    console.error("Doctor creation error:", error);
  } finally {
    await pool.end();
  }
}

createDoctor();
