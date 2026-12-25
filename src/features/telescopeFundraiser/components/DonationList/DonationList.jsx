import { formatMoney } from "../../utils/money";
import { timeAgo } from "../../utils/progress";
import "./DonationList.css";

/** Últimos aportes y mensajes de apoyo de una colecta. */
export default function DonationList({ campaign, max = 8 }) {
  const donations = (campaign?.recentDonations ?? []).slice(0, max);

  return (
    <section className="donation-list" aria-label="Aportes y mensajes de apoyo">
      <h3>Aportes recientes <small className="tabular-nums">{campaign?.donationsCount ?? 0}</small></h3>
      {donations.length === 0 ? (
        <p className="donation-list__empty">Todavía no hay aportes. ¡El primero enciende la primera estrella!</p>
      ) : (
        <ul>
          {donations.map((donation) => (
            <li key={donation.id}>
              <span className="donation-list__avatar" aria-hidden="true">{(donation.donorName || "A").charAt(0).toUpperCase()}</span>
              <div>
                <p className="donation-list__head">
                  <strong>{donation.donorName || "Anónimo"}</strong>
                  <span className="tabular-nums">{formatMoney(donation.amount, campaign.currency)}</span>
                  <em className={`is-${donation.kind}`}>{donation.kind === "registered" ? "Confirmado / registrado" : "Registrado"}</em>
                </p>
                {donation.message && <p className="donation-list__msg">«{donation.message}»</p>}
                <time dateTime={donation.createdAt}>{timeAgo(donation.createdAt)}</time>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
