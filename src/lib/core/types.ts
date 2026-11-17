export const SPORTS = ["football", "padel", "running", "cycling"] as const;
export type Sport = (typeof SPORTS)[number];

export type Gender = "male" | "female";
