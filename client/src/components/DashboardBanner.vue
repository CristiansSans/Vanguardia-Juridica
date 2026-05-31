<template>
  <v-card class="dashboard-banner mb-6" rounded="xl" elevation="0">
    <v-card-text class="pa-6 pa-md-8">
      <v-row align="center">
        <v-col cols="12" lg="6" md="5">
          <v-chip color="accent" size="small" class="mb-3 font-weight-medium" variant="flat">
            {{ isLawyer ? "Espacio de abogado" : "Espacio de asistente" }}
          </v-chip>
          <h1 class="text-h4 text-md-h3 font-weight-bold text-white mb-2">
            Bienvenido, {{ userName }}
          </h1>
          <p class="text-body-1 text-white text-opacity-90 mb-0">
            {{
              isLawyer
                ? "Administra tus casos, asigna asistentes y da seguimiento desde un solo lugar."
                : "Consulta los casos que tienes asignados. Contacta al abogado responsable para actualizaciones."
            }}
          </p>
        </v-col>
        <v-col cols="12" lg="6" md="7">
          <div class="stat-pills">
            <div
              class="stat-pill"
              :class="{ 'stat-pill--active': model === null }"
              role="button"
              tabindex="0"
              @click="model = null"
            >
              <div class="stat-value">{{ total }}</div>
              <div class="stat-label">Total</div>
            </div>
            <div
              v-for="item in items"
              :key="item.status"
              class="stat-pill"
              :class="{ 'stat-pill--active': model === item.status }"
              role="button"
              tabindex="0"
              @click="toggleFilter(item.status)"
            >
              <div class="stat-value">{{ item.count }}</div>
              <div class="stat-label">{{ item.label }}</div>
            </div>
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { computed } from "vue";

const model = defineModel({ type: String, default: null });

const props = defineProps({
  userName: { type: String, default: "" },
  isLawyer: { type: Boolean, required: true },
  total: { type: Number, required: true },
  inProgress: { type: Number, required: true },
  completed: { type: Number, required: true },
  cancelled: { type: Number, required: true },
});

const items = computed(() => [
  { status: "in_progress", label: "En curso", count: props.inProgress },
  { status: "completed", label: "Completados", count: props.completed },
  { status: "cancelled", label: "Cancelados", count: props.cancelled },
]);

function toggleFilter(status) {
  model.value = model.value === status ? null : status;
}
</script>

<style scoped>
.dashboard-banner {
  background: linear-gradient(120deg, #1a365d 0%, #2a4a7c 45%, #1e4d6e 100%);
  border: 1px solid rgba(201, 162, 39, 0.35);
  position: relative;
  overflow: hidden;
}

.stat-pills {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.stat-pill {
  text-align: center;
  padding: 14px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(4px);
  min-width: 0;
  cursor: pointer;
  border: 2px solid transparent;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.15s ease;
  user-select: none;
}

.stat-pill:hover {
  background: rgba(255, 255, 255, 0.2);
}

.stat-pill:focus-visible {
  outline: 2px solid #c9a227;
  outline-offset: 2px;
}

.stat-pill--active {
  background: rgba(255, 255, 255, 0.22);
  border-color: #c9a227;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #fff;
  line-height: 1.2;
}

.stat-label {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.75);
  margin-top: 4px;
  white-space: nowrap;
}

@media (max-width: 599px) {
  .stat-pills {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
