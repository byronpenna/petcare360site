import { IconBrandWhatsapp } from "@tabler/icons-react";
import type { Pet } from "@/lib/admin-api";
import { waNumber } from "./invite-owner";

/** Abre WhatsApp con el teléfono del dueño y un saludo ya escrito. */
export function WriteOwner({ pet, variant = "ghost" }: { pet: Pet; variant?: "ghost" | "outline" }) {
  if (!pet.propietarioTelefono) return null;
  const text = `Hola, te escribimos de PetCare 360 Veterinaria sobre ${pet.nombre}.`;
  const style =
    variant === "outline"
      ? "min-h-12 border-2 border-teal-dark px-6 hover:bg-teal-dark/8"
      : "min-h-11 px-4 hover:bg-teal-dark/8";
  return (
    <a
      href={`https://wa.me/${waNumber(pet.propietarioTelefono)}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-1.5 rounded-full font-semibold text-teal-dark ${style}`}
    >
      <IconBrandWhatsapp aria-hidden size={19} stroke={1.75} />
      Escribir al dueño<span className="sr-only"> de {pet.nombre} por WhatsApp</span>
    </a>
  );
}
