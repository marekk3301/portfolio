import React, { useEffect } from 'react';
import LoadingImage from './LoadingImage';

const FullscreenImage = ({ image, onClose }) => {
  useEffect(() => {
    // Capture phase, so this Escape closes the photo before the page's Esc handler (Topbar) sees it
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  return (
    <div className="lightbox" onClick={onClose} role="dialog" aria-modal="true" aria-label="Photo">
      <LoadingImage key={image} src={image} />
    </div>
  );
};

export default FullscreenImage;
