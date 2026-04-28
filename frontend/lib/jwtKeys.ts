// lib/jwtKeys.ts
export const JWT_PUBLIC_KEY = (() => {
  const key = process.env.JWT_PUBLIC_KEY;
  if (!key) return null;
  return key.replace(/\\n/g, "\n");
})();

export const JWT_PRIVATE_KEY = (() => {
  const key = process.env.JWT_PRIVATE_KEY;
  if (!key) return null;
  return key.replace(/\\n/g, "\n");
})();

export const JWT_ISSUER = process.env.JWT_ISSUER!;
export const JWT_AUDIENCE = process.env.JWT_AUDIENCE!;
