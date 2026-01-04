import React, { useEffect } from 'react';
import { PlanContent } from '../pages/PlanView';

export default function PlanModal({ id, onClose }: { id: string; onClose: () => void }) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="tg-btn tg-btn-outline" onClick={onClose}>Закрыть</button>
        </div>
        <div style={{ maxHeight: '70vh', overflow: 'auto' }}>
          <PlanContent id={id} onClose={onClose} />
        </div>
      </div>
    </div>
  );
}

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(0,0,0,0.4)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 2000,
};

const modalStyle: React.CSSProperties = {
  background: '#fff',
  borderRadius: 8,
  padding: 12,
  width: '90%',
  maxWidth: 1000,
  boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
};
