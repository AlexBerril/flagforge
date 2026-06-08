import type { FormEvent } from "react";

import { RetroModal } from "../../components/RetroModal";

type ApiTokenModalsProps = {
  isCreateOpen: boolean;
  isEditOpen: boolean;
  isDeleteOpen: boolean;
  isCreatedOpen: boolean;

  apiTokenName: string;
  createdPlainToken: string;

  error: string;
  isSaving: boolean;

  onApiTokenNameChange: (value: string) => void;

  onCreateSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onEditSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onDeleteConfirm: () => void;

  onCloseCreate: () => void;
  onCloseEdit: () => void;
  onCloseDelete: () => void;
  onCloseCreated: () => void;
};

export function ApiTokenModals({
  isCreateOpen,
  isEditOpen,
  isDeleteOpen,
  isCreatedOpen,
  apiTokenName,
  createdPlainToken,
  error,
  isSaving,
  onApiTokenNameChange,
  onCreateSubmit,
  onEditSubmit,
  onDeleteConfirm,
  onCloseCreate,
  onCloseEdit,
  onCloseDelete,
  onCloseCreated,
}: ApiTokenModalsProps) {
  function renderApiTokenForm(
    onSubmit: (event: FormEvent<HTMLFormElement>) => void,
    onCancel: () => void,
  ) {
    return (
      <form className="retro-modal-form" onSubmit={onSubmit}>
        <div className="retro-field">
          <label>Token name</label>

          <input
            type="text"
            value={apiTokenName}
            onChange={(event) => onApiTokenNameChange(event.target.value)}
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

  async function handleCopyToken() {
    try {
      await navigator.clipboard.writeText(createdPlainToken);
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <>
      <RetroModal
        isOpen={isCreateOpen}
        title="Add API Token"
        onClose={onCloseCreate}
      >
        {renderApiTokenForm(onCreateSubmit, onCloseCreate)}
      </RetroModal>

      <RetroModal
        isOpen={isEditOpen}
        title="Edit API Token"
        onClose={onCloseEdit}
      >
        {renderApiTokenForm(onEditSubmit, onCloseEdit)}
      </RetroModal>

      <RetroModal
        isOpen={isDeleteOpen}
        title="Confirm Delete"
        onClose={onCloseDelete}
      >
        <div className="retro-confirm-text">
          Are you sure you want to delete this API token?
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

      <RetroModal
        isOpen={isCreatedOpen}
        title="Token Created"
        onClose={onCloseCreated}
      >
        <div className="retro-token-created">
          <p>
            Copy this token now. It will not be shown again.
          </p>

          <textarea
            className="retro-token-textarea"
            value={createdPlainToken}
            readOnly
          />

          <div className="retro-modal-actions">
            <button
              type="button"
              className="retro-button"
              onClick={handleCopyToken}
            >
              COPY
            </button>

            <button
              type="button"
              className="retro-button"
              onClick={onCloseCreated}
            >
              OK
            </button>
          </div>
        </div>
      </RetroModal>
    </>
  );
}