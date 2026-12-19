import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { ProductItem } from '../data/i4Data';

interface ProductModalProps {
  product: ProductItem | null;
  onClose: () => void;
}

const EXIT_MS = 240;

export const ProductModal: React.FC<ProductModalProps> = ({ product, onClose }) => {
  // Kapanış animasyonu bitene kadar son ürünü ekranda tut.
  const [shown, setShown] = useState<ProductItem | null>(product);
  const [closing, setClosing] = useState(false);
  const [activeImg, setActiveImg] = useState<string>('');
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (product) {
      setShown(product);
      setClosing(false);
      setActiveImg(product.image);
      return;
    }
    setClosing(true);
    const timer = setTimeout(() => {
      setShown(null);
      setClosing(false);
    }, EXIT_MS);
    return () => clearTimeout(timer);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.();
    };
  }, [product, onClose]);

  if (!shown) return null;

  const allImages = shown.gallery ? [shown.image, ...shown.gallery] : [shown.image];
  const currentImg = activeImg || shown.image;

  return (
    <div
      className={`modal-overlay ${closing ? 'closing' : ''}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} className="modal-close" onClick={onClose} aria-label="Kapat">
          <X size={20} />
        </button>

        <h3 id="modal-product-title" className="modal-title">
          {shown.name}
        </h3>
        {shown.tagline && <p className="modal-tagline">{shown.tagline}</p>}

        <div className="modal-preview">
          <img key={currentImg} src={currentImg} alt={shown.name} />
        </div>

        {allImages.length > 1 && (
          <div className="modal-gallery">
            {allImages.map((img, i) => (
              <button
                key={img}
                className="modal-thumb"
                aria-pressed={currentImg === img}
                aria-label={`${shown.name} görsel ${i + 1}`}
                onClick={() => setActiveImg(img)}
              >
                <img src={img} alt="" />
              </button>
            ))}
          </div>
        )}

        <dl className="spec-table">
          <div>
            <dt>Platform</dt>
            <dd>{shown.platform}</dd>
          </div>
          <div>
            <dt>Kategori</dt>
            <dd>{shown.categoryLabel}</dd>
          </div>
          {shown.targetAudience && (
            <div>
              <dt>Hedef kitle</dt>
              <dd>{shown.targetAudience}</dd>
            </div>
          )}
          {shown.status && (
            <div>
              <dt>Durum</dt>
              <dd>{shown.status}</dd>
            </div>
          )}
        </dl>

        <h4 className="modal-heading">
          Özellikler <span className="count">{shown.features.length}</span>
        </h4>
        <ul className="feature-list two-col">
          {shown.features.map((feat, idx) => (
            <li key={idx}>{feat}</li>
          ))}
        </ul>

        <div className="modal-footer">
          {shown.badgeImage ? (
            <img className="partner-badge" src={shown.badgeImage} alt="GEO5 Authorized Partner" />
          ) : (
            <span className="modal-footnote">İ4 (I4Works) mühendislik yazılımı</span>
          )}

          <div className="modal-actions">
            {shown.website && (
              <a href={shown.website} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                {shown.websiteLabel || 'Web sitesini aç'} <ExternalLink size={15} />
              </a>
            )}
            <a href="#iletisim" onClick={onClose} className="btn btn-outline btn-sm">
              Bilgi veya demo iste
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
