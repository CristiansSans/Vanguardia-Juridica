import { createApp, watch } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import vuetify from "./plugins/vuetify";
import { useThemeStore } from "./stores/theme.js";
import "./styles/main.css";

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);
app.use(vuetify);

const themeStore = useThemeStore();
themeStore.initFromSession();

vuetify.theme.change(themeStore.mode);

watch(
  () => themeStore.mode,
  (mode) => {
    vuetify.theme.change(mode);
  }
);

app.mount("#app");
