//Normalmente aqui se realizarian todas las configuraciones para utilizar axios, pero preferi usar fetch ya que es mas sencillo y rapido de implementar para este proyecto de prueba.

import { getToken } from "./auth.js";

async function request(url, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, { ...options, headers });
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const error = new Error(data?.error || "Request failed");
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  login(username, password) {
    return request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  },

  updateConfiguration(theme) {
    return request("/api/auth/configuration", {
      method: "PUT",
      body: JSON.stringify({ theme }),
    });
  },

  getCases() {
    return request("/api/cases");
  },

  getAssistants() {
    return request("/api/cases/assistants");
  },

  createCase(payload) {
    return request("/api/cases", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateCase(id, payload) {
    return request(`/api/cases/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  deleteCase(id) {
    return request(`/api/cases/${id}`, { method: "DELETE" });
  },
};
