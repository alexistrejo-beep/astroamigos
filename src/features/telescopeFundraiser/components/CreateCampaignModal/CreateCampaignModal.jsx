import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CAMPAIGN_TYPE_OPTIONS, CAMPAIGN_TYPES, CURRENCIES, TELESCOPE_MODELS, TEXT_LIMITS } from "../../data/fundraiserCampaigns";
import { findModel } from "../../utils/progress";
import TelescopeArt from "../TelescopeArt/TelescopeArt";
import TelescopeModelPicker from "../TelescopeModelPicker/TelescopeModelPicker";
import "./CreateCampaignModal.css";

const EMPTY_FORM = {
  type: CAMPAIGN_TYPES.SCHOOL,
  recipient: "",
  age: "",
  city: "",
  dream: "",
  modelSource: "catalog", // catalog: telescopio real con precio de tienda · generic: modelo orientativo
  modelId: "",
  pick: { modelId: "", offerId: "", margin: 0 },
  priceSource: null,
  goal: "",
  currency: CURRENCIES[0].code,
  organizer: "",
  description: "",
  imageUrl: "",
  title: "",
  guardianConsent: false,
};

/**
 * Modal para crear una colecta nueva (escuela o niño/niña).
 * `onCreate(input)` → { ok, errors } | { ok: true, id }.
 */
export default function CreateCampaignModal({ open, onClose, onCreate }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState("idle"); // idle | saving | success | error
  const dialogRef = useRef(null);
  const returnFocusRef = useRef(null);
  const closeTimer = useRef(null);
  const uid = useId();
  const isChild = form.type === CAMPAIGN_TYPES.CHILD;
  const model = findModel(form.modelId);
  const goalFormatter = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

  /** Elegir un telescopio real con precio de tienda fija modelo, moneda y meta. */
  const handlePick = (pick, selection) => {
    setForm((current) => ({
      ...current,
      pick,
      modelId: selection?.modelId ?? "",
      goal: selection ? goalFormatter.format(selection.goal) : current.goal,
      currency: selection?.currency ?? current.currency,
      priceSource: selection?.priceSource ?? null,
    }));
    setErrors((current) => ({ ...current, modelId: undefined, goal: undefined, currency: undefined, form: undefined }));
    if (state === "error") setState("idle");
  };
  const switchSource = (source) => {
    setForm((current) => ({
      ...current,
      modelSource: source,
      modelId: source === "generic" ? TELESCOPE_MODELS[0].id : current.pick.modelId,
      priceSource: source === "generic" ? null : current.priceSource,
    }));
    setErrors((current) => ({ ...current, modelId: undefined }));
  };

  // Abrir: reinicia el formulario, guarda el foco previo y enfoca el primer control
  useEffect(() => {
    if (!open) return undefined;
    returnFocusRef.current = document.activeElement;
    setForm(EMPTY_FORM);
    setErrors({});
    setState("idle");
    const frame = requestAnimationFrame(() => (dialogRef.current?.querySelector("input:checked, input, select, textarea") ?? dialogRef.current)?.focus());
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(closeTimer.current);
      document.body.style.overflow = previousOverflow;
      returnFocusRef.current?.focus?.();
    };
  }, [open]);

  // Esc cierra y Tab queda atrapado dentro del modal
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape" && state !== "saving") {
        event.preventDefault();
        onClose();
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = [...dialogRef.current.querySelectorAll("button, input, select, textarea, [href]")].filter((el) => !el.disabled);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose, state]);

  if (!open) return null;

  const update = (field) => (event) => {
    const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field] || errors.form) setErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
    if (state === "error") setState("idle");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (state === "saving" || state === "success") return;
    setState("saving");
    const result = await onCreate(form);
    if (!result.ok) {
      setErrors(result.errors ?? { form: "Revisa los datos." });
      setState("error");
      const firstField = Object.keys(result.errors ?? {}).find((key) => key !== "form");
      if (firstField) dialogRef.current?.querySelector(`[name="${firstField}"]`)?.focus();
      return;
    }
    setState("success");
    closeTimer.current = setTimeout(onClose, 1400);
  };

  const field = (name, label, control, hint) => (
    <label className={`ccm__field${errors[name] ? " has-error" : ""}`}>
      <span>{label}</span>
      {control}
      {errors[name] ? <small className="ccm__error" id={`${uid}-${name}-err`}>{errors[name]}</small> : hint ? <small>{hint}</small> : null}
    </label>
  );
  const aria = (name) => ({ name, "aria-invalid": Boolean(errors[name]) || undefined, "aria-describedby": errors[name] ? `${uid}-${name}-err` : undefined });

  return createPortal(
    <div className="ccm" onMouseDown={(event) => event.target === event.currentTarget && state !== "saving" && onClose()}>
      <div className="ccm__dialog" role="dialog" aria-modal="true" aria-labelledby={`${uid}-title`} ref={dialogRef}>
        <header className="ccm__head">
          <div>
            <p className="ccm__eyebrow">Nueva colecta</p>
            <h2 id={`${uid}-title`}>Un telescopio para quien sueña con el cielo</h2>
          </div>
          <button type="button" className="ccm__close" onClick={onClose} disabled={state === "saving"} aria-label="Cerrar">×</button>
        </header>

        {state === "success" ? (
          <div className="ui-state ui-state--success ccm__done" role="status">
            <TelescopeArt art={model.art} variant="color" />
            <p><strong>¡Colecta creada!</strong> Ya aparece en la lista y su telescopio está en boceto, listo para revelarse con cada aporte.</p>
          </div>
        ) : (
          <form className="ccm__form" onSubmit={handleSubmit} noValidate>
            <fieldset className="ccm__types">
              <legend>¿Para quién es?</legend>
              {CAMPAIGN_TYPE_OPTIONS.map((option) => (
                <label key={option.id} className={form.type === option.id ? "is-active" : ""}>
                  <input type="radio" name="type" value={option.id} checked={form.type === option.id} onChange={update("type")} />
                  <span aria-hidden="true">{option.icon}</span> {option.id === CAMPAIGN_TYPES.SCHOOL ? "Una escuela" : "Un niño o niña"}
                </label>
              ))}
            </fieldset>

            {isChild && (
              <p className="ccm__privacy" role="note">
                🔒 Por su seguridad, solo pedimos <strong>nombre de pila o apodo, edad y ciudad</strong>. No escribas apellidos, dirección, escuela, teléfono, correo ni fotos de la cara del niño o niña.
              </p>
            )}

            <div className="ccm__grid">
              {field("recipient", isChild ? "Nombre de pila o apodo" : "Nombre de la escuela",
                <input {...aria("recipient")} value={form.recipient} onChange={update("recipient")} maxLength={TEXT_LIMITS.recipient} placeholder={isChild ? "Ej.: Tomi" : "Ej.: Escuela N.º 12 Juana Manso"} autoComplete="off" />)}
              {isChild && field("age", "Edad",
                <input {...aria("age")} type="number" inputMode="numeric" min="3" max="17" value={form.age} onChange={update("age")} placeholder="9" />)}
              {field("city", "Ciudad o localidad",
                <input {...aria("city")} value={form.city} onChange={update("city")} maxLength={TEXT_LIMITS.city} placeholder="Ej.: Tafí del Valle, Tucumán" autoComplete="off" />)}
              {field("organizer", "Quién organiza",
                <input {...aria("organizer")} value={form.organizer} onChange={update("organizer")} maxLength={TEXT_LIMITS.organizer} placeholder={isChild ? "Ej.: Su mamá, Laura" : "Ej.: Cooperadora escolar"} autoComplete="off" />,
                "Persona o institución responsable de la compra.")}
            </div>

            {isChild && field("dream", "¿Qué sueña ver en el cielo? (opcional)",
              <input {...aria("dream")} value={form.dream} onChange={update("dream")} maxLength={TEXT_LIMITS.dream} placeholder="Ej.: Los anillos de Saturno" />)}

            <fieldset className="ccm__telescope">
              <legend>Telescopio</legend>
              <div className="ccm__source" role="group" aria-label="Cómo elegir el telescopio">
                <button type="button" aria-pressed={form.modelSource === "catalog"} className={form.modelSource === "catalog" ? "is-active" : ""} onClick={() => switchSource("catalog")}>🏷 Modelo real con precio de tienda</button>
                <button type="button" aria-pressed={form.modelSource === "generic"} className={form.modelSource === "generic" ? "is-active" : ""} onClick={() => switchSource("generic")}>Modelo orientativo</button>
              </div>
              {form.modelSource === "catalog" ? (
                <TelescopeModelPicker value={form.pick} onChange={handlePick} error={errors.modelId} />
              ) : (
                <div className="ccm__model">
                  {field("modelId", "Tipo de telescopio",
                    <select {...aria("modelId")} value={form.modelId} onChange={update("modelId")}>
                      {TELESCOPE_MODELS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>,
                    `${model.level} · ${model.uses}`)}
                  <div className="ccm__preview" aria-hidden="true"><TelescopeArt art={model.art} variant="sketch" /></div>
                </div>
              )}
            </fieldset>

            <div className="ccm__grid ccm__grid--money">
              {field("goal", "Meta (precio del telescopio)",
                <input {...aria("goal")} inputMode="decimal" value={form.goal} onChange={update("goal")} placeholder="Ej.: 350.000" autoComplete="off" />)}
              {field("currency", "Moneda",
                <select {...aria("currency")} value={form.currency} onChange={update("currency")}>
                  {CURRENCIES.map((item) => <option key={item.code} value={item.code}>{item.code} · {item.label}</option>)}
                </select>)}
            </div>

            {field("description", "Cuenta la historia (opcional)",
              <textarea {...aria("description")} rows={3} value={form.description} onChange={update("description")} maxLength={TEXT_LIMITS.description}
                placeholder={isChild ? "Qué le gusta del cielo, cómo usará el telescopio…" : "Cuántos chicos lo usarán, qué proyectos harán…"} />,
              `${form.description.length}/${TEXT_LIMITS.description}`)}

            <details className="ccm__more">
              <summary>Más opciones</summary>
              <div className="ccm__grid">
                {field("title", "Título (opcional)",
                  <input {...aria("title")} value={form.title} onChange={update("title")} maxLength={TEXT_LIMITS.title} placeholder={isChild ? "El primer telescopio de…" : "Un telescopio para…"} />,
                  "Si lo dejas vacío, lo escribimos por ti.")}
                {field("imageUrl", "Foto del telescopio (https, opcional)",
                  <input {...aria("imageUrl")} type="url" value={form.imageUrl} onChange={update("imageUrl")} placeholder="https://…/telescopio.jpg" />,
                  "Solo del telescopio, nunca de personas. Sin foto usamos la ilustración.")}
              </div>
            </details>

            {isChild && (
              <label className={`ccm__consent${errors.guardianConsent ? " has-error" : ""}`}>
                <input type="checkbox" {...aria("guardianConsent")} checked={form.guardianConsent} onChange={update("guardianConsent")} />
                <span>Soy la madre, el padre o la persona adulta responsable, o tengo su permiso para crear esta colecta.</span>
                {errors.guardianConsent && <small className="ccm__error" id={`${uid}-guardianConsent-err`}>{errors.guardianConsent}</small>}
              </label>
            )}

            <p className="ccm__notice">AstroAmigos no cobra ni procesa pagos: la colecta sirve para mostrar el avance y registrar los aportes que se reciben por otros medios.</p>

            {errors.form && <p className="ui-state ui-state--error ccm__form-error" role="alert">{errors.form}</p>}
            {state === "error" && !errors.form && <p className="ccm__form-error-inline" role="alert">Revisa los campos marcados.</p>}

            <footer className="ccm__actions">
              <button type="button" onClick={onClose} disabled={state === "saving"}>Cancelar</button>
              <button type="submit" className="is-primary" disabled={state === "saving"}>
                {state === "saving" ? <><span className="ccm__spinner" aria-hidden="true" /> Creando…</> : "Crear colecta"}
              </button>
            </footer>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
