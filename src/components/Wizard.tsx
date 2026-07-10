"use client";

import { useState, useEffect, useRef } from "react";
import type { ReactNode } from "react";
import type { FaraidInput, FaraidResult } from "@/lib/faraid/types";
import { calculateFaraid } from "@/lib/faraid/engine";
import { computeNetEstate } from "@/lib/faraid/estate";
import type { EstateBreakdown } from "@/lib/faraid/estate";
import { useLang, t } from "@/lib/i18n";
import { estateBucket, rm } from "@/lib/format";
import Results from "./Results";
import { fieldVisibility, zeroHiddenFields, summariseHeirs } from "@/lib/faraid/visibility";
import { HEIR_HELP } from "@/lib/faraid/heirHelp";
import { SCENARIOS } from "@/lib/faraid/scenarios";
import { ScenarioBadge } from "@/components/ui/HeirAvatar";
import InfoTip from "./InfoTip";

// ── Shared style constants (module-level to avoid recreating each render) ──
// Modern Amanah token look: white surface, hairline olive-tint border,
// emerald focus ring, ≥44px touch height. Number-input behaviour is unchanged.
const inputCls =
  "w-full min-h-[44px] rounded-[var(--kf-radius-sm)] border border-[color-mix(in_srgb,var(--kf-olive)_28%,transparent)] bg-white px-3 py-2 text-sm text-[var(--kf-charcoal)] transition-colors focus:outline-none focus:border-[var(--kf-emerald)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--kf-emerald)_35%,transparent)]";
const labelCls = "block text-sm font-medium text-[var(--kf-charcoal)] mb-1";
const checkboxCls =
  "h-4 w-4 flex-shrink-0 accent-[var(--kf-emerald)] rounded border-[color-mix(in_srgb,var(--kf-olive)_35%,transparent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--kf-emerald)_35%,transparent)] mt-0.5";

// ── Gentle reveal wrapper for conditionally-shown field groups ──
// Groups only mount when the visibility flow decides they belong, so applying
// .kf-reveal on mount animates their appearance. Disappearing groups simply
// unmount (no exit animation). .kf-reveal is a no-op under prefers-reduced-motion.
function FieldReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`kf-reveal ${className}`.trim()}>{children}</div>;
}

// ── Module-level helper components (prevents unmount on parent re-render) ──
function NumField({
  label,
  value,
  onChange,
  max,
  help,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  max?: number;
  help?: string;
}) {
  return (
    <div>
      <label className={labelCls}>{label}{help && <InfoTip text={help} />}</label>
      <input
        type="number"
        min={0}
        max={max}
        step={1}
        value={value === 0 ? "" : value}
        onChange={(e) => onChange(Math.max(0, Math.floor(Number(e.target.value)) || 0))}
        placeholder="0"
        className={inputCls}
      />
    </div>
  );
}

function CheckField({
  label,
  sub,
  checked,
  onChange,
  help,
}: {
  label: string;
  sub?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  help?: string;
}) {
  return (
    <label className="flex items-start gap-3 py-2 cursor-pointer group">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className={checkboxCls}
      />
      <span>
        <span className="text-sm font-medium text-gray-700 group-hover:text-emerald-700 transition-colors">
          {label}{help && <InfoTip text={help} />}
        </span>
        {sub && <span className="block text-xs text-gray-400 mt-0.5">{sub}</span>}
      </span>
    </label>
  );
}

function RmInput({
  label,
  value,
  onChange,
  placeholder,
  help,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  placeholder?: string;
  help?: string;
}) {
  return (
    <div>
      <label className={labelCls}>{label}{help && <InfoTip text={help} />}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium pointer-events-none">
          RM
        </span>
        <input
          type="number"
          min={0}
          step={0.01}
          value={value === 0 ? "" : value}
          onChange={(e) => onChange(Math.max(0, parseFloat(e.target.value) || 0))}
          placeholder={placeholder ?? "0.00"}
          className={`${inputCls} pl-10`}
        />
      </div>
    </div>
  );
}

// ── Types ──────────────────────────────────────────────────────────────────
interface WizardState {
  // Step 1
  deceasedGender: "male" | "female";
  hasSpouse: boolean;
  wivesCount: number;
  // Step 2
  sons: number;
  daughters: number;
  grandsons: number;
  granddaughters: number;
  // Step 3
  father: boolean;
  mother: boolean;
  paternalGrandfather: boolean;
  paternalGrandmother: boolean;
  maternalGrandmother: boolean;
  // Step 4
  fullBrothers: number;
  fullSisters: number;
  paternalBrothers: number;
  paternalSisters: number;
  maternalSiblings: number;
  // Step 5
  estateRaw: number;
  useMalaysiaFull: boolean;
  funeral: number;
  debts: number;
  hartaSepencarian: boolean;
  hartaSepencarianAmount: number;
  spouseShareRatio: number;
  wasiyyah: number;
}

// Exported so the share-link decoder (page.tsx) can seed a full form from a
// partial, validated case without duplicating the field list.
export type { WizardState };

interface SavedCase {
  label: string;
  state: WizardState;
}

const DEFAULT_STATE: WizardState = {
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
  estateRaw: 0,
  useMalaysiaFull: false,
  funeral: 0,
  debts: 0,
  hartaSepencarian: false,
  hartaSepencarianAmount: 0,
  spouseShareRatio: 0.5,
  wasiyyah: 0,
};

const TOTAL_STEPS = 5;

// ── Main Wizard component ──────────────────────────────────────────────────
export default function Wizard({
  scenarioId,
  initialCase,
  autoCompute,
}: {
  scenarioId?: string;
  // A restored case from a shared link. Merges over DEFAULT_STATE like a
  // scenario prefill and stays fully editable afterwards.
  initialCase?: Partial<WizardState>;
  // When a case is restored from a link, compute immediately on mount so the
  // recipient lands on the results view.
  autoCompute?: boolean;
} = {}) {
  const { lang } = useLang();
  // Resolve the quick-start scenario once (if any). An unknown id is ignored.
  const scenario = scenarioId ? SCENARIOS.find((s) => s.id === scenarioId) ?? null : null;
  const [step, setStep] = useState(1);
  // Seed the form from a restored share-link case, else the scenario's prefill.
  // Either merges over DEFAULT_STATE and then flows through the same
  // zeroHiddenFields/visibility logic — no bypass — so every field stays fully
  // editable afterwards.
  const [form, setForm] = useState<WizardState>(() =>
    initialCase
      ? { ...DEFAULT_STATE, ...initialCase }
      : scenario
        ? { ...DEFAULT_STATE, ...scenario.prefill }
        : DEFAULT_STATE,
  );
  const [scenarioBannerDismissed, setScenarioBannerDismissed] = useState(false);
  const [result, setResult] = useState<FaraidResult | null>(null);
  const [breakdown, setBreakdown] = useState<EstateBreakdown | null>(null);
  const [calcInput, setCalcInput] = useState<FaraidInput | null>(null);
  const [optIn, setOptIn] = useState(false);
  const [savedCases, setSavedCases] = useState<SavedCase[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const [saveFlash, setSaveFlash] = useState(false);
  // Guards the one-shot auto-compute for a restored share-link case.
  const didAutoCompute = useRef(false);

  // Load saved cases from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem("kf-cases");
      if (raw) setSavedCases(JSON.parse(raw) as SavedCase[]);
    } catch {
      // ignore parse errors
    }
  }, []);

  const set = (partial: Partial<WizardState>) =>
    setForm((prev) => ({ ...prev, ...partial }));

  // Keep blocked heirs at 0 so the summary/result are clean (engine blocks them anyway).
  useEffect(() => {
    setForm((prev) => {
      const z = zeroHiddenFields(prev);
      // shallow-equal guard to avoid an update loop
      const changed = (Object.keys(z) as (keyof typeof z)[]).some(
        (k) => z[k] !== (prev as typeof z)[k],
      );
      return changed ? ({ ...prev, ...z } as WizardState) : prev;
    });
  }, [form]);
  const vis = fieldVisibility(form);

  // Step counter logic for skipped siblings step
  const visibleSteps = vis.siblingsStep ? 5 : 4;
  const displayStep = !vis.siblingsStep && step === 5 ? 4 : step;
  const zeroed = zeroHiddenFields(form);

  // Navigation helpers — skip siblings step when not needed
  const nextStep = () => setStep((s) => (s + 1 === 4 && !vis.siblingsStep ? 5 : s + 1));
  const prevStep = () => setStep((s) => (s - 1 === 4 && !vis.siblingsStep ? 3 : s - 1));

  // ── Build FaraidInput from form state ──
  const buildInput = (estate: number): FaraidInput => ({
    estate,
    deceasedGender: form.deceasedGender,
    hasSpouse: form.hasSpouse,
    wivesCount: form.wivesCount,
    sons: form.sons,
    daughters: form.daughters,
    grandsons: form.grandsons,
    granddaughters: form.granddaughters,
    father: form.father,
    mother: form.mother,
    paternalGrandfather: form.paternalGrandfather,
    paternalGrandmother: form.paternalGrandmother,
    maternalGrandmother: form.maternalGrandmother,
    fullBrothers: form.fullBrothers,
    fullSisters: form.fullSisters,
    paternalBrothers: form.paternalBrothers,
    paternalSisters: form.paternalSisters,
    maternalSiblings: form.maternalSiblings,
  });

  // ── Calculate ──
  const handleCalculate = () => {
    let estate = form.estateRaw;
    let bd: EstateBreakdown | null = null;

    if (form.useMalaysiaFull) {
      bd = computeNetEstate({
        gross: form.estateRaw,
        funeral: form.funeral || undefined,
        debts: form.debts || undefined,
        hartaSepencarian: form.hartaSepencarian,
        hartaSepencarianAmount: form.hartaSepencarianAmount || undefined,
        spouseShareRatio: form.spouseShareRatio,
        wasiyyah: form.wasiyyah || undefined,
      });
      estate = bd.netFaraid;
    }

    const builtInput = buildInput(estate);
    const res = calculateFaraid(builtInput);
    setBreakdown(bd);
    setResult(res);
    setCalcInput(builtInput);

    // Fire-and-forget analytics if user opted in
    if (optIn) {
      const payload = {
        heirs: [
          ...(form.hasSpouse
            ? [
                {
                  key: form.deceasedGender === "female" ? "husband" : "wife",
                  count: form.deceasedGender === "male" ? form.wivesCount : 1,
                },
              ]
            : []),
          ...(form.sons > 0 ? [{ key: "son", count: form.sons }] : []),
          ...(form.daughters > 0 ? [{ key: "daughter", count: form.daughters }] : []),
          ...(form.grandsons > 0 ? [{ key: "grandson", count: form.grandsons }] : []),
          ...(form.granddaughters > 0
            ? [{ key: "granddaughter", count: form.granddaughters }]
            : []),
          ...(form.father ? [{ key: "father", count: 1 }] : []),
          ...(form.mother ? [{ key: "mother", count: 1 }] : []),
          ...(form.paternalGrandfather
            ? [{ key: "paternalGrandfather", count: 1 }]
            : []),
          ...(form.paternalGrandmother
            ? [{ key: "paternalGrandmother", count: 1 }]
            : []),
          ...(form.maternalGrandmother
            ? [{ key: "maternalGrandmother", count: 1 }]
            : []),
          ...(form.fullBrothers > 0
            ? [{ key: "fullBrother", count: form.fullBrothers }]
            : []),
          ...(form.fullSisters > 0
            ? [{ key: "fullSister", count: form.fullSisters }]
            : []),
          ...(form.paternalBrothers > 0
            ? [{ key: "paternalBrother", count: form.paternalBrothers }]
            : []),
          ...(form.paternalSisters > 0
            ? [{ key: "paternalSister", count: form.paternalSisters }]
            : []),
          ...(form.maternalSiblings > 0
            ? [{ key: "maternalSibling", count: form.maternalSiblings }]
            : []),
        ],
        shareKeys: res.shares.map((s) => s.key),
        estateBucket: estateBucket(form.estateRaw),
        usedHartaSepencarian: form.useMalaysiaFull && form.hartaSepencarian,
        usedWasiyyah: form.useMalaysiaFull && form.wasiyyah > 0,
        usedDebts: form.useMalaysiaFull && form.debts > 0,
        awl: res.awlApplied,
        radd: res.raddApplied,
        lang,
      };
      fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch(() => {});
    }
  };

  // Restored share-link case: compute once on mount so the recipient lands on
  // the results view. Runs after the seeded form is in place.
  useEffect(() => {
    if (autoCompute && !didAutoCompute.current) {
      didAutoCompute.current = true;
      handleCalculate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoCompute]);

  // ── Save / Load ──
  const handleSave = () => {
    try {
      const genderLabel =
        form.deceasedGender === "male"
          ? t(lang, "Lelaki", "Male")
          : t(lang, "Perempuan", "Female");
      const estateLabel =
        form.estateRaw > 0 ? ` — ${rm(form.estateRaw)}` : "";
      const label = `${genderLabel}${estateLabel}`;
      const updated: SavedCase[] = [...savedCases, { label, state: form }];
      localStorage.setItem("kf-cases", JSON.stringify(updated));
      setSavedCases(updated);
      setSaveFlash(true);
      setTimeout(() => setSaveFlash(false), 2000);
    } catch {
      // ignore storage errors
    }
  };

  const handleDeleteCase = (idx: number) => {
    try {
      const updated = savedCases.filter((_, i) => i !== idx);
      localStorage.setItem("kf-cases", JSON.stringify(updated));
      setSavedCases(updated);
    } catch {
      // ignore
    }
  };

  const handleLoadCase = (c: SavedCase) => {
    setForm(c.state);
    setResult(null);
    setBreakdown(null);
    setStep(1);
    setShowSaved(false);
    setScenarioBannerDismissed(true);
  };

  const handleReset = () => {
    setForm(DEFAULT_STATE);
    setResult(null);
    setBreakdown(null);
    setStep(1);
    setOptIn(false);
    setScenarioBannerDismissed(true);
  };

  // ── Show Results when calculation is done ──
  if (result) {
    return (
      <Results
        result={result}
        breakdown={breakdown}
        input={calcInput}
        shareCase={form}
        onReset={handleReset}
      />
    );
  }

  // ── Step metadata ──
  const stepTitles = [
    t(lang, "Maklumat Si Mati", "Deceased Details"),
    t(lang, "Anak & Cucu", "Children & Grandchildren"),
    t(lang, "Ibu Bapa & Datuk Nenek", "Parents & Grandparents"),
    t(lang, "Adik-beradik", "Siblings"),
    t(lang, "Harta", "Estate"),
  ];

  return (
    <div className="min-h-screen bg-[var(--kf-ivory)]">
      <div className="max-w-lg mx-auto px-4 py-6 pb-24">
        {/* ── App header ── (language toggle lives in the top nav) */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-emerald-800 tracking-tight">
            KiraFaraid
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t(lang, "Pengiraan Faraid Islam Malaysia", "Malaysian Islamic Inheritance Calculator")}
          </p>
        </div>

        {/* ── Scenario prefill banner ── */}
        {scenario && !scenarioBannerDismissed && (
          <FieldReveal className="mb-5">
            <div className="flex items-start gap-3 rounded-[var(--kf-radius-sm)] bg-[var(--kf-sand)] border border-[color-mix(in_srgb,var(--kf-gold)_45%,transparent)] px-4 py-3">
              <ScenarioBadge kind={scenario.icon} className="mt-0.5" />
              <p className="flex-1 text-sm text-[var(--kf-charcoal)] leading-relaxed">
                <span className="font-semibold">{t(lang, "Senario", "Scenario")}: </span>
                {t(lang, scenario.titleBm, scenario.titleEn)}
                {" — "}
                <span className="text-[var(--kf-olive)]">
                  {t(lang, "anda boleh ubah mana-mana maklumat.", "you can edit any of the details.")}
                </span>
              </p>
              <button
                type="button"
                onClick={() => setScenarioBannerDismissed(true)}
                aria-label={t(lang, "Tutup", "Dismiss")}
                className="kf-touch flex-shrink-0 -mr-2 -mt-1 flex items-center justify-center rounded-full text-[var(--kf-olive)] hover:text-[var(--kf-charcoal)] transition-colors text-lg leading-none"
              >
                ×
              </button>
            </div>
          </FieldReveal>
        )}

        {/* ── Progress ── */}
        <div className="mb-5">
          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-[var(--kf-olive)]">
              {t(lang, `Langkah ${displayStep} daripada ${visibleSteps}`, `Step ${displayStep} of ${visibleSteps}`)}
            </span>
            <span className="font-semibold text-[var(--kf-emerald)]">
              {stepTitles[step - 1]}
            </span>
          </div>
          <div className="flex gap-1.5" role="presentation">
            {Array.from({ length: visibleSteps }).map((_, i) => (
              <span
                key={i}
                className="h-1.5 flex-1 rounded-full transition-colors duration-300 ease-out"
                style={{
                  backgroundColor:
                    i < displayStep
                      ? "var(--kf-emerald)"
                      : "color-mix(in srgb, var(--kf-olive) 25%, transparent)",
                }}
              />
            ))}
          </div>
        </div>

        {/* ── Step card ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-4">
          <div className="px-5 pt-5 pb-1 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-800 mb-4">
              {stepTitles[step - 1]}
            </h2>
          </div>

          <div className="px-5 py-5">
            {/* ── Step 1: Maklumat Si Mati ── */}
            {step === 1 && (
              <div className="space-y-5">
                {/* Gender radio */}
                <div>
                  <p className={labelCls}>
                    {t(lang, "Jantina si mati", "Deceased gender")}
                  </p>
                  <div className="flex gap-3 mt-1">
                    {(["male", "female"] as const).map((g) => {
                      const selected = form.deceasedGender === g;
                      return (
                        <label
                          key={g}
                          className={`flex-1 flex items-center gap-2.5 rounded-xl border-2 px-4 py-3 cursor-pointer transition-colors ${
                            selected
                              ? "border-emerald-500 bg-emerald-50"
                              : "border-gray-200 hover:border-emerald-200"
                          }`}
                        >
                          <input
                            type="radio"
                            name="gender"
                            value={g}
                            checked={selected}
                            onChange={() => set({ deceasedGender: g })}
                            className="sr-only"
                          />
                          <span
                            className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${
                              selected ? "border-emerald-500" : "border-gray-300"
                            }`}
                          >
                            {selected && (
                              <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            )}
                          </span>
                          <span
                            className={`text-sm font-medium ${
                              selected ? "text-emerald-700" : "text-gray-700"
                            }`}
                          >
                            {g === "male"
                              ? t(lang, "Lelaki", "Male")
                              : t(lang, "Perempuan", "Female")}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Spouse */}
                <CheckField
                  label={t(lang, "Ada pasangan yang masih hidup?", "Is there a surviving spouse?")}
                  checked={form.hasSpouse}
                  onChange={(v) => set({ hasSpouse: v })}
                />

                {/* Wives count — only for male deceased with spouse */}
                {form.hasSpouse && form.deceasedGender === "male" && (
                  <FieldReveal className="pl-7 space-y-1.5">
                    <label className={labelCls}>
                      {t(lang, "Bilangan isteri (1–4)", "Number of wives (1–4)")}
                    </label>
                    <select
                      value={form.wivesCount}
                      onChange={(e) =>
                        set({ wivesCount: parseInt(e.target.value) })
                      }
                      className={inputCls}
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-400">
                      {t(
                        lang,
                        "Semua isteri berkongsi satu bahagian yang sama rata.",
                        "All wives share one portion equally."
                      )}
                    </p>
                  </FieldReveal>
                )}
              </div>
            )}

            {/* ── Step 2: Anak & Cucu ── */}
            {step === 2 && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <NumField
                    label={t(lang, "Anak lelaki", "Sons")}
                    value={form.sons}
                    onChange={(v) => set({ sons: v })}
                    help={t(
                      lang,
                      "Anak lelaki si mati. Anak lelaki menghalang cucu dan adik-beradik daripada mewarisi.",
                      "Sons of the deceased. A son blocks grandchildren and siblings from inheriting."
                    )}
                  />
                  <NumField
                    label={t(lang, "Anak perempuan", "Daughters")}
                    value={form.daughters}
                    onChange={(v) => set({ daughters: v })}
                    help={t(
                      lang,
                      "Anak perempuan si mati.",
                      "Daughters of the deceased."
                    )}
                  />
                </div>

                {vis.grandchildren && (
                  <FieldReveal className="rounded-xl bg-gray-50 border border-gray-100 p-4 space-y-3">
                    <p className="text-xs text-gray-500 font-medium">
                      {t(
                        lang,
                        "Cucu (anak kepada anak lelaki) — terhijab oleh anak lelaki",
                        "Grandchildren (through son) — blocked if a son survives"
                      )}
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <NumField
                        label={t(lang, "Cucu lelaki", "Grandsons")}
                        value={form.grandsons}
                        onChange={(v) => set({ grandsons: v })}
                        help={t(lang, HEIR_HELP.grandsons.bm, HEIR_HELP.grandsons.en)}
                      />
                      <NumField
                        label={t(lang, "Cucu perempuan", "Granddaughters")}
                        value={form.granddaughters}
                        onChange={(v) => set({ granddaughters: v })}
                        help={t(lang, HEIR_HELP.granddaughters.bm, HEIR_HELP.granddaughters.en)}
                      />
                    </div>
                  </FieldReveal>
                )}
              </div>
            )}

            {/* ── Step 3: Ibu Bapa & Datuk Nenek ── */}
            {step === 3 && (
              <div className="divide-y divide-gray-50">
                <div className="pb-3">
                  <CheckField
                    label={t(lang, "Bapa", "Father")}
                    checked={form.father}
                    onChange={(v) => set({ father: v })}
                  />
                  <CheckField
                    label={t(lang, "Ibu", "Mother")}
                    checked={form.mother}
                    onChange={(v) => set({ mother: v })}
                  />
                </div>

                <div className="pt-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    {t(lang, "Datuk & Nenek", "Grandparents")}
                  </p>
                  {vis.grandfather && (
                    <FieldReveal>
                      <CheckField
                        label={t(lang, "Datuk (sebelah bapa)", "Paternal grandfather")}
                        sub={t(lang, "Terhijab oleh bapa", "Blocked by father")}
                        checked={form.paternalGrandfather}
                        onChange={(v) => set({ paternalGrandfather: v })}
                        help={t(lang, HEIR_HELP.paternalGrandfather.bm, HEIR_HELP.paternalGrandfather.en)}
                      />
                    </FieldReveal>
                  )}
                  {vis.paternalGrandmother && (
                    <FieldReveal>
                      <CheckField
                        label={t(lang, "Nenek (sebelah bapa)", "Paternal grandmother")}
                        sub={t(lang, "Terhijab oleh bapa atau ibu", "Blocked by father or mother")}
                        checked={form.paternalGrandmother}
                        onChange={(v) => set({ paternalGrandmother: v })}
                        help={t(lang, HEIR_HELP.paternalGrandmother.bm, HEIR_HELP.paternalGrandmother.en)}
                      />
                    </FieldReveal>
                  )}
                  {vis.maternalGrandmother && (
                    <FieldReveal>
                      <CheckField
                        label={t(lang, "Nenek (sebelah ibu)", "Maternal grandmother")}
                        sub={t(lang, "Terhijab oleh ibu", "Blocked by mother")}
                        checked={form.maternalGrandmother}
                        onChange={(v) => set({ maternalGrandmother: v })}
                        help={t(lang, HEIR_HELP.maternalGrandmother.bm, HEIR_HELP.maternalGrandmother.en)}
                      />
                    </FieldReveal>
                  )}
                </div>
              </div>
            )}

            {/* ── Step 4: Adik-beradik ── */}
            {step === 4 && (
              <div className="space-y-5">
                {vis.agnaticSiblings && (
                  <FieldReveal className="space-y-5">
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                        {t(lang, "Seibu sebapa (penuh)", "Full siblings")}
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <NumField
                          label={t(lang, "Saudara lelaki", "Full brothers")}
                          value={form.fullBrothers}
                          onChange={(v) => set({ fullBrothers: v })}
                          help={t(lang, HEIR_HELP.fullBrothers.bm, HEIR_HELP.fullBrothers.en)}
                        />
                        <NumField
                          label={t(lang, "Saudara perempuan", "Full sisters")}
                          value={form.fullSisters}
                          onChange={(v) => set({ fullSisters: v })}
                          help={t(lang, HEIR_HELP.fullSisters.bm, HEIR_HELP.fullSisters.en)}
                        />
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                        {t(lang, "Sebapa sahaja (kandung)", "Paternal half-siblings")}
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <NumField
                          label={t(lang, "Saudara lelaki", "Paternal brothers")}
                          value={form.paternalBrothers}
                          onChange={(v) => set({ paternalBrothers: v })}
                          help={t(lang, HEIR_HELP.paternalBrothers.bm, HEIR_HELP.paternalBrothers.en)}
                        />
                        <NumField
                          label={t(lang, "Saudara perempuan", "Paternal sisters")}
                          value={form.paternalSisters}
                          onChange={(v) => set({ paternalSisters: v })}
                          help={t(lang, HEIR_HELP.paternalSisters.bm, HEIR_HELP.paternalSisters.en)}
                        />
                      </div>
                    </div>
                  </FieldReveal>
                )}

                {vis.maternalSiblings && (
                  <FieldReveal>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                      {t(lang, "Seibu sahaja (uterine)", "Maternal half-siblings")}
                    </p>
                    <NumField
                      label={t(
                        lang,
                        "Bilangan saudara seibu (lelaki & perempuan)",
                        "Maternal siblings (brothers & sisters)"
                      )}
                      value={form.maternalSiblings}
                      onChange={(v) => set({ maternalSiblings: v })}
                      help={t(lang, HEIR_HELP.maternalSiblings.bm, HEIR_HELP.maternalSiblings.en)}
                    />
                    <p className="text-xs text-gray-400 mt-1.5">
                      {t(
                        lang,
                        "Saudara seibu lelaki dan perempuan berkongsi sama rata.",
                        "Maternal brothers and sisters share equally."
                      )}
                    </p>
                  </FieldReveal>
                )}
              </div>
            )}

            {/* ── Step 5: Harta ── */}
            {step === 5 && (
              <div className="space-y-5">
                <RmInput
                  label={t(lang, "Nilai harta (RM)", "Estate value (RM)")}
                  value={form.estateRaw}
                  onChange={(v) => set({ estateRaw: v })}
                  placeholder="0.00"
                />

                {/* Mod Malaysia Penuh toggle */}
                <div className="rounded-xl border border-teal-200 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => set({ useMalaysiaFull: !form.useMalaysiaFull })}
                    className="w-full flex items-center justify-between px-4 py-3 bg-teal-50 hover:bg-teal-100 transition-colors text-left"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-teal-800">
                        {t(lang, "Mod Malaysia Penuh", "Full Malaysia Mode")}
                      </p>
                      <p className="text-xs text-teal-600 mt-0.5">
                        {t(
                          lang,
                          "Kira jenazah, hutang, harta sepencarian & wasiat",
                          "Include funeral, debts, harta sepencarian & wasiyyah"
                        )}
                      </p>
                    </div>
                    {/* Toggle pill */}
                    <div
                      className={`ml-4 flex-shrink-0 relative w-10 h-6 rounded-full transition-colors ${
                        form.useMalaysiaFull ? "bg-teal-500" : "bg-gray-300"
                      }`}
                    >
                      <span
                        className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                          form.useMalaysiaFull ? "translate-x-5" : "translate-x-1"
                        }`}
                      />
                    </div>
                  </button>

                  {form.useMalaysiaFull && (
                    <FieldReveal className="px-4 pb-5 pt-4 border-t border-teal-100 bg-white space-y-4">
                      <RmInput
                        label={t(lang, "Pengurusan jenazah (RM)", "Funeral expenses (RM)")}
                        value={form.funeral}
                        onChange={(v) => set({ funeral: v })}
                      />

                      <RmInput
                        label={t(lang, "Hutang (RM)", "Debts (RM)")}
                        value={form.debts}
                        onChange={(v) => set({ debts: v })}
                      />

                      {/* Harta Sepencarian */}
                      <div className="rounded-lg bg-teal-50 border border-teal-100 p-3 space-y-3">
                        <CheckField
                          label={t(
                            lang,
                            "Ada harta sepencarian (harta yang diperoleh bersama semasa berkahwin)?",
                            "Is there harta sepencarian (jointly-acquired marital property)?"
                          )}
                          checked={form.hartaSepencarian}
                          onChange={(v) => set({ hartaSepencarian: v })}
                          help={t(lang, HEIR_HELP.hartaSepencarian.bm, HEIR_HELP.hartaSepencarian.en)}
                        />
                        {form.hartaSepencarian && (
                          <FieldReveal className="space-y-3">
                            <RmInput
                              label={t(
                                lang,
                                "Nilai harta bersama (RM) — biarkan kosong untuk guna harta selepas tolak hutang",
                                "Joint property value (RM) — leave blank to use post-debt estate"
                              )}
                              value={form.hartaSepencarianAmount}
                              onChange={(v) => set({ hartaSepencarianAmount: v })}
                            />
                            <div>
                              <label className={labelCls}>
                                {t(
                                  lang,
                                  "Nisbah bahagian pasangan yang masih hidup (lalai: 0.5 = 50%)",
                                  "Surviving spouse's share ratio (default: 0.5 = 50%)"
                                )}
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={1}
                                step={0.05}
                                value={form.spouseShareRatio}
                                onChange={(e) =>
                                  set({
                                    spouseShareRatio: Math.min(
                                      1,
                                      Math.max(0, parseFloat(e.target.value) || 0.5)
                                    ),
                                  })
                                }
                                className={inputCls}
                              />
                            </div>
                          </FieldReveal>
                        )}
                      </div>

                      {/* Wasiyyah */}
                      <RmInput
                        label={t(
                          lang,
                          "Wasiat / Wasiyyah (RM) — auto-had kepada 1/3",
                          "Wasiyyah / Bequest (RM) — auto-capped at 1/3"
                        )}
                        value={form.wasiyyah}
                        onChange={(v) => set({ wasiyyah: v })}
                        help={t(lang, HEIR_HELP.wasiyyah.bm, HEIR_HELP.wasiyyah.en)}
                      />

                      {/* Live breakdown preview */}
                      {form.estateRaw > 0 && (
                        <FieldReveal className="rounded-lg bg-teal-50 border border-teal-100 p-3">
                          <p className="text-xs font-semibold text-teal-700 mb-2">
                            {t(lang, "Pratonton pengiraan", "Calculation preview")}
                          </p>
                          {(() => {
                            const preview = computeNetEstate({
                              gross: form.estateRaw,
                              funeral: form.funeral || undefined,
                              debts: form.debts || undefined,
                              hartaSepencarian: form.hartaSepencarian,
                              hartaSepencarianAmount:
                                form.hartaSepencarianAmount || undefined,
                              spouseShareRatio: form.spouseShareRatio,
                              wasiyyah: form.wasiyyah || undefined,
                            });
                            return (
                              <div className="space-y-1">
                                {preview.steps.map((s, i) => (
                                  <div
                                    key={i}
                                    className={`flex justify-between text-xs ${
                                      i === preview.steps.length - 1
                                        ? "font-bold text-teal-800 pt-1 border-t border-teal-200 mt-1"
                                        : "text-gray-600"
                                    }`}
                                  >
                                    <span>{s.label}</span>
                                    <span className={s.amount < 0 ? "text-red-500" : ""}>
                                      {rm(s.amount)}
                                    </span>
                                  </div>
                                ))}
                                {preview.wasiyyahCapped && (
                                  <p className="text-xs text-amber-600 pt-1">
                                    ⚠{" "}
                                    {t(
                                      lang,
                                      "Wasiat dihadkan kepada 1/3.",
                                      "Bequest capped at 1/3."
                                    )}
                                  </p>
                                )}
                              </div>
                            );
                          })()}
                        </FieldReveal>
                      )}
                    </FieldReveal>
                  )}
                </div>

                {/* Analytics opt-in */}
                <label className="flex items-start gap-3 rounded-xl bg-gray-50 border border-gray-100 p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={optIn}
                    onChange={(e) => setOptIn(e.target.checked)}
                    className={checkboxCls}
                  />
                  <span className="text-xs text-gray-500 leading-relaxed">
                    {t(
                      lang,
                      "Sumbang data tanpa nama untuk menambah baik aplikasi ini (tiada nilai harta atau nama peribadi yang dikongsi)",
                      "Share anonymous data to help improve this app (no estate value or personal names will be shared)"
                    )}
                  </span>
                </label>
              </div>
            )}
          </div>
        </div>

        {/* ── Semakan Waris summary (step 5 only) ── */}
        {step === 5 && (
          <div className="kf-card-sand mb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--kf-emerald-deep)]">
              {t(lang, "Semakan Waris", "Heir review")}
            </p>
            <hr className="kf-divider-gold" style={{ margin: "0.75rem 0" }} />
            <p className="text-sm leading-relaxed text-[var(--kf-charcoal)]">
              {summariseHeirs(zeroed, lang)}
            </p>
          </div>
        )}

        {/* ── Navigation buttons ── */}
        <div
          className="sticky bottom-0 -mx-4 px-4 mb-4 flex gap-3 backdrop-blur border-t border-[color-mix(in_srgb,var(--kf-olive)_20%,transparent)]"
          style={{
            backgroundColor: "color-mix(in srgb, var(--kf-white) 92%, transparent)",
            paddingTop: "0.75rem",
            paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))",
            boxShadow: "0 -2px 12px rgb(23 32 27 / 0.06)",
          }}
        >
          {step > 1 && (
            <button
              onClick={prevStep}
              className="kf-touch kf-focus flex-1 py-3 rounded-[var(--kf-radius-sm)] border border-[color-mix(in_srgb,var(--kf-olive)_28%,transparent)] text-[var(--kf-olive)] font-semibold text-sm hover:bg-[color-mix(in_srgb,var(--kf-olive)_10%,transparent)] transition-colors"
            >
              ← {t(lang, "Kembali", "Back")}
            </button>
          )}

          {step < TOTAL_STEPS ? (
            <button
              onClick={nextStep}
              className="kf-touch kf-focus flex-1 py-3 rounded-[var(--kf-radius-sm)] bg-[var(--kf-emerald)] hover:bg-[var(--kf-emerald-deep)] text-white font-semibold text-sm transition-colors"
            >
              {t(lang, "Seterusnya", "Next")} →
            </button>
          ) : (
            <button
              onClick={handleCalculate}
              disabled={form.estateRaw <= 0}
              className="kf-touch kf-focus flex-1 py-3 rounded-[var(--kf-radius-sm)] font-semibold text-sm transition-colors disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 bg-[var(--kf-emerald)] hover:bg-[var(--kf-emerald-deep)] text-white"
            >
              {t(lang, "Kira Faraid", "Calculate")}
            </button>
          )}
        </div>

        {/* ── Save & Saved Cases ── */}
        <div className="space-y-3">
          <button
            onClick={handleSave}
            className={`w-full py-2.5 rounded-xl border text-sm font-medium transition-colors ${
              saveFlash
                ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            }`}
          >
            {saveFlash
              ? t(lang, "✓ Kes disimpan!", "✓ Case saved!")
              : t(lang, "Simpan kes ini", "Save this case")}
          </button>

          {savedCases.length > 0 && (
            <div className="rounded-xl border border-gray-100 bg-white overflow-hidden">
              <button
                onClick={() => setShowSaved((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-gray-50 transition-colors"
              >
                <span className="font-medium text-gray-700">
                  {t(
                    lang,
                    `Kes tersimpan (${savedCases.length})`,
                    `Saved cases (${savedCases.length})`
                  )}
                </span>
                <span className="text-gray-400 text-xs">
                  {showSaved ? "▲" : "▼"}
                </span>
              </button>

              {showSaved && (
                <div className="border-t border-gray-100 divide-y divide-gray-50">
                  {savedCases.map((c, i) => (
                    <div key={i} className="flex items-center gap-2 px-4 py-2.5">
                      <button
                        onClick={() => handleLoadCase(c)}
                        className="flex-1 text-left text-sm text-gray-700 hover:text-emerald-700 transition-colors"
                      >
                        {c.label || t(lang, "(kes tanpa label)", "(unlabelled case)")}
                      </button>
                      <button
                        onClick={() => handleDeleteCase(i)}
                        className="text-gray-300 hover:text-red-500 transition-colors px-1 text-base leading-none"
                        aria-label={t(lang, "Padam", "Delete")}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
