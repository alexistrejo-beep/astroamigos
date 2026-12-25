import { firebaseMissingVariables, isFirebaseConfigured } from "../../services/firebaseConfig";
import "./FirebaseStatusNotice.css";

/**
 * Aviso claro del estado de la conexión compartida.
 * - Con Firebase: confirma que las fotos se comparten y se renuevan en tiempo real.
 * - Sin Firebase: indica qué variables VITE_FIREBASE_* faltan en el archivo .env.
 */
export default function FirebaseStatusNotice({ status }) {
  if (isFirebaseConfigured) {
    if (status === "error") return null; // el error concreto ya lo muestra la galería
    return (
      <p className="firebase-notice ui-state ui-state--success" role="status">
        <span className="firebase-notice__dot" aria-hidden="true" />
        Galería compartida conectada: las fotos nuevas aparecen solas para todos.
      </p>
    );
  }

  return (
    <div className="firebase-notice ui-state ui-state--error" role="alert">
      <strong>Modo demostración: Firebase no está configurado.</strong>
      <p>
        Puedes explorar las fotos de ejemplo, pero para publicar y compartir imágenes con toda la comunidad
        hay que completar estas variables en el archivo <code>.env</code> de la raíz del proyecto y reiniciar el servidor:
      </p>
      <ul className="firebase-notice__vars">
        {firebaseMissingVariables.map((key) => (
          <li key={key}><code>VITE_FIREBASE_{key.replace(/([A-Z])/g, "_$1").toUpperCase()}</code></li>
        ))}
      </ul>
    </div>
  );
}
