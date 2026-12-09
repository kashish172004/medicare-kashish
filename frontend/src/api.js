
const API_BASE_URL = "https://medicare-kashish.onrender.com/api";

// Save authentication token
export function saveToken(token) {
  localStorage.setItem("medicare_token", token);
}

// Get saved token
export function getToken() {
  return localStorage.getItem("medicare_token");
}

// Remove token during logout
export function logout() {
  localStorage.removeItem("medicare_token");
}

// Common API request function
export async function apiRequest(endpoint, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const responseText = await response.text();
  let data;

  try {
    data = JSON.parse(responseText);
  } catch {
    throw new Error(
      `Non-JSON response. Status: ${response.status}. URL: ${response.url}`
    );
  }

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

// Login
export async function loginUser(email, password) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  saveToken(data.token);
  return data;
}

// Register
export async function registerUser(name, email, password, phone) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      full_name: name,
      email,
      password,
      phone,
    }),
  });
}
