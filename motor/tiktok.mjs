// Lee cuantos seguidores tiene la cuenta con la conexion oficial de TikTok (permiso user.info.stats).
// La llave de renovar cambia cada vez que se usa: se guarda la nueva antes de hacer nada mas.
const API = process.env.EMULADOR && process.env.TIKTOK_PRUEBA || "https://open.tiktokapis.com";
export async function pideLlaves(d) {
  const r = await fetch(API + "/v2/oauth/token/", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(d), signal: AbortSignal.timeout(20000) }), o = await r.json().catch(() => ({}));
  if (!r.ok || !o.access_token || !o.refresh_token) throw new Error(`TikTok no da la llave: ${r.status} ${o.error ?? ""} ${o.error_description ?? ""}`);
  return { acceso: o.access_token, renueva: o.refresh_token, caduca: Date.now() + (o.expires_in - 300) * 1000 };
}
export async function leeCuenta(acceso) {
  const r = await fetch(API + "/v2/user/info/?fields=display_name,follower_count", { headers: { authorization: "Bearer " + acceso }, signal: AbortSignal.timeout(20000) }), o = await r.json().catch(() => ({})), u = o.data?.user;
  if (!r.ok || !Number.isInteger(u?.follower_count) || u.follower_count < 0) throw new Error(`TikTok no da los seguidores: ${r.status} ${o.error?.code ?? ""}`);
  return { nombre: u.display_name, seguidores: u.follower_count };
}
// db: lee y escribe en Firebase como motor. Devuelve null si aun no hay conexion.
export async function seguidoresAhora(db, { clave, secreto }) {
  if (!clave || !secreto) return null; let c = await db("privado/cuenta"); if (!c) return null;
  if (Date.now() > c.caduca) { c = await pideLlaves({ client_key: clave, client_secret: secreto, grant_type: "refresh_token", refresh_token: c.renueva }); await db("privado/cuenta", c); }
  return (await leeCuenta(c.acceso)).seguidores;
}
