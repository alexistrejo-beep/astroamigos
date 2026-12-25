import { useState } from "react";
import { CAMPAIGN_TYPE_OPTIONS } from "../../data/fundraiserCampaigns";
import { findModel, getPercent } from "../../utils/progress";
import DonationBox from "../DonationBox/DonationBox";
import DonationList from "../DonationList/DonationList";
import FundraiserProgressBar from "../FundraiserProgressBar/FundraiserProgressBar";
import PriceReference from "../PriceReference/PriceReference";
import TelescopeProgressReveal from "../TelescopeProgressReveal/TelescopeProgressReveal";
import MercadoPagoDonation from "../MercadoPagoDonation/MercadoPagoDonation";
import DedicationWall from "../DedicationWall/DedicationWall";
import { useDedications } from "../../hooks/useDedications";
import { isCompleted } from "../../utils/progress";
import "./CampaignDetail.css";

/** Detalle de la colecta elegida: telescopio que se revela, progreso, caja de aporte y apoyos. */
export default function CampaignDetail({ campaign, onDonate, onRemove, isKids = false }) {
  const [removeState, setRemoveState] = useState({ confirm: false, error: "" });
  const dedications = useDedications(campaign?.id);
  if (!campaign) return null;

  const type = CAMPAIGN_TYPE_OPTIONS.find((option) => option.id === campaign.type);
  const model = findModel(campaign.modelId);
  const percent = getPercent(campaign.raised, campaign.goal);
  const canRemove = campaign.createdHere || campaign.isExample;
  const deliveryStatus = campaign.deliveryStatus || (isCompleted(campaign) ? "Compra pendiente" : "Pendiente de alcanzar la meta");

  const handleRemove = async () => {
    if (!removeState.confirm) {
      setRemoveState({ confirm: true, error: "" });
      return;
    }
    const result = await onRemove(campaign.id);
    setRemoveState({ confirm: false, error: result.ok ? "" : result.errors?.form ?? "No se pudo quitar." });
  };

  return (
    <article className="campaign-detail" aria-labelledby="campaign-detail-title">
      <div className="campaign-detail__visual">
        <TelescopeProgressReveal key={campaign.id} percent={percent} art={model.art} imageUrl={campaign.imageUrl} isKids={isKids} />
      </div>

      <div className="campaign-detail__info">
        <p className="campaign-detail__tags">
          <span className={`is-${campaign.type}`}>{type?.icon} Para {type?.label.toLowerCase()}</span>
          {campaign.isExample && <span className="is-example" title="Colecta de muestra para ver cómo funciona el módulo">Ejemplo</span>}
        </p>
        <h2 id="campaign-detail-title">{campaign.title}</h2>
        <dl className="campaign-detail__facts">
          <div><dt>{campaign.type === "child" ? "Para" : "Escuela"}</dt><dd>{campaign.recipient}{campaign.age ? `, ${campaign.age} años` : ""}</dd></div>
          <div><dt>Lugar</dt><dd>{campaign.city}</dd></div>
          <div><dt>Organiza</dt><dd>{campaign.organizer}</dd></div>
          <div><dt>Telescopio</dt><dd>{model.name} <small>· {model.level}</small></dd></div>
          <div><dt>Estado de entrega</dt><dd>{deliveryStatus}</dd></div>
        </dl>
        {campaign.dream && <p className="campaign-detail__dream">💭 {campaign.dream}</p>}
        {campaign.description && <p className="campaign-detail__desc">{campaign.description}</p>}
        <p className="campaign-detail__model">{isKids ? model.kids : model.uses}</p>

        <FundraiserProgressBar key={campaign.id} campaign={campaign} isKids={isKids} />

        <PriceReference campaign={campaign} />

        <MercadoPagoDonation campaign={campaign} isKids={isKids} />
        <DonationBox
          campaign={campaign}
          onDonate={(input) => onDonate(campaign.id, input)}
          onDedicate={dedications.add}
          isKids={isKids}
        />

        <DonationList campaign={campaign} />
        <DedicationWall
          campaign={campaign}
          messages={dedications.messages}
          status={dedications.status}
          error={dedications.error}
          onAdd={dedications.add}
        />

        {canRemove && (
          <div className="campaign-detail__remove">
            <button type="button" onClick={handleRemove} className={removeState.confirm ? "is-confirm" : ""}>
              {removeState.confirm ? "¿Seguro? Pulsa de nuevo para quitarla" : campaign.isExample ? "Ocultar este ejemplo" : "Quitar esta colecta"}
            </button>
            {removeState.confirm && <button type="button" onClick={() => setRemoveState({ confirm: false, error: "" })}>Cancelar</button>}
            {removeState.error && <span role="alert">{removeState.error}</span>}
          </div>
        )}
      </div>
    </article>
  );
}
