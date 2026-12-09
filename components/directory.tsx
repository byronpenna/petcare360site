"use client";

import { IconArrowRight, IconBrandWhatsapp, IconCalendar } from "@tabler/icons-react";
import {
  specialties,
  specialtyMessage,
  vetById,
  whatsappLink,
  type Specialty,
} from "@/lib/clinic";
import { specialtyIcons } from "./specialty-icons";
import { useState } from "react";
import { useSpecialty } from "./specialty-context";

/**
 * El directorio de consultorios: cada fila es una especialidad con el
 * veterinario que la lidera. Elegir una "abre la puerta": la placa muestra a la
 * persona y deja la cita apuntada a esa área.
 */
export function Directory() {
  const { selected, select } = useSpecialty();
  // La placa solo se anima cuando la persona elige un área, nunca al cargar.
  const [interacted, setInteracted] = useState(false);
  const active = specialties.find((s) => s.id === selected)!;

  return (
    <section
      id="especialidades"
      aria-labelledby="directorio-titulo"
      className="on-board relative overflow-hidden bg-teal-dark text-white"
    >
      <div className="relative mx-auto grid max-w-[1200px] gap-x-14 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-12 lg:pb-24 lg:pt-12">
        <div className="lg:col-span-7">
          <h1
            id="directorio-titulo"
            className="max-w-[14ch] text-[2.4rem] font-black leading-[1.02] tracking-[-0.025em] sm:text-[3.25rem] lg:text-[3.6rem]"
          >
            ¿Qué necesita tu mascota?
          </h1>
          <p className="mt-4 max-w-[46ch] text-[1.08rem] leading-relaxed text-board-soft">
            Especialistas veterinarios para perros y gatos. Elige el área y conoce a quien atenderá a tu
            mascota.
          </p>

          <ul className="mt-8 flex flex-col gap-2 lg:mt-9" role="list">
            {specialties.map((s) => {
              const isActive = s.id === selected;
              const Icon = specialtyIcons[s.id];
              const vet = vetById(s.vetId);
              return (
                <li key={s.id}>
                  {/* Cada fila es una placa del directorio; la activa se vuelve un campo naranja. */}
                  <button
                    type="button"
                    aria-expanded={isActive}
                    aria-controls={`placa-${s.id}`}
                    onClick={() => {
                      setInteracted(true);
                      select(s.id);
                    }}
                    className={`group flex min-h-[4.5rem] w-full items-center gap-4 rounded-full border py-2.5 pl-3 pr-5 text-left transition-[background-color,border-color,color] duration-200 sm:gap-5 ${
                      isActive
                        ? "border-orange bg-orange text-ink"
                        : "border-white/14 bg-white/[0.06] text-white hover:border-white/30 hover:bg-white/10"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`flex size-12 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                        isActive ? "bg-teal-dark text-white" : "border-2 border-aqua/55 text-aqua group-hover:border-aqua"
                      }`}
                    >
                      <Icon size={24} stroke={1.75} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-x-5 sm:flex-row sm:items-baseline">
                      <span className="font-display text-[1.55rem] font-black leading-[1.1] tracking-[-0.015em] sm:text-[1.9rem] lg:text-[2.25rem]">
                        {s.name}
                      </span>
                      <span
                        className={`text-[0.95rem] leading-snug sm:ml-auto sm:text-right ${
                          isActive ? "font-semibold text-ink" : "text-board-soft"
                        }`}
                      >
                        {vet.title} {vet.name}
                      </span>
                    </span>
                    <IconArrowRight
                      aria-hidden
                      size={22}
                      stroke={2}
                      className={`shrink-0 transition-transform duration-200 ${
                        isActive ? "translate-x-0.5 text-ink motion-reduce:translate-x-0" : "text-white/50 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
                      }`}
                    />
                  </button>

                  {/* En móvil y tablet la placa se abre debajo de su fila. */}
                  {isActive && (
                    <div className="pb-3 pt-2 lg:hidden">
                      <Plaque specialty={s} idSuffix="movil" />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-28 pt-3">
            <Plaque key={active.id} specialty={active} idSuffix="escritorio" animate={interacted} />
          </div>
        </div>
      </div>

      {/* La curva de la portada de marca, una sola vez, como borde del tablero. */}
      <svg
        aria-hidden
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 block h-10 w-full text-bg sm:h-14"
      >
        <path d="M0 80V48C240 8 520 0 760 22s470 46 680 6v52H0Z" fill="currentColor" />
      </svg>
    </section>
  );
}

function Plaque({
  specialty,
  idSuffix,
  animate = false,
}: {
  specialty: Specialty;
  idSuffix: string;
  animate?: boolean;
}) {
  const vet = vetById(specialty.vetId);
  const Icon = specialtyIcons[specialty.id];
  const plaqueId = idSuffix === "escritorio" ? `placa-${specialty.id}` : `placa-${specialty.id}-${idSuffix}`;

  return (
    <article
      id={plaqueId}
      aria-label={`${specialty.name} con ${vet.title} ${vet.name}`}
      className={`rounded-[var(--radius-card)] bg-bg p-5 text-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)] sm:p-6 ${
        animate ? "plaque-in" : ""
      }`}
      style={{ ["--focus" as string]: "var(--color-teal-dark)" }}
    >
      <div className="flex gap-5">
        <img
          src={vet.photo}
          alt={`${vet.title} ${vet.name}`}
          width={300}
          height={340}
          className="h-[9.5rem] w-[7.75rem] shrink-0 rounded-2xl bg-[#e9eeee] object-cover object-top sm:h-44 sm:w-36"
        />
        <div className="flex min-w-0 flex-col">
          <h2 className="text-[1.45rem] font-extrabold leading-tight text-teal-dark sm:text-[1.6rem]">
            {vet.title} {vet.name}
          </h2>
          <p className="mt-2 flex items-center gap-2 text-[0.98rem] font-semibold text-teal-dark">
            <Icon aria-hidden size={20} stroke={1.75} className="shrink-0 text-orange" />
            {vet.areas}
          </p>
        </div>
      </div>

      <p className="mt-5 text-[1.02rem] leading-relaxed">
        <span className="font-semibold text-teal-dark">Te ayudamos con: </span>
        {specialty.helpsWith}
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col">
        <a
          href={whatsappLink(specialtyMessage(specialty))}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-teal-dark px-5 font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-teal-deep active:translate-y-px"
        >
          <IconBrandWhatsapp aria-hidden size={20} stroke={1.75} />
          Escribir por WhatsApp
        </a>
        <a
          href="#cita"
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-teal-dark px-5 font-semibold text-teal-dark transition-colors duration-200 hover:bg-teal-dark/8"
        >
          <IconCalendar aria-hidden size={20} stroke={1.75} />
          Pedir cita
        </a>
      </div>
    </article>
  );
}
