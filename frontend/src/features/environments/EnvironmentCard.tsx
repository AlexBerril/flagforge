import type { Environment } from "../../api/environmentsApi";
import type { Parameter } from "../../api/parametersApi";

import { ParametersTable } from "../parameters/ParametersTable";

type EnvironmentCardProps = {
  environment: Environment;
  parameters: Parameter[];
  isCollapsed: boolean;
  onToggleCollapse: (environmentId: number) => void;
  onEditEnvironment: (environment: Environment) => void;
  onDeleteEnvironment: (environmentId: number) => void;
  onAddParameter: (environmentId: number) => void;
  onEditParameter: (environmentId: number, parameter: Parameter) => void;
  onToggleParameter: (environmentId: number, parameter: Parameter) => void;
  onDeleteParameter: (environmentId: number, parameterId: number) => void;
};

export function EnvironmentCard({
  environment,
  parameters,
  isCollapsed,
  onToggleCollapse,
  onEditEnvironment,
  onDeleteEnvironment,
  onAddParameter,
  onEditParameter,
  onToggleParameter,
  onDeleteParameter,
}: EnvironmentCardProps) {
  return (
    <div className="retro-section">
      <div className="environment-card-header">
        <div className="environment-card-title">
          <button type="button" className="retro-collapse-button" onClick={() => onToggleCollapse(environment.id)}>
            {isCollapsed ? "[+]" : "[-]"}
          </button>

          <h3>{environment.name}</h3>
        </div>

        <div className="retro-project-actions">
          <button type="button" className="retro-icon-button" onClick={() => onEditEnvironment(environment)} title="Edit">✎</button>
          <button type="button" className="retro-icon-button" onClick={() => onDeleteEnvironment(environment.id)} title="Delete">🗑</button>
        </div>
      </div>

      {!isCollapsed && (
        <ParametersTable
          environmentId={environment.id}
          parameters={parameters}
          onAddParameter={onAddParameter}
          onEditParameter={onEditParameter}
          onToggleParameter={onToggleParameter}
          onDeleteParameter={onDeleteParameter}
        />
      )}
    </div>
  );
}