
import { useState, useEffect } from "react";
import { loginUser, apiRequest, logout } from "./api";
import "./App.css";

function App() {
  const [email, setEmail] = useState("");
  const [orders, setOrders] = useState([]);
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [medicines, setMedicines] = useState([]);
  const [quantity, setQuantity] = useState({});
  const [prescriptions, setPrescriptions] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("Dashboard");
const [medicineName, setMedicineName] = useState("");
const [medicineDescription, setMedicineDescription] = useState("");
const [medicinePrice, setMedicinePrice] = useState("");
const [medicineStock, setMedicineStock] = useState("");
const [medicineExpiry, setMedicineExpiry] = useState("");
const [medicineMessage, setMedicineMessage] = useState("");

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
   const [doctorAppointments, setDoctorAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState("");
const [diagnosis, setDiagnosis] = useState("");
const [prescriptionNotes, setPrescriptionNotes] = useState("");
const [prescriptionMedicine, setPrescriptionMedicine] = useState("");
const [dosage, setDosage] = useState("");
const [duration, setDuration] = useState("");
const [prescriptionQuantity, setPrescriptionQuantity] = useState(1);

 const [selectedDoctor, setSelectedDoctor] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
const [adminStats, setAdminStats] = useState({
  total_patients: 0,
  total_doctors: 0,
  total_appointments: 0,
  total_orders: 0,
});

const [adminPatients, setAdminPatients] = useState([]);
const [adminAppointments, setAdminAppointments] = useState([]);
  const [editingPatient, setEditingPatient] = useState(null);
const [editPatientName, setEditPatientName] = useState("");
const [editPatientEmail, setEditPatientEmail] = useState("");
const [editPatientPhone, setEditPatientPhone] = useState("");
const [profileName, setProfileName] = useState("");
const [profilePhone, setProfilePhone] = useState("");
const [profileMessage, setProfileMessage] = useState(""); 
// UPDATE PROFILE
async function handleUpdateProfile(e) {
  e.preventDefault();
  setProfileMessage("");

  try {
    const result = await apiRequest("/users/profile", {
      method: "PUT",
      body: JSON.stringify({
        full_name: profileName,
        phone: profilePhone,
      }),
    });

    setProfileMessage(result.message || "Profile updated successfully!");
    setUser((prev) => ({
      ...prev,
      ...result.user,
    }));
  } catch (err) {
    setProfileMessage(err.message || "Profile update failed");
  }
}
// LOGIN
  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await loginUser(email, password);
      const profile = await apiRequest("/users/profile");
      setUser(profile.user);
    setProfileName(profile.user.full_name || "");
setProfilePhone(profile.user.phone || "");
} catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // LOGOUT
  function handleLogout() {
    logout();
    setUser(null);
    setEmail("");
    setPassword("");
    setError("");
    setActiveTab("Dashboard");
    setDoctors([]);
    setAppointments([]);
  }

  // LOAD DOCTORS
  async function loadDoctors() {
    try {
      const data = await apiRequest("/doctors");
      setDoctors(data.doctors || []);
    } catch (err) {
      setError(err.message);
    }
  }

  // LOAD PATIENT APPOINTMENTS
  async function loadAppointments() {
    try {
      const data = await apiRequest("/appointments/patient");
      setAppointments(data.appointments || []);
    } catch (err) {
      setBookingMessage(err.message);
    }
  }

// LOAD DOCTOR APPOINTMENTS
async function loadDoctorAppointments() {
  try {
    const data = await apiRequest("/appointments/doctor");
    console.log("DOCTOR APPOINTMENTS:", data);
    setDoctorAppointments(data.appointments || []);
  } catch (err) {
    console.error("DOCTOR APPOINTMENTS ERROR:", err);
    setError(err.message);
  }
}  
// CREATE DOCTOR PRESCRIPTION
async function handleCreatePrescription(e) {
  e.preventDefault();

  try {
    const result = await apiRequest("/prescriptions", {
      method: "POST",
      body: JSON.stringify({
        appointment_id: Number(selectedAppointment),
        diagnosis,
        notes: prescriptionNotes,
        medicines: [
          {
            medicine_id: Number(prescriptionMedicine),
            dosage,
            duration,
            quantity: Number(prescriptionQuantity),
          },
        ],
      }),
    });

    setBookingMessage(result.message || "Prescription created successfully!");

    setDiagnosis("");
    setPrescriptionNotes("");
    setPrescriptionMedicine("");
    setDosage("");
    setDuration("");
    setPrescriptionQuantity(1);

  } catch (err) {
    setBookingMessage("Prescription failed: " + err.message);
  }
}


// UPDATE DOCTOR APPOINTMENT STATUS
async function updateDoctorAppointmentStatus(appointmentId, status) {
  try {
    await apiRequest(`/appointments/${appointmentId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });

    await loadDoctorAppointments();
    alert(`Appointment marked as ${status.replace("_", " ")} successfully!`);
  } catch (err) {
    alert(err.message);
  }
}

  // LOAD PATIENT PRESCRIPTIONS
  async function loadPrescriptions()
 {
    try {
      const data = await apiRequest("/prescriptions/patient");
      console.log("PRESCRIPTION DATA:", data);
      setPrescriptions(data.prescriptions || []);
    } catch (err) {
      console.error("PRESCRIPTION ERROR:", err);
      setBookingMessage(err.message);
    }
  }

// LOAD MEDICINES
async function loadMedicines() {
  try {
    const data = await apiRequest("/medicines");
    setMedicines(data.medicines || []);
  } catch (err) {
    setBookingMessage(err.message);
  }
}
async function handleAddMedicine(e) {
  e.preventDefault();

  try {
    const result = await apiRequest("/medicines", {
      method: "POST",
      body: JSON.stringify({
        name: medicineName,
        description: medicineDescription,
        price: Number(medicinePrice),
        stock_quantity: Number(medicineStock),
        expiry_date: medicineExpiry || null,
      }),
    });

    setMedicineMessage(result.message || "Medicine added successfully!");
    setMedicineName("");
    setMedicineDescription("");
    setMedicinePrice("");
    setMedicineStock("");
    setMedicineExpiry("");

    await loadMedicines();
  } catch (err) {
    setMedicineMessage(err.message);
  }
}

async function handleUpdateMedicine(medicine) {
  const newPrice = prompt("Enter updated price:", medicine.price);
  if (newPrice === null) return;

  const newStock = prompt(
    "Enter updated stock quantity:",
    medicine.stock_quantity
  );
  if (newStock === null) return;

  if (
    newPrice.trim() === "" ||
    newStock.trim() === "" ||
    Number(newPrice) < 0 ||
    Number(newStock) < 0 ||
    !Number.isInteger(Number(newStock))
  ) {
    alert("Please enter a valid price and whole-number stock quantity.");
    return;
  }

  try {
    const result = await apiRequest(`/medicines/${medicine.id}`, {
      method: "PUT",
      body: JSON.stringify({
        name: medicine.name,
        description: medicine.description,
        price: Number(newPrice),
        stock_quantity: Number(newStock),
        expiry_date: medicine.expiry_date || null,
      }),
    });

    setMedicineMessage(result.message || "Medicine updated successfully!");
    await loadMedicines();
  } catch (err) {
    alert(err.message);
  }
}

async function handleDeleteMedicine(medicine) {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${medicine.name}?`
  );

  if (!confirmed) return;

  try {
    const result = await apiRequest(`/medicines/${medicine.id}`, {
      method: "DELETE",
    });

    setMedicineMessage(result.message || "Medicine deleted successfully!");
    await loadMedicines();
  } catch (err) {
    alert(err.message);
  }
}
// LOAD PATIENT ORDERS
async function loadOrders() {
  try {
    const data = await apiRequest(
  user.role === "patient" ? "/orders/patient" : "/orders"
);
    console.log("LOAD ORDERS FUNCTION CALLED");
    console.log("PATIENT ORDERS:", data);
     console.log("FIRST ORDER OBJECT:", data.orders?.[0]);
    setOrders(data.orders || []);
  } catch (err) {
    console.error("ORDER HISTORY ERROR:", err);
    setBookingMessage(err.message);
  }
}

// PLACE MEDICINE ORDER
async function handlePlaceOrder(medicineId) {
  console.log("PLACE ORDER CLICKED:", medicineId);

  try {
    const result = await apiRequest("/orders", {
      method: "POST",
      body: JSON.stringify({
        medicines: [
          {
            medicine_id: medicineId,
            quantity: Number(quantity[medicineId] || 1),
          },
        ],
      }),
    });

    console.log("ORDER API RESPONSE:", result);
    
    setBookingMessage(result.message || "Order placed successfully!");
setQuantity((prev) => ({ ...prev, [medicineId]: 1 }));

await loadOrders();
await loadMedicines();
  } catch (err) {
    setBookingMessage("Order failed: " + err.message);
  }
}
  // BOOK APPOINTMENT
  async function handleBookAppointment(e) {
    e.preventDefault();
    setBookingMessage("");

    try {
      const result = await apiRequest("/appointments", {
        method: "POST",
        body: JSON.stringify({
          doctor_id: Number(selectedDoctor),
          appointment_date: appointmentDate,
          appointment_time: appointmentTime,
        }),
      });
async function loadPrescriptions() {
  try {
    const data = await apiRequest("/prescriptions/patient");
    console.log("PRESCRIPTION DATA:", data);
    setPrescriptions(data.prescriptions || []);
  } catch (err) {
    console.error("PRESCRIPTION ERROR:", err);
    setBookingMessage(err.message);
  }
}      
setBookingMessage(
        result.message || "Appointment booked successfully!"
      );

      setSelectedDoctor("");
      setAppointmentDate("");
      setAppointmentTime("");

      await loadAppointments();
    } catch (err) {
      setBookingMessage(err.message);
    }
  }

  // CANCEL PENDING APPOINTMENT
  async function handleCancelAppointment(id) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const result = await apiRequest(`/appointments/${id}/cancel`, {
        method: "PATCH",
      });

      setBookingMessage(
        result.message || "Appointment cancelled successfully!"
      );

      await loadAppointments();
    } catch (err) {
      setBookingMessage("Cancellation failed: " + err.message);

    }
  }
// LOAD ADMIN DASHBOARD STATISTICS
async function loadAdminStats() {
  try {
    const data = await apiRequest("/admin/stats");
    setAdminStats(data.stats);
  } catch (err) {
    console.error("ADMIN STATS ERROR:", err);
    setError(err.message);
  }
}  
// LOAD ADMIN PATIENTS
async function loadAdminPatients() {
  try {
    const data = await apiRequest("/admin/users");
    setAdminPatients(data.filter((person) => person.role === "patient"));
  } catch (err) {
    console.error("ADMIN PATIENTS ERROR:", err);
    setError(err.message);
  }
}

// LOAD ADMIN APPOINTMENTS
async function loadAdminAppointments() {
  try {
    const data = await apiRequest("/admin/appointments");
    console.log("ADMIN APPOINTMENTS:", data);
    setAdminAppointments(data);
  } catch (err) {
    console.error("ADMIN APPOINTMENTS ERROR:", err);
    setError(err.message);
  }
}
// SAVE PATIENT CHANGES
async function savePatientChanges(e) {
  e.preventDefault();

  try {
    const result = await apiRequest(`/admin/users/${editingPatient}`, {
      method: "PUT",
      body: JSON.stringify({
        full_name: editPatientName,
        email: editPatientEmail,
        phone: editPatientPhone,
      }),
    });

    alert(result.message || "Patient updated successfully!");
    setEditingPatient(null);
    loadAdminPatients();
  } catch (err) {
    alert(err.message);
  }
}
 // LOAD DATA WHEN TAB CHANGES
useEffect(() => {
  if (!user) return;
if (activeTab === "Dashboard" && user.role === "admin") {
  loadAdminStats();
}
 if (activeTab === "Patients" && user.role === "admin") {
  loadAdminPatients();
}

if (activeTab === "Appointments" && user.role === "admin") {
  loadAdminAppointments();
}

  console.log("ACTIVE TAB:", activeTab, "ROLE:", user.role);

  if (activeTab === "Doctors" || activeTab === "Appointments") {
    loadDoctors();
  }

  if (activeTab === "Appointments" && user.role === "patient") {
    loadAppointments();
  }
if (activeTab === "Appointments" && user.role === "doctor") {
  loadDoctorAppointments();
}
  if (activeTab === "Orders" && (user.role === "pharmacist" || user.role === "admin")) {
  loadOrders();
}
if (activeTab === "Prescriptions" && user.role === "patient") {
  loadPrescriptions();
}

if (activeTab === "Profile" && user.role === "patient") {
  loadProfile();
}

 if (
  activeTab === "Medicines" ||
  (activeTab === "Appointments" && user.role === "doctor")
) {
  loadMedicines();
}

}, [activeTab, user]);
const menuItems =
  user?.role === "doctor"
    ? ["Dashboard", "Appointments", "Prescriptions"]
    : user?.role === "pharmacist"
    ? ["Dashboard", "Medicines", "Orders"]
    : user?.role === "admin"
    ? ["Dashboard", "Doctors", "Patients", "Appointments", "Medicines", "Orders"]
    : [
        "Dashboard",
        "Doctors",
        "Appointments",
        "Prescriptions",
        "Medicines",
        "Orders",
        "Profile",
      ];
// LOGIN PAGE
  if (!user) {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="login-logo">
            <h1>MediCare</h1>
          </div>

          <p className="login-subtitle">
            Smart Hospital & Pharmacy Management System
          </p>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <p className="login-error">{error}</p>}

            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="login-footer">
            MediCare · Your Health, Our Priority
          </p>
        </div>
      </div>
    );
  }

  // MAIN APPLICATION
// LOAD PROFILE
async function loadProfile() {
console.log("LOAD PROFILE FUNCTION CALLED");
  try {
    const result = await apiRequest("/users/profile");
    setProfileName(result.user.full_name || "");
    setProfilePhone(result.user.phone || "");
  } catch (err) {
    setProfileMessage(err.message);
  }
}
  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">+</div>
          <h2>MediCare</h2>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              type="button"
              className={`menu-item ${
                activeTab === item ? "active" : ""
              }`}
              onClick={() => {
                setActiveTab(item);
                setError("");
                setBookingMessage("");
              }}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="menu-item"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="welcome">
            <h2>Welcome, {user.full_name}</h2>
            <p>
              {user.role?.charAt(0).toUpperCase() +
                user.role?.slice(1)}{" "}
              
            </p>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>{user.full_name}</span>
            <div className="top-avatar">
              {user.full_name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="content">
          {error && <p className="login-error">{error}</p>}

         
{/* DASHBOARD */}
{activeTab === "Dashboard" && (
  <>
    <div className="page-heading">
      <div>
        <h2>Dashboard Overview</h2>
        <p>Welcome to your MediCare dashboard.</p>
      </div>
    </div>

    {user.role === "admin" ? (
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">P</div>
          <h3>Total Patients</h3>
          <p>{adminStats.total_patients}</p>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">D</div>
          <h3>Total Doctors</h3>
          <p>{adminStats.total_doctors}</p>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">A</div>
          <h3>Total Appointments</h3>
          <p>{adminStats.total_appointments}</p>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">O</div>
          <h3>Total Orders</h3>
          <p>{adminStats.total_orders}</p>
        </div>
      </div>
    ) : (
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">+</div>
          <h3>Doctors</h3>
          <p>Find available doctors</p>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">A</div>
          <h3>Appointments</h3>
          <p>Manage your appointments</p>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">P</div>
          <h3>Prescriptions</h3>
          <p>View prescriptions</p>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">M</div>
          <h3>Medicines</h3>
          <p>Explore pharmacy medicines</p>
        </div>
      </div>
    )}

    <div className="panel">
      <h2>Quick Actions</h2>

      <button
        className="primary-button"
        onClick={() => setActiveTab("Appointments")}
      >
        Book an Appointment
      </button>

      <button
        className="text-button"
        onClick={() => setActiveTab("Doctors")}
      >
        View Doctors
      </button>
    </div>
  </>
)}
{/* PATIENT DOCTORS */}
{activeTab === "Doctors" && user.role === "patient" && (
  <>
    <div className="page-heading">
      <div>
        <h2>Available Doctors</h2>
        <p>Find and choose a doctor for your appointment.</p>
      </div>
    </div>

    <div className="dashboard-grid">
      {doctors.length === 0 ? (
        <div className="panel">
          <p>No doctors are currently available.</p>
        </div>
      ) : (
        doctors.map((doctor) => (
          <div className="panel" key={doctor.id}>
            <h3>Dr. {doctor.full_name}</h3>
            <p><strong>Specialization:</strong> {doctor.specialization}</p>
            <p><strong>Qualification:</strong> {doctor.qualification || "Not provided"}</p>
            <p><strong>Consultation Fee:</strong> ₹{doctor.consultation_fee}</p>
            <p><strong>Email:</strong> {doctor.email}</p>

            <button
              className="primary-button"
              onClick={() => {
                setSelectedDoctor(String(doctor.id));
                setActiveTab("Appointments");
              }}
            >
              Book Appointment
            </button>
          </div>
        ))
      )}
    </div>
  </>
)}
 {/* PATIENTS */}
{activeTab === "Patients" && user.role === "admin" && (
  <>
    <div className="page-heading">
      <div>
        <h2>Patient Management</h2>
        <p>View all registered patients.</p>
      </div>
    </div>

    <div className="panel">
      <h2>Registered Patients ({adminPatients.length})</h2>
{editingPatient && (
  <form onSubmit={savePatientChanges} className="panel">
    <h3>Edit Patient Details</h3>

    <label>Full Name</label>
    <input
      value={editPatientName}
      onChange={(e) => setEditPatientName(e.target.value)}
      required
    />

    <label>Email</label>
    <input
      type="email"
      value={editPatientEmail}
      onChange={(e) => setEditPatientEmail(e.target.value)}
      required
    />

    <label>Phone</label>
    <input
      value={editPatientPhone}
      onChange={(e) => setEditPatientPhone(e.target.value)}
    />

    <button type="submit" className="primary-button">
      Save Changes
    </button>

    <button
      type="button"
      className="text-button"
      onClick={() => setEditingPatient(null)}
    >
      Cancel
    </button>
  </form>
)}

      {adminPatients.length === 0 ? (
        <p>No patients registered yet.</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
<th>Registration Date</th>
<th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {adminPatients.map((patient) => (
                <tr key={patient.id}>
                  <td>{patient.full_name}</td>
                  <td>{patient.email}</td>
                  <td>{patient.phone || "Not provided"}</td>

<td>
  <button
    className="primary-button"
    onClick={() => {
      setEditingPatient(patient.id);
      setEditPatientName(patient.full_name || "");
      setEditPatientEmail(patient.email || "");
      setEditPatientPhone(patient.phone || "");
    }}
  >
    Edit
  </button>

  <button
    className="danger-button"
    onClick={async () => {
      const confirmed = window.confirm(
        `Are you sure you want to delete ${patient.full_name}?`
      );

      if (!confirmed) return;

      try {
        await apiRequest(`/admin/users/${patient.id}`, {
          method: "DELETE",
        });

        await loadAdminPatients();
        alert("Patient deleted successfully!");
      } catch (err) {
        alert(err.message);
      }
    }}
  >
    Delete
  </button>
</td>
                  <td>
                    {patient.created_at
                      ? new Date(patient.created_at).toLocaleDateString()
                      : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </>
)}        
{/* APPOINTMENTS */}
{activeTab === "Appointments" && (
  <>
    {user.role === "admin" ? (
  <>
    <div className="page-heading">
      <div>
        <h2>Appointment Management</h2>
        <p>View all patient appointments.</p>
      </div>
    </div>

    <div className="panel">
      <h2>All Appointments ({adminAppointments.length})</h2>

      {adminAppointments.length === 0 ? (
        <p>No appointments found.</p>
      ) : (
        adminAppointments.map((appointment) => (
          <div key={appointment.id}>
            <h3>Appointment #{appointment.id}</h3>
            <p>Patient: {appointment.patient_name}</p>
            <p>Doctor: {appointment.doctor_name}</p>
            <p>Date: {String(appointment.appointment_date).slice(0, 10)}</p>
            <p>Time: {appointment.appointment_time}</p>
            <p>Status: {appointment.status}</p>
            <hr />
          </div>
        ))
      )}
    </div>
  </>
) : user.role === "doctor" ? (
      <>
        <div className="page-heading">
          <div>
            <h2>Doctor Appointments</h2>
            <p>View and manage your patient appointments.</p>
          </div>
        </div>

        <div className="panel">
          <h2>My Patients</h2>

          {doctorAppointments.length === 0 ? (
            <p>No appointments assigned to you yet.</p>
          ) : (
            doctorAppointments.map((appointment) => (
              <div key={appointment.id}>
                <h3>{appointment.patient_name || "Patient"}</h3>
                <p>Date: {String(appointment.appointment_date).slice(0, 10)}</p>
                <p>Time: {appointment.appointment_time}</p>
                <p>Status: {appointment.status}</p>

{appointment.status === "pending" || appointment.status === "confirmed" ? (
  <div>
{appointment.status === "pending" && (
  <button
    type="button"
    onClick={() =>
      updateDoctorAppointmentStatus(appointment.id, "confirmed")
    }
  >
    Confirm Appointment
  </button>
)}
    <button
      type="button"
      onClick={() =>
        updateDoctorAppointmentStatus(appointment.id, "completed")
      }
    >
      Mark Completed
    </button>

    <button
      type="button"
      onClick={() =>
        updateDoctorAppointmentStatus(appointment.id, "no_show")
      }
    >
      Mark No-show
    </button>
  </div>
) : null}

                <hr />
              </div>
            ))
          )}
        </div>

        <div className="panel">
          <h2>Create Prescription</h2>

          <form onSubmit={handleCreatePrescription}>
            <label>Select Confirmed Appointment</label>
            <select
              value={selectedAppointment}
              onChange={(e) => setSelectedAppointment(e.target.value)}
              required
            >
              <option value="">Choose appointment</option>
              {doctorAppointments
                .filter((a) => a.status === "confirmed")
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    Appointment #{a.id} - {a.patient_name}
                  </option>
                ))}
            </select>

            <label>Diagnosis</label>
            <input
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="Enter diagnosis"
              required
            />

            <label>Notes</label>
            <textarea
              value={prescriptionNotes}
              onChange={(e) => setPrescriptionNotes(e.target.value)}
              placeholder="Additional instructions"
            />

            <label>Select Medicine</label>
            <select
              value={prescriptionMedicine}
              onChange={(e) => setPrescriptionMedicine(e.target.value)}
              required
            >
              <option value="">Choose medicine</option>
              {medicines.map((medicine) => (
                <option key={medicine.id} value={medicine.id}>
                  {medicine.name}
                </option>
              ))}
            </select>

            <label>Dosage</label>
            <input
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              placeholder="e.g. 1 tablet twice daily"
              required
            />

            <label>Duration</label>
            <input
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g. 5 days"
              required
            />

            <label>Quantity</label>
            <input
              type="number"
              min="1"
              value={prescriptionQuantity}
              onChange={(e) => setPrescriptionQuantity(e.target.value)}
              required
            />

            <button type="submit" className="primary-button">
              Create Prescription
            </button>
          </form>

          {bookingMessage && <p>{bookingMessage}</p>}
        </div>
      </>
    ) : (
      <>
        <div className="page-heading">
          <div>
            <h2>Appointments</h2>
            <p>Book and manage your doctor appointments.</p>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="panel">
            <h2>Book an Appointment</h2>

            <form onSubmit={handleBookAppointment}>
              <label>Select Doctor</label>
              <select
                value={selectedDoctor}
                onChange={(e) => setSelectedDoctor(e.target.value)}
                required
              >
                <option value="">Choose a doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.full_name || doctor.name} - {doctor.specialization}
                  </option>
                ))}
              </select>

              <label>Appointment Date</label>
              <input
                type="date"
                value={appointmentDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setAppointmentDate(e.target.value)}
                required
              />

              <label>Appointment Time</label>
              <input
                type="time"
                value={appointmentTime}
                onChange={(e) => setAppointmentTime(e.target.value)}
                required
              />

              <button type="submit" className="primary-button">
                Book Appointment
              </button>
            </form>

            {bookingMessage && <p>{bookingMessage}</p>}
          </div>

          <div className="panel">
            <h2>My Appointments</h2>

            {appointments.length === 0 ? (
              <p>No appointments booked yet.</p>
            ) : (
              appointments.map((appointment) => (
                <div key={appointment.id}>
                  <h3>
                    {appointment.doctor_name ||
                      appointment.full_name ||
                      "Doctor"}
                  </h3>

                  <p>Date: {String(appointment.appointment_date).slice(0, 10)}</p>
                  <p>Time: {appointment.appointment_time}</p>
                  <p>Status: {appointment.status}</p>

                  {appointment.status === "pending" && (
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => handleCancelAppointment(appointment.id)}
                    >
                      Cancel Appointment
                    </button>
                  )}

                  <hr />
                </div>
              ))
            )}
          </div>
        </div>
      </>
    )}
  </>
)}

{/* PATIENT PRESCRIPTIONS */}
{activeTab === "Prescriptions" && user.role === "patient" && (
  <div className="panel">
    <h2>My Prescriptions</h2>

    {prescriptions.length === 0 ? (
      <p>No prescriptions available yet.</p>
    ) : (
      prescriptions.map((prescription) => (
        <div key={prescription.id} className="panel">
          <h3>Prescription #{prescription.id}</h3>
          <p>Diagnosis: {prescription.diagnosis}</p>      
          <p>Doctor: {prescription.doctor_name}</p>
          <p>Date: {prescription.created_at}</p>
          <p>Notes: {prescription.notes || "No additional notes"}</p>
        </div>
      ))
    )}
  </div>
)}
{/* ADMIN DOCTORS */}
{activeTab === "Doctors" && user.role === "admin" && (
  <div className="panel">
    <h2>Doctor Management</h2>
    <p>View registered doctors.</p>

    {doctors.length === 0 ? (
      <p>No doctors found.</p>
    ) : (
      doctors.map((doctor) => (
        <div className="panel" key={doctor.id}>
          <h3>Dr. {doctor.full_name}</h3>
          <p>Specialization: {doctor.specialization}</p>
          <p>Qualification: {doctor.qualification || "Not provided"}</p>
          <p>Consultation Fee: ₹{doctor.consultation_fee}</p>
          <p>Email: {doctor.email}</p>
        </div>
      ))
    )}
  </div>
)}
{/* PATIENT PROFILE */}
{activeTab === "Profile" && user.role === "patient" && (
  <div className="panel">
    <h2>My Profile</h2>

    <form onSubmit={handleUpdateProfile}> 
     <label>Full Name</label>
      <input
        type="text"
        value={profileName}
        onChange={(e) => setProfileName(e.target.value)}
        placeholder="Enter your full name"
        required
      />

      <label>Phone Number</label>
      <input
        type="text"
        value={profilePhone}
        onChange={(e) => setProfilePhone(e.target.value)}
        placeholder="Enter your phone number"
      />

      <button type="submit" className="primary-button">
        Save Profile
      </button>
    </form>

    {profileMessage && <p>{profileMessage}</p>}
  </div>
)}
{/* MEDICINES CATALOGUE */}
{activeTab === "Medicines" && (
  <div className="panel">
{(user.role === "pharmacist" || user.role === "admin") && (
  <div className="panel">
    <h2>Add New Medicine</h2>

    <form onSubmit={handleAddMedicine}>
      <input
        value={medicineName}
        onChange={(e) => setMedicineName(e.target.value)}
        placeholder="Medicine name"
        required
      />

      <input
        value={medicineDescription}
        onChange={(e) => setMedicineDescription(e.target.value)}
        placeholder="Description"
      />

      <input
        type="number"
        min="0"
        step="0.01"
        value={medicinePrice}
        onChange={(e) => setMedicinePrice(e.target.value)}
        placeholder="Price"
        required
      />

      <input
        type="number"
        min="0"
        step="1"
        value={medicineStock}
        onChange={(e) => setMedicineStock(e.target.value)}
        placeholder="Stock quantity"
        required
      />

      <label>Expiry Date</label>
      <input
        type="date"
        value={medicineExpiry}
        onChange={(e) => setMedicineExpiry(e.target.value)}
      />

      <button type="submit" className="primary-button">
        Add Medicine
      </button>

      <p>{medicineMessage}</p>
    </form>
  </div>
)}
    <h2>Available Medicines</h2>
<p>{bookingMessage || "Waiting for order..."}</p>
    {medicines.length === 0 ? (
      <p>No medicines available.</p>
    ) : (
      medicines.map((medicine) => (
        <div className="panel" key={medicine.id}>
          <h3>{medicine.name}</h3>
          <p>{medicine.description}</p>
          <p>Price: ₹{medicine.price}</p>
          <p>Available Stock: {medicine.stock_quantity}</p>
{(user.role === "pharmacist" || user.role === "admin") && (
  <button
    type="button"
    className="primary-button"
    onClick={() => handleUpdateMedicine(medicine)}
  >
    Update Stock / Price
  </button>
)}
{user.role === "admin" && (
  <button
    type="button"
    className="primary-button"
    onClick={() => handleDeleteMedicine(medicine)}
  >
    Delete Medicine
  </button>
)}
<label>Quantity:</label>
<input
  type="number"
  min="1"
  max={medicine.stock_quantity}
  value={quantity[medicine.id] || 1}
  onChange={(e) =>
    setQuantity((prev) => ({
      ...prev,
      [medicine.id]: e.target.value,
    }))
  }
/>
<button
  type="button"
  className="primary-button"
  disabled={medicine.stock_quantity < 1}
  onClick={() => handlePlaceOrder(medicine.id)}
>
  Place Order
</button>
        </div>
      ))
    )}
  </div>
)}  

{/* ORDERS SECTION */}
{activeTab === "Orders" && (
  <div className="panel">
    <h2>My Medicine Orders</h2>

    {orders.length === 0 ? (
      <p>No orders found.</p>
    ) : (
      orders.map((order) => (
        <div className="panel" key={order.order_id}>
          <h3>Order #{order.order_id}</h3>

          <p>Total: ₹{order.total_amount}</p>
          <p>Status: {order.status}</p>

          {(user.role === "pharmacist" || user.role === "admin") && (
            <select
              value={order.status}
              onChange={async (e) => {
                try {
                  await apiRequest(`/orders/${order.order_id}/status`, {
                    method: "PATCH",
                    body: JSON.stringify({ status: e.target.value }),
                  });
                  await loadOrders();
                } catch (err) {
                  alert(err.message);
                }
              }}
            >
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          )}

          <p>
            Date: {new Date(order.created_at).toLocaleDateString()}
          </p>

          <h4>Medicines</h4>

          {(order.items || []).map((item, index) => (
            <p key={index}>
              {item.medicine_name} — Quantity: {item.quantity} — ₹{item.unit_price}
            </p>
          ))}
        </div>
      ))
    )}
  </div>
)}

          <footer>
            MediCare · Smart Hospital & Pharmacy Management System
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App

