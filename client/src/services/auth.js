const TOKEN_KEY = "vj_token";
const USER_KEY = "vj_user";
const REMEMBER_USERNAME_KEY = "vj_remember_username";

// Para el tema de la sesión use localStorage para persistir la sesión en el navegador y sessionStorage para la sesión en la pestaña segun funcionalidad del boton recordarme siguiendo las instrucciones del correo, lo hice de esta forma por ser proyecto de prueba pero normalmente usaria cookies para la sesión ya que es mas seguro y funcional. Tambien por esta razon si no marcas recordarme y abres otra pestaña te dejara hacer login de nuevo en la nueva pestaña cosa que normalmente no deberia pasar en un sistema real, quise hacer alguna funcionalidad extra para que no pasara pero pense en dejarlo asi ya que te puede servir para hacer pruebas rapidas de las asignaciones de casos.

// Con recordarme también guardo solo el username en localStorage para prellenar el login, nunca la contraseña por temas de seguridad.

export function saveSession(token, user, remember, username) {
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, token);
  storage.setItem(USER_KEY, JSON.stringify(user));
  if (remember) {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  } else {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
  saveRememberedUsername(username, remember);
}

export function saveRememberedUsername(username, remember) {
  if (remember && username?.trim()) {
    localStorage.setItem(REMEMBER_USERNAME_KEY, username.trim());
    return;
  }
  localStorage.removeItem(REMEMBER_USERNAME_KEY);
}

export function getRememberedUsername() {
  return localStorage.getItem(REMEMBER_USERNAME_KEY) ?? "";
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

export function getUser() {
  const raw =
    localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function updateStoredUser(updates) {
  const storage = localStorage.getItem(USER_KEY) ? localStorage : sessionStorage;
  const raw = storage.getItem(USER_KEY);
  if (!raw) return;
  const user = JSON.parse(raw);
  storage.setItem(USER_KEY, JSON.stringify({ ...user, ...updates }));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function isAuthenticated() {
  return Boolean(getToken());
}
