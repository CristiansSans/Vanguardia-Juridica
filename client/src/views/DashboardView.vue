<!-- Realice una componetizacion de ejemplo en esta vista donde el succesDialog se podria usar en diversas vistas donde se requiera un mensaje de exito, o el banner de contadores pensando en mas vistas de gestion, al igual que la alerta de error, segun los requerimientos del proyecto se podrian seguir realizando comoponentes de por ejemplo las modales del crud si se repiten mucho en otras gestiones o la tabla si esta se utiliza muy seguido sin tantos cambios o para mostrar siempre la misma data, yo normalmente no creo componentes de tablas cuando los datos son muy variantes para tener flexibilidad en la gestion de columnas, filas especificas con funcionalidades entre otras cosas y no estar constantemente editando el componente de la tabla ya de por si la tabla es un componente de vuetify (En este caso) y hacer eso es caer en lo que pienso es una componetizacion excesiva que a futuro entorpece cambios en el proyecto. -->

<template>
  <div class="dashboard-layout">
  <AppHeader :user="user" @logout="handleLogout" />

  <v-main class="dashboard-main">
    <v-container class="py-6">
      <DashboardBanner
        v-model="statusFilter"
        :user-name="user?.name"
        :is-lawyer="isLawyer"
        :total="cases.length"
        :in-progress="inProgressCount"
        :completed="completedCount"
        :cancelled="cancelledCount"
      />

      <ErrorAlert v-model="error" />

      <v-card class="cases-card" rounded="xl" elevation="2">
        <v-card-title class="d-flex flex-wrap align-center ga-3 pa-5 pb-3">
          <div class="d-flex align-center ga-2">
            <v-icon color="primary">mdi-briefcase-outline</v-icon>
            <span class="text-h6">Casos</span>
            <v-chip size="small" color="primary" variant="tonal">{{ filteredCases.length }}</v-chip>
            <v-chip
              v-if="statusFilter"
              size="small"
              color="accent"
              variant="flat"
              closable
              @click:close="statusFilter = null"
            >
              {{ statusFilterLabel }}
            </v-chip>
          </div>
          <v-spacer />
          <v-text-field
            v-model="search"
            density="compact"
            hide-details
            placeholder="Buscar casos..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            rounded="lg"
            clearable
            class="search-field"
            style="max-width: 280px"
          />
          <v-btn
            v-if="isLawyer"
            color="primary"
            prepend-icon="mdi-plus"
            rounded="lg"
            @click="openAddDialog"
          >
            Agregar caso
          </v-btn>
        </v-card-title>

        <v-divider />

        <!-- Esta es una tabla  simplicada y ademas del lado del cliente, en un entorno real la haria mas del lado del servidor como por ejemplo:
          - Paginacion (Que explique en la funcion loadCases)
          - Sorts y buscador con logica en el servidor.
           Igual siempre manteniendo buenas practicas de rendimiento y uso de cache de ser necesario. -->

        <v-data-table
          :headers="headers"
          :items="filteredCases"
          :loading="loading"
          :search="search"
          :items-per-page="10"
          :items-per-page-options="[5, 10, 25, 50]"
          item-value="id"
          class="cases-table"
          hover
          no-data-text="No se encontraron casos"
        >
          <template #[`item.fileNumber`]="{ item }">
            <span class="text-medium-emphasis font-weight-medium">{{ item.fileNumber ?? "—" }}</span>
          </template>

          <template #[`item.presentationDate`]="{ item }">
            <span class="text-medium-emphasis">{{ formatDate(item.presentationDate) }}</span>
          </template>

          <template #[`item.resolutionDate`]="{ item }">
            <span class="text-medium-emphasis">{{ formatDate(item.resolutionDate) }}</span>
          </template>

          <template #[`item.status`]="{ item }">
            <v-chip :color="statusColor(item.status)" size="small" variant="tonal">
              {{ statusLabel(item.status) }}
            </v-chip>
          </template>

          <template v-if="isLawyer" #[`item.assistantName`]="{ item }">
            <div v-if="item.assistantName" class="d-flex align-center ga-2">
              <v-avatar color="grey-lighten-3" size="28">
                <span class="text-caption font-weight-bold text-primary">
                  {{ personInitials(item.assistantName) }}
                </span>
              </v-avatar>
              {{ item.assistantName }}
            </div>
            <span v-else class="text-medium-emphasis">Sin asistente</span>
          </template>

          <template v-else #[`item.ownerName`]="{ item }">
            <div v-if="item.ownerName" class="d-flex align-center ga-2">
              <v-avatar color="secondary" size="28">
                <span class="text-caption font-weight-bold text-white">
                  {{ personInitials(item.ownerName) }}
                </span>
              </v-avatar>
              {{ item.ownerName }}
            </div>
            <span v-else class="text-medium-emphasis">—</span>
          </template>

          <template v-if="isLawyer" #[`item.actions`]="{ item }">
            <v-btn
              icon="mdi-pencil-outline"
              size="small"
              variant="text"
              color="primary"
              @click="openEditDialog(item)"
            />
            <v-btn
              icon="mdi-delete-outline"
              size="small"
              variant="text"
              color="error"
              @click="openDeleteDialog(item)"
            />
          </template>
        </v-data-table>
      </v-card>
    </v-container>
  </v-main>

  <v-dialog v-model="addDialog" max-width="520" persistent>
    <v-card rounded="xl">
      <v-card-title class="dialog-title">
        <v-icon class="mr-2">mdi-briefcase-plus-outline</v-icon>
        Agregar caso
      </v-card-title>
      <v-form ref="addFormRef" v-model="isAddFormValid" @submit.prevent="submitAdd">
        <v-card-text class="pt-4 add-case-form-fields">
          <v-text-field
            v-model="addForm.title"
            label="Materia del caso"
            variant="outlined"
            rounded="lg"
            :rules="[requiredRule]"
          />
          <v-select
            v-model="addForm.type"
            :items="caseTypeOptions"
            label="Tipo de caso"
            variant="outlined"
            rounded="lg"
            :rules="[requiredRule]"
          />
          <v-select
            v-model="addForm.assistantId"
            :items="assistantOptions"
            item-title="name"
            item-value="id"
            label="Asistente (opcional)"
            variant="outlined"
            rounded="lg"
            clearable
          />
        </v-card-text>
        <v-card-actions class="pa-5 pt-0">
          <v-spacer />
          <v-btn variant="text" rounded="lg" type="button" @click="addDialog = false">Cancelar</v-btn>
          <v-btn
            v-if="isAddFormValid"
            type="submit"
            color="primary"
            rounded="lg"
            :loading="saving"
          >
            Guardar
          </v-btn>
          <v-btn v-else color="primary" rounded="lg" disabled>Guardar</v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>

  <v-dialog v-model="editDialog" max-width="480" persistent>
    <v-card rounded="xl">
      <v-card-title class="dialog-title">
        <v-icon class="mr-2">mdi-pencil-outline</v-icon>
        Editar caso
      </v-card-title>
      <div v-if="editingCase" class="edit-case-header">
        <div class="edit-case-title">{{ editingCase.title }}</div>
        <div class="edit-case-type">
          <v-icon size="small">mdi-briefcase-outline</v-icon>
          {{ editingCase.type }}
        </div>
      </div>
      <v-card-text class="pt-4">
        <v-select
          v-model="editForm.status"
          :items="statusOptions"
          item-title="label"
          item-value="value"
          label="Estado"
          variant="outlined"
          rounded="lg"
        />
        <v-select
          v-model="editForm.assistantId"
          :items="assistantOptions"
          item-title="name"
          item-value="id"
          label="Asistente"
          variant="outlined"
          rounded="lg"
          clearable
        />
      </v-card-text>
      <v-card-actions class="pa-5 pt-0">
        <v-spacer />
        <v-btn variant="text" rounded="lg" @click="editDialog = false">Cancelar</v-btn>
        <v-btn color="primary" rounded="lg" :loading="saving" @click="submitEdit">Guardar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-dialog v-model="deleteDialog" max-width="420">
    <v-card rounded="xl">
      <v-card-title class="dialog-title dialog-title--error">
        <v-icon class="mr-2">mdi-alert-circle-outline</v-icon>
        Eliminar caso
      </v-card-title>
      <v-card-text class="px-6">
        ¿Estás seguro de que deseas eliminar
        <strong>{{ deletingCase?.title }}</strong>?
        Esta acción no se puede deshacer.
      </v-card-text>
      <v-card-actions class="pa-5 pt-0">
        <v-spacer />
        <v-btn variant="text" rounded="lg" @click="deleteDialog = false">Cancelar</v-btn>
        <v-btn color="error" rounded="lg" :loading="saving" @click="confirmDelete">Eliminar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <SuccessDialog ref="successDialogRef" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from "vue";
import { useRouter } from "vue-router";
import AppHeader from "../components/AppHeader.vue";
import SuccessDialog from "../components/SuccessDialog.vue";
import DashboardBanner from "../components/DashboardBanner.vue";
import ErrorAlert from "../components/ErrorAlert.vue";
import { useHelpers } from "../composables/useHelpers.js";
import { api } from "../services/api.js";
import { getUser, clearSession } from "../services/auth.js";
import { useThemeStore } from "../stores/theme.js";

const router = useRouter();
const themeStore = useThemeStore();
const user = ref(getUser());
const cases = ref([]);
const assistants = ref([]);
const loading = ref(false);
const saving = ref(false);
const error = ref(null);
const search = ref("");
const statusFilter = ref(null);

const addDialog = ref(false);
const editDialog = ref(false);
const deleteDialog = ref(false);
const successDialogRef = ref(null);
const editingCase = ref(null);
const deletingCase = ref(null);

const addForm = ref({ title: "", type: null, assistantId: null });
const editForm = ref({ status: "in_progress", assistantId: null });
const addFormRef = ref(null);
const isAddFormValid = ref(false);

const isLawyer = computed(() => user.value?.role === "lawyer");

let assistantTimer = null;

const {
  assistantOptions,
  completedCount,
  cancelledCount,
  requiredRule,
  statusLabel,
  statusColor,
  formatDate,
  personInitials,
} = useHelpers(cases, assistants);

const statusOptions = [
  { label: "En curso", value: "in_progress" },
  { label: "Cancelado", value: "cancelled" },
  { label: "Completado", value: "completed" },
];

const caseTypeOptions = ["Civil", "Penal", "Administrativo", "Laboral", "Familiar"];

const inProgressCount = computed(
  () => cases.value.filter((c) => c.status === "in_progress").length
);

const filteredCases = computed(() => {
  if (!statusFilter.value) return cases.value;
  return cases.value.filter((c) => c.status === statusFilter.value);
});

const statusFilterLabel = computed(() => statusLabel(statusFilter.value));

const headers = computed(() => {
  const base = [
    { title: "N° expediente", key: "fileNumber", width: 150 },
    { title: "Materia", key: "title" },
    { title: "Tipo", key: "type", width: 140 },
    { title: "Fecha de presentación", key: "presentationDate", width: 170 },
    { title: "Fecha de resolución", key: "resolutionDate", width: 170 },
    { title: "Estado", key: "status", width: 130 },
    isLawyer.value
      ? { title: "Asistente", key: "assistantName", width: 160 }
      : { title: "Abogado responsable", key: "ownerName", width: 180 },
  ];
  if (isLawyer.value) {
    base.push({ title: "Acciones", key: "actions", sortable: false, width: 110, align: "center" });
  }
  return base;
});

async function loadCases({ silent = false } = {}) {
//Aqui simplemente cargo todos los casos para simplificar, lo ideal seria que la api tenga un limite de casos y un sistema de paginado para que solo se carguen los datos de la pagina actual y traiga un contador total para asi poder generar el paginado, incluso tambien incluir un sistema de cache donde si el usurio pasa de una pagina a otra repeptitivamente simplemente traiga datos de cache y no utilice la api de forma repetitiva.

  if (!silent) loading.value = true;
  error.value = null;
  try {
    cases.value = await api.getCases();
  } catch (err) {
    if (err.status === 401) {
      //funcionalidad de redireccion de usuario no autorizado a la vista de login simplificada, en un entorno real se podria manejar mejor con un estado de autenticacion y una funcion para verificar el estado de autenticacion y redirigir al usuario a la vista de login si no esta autenticado.
      clearSession();
      router.push({ name: "login" });
      return;
    }
    error.value = err;
  } finally {
    if (!silent) loading.value = false;
  }
}

async function loadAssistants() {
  if (!isLawyer.value) return;
  try {
    assistants.value = await api.getAssistants();
  } catch {
    assistants.value = [];
  }
}

function openAddDialog() {
  addForm.value = { title: "", type: null, assistantId: null };
  addDialog.value = true;
  nextTick(() => addFormRef.value?.reset());
}

function openEditDialog(caseItem) {
  editingCase.value = caseItem;
  editForm.value = {
    status: caseItem.status,
    assistantId: caseItem.assistantId,
  };
  editDialog.value = true;
}

function openDeleteDialog(caseItem) {
  deletingCase.value = caseItem;
  deleteDialog.value = true;
}

function showSuccess(title, message) {
  successDialogRef.value?.show(title, message);
}

async function submitAdd() {
  error.value = null;
  const { valid } = await addFormRef.value.validate();
  if (!valid) return;

  saving.value = true;
  try {
    await api.createCase({
      title: addForm.value.title,
      type: addForm.value.type,
      assistantId: addForm.value.assistantId,
    });
    const title = addForm.value.title;
    addDialog.value = false;
    await loadCases();
    showSuccess("Caso creado", `El caso "${title}" se ha creado correctamente.`);
  } catch (err) {
    error.value = err;
  } finally {
    saving.value = false;
  }
}

async function submitEdit() {
  if (!editingCase.value) return;
  saving.value = true;
  error.value = null;
  try {
    await api.updateCase(editingCase.value.id, {
      status: editForm.value.status,
      assistantId: editForm.value.assistantId,
    });
    const title = editingCase.value.title;
    editDialog.value = false;
    await loadCases();
    showSuccess("Caso actualizado", `El caso "${title}" se ha actualizado correctamente.`);
  } catch (err) {
    error.value = err;
  } finally {
    saving.value = false;
  }
}

async function confirmDelete() {
  if (!deletingCase.value) return;
  saving.value = true;
  error.value = null;
  try {
    const title = deletingCase.value.title;
    await api.deleteCase(deletingCase.value.id);
    deleteDialog.value = false;
    await loadCases();
    showSuccess("Caso eliminado", `El caso "${title}" se ha eliminado correctamente.`);
  } catch (err) {
    error.value = err;
  } finally {
    saving.value = false;
  }
}

function handleLogout() {
  clearSession();
  themeStore.reset();
  router.push({ name: "login" });
}

onMounted(async () => {
  await Promise.all([loadCases(), loadAssistants()]);
  if (!isLawyer.value) {
    //OJO esto lo coloque solo para simular una actualizacion en tiempo real. En un entorno real lo haria con WebSockets (Socket.io): al crear/editar/borrar un caso el backend emitiria un evento solo a quien tenga acceso y el front actualizaria la lista sin estar haciendo llamadas de api constantes. El socket se autenticaria con el mismo JWT del login
    assistantTimer = setInterval(() => loadCases({ silent: true }), 1500);
  }
});

onUnmounted(() => {
  if (assistantTimer) clearInterval(assistantTimer);
});
</script>

<style scoped>
.dashboard-main {
  background: rgb(var(--v-theme-background));
  min-height: 100vh;
}

.cases-card {
  overflow: hidden;
}

.cases-table :deep(thead th) {
  background: #f7fafc !important;
  font-weight: 600 !important;
  color: #1a365d !important;
}

.cases-table :deep(tbody tr:hover) {
  background: rgba(26, 54, 93, 0.04) !important;
}

.dialog-title {
  background: linear-gradient(90deg, #1a365d, #2c5282);
  color: #fff;
  padding: 16px 24px;
}

.dialog-title--error {
  background: linear-gradient(90deg, #9b2c2c, #c53030);
  color: #fff !important;
}

.dialog-title--error .v-icon {
  color: #fff !important;
}

.add-case-form-fields {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.add-case-form-fields :deep(.v-input) {
  margin-bottom: 0;
}

.edit-case-header {
  text-align: center;
  padding: 20px 24px 16px;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.edit-case-title {
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.35;
  color: rgb(var(--v-theme-primary));
  margin-bottom: 8px;
}

.edit-case-type {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 0.875rem;
  color: rgba(var(--v-theme-on-surface), 0.65);
}
</style>
