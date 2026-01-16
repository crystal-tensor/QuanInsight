"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import { Globe } from "lucide-react";

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <button
      onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all border bg-[#1F1F30] border-[#333] text-gray-400 hover:text-white hover:border-gray-500"
    >
      <Globe className="w-4 h-4" />
      <span className="uppercase font-medium">{language}</span>
    </button>
  );
}
