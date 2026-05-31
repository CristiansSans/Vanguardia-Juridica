//Deje la logica de casos en las rutas porque para el alcance de la prueba es suficiente, pero a futuro la moveria a use cases (EditCaseUseCase, CreateCaseUseCase...) y Express solo haria de puente HTTP.


import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";

const VALID_STATUSES = ["in_progress", "cancelled", "completed"];
const VALID_CASE_TYPES = ["Civil", "Penal", "Administrativo", "Laboral", "Familiar"];

function generateFileNumber(db) {
  //Creacion generica de numero de expediente, normalmente se generaria con la bd o un servicio externo dependiendo de la logica de negocio.
  const year = new Date().getFullYear();
  const existing = new Set(db.cases.map((c) => c.fileNumber).filter(Boolean));

  let fileNumber;
  do {
    const suffix = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
    fileNumber = `EXP-${year}-${suffix}`;
  } while (existing.has(fileNumber));

  return fileNumber;
}

//Esta funcion la hice para simplificar, en un entorno real esta data ya vendria de la query de la bd, ya sea con un join en bd ralacional o vendria directo en un objeto del documento del caso en una bd no relacional.
function enrichCase(db, caseItem) {
  const owner = db.findUserById(caseItem.ownerId);
  const assistant = caseItem.assistantId
    ? db.findUserById(caseItem.assistantId)
    : null;
  return {
    ...caseItem,
    ownerName: owner?.name ?? "Unknown",
    assistantName: assistant?.name ?? null,
  };
}

export function createCasesRouter(db) {
  const router = Router();

  router.use(authMiddleware);

  router.get("/", (req, res) => {
    const user = db.findUserById(req.user.userId);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    const cases = db.getCasesForUser(user).map((c) => enrichCase(db, c));
    res.json(cases);
  });

  router.get("/assistants", (req, res) => {
    if (req.user.role !== "lawyer") {
      return res.status(403).json({ error: "Only lawyers can list assistants" });
    }
    const assistants = db.getAssistants().map(({ id, name }) => ({ id, name }));
    res.json(assistants);
  });

  router.post("/", (req, res) => {
    if (req.user.role !== "lawyer") {
      return res.status(403).json({ error: "Only lawyers can create cases" });
    }

    const { title, type, assistantId } = req.body;

    if (!title?.trim() || !type) {
      return res.status(400).json({ error: "Title and type are required" });
    }

    if (!VALID_CASE_TYPES.includes(type)) {
      return res.status(400).json({ error: "Invalid case type" });
    }

    if (assistantId != null) {
      const assistant = db.findUserById(assistantId);
      if (!assistant || assistant.role !== "assistant") {
        return res.status(400).json({ error: "Invalid assistant" });
      }
    }

    const now = new Date();
    const today = now.toISOString().slice(0, 10);

    const newCase = db.insertCase({
      title: title.trim(),
      type,
      status: "in_progress",
      ownerId: req.user.userId,
      assistantId: assistantId ?? null,
      fileNumber: generateFileNumber(db),
      presentationDate: today,
      createdAt: today,
      lastModify: now.toISOString(),
      resolutionDate: null,
      documents: [],
    });

    res.status(201).json(enrichCase(db, newCase));
  });

  router.put("/:id", (req, res) => {
    if (req.user.role !== "lawyer") {
      return res.status(403).json({ error: "Only lawyers can edit cases" });
    }

    const existing = db.findCaseById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Case not found" });
    }

    if (existing.ownerId !== req.user.userId) {
      return res.status(403).json({ error: "You can only edit your own cases" });
    }

    const { status, assistantId } = req.body;
    const updates = {};

    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      updates.status = status;

      if (status !== existing.status) {
        if (status === "cancelled" || status === "completed") {
          updates.resolutionDate = new Date().toISOString().slice(0, 10);
        } else if (status === "in_progress") {
          updates.resolutionDate = null;
        }
      }
    }

    if (assistantId !== undefined) {
      if (assistantId === null) {
        updates.assistantId = null;
      } else {
        const assistant = db.findUserById(assistantId);
        if (!assistant || assistant.role !== "assistant") {
          return res.status(400).json({ error: "Invalid assistant" });
        }
        updates.assistantId = assistantId;
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "Nothing to update" });
    }

    updates.lastModify = new Date().toISOString();

    const updated = db.updateCase(req.params.id, updates);
    res.json(enrichCase(db, updated));
  });

  router.delete("/:id", (req, res) => {
    if (req.user.role !== "lawyer") {
      return res.status(403).json({ error: "Only lawyers can delete cases" });
    }

    const existing = db.findCaseById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Case not found" });
    }

    if (existing.ownerId !== req.user.userId) {
      return res.status(403).json({ error: "You can only delete your own cases" });
    }

    db.deleteCase(req.params.id);
    res.status(204).send();
  });

  return router;
}
