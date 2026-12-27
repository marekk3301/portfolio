import React, { useEffect, useRef, useState } from 'react';
import LoadingImage from './LoadingImage';

const SWIPE = 50; // px

const Arrow = ({ dir, label, onClick }) => (
  <button
    type="button"
    className={`lightbox-nav lightbox-nav--${dir}`}
    aria-label={label}
    onClick={(event) => { event.stopPropagation(); onClick(); }}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={dir === "prev" ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"} /></svg>
  </button>
);

// One photo from the list, full screen. Arrows, the arrow keys and swiping go to the neighbours (round and round).
const FullscreenImage = ({ images, image, onChange, onClose }) => {
  const box = useRef(null);
  const start = useRef(null);
  const [drag, setDrag] = useState(0);

  const [zoomed, setZoomed] = useState(false); // pinched: then a finger moves the zoomed photo

  const index = images.indexOf(image);
  const many = index >= 0 && images.length > 1;
  const at = (step) => images[(index + step + images.length) % images.length];
  const go = (step) => many && onChange(at(step));

  useEffect(() => {
    // Capture phase, so this Escape closes the photo before the page's Esc handler (Topbar) sees it
    const handleKeyDown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return; // Alt + arrow is the browser's Back
      const action = { Escape: onClose, ArrowLeft: () => go(-1), ArrowRight: () => go(1) }[event.key];
      if (!action) return;
      event.preventDefault();
      action();
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  });

  // Keyboard focus moves into the photo and back to the thumbnail afterwards
  useEffect(() => {
    const before = document.activeElement;
    box.current.focus();
    return () => before && before.focus({ preventScroll: true });
  }, []);

  // The photos are large, so the neighbours start loading early
  const next = many ? at(1) : null;
  const prev = many ? at(-1) : null;
  useEffect(() => {
    [next, prev].filter(Boolean).forEach((src) => { new Image().src = src; });
  }, [next, prev]);

  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return undefined;
    const update = () => setZoomed(view.scale > 1.05);
    update();
    view.addEventListener('resize', update);
    return () => view.removeEventListener('resize', update);
  }, []);

  const touchStart = (event) => {
    const touch = event.touches[0];
    start.current = many && !zoomed && event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
    setDrag(0);
  };
  const touchMove = (event) => {
    if (!start.current) return;
    const dx = event.touches[0].clientX - start.current.x;
    const dy = event.touches[0].clientY - start.current.y;
    setDrag(Math.abs(dx) > Math.abs(dy) ? dx : 0);
  };
  const touchEnd = () => {
    if (start.current && Math.abs(drag) > SWIPE) go(drag < 0 ? 1 : -1);
    start.current = null;
    setDrag(0);
  };
  const touchCancel = () => { start.current = null; setDrag(0); };

  return (
    <div
      ref={box}
      className="lightbox"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={many ? `Photo ${index + 1} of ${images.length}` : "Photo"}
      // without this the browser takes a swipe to the right for its own Back gesture
      style={{ touchAction: zoomed ? 'auto' : 'pinch-zoom' }}
      onClick={onClose}
      onTouchStart={touchStart}
      onTouchMove={touchMove}
      onTouchEnd={touchEnd}
      onTouchCancel={touchCancel}
    >
      <LoadingImage key={image} src={image} style={drag ? { transform: `translateX(${drag}px)` } : undefined} />
      {many && (
        <>
          <Arrow dir="prev" label="Previous photo" onClick={() => go(-1)} />
          <Arrow dir="next" label="Next photo" onClick={() => go(1)} />
          <span className="lightbox-n mono" aria-live="polite">{index + 1} / {images.length}</span>
        </>
      )}
    </div>
  );
};

export default FullscreenImage;
