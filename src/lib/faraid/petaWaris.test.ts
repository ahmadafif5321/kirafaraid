import { describe, it, expect } from "vitest";
import { calculateFaraid } from "./engine";
import { sharesToTiers, DECEASED_KEY, type TierId } from "./petaWaris";
import type { FaraidInput } from "./types";

// A zeroed input; each test overrides only the slots it cares about.
function baseInput(over: Partial<FaraidInput>): FaraidInput {
  return {
    estate: 240000,
    deceasedGender: "male",
    hasSpouse: false,
    wivesCount: 1,
    sons: 0,
    daughters: 0,
    grandsons: 0,
    granddaughters: 0,
    father: false,
    mother: false,
    paternalGrandfather: false,
    paternalGrandmother: false,
    maternalGrandmother: false,
    fullBrothers: 0,
    fullSisters: 0,
    paternalBrothers: 0,
    paternalSisters: 0,
    maternalSiblings: 0,
    ...over,
  };
}

const tierIds = (input: FaraidInput): TierId[] =>
  sharesToTiers(input, calculateFaraid(input)).map((t) => t.id);

function keysInTier(input: FaraidInput, id: TierId): string[] {
  const tier = sharesToTiers(input, calculateFaraid(input)).find((t) => t.id === id);
  return tier ? tier.nodes.map((n) => n.key) : [];
}

describe("sharesToTiers — tier ordering & membership", () => {
  it("(a) wife + mother + 2 sons + 1 daughter: correct tiers in fixed order", () => {
    // Deceased is male so the spouse is a wife.
    const input = baseInput({ hasSpouse: true, mother: true, sons: 2, daughters: 1 });
    expect(tierIds(input)).toEqual(["ibubapa", "simati-pasangan", "anak"]);

    expect(keysInTier(input, "ibubapa")).toEqual(["mother"]);
    // Deceased node always leads the simati-pasangan tier, spouse after.
    expect(keysInTier(input, "simati-pasangan")).toEqual([DECEASED_KEY, "wife"]);
    expect(keysInTier(input, "anak").sort()).toEqual(["daughter", "son"]);
  });

  it("(b) spouse + parents (Umariyyatayn): grandparents absent, parents + spouse present", () => {
    // Deceased female + husband + father + mother -> Umariyyatayn.
    const input = baseInput({ deceasedGender: "female", hasSpouse: true, father: true, mother: true });
    expect(tierIds(input)).toEqual(["ibubapa", "simati-pasangan"]);
    expect(keysInTier(input, "ibubapa").sort()).toEqual(["father", "mother"]);
    expect(keysInTier(input, "simati-pasangan")).toEqual([DECEASED_KEY, "husband"]);
  });

  it("(c) grandfather + granddaughter: datuk-nenek and cucu tiers appear", () => {
    const input = baseInput({ paternalGrandfather: true, granddaughters: 1 });
    const ids = tierIds(input);
    expect(ids).toContain("datuk-nenek");
    expect(ids).toContain("cucu");
    expect(keysInTier(input, "datuk-nenek")).toContain("grandfather");
    expect(keysInTier(input, "cucu")).toContain("granddaughter");
  });

  it("(d) baitulmal-only: baitulmal tier present, deceased tier still shown", () => {
    const input = baseInput({ estate: 100000 });
    const tiers = sharesToTiers(input, calculateFaraid(input));
    const ids = tiers.map((t) => t.id);
    expect(ids).toContain("baitulmal");
    // The deceased anchor tier always renders even with no living heirs.
    expect(ids).toContain("simati-pasangan");
    expect(keysInTier(input, "simati-pasangan")).toEqual([DECEASED_KEY]);
    expect(keysInTier(input, "baitulmal")).toEqual(["baitulmal"]);
  });
});

describe("sharesToTiers — formatting & grouping", () => {
  it("(e) percentText: 1/8 -> 12.5%, 1/6 -> 16.7%, whole numbers trimmed", () => {
    // Wife with descendants = 1/8; mother with descendants = 1/6.
    const input = baseInput({ hasSpouse: true, mother: true, sons: 1 });
    const tiers = sharesToTiers(input, calculateFaraid(input));
    const wife = tiers.flatMap((t) => t.nodes).find((n) => n.key === "wife")!;
    const mother = tiers.flatMap((t) => t.nodes).find((n) => n.key === "mother")!;
    expect(wife.percentText).toBe("12.5%");
    expect(mother.percentText).toBe("16.7%");

    // A single heir taking everything -> "100%" (no trailing .0).
    const soleSon = baseInput({ sons: 1 });
    const son = sharesToTiers(soleSon, calculateFaraid(soleSon))
      .flatMap((t) => t.nodes)
      .find((n) => n.key === "son")!;
    expect(son.percentText).toBe("100%");
  });

  it("(f) empty tiers are omitted", () => {
    const input = baseInput({ sons: 1 });
    const ids = tierIds(input);
    // Only the deceased anchor tier and the children tier — no parents/grandparents/siblings.
    expect(ids).toEqual(["simati-pasangan", "anak"]);
    expect(ids).not.toContain("ibubapa");
    expect(ids).not.toContain("adik-beradik");
  });

  it("(g) same-type heirs grouped: 2 sons -> one node, count 2, amountEach = amount/2", () => {
    const input = baseInput({ estate: 200000, sons: 2 });
    const son = sharesToTiers(input, calculateFaraid(input))
      .flatMap((t) => t.nodes)
      .find((n) => n.key === "son")!;
    expect(son.count).toBe(2);
    expect(son.amountEach).toBeCloseTo(son.amount / 2, 2);
    expect(son.amount).toBeCloseTo(200000, 2);
    expect(son.amountEach).toBeCloseTo(100000, 2);
  });

  it("deceased node carries gender, empty fraction/percent, dove emoji", () => {
    const male = baseInput({ sons: 1 });
    const dNode = sharesToTiers(male, calculateFaraid(male))
      .flatMap((t) => t.nodes)
      .find((n) => n.key === DECEASED_KEY)!;
    expect(dNode.isDeceased).toBe(true);
    expect(dNode.emoji).toBe("🕊️");
    expect(dNode.fractionText).toBe("");
    expect(dNode.percentText).toBe("");
    expect(dNode.labelBm).toBe("Si Mati (lelaki)");

    const female = baseInput({ deceasedGender: "female", daughters: 1 });
    const dFemale = sharesToTiers(female, calculateFaraid(female))
      .flatMap((t) => t.nodes)
      .find((n) => n.key === DECEASED_KEY)!;
    expect(dFemale.labelBm).toBe("Si Mati (perempuan)");
    expect(dFemale.labelEn).toBe("The Deceased (female)");
  });

  it("unknown share keys fall back to the adik-beradik tier", () => {
    const input = baseInput({ sons: 1 });
    const result = calculateFaraid(input);
    // Inject a synthetic heir the engine would never emit, to document the fallback.
    result.shares.push({
      key: "mysteryHeir",
      count: 1,
      fraction: [0, 1],
      ratio: 0,
      amount: 0,
      amountEach: 0,
      reason: "baitulmal",
      basis: "asabah",
    });
    const tiers = sharesToTiers(input, result);
    const adik = tiers.find((t) => t.id === "adik-beradik");
    expect(adik).toBeDefined();
    expect(adik!.nodes.map((n) => n.key)).toContain("mysteryHeir");
  });
});
