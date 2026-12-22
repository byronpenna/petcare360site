"use client";

import { useEffect, useId, useState } from "react";
import { IconAlertCircle, IconCheck } from "@tabler/icons-react";
import { ApiError, invitesApi } from "@/lib/admin-api";
import { passwordProblem } from "@/lib/pet-schema";
import { fieldClass, primaryButton } from "@/components/admin/login";

type Invite = { mascota: string; correo: string; cuentaExiste: boolean };
type State =
  | { step: "loading" }
  | { step: "invalid"; message: string }
  | { step: "form"; invite: Invite }
  | { step: "done"; invite: Invite; cuentaExistente: boolean };

/** Registro del dueño desde el enlace de invitación (/registro/?t=…). */
export default function RegistroPage() {
  const [token, setToken] = useState("");
  const [state, setState] = useState<State>({ step: "loading" });
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const uid = useId();

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("t") ?? "";
    setToken(t);
    if (!t) {
      setState({ step: "invalid", message: "Este enlace está incompleto. Ábrelo de nuevo desde el mensaje que te enviamos." });
      return;
    }
    invitesApi.get(t).then(
      (invite) => setState({ step: "form", invite }),
      (err) =>
        setState({
          step: "invalid",
          message: err instanceof ApiError ? err.message : "No pudimos abrir la invitación. Revisa tu conexión.",
        }),
    );
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state.step !== "form") return;
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirm") ?? "");

    if (!state.invite.cuentaExiste) {
      const found: typeof errors = {};
      const problem = passwordProblem(password);
      if (problem) found.password = problem;
      else if (password !== confirm) found.confirm = "Las contraseñas no coinciden.";
      setErrors(found);
      if (Object.keys(found).length) {
        document.getElementById(`${uid}-${Object.keys(found)[0]}`)?.focus();
        return;
      }
    }

    setBusy(true);
    try {
      const res = await invitesApi.accept(token, state.invite.cuentaExiste ? undefined : password);
      setState({ step: "done", invite: state.invite, cuentaExistente: res.cuentaExistente });
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors.password) setErrors({ password: err.fieldErrors.password });
      else if (err instanceof ApiError && err.status === 410) setState({ step: "invalid", message: err.message });
      else setErrors({ form: "No pudimos completar el registro. Intenta de nuevo en unos minutos." });
    } finally {
      setBusy(false);
    }
  }

  const error = (f: "password" | "confirm") =>
    errors[f] ? (
      <p id={`${uid}-${f}-error`} className="mt-2 flex items-start gap-1.5 text-[0.92rem] font-medium text-[#a2301a]">
        <IconAlertCircle aria-hidden size={18} stroke={2} className="mt-0.5 shrink-0" />
        {errors[f]}
      </p>
    ) : null;

  return (
    <div className="min-h-dvh">
      <header className="border-b border-teal-dark/10 bg-bg">
        <div className="mx-auto flex h-[4.5rem] max-w-[1200px] items-center px-5 sm:px-8">
          <a href="/" className="shrink-0 rounded-md" aria-label="Ir al sitio de PetCare 360">
            <img src="/brand/logo-petcare360.png" alt="PetCare 360 Veterinaria" width={443} height={244} className="h-11 w-auto mix-blend-multiply" />
          </a>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1200px] justify-center px-5 py-12 sm:px-8 lg:py-16">
        <div className="w-full max-w-md rounded-[var(--radius-card)] bg-white p-6 shadow-card sm:p-8">
          {state.step === "loading" && <p className="text-muted">Abriendo tu invitación…</p>}

          {state.step === "invalid" && (
            <>
              <h1 className="text-[1.9rem] font-black leading-tight text-teal-dark">No pudimos abrir el enlace</h1>
              <p className="mt-3 leading-relaxed">{state.message}</p>
              <a href="/mi-mascota/" className={`${primaryButton} mt-6 w-full`}>
                Entrar a mi cuenta
              </a>
            </>
          )}

          {state.step === "form" && (
            <form noValidate onSubmit={onSubmit}>
              <h1 className="text-[1.9rem] font-black leading-tight text-teal-dark">
                {state.invite.cuentaExiste ? `Agrega a ${state.invite.mascota} a tu cuenta` : "Crea tu cuenta"}
              </h1>
              <p className="mt-3 leading-relaxed">
                {state.invite.cuentaExiste
                  ? `Ya tienes una cuenta con este correo. Confirma para ver también la ficha de ${state.invite.mascota}.`
                  : `PetCare 360 te invitó a ver la ficha de ${state.invite.mascota}. Elige una contraseña para entrar cuando quieras.`}
              </p>

              <div className="mt-6">
                <p className="font-semibold text-teal-dark">Correo</p>
                <p className="mt-1 break-all text-[1.05rem]">{state.invite.correo}</p>
                <p className="mt-1 text-[0.9rem] text-muted">Es el correo que registró la clínica. Si no es correcto, avísanos.</p>
              </div>

              {!state.invite.cuentaExiste && (
                <>
                  <div className="mt-5">
                    <label htmlFor={`${uid}-password`} className="font-semibold text-teal-dark">
                      Contraseña
                    </label>
                    <input
                      id={`${uid}-password`}
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      aria-invalid={!!errors.password}
                      aria-describedby={`${uid}-hint${errors.password ? ` ${uid}-password-error` : ""}`}
                      className={`${fieldClass} ${errors.password ? "!border-[#b4361b]" : ""}`}
                    />
                    <p id={`${uid}-hint`} className="mt-2 text-[0.92rem] text-muted">
                      Mínimo 10 caracteres, con mayúsculas, minúsculas y números.
                    </p>
                    {error("password")}
                  </div>
                  <div className="mt-5">
                    <label htmlFor={`${uid}-confirm`} className="font-semibold text-teal-dark">
                      Repite la contraseña
                    </label>
                    <input
                      id={`${uid}-confirm`}
                      name="confirm"
                      type="password"
                      autoComplete="new-password"
                      aria-invalid={!!errors.confirm}
                      aria-describedby={errors.confirm ? `${uid}-confirm-error` : undefined}
                      className={`${fieldClass} ${errors.confirm ? "!border-[#b4361b]" : ""}`}
                    />
                    {error("confirm")}
                  </div>
                </>
              )}

              {errors.form && (
                <p role="alert" className="mt-4 flex items-start gap-1.5 font-medium text-[#a2301a]">
                  <IconAlertCircle aria-hidden size={20} stroke={2} className="mt-0.5 shrink-0" />
                  {errors.form}
                </p>
              )}

              <button type="submit" disabled={busy} className={`${primaryButton} mt-6 w-full`}>
                {busy ? "Un momento…" : state.invite.cuentaExiste ? "Agregar a mi cuenta" : "Crear cuenta"}
              </button>
            </form>
          )}

          {state.step === "done" && (
            <div role="status">
              <span className="flex size-12 items-center justify-center rounded-full bg-teal-dark text-white">
                <IconCheck aria-hidden size={26} stroke={2} />
              </span>
              <h1 className="mt-5 text-[1.9rem] font-black leading-tight text-teal-dark">Listo</h1>
              <p className="mt-3 leading-relaxed">
                {state.cuentaExistente
                  ? `La ficha de ${state.invite.mascota} ya está en tu cuenta.`
                  : `Tu cuenta quedó creada y la ficha de ${state.invite.mascota} ya está asociada.`}{" "}
                Entra con {state.invite.correo} y tu contraseña.
              </p>
              <a href="/mi-mascota/" className={`${primaryButton} mt-6 w-full`}>
                Ver la ficha de {state.invite.mascota}
              </a>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
