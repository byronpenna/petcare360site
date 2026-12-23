import { Amplify } from "aws-amplify";
import { fetchAuthSession } from "aws-amplify/auth";
import type { CitaInput, ClientAccount, MedicinaInput, Role } from "./pet-schema";
import { adminConfig } from "./admin-config";

let configured = false;

/** Configura Cognito una sola vez, en el navegador. */
export function configureAuth() {
  if (configured) return;
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: adminConfig.userPoolId,
        userPoolClientId: adminConfig.userPoolClientId,
        loginWith: { email: true },
      },
    },
  });
  configured = true;
}

export type { Cita, CitaInput, ClientAccount, Medicina, MedicinaInput, Pet, PetInput, Role, Species } from "./pet-schema";
import type { Pet, PetInput } from "./pet-schema";

/** Error de la API con los mensajes por campo que devuelve la validación. */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public fieldErrors: Record<string, string> = {},
  ) {
    super(message);
  }
}

/** Roles de la sesión actual (grupos de Cognito). */
export async function currentRoles(forceRefresh = false): Promise<Role[]> {
  const session = await fetchAuthSession({ forceRefresh });
  const groups = session.tokens?.idToken?.payload["cognito:groups"];
  return (Array.isArray(groups) ? groups : []).filter((g): g is Role => g === "superadmin" || g === "cliente");
}

async function request<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (auth) {
    const session = await fetchAuthSession();
    const token = session.tokens?.idToken?.toString();
    if (!token) throw new ApiError("Tu sesión terminó. Vuelve a entrar.", 401);
    headers.authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${adminConfig.apiUrl}${path}`, { ...init, headers });
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      res.status === 401 && auth ? "Tu sesión terminó. Vuelve a entrar." : body.message ?? "Revisa los datos marcados.";
    throw new ApiError(message, res.status, body.errors);
  }
  return body as T;
}

export const petsApi = {
  list: () => request<{ items: Pet[] }>("/pets").then((r) => r.items),
  create: (pet: PetInput) => request<Pet>("/pets", { method: "POST", body: JSON.stringify(pet) }),
  update: (id: string, pet: PetInput) =>
    request<Pet>(`/pets/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(pet) }),
  remove: (id: string) => request<void>(`/pets/${encodeURIComponent(id)}`, { method: "DELETE" }),
  /** Genera un enlace de registro de un solo uso para el dueño de la ficha. */
  invite: (id: string) =>
    request<{ token: string; venceEn: string; pet: Pet }>(`/pets/${encodeURIComponent(id)}/invitacion`, { method: "POST" }),
  /** Citas y medicinas de una ficha. Cada llamada devuelve la ficha actualizada. */
  saveItem: (petId: string, kind: "citas" | "medicinas", input: CitaInput | MedicinaInput, itemId?: string) =>
    request<Pet>(`/pets/${encodeURIComponent(petId)}/${kind}${itemId ? `/${encodeURIComponent(itemId)}` : ""}`, {
      method: itemId ? "PUT" : "POST",
      body: JSON.stringify(input),
    }),
  deleteItem: (petId: string, kind: "citas" | "medicinas", itemId: string) =>
    request<Pet>(`/pets/${encodeURIComponent(petId)}/${kind}/${encodeURIComponent(itemId)}`, { method: "DELETE" }),
  /** Cuentas de dueños (rol cliente) que se pueden asociar. */
  clients: () => request<{ items: ClientAccount[] }>("/clientes").then((r) => r.items),
  /** Asocia la ficha a una cuenta de dueño existente. */
  linkOwner: (id: string, sub: string) =>
    request<Pet>(`/pets/${encodeURIComponent(id)}/propietario`, { method: "PUT", body: JSON.stringify({ sub }) }),
  /** Quita la asociación; la cuenta del dueño sigue existiendo. */
  unlinkOwner: (id: string) => request<Pet>(`/pets/${encodeURIComponent(id)}/propietario`, { method: "DELETE" }),
  /** Fichas del dueño con sesión iniciada (rol cliente). */
  mine: () => request<{ items: Pet[] }>("/mis-mascotas").then((r) => r.items),
  /** Sube la foto directo a S3 con un permiso firmado y devuelve su clave. */
  async uploadPhoto(file: Blob): Promise<string> {
    const { key, url, fields } = await request<{ key: string; url: string; fields: Record<string, string> }>(
      "/pets/foto",
      { method: "POST", body: JSON.stringify({ contentType: file.type }) },
    );
    const form = new FormData();
    Object.entries(fields).forEach(([k, v]) => form.append(k, v));
    form.append("file", file);
    const res = await fetch(url, { method: "POST", body: form });
    if (!res.ok) throw new ApiError("No se pudo subir la foto. Intenta con otra imagen.", res.status, { fotoKey: "No se pudo subir la foto." });
    return key;
  },
};

/** Invitaciones (públicas: el token del enlace es la credencial). */
export const invitesApi = {
  get: (token: string) =>
    request<{ mascota: string; correo: string; cuentaExiste: boolean }>(`/invitaciones/${encodeURIComponent(token)}`, {}, false),
  accept: (token: string, password?: string) =>
    request<{ correo: string; cuentaExistente: boolean; mascota: string }>(
      `/invitaciones/${encodeURIComponent(token)}`,
      { method: "POST", body: JSON.stringify({ password }) },
      false,
    ),
};

/** Enlace de registro que se comparte con el dueño. */
export const inviteLink = (token: string) => `${window.location.origin}/registro/?t=${encodeURIComponent(token)}`;

/** Reduce la foto a 1600 px como máximo y la convierte a JPEG antes de subirla. */
export async function shrinkPhoto(file: File, max = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No se pudo procesar la foto."))), "image/jpeg", 0.85),
  );
}
