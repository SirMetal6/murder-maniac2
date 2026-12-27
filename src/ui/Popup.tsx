import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';

/** Il riquadro dei selettori interni: sale dal basso sul telefono, sta al centro sugli schermi grandi. */
export function Popup({ label, onClose, onKeyDown, children }: { label: string; onClose: () => void; onKeyDown?: (e: KeyboardEvent) => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    box.current!.showModal();
    box.current!.focus();
  }, []);
  return (
    <dialog ref={box} tabIndex={-1} className="chooser" aria-label={label} onCancel={(e) => { e.preventDefault(); e.stopPropagation(); onClose(); }} onClick={(e) => { e.stopPropagation(); if (e.target === box.current) onClose(); }} onKeyDown={(e) => { if (e.key !== 'Escape') e.stopPropagation(); onKeyDown?.(e); }}>
      <div className="chooser-in"><h2>{label}</h2>{children}</div>
    </dialog>
  );
}
