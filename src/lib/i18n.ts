import en from "@/locales/en.json";
import hi from "@/locales/hi.json";
import mr from "@/locales/mr.json";
import type { Locale } from "./types";

export type TranslationPack = typeof en;

export const TRANSLATIONS: Record<Locale, TranslationPack> = {
  en,
  hi,
  mr,
};
