import { useAnimatedNumber } from "../../hooks/useAnimatedNumber";
import { formatMoney } from "../../utils/money";
import { getPercent, getRemaining, getSurplus, isCompleted } from "../../utils/progress";
import "./FundraiserProgressBar.css";

/** Barra de progreso: porcentaje, monto reunido vs. meta y estado de la colecta. */
export default function FundraiserProgressBar({ campaign, compact = false, isKids = false }) {
  const percent = getPercent(campaign.raised, campaign.goal);
  const shown = useAnimatedNumber(percent, { from: 0 });
  const done = isCompleted(campaign);
  const remaining = getRemaining(campaign);
  const surplus = getSurplus(campaign);

  return (
    <div className={`fr-progress${done ? " is-done" : ""}${compact ? " is-compact" : ""}`}>
      <div className="fr-progress__top">
        <span className={`fr-progress__state${done ? " is-done" : ""}`}>
          {done ? (isKids ? "¡Meta cumplida! 🎉" : "¡Meta completada para comprar el telescopio!") : "En colecta"}
        </span>
        <strong className="fr-progress__percent tabular-nums">{shown.toFixed(percent % 1 ? 1 : 0)}%</strong>
      </div>
      <div
        className="fr-progress__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        aria-valuetext={`${percent}% recaudado: ${formatMoney(campaign.raised, campaign.currency)} de ${formatMoney(campaign.goal, campaign.currency)}`}
      >
        <span className="fr-progress__fill" style={{ width: `${shown}%` }} />
        {[25, 50, 75].map((mark) => <i key={mark} className="fr-progress__mark" style={{ left: `${mark}%` }} aria-hidden="true" />)}
      </div>
      <div className="fr-progress__amounts tabular-nums">
        <span><b>{formatMoney(campaign.raised, campaign.currency)}</b> reunidos</span>
        <span>Meta: {formatMoney(campaign.goal, campaign.currency)}</span>
      </div>
      {!compact && (
        <p className="fr-progress__note tabular-nums">
          {done
            ? surplus > 0
              ? `Se superó la meta por ${formatMoney(surplus, campaign.currency)}: puede destinarse a oculares, filtros o un mapa del cielo.`
              : "¡Se reunió el total para el telescopio!"
            : `Faltan ${formatMoney(remaining, campaign.currency)} · ${campaign.donationsCount ?? 0} aporte${campaign.donationsCount === 1 ? "" : "s"}`}
        </p>
      )}
    </div>
  );
}
