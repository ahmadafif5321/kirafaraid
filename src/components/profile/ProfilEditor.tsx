"use client";

import { useState, useTransition } from "react";
import {
  saveProfileAction,
  addAssetAction,
  deleteAssetAction,
  saveHeirsAction,
} from "@/lib/account/profileActions";
import type { Profile, Asset, AssetKind, Heir } from "@/lib/account/types";
import type { EstateBreakdown } from "@/lib/faraid/estate";
import { HEIR_LABELS } from "@/lib/faraid/explain";
import { useLang } from "@/lib/i18n";
import { rm } from "@/lib/format";

// ── Style constants (match Wizard.tsx) ────────────────────────────────────
const inputCls =
  "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white";
const labelCls = "block text-sm font-medium text-gray-700 mb-1";

// ── AssetKind BM labels ───────────────────────────────────────────────────
const ASSET_KIND_LABELS: Record<AssetKind, string> = {
  hartanah: "Hartanah",
  tunai: "Tunai",
  akaun: "Akaun bank",
  saham: "Saham/ASB",
  kenderaan: "Kenderaan",
  perniagaan: "Perniagaan",
  lain: "Lain-lain",
};

const ASSET_KINDS = Object.keys(ASSET_KIND_LABELS) as AssetKind[];

// Baitulmal is a system-generated heir, not user-selectable
const HEIR_RELATION_KEYS = Object.keys(HEIR_LABELS).filter(
  (k) => k !== "baitulmal"
);

// ── Props ─────────────────────────────────────────────────────────────────
interface ProfilEditorProps {
  initial: {
    profile: Profile;
    assets: Asset[];
    heirs: Heir[];
    breakdown: EstateBreakdown;
  };
}

export default function ProfilEditor({ initial }: ProfilEditorProps) {
  const { lang } = useLang();

  // ── Card A: Maklumat Si Mati ──────────────────────────────────────────
  const [ownerName, setOwnerName] = useState(initial.profile.ownerName ?? "");
  const [ownerIc, setOwnerIc] = useState(initial.profile.ownerIc ?? "");
  const [maritalStatus, setMaritalStatus] = useState(
    initial.profile.maritalStatus ?? ""
  );
  const [deceased, setDeceased] = useState(initial.profile.deceased ?? false);
  const [dateOfDeath, setDateOfDeath] = useState(
    initial.profile.dateOfDeath ?? ""
  );
  const [profileSaved, setProfileSaved] = useState(false);
  const [profilePending, startProfileTransition] = useTransition();

  const handleSaveProfile = () => {
    startProfileTransition(async () => {
      await saveProfileAction({
        ownerName: ownerName || undefined,
        ownerIc: ownerIc || undefined,
        deceased,
        dateOfDeath: deceased && dateOfDeath ? dateOfDeath : null,
        maritalStatus: maritalStatus || undefined,
      });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    });
  };

  // ── Card B: Senarai Harta ─────────────────────────────────────────────
  const [newKind, setNewKind] = useState<AssetKind>("hartanah");
  const [newLabel, setNewLabel] = useState("");
  const [newValue, setNewValue] = useState("");
  const [newIsJoint, setNewIsJoint] = useState(false);
  const [newIsLiability, setNewIsLiability] = useState(false);
  const [assetPending, startAssetTransition] = useTransition();

  const handleAddAsset = () => {
    const val = parseFloat(newValue);
    if (!val || val <= 0) return;
    startAssetTransition(async () => {
      await addAssetAction({
        kind: newKind,
        label: newLabel || undefined,
        value: val,
        isJoint: newIsJoint || undefined,
        isLiability: newIsLiability || undefined,
      });
      window.location.reload();
    });
  };

  const handleDeleteAsset = (id: number) => {
    startAssetTransition(async () => {
      await deleteAssetAction(id);
      window.location.reload();
    });
  };

  // ── Card C: Waris ─────────────────────────────────────────────────────
  const [heirRows, setHeirRows] = useState<{ relation: string; name: string }[]>(
    initial.heirs.length > 0
      ? initial.heirs.map((h) => ({ relation: h.relation, name: h.name ?? "" }))
      : [{ relation: "son", name: "" }]
  );
  const [heirSaved, setHeirSaved] = useState(false);
  const [heirPending, startHeirTransition] = useTransition();

  const handleSaveHeirs = () => {
    startHeirTransition(async () => {
      const heirs: Heir[] = heirRows
        .filter((r) => r.relation)
        .map((r, i) => ({
          relation: r.relation,
          name: r.name || undefined,
          position: i + 1,
        }));
      await saveHeirsAction(heirs);
      setHeirSaved(true);
      setTimeout(() => setHeirSaved(false), 2500);
    });
  };

  return (
    <div className="space-y-4">
      {/* ── Card A: Maklumat Si Mati ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 pt-5 pb-3 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">
            Maklumat Si Mati
          </h2>
        </div>
        <div className="px-5 py-5 space-y-4">
          <div>
            <label className={labelCls}>Nama si mati</label>
            <input
              type="text"
              className={inputCls}
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Nama penuh"
            />
          </div>

          <div>
            <label className={labelCls}>No. Kad Pengenalan</label>
            <input
              type="text"
              autoComplete="off"
              className={inputCls}
              value={ownerIc}
              onChange={(e) => setOwnerIc(e.target.value)}
              placeholder="No. KP disulitkan"
            />
            <p className="text-xs text-gray-400 mt-1">
              Disimpan tersulitkan. Tidak ditunjukkan dalam sebarang URL.
            </p>
          </div>

          <div>
            <label className={labelCls}>Status perkahwinan</label>
            <select
              className={inputCls}
              value={maritalStatus}
              onChange={(e) => setMaritalStatus(e.target.value)}
            >
              <option value="">— Pilih —</option>
              <option value="Berkahwin">Berkahwin</option>
              <option value="Bujang">Bujang</option>
              <option value="Balu">Balu</option>
              <option value="Duda">Duda</option>
            </select>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
              checked={deceased}
              onChange={(e) => setDeceased(e.target.checked)}
            />
            <span className="text-sm font-medium text-gray-700">
              Si mati telah meninggal dunia
            </span>
          </label>

          {deceased && (
            <div>
              <label className={labelCls}>Tarikh kematian</label>
              <input
                type="date"
                className={inputCls}
                value={dateOfDeath ?? ""}
                onChange={(e) => setDateOfDeath(e.target.value)}
              />
            </div>
          )}

          <button
            onClick={handleSaveProfile}
            disabled={profilePending}
            className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-colors disabled:opacity-60 ${
              profileSaved
                ? "bg-emerald-50 border border-emerald-500 text-emerald-700"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            }`}
          >
            {profilePending
              ? "Menyimpan..."
              : profileSaved
              ? "✓ Disimpan!"
              : "Simpan"}
          </button>
        </div>
      </div>

      {/* ── Card B: Senarai Harta ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 pt-5 pb-3 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">
            Senarai Harta
          </h2>
        </div>
        <div className="px-5 py-5 space-y-4">
          {/* Asset list */}
          {initial.assets.length === 0 ? (
            <p className="text-sm text-gray-400 italic">
              Tiada harta direkodkan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-gray-500 border-b border-gray-100">
                    <th className="text-left pb-2 font-medium pr-3">Jenis</th>
                    <th className="text-left pb-2 font-medium pr-3">Label</th>
                    <th className="text-right pb-2 font-medium pr-3">Nilai</th>
                    <th className="text-left pb-2 font-medium">Nota</th>
                    <th className="pb-2 w-6" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {initial.assets.map((a) => (
                    <tr key={a.id} className="align-middle">
                      <td className="py-2 pr-3 text-gray-700 whitespace-nowrap">
                        {ASSET_KIND_LABELS[a.kind]}
                      </td>
                      <td className="py-2 pr-3 text-gray-500 max-w-[120px] truncate">
                        {a.label ?? "—"}
                      </td>
                      <td className="py-2 pr-3 text-right font-medium text-gray-800 whitespace-nowrap">
                        {rm(a.value)}
                      </td>
                      <td className="py-2">
                        <span className="flex gap-1 flex-wrap">
                          {a.isJoint && (
                            <span className="inline-block px-1.5 py-0.5 rounded-full text-xs bg-teal-100 text-teal-700 font-medium whitespace-nowrap">
                              Sepencarian
                            </span>
                          )}
                          {a.isLiability && (
                            <span className="inline-block px-1.5 py-0.5 rounded-full text-xs bg-red-100 text-red-600 font-medium whitespace-nowrap">
                              Hutang
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="py-2 pl-2">
                        <button
                          disabled={assetPending}
                          onClick={() =>
                            a.id !== undefined && handleDeleteAsset(a.id)
                          }
                          className="text-gray-300 hover:text-red-500 transition-colors text-lg leading-none disabled:opacity-40"
                          aria-label="Padam harta"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Add asset form */}
          <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 space-y-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Tambah harta
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Jenis</label>
                <select
                  className={inputCls}
                  value={newKind}
                  onChange={(e) => setNewKind(e.target.value as AssetKind)}
                >
                  {ASSET_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {ASSET_KIND_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Label (pilihan)</label>
                <input
                  type="text"
                  className={inputCls}
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="cth. Rumah Taman X"
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>Nilai (RM)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium pointer-events-none">
                  RM
                </span>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  className={`${inputCls} pl-10`}
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>
            <div className="flex gap-5">
              <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
                <input
                  type="checkbox"
                  className="h-4 w-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                  checked={newIsJoint}
                  onChange={(e) => setNewIsJoint(e.target.checked)}
                />
                Harta sepencarian
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
                <input
                  type="checkbox"
                  className="h-4 w-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                  checked={newIsLiability}
                  onChange={(e) => setNewIsLiability(e.target.checked)}
                />
                Hutang
              </label>
            </div>
            <button
              onClick={handleAddAsset}
              disabled={assetPending || !newValue || parseFloat(newValue) <= 0}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {assetPending ? "Menambah..." : "+ Tambah"}
            </button>
          </div>
        </div>
      </div>

      {/* ── Card C: Waris ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 pt-5 pb-3 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">Waris (nama)</h2>
        </div>
        <div className="px-5 py-5 space-y-3">
          {heirRows.map((row, i) => (
            <div key={i} className="flex gap-2 items-center">
              <select
                className={`${inputCls} flex-1 min-w-0`}
                value={row.relation}
                onChange={(e) =>
                  setHeirRows((prev) =>
                    prev.map((r, j) =>
                      j === i ? { ...r, relation: e.target.value } : r
                    )
                  )
                }
              >
                {HEIR_RELATION_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {HEIR_LABELS[k][lang]}
                  </option>
                ))}
              </select>
              <input
                type="text"
                className={`${inputCls} flex-1 min-w-0`}
                placeholder="Nama (pilihan)"
                value={row.name}
                onChange={(e) =>
                  setHeirRows((prev) =>
                    prev.map((r, j) =>
                      j === i ? { ...r, name: e.target.value } : r
                    )
                  )
                }
              />
              <button
                onClick={() =>
                  setHeirRows((prev) => prev.filter((_, j) => j !== i))
                }
                className="flex-shrink-0 px-1 text-gray-300 hover:text-red-500 transition-colors text-lg leading-none"
                aria-label="Buang waris"
              >
                ×
              </button>
            </div>
          ))}

          <button
            onClick={() =>
              setHeirRows((prev) => [...prev, { relation: "son", name: "" }])
            }
            className="text-sm text-emerald-700 hover:text-emerald-900 font-medium"
          >
            + Tambah waris
          </button>

          <button
            onClick={handleSaveHeirs}
            disabled={heirPending}
            className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-colors disabled:opacity-60 ${
              heirSaved
                ? "bg-emerald-50 border border-emerald-500 text-emerald-700"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            }`}
          >
            {heirPending
              ? "Menyimpan..."
              : heirSaved
              ? "✓ Waris disimpan!"
              : "Simpan waris"}
          </button>
        </div>
      </div>

      {/* ── Net Estate Summary ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 pt-5 pb-3 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">
            Ringkasan Pusaka
          </h2>
        </div>
        <div className="px-5 py-5">
          <div className="space-y-1">
            {initial.breakdown.steps.map((step, i) => {
              const isLast = i === initial.breakdown.steps.length - 1;
              return (
                <div
                  key={i}
                  className={`flex justify-between text-sm ${
                    isLast
                      ? "font-bold text-emerald-800 pt-2 border-t border-emerald-100 mt-2"
                      : "text-gray-600"
                  }`}
                >
                  <span>{step.label}</span>
                  <span
                    className={
                      step.amount < 0
                        ? "text-red-500"
                        : isLast
                        ? "text-emerald-800"
                        : ""
                    }
                  >
                    {rm(step.amount)}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-gray-400 mt-3">
            Simpan &amp; muat semula untuk kemas kini baki selepas perubahan
            harta.
          </p>
        </div>
      </div>
    </div>
  );
}
