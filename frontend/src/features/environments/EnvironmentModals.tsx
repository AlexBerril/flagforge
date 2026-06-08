import type { FormEvent } from "react";

import { RetroModal } from "../../components/RetroModal";

type EnvironmentModalsProps = {
  isCreateOpen: boolean;
  isEditOpen: boolean;
  isDeleteOpen: boolean;

  environmentName: string;

  error: string;
  isSaving: boolean;

  onEnvironmentNameChange: (value: string) => void;

  onCreateSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onEditSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onDeleteConfirm: () => void;

  onCloseCreate: () => void;
  onCloseEdit: () => void;
  onCloseDelete: () => void;
};

export function EnvironmentModals({
  isCreateOpen,
  isEditOpen,
  isDeleteOpen,
  environmentName,
  error,
  isSaving,
  onEnvironmentNameChange,
  onCreateSubmit,
  onEditSubmit,
  onDeleteConfirm,
  onCloseCreate,
  onCloseEdit,
  onCloseDelete,
}: EnvironmentModalsProps) {
  function renderEnvironmentForm(
    onSubmit: (event: FormEvent<HTMLFormElement>) => void,
    onCancel: () => void,
  ) {
    return (
      <form className="retro-modal-form" onSubmit={onSubmit}>
        <div className="retro-field">
          <label>Environment name</label>

          <input
            type="text"
            value={environmentName}
            onChange={(event) => onEnvironmentNameChange(event.target.value)}
          />
        </div>

        {error && <p className="retro-error">{error}</p>}

        <div className="retro-modal-actions">
          <button type="submit" className="retro-button" disabled={isSaving}>
            {isSaving ? "SAVING..." : "OK"}
          </button>

          <button type="button" className="retro-button" onClick={onCancel}>
            CANCEL
          </button>
        </div>
      </form>
    );
  }

  return (
    <>
      <RetroModal
        isOpen={isCreateOpen}
        title="Add Environment"
        onClose={onCloseCreate}
      >
        {renderEnvironmentForm(onCreateSubmit, onCloseCreate)}
      </RetroModal>

      <RetroModal
        isOpen={isEditOpen}
        title="Edit Environment"
        onClose={onCloseEdit}
      >
        {renderEnvironmentForm(onEditSubmit, onCloseEdit)}
      </RetroModal>

      <RetroModal
        isOpen={isDeleteOpen}
        title="Confirm Delete"
        onClose={onCloseDelete}
      >
        <div className="retro-confirm-text">
          Are you sure you want to delete this environment?
        </div>

        <div className="retro-modal-actions">
          <button
            type="button"
            className="retro-button"
            onClick={onDeleteConfirm}
            disabled={isSaving}
          >
            {isSaving ? "DELETING..." : "OK"}
          </button>

          <button type="button" className="retro-button" onClick={onCloseDelete}>
            CANCEL
          </button>
        </div>
      </RetroModal>
    </>
  );
}