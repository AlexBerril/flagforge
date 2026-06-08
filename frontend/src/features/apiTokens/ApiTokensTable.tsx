import type { ApiToken } from "../../api/apiTokensApi";

type ApiTokensTableProps = {
  environmentId: number;
  apiTokens: ApiToken[];

  onAddApiToken: (environmentId: number) => void;
  onEditApiToken: (environmentId: number, token: ApiToken) => void;
  onToggleApiToken: (environmentId: number, token: ApiToken) => void;
  onDeleteApiToken: (environmentId: number, tokenId: number) => void;
};

export function ApiTokensTable({
  environmentId,
  apiTokens,
  onAddApiToken,
  onEditApiToken,
  onToggleApiToken,
  onDeleteApiToken,
}: ApiTokensTableProps) {
  function formatLastUsed(value: string | null) {
    if (!value) {
      return "never";
    }

    return new Date(value).toLocaleString();
  }

  return (
    <>
      <table className="retro-table sdk-table">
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
          {apiTokens.length === 0 ? (
            <tr>
              <td colSpan={5}>No API tokens yet.</td>
            </tr>
          ) : (
            apiTokens.map((token) => (
              <tr key={token.id}>
                <td>{token.name}</td>
                <td>{token.token_prefix}</td>
                <td>{token.is_active ? "active" : "disabled"}</td>
                <td>{formatLastUsed(token.last_used_at)}</td>
                <td>
                  <button
                    type="button"
                    className="retro-icon-button"
                    onClick={() => onEditApiToken(environmentId, token)}
                    title="Edit"
                  >
                    ✎
                  </button>

                  <button
                    type="button"
                    className="retro-icon-button"
                    onClick={() => onToggleApiToken(environmentId, token)}
                    title={token.is_active ? "Disable" : "Enable"}
                  >
                    ⏻
                  </button>

                  <button
                    type="button"
                    className="retro-icon-button"
                    onClick={() => onDeleteApiToken(environmentId, token.id)}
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
        onClick={() => onAddApiToken(environmentId)}
      >
        [+]
      </button>
    </>
  );
}