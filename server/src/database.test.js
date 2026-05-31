//Este archivo de test es para verificar que la base de datos se comporte como se espera, en un proyecto real se podria  utilizar un framework de test como Jest o Mocha Dependiendo de los requerimientos del proyecto y de si sus funcionalidades son muy grandes o muy pequeñas. Lo dejo como ejemplo de buenas practicas para un proyecto real.

import { describe, it, expect } from "vitest";
import { Database } from "./database.js";

describe("Database", () => {
  it("filtra casos por rol: abogado ve los suyos y asistente los asignados", () => {
    const db = new Database();
    db.seed(
      [
        { id: 1, name: "Alan", role: "lawyer" },
        { id: 2, name: "Sara", role: "assistant" },
      ],
      [
        { id: 1, ownerId: 1, assistantId: 2, title: "Caso de Alan" },
        { id: 2, ownerId: 99, assistantId: 2, title: "Caso ajeno asignado a Sara" },
        { id: 3, ownerId: 1, assistantId: null, title: "Otro de Alan sin asistente" },
      ]
    );

    const lawyer = db.findUserById(1);
    const assistant = db.findUserById(2);

    expect(db.getCasesForUser(lawyer).map((c) => c.id)).toEqual([1, 3]);
    expect(db.getCasesForUser(assistant).map((c) => c.id)).toEqual([1, 2]);
  });
});
