"use client";

import { createContext, useContext } from "react";
import { translator } from "./translations";

export const Arabic = createContext(false);

export function useTranslation() {
  return translator(useContext(Arabic));
}

export function LanguageSwitch() {
  const ar = useContext(Arabic);
  function switchLanguage() {
    document.cookie = `portfolio_lang=${ar ? "en" : "ar"}; Path=/; Max-Age=31536000; SameSite=Lax`;
    window.location.reload();
  }
  return <button type="button" className="language-switch" lang={ar ? "en" : "ar"} onClick={switchLanguage}>
    {ar ? "English" : "العربية"}
  </button>;
}

export function ArabicProvider({ value, children }: { value: boolean; children: React.ReactNode }) {
  return <Arabic.Provider value={value}>{children}</Arabic.Provider>;
}
