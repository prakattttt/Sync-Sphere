import { describe, it, expect } from "vitest";
import {
  slugify,
  generateUniqueSlug,
} from "../features/workspace/utils/slugify";

describe("slugify", () => {
  it("converts standard strings to lowercase hyphenated slugs", () => {
    expect(slugify("Hello World")).toBe("hello-world");
    expect(slugify("Vitest Unit Testing")).toBe("vitest-unit-testing");
  });

  it("trims leading and trailing whitespace and hyphens", () => {
    expect(slugify("   hello world   ")).toBe("hello-world");
    expect(slugify("---hello world---")).toBe("hello-world");
  });

  it("handles multiple spaces, underscores, and hyphens", () => {
    expect(slugify("hello    world")).toBe("hello-world");
    expect(slugify("hello___world")).toBe("helloworld");
    expect(slugify("hello - _ - world")).toBe("hello-world");
  });

  it("removes special characters and punctuation", () => {
    expect(slugify("Hello, World!")).toBe("hello-world");
    expect(slugify("100% Pure & Natural @ 2026")).toBe(
      "100percent-pure-and-natural-2026",
    );
    expect(slugify('What is a "slug"? (Example)')).toBe(
      "what-is-a-slug-example",
    );
  });

  it("normalizes accented characters and diacritics", () => {
    expect(slugify("Café & Crème Brûlée")).toBe("cafe-and-creme-brulee");
    expect(slugify("Übermensch Niño")).toBe("ubermensch-nino");
  });

  it("handles edge cases gracefully", () => {
    expect(slugify("")).toBe("untitled");
    expect(slugify("   ")).toBe("untitled");
    expect(slugify("!@#$%^&*()")).toBe("untitled");
    expect(slugify("12345")).toBe("12345");
  });

  it("supports custom options", () => {
    expect(slugify("Hello World", { lower: false })).toBe("Hello-World");

    expect(slugify("Hello World", { replacement: "_" })).toBe("hello_world");

    expect(slugify("", { fallback: "default-slug" })).toBe("default-slug");
  });
});

describe("generateUniqueSlug", () => {
  it("generates a slug when no existing slugs are provided", () => {
    expect(generateUniqueSlug("Marketing Team", [])).toBe("marketing-team");
  });

  it("generates a unique slug when the base slug already exists", () => {
    expect(generateUniqueSlug("Marketing Team", ["marketing-team"])).toBe(
      "marketing-team-1",
    );
  });

  it("increments the suffix when multiple slugs already exist", () => {
    expect(
      generateUniqueSlug("Marketing Team", [
        "marketing-team",
        "marketing-team-1",
        "marketing-team-2",
      ]),
    ).toBe("marketing-team-3");
  });

  it("uses the first available suffix", () => {
    expect(
      generateUniqueSlug("Marketing Team", [
        "marketing-team",
        "marketing-team-2",
      ]),
    ).toBe("marketing-team-1");
  });

  it("does not modify existing slugs", () => {
    const existingSlugs = ["marketing-team"];

    generateUniqueSlug("Marketing Team", existingSlugs);

    expect(existingSlugs).toEqual(["marketing-team"]);
  });

  it("handles duplicate existing slugs", () => {
    expect(
      generateUniqueSlug("Marketing Team", [
        "marketing-team",
        "marketing-team",
        "marketing-team-1",
      ]),
    ).toBe("marketing-team-2");
  });

  it("handles special characters in names", () => {
    expect(generateUniqueSlug("Café & Design Team", [])).toBe(
      "cafe-and-design-team",
    );
  });

  it("handles empty names using the fallback slug", () => {
    expect(generateUniqueSlug("", [])).toBe("untitled");
  });

  it("generates unique fallback slugs", () => {
    expect(generateUniqueSlug("", ["untitled"])).toBe("untitled-1");
  });
});
