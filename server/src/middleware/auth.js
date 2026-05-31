import jwt from "jsonwebtoken";

//En produccion usaria una variable de entorno en un archivo .evn por ejemplo, para no darle mucho proceso a la instalacion del proyecto lo coloco asi.

const JWT_SECRET = "vanguardia-juridica-dev-secret";

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" });
}

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = header.slice(7);
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

export { JWT_SECRET };
