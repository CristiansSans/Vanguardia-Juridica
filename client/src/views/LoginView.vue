<template>
  <div class="login-page">
    <v-btn
      icon
      variant="text"
      class="login-theme-toggle"
      :title="themeStore.isDark ? 'Modo claro' : 'Modo oscuro'"
      @click="themeStore.toggleTheme()"
    >
      <v-icon color="white">
        {{ themeStore.isDark ? "mdi-weather-sunny" : "mdi-weather-night" }}
      </v-icon>
    </v-btn>
    <v-container class="fill-height" fluid>
      <v-row align="center" justify="center">
        <v-col cols="12" sm="10" md="6" lg="5" xl="4">
          <div class="text-center mb-6">
            <v-avatar color="accent" size="64" rounded="lg" class="mb-4">
              <v-icon color="primary" size="36">mdi-scale-balance</v-icon>
            </v-avatar>
            <h1 class="text-h4 font-weight-bold text-white">Vanguardia Jurídica</h1>
            <p class="text-body-1 text-white text-opacity-80 mt-1">Sistema de gestión de casos</p>
          </div>

          <v-card class="login-card pa-6 pa-md-8" rounded="xl" elevation="8">
            <v-card-title class="text-h6 font-weight-bold px-0 pt-0">Iniciar sesión</v-card-title>
            <v-card-subtitle class="px-0 mb-4">Ingresa tus credenciales para continuar</v-card-subtitle>

            <ErrorAlert v-model="error" />

<!-- coloque una rule basica que no permite el campo vacio, ya esto lo variaria segun los requerimientos del proyecto. -->
 
            <v-form ref="loginFormRef" v-model="isFormValid" @submit.prevent="handleLogin">
              <v-text-field
                v-model="username"
                label="Usuario"
                prepend-inner-icon="mdi-account-outline"
                variant="outlined"
                rounded="lg"
                autocomplete="username"
                :rules="[requiredRule]"
              />
              <v-text-field
                v-model="password"
                label="Contraseña"
                :type="showPassword ? 'text' : 'password'"
                prepend-inner-icon="mdi-lock-outline"
                :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
                variant="outlined"
                rounded="lg"
                autocomplete="current-password"
                :rules="[requiredRule]"
                @click:append-inner="showPassword = !showPassword"
              />
              <v-checkbox
                v-model="rememberMe"
                label="Recordarme"
                color="primary"
                hide-details
                class="mb-2"
              />

              <!-- Este es un ejemplo de una practica que realizo al colocar botones disabled cuando por seguridad no quiero que una persona desde la consola de navegador pueda simplemente quitar el atributo disabled y hacer uso del boton, derrepente en este caso no es sumamente necesario pero lo dejo como un ejemplo ya que normalmente se puediese colocar :disabled="!isFormValid". -->

              <v-btn
                v-if="isFormValid"
                type="submit"
                color="primary"
                block
                size="large"
                rounded="lg"
                :loading="loading"
              >
                Ingresar
              </v-btn>
              <v-btn
                v-else
                color="primary"
                block
                size="large"
                rounded="lg"
                disabled
              >
                Ingresar
              </v-btn>
            </v-form>

            <v-divider class="my-5" />

            <v-card variant="tonal" color="primary" rounded="lg" class="pa-3">
              <div class="text-caption font-weight-bold mb-1">Cuentas de prueba</div>
              <div class="text-caption text-medium-emphasis">
                Abogados: Alan, Dario, Karina · Asistentes: Sara, Miguel, Roberto
              </div>
              <div class="text-caption text-medium-emphasis mt-1">Contraseña para todos: <strong>1234</strong></div>
            </v-card>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { api } from "../services/api.js";
import { saveSession, getRememberedUsername } from "../services/auth.js";
import { useThemeStore } from "../stores/theme.js";
import ErrorAlert from "../components/ErrorAlert.vue";

const router = useRouter();
const themeStore = useThemeStore();
const loginFormRef = ref(null);
const rememberedUsername = getRememberedUsername();
const username = ref(rememberedUsername);
const password = ref("");
const showPassword = ref(false);
const rememberMe = ref(Boolean(rememberedUsername));
const loading = ref(false);
const error = ref(null);

const requiredRule = (v) => !!v?.trim() || "Este campo es obligatorio";

const isFormValid = ref(false);

async function handleLogin() {
  error.value = null;
  const { valid } = await loginFormRef.value.validate();
  if (!valid) return;

  loading.value = true;
  try {
    const { token, user } = await api.login(username.value, password.value);
    saveSession(token, user, rememberMe.value, username.value);
    themeStore.initFromUser(user);
    router.push({ name: "dashboard" });
  } catch (err) {
    error.value = err;
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-page {
  position: relative;
  min-height: 100vh;
  background: linear-gradient(145deg, #1a365d 0%, #2c5282 50%, #1a365d 100%);
}

.login-theme-toggle {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 2;
}

.login-theme-toggle:hover {
  background: rgba(255, 255, 255, 0.12);
}

.login-card {
  backdrop-filter: blur(8px);
}
</style>
