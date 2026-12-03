import React, { useEffect, useState } from "react";
import styles from "./LanguageDropdown.module.css";

const langs = [
  { code: "zh-CN", label: "中文" },
  { code: "es", label: "Español" },
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "ar", label: "العربية" },
  { code: "bn", label: "বাংলা" },
  { code: "pt", label: "Português" },
  { code: "ru", label: "Русский" },
  { code: "ja", label: "日本語" },
  { code: "pa", label: "ਪੰਜਾਬੀ" },
];

export default function LanguageDropdown() {
  const original = "es";
  const detectCurrent = () => {
    const match = document.cookie.match(/(^|;\s*)googtrans=\/([^/]+)\/([^;]+)/);
    if (!match) return original;
    const [, , src, tgt] = match;
    return src === original ? tgt : original;
  };

  const [current, setCurrent] = useState(original);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    window.googleTranslateElementInit = () => {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: original,
          includedLanguages: langs.map((l) => l.code).join(","),
          layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
        },
        "google_translate_element"
      );
    };

    const script = document.createElement("script");
    script.src =
      "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    document.head.appendChild(script);

    setCurrent(detectCurrent());
  }, []);

  const changeLanguage = (lang) => {
    const target = lang === original ? original : lang;
    const cookieValue = `/${original}/${target}`;
    const expire = new Date();
    expire.setFullYear(expire.getFullYear() + 1);

    document.cookie = `googtrans=${cookieValue};expires=${expire.toUTCString()};path=/`;
    window.location.reload();
  };

  return (
    <div
      className={styles.langDropdown}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button className={styles.langDropbtn}>
        <i className="fas fa-globe"></i>
      </button>

      {open && (
        <div className={styles.langDropdownContent}>
          {langs.map((l) => (
            <a
              key={l.code}
              href="#"
              onClick={(e) => {
                e.preventDefault();
                changeLanguage(l.code);
              }}
              style={{
                fontWeight: l.code === current ? "bold" : "normal",
                backgroundColor: l.code === current ? "#eee" : "transparent",
              }}
            >
              {l.label}
            </a>
          ))}
        </div>
      )}

      <div id="google_translate_element" style={{ display: "none" }}></div>
    </div>
  );
}
