"use client";

import { useId, useState } from "react";
import { IconAlertCircle } from "@tabler/icons-react";
import { confirmResetPassword, confirmSignIn, resetPassword, signIn } from "aws-amplify/auth";

type Step = "signIn" | "newPassword" | "forgot" | "forgotCode";

export const fieldClass =
  "mt-2 block w-full rounded-xl border-2 border-teal-dark/20 bg-white px-4 py-3 text-[1rem] text-ink transition-colors duration-200 hover:border-teal-dark/40 focus:border-teal-dark focus:outline-none focus:ring-4 focus:ring-teal/20";

export const primaryButton =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-teal-dark px-6 font-semibold text-white transition-colors duration-200 hover:bg-teal-deep disabled:opacity-60";

export const secondaryButton =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-teal-dark px-6 font-semibold text-teal-dark transition-colors duration-200 hover:bg-teal-dark/8";

/** Traduce los errores de Cognito a mensajes claros. */
function messageFor(err: unknown) {
  const name = (err as { name?: string })?.name;
  switch (name) {
    case "NotAuthorizedException":
    case "UserNotFoundException":
      return "Correo o contraseña incorrectos.";
    case "InvalidPasswordException":
      return "La contraseña debe tener al menos 10 caracteres, con mayúsculas, minúsculas y números.";
    case "CodeMismatchException":
      return "El código no es correcto. Revisa el correo más reciente.";
    case "ExpiredCodeException":
      return "El código venció. Pide uno nuevo.";
    case "LimitExceededException":
    case "TooManyRequestsException":
      return "Demasiados intentos. Espera unos minutos y vuelve a probar.";
    default:
      return "No pudimos completar el ingreso. Intenta de nuevo.";
  }
}

export function Login({ onSignedIn }: { onSignedIn: () => void }) {
  const [step, setStep] = useState<Step>("signIn");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const uid = useId();

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();

    run(async () => {
      if (step === "signIn") {
        const username = get("email");
        setEmail(username);
        const { nextStep } = await signIn({ username, password: String(data.get("password") ?? "") });
        if (nextStep.signInStep === "DONE") onSignedIn();
        else if (nextStep.signInStep === "CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED") setStep("newPassword");
        else setError("Tu cuenta necesita un paso que el panel aún no admite. Escribe a soporte.");
      } else if (step === "newPassword") {
        const { nextStep } = await confirmSignIn({ challengeResponse: String(data.get("newPassword") ?? "") });
        if (nextStep.signInStep === "DONE") onSignedIn();
      } else if (step === "forgot") {
        const username = get("email");
        setEmail(username);
        await resetPassword({ username });
        setNotice("Si el correo tiene cuenta, te enviamos un código.");
        setStep("forgotCode");
      } else {
        await confirmResetPassword({
          username: email,
          confirmationCode: get("code"),
          newPassword: String(data.get("newPassword") ?? ""),
        });
        setNotice("Contraseña actualizada. Ya puedes entrar.");
        setStep("signIn");
      }
    });
  }

  const titles: Record<Step, string> = {
    signIn: "Entrar al panel",
    newPassword: "Crea tu contraseña",
    forgot: "Recuperar contraseña",
    forgotCode: "Escribe el código",
  };

  return (
    <form noValidate onSubmit={onSubmit} className="w-full max-w-md rounded-[var(--radius-card)] bg-white p-6 shadow-card sm:p-8">
      <h1 className="text-[1.9rem] font-black leading-tight text-teal-dark">{titles[step]}</h1>
      {step === "newPassword" && (
        <p className="mt-2 text-muted">Es tu primer ingreso: reemplaza la contraseña temporal que te llegó por correo.</p>
      )}
      {notice && (
        <p role="status" className="mt-4 rounded-xl bg-aqua/25 px-4 py-3 text-ink">
          {notice}
        </p>
      )}

      {(step === "signIn" || step === "forgot") && (
        <div className="mt-5">
          <label htmlFor={`${uid}-email`} className="font-semibold text-teal-dark">
            Correo
          </label>
          <input id={`${uid}-email`} name="email" type="email" autoComplete="username" required defaultValue={email} className={fieldClass} />
        </div>
      )}
      {step === "signIn" && (
        <div className="mt-5">
          <label htmlFor={`${uid}-password`} className="font-semibold text-teal-dark">
            Contraseña
          </label>
          <input id={`${uid}-password`} name="password" type="password" autoComplete="current-password" required className={fieldClass} />
        </div>
      )}
      {step === "forgotCode" && (
        <div className="mt-5">
          <label htmlFor={`${uid}-code`} className="font-semibold text-teal-dark">
            Código que llegó a {email}
          </label>
          <input id={`${uid}-code`} name="code" inputMode="numeric" autoComplete="one-time-code" required className={`${fieldClass} tabular`} />
        </div>
      )}
      {(step === "newPassword" || step === "forgotCode") && (
        <div className="mt-5">
          <label htmlFor={`${uid}-new`} className="font-semibold text-teal-dark">
            Nueva contraseña
          </label>
          <input
            id={`${uid}-new`}
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            aria-describedby={`${uid}-hint`}
            className={fieldClass}
          />
          <p id={`${uid}-hint`} className="mt-2 text-[0.92rem] text-muted">
            Mínimo 10 caracteres, con mayúsculas, minúsculas y números.
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 flex items-start gap-1.5 font-medium text-[#a2301a]">
          <IconAlertCircle aria-hidden size={20} stroke={2} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      <button type="submit" disabled={busy} className={`${primaryButton} mt-6 w-full`}>
        {busy ? "Un momento…" : step === "forgot" ? "Enviar código" : step === "signIn" ? "Entrar" : "Guardar contraseña"}
      </button>

      {step === "signIn" ? (
        <button
          type="button"
          onClick={() => (setStep("forgot"), setError(null), setNotice(null))}
          className="mt-3 min-h-11 w-full font-semibold text-teal-dark underline decoration-teal-dark/30 hover:decoration-teal-dark"
        >
          Olvidé mi contraseña
        </button>
      ) : (
        step !== "newPassword" && (
          <button
            type="button"
            onClick={() => (setStep("signIn"), setError(null))}
            className="mt-3 min-h-11 w-full font-semibold text-teal-dark underline decoration-teal-dark/30 hover:decoration-teal-dark"
          >
            Volver a entrar
          </button>
        )
      )}
    </form>
  );
}
