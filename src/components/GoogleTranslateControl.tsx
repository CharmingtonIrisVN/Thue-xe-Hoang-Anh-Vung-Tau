import React, { useEffect, useState } from 'react';
import { Globe, ChevronDown } from 'lucide-react';

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement?: new (
          options: {
            pageLanguage: string;
            includedLanguages?: string;
            autoDisplay?: boolean;
          },
          containerId: string
        ) => unknown;
      };
    };
  }
}

const LANGUAGES = [
  { code: 'vi', label: 'Tiếng Việt', short: 'VI' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ko', label: '한국어', short: 'KO' },
  { code: 'ja', label: '日本語', short: 'JA' },
  { code: 'zh-CN', label: '中文', short: 'ZH' }
] as const;

type LangCode = (typeof LANGUAGES)[number]['code'];

function applyGoogleTranslateCookie(lang: LangCode) {
  const value = lang === 'vi' ? '/vi/vi' : `/vi/${lang}`;
  document.cookie = `googtrans=${value}; path=/`;
  if (window.location.hostname && window.location.hostname !== 'localhost') {
    document.cookie = `googtrans=${value}; path=/; domain=.${window.location.hostname}`;
  }
}

function triggerGoogleSelect(lang: LangCode): boolean {
  const select = document.querySelector<HTMLSelectElement>('.goog-te-combo');
  if (!select) return false;
  select.value = lang;
  select.dispatchEvent(new Event('change'));
  return true;
}

interface GoogleTranslateControlProps {
  compact?: boolean;
}

export const GoogleTranslateControl: React.FC<GoogleTranslateControlProps> = ({
  compact = false
}) => {
  const [open, setOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState<LangCode>('vi');
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)googtrans=\/vi\/([^;]+)/);
    if (match?.[1]) {
      const found = LANGUAGES.find((l) => l.code === match[1]);
      if (found) setSelectedLang(found.code);
    }
  }, []);

  const ensureGoogleTranslateLoaded = (): Promise<boolean> => {
    if (typeof window === 'undefined') return Promise.resolve(false);
    if (window.google?.translate?.TranslateElement) {
      setScriptLoaded(true);
      return Promise.resolve(true);
    }

    return new Promise((resolve) => {
      window.googleTranslateElementInit = () => {
        try {
          if (window.google?.translate?.TranslateElement) {
            new window.google.translate.TranslateElement(
              {
                pageLanguage: 'vi',
                includedLanguages: 'vi,en,ko,ja,zh-CN',
                autoDisplay: false
              },
              'ha_google_translate_host'
            );
            setScriptLoaded(true);
            resolve(true);
            return;
          }
        } catch {
          // fallback below
        }
        resolve(false);
      };

      const existing = document.getElementById('ha-google-translate-sdk');
      if (existing) {
        setTimeout(() => resolve(Boolean(window.google?.translate?.TranslateElement)), 800);
        return;
      }

      const script = document.createElement('script');
      script.id = 'ha-google-translate-sdk';
      script.src =
        'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      script.onerror = () => resolve(false);
      document.body.appendChild(script);

      setTimeout(() => {
        if (!window.google?.translate?.TranslateElement) {
          resolve(false);
        }
      }, 3000);
    });
  };

  const handleSelectLanguage = async (lang: LangCode) => {
    setSelectedLang(lang);
    setOpen(false);
    setStatusNote(null);
    applyGoogleTranslateCookie(lang);

    if (lang === 'vi') {
      if (!triggerGoogleSelect('vi')) {
        window.location.reload();
      }
      return;
    }

    const loaded = scriptLoaded || (await ensureGoogleTranslateLoaded());
    if (loaded) {
      setTimeout(() => {
        const triggered = triggerGoogleSelect(lang);
        if (!triggered) {
          setStatusNote('Đang tải Google Dịch...');
        }
      }, 250);
    } else {
      setStatusNote('Google Translate bị chặn bởi mạng hoặc trình duyệt.');
    }
  };

  const currentObj = LANGUAGES.find((l) => l.code === selectedLang) || LANGUAGES[0];

  return (
    <div className="relative notranslate">
      {/* Hidden mount node for Google Translate Widget */}
      <div id="ha_google_translate_host" className="hidden" aria-hidden="true" />

      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          if (!scriptLoaded) {
            void ensureGoogleTranslateLoaded();
          }
        }}
        className={`flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/45 bg-white/5 hover:bg-[#D4AF37]/20 text-white hover:text-[#F6DD86] transition-colors cursor-pointer ${
          compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-1.5 text-xs'
        } font-semibold`}
        aria-label="Chọn ngôn ngữ Google Translate"
      >
        <Globe className="w-3.5 h-3.5 text-[#D4AF37]" />
        <span>{currentObj.short}</span>
        <ChevronDown className="w-3 h-3 text-[#D4AF37]" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-44 rounded-2xl bg-[#420C0E] border border-[#D4AF37]/60 shadow-2xl p-1.5 z-50 text-white">
          <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] border-b border-white/10">
            Ngôn Ngữ · Translate
          </div>
          <div className="mt-1 space-y-0.5">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => void handleSelectLanguage(lang.code)}
                className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                  selectedLang === lang.code
                    ? 'bg-[#D4AF37] text-[#521312] font-bold'
                    : 'text-white/90 hover:bg-white/10'
                }`}
              >
                <span>{lang.label}</span>
                <span className="font-mono text-[10px] opacity-80">{lang.short}</span>
              </button>
            ))}
          </div>
          {statusNote && (
            <div className="mt-1 px-2 py-1 text-[10px] text-[#F6DD86] bg-black/30 rounded-lg">
              {statusNote}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
