export const SEARCH_MAX_LENGTH = 80;

/** Reads the search from the URL, capped like the search field (a pasted URL can be longer). */
export function readQuery(params: URLSearchParams): string {
  return (params.get("q") ?? "").slice(0, SEARCH_MAX_LENGTH);
}
