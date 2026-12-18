import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminAlert from "../../components/AdminAlert";
import { getSession, login } from "../../services/authService";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Bila sesi admin masih aktif, langsung masuk ke panel.
  useEffect(() => {
    let active = true;
    getSession()
      .then((session) => {
        if (active && session) navigate("/admin", { replace: true });
      })
      .catch(() => {
        // Abaikan: tetap tampilkan form login.
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(email.trim(), password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal login admin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#edf3f8] flex flex-col">
      <header className="h-[72px] px-[clamp(20px,4vw,54px)] bg-[#203f66] border-b-[3px] border-[#d7aa24] flex items-center justify-between text-white max-[560px]:h-16 max-[560px]:px-4">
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
          <span className="flex items-center">
            <span className="inline max-[560px]:hidden">SIGAP</span>
            <span className="hidden max-[560px]:inline">Admin</span>
          </span>
        </Link>

        <Link
          className="rounded-lg font-bold no-underline transition-colors duration-200 py-2.5 px-4 border border-[#c9d8e7] text-sm text-white hover:bg-white hover:text-[#203f66] max-[560px]:py-2 max-[560px]:px-3 max-[560px]:text-xs"
          to="/"
        >
          Kembali ke beranda
        </Link>
      </header>

      <main className="flex-1 w-full max-w-[520px] mx-auto py-10 px-[clamp(20px,4vw,32px)] pb-14 max-[560px]:py-6">
        <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-9 max-[560px]:py-6 max-[560px]:px-5">
          <p className="m-0 mb-3 text-[#b08014] text-xs font-extrabold tracking-wider">
            AREA ADMIN
          </p>
          <h1 className="max-w-[700px] m-0 text-[#203f66] text-[clamp(28px,4vw,40px)] max-[560px]:text-[28px] font-bold leading-tight tracking-tight">
            Login Admin
          </h1>
          <p className="block max-w-[700px] mt-3 mb-0 text-[#647b96] text-base max-[560px]:text-[15px] leading-relaxed">
            Gunakan akun admin untuk mengelola data master. Halaman pengguna
            tidak memerlukan akun.
          </p>

          {error && (
            <div className="mt-6">
              <AdminAlert type="error">{error}</AdminAlert>
            </div>
          )}

          <form
            className="mt-7 grid gap-4"
            onSubmit={(event) => void submit(event)}
          >
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Email
              <input
                className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc] focus:outline-none focus:border-[#203f66]"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@example.com"
                autoComplete="email"
                required
              />
            </label>

            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Password
              <input
                className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc] focus:outline-none focus:border-[#203f66]"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="********"
                autoComplete="current-password"
                required
              />
            </label>

            <label className="flex items-center gap-2.5 text-sm font-normal text-[#647b96]">
              <input
                className="w-4 h-4 accent-[#203f66]"
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
              />
              Tampilkan password
            </label>

            <button
              className="inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] disabled:opacity-50 cursor-pointer transition-colors"
              type="submit"
              disabled={loading}
            >
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <p className="mt-6 mb-0 text-[13px] leading-relaxed text-[#7a8fa6]">
            Akun admin dibuat oleh pengelola proyek melalui dashboard Supabase.
            Pendaftaran publik tidak tersedia.
          </p>
        </section>
      </main>
    </div>
  );
}
