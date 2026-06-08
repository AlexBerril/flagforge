import type { Environment } from "../../api/environmentsApi";
import type { Parameter } from "../../api/parametersApi";
import type { ApiToken } from "../../api/apiTokensApi";

import { ParametersTable } from "../parameters/ParametersTable";
import { ApiTokensTable } from "../apiTokens/ApiTokensTable";

type EnvironmentCardProps = {
  environment: Environment;
  parameters: Parameter[];
  apiTokens: ApiToken[];
  isCollapsed: boolean;

  onToggleCollapse: (environmentId: number) => void;

  onEditEnvironment: (environment: Environment) => void;
  onDeleteEnvironment: (environmentId: number) => void;

  onAddParameter: (environmentId: number) => void;
  onEditParameter: (environmentId: number, parameter: Parameter) => void;
  onToggleParameter: (environmentId: number, parameter: Parameter) => void;
  onDeleteParameter: (environmentId: number, parameterId: number) => void;

  onAddApiToken: (environmentId: number) => void;
  onEditApiToken: (environmentId: number, token: ApiToken) => void;
  onToggleApiToken: (environmentId: number, token: ApiToken) => void;
  onDeleteApiToken: (environmentId: number, tokenId: number) => void;
};

export function EnvironmentCard({
  environment,
  parameters,
  apiTokens,
  isCollapsed,
  onToggleCollapse,
  onEditEnvironment,
  onDeleteEnvironment,
  onAddParameter,
  onEditParameter,
  onToggleParameter,
  onDeleteParameter,
  onAddApiToken,
  onEditApiToken,
  onToggleApiToken,
  onDeleteApiToken,
}: EnvironmentCardProps) {
  return (
    <div className="retro-env">
      <div className="environment-card-header">
        <button
          type="button"
          className="retro-collapse-button"
          onClick={() => onToggleCollapse(environment.id)}
        >
          {isCollapsed ? "[+]" : "[-]"}
        </button>

        <h3>{environment.name}</h3>

        <div className="retro-project-actions">
          <button
            type="button"
            className="retro-icon-button"
            onClick={() => onEditEnvironment(environment)}
            title="Edit environment"
          >
            ✎
          </button>

          <button
            type="button"
            className="retro-icon-button"
            onClick={() => onDeleteEnvironment(environment.id)}
            title="Delete environment"
          >
            🗑
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <>
          <ParametersTable
            environmentId={environment.id}
            parameters={parameters}
            onAddParameter={onAddParameter}
            onEditParameter={onEditParameter}
            onToggleParameter={onToggleParameter}
            onDeleteParameter={onDeleteParameter}
          />

          <ApiTokensTable
            environmentId={environment.id}
            apiTokens={apiTokens}
            onAddApiToken={onAddApiToken}
            onEditApiToken={onEditApiToken}
            onToggleApiToken={onToggleApiToken}
            onDeleteApiToken={onDeleteApiToken}
          />
        </>
      )}
    </div>
  );
}