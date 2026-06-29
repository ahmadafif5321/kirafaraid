export interface ProfileFields {
  ownerName?: string;
  ownerIc?: string;
  deceased?: boolean;
  dateOfDeath?: string | null;
  maritalStatus?: string;
  notes?: string;
}

export interface Profile extends ProfileFields {
  id: string;
}

export type AssetKind =
  | "hartanah"
  | "tunai"
  | "akaun"
  | "saham"
  | "kenderaan"
  | "perniagaan"
  | "lain";

export interface Asset {
  id?: number;
  kind: AssetKind;
  label?: string;
  value: number;
  isJoint?: boolean; // harta sepencarian
  isLiability?: boolean; // hutang
  note?: string;
}

export interface Heir {
  id?: number;
  relation: string; // engine heir key, e.g. "son", "daughter", "wife"
  name?: string;
  position?: number;
  note?: string;
}
