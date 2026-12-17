import { afterEach, describe, it, expect } from "vitest";
import { setDocumentLocale } from "./documentLocale";

describe("setDocumentLocale", () => {
  afterEach(() => {
    document.documentElement.removeAttribute("lang");
    document.documentElement.removeAttribute("dir");
  });

  it("sets lang and a left-to-right dir", () => {
    setDocumentLocale("da");
    expect(document.documentElement.lang).to.eq("da");
    expect(document.documentElement.dir).to.eq("ltr");
  });

  it("sets a right-to-left dir for Arabic, with or without a region", () => {
    setDocumentLocale("ar");
    expect(document.documentElement.dir).to.eq("rtl");
    setDocumentLocale("ar-EG");
    expect(document.documentElement.dir).to.eq("rtl");
  });

  it("switches back to left-to-right", () => {
    setDocumentLocale("ar");
    setDocumentLocale("en");
    expect(document.documentElement.dir).to.eq("ltr");
  });
});
