/**
 * Ficha de mascota: tipos y validación compartidos por el panel (navegador) y
 * la API (Lambda en infra/). Sin dependencias, para que ambos lo importen.
 */

export const SPECIES = ["canino", "felino", "ave"] as const;
export type Species = (typeof SPECIES)[number];

export const SPECIES_LABEL: Record<Species, string> = { canino: "Canino", felino: "Felino", ave: "Ave" };

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const PHOTO_MAX_BYTES = 8 * 1024 * 1024;

export type PetInput = {
  // Propietario
  propietarioDui: string;
  propietarioCorreo: string;
  propietarioTelefono: string;
  propietarioDireccion: string;
  // Mascota
  nombre: string;
  especie: Species;
  raza: string;
  /** AAAA-MM-DD */
  fechaNacimiento: string;
  esterilizado: boolean;
  referidoPor: string;
  /** Clave del objeto en S3 (fotos/…); vacío si no tiene foto. */
  fotoKey: string;
};

export type Pet = PetInput & {
  id: string;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
  /** URL firmada y temporal para ver la foto. */
  fotoUrl?: string;
  /** sub de Cognito del dueño cuando ya se registró. */
  propietarioSub?: string;
  /** Correo de la cuenta asociada (puede diferir del correo de la ficha). */
  propietarioCuenta?: string;
  /** Última invitación enviada al dueño (mientras no se registre). */
  invitacion?: { correo: string; enviadaEn: string; venceEn: string };
  citas?: Cita[];
  medicinas?: Medicina[];
};

// ---------------------------------------------------------------------------
// Citas y medicinas de una ficha.

export type CitaInput = {
  /** AAAA-MM-DD, hora de El Salvador. */
  fecha: string;
  /** HH:MM (24 h), hora de El Salvador. */
  hora: string;
  motivo: string;
  /** Indicaciones para el dueño, p. ej. "No debe comer antes del examen". */
  indicaciones: string;
};
export type Cita = CitaInput & { id: string; createdAt: string; updatedBy: string };

export type MedicinaInput = {
  nombre: string;
  /** Dosis, frecuencia, duración… */
  indicaciones: string;
  /** Foto de referencia (fotos/…); vacío si no tiene. */
  fotoKey: string;
};
export type Medicina = MedicinaInput & { id: string; createdAt: string; updatedBy: string; fotoUrl?: string };

type Result<T> = { ok: true; value: T } | { ok: false; errors: Partial<Record<keyof T, string>> };

const str = (data: Record<string, unknown>, k: string) => (typeof data[k] === "string" ? (data[k] as string).trim() : "");
const isRealDate = (iso: string) => /^\d{4}-\d{2}-\d{2}$/.test(iso) && !Number.isNaN(Date.parse(iso));

export function validateCita(data: Record<string, unknown>): Result<CitaInput> {
  const errors: Partial<Record<keyof CitaInput, string>> = {};
  const fecha = str(data, "fecha");
  const hora = str(data, "hora");
  const motivo = str(data, "motivo");
  const indicaciones = str(data, "indicaciones");
  if (!fecha) errors.fecha = "Indica la fecha de la cita.";
  else if (!isRealDate(fecha)) errors.fecha = "Revisa la fecha: escríbela como dd/mm/aaaa.";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) errors.hora = "Indica la hora de la cita.";
  if (motivo.length > 120) errors.motivo = "Máximo 120 caracteres.";
  if (indicaciones.length > 1000) errors.indicaciones = "Máximo 1000 caracteres.";
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { fecha, hora, motivo, indicaciones } };
}

export function validateMedicina(data: Record<string, unknown>): Result<MedicinaInput> {
  const errors: Partial<Record<keyof MedicinaInput, string>> = {};
  const nombre = str(data, "nombre");
  const indicaciones = str(data, "indicaciones");
  const fotoKey = str(data, "fotoKey");
  if (!nombre) errors.nombre = "Escribe el nombre de la medicina.";
  else if (nombre.length > 120) errors.nombre = "Máximo 120 caracteres.";
  if (indicaciones.length > 1000) errors.indicaciones = "Máximo 1000 caracteres.";
  if (fotoKey && !/^fotos\/[\w-]+\.(jpg|png|webp)$/.test(fotoKey)) errors.fotoKey = "La foto no es válida. Súbela de nuevo.";
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { nombre, indicaciones, fotoKey } };
}

/** Fecha y hora actuales en El Salvador, como "AAAA-MM-DD HH:MM". */
export function clinicNowKey(now = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/El_Salvador",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}

/** Citas ordenadas y separadas en próximas y anteriores (hora de El Salvador). */
export function splitCitas(citas: Cita[] = [], now = new Date()) {
  const key = (c: Cita) => `${c.fecha} ${c.hora}`;
  const nowKey = clinicNowKey(now);
  const sorted = [...citas].sort((a, b) => key(a).localeCompare(key(b)));
  return {
    proximas: sorted.filter((c) => key(c) >= nowKey),
    anteriores: sorted.filter((c) => key(c) < nowKey).reverse(),
  };
}

/** "09:30" → "9:30 a. m."; "12:00" → "12:00 m." */
export function formatHora(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  if (h === 12 && m === 0) return "12:00 m.";
  const suffix = h < 12 ? "a. m." : "p. m.";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** "2027-01-10" → "Dom 10/01/2027" */
export function formatFechaCita(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const dia = new Date(y, m - 1, d).toLocaleDateString("es-SV", { weekday: "short" }).replace(".", "");
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)} ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;
}

export type Role = "superadmin" | "cliente";

/** Cuenta de dueño (rol cliente) que se puede asociar a una ficha. */
export type ClientAccount = { sub: string; email: string; mascotas: number };

/** Misma política que el User Pool de Cognito (infra/lib/admin-stack.ts). */
export function passwordProblem(pw: string) {
  if (pw.length < 10) return "Debe tener al menos 10 caracteres.";
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw)) return "Debe tener mayúsculas, minúsculas y números.";
  return null;
}

export type PetErrors = Partial<Record<keyof PetInput, string>>;

/** Normaliza un DUI a ########-#. */
export function formatDui(raw: string) {
  const d = raw.replace(/\D/g, "");
  return d.length === 9 ? `${d.slice(0, 8)}-${d[8]}` : raw.trim();
}

/** DUI salvadoreño: 8 dígitos + verificador (pesos 9…2, módulo 10). */
export function isValidDui(dui: string) {
  const m = /^(\d{8})-(\d)$/.exec(dui);
  if (!m) return false;
  const sum = [...m[1]].reduce((acc, d, i) => acc + Number(d) * (9 - i), 0);
  return (10 - (sum % 10)) % 10 === Number(m[2]);
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

/** Valida y limpia una ficha. Devuelve la ficha lista para guardar o los errores por campo. */
export function validatePet(data: Record<string, unknown>): { ok: true; value: PetInput } | { ok: false; errors: PetErrors } {
  const errors: PetErrors = {};
  const str = (k: keyof PetInput) => (typeof data[k] === "string" ? (data[k] as string).trim() : "");
  const required = (k: keyof PetInput, max: number, msg: string) => {
    const v = str(k);
    if (!v) errors[k] = msg;
    else if (v.length > max) errors[k] = `Máximo ${max} caracteres.`;
    return v;
  };

  const propietarioDui = formatDui(str("propietarioDui"));
  if (!propietarioDui) errors.propietarioDui = "Escribe el DUI del propietario.";
  else if (!isValidDui(propietarioDui)) errors.propietarioDui = "Revisa el DUI: deben ser 9 dígitos (########-#) y el último no coincide.";

  const propietarioCorreo = str("propietarioCorreo").toLowerCase();
  if (!propietarioCorreo) errors.propietarioCorreo = "Escribe el correo del propietario.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(propietarioCorreo) || propietarioCorreo.length > 120)
    errors.propietarioCorreo = "Revisa el correo: debe verse como nombre@dominio.com.";

  const propietarioTelefono = str("propietarioTelefono");
  const digits = propietarioTelefono.replace(/\D/g, "");
  if (!propietarioTelefono) errors.propietarioTelefono = "Escribe el teléfono del propietario.";
  else if (digits.length < 8 || digits.length > 15) errors.propietarioTelefono = "Revisa el número: debe tener entre 8 y 15 dígitos.";

  const propietarioDireccion = required("propietarioDireccion", 200, "Escribe la dirección del propietario.");
  const nombre = required("nombre", 80, "Escribe el nombre de la mascota.");
  const raza = required("raza", 80, "Escribe la raza (o «Mestizo» si no tiene una definida).");

  const especie = data.especie as Species;
  if (!SPECIES.includes(especie)) errors.especie = "Elige canino, felino o ave.";

  const fechaNacimiento = str("fechaNacimiento");
  if (!fechaNacimiento) errors.fechaNacimiento = "Indica la fecha de nacimiento (si no la sabes exacta, una aproximada).";
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaNacimiento) || Number.isNaN(Date.parse(fechaNacimiento)))
    errors.fechaNacimiento = "Revisa la fecha: escríbela como dd/mm/aaaa, por ejemplo 10/05/2023.";
  else if (fechaNacimiento > todayIso()) errors.fechaNacimiento = "La fecha no puede ser futura.";
  else if (fechaNacimiento < "1980-01-01") errors.fechaNacimiento = "Revisa el año de nacimiento.";

  const esterilizado = data.esterilizado;
  if (typeof esterilizado !== "boolean") errors.esterilizado = "Indica si está castrado o esterilizada.";

  const referidoPor = str("referidoPor");
  if (referidoPor.length > 120) errors.referidoPor = "Máximo 120 caracteres.";

  const fotoKey = str("fotoKey");
  if (fotoKey && !/^fotos\/[\w-]+\.(jpg|png|webp)$/.test(fotoKey)) errors.fotoKey = "La foto no es válida. Súbela de nuevo.";

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      propietarioDui,
      propietarioCorreo,
      propietarioTelefono,
      propietarioDireccion,
      nombre,
      especie,
      raza,
      fechaNacimiento,
      esterilizado: esterilizado as boolean,
      referidoPor,
      fotoKey,
    },
  };
}

/** Edad legible a partir de la fecha de nacimiento: "3 años y 2 meses". */
export function formatAge(fechaNacimiento: string, today = new Date()) {
  if (!fechaNacimiento) return "Sin fecha de nacimiento";
  const [y, m, d] = fechaNacimiento.split("-").map(Number);
  let months = (today.getFullYear() - y) * 12 + (today.getMonth() + 1 - m);
  if (today.getDate() < d) months -= 1;
  if (months < 0) return "Sin fecha de nacimiento";
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [
    years > 0 && `${years} ${years === 1 ? "año" : "años"}`,
    rest > 0 && `${rest} ${rest === 1 ? "mes" : "meses"}`,
  ].filter(Boolean);
  return parts.length ? parts.join(" y ") : "Menos de 1 mes";
}
