import { NavLink } from "react-router-dom";
import { useLanguage } from "../i18n/useLanguage";

const links = [
  ["/", "nav.home", "⌂"],
  ["/latar-belakang", "nav.background", "○"],
  ["/metodologi", "nav.methodology", "◇"],
  ["/artikel-edukasi", "nav.articles", "▤"],
  ["/skrining", "nav.screening", "✓"],
  ["/rekomendasi-lab", "nav.labs", "⌕"],
] as const;

export default function Navbar({
  open,
  onNavigate,
}: {
  open: boolean;
  onNavigate: () => void;
}) {
  const { t } = useLanguage();

  return (
    <aside
      className={`
        fixed top-16 bottom-0 left-0 z-50 w-[min(290px,86vw)] flex flex-col
        bg-[#203f66] text-[#dce8f4] px-3.5 py-5 shadow-[12px_0_30px_rgba(16,38,63,0.2)]
        transition-[transform,visibility] duration-200 ease-in-out
        min-[561px]:static min-[561px]:z-auto min-[561px]:w-[74px] min-[561px]:shrink-0
        min-[561px]:px-2.5 min-[561px]:shadow-none
        min-[851px]:w-[250px] min-[851px]:px-4 min-[851px]:py-7
        ${open ? "translate-x-0 visible" : "-translate-x-[105%] invisible min-[561px]:visible min-[561px]:translate-x-0"}
      `}
    >
      <nav aria-label={t("nav.mainLabel")} className="grid gap-1.5">
        {links.map(([to, key, icon]) => (
          <NavLink
            end={to === "/"}
            onClick={onNavigate}
            to={to}
            title={t(key)}
            className={({ isActive }) =>
              `flex items-center gap-3.5 min-h-[52px] px-3.5 rounded-lg no-underline text-base font-semibold transition-colors duration-150
              min-[561px]:justify-center min-[561px]:min-h-12 min-[561px]:px-0 min-[561px]:text-[15px]
              min-[851px]:justify-start min-[851px]:px-3.5 min-[851px]:text-base
              ${
                isActive
                  ? "bg-[#d6aa1c] text-[#183553]"
                  : "hover:bg-[#31567f] text-[#dce8f4]"
              }`
            }
            key={to}
          >
            <span className="w-5 shrink-0 text-center text-lg" aria-hidden="true">
              {icon}
            </span>
            <span className="min-[561px]:hidden min-[851px]:inline">{t(key)}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-xl border border-[#456789] p-4 text-xs leading-relaxed min-[561px]:hidden min-[851px]:block">
        <b className="block font-bold">{t("nav.helpTitle")}</b>
        <span className="mt-0.5 block">{t("nav.helpText")}</span>
        <NavLink
          className="mt-3 inline-block font-bold text-[#d6aa1c] no-underline hover:underline min-[561px]:hidden"
          onClick={onNavigate}
          to="/admin/login"
        >
          {t("nav.adminLogin")}
        </NavLink>
      </div>
    </aside>
  );
}
