// KiraFaraid — Sadaqah (voluntary charity) module types.
// Note: this is sedekah/sadaqah (voluntary), NOT zakat (obligatory) and NOT wasiyyah
// (the will, handled in the estate pre-step). No fiqh ruling is implied — a record-keeping tool.

export type SadaqahCategory =
  | "masjid"
  | "anak-yatim"
  | "fakir-miskin"
  | "wakaf"
  | "tahfiz"
  | "pendidikan"
  | "bencana"
  | "umum";

export interface SadaqahCause {
  id: string;
  category: SadaqahCategory;
  name: { bm: string; en: string };
  desc: { bm: string; en: string };
}

export interface SadaqahPledge {
  /** Amount pledged in RM. */
  amount: number;
  category: SadaqahCategory;
  /** Optional id of a catalogue cause. */
  causeId?: string;
  /** Free-text recipient ("somewhere") when not picking a catalogue cause. */
  recipient?: string;
  /** Optional donor name; blank = anonymous (Hamba Allah). */
  donorName?: string;
  note?: string;
  /** True when initiated from a faraid result. */
  fromFaraid?: boolean;
}

export interface SadaqahStats {
  totalPledges: number;
  totalAmount: number;
  byCategory: { category: SadaqahCategory; count: number; amount: number }[];
}
