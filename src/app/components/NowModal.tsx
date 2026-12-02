'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { IoClose } from 'react-icons/io5';
import { fetchNow, type INow } from '../utils/ahoraApi';
import NowCards from './NowCards';

interface NowModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NowContent = ({ now, failed }: { now: INow | null; failed: boolean }) => {
  if (!now) {
    return <p role="status">{failed ? 'No se pudo cargar. Inténtalo más tarde.' : 'Cargando…'}</p>;
  }

  const updated =
    now.updatedAt && format(new Date(now.updatedAt), "d 'de' MMMM 'de' yyyy", { locale: es });

  return (
    <>
      <NowCards data={now.datos} />
      <div className="now-modal-footer">
        <p className="now-modal-footer-text">
          Esta información se actualiza un poco aleatoriamente, así que tampoco te fíes...
        </p>
        {updated && <p className="now-modal-footer-date">La última vez fue: {updated}</p>}
      </div>
    </>
  );
};

// Se pide cada vez que se abre; si falla, se mantiene lo último que se cargó
const useNow = (isOpen: boolean) => {
  const [now, setNow] = useState<INow | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setFailed(false);
    fetchNow().then((result) => {
      if (!active) return;
      if (result) setNow(result);
      else setFailed(true);
    });
    return () => {
      active = false;
    };
  }, [isOpen]);

  return { now, failed };
};

export function NowModal({ isOpen, onClose }: NowModalProps) {
  const { now, failed } = useNow(isOpen);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="now-modal-overlay">
      {/* Backdrop */}
      <div className="now-modal-backdrop" onClick={onClose} />

      {/* Modal */}
      <div className="now-modal">
        {/* Header */}
        <div className="now-modal-header">
          <div>
            <h2 className="now-modal-title">¿Qué estoy haciendo ahora?</h2>
            <p className="now-modal-subtitle">Un vistazo a mis actividades actuales</p>
          </div>
          <button className="now-modal-close-btn" onClick={onClose}>
            <IoClose size={20} />
            <span className="sr-only">Cerrar</span>
          </button>
        </div>

        {/* Content */}
        <div className="now-modal-content">
          <NowContent now={now} failed={failed} />
        </div>
      </div>
    </div>
  );
}
