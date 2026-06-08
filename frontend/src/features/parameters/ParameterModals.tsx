import type { FormEvent } from "react";

import { RetroModal } from "../../components/RetroModal";

type ParameterModalsProps = {
  isCreateOpen: boolean;
  isEditOpen: boolean;
  isDeleteOpen: boolean;

  parameterKey: string;
  parameterType: string;
  parameterValue: string;

  error: string;
  isSaving: boolean;

  onParameterKeyChange: (value: string) => void;
  onParameterTypeChange: (value: string) => void;
  onParameterValueChange: (value: string) => void;

  onCreateSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onEditSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onDeleteConfirm: () => void;

  onCloseCreate: () => void;
  onCloseEdit: () => void;
  onCloseDelete: () => void;
};

const PARAMETER_TYPES = ["boolean", "number", "string", "object", "array"];

export function ParameterModals({
  isCreateOpen,
  isEditOpen,
  isDeleteOpen,
  parameterKey,
  parameterType,
  parameterValue,
  error,
  isSaving,
  onParameterKeyChange,
  onParameterTypeChange,
  onParameterValueChange,
  onCreateSubmit,
  onEditSubmit,
  onDeleteConfirm,
  onCloseCreate,
  onCloseEdit,
  onCloseDelete,
}: ParameterModalsProps) {
  function getChoiceClass(isActive: boolean) {
    return isActive
      ? "retro-choice-button retro-choice-button-active"
      : "retro-choice-button";
  }

  function renderParameterValueField() {
    if (parameterType === "boolean") {
      return (
        <div className="retro-choice-group">
          <button
            type="button"
            className={getChoiceClass(parameterValue === "true")}
            onClick={() => onParameterValueChange("true")}
          >
            true
          </button>

          <button
            type="button"
            className={getChoiceClass(parameterValue === "false")}
            onClick={() => onParameterValueChange("false")}
          >
            false
          </button>
        </div>
      );
    }

    if (parameterType === "object" || parameterType === "array") {
      return (
        <textarea
          className="retro-textarea"
          value={parameterValue}
          onChange={(event) => onParameterValueChange(event.target.value)}
        />
      );
    }

    return (
      <input
        type={parameterType === "number" ? "number" : "text"}
        value={parameterValue}
        onChange={(event) => onParameterValueChange(event.target.value)}
      />
    );
  }

  function renderParameterForm(
    onSubmit: (event: FormEvent<HTMLFormElement>) => void,
    onCancel: () => void,
  ) {
    return (
      <form className="retro-modal-form" onSubmit={onSubmit}>
        <div className="retro-field">
          <label>Key</label>

          <input
            type="text"
            value={parameterKey}
            onChange={(event) => onParameterKeyChange(event.target.value)}
          />
        </div>

        <div className="retro-field">
          <label>Type</label>

          <div className="retro-choice-group">
            {PARAMETER_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                className={getChoiceClass(parameterType === type)}
                onClick={() => onParameterTypeChange(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="retro-field">
          <label>Value</label>

          {renderParameterValueField()}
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
        title="Add Parameter"
        onClose={onCloseCreate}
      >
        {renderParameterForm(onCreateSubmit, onCloseCreate)}
      </RetroModal>

      <RetroModal
        isOpen={isEditOpen}
        title="Edit Parameter"
        onClose={onCloseEdit}
      >
        {renderParameterForm(onEditSubmit, onCloseEdit)}
      </RetroModal>

      <RetroModal
        isOpen={isDeleteOpen}
        title="Confirm Delete"
        onClose={onCloseDelete}
      >
        <div className="retro-confirm-text">
          Are you sure you want to delete this parameter?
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