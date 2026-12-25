import { useEffect, useId, useState } from "react";
import { DONATION_KINDS, TEXT_LIMITS } from "../../data/fundraiserCampaigns";
import { formatMoney, getSuggestedAmounts, parseAmount } from "../../utils/money";
import { getRemaining, isCompleted } from "../../utils/progress";
import "./DonationBox.css";

const EMPTY = { amount: "", recipient: "", relationship: "", donorName: "", message: "", kind: DONATION_KINDS.REGISTERED };

/**
 * Registro de aportes confirmados: AstroAmigos NO cobra ni procesa pagos.
 * `onDonate(input)` → { ok, errors } | { ok: true, before, after, completedNow }.
 */
export default function DonationBox({ campaign, onDonate, onDedicate, isKids = false }) {
  const baseId = useId();
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState({ status: "idle", errors: {}, message: "" }); // idle | saving | success | error

  // Al cambiar de campaña se limpia el formulario
  useEffect(() => {
    setForm({ ...EMPTY, recipient: campaign?.recipient || "" });
    setState({ status: "idle", errors: {}, message: "" });
  }, [campaign?.id, campaign?.recipient]);

  if (!campaign) return null;
  const done = isCompleted(campaign);
  const suggested = getSuggestedAmounts(campaign.currency);
  const remaining = getRemaining(campaign);
  const lockedByGoal = done;
  const parsed = parseAmount(form.amount);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    if (state.status !== "saving") setState((current) => ({ ...current, status: current.status === "success" ? "idle" : current.status, errors: { ...current.errors, [field]: undefined, form: undefined } }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setState({ status: "saving", errors: {}, message: "" });
    const result = await onDonate({ ...form });
    if (!result.ok) {
      setState({ status: "error", errors: result.errors ?? {}, message: result.errors?.form ?? "Revisa los datos marcados." });
      return;
    }
    const thanks = result.completedNow
      ? "¡Meta completada! Ya se puede comprar el telescopio. 🎉"
      : `¡Gracias! La colecta pasó del ${result.before}% al ${result.after}%.`;
    if ((form.relationship || form.message) && typeof onDedicate === "function") {
      onDedicate({ recipient: form.recipient, relationship: form.relationship, donorName: form.donorName, message: form.message });
    }
    setState({ status: "success", errors: {}, message: thanks });
    setForm((current) => ({ ...EMPTY, recipient: campaign.recipient, kind: current.kind }));
  };

  return (
    <form className={`donation-box${done ? " is-done" : ""}`} onSubmit={submit} noValidate aria-labelledby={`${baseId}-title`}>
      <header>
        <h3 id={`${baseId}-title`}>{isKids ? "Ayuda a completar el telescopio" : "Aportar a esta colecta"}</h3>
        <p className="donation-box__kind-label">Seguimiento de aportes confirmados</p>
      </header>

      <p className="donation-box__notice">
        Para quien organiza: registre únicamente un aporte confirmado ya recibido por fuera de AstroAmigos. El botón de Mercado Pago no registra ni confirma cobros automáticamente.
      </p>

      {lockedByGoal ? (
        <p className="donation-box__done" role="status">Esta colecta ya alcanzó su meta. ¡Gracias por querer ayudar! Puedes apoyar otra colecta de la lista.</p>
      ) : (
        <>
          <fieldset className="donation-box__amounts">
            <legend>Monto ({campaign.currency})</legend>
            <div className="donation-box__chips">
              {suggested.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={parsed === value ? "is-active" : ""}
                  aria-pressed={parsed === value}
                  onClick={() => update("amount")({ target: { value: String(value).replace(".", ",") } })}
                >
                  {formatMoney(value, campaign.currency)}
                </button>
              ))}
              {!done && remaining > 0 && !suggested.includes(remaining) && (
                <button type="button" className={`is-complete-chip${parsed === remaining ? " is-active" : ""}`} onClick={() => update("amount")({ target: { value: String(remaining).replace(".", ",") } })}>
                  Completar meta · {formatMoney(remaining, campaign.currency)}
                </button>
              )}
            </div>
            <label htmlFor={`${baseId}-amount`} className="donation-box__label">Otro monto</label>
            <input
              id={`${baseId}-amount`}
              className="tabular-nums"
              inputMode="decimal"
              autoComplete="off"
              placeholder="Ej.: 15000"
              value={form.amount}
              onChange={update("amount")}
              aria-invalid={Boolean(state.errors.amount)}
              aria-describedby={state.errors.amount ? `${baseId}-amount-error` : undefined}
            />
            {state.errors.amount && <span id={`${baseId}-amount-error`} className="donation-box__error">{state.errors.amount}</span>}
          </fieldset>

          <div className="donation-box__grid">
            <label>
              <span>Destinatario / para quién es</span>
              <input value={form.recipient} maxLength={80} onChange={update("recipient")} />
            </label>
            <label>
              <span>Parentesco o vínculo</span>
              <input value={form.relationship} maxLength={60} onChange={update("relationship")} placeholder="Ej.: abuela de Sofi, ex alumnos, vecino/a" />
            </label>
            <label>
              <span>Tu nombre <small>(opcional)</small></span>
              <input value={form.donorName} maxLength={TEXT_LIMITS.donorName} onChange={update("donorName")} placeholder="Anónimo" autoComplete="nickname" />
            </label>
            <label>
              <span>Mensaje de apoyo <small>(máx. {TEXT_LIMITS.message})</small></span>
              <input value={form.message} maxLength={TEXT_LIMITS.message} onChange={update("message")} placeholder="¡A mirar las estrellas!" />
            </label>
          </div>

          <button type="submit" className="donation-box__submit" disabled={state.status === "saving"}>
            {state.status === "saving" ? "Registrando…" : "Registrar aporte confirmado"}
            {Number.isFinite(parsed) && parsed > 0 && state.status !== "saving" && <span className="tabular-nums"> · {formatMoney(parsed, campaign.currency)}</span>}
          </button>
        </>
      )}

      <p className={`donation-box__status is-${state.status}`} role={state.status === "error" ? "alert" : "status"} aria-live="polite">
        {state.status === "error" && (state.errors.form ?? state.message)}
        {state.status === "success" && state.message}
      </p>
    </form>
  );
}
