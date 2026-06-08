import type { Parameter } from "../../api/parametersApi";

type ParametersTableProps = {
  environmentId: number;
  parameters: Parameter[];

  onAddParameter: (environmentId: number) => void;
  onEditParameter: (environmentId: number, parameter: Parameter) => void;
  onToggleParameter: (environmentId: number, parameter: Parameter) => void;
  onDeleteParameter: (environmentId: number, parameterId: number) => void;
};

export function ParametersTable({
  environmentId,
  parameters,
  onAddParameter,
  onEditParameter,
  onToggleParameter,
  onDeleteParameter,
}: ParametersTableProps) {
  return (
    <>
      <table className="retro-table">
        <thead>
          <tr>
            <th>key</th>
            <th>type</th>
            <th>value</th>
            <th>status</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {parameters.length === 0 ? (
            <tr>
              <td colSpan={5}>No parameters yet.</td>
            </tr>
          ) : (
            parameters.map((parameter) => (
              <tr key={parameter.id}>
                <td>{parameter.key}</td>
                <td>{parameter.type}</td>
                <td>{formatParameterValue(parameter.value)}</td>
                <td>{parameter.is_active ? "active" : "disabled"}</td>
                <td>
                  <button
                    type="button"
                    className="retro-icon-button"
                    onClick={() => onEditParameter(environmentId, parameter)}
                    title="Edit"
                  >
                    ✎
                  </button>

                  <button
                    type="button"
                    className="retro-icon-button"
                    onClick={() => onToggleParameter(environmentId, parameter)}
                    title={parameter.is_active ? "Disable" : "Enable"}
                  >
                    ⏻
                  </button>

                  <button
                    type="button"
                    className="retro-icon-button"
                    onClick={() => onDeleteParameter(environmentId, parameter.id)}
                    title="Delete"
                  >
                    🗑
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <button
        type="button"
        className="retro-add-button"
        onClick={() => onAddParameter(environmentId)}
      >
        [+]
      </button>
    </>
  );
}

function formatParameterValue(value: Parameter["value"]) {
  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}