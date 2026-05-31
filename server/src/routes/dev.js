import { Router } from "express";
import { getSeedData } from "../seed.js";

export function createDevRouter(db) {
  const router = Router();

  router.post("/reset-seed", (_req, res) => {
    const { users, cases } = getSeedData();
    db.seed(users, cases);
    res.json({
      message: "Seed data restored",
      users: users.length,
      cases: cases.length,
    });
  });

  return router;
}
