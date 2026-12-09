"use client";

import { createContext, useContext, useState } from "react";
import type { SpecialtyId } from "@/lib/clinic";

type Ctx = { selected: SpecialtyId; select: (id: SpecialtyId) => void };

const SpecialtyContext = createContext<Ctx | null>(null);

/** Comparte la especialidad elegida en el directorio con el formulario de cita. */
export function SpecialtyProvider({ children }: { children: React.ReactNode }) {
  const [selected, select] = useState<SpecialtyId>("oncologia");
  return <SpecialtyContext.Provider value={{ selected, select }}>{children}</SpecialtyContext.Provider>;
}

export function useSpecialty() {
  const ctx = useContext(SpecialtyContext);
  if (!ctx) throw new Error("useSpecialty debe usarse dentro de SpecialtyProvider");
  return ctx;
}
