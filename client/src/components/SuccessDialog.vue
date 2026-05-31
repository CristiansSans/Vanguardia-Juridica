<template>
  <v-dialog v-model="open" max-width="420">
    <v-card rounded="xl">
      <v-card-title class="success-dialog__title">
        <v-icon class="mr-2">mdi-check-circle-outline</v-icon>
        {{ title }}
      </v-card-title>
      <v-card-text class="px-6 py-5 text-center success-dialog__message">
        {{ message }}
      </v-card-text>
      <v-card-actions class="pa-5 pt-0 justify-center">
        <v-btn color="success" rounded="lg" @click="open = false">Aceptar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref } from "vue";

const open = ref(false);
const title = ref("");
const message = ref("");

function show(nextTitle, nextMessage) {
  title.value = nextTitle;
  message.value = nextMessage;
  open.value = true;
}

defineExpose({ show });
</script>

<style scoped>
.success-dialog__title {
  background: linear-gradient(90deg, #276749, #38a169);
  color: #fff !important;
  padding: 16px 24px;
}

.success-dialog__title .v-icon {
  color: #fff !important;
}

.success-dialog__message {
  font-size: 1rem;
  line-height: 1.5;
}
</style>
