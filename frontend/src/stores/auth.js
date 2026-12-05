import { defineStore } from "pinia";
import api from "../services/api";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    token: localStorage.getItem("smart_gpms_token") || null,
    user: JSON.parse(localStorage.getItem("smart_gpms_user") || "null"),
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
    role: (state) => state.user?.role || null,
  },
  actions: {
    async login(email, password) {
      const { data } = await api.post("/auth/login", { email, password });
      this.token = data.token;
      this.user = data.user;
      localStorage.setItem("smart_gpms_token", data.token);
      localStorage.setItem("smart_gpms_user", JSON.stringify(data.user));
    },
    async register(payload) { return api.post("/auth/register", payload); },
    logout() {
      this.token = null;
      this.user = null;
      localStorage.removeItem("smart_gpms_token");
      localStorage.removeItem("smart_gpms_user");
    },
  },
});
