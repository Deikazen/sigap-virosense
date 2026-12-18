import { useState } from "react";
import { useLanguage } from "../i18n/useLanguage";

const TIM = [
  "Dinar Nazwa",
  "Rifa Nuraeni",
  "Nailah Amalia Zaneti",
  "Nazwa Vidya Harvania",
  "Syifa Destiana",
  "Qurrotu Ainina Febriyani",
].join(", ");

const toggleClass =
  "grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#3a4a86] bg-[rgba(3,16,85,0.9)] text-[#dfe6fa] shadow-[0_4px_14px_rgba(3,16,85,0.35)] transition-colors hover:bg-[#1b3a86]";

export default function Footer() {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(true);

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        aria-expanded={false}
        aria-controls="footer-content"
        aria-label={t("footer.expand")}
        title={t("footer.expand")}
        className={`${toggleClass} fixed bottom-[calc(16px+env(safe-area-inset-bottom,0px))] right-4 z-40`}
      >
        <span
          aria-hidden="true"
          className="text-base leading-none transition-transform duration-200"
        >
          ▴
        </span>
      </button>
    );
  }

  return (
    <footer className="fixed inset-x-0 bottom-0 z-40 max-h-[40vh] overflow-y-auto border-t border-[#3a4a86] bg-[rgba(3,16,85,0.88)] px-3.5 py-2.5 pb-[calc(10px+env(safe-area-inset-bottom,0px))] text-[11px] leading-[1.45] text-[#dfe6fa] backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1100px] items-center gap-3">
        <img
          src="/logo_unjani.png"
          alt={t("brand.name")}
          className="h-[52px] w-[52px] shrink-0 object-contain"
        />
        <div id="footer-content" className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="m-0 text-[12px] font-bold text-[#c9a02e] sm:text-[13px]">
              D4 TLM • Fitkes UNJANI
            </p>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-expanded={true}
              aria-controls="footer-content"
              aria-label={t("footer.collapse")}
              title={t("footer.collapse")}
              className={`${toggleClass} shrink-0`}
            >
              <span
                aria-hidden="true"
                className="text-base leading-none transition-transform duration-200"
              >
                ▾
              </span>
            </button>
          </div>
          <div className="mt-0.5 space-y-0.5">
            <p className="m-0">Dosen: Dr. Patricia Gita Naully, M.Si</p>
            <p className="m-0">Tim: {TIM}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
