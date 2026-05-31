import { Router } from "express";
import { signToken, authMiddleware } from "../middleware/auth.js";

const VALID_THEMES = ["light", "dark"];

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    role: user.role,
    employeeNumber: user.employeeNumber,
    configuration: user.configuration,
  };
}

export function createAuthRouter(db) {
  const router = Router();

  router.post("/login", (req, res) => {
    //Normalmente colocaria por seguridad un limite de intentos fallidos por usuario para evitar posibles intentos fraudulentos de inicio de sesion, aunque en este caso como es un proyecto de prueba no lo coloque para facilitar pruebas y simplificar.
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const user = db.findUserByName(username);
    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = signToken({
      userId: user.id,
      role: user.role,
      name: user.name,
    });

    res.json({
      token,
      user: toPublicUser(user),
    });
  });

  router.put("/configuration", authMiddleware, (req, res) => {
    const { theme } = req.body;

    if (!VALID_THEMES.includes(theme)) {
      return res.status(400).json({ error: "Invalid theme" });
    }

    const updated = db.updateUserConfiguration(req.user.userId, theme);
    if (!updated) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ configuration: updated.configuration });
  });

  return router;
}
