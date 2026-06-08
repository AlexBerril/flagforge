import type { ReactNode } from "react";

type RetroModalProps = {
  isOpen: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
};

export function RetroModal({
  isOpen,
  title,
  children,
  onClose,
}: RetroModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="retro-modal-overlay">
      <div className="retro-modal-window">
        <div className="retro-title-bar">
          <span>{title}</span>

          <div className="retro-window-buttons">
            <button type="button" onClick={onClose}>
              ×
            </button>
          </div>
        </div>

        <div className="retro-modal-body">{children}</div>
      </div>
    </div>
  );
}