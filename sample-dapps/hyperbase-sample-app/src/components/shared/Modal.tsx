"use client";

import { useEffect, useRef } from "react";
import { IconX } from "@/qn-kit/react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export default function Modal({ open, onClose, title, children }: ModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--qn-overlay)]"
      onClick={(e) => e.target === backdropRef.current && onClose()}
    >
      <div className="card p-6 w-full max-w-lg mx-4 max-h-[80vh] overflow-y-auto" role="dialog" aria-modal="true" aria-label={title}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base">{title}</h2>
          <button onClick={onClose} className="qn-btn qn-btn--ghost qn-btn--size-xs qn-btn--size-icon" aria-label="Close">
            <IconX size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
