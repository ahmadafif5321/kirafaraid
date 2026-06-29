import type { FaraidInput } from "./types";
import { heirLabel, type Lang } from "./explain";

export type HeirForm = Omit<FaraidInput, "estate">;

export interface VisibilityFlags {
  grandchildren: boolean;
  grandfather: boolean;
  paternalGrandmother: boolean;
  maternalGrandmother: boolean;
  agnaticSiblings: boolean; // full + paternal brothers/sisters
  maternalSiblings: boolean;
  siblingsStep: boolean;
  wivesCount: boolean;
}

export function fieldVisibility(f: HeirForm): VisibilityFlags {
  const hasSon = f.sons > 0;
  const hasGrandson = !hasSon && f.grandsons > 0; // a son blocks son's children
  const maleDescendant = hasSon || hasGrandson;
  const hasGranddaughter = !hasSon && f.granddaughters > 0;
  const anyDescendant = maleDescendant || f.daughters > 0 || hasGranddaughter;
  const grandfather = !f.father && f.paternalGrandfather;
  const femaleDescendant = f.daughters > 0 || hasGranddaughter;
  const screensMother = f.mother && !anyDescendant;
  const agnaticSiblings = (!maleDescendant && !f.father && (!grandfather || !femaleDescendant)) || screensMother;
  const maternalSiblings = (!anyDescendant && !f.father && !grandfather) || screensMother;
  return {
    grandchildren: !hasSon,
    grandfather: !f.father,
    paternalGrandmother: !f.father && !f.mother,
    maternalGrandmother: !f.mother,
    agnaticSiblings,
    maternalSiblings,
    siblingsStep: agnaticSiblings || maternalSiblings,
    wivesCount: f.hasSpouse && f.deceasedGender === "male",
  };
}

export function zeroHiddenFields(f: HeirForm): HeirForm {
  const v = fieldVisibility(f);
  return {
    ...f,
    grandsons: v.grandchildren ? f.grandsons : 0,
    granddaughters: v.grandchildren ? f.granddaughters : 0,
    paternalGrandfather: v.grandfather ? f.paternalGrandfather : false,
    paternalGrandmother: v.paternalGrandmother ? f.paternalGrandmother : false,
    maternalGrandmother: v.maternalGrandmother ? f.maternalGrandmother : false,
    fullBrothers: v.agnaticSiblings ? f.fullBrothers : 0,
    fullSisters: v.agnaticSiblings ? f.fullSisters : 0,
    paternalBrothers: v.agnaticSiblings ? f.paternalBrothers : 0,
    paternalSisters: v.agnaticSiblings ? f.paternalSisters : 0,
    maternalSiblings: v.maternalSiblings ? f.maternalSiblings : 0,
    wivesCount: v.wivesCount ? f.wivesCount : 1,
  };
}

export function summariseHeirs(f: HeirForm, lang: Lang): string {
  const parts: string[] = [];
  const addN = (key: string, count: number) => {
    if (count > 0) parts.push(`${count} ${heirLabel(key, lang).toLowerCase()}`);
  };
  const addB = (key: string, b: boolean) => {
    if (b) parts.push(heirLabel(key, lang).toLowerCase());
  };
  if (f.hasSpouse) {
    parts.push(
      f.deceasedGender === "female"
        ? heirLabel("husband", lang).toLowerCase()
        : `${f.wivesCount ?? 1} ${heirLabel("wife", lang).toLowerCase()}`,
    );
  }
  addN("son", f.sons);
  addN("daughter", f.daughters);
  addN("grandson", f.grandsons);
  addN("granddaughter", f.granddaughters);
  addB("father", f.father);
  addB("mother", f.mother);
  addB("grandfather", f.paternalGrandfather);
  if (f.paternalGrandmother || f.maternalGrandmother) parts.push(heirLabel("grandmother", lang).toLowerCase());
  addN("fullBrother", f.fullBrothers);
  addN("fullSister", f.fullSisters);
  addN("paternalBrother", f.paternalBrothers);
  addN("paternalSister", f.paternalSisters);
  addN("maternalSibling", f.maternalSiblings);
  if (parts.length === 0) return lang === "bm" ? "Tiada waris dimasukkan." : "No heirs entered.";
  return parts.join(", ");
}
