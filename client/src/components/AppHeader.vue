<template>
  <v-app-bar flat class="app-header" height="72" color="transparent">
    <v-container class="d-flex align-center py-0" fluid>
      <div class="d-flex align-center ga-3">
        <v-avatar color="accent" size="42" rounded="lg">
          <v-icon class="logo-icon" size="26">mdi-scale-balance</v-icon>
        </v-avatar>
        <div>
          <div class="header-title text-subtitle-1 font-weight-bold">Vanguardia Jurídica</div>
          <div class="header-subtitle text-caption">Gestión de casos</div>
        </div>
      </div>

      <v-spacer />

      <v-btn
        icon
        variant="text"
        class="theme-toggle-btn mr-2"
        :title="themeStore.isDark ? 'Modo claro' : 'Modo oscuro'"
        @click="themeStore.toggleTheme()"
      >
        <v-icon color="white">
          {{ themeStore.isDark ? "mdi-weather-sunny" : "mdi-weather-night" }}
        </v-icon>
      </v-btn>

      <v-menu location="bottom end" :close-on-content-click="false">
        <template #activator="{ props }">
          <div
            v-bind="props"
            class="user-menu-trigger"
            role="button"
            tabindex="0"
          >
            <v-avatar :color="avatarColor" size="36" class="user-menu-avatar flex-shrink-0">
              <span class="text-caption font-weight-bold text-white">{{ initials }}</span>
            </v-avatar>
            <div class="user-menu-text">
              <span class="user-name">{{ user?.name }}</span>
              <span class="user-role">{{ roleLabel }}</span>
            </div>
            <v-icon class="user-menu-chevron flex-shrink-0" size="20">mdi-chevron-down</v-icon>
          </div>
        </template>

        <v-card min-width="280" class="user-menu-card" rounded="lg">
          <v-list lines="two" class="py-2">
            <v-list-item>
              <template #prepend>
                <v-avatar :color="avatarColor" size="48">
                  <span class="text-h6 font-weight-bold text-white">{{ initials }}</span>
                </v-avatar>
              </template>
              <v-list-item-title class="font-weight-bold">{{ user?.name }}</v-list-item-title>
              <v-list-item-subtitle>{{ roleLabel }}</v-list-item-subtitle>
            </v-list-item>
          </v-list>

          <v-divider />

          <v-list density="compact" class="py-2">
            <v-list-item prepend-icon="mdi-badge-account-outline">
              <v-list-item-title>Número de empleado</v-list-item-title>
              <v-list-item-subtitle>{{ user?.employeeNumber ?? "—" }}</v-list-item-subtitle>
            </v-list-item>
          </v-list>

          <v-divider />

          <v-card-actions class="pa-3">
            <v-btn
              block
              color="error"
              variant="tonal"
              prepend-icon="mdi-logout"
              @click="emit('logout')"
            >
              Cerrar sesión
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-menu>
    </v-container>
  </v-app-bar>
</template>

<script setup>
import { computed } from "vue";
import { useThemeStore } from "../stores/theme.js";

const props = defineProps({
  user: { type: Object, default: null },
});

const emit = defineEmits(["logout"]);

const themeStore = useThemeStore();

const initials = computed(() => {
  const name = props.user?.name ?? "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
});

const isLawyer = computed(() => props.user?.role === "lawyer");

const roleLabel = computed(() => (isLawyer.value ? "Abogado" : "Asistente"));

const avatarColor = computed(() => (isLawyer.value ? "secondary" : "accent"));
</script>

<style scoped>
.app-header {
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 55%, #1a365d 100%) !important;
  border-bottom: 3px solid #c9a227;
}

.header-title {
  color: #ffffff !important;
}

.header-subtitle {
  color: rgba(255, 255, 255, 0.85) !important;
}

.logo-icon {
  color: #1a365d !important;
}

.user-menu-trigger {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 48px;
  min-width: 160px;
  padding: 6px 14px 6px 8px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  cursor: pointer;
  transition: background 0.2s ease, box-shadow 0.2s ease;
  user-select: none;
}

.user-menu-trigger:hover {
  background: #f7fafc;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.16);
}

.user-menu-trigger:focus-visible {
  outline: 2px solid #c9a227;
  outline-offset: 2px;
}

.user-menu-avatar {
  flex-shrink: 0;
}

.user-menu-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  flex: 1;
  min-width: 0;
  line-height: 1.2;
}

.user-name {
  color: #1a365d !important;
  font-size: 0.9375rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 140px;
}

.user-role {
  color: #4a5568 !important;
  font-size: 0.75rem;
  margin-top: 2px;
}

.user-menu-chevron {
  color: #1a365d !important;
}

.user-menu-card {
  overflow: hidden;
}

.theme-toggle-btn:hover {
  background: rgba(255, 255, 255, 0.12);
}
</style>
