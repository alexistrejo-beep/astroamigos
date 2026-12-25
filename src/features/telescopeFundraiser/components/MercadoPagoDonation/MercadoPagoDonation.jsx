import { getMercadoPagoUrl } from "../../services/mercadoPagoConfig";
import "./MercadoPagoDonation.css";

export default function MercadoPagoDonation({ campaign, isKids = false }) {
  const url = getMercadoPagoUrl(campaign?.paymentLink);

  return (
    <section className="mp-donation" aria-labelledby="mp-donation-title">
      <div>
        <p className="eyebrow">Aporte seguro</p>
        <h3 id="mp-donation-title">{isKids ? "Abrir Mercado Pago" : "Aportar con Mercado Pago"}</h3>
      </div>
      {url ? (
        <>
          <a href={url} target="_blank" rel="noopener noreferrer" className="mp-donation__link">
            Continuar en Mercado Pago <span aria-hidden="true">↗</span>
          </a>
          <p>Mercado Pago se abrirá en una pestaña nueva. AstroAmigos no recibe contraseñas, datos de tarjeta ni credenciales. El progreso de esta página se actualiza solo con seguimiento confirmado o registrado por la organización.</p>
        </>
      ) : (
        <p role="status" className="mp-donation__missing">
          Falta configurar el enlace HTTPS de Mercado Pago. Defina <code>VITE_MERCADO_PAGO_LINK</code> o <code>VITE_MERCADO_PAGO_ALIAS</code>. Hasta entonces no se habilita la redirección.
        </p>
      )}
    </section>
  );
}
