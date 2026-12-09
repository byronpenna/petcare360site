/**
 * Datos de la clínica. Todo lo que aparece aquí se muestra en el sitio:
 * no agregues horarios, direcciones ni promesas sin confirmarlas con PetCare 360.
 */

export type SpecialtyId =
  | "oncologia"
  | "neurologia"
  | "cardiologia"
  | "neumologia"
  | "odontologia"
  | "cirugias";

export type Vet = {
  id: string;
  name: string;
  title: string;
  photo: string;
  areas: string;
};

export type Specialty = {
  id: SpecialtyId;
  name: string;
  vetId: Vet["id"];
  /** Señales en palabras del tutor. Validar con cada especialista antes de publicar. */
  helpsWith: string;
};

export const vets: Vet[] = [
  { id: "rebeca-ramos", name: "Rebeca Ramos", title: "M.V.Z.", photo: "/equipo/rebeca-ramos.webp", areas: "Oncología" },
  { id: "alex-estevez", name: "Alex Estévez", title: "M.V.Z.", photo: "/equipo/alex-estevez.webp", areas: "Neurología" },
  { id: "ivan-burgos", name: "Iván Burgos", title: "M.V.Z.", photo: "/equipo/ivan-burgos.webp", areas: "Cardiología y Neumología" },
  { id: "adela-bruno", name: "Adela Bruno", title: "M.V.Z.", photo: "/equipo/adela-bruno.webp", areas: "Odontología" },
  { id: "cecilia-echeverria", name: "Cecilia Echeverría", title: "M.V.Z.", photo: "/equipo/cecilia-echeverria.webp", areas: "Cirugía" },
];

export const specialties: Specialty[] = [
  {
    id: "oncologia",
    name: "Oncología",
    vetId: "rebeca-ramos",
    helpsWith: "Bultos o masas que aparecen o crecen, y el acompañamiento cuando ya hay un diagnóstico de cáncer.",
  },
  {
    id: "neurologia",
    name: "Neurología",
    vetId: "alex-estevez",
    helpsWith: "Convulsiones, pérdida de equilibrio, debilidad en las patas o cambios repentinos de comportamiento.",
  },
  {
    id: "cardiologia",
    name: "Cardiología",
    vetId: "ivan-burgos",
    helpsWith: "Soplos, cansancio al caminar, tos que no se va o desmayos.",
  },
  {
    id: "neumologia",
    name: "Neumología",
    vetId: "ivan-burgos",
    helpsWith: "Tos persistente, respiración agitada, ruidosa o con esfuerzo.",
  },
  {
    id: "odontologia",
    name: "Odontología",
    vetId: "adela-bruno",
    helpsWith: "Mal aliento, sarro, dientes flojos o dolor al comer.",
  },
  {
    id: "cirugias",
    name: "Cirugías",
    vetId: "cecilia-echeverria",
    helpsWith: "Procedimientos quirúrgicos programados, con una valoración previa de tu mascota.",
  },
];

export const vetById = (id: Vet["id"]) => vets.find((v) => v.id === id)!;
export const specialtyById = (id: SpecialtyId) => specialties.find((s) => s.id === id)!;

/**
 * Datos de contacto tomados de la ficha de Google Maps de PetCare 360 (2026-12-08).
 * whatsapp: confirmado por el usuario (mismo número que el teléfono); solo dígitos con código de país.
 * Mientras un campo sea null no se muestra.
 */
export const contact: {
  whatsapp: string | null;
  phone: string | null;
  phoneDisplay: string | null;
  address: string | null;
  city: string | null;
  plusCode: string | null;
  hours: string | null;
} = {
  whatsapp: "50364617582",
  phone: "+50364617582",
  phoneDisplay: "6461 7582",
  address: "1a Calle Poniente 4654-A",
  city: "San Salvador, El Salvador",
  plusCode: "PQ34+PV San Salvador",
  hours: "Lun a vie 9:00 a. m. a 5:00 p. m. · Sáb 8:00 a. m. a 12:00 m.",
};

/**
 * Perfiles oficiales confirmados por el usuario (2026-12-08). Mientras todos
 * sean null, la sección "Síguenos en redes" no se muestra.
 * tiktok con el formato https://www.tiktok.com/@usuario
 */
export const social: { facebook: string | null; tiktok: string | null; instagram: string | null } = {
  facebook: "https://www.facebook.com/petcare360sv",
  // TikTok aún sin contenido: solo se muestra como botón de perfil, sin incrustar.
  tiktok: "https://www.tiktok.com/@petcare360sv",
  instagram: "https://www.instagram.com/petcare360sv/",
};

/**
 * Reels de Instagram incrustados en la sección de redes, del más reciente al más
 * antiguo (tomados de instagram.com/petcare360sv/reels el 2026-12-08). Para
 * agregar uno nuevo, pon su código (lo que va después de /reel/) al inicio.
 */
export const instagramReels: string[] = [
  "DfX-yIDOwOv",
  "DfI1sTQufxL",
  "DfIoe5DxBD_",
  "DfBYowvRYo6",
  "DevVSJ7xXUH",
  "DeSB8e1RJQE",
];

/** Ubicación exacta de la ficha de Google Maps. */
export const location = {
  lat: 13.7042661,
  lng: -89.2428607,
  mapsUrl: "https://maps.google.com/?cid=12022640449725528713",
  placeCid: "0xa6d8ffca5421fa89",
};

export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;
export const wazeUrl = `https://waze.com/ul?ll=${location.lat},${location.lng}&navigate=yes`;
export const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent("PetCare 360, 1a Calle Pte. 4654-A, San Salvador")}&ll=${location.lat},${location.lng}&z=16&output=embed`;

/** Horario semanal (0 = domingo). Hora de El Salvador. */
export const schedule: { day: number; label: string; open: string | null; close: string | null; text: string }[] = [
  { day: 1, label: "Lunes", open: "09:00", close: "17:00", text: "9:00 a. m. a 5:00 p. m." },
  { day: 2, label: "Martes", open: "09:00", close: "17:00", text: "9:00 a. m. a 5:00 p. m." },
  { day: 3, label: "Miércoles", open: "09:00", close: "17:00", text: "9:00 a. m. a 5:00 p. m." },
  { day: 4, label: "Jueves", open: "09:00", close: "17:00", text: "9:00 a. m. a 5:00 p. m." },
  { day: 5, label: "Viernes", open: "09:00", close: "17:00", text: "9:00 a. m. a 5:00 p. m." },
  { day: 6, label: "Sábado", open: "08:00", close: "12:00", text: "8:00 a. m. a 12:00 m." },
  { day: 0, label: "Domingo", open: null, close: null, text: "Cerrado" },
];

export const CLINIC_TIMEZONE = "America/El_Salvador";

export function whatsappLink(message: string) {
  const text = encodeURIComponent(message);
  return contact.whatsapp
    ? `https://wa.me/${contact.whatsapp}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

export function specialtyMessage(s: Specialty) {
  const vet = vetById(s.vetId);
  return `Hola, PetCare 360. Quiero pedir una cita de ${s.name} con ${vet.title} ${vet.name} para mi mascota.`;
}
