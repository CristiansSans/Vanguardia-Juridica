import "vuetify/styles";
import "@mdi/font/css/materialdesignicons.css";
import { createVuetify } from "vuetify";
import { es } from "vuetify/locale";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";

export default createVuetify({
  components,
  directives,
  locale: {
    locale: "es",
    messages: { es },
  },
  theme: {
    defaultTheme: "light",
    themes: {
      light: {
        colors: {
          primary: "#1a365d",
          secondary: "#2c5282",
          accent: "#c9a227",
          background: "#edf2f7",
          surface: "#ffffff",
        },
      },
      dark: {
        dark: true,
        colors: {
          primary: "#4299e1",
          secondary: "#63b3ed",
          accent: "#c9a227",
          background: "#1a202c",
          surface: "#2d3748",
        },
      },
    },
  },
});
