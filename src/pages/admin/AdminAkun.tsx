import { useEffect, useState, type FormEvent } from "react";
import AdminAlert from "../../components/AdminAlert";
import { getSession, updatePassword } from "../../services/authService";

const inputClass =
  "min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc] focus:outline-none focus:border-[#203f66]";

export default function AdminAkun() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    getSession()
      .then((session) => {
        if (active) setEmail(session?.user.email ?? "");
      })
      .catch(() => {
        if (active) setEmail("");
      });
    return () => {
      active = false;
    };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);

    if (password.length < 8) {
      setMessage({ type: "error", text: "Password baru minimal 8 karakter." });
      return;
    }
    if (password !== konfirmasi) {
      setMessage({ type: "error", text: "Konfirmasi password tidak sama." });
      return;
    }

    setLoading(true);
    try {
      await updatePassword(password);
      setPassword("");
      setKonfirmasi("");
      setMessage({
        type: "success",
        text: "Password berhasil diubah. Gunakan password baru pada login berikutnya.",
      });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mengubah password.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {message && <AdminAlert type={message.type}>{message.text}</AdminAlert>}

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">
          Keamanan Akun
        </h2>

        <dl className="m-0 grid max-w-[520px] gap-2 rounded-xl bg-[#f6f9fc] p-4 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="font-bold text-[#24466e]">Email</dt>
            <dd className="m-0 text-[#345575]">{email || "Memuat..."}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="font-bold text-[#24466e]">Peran</dt>
            <dd className="m-0 text-[#345575]">Admin (authenticated)</dd>
          </div>
        </dl>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">
          Ubah Password
        </h2>
        <p className="m-0 mb-5 max-w-[720px] text-sm leading-relaxed text-[#647b96]">
          Masukkan password baru lalu ulangi untuk konfirmasi. Minimal 8
          karakter.
        </p>

        <form
          className="grid max-w-[520px] gap-4"
          onSubmit={(event) => void submit(event)}
        >
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Password Baru
            <input
              className={inputClass}
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="********"
              autoComplete="new-password"
              required
            />
          </label>

          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Ulangi Password Baru
            <input
              className={inputClass}
              type={showPassword ? "text" : "password"}
              value={konfirmasi}
              onChange={(event) => setKonfirmasi(event.target.value)}
              placeholder="********"
              autoComplete="new-password"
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

          <div>
            <button
              className="inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] disabled:opacity-50 cursor-pointer transition-colors"
              type="submit"
              disabled={loading}
            >
              {loading ? "Menyimpan..." : "Simpan Password Baru"}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
