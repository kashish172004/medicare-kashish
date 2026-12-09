\# MediCare – Smart Hospital \& Pharmacy Management System



A full-stack hospital and pharmacy management platform designed to simplify healthcare operations by connecting patients, doctors, pharmacists, and administrators in one application.



\*\*Live Application:\*\* https://medicare-kashish.vercel.app



\*\*Backend API:\*\* https://medicare-kashish.onrender.com



\*\*GitHub Repository:\*\* https://github.com/kashish172004/medicare-kashish



\## Features



\### 1. Patient

\- Register and log in securely.

\- Browse available doctors.

\- Book appointments.

\- View appointment status.

\- View prescriptions.

\- Browse available medicines.

\- Place pharmacy orders.

\- Track order status.



\### 2. Doctor

\- Secure doctor login.

\- View appointments.

\- Confirm appointments.

\- Create patient prescriptions.

\- Select medicines for prescriptions.



\### 3. Pharmacist

\- Secure pharmacist login.

\- View medicine orders.

\- Process orders.

\- Update order status.

\- Manage pharmacy workflow.



\### 4. Administrator

\- Admin dashboard with system statistics.

\- Manage hospital operations.

\- Manage medicines and stock.

\- View orders.

\- Monitor patients, doctors, appointments, and orders.



\## Technology Stack



| Layer | Technologies |

|---|---|

| Frontend | React.js, Vite, JavaScript, CSS |

| Backend | Node.js, Express.js |

| Database | PostgreSQL (Neon) |

| Authentication | JWT, bcryptjs |

| API | REST API |

| Frontend Hosting | Vercel |

| Backend Hosting | Render |

| Version Control | Git and GitHub |



\## Project Architecture



\- \*\*Frontend:\*\* React application for user interaction.

\- \*\*Backend:\*\* Express.js REST API for business logic and authentication.

\- \*\*Database:\*\* PostgreSQL for persistent application data.

\- \*\*Authentication:\*\* JWT-based authentication with role-based access control.



\## Local Installation



\### Prerequisites

\- Node.js and npm

\- PostgreSQL database

\- Git



\### 1. Clone the repository



```bash

git clone https://github.com/kashish172004/medicare-kashish.git

cd medicare-kashish

```



\### 2. Install backend dependencies



```bash

cd backend

npm install

```



Create a `.env` file inside the backend folder:



```env

PORT=5000

DATABASE\_URL=your\_postgresql\_connection\_string

JWT\_SECRET=your\_secure\_jwt\_secret

```



\### 3. Set up the database



Create a PostgreSQL database and execute the SQL schema provided in:



`backend/database/schema.sql`



\### 4. Start the backend



```bash

npm start

```



The backend runs at:



`http://localhost:5000`



\### 5. Install frontend dependencies



Open another terminal:



```bash

cd frontend

npm install

```



\### 6. Configure the frontend API



Set the backend API URL in `frontend/src/api.js` to:



`http://localhost:5000/api`



\### 7. Start the frontend



```bash

npm run dev

```



Open the local URL displayed in your terminal.



\## Deployment



| Component | Platform |

|---|---|

| Frontend | Vercel |

| Backend | Render |

| Database | Neon PostgreSQL |



\## Key Highlights



\- Four distinct user roles.

\- Secure password hashing and JWT authentication.

\- Appointment booking and management.

\- Prescription management.

\- Pharmacy ordering and order tracking.

\- Medicine inventory management.

\- Role-based access control.

\- Cloud-hosted database and application.



\## Author



\*\*Kashish Walecha\*\*



B.Tech – Mechatronics Engineering



GitHub: https://github.com/kashish172004



LinkedIn: https://linkedin.com/in/kashish-walecha-a15602275



\---



\*Developed as a full-stack healthcare management project.\*

