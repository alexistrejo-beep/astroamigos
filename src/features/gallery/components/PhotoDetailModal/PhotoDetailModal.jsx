import PhotoDetail from "../PhotoDetail/PhotoDetail";
import "./PhotoDetailModal.css";

export default function PhotoDetailModal({ photo, onClose }) {
  return (
    <div className="photo-detail-modal">
      <PhotoDetail photo={photo} onClose={onClose} />
    </div>
  );
}
