//Componente donde se manejan los errores, con un traductor sencillo para que los errores sean mas intuitivos por el usuario, asi todo se maneja en un solo lugar.
<template>
  <v-alert
    v-if="translatedMessage"
    type="error"
    variant="tonal"
    class="mb-4"
    closable
    rounded="lg"
    @click:close="model = null"
  >
    {{ translatedMessage }}
  </v-alert>
</template>

<script setup>
import { computed } from "vue";

const model = defineModel({ default: null });

const ERROR_MESSAGES = {
  "Username and password are required": "El usuario y la contraseña son obligatorios.",
  "Invalid credentials": "Usuario o contraseña incorrectos.",
  "Invalid theme": "El tema seleccionado no es válido.",
  "User not found": "Usuario no encontrado.",
  "Authentication required": "Debes iniciar sesión para continuar.",
  "Invalid or expired token": "Tu sesión ha expirado. Inicia sesión nuevamente.",
  "Only lawyers can list assistants": "Solo los abogados pueden consultar la lista de asistentes.",
  "Only lawyers can create cases": "Solo los abogados pueden crear casos.",
  "Title and type are required": "La materia y el tipo de caso son obligatorios.",
  "Invalid case type": "El tipo de caso seleccionado no es válido.",
  "Invalid assistant": "El asistente seleccionado no es válido.",
  "Only lawyers can edit cases": "Solo los abogados pueden editar casos.",
  "Case not found": "No se encontró el caso.",
  "You can only edit your own cases": "Solo puedes editar tus propios casos.",
  "Invalid status": "El estado seleccionado no es válido.",
  "Nothing to update": "No hay cambios para guardar.",
  "Only lawyers can delete cases": "Solo los abogados pueden eliminar casos.",
  "You can only delete your own cases": "Solo puedes eliminar tus propios casos.",
  "Request failed": "No se pudo completar la operación. Intenta de nuevo.",
};

const STATUS_MESSAGES = {
  400: "La solicitud no es válida. Revisa los datos e intenta de nuevo.",
  401: "No tienes autorización. Inicia sesión nuevamente.",
  403: "No tienes permiso para realizar esta acción.",
  404: "El recurso solicitado no fue encontrado.",
  409: "No se pudo completar la operación por un conflicto con los datos.",
  422: "Algunos datos no son válidos. Revisa el formulario e intenta de nuevo.",
  500: "Ocurrió un error en el servidor. Intenta más tarde.",
  502: "El servidor no está disponible en este momento. Intenta más tarde.",
  503: "El servicio no está disponible temporalmente. Intenta más tarde.",
};

const NETWORK_ERROR_PATTERNS = [
  "failed to fetch",
  "networkerror",
  "network request failed",
  "load failed",
];

function translateError(error) {
  const message = (typeof error === "string" ? error : error?.message)?.trim();
  const status = typeof error === "object" ? error?.status : undefined;

  if (message && ERROR_MESSAGES[message]) {
    return ERROR_MESSAGES[message];
  }

  if (message && NETWORK_ERROR_PATTERNS.some((pattern) => message.toLowerCase().includes(pattern))) {
    return "No se pudo conectar con el servidor. Verifica tu conexión e intenta de nuevo.";
  }

  if (status && STATUS_MESSAGES[status]) {
    return STATUS_MESSAGES[status];
  }

  if (status >= 500) {
    return STATUS_MESSAGES[500];
  }

  if (message && message !== "Request failed") {
    return message;
  }

  return "Ocurrió un error inesperado. Intenta de nuevo.";
}

const translatedMessage = computed(() => (model.value ? translateError(model.value) : ""));
</script>
