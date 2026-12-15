import { describe, expect, it } from "vitest";
import { readQuery, SEARCH_MAX_LENGTH } from "./search";

describe("readQuery", () => {
  it("returns an empty string without a search", () => {
    expect(readQuery(new URLSearchParams())).toBe("");
  });

  it("caps a search pasted in the URL", () => {
    expect(readQuery(new URLSearchParams({ q: "a".repeat(250) }))).toHaveLength(SEARCH_MAX_LENGTH);
  });
});
