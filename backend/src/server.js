
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

const authRoutes = require("./routes/auth");
const orderRoutes = require("./routes/orders");
const userRoutes = require("./routes/user");
const doctorRoutes = require("./routes/doctors");
const appointmentRoutes = require("./routes/appointments");
const prescriptionRoutes = require("./routes/prescriptions");
const medicineRoutes = require("./routes/medicines");
const adminRoutes = require("./routes/admin");

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "MediCare API is running successfully!"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/prescriptions", prescriptionRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`MediCare backend running on port ${PORT}`);
});
