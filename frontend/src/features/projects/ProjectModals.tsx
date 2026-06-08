import type { FormEvent } from "react";

import { RetroModal } from "../../components/RetroModal";

type ProjectModalsProps = {
  isCreateOpen: boolean;
  isEditOpen: boolean;
  isDeleteOpen: boolean;

  projectName: string;
  projectDescription: string;

  error: string;
  isSaving: boolean;

  onProjectNameChange: (value: string) => void;
  onProjectDescriptionChange: (value: string) => void;

  onCreateSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onEditSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onDeleteConfirm: () => void;

  onCloseCreate: () => void;
  onCloseEdit: () => void;
  onCloseDelete: () => void;
};

export function ProjectModals({
  isCreateOpen,
  isEditOpen,
  isDeleteOpen,
  projectName,
  projectDescription,
  error,
  isSaving,
  onProjectNameChange,
  onProjectDescriptionChange,
  onCreateSubmit,
  onEditSubmit,
  onDeleteConfirm,
  onCloseCreate,
  onCloseEdit,
  onCloseDelete,
}: ProjectModalsProps) {
  function renderProjectForm(
    onSubmit: (event: FormEvent<HTMLFormElement>) => void,
    onCancel: () => void,
  ) {
    return (
      <form className="retro-modal-form" onSubmit={onSubmit}>
        <div className="retro-field">
          <label>Project name</label>

          <input
            type="text"
            value={projectName}
            onChange={(event) => onProjectNameChange(event.target.value)}
          />
        </div>

        <div className="retro-field">
          <label>Description</label>

          <input
            type="text"
            value={projectDescription}
            onChange={(event) => onProjectDescriptionChange(event.target.value)}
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
        title="Add Project"
        onClose={onCloseCreate}
      >
        {renderProjectForm(onCreateSubmit, onCloseCreate)}
      </RetroModal>

      <RetroModal
        isOpen={isEditOpen}
        title="Edit Project"
        onClose={onCloseEdit}
      >
        {renderProjectForm(onEditSubmit, onCloseEdit)}
      </RetroModal>

      <RetroModal
        isOpen={isDeleteOpen}
        title="Confirm Delete"
        onClose={onCloseDelete}
      >
        <div className="retro-confirm-text">
          Are you sure you want to delete this project?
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