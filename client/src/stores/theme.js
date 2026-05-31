//Normalmente implementaria pinia para manejar los casos ya que a futuro el sistema podria evolucionar y esto permitiria manejar temas de notificaciones, cambios en tiempo real con sockets entre otros, de momento solo aplique pinia para un estado global sencillo como el del tema oscuro para no dejar pasar la funcionalidad.

import { defineStore } from "pinia";
import { api } from "../services/api.js";
import { getUser, updateStoredUser } from "../services/auth.js";
import { themeFromConfiguration, toggleTheme } from "../utils/theme.js";

export const useThemeStore = defineStore("theme", {
  state: () => ({
    mode: "light",
  }),

  getters: {
    isDark: (state) => state.mode === "dark",
  },

  actions: {
    initFromUser(user) {
      this.mode = themeFromConfiguration(user?.configuration);
    },

    initFromSession() {
      const user = getUser();
      if (user) {
        this.initFromUser(user);
      } else {
        this.mode = "light";
      }
    },

    reset() {
      this.mode = "light";
    },

    async setTheme(theme) {
      this.mode = theme;

      const user = getUser();
      if (!user) return;

      try {
        const { configuration } = await api.updateConfiguration(theme);
        updateStoredUser({ configuration });
      } catch {
        
      }
    },

    async toggleTheme() {
      await this.setTheme(toggleTheme(this.mode));
    },
  },
});
