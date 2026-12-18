import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { getSession, logout } from "../../services/authService";
import type { Session } from "@supabase/supabase-js";

const MENU = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "◱" },
  { to: "/admin/riwayat", label: "Riwayat Perubahan", icon: "↺" },
  { to: "/admin/penyakit", label: "Penyakit", icon: "◈" },
  { to: "/admin/gejala", label: "Gejala", icon: "☑" },
  {
    to: "/admin/relasi-penyakit-gejala",
    label: "Relasi Penyakit & Gejala",
    icon: "⇄",
  },
  { to: "/admin/rumpun", label: "Rumpun", icon: "▥" },
  { to: "/admin/kelompok-gejala", label: "Kelompok Gejala", icon: "▤" },
  { to: "/admin/alur-skrining", label: "Alur Skrining", icon: "⇉" },
  { to: "/admin/stadium-hiv", label: "Stadium HIV", icon: "◉" },
  { to: "/admin/rekomendasi-lab", label: "Rekomendasi Lab", icon: "⌕" },
  { to: "/admin/faskes", label: "Faskes", icon: "⌖" },
  { to: "/admin/pustaka", label: "Pustaka", icon: "▦" },
  { to: "/admin/artikel", label: "Artikel", icon: "✎" },
  { to: "/admin/kuis", label: "Kuis", icon: "?" },
  { to: "/admin/akun", label: "Akun", icon: "⚙" },
] as const;

export default function AdminLayout() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let active = true;
    getSession()
      .then((value) => {
        if (active) setSession(value);
      })
      .catch(() => {
        if (active) setSession(null);
      });
    return () => {
      active = false;
    };
  }, []);

  // Tutup drawer setiap pindah menu, termasuk tombol back/forward browser.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
  }, [location.pathname]);

  // Drawer mobile: tutup dengan Escape, kunci scroll latar, dan tutup saat layar melebar.
  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 850) setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  if (session === undefined) {
    return (
      <div className="min-h-screen bg-[#edf3f8] grid place-items-center text-[#345575] text-sm font-semibold">
        Memuat halaman admin.
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/admin/login", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[#edf3f8] flex flex-col">
      <header className="h-[72px] px-[clamp(20px,4vw,54px)] bg-[#203f66] border-b-[3px] border-[#d7aa24] flex items-center justify-between text-white max-[560px]:h-16 max-[560px]:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <button
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#c9d8e7] text-xl leading-none text-white transition-colors hover:bg-white hover:text-[#203f66] max-[850px]:inline-flex"
            type="button"
            aria-label={menuOpen ? "Tutup menu admin" : "Buka menu admin"}
            aria-controls="menu-admin"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((previous) => !previous)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>

          <Link
            className="flex items-center gap-3 text-white no-underline text-base font-bold max-[560px]:text-xs max-[560px]:gap-2"
            to="/"
          >
            <span className="w-[42px] h-[42px] grid place-items-center bg-white text-[#d4a51c] rounded-lg text-2xl border-2 border-[#a7c29f] overflow-hidden max-[560px]:w-[34px] max-[560px]:h-[34px] max-[560px]:text-[19px]">
              <img
                src="/logo_unjani.png"
                alt="logo SIGAP"
                className="w-full h-full object-contain"
              />
            </span>
            <span className="flex items-center gap-2">
              <span className="inline max-[560px]:hidden">SIGAP </span>
              <span className="hidden max-[560px]:inline">SIGAP</span>
              <span className="rounded-full bg-[#d6aa1c] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#183553]">
                Admin
              </span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            className="hidden text-xs font-normal text-[#c4d6e8] hover:text-white hover:underline sm:inline"
            to="/admin/akun"
            title="Kelola akun admin"
          >
            {session.user.email}
          </Link>
          <Link
            className="rounded-lg font-bold no-underline transition-colors duration-200 py-2.5 px-4 border border-[#c9d8e7] text-sm text-white hover:bg-white hover:text-[#203f66] max-[560px]:hidden"
            to="/"
          >
            Lihat situs
          </Link>
          <button
            className="rounded-lg font-bold no-underline transition-colors duration-200 py-2.5 px-4 border border-[#c9d8e7] text-sm text-white hover:bg-white hover:text-[#203f66] max-[560px]:px-3.5"
            type="button"
            onClick={() => void handleLogout()}
          >
            Keluar
          </button>
        </div>
      </header>

      <div className="flex flex-1 max-[850px]:flex-col">
        {menuOpen && (
          <button
            className="fixed inset-x-0 bottom-0 top-[72px] z-30 hidden border-0 bg-[#10263f]/45 p-0 max-[850px]:block max-[560px]:top-16"
            type="button"
            aria-label="Tutup menu admin"
            onClick={() => setMenuOpen(false)}
          />
        )}

        <aside
          id="menu-admin"
          className={`w-[250px] shrink-0 bg-[#203f66] text-[#dce8f4] p-5 px-3.5 max-[850px]:fixed max-[850px]:bottom-0 max-[850px]:left-0 max-[850px]:top-[72px] max-[850px]:z-40 max-[850px]:w-[min(290px,86vw)] max-[850px]:overflow-y-auto max-[850px]:p-4 max-[850px]:shadow-[12px_0_30px_rgba(16,38,63,0.25)] max-[850px]:transition-transform max-[850px]:duration-200 max-[850px]:ease-in-out max-[560px]:top-16 ${
            menuOpen
              ? "max-[850px]:translate-x-0"
              : "max-[850px]:-translate-x-[105%]"
          }`}
        >
          <p className="m-0 mb-3 px-3 text-[11px] font-extrabold uppercase tracking-wider text-[#8fa9c4] max-[850px]:hidden">
            Data Master
          </p>
          <nav
            aria-label="Navigasi admin"
            className="grid gap-1.5 max-[850px]:gap-1"
          >
            {MENU.map((item) => (
              <NavLink
                className={({ isActive }) =>
                  `flex items-center gap-3 min-h-11 px-3 rounded-lg no-underline text-[14px] font-semibold whitespace-nowrap transition-colors duration-150 max-[850px]:min-h-12 max-[850px]:text-[15px] ${
                    isActive
                      ? "bg-[#d6aa1c] text-[#183553]"
                      : "text-[#dce8f4] hover:bg-[#31567f]"
                  }`
                }
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
              >
                <span className="w-5 text-center text-base">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="mt-6 rounded-xl border border-[#456789] p-4 text-xs leading-relaxed max-[850px]:hidden">
            <b className="block font-bold">Catatan</b>
            <span className="mt-0.5 block">
              Data yang memengaruhi hasil skrining wajib melewati draf →
              tinjauan → terbit.
            </span>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1160px] py-9 px-[clamp(24px,4vw,56px)] pb-14 max-[850px]:py-6 max-[850px]:px-6 max-[560px]:py-5 max-[560px]:px-4 max-[560px]:pb-9">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
