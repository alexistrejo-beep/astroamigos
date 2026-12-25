import { CAMPAIGN_TYPE_OPTIONS } from "../../data/fundraiserCampaigns";
import { findModel, getPercent, isCompleted } from "../../utils/progress";
import FundraiserProgressBar from "../FundraiserProgressBar/FundraiserProgressBar";
import TelescopeProgressReveal from "../TelescopeProgressReveal/TelescopeProgressReveal";
import "./CampaignCard.css";

/** Tarjeta de una colecta en la lista: mini telescopio revelado + progreso. */
export default function CampaignCard({ campaign, selected = false, onSelect, isKids = false }) {
  const type = CAMPAIGN_TYPE_OPTIONS.find((option) => option.id === campaign.type);
  const model = findModel(campaign.modelId);
  const done = isCompleted(campaign);

  return (
    <article className={`campaign-card${selected ? " is-selected" : ""}${done ? " is-done" : ""}`}>
      <button type="button" className="campaign-card__hit" onClick={() => onSelect(campaign.id)} aria-pressed={selected} aria-label={`Ver la colecta: ${campaign.title}`} />
      <div className="campaign-card__art">
        <TelescopeProgressReveal key={campaign.id} percent={getPercent(campaign.raised, campaign.goal)} art={model.art} imageUrl={campaign.imageUrl} size="sm" isKids={isKids} />
      </div>
      <div className="campaign-card__body">
        <p className="campaign-card__tags">
          <span className={`is-${campaign.type}`}>{type?.icon} {type?.label}</span>
          {campaign.isExample && <span className="is-example">Ejemplo</span>}
          {campaign.createdHere && <span className="is-mine">Creada aquí</span>}
        </p>
        <h3>{campaign.title}</h3>
        <p className="campaign-card__who">
          {campaign.recipient}{campaign.age ? `, ${campaign.age} años` : ""} · {campaign.city}
        </p>
        <p className="campaign-card__model">🔭 {model.name}</p>
        <FundraiserProgressBar campaign={campaign} compact isKids={isKids} />
      </div>
    </article>
  );
}
