//Esto es un ejemplo de un composable pensando en que a futuro el proyecto sea mas grande y se utilicen funciones en diversas vistas y no se repita codigo javaScript, quiza en este proyecto no es realmente necesario pero lo quise crear asi para mostrar ejemplo de buenas practicas.

import { computed } from "vue";

const STATUS_OPTIONS = [
  { label: "En curso", value: "in_progress" },
  { label: "Cancelado", value: "cancelled" },
  { label: "Completado", value: "completed" },
];

export function useHelpers(cases, assistants) {
  const assistantOptions = computed(() => [
    //Normalmente aqui se correria la api para obtener los asistentes y luego hacer el map correspondiente, de momento por la db persistente lo hice de esta manera para facilitar la prueba.
    { id: null, name: "Ninguno" },
    ...assistants.value,
  ]);

  const completedCount = computed(
    //Aqui se correria la api para buscar los casos con los parametros necesarios segun el usuario y obtener un count directamente de la bd y no data que se deba filtrar en el front ya que no seria la practica adecuada. Igual con los totales de cancelados y en curso.
    () => cases.value.filter((c) => c.status === "completed").length
  );

  const cancelledCount = computed(
    () => cases.value.filter((c) => c.status === "cancelled").length
  );

  const requiredRule = (v) => !!v?.trim?.() || "Este campo es obligatorio";

  function statusLabel(status) {
    return STATUS_OPTIONS.find((s) => s.value === status)?.label ?? status;
  }

  function statusColor(status) {
    const map = { in_progress: "warning", cancelled: "error", completed: "success" };
    return map[status] ?? "default";
  }

  function formatDate(value) {
    if (!value) return "—";
    return new Date(value + "T12:00:00").toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function personInitials(name) {
    return name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  return {
    assistantOptions,
    completedCount,
    cancelledCount,
    requiredRule,
    statusLabel,
    statusColor,
    formatDate,
    personInitials,
  };
}
