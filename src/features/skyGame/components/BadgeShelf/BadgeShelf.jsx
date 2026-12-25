import { BADGES } from "../../data/badges";
import "./BadgeShelf.css";

export function BadgeMedal({ badge, earned = true, size = 44 }) {
  return (
    <span
      className={`badge-medal ${earned ? "" : "badge-medal--locked"}`}
      style={{ "--badge": badge.color, width: size, height: size, fontSize: size * 0.45 }}
      aria-hidden="true"
    >
      {badge.symbol}
    </span>
  );
}

/** Vitrina de insignias de aprendizaje: ganadas y por ganar. */
export default function BadgeShelf({ earned }) {
  const earnedSet = new Set(earned);
  return (
    <section className="badge-shelf" aria-label="Insignias">
      <header>
        <h2>Insignias</h2>
        <span className="mono">{earnedSet.size}/{BADGES.length}</span>
      </header>
      <ul>
        {BADGES.map((b) => {
          const got = earnedSet.has(b.id);
          return (
            <li key={b.id} title={`${b.name}: ${b.description}${got ? " (conseguida)" : " (bloqueada)"}`}>
              <BadgeMedal badge={b} earned={got} />
              <span className="badge-shelf__name">{b.name}</span>
              <span className="visually-hidden">{got ? "conseguida" : "bloqueada"}: {b.description}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
