const KEY = "bizflow_user";

export function login(username, password) {
  if (username === "demo" && password === "demo123") {
    const user = { username: "Demo User", role: "Admin" };
    localStorage.setItem(KEY, JSON.stringify(user));
    return user;
  }
  throw new Error("Invalid credentials. Use demo / demo123");
}

export function logout() {
  localStorage.removeItem(KEY);
}

export function getUser() {
  const raw = localStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}

export function isLoggedIn() {
  return !!getUser();
}