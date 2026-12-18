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
        bg-[#203f66] text-[#dce8f4] flex flex-col transition-transform duration-200 ease-in-out
        /* Desktop */
        md:w-[250px] md:shrink-0 md:p-7 md:px-4 md:static md:translate-x-0 md:shadow-none
        /* Tablet */
        max-[850px]:w-[74px] max-[850px]:basis-[74px] max-[850px]:py-5 max-[850px]:px-2.5
        /* Mobile drawer */
        max-[560px]:fixed max-[560px]:z-40 max-[560px]:top-16 max-[560px]:bottom-0 max-[560px]:left-0
        max-[560px]:w-[min(290px,86vw)] max-[560px]:py-5 max-[560px]:px-3.5 max-[560px]:shadow-[12px_0_30px_rgba(16,38,63,0.2)]
        ${open ? "max-[560px]:translate-x-0" : "max-[560px]:-translate-x-[105%]"}
      `}
    >
      <nav aria-label={t("nav.mainLabel")} className="grid gap-1.5">
        {links.map(([to, key, icon]) => (
          <NavLink
            end={to === "/"}
            onClick={onNavigate}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3.5 min-h-12 px-3.5 rounded-lg no-underline text-[15px] font-semibold transition-colors duration-150
              max-[850px]:justify-center max-[850px]:px-0
              max-[560px]:justify-start max-[560px]:px-3.5 max-[560px]:min-h-[52px] max-[560px]:text-base
              ${
                isActive
                  ? "bg-[#d6aa1c] text-[#183553]"
                  : "hover:bg-[#31567f] text-[#dce8f4]"
              }`
            }
            key={to}
          >
            <span className="w-5 text-center text-lg">{icon}</span>
            <span className="max-[850px]:hidden max-[560px]:inline">{t(key)}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto p-4 border border-[#456789] rounded-xl text-xs leading-relaxed max-[850px]:hidden max-[560px]:block max-[560px]:mt-7">
        <b className="block font-bold">{t("nav.helpTitle")}</b>
        <span className="block mt-0.5">{t("nav.helpText")}</span>
        <NavLink
          className="mt-3 hidden max-[560px]:inline-block font-bold text-[#d6aa1c] no-underline hover:underline"
          onClick={onNavigate}
          to="/admin/login"
        >
          {t("nav.adminLogin")}
        </NavLink>
      </div>
    </aside>
  );
}
