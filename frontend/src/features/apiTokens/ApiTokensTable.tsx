import type { ApiToken } from "../../api/apiTokensApi";

type ApiTokensTableProps = {
  apiTokens?: ApiToken[];
  tokens?: ApiToken[];
  environmentId?: number;
  onAddApiToken?: ((environmentId: number) => void) | (() => void);
  onEditApiToken?: ((environmentId: number, token: ApiToken) => void) | ((token: ApiToken) => void);
  onToggleApiToken?: ((environmentId: number, token: ApiToken) => void) | ((token: ApiToken) => void);
  onDeleteApiToken?: ((environmentId: number, tokenId: number) => void) | ((tokenId: number) => void);
};

export function ApiTokensTable({
  apiTokens,
  tokens,
  environmentId,
  onAddApiToken,
  onEditApiToken,
  onToggleApiToken,
  onDeleteApiToken,
}: ApiTokensTableProps) {
  const visibleTokens = apiTokens ?? tokens ?? [];

  function handleAddApiToken() {
    if (!onAddApiToken) {
      return;
    }

    if (environmentId !== undefined) {
      (onAddApiToken as (environmentId: number) => void)(environmentId);
      return;
    }

    (onAddApiToken as () => void)();
  }

  function handleEditApiToken(token: ApiToken) {
    if (!onEditApiToken) {
      return;
    }

    if (environmentId !== undefined) {
      (onEditApiToken as (environmentId: number, token: ApiToken) => void)(environmentId, token);
      return;
    }

    (onEditApiToken as (token: ApiToken) => void)(token);
  }

  function handleToggleApiToken(token: ApiToken) {
    if (!onToggleApiToken) {
      return;
    }

    if (environmentId !== undefined) {
      (onToggleApiToken as (environmentId: number, token: ApiToken) => void)(environmentId, token);
      return;
    }

    (onToggleApiToken as (token: ApiToken) => void)(token);
  }

  function handleDeleteApiToken(tokenId: number) {
    if (!onDeleteApiToken) {
      return;
    }

    if (environmentId !== undefined) {
      (onDeleteApiToken as (environmentId: number, tokenId: number) => void)(environmentId, tokenId);
      return;
    }

    (onDeleteApiToken as (tokenId: number) => void)(tokenId);
  }

  return (
    <div className="retro-section">
      <div className="selected-project-title-row">
        <h3>API Tokens</h3>
      </div>

      <table className="retro-table">
        <thead>
          <tr>
            <th>name</th>
            <th>prefix</th>
            <th>status</th>
            <th>last used</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {visibleTokens.length === 0 ? (
            <tr>
              <td colSpan={5}>No API tokens yet.</td>
            </tr>
          ) : (
            visibleTokens.map((token) => (
              <tr key={token.id}>
                <td>{token.name}</td>
                <td>{token.token_prefix}</td>
                <td>{token.is_active ? "active" : "disabled"}</td>
                <td>{token.last_used_at || "never"}</td>
                <td>
                  <button type="button" className="retro-small-button" onClick={() => handleEditApiToken(token)}>✎</button>
                  <button type="button" className="retro-small-button" onClick={() => handleToggleApiToken(token)}>⏻</button>
                  <button type="button" className="retro-small-button" onClick={() => handleDeleteApiToken(token.id)}>🗑</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <button type="button" className="retro-add-button" onClick={handleAddApiToken}>[+]</button>
    </div>
  );
}