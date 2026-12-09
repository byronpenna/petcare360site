"use client";

import { useEffect, useState } from "react";
import { CLINIC_TIMEZONE, schedule } from "@/lib/clinic";

type Now = { day: number; minutes: number };

function clinicNow(): Now {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: CLINIC_TIMEZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

function status(now: Now) {
  const today = schedule.find((d) => d.day === now.day)!;
  if (today.open && today.close && now.minutes >= toMinutes(today.open) && now.minutes < toMinutes(today.close)) {
    return { open: true, text: `Abierto ahora · cierra a las ${today.text.split(" a ").pop()}` };
  }
  // Próxima apertura: hoy más tarde o el siguiente día con horario.
  for (let i = 0; i < 7; i++) {
    const d = schedule.find((s) => s.day === (now.day + i) % 7)!;
    if (!d.open) continue;
    if (i === 0 && now.minutes >= toMinutes(d.open)) continue;
    const when = i === 0 ? "hoy" : i === 1 ? "mañana" : `el ${d.label.toLowerCase()}`;
    return { open: false, text: `Cerrado ahora · abre ${when} a las ${d.text.split(" a ")[0]}` };
  }
  return { open: false, text: "Cerrado ahora" };
}

/** Horario semanal con el día de hoy marcado según la hora de El Salvador. */
export function ClinicHours() {
  // Se calcula en el navegador: el sitio es estático y el estado cambia con la hora.
  const [now, setNow] = useState<Now | null>(null);
  useEffect(() => {
    setNow(clinicNow());
    const t = setInterval(() => setNow(clinicNow()), 60_000);
    return () => clearInterval(t);
  }, []);
  const current = now ? status(now) : null;

  return (
    <div>
      <p className="flex min-h-7 items-center gap-2 font-semibold text-teal-dark" aria-live="polite">
        {current && (
          <>
            <span
              aria-hidden
              className={`size-2.5 rounded-full ${current.open ? "bg-teal" : "border-2 border-muted"}`}
            />
            {current.text}
          </>
        )}
      </p>
      <dl className="mt-3 divide-y divide-teal-dark/10 border-y border-teal-dark/10">
        {schedule.map((d) => {
          const isToday = now?.day === d.day;
          return (
            <div
              key={d.day}
              className={`flex items-baseline justify-between gap-4 px-3 py-2.5 ${
                isToday ? "rounded-xl bg-teal-dark text-white" : ""
              }`}
            >
              <dt className={isToday ? "font-semibold" : "text-ink"}>
                {d.label}
                {isToday && <span className="sr-only"> (hoy)</span>}
              </dt>
              <dd className={`tabular text-right ${isToday ? "font-semibold" : d.open ? "text-ink" : "text-muted"}`}>
                {d.text}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
