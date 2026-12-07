import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/navbar";
import FaskesFinder from "../components/FaskesFinder";
import { type Rekomendasi } from "../types/skrining";
import { useScreening } from "../context/useScreening";
import { getGejalaTerkelompok } from "../services/gejalaService";
import { getPublished as getRelasiGejalaPenyakit } from "../services/gejalaPenyakitService";
import { getPublished as getRekomendasiLab } from "../services/rekomendasiLabService";
import { getPublished as getPenyakitPublished } from "../services/penyakitService";
import {
  getPublished as getPublishedArtikel,
  getPublishedBySlug,
} from "../services/artikelService";
import { getPublishedByArtikel as getKuisArtikel } from "../services/kuisService";
import { catatKunjungan, catatSkrining } from "../services/statistikService";
import { BOBOT_PEMCU, BOBOT_PENUKUNG, DATA_PENYAKIT } from "../engine/dataMaster";
import { nilaiKelompok, urutkanTerpicu } from "../engine/skrining";
import {
  OPSI_AWAL,
  OPSI_WAKTU,
  PEMBEDA_KELOMPOK,
  PEMBEDA_KHUSUS,
  cariOpsiWaktu,
  kandidatDariPilihan,
  opsiAwalTersedia,
  perluPeringatanPep,
  perluTanyaWaktuPaparan,
  pisahkanPaparan,
  terapkanPembeda,
  type OpsiAwal,
  type OpsiWaktu,
  type PembedaKhusus,
  type PembedaKelompok,
} from "../engine/alurSkrining";
import {
  getPublishedBundle,
  type BundelAlurSkrining,
} from "../services/alurSkriningService";
import type { KategoriPenyakit, PenyakitMaster, TipeGejala } from "../engine/types";
import type { GejalaTerkelompok, KelompokGejala, Penyakit, RekomendasiLab, Artikel, Kuis, RelasiGejalaPenyakit } from "../types/database";
import { pick, useLanguage } from "../i18n/useLanguage";
import {
  bangunPetaPenyakitKelompok,
  adalahKelompokHiv,
  rekomendasiUntukKelompok,
} from "../utils/relasi";

type KelompokData = { kelompok: KelompokGejala; gejala: GejalaTerkelompok[] };

// Titik duri virus pada ilustrasi beranda (pusat 160,104; 12 arah).
const VIRUS_SPIKES = Array.from({ length: 12 }, (_, index) => {
  const angle = (index * Math.PI) / 6;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x1: 160 + cos * 47,
    y1: 104 + sin * 47,
    x2: 160 + cos * 72,
    y2: 104 + sin * 72,
    cx: 160 + cos * 79,
    cy: 104 + sin * 79,
  };
});

function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div
      role="group"
      aria-label={t("lang.label")}
      className="flex items-center rounded-lg border border-[#c9d8e7] p-0.5 text-xs font-bold"
    >
      {(["id", "en"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          onClick={() => setLanguage(lang)}
          aria-pressed={language === lang}
          title={t(`lang.${lang}`)}
          className={`rounded-md px-2.5 py-1.5 cursor-pointer transition-colors ${
            language === lang
              ? "bg-[#d6aa1c] text-[#183553]"
              : "bg-transparent text-white hover:bg-[#31567f]"
          }`}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function Layout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useLanguage();

  // Counter kunjungan anonim: tanpa payload, sekali per pemuatan halaman.
  useEffect(() => {
    void catatKunjungan();
  }, []);

  return (
    <div className="min-h-screen bg-[#edf3f8]">
      {/* Topbar */}
      <header className="h-[72px] px-[clamp(20px,4vw,54px)] bg-[#203f66] border-b-[3px] border-[#d7aa24] flex items-center justify-between text-white max-[560px]:h-16 max-[560px]:px-4">
        <Link
          className="flex items-center gap-3 text-white no-underline text-base font-bold max-[560px]:text-xs max-[560px]:gap-2 max-[560px]:max-w-[160px]"
          to="/"
        >
          <span className="w-[42px] h-[42px] grid place-items-center bg-white text-[#d4a51c] rounded-lg text-2xl border-2 border-[#a7c29f] overflow-hidden max-[560px]:w-[34px] max-[560px]:h-[34px] max-[560px]:text-[19px]">
            <img
              src="/logo.png"
              alt={t("brand.name")}
              className="w-full h-full object-cover"
            />
          </span>
          <span className="flex items-center">
            <span className="inline max-[560px]:hidden">{t("brand.name")}</span>
            <span className="hidden max-[560px]:inline">{t("brand.mobile")}</span>
          </span>
        </Link>

        <div className="flex items-center gap-3 max-[560px]:gap-2">
          <LanguageToggle />
          <Link
            className="rounded-lg font-bold no-underline transition-colors duration-200 py-2.5 px-4 border border-[#c9d8e7] text-sm text-white hover:bg-white hover:text-[#203f66] max-[560px]:hidden"
            to="/admin/login"
          >
            {t("common.loginAdmin")}
          </Link>
          <button
            className="hidden max-[560px]:flex flex-col justify-center items-center w-11 h-11 p-2.5 border border-[#c9d8e7] rounded-lg bg-transparent cursor-pointer"
            type="button"
            aria-label={t("nav.openMenu")}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <i className="block w-full h-[2px] my-[2px] bg-white rounded-sm" />
            <i className="block w-full h-[2px] my-[2px] bg-white rounded-sm" />
            <i className="block w-full h-[2px] my-[2px] bg-white rounded-sm" />
          </button>
        </div>
      </header>

      {/* Backdrop */}
      {menuOpen && (
        <button
          className="hidden max-[560px]:block fixed z-30 inset-x-0 top-16 bottom-0 w-full p-0 border-0 bg-[rgba(11,31,54,0.42)] cursor-pointer"
          type="button"
          aria-label={t("nav.closeMenu")}
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Shell */}
      <div className="flex min-h-[calc(100vh-72px)] max-[560px]:min-h-[calc(100vh-64px)]">
        <Navbar open={menuOpen} onNavigate={() => setMenuOpen(false)} />
        <main className="w-[min(100%,1160px)] mx-auto py-10 px-[clamp(24px,4vw,56px)] pb-14 max-[850px]:py-7 max-[850px]:px-6 max-[560px]:py-5 max-[560px]:px-4 max-[560px]:pb-9">
          {children}
        </main>
      </div>
    </div>
  );
}

function PageTitle({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-9 mb-6 max-[560px]:py-6 max-[560px]:px-5">
      <p className="m-0 mb-3 text-[#b08014] text-xs font-extrabold tracking-wider">
        {eyebrow}
      </p>
      <h1 className="max-w-[700px] m-0 text-[#203f66] text-[clamp(31px,4vw,48px)] max-[560px]:text-[30px] font-bold leading-tight tracking-tight">
        {title}
      </h1>
      <span className="block max-w-[700px] mt-3.5 text-[#647b96] text-base max-[560px]:text-[15px] leading-relaxed">
        {text}
      </span>
    </section>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6 mb-4.5">
      <h2 className="m-0 mb-2.5 text-[19px] leading-snug text-[#24466e] font-bold">
        {title}
      </h2>
      <div className="text-[#667d96] text-[15px] leading-relaxed">
        {children}
      </div>
    </article>
  );
}

function VirusVisual({ label }: { label: string }) {
  return (
    <div
      className="relative grid h-[236px] place-items-center overflow-hidden rounded-xl max-[850px]:h-[180px]"
      style={{
        background:
          "linear-gradient(145deg, #eef5fc 0%, #e2edf8 55%, #d6e5f3 100%)",
      }}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 320 236"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="virus-body" cx="38%" cy="32%" r="75%">
            <stop offset="0%" stopColor="#4d7ba7" />
            <stop offset="55%" stopColor="#2c567f" />
            <stop offset="100%" stopColor="#17395c" />
          </radialGradient>
          <radialGradient id="virus-core" cx="42%" cy="38%" r="70%">
            <stop offset="0%" stopColor="#3f6f9d" />
            <stop offset="100%" stopColor="#12314f" />
          </radialGradient>
          <radialGradient id="virus-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#d4a51c" stopOpacity="0.26" />
            <stop offset="55%" stopColor="#5b8cb7" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#5b8cb7" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="virus-spike" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#edcb63" />
            <stop offset="100%" stopColor="#c89a1f" />
          </linearGradient>
        </defs>

        {/* Latar lembut */}
        <circle cx="46" cy="36" r="72" fill="#ffffff" opacity="0.28" />
        <circle cx="294" cy="210" r="88" fill="#7fa9cd" opacity="0.18" />
        <circle
          cx="160"
          cy="104"
          r="98"
          fill="none"
          stroke="#aac2d9"
          strokeWidth="1.4"
          strokeDasharray="2 8"
        />
        <circle cx="160" cy="104" r="68" fill="url(#virus-glow)" />

        {/* Orbit berputar */}
        <g className="virus-orbit">
          <circle
            cx="160"
            cy="104"
            r="90"
            fill="none"
            stroke="#d4a51c"
            strokeWidth="1.8"
            strokeDasharray="3 12"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>

        {/* Partikel sekitar */}
        <g fill="#d4a51c">
          <circle cx="54" cy="62" r="4" />
          <circle cx="270" cy="152" r="4" />
          <circle cx="248" cy="52" r="2.6" />
          <circle cx="38" cy="158" r="2.6" />
        </g>
        <g fill="#c94d52" opacity="0.85">
          <circle cx="284" cy="86" r="3.4" />
          <circle cx="76" cy="190" r="3" />
        </g>
        <g fill="#ffffff" opacity="0.8">
          <circle cx="212" cy="30" r="2.2" />
          <circle cx="108" cy="206" r="2" />
        </g>
        <path
          d="M272 116h10M277 111v10"
          stroke="#7fa2c2"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Virus */}
        <g className="virus-float">
          {VIRUS_SPIKES.map((spike, index) => (
            <g key={index}>
              <line
                x1={spike.x1}
                y1={spike.y1}
                x2={spike.x2}
                y2={spike.y2}
                stroke="url(#virus-spike)"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <circle
                cx={spike.cx}
                cy={spike.cy}
                r="6.5"
                fill="#e3bd51"
                stroke="#a97f15"
                strokeWidth="1.5"
              />
              <circle
                cx={spike.cx - 1.7}
                cy={spike.cy - 1.7}
                r="1.9"
                fill="#fff4c9"
                opacity="0.85"
              />
            </g>
          ))}

          <circle
            cx="160"
            cy="104"
            r="53"
            fill="url(#virus-body)"
            stroke="#12314f"
            strokeWidth="2.5"
          />
          <circle
            cx="160"
            cy="104"
            r="43"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
          <circle
            cx="160"
            cy="104"
            r="24"
            fill="url(#virus-core)"
            stroke="#ffffff"
            strokeOpacity="0.14"
            strokeWidth="1.2"
          />
          <ellipse
            cx="151"
            cy="96"
            rx="11"
            ry="6.5"
            fill="#7fa9cd"
            opacity="0.5"
          />

          <g>
            <circle cx="134" cy="86" r="7" fill="#9cc0e0" opacity="0.85" />
            <circle cx="183" cy="81" r="5.4" fill="#cfe2f2" opacity="0.7" />
            <circle cx="178" cy="125" r="6.4" fill="#d4a51c" opacity="0.9" />
            <circle cx="137" cy="128" r="4.8" fill="#b7d2e8" opacity="0.8" />
            <circle cx="193" cy="103" r="3.8" fill="#e6c258" opacity="0.75" />
            <circle cx="126" cy="104" r="3.4" fill="#6f9bc2" opacity="0.8" />
          </g>

          <ellipse
            cx="139"
            cy="78"
            rx="23"
            ry="12"
            fill="#ffffff"
            opacity="0.16"
            transform="rotate(-32 139 78)"
          />
        </g>
      </svg>

      <b className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/70 bg-white/80 px-3.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#2a4f79] shadow-[0_2px_8px_rgba(32,63,102,0.12)] backdrop-blur-sm max-[850px]:bottom-2 max-[850px]:text-[9.5px]">
        {label}
      </b>
    </div>
  );
}

function HomePage() {
  const { t } = useLanguage();
  return (
    <>
      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-12 grid grid-cols-[minmax(0,1fr)_290px] items-center gap-12 max-[850px]:grid-cols-1 max-[850px]:p-9 max-[560px]:py-6 max-[560px]:px-5">
        <div>
          <p className="m-0 mb-3 text-[#b08014] text-xs font-extrabold tracking-wider">
            {t("home.eyebrow")}
          </p>
          <h1 className="max-w-[700px] m-0 text-[#203f66] text-[clamp(31px,4vw,48px)] max-[560px]:text-[30px] font-bold leading-tight tracking-tight">
            {t("home.title")}
          </h1>
          <p className="max-w-[640px] mt-5 mb-0 text-[#647b96] text-[17px] max-[560px]:text-[15px] leading-relaxed">
            {t("home.text")}
          </p>
          <div className="flex gap-3 mt-7 max-[560px]:flex-col">
            <Link
              className="inline-flex min-h-[46px] max-[560px]:min-h-[48px] max-[560px]:w-full items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] transition-colors"
              to="/skrining"
            >
              {t("home.start")}
            </Link>
            <Link
              className="inline-flex min-h-[46px] max-[560px]:min-h-[48px] max-[560px]:w-full items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-[#27496f] bg-white hover:bg-[#edf3f8] transition-colors"
              to="/metodologi"
            >
              {t("home.learn")}
            </Link>
          </div>
        </div>
        <VirusVisual label={t("home.visual")} />
      </section>

      <section className="grid grid-cols-3 gap-4.5 my-6 max-[850px]:grid-cols-2 max-[560px]:grid-cols-1">
        {[
          ["1", t("home.step1Title"), t("home.step1Text")],
          ["2", t("home.step2Title"), t("home.step2Text")],
          ["3", t("home.step3Title"), t("home.step3Text")],
        ].map(([number, title, text]) => (
          <article
            className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6"
            key={number}
          >
            <span
              className={`grid w-8 h-8 place-items-center mb-4.5 rounded-full text-white text-sm font-extrabold ${
                number === "3" ? "bg-[#d4a51c]" : "bg-[#203f66]"
              }`}
            >
              {number}
            </span>
            <h2 className="m-0 mb-2.5 text-[19px] leading-snug text-[#24466e] font-bold">
              {title}
            </h2>
            <p className="m-0 text-[#667d96] text-[15px] leading-relaxed">
              {text}
            </p>
          </article>
        ))}
      </section>

      <p className="mt-5.5 p-4.5 rounded-xl bg-[#fff1c9] text-[#715b26] text-sm leading-relaxed">
        <b className="font-bold">{t("home.noticeLabel")}</b> {t("home.notice")}
      </p>
    </>
  );
}

function Background() {
  const { t } = useLanguage();
  return (
    <>
      <PageTitle
        eyebrow={t("bg.eyebrow")}
        title={t("bg.title")}
        text={t("bg.text")}
      />
      <section className="grid grid-cols-3 gap-4.5 my-6 mt-0 max-[850px]:grid-cols-1">
        <Card title={t("bg.card1Title")}>
          <p className="m-0">{t("bg.card1Text")}</p>
        </Card>
        <Card title={t("bg.card2Title")}>
          <p className="m-0">{t("bg.card2Text")}</p>
        </Card>
        <Card title={t("bg.card3Title")}>
          <p className="m-0">{t("bg.card3Text")}</p>
        </Card>
      </section>
    </>
  );
}

function Methodology() {
  const { t } = useLanguage();
  return (
    <>
      <PageTitle
        eyebrow={t("method.eyebrow")}
        title={t("method.title")}
        text={t("method.text")}
      />
      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] py-2 px-7.5 max-[560px]:py-1.5 max-[560px]:px-5">
        {[
          ["01", t("method.step1Title"), t("method.step1Text")],
          ["02", t("method.step2Title"), t("method.step2Text")],
          ["03", t("method.step3Title"), t("method.step3Text")],
          ["04", t("method.step4Title"), t("method.step4Text")],
        ].map(([number, title, text]) => (
          <article
            key={number}
            className="flex gap-5.5 py-6 border-b border-[#e5ebf1] last:border-b-0 max-[560px]:gap-3.5"
          >
            <b className="grid shrink-0 w-[42px] h-[42px] place-items-center rounded-full bg-[#e9f0f7] text-[#254a73] text-[15px] font-bold">
              {number}
            </b>
            <div>
              <h2 className="m-0 mb-2.5 text-[19px] leading-snug text-[#24466e] font-bold">
                {title}
              </h2>
              <p className="m-0 text-[#667d96] text-[15px] leading-relaxed">
                {text}
              </p>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}

function Articles() {
  const { language, t } = useLanguage();
  const [items, setItems] = useState<Artikel[] | null>(null);

  useEffect(() => {
    let active = true;
    getPublishedArtikel()
      .then((data) => {
        if (active) setItems(data);
      })
      .catch(() => {
        if (active) setItems([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const fallback = [
    [t("articles.a1Title"), t("articles.a1Text")],
    [t("articles.a2Title"), t("articles.a2Text")],
    [t("articles.a3Title"), t("articles.a3Text")],
  ];

  const kartu: Array<{
    key: string;
    slug: string | null;
    judul: string;
    ringkasan: string;
    gambarUrl: string | null;
  }> =
    items === null
      ? []
      : items.length > 0
        ? items.map((item) => {
            const gambarMedia = Array.isArray(item.media)
              ? item.media.find((media) => media && typeof media.url === 'string' && media.url.trim())
                  ?.url
              : null;
            return {
              key: String(item.id),
              slug: item.slug,
              judul: pick(language, item.judul_id, item.judul_en),
              ringkasan:
                pick(language, item.ringkasan_id, item.ringkasan_en) ||
                pick(language, item.isi_id, item.isi_en).slice(0, 140),
              gambarUrl: item.gambar_url || gambarMedia || null,
            };
          })
        : [];

  const visual = ["bg-[#315b80]", "bg-[#bd9b39]", "bg-[#657d9b]"];

  return (
    <>
      <PageTitle
        eyebrow={t("articles.eyebrow")}
        title={t("articles.title")}
        text={t("articles.text")}
      />

      {items === null ? (
        <p className="my-6 rounded-2xl border border-[#e4ebf2] bg-white p-6 text-sm text-[#647b96]">
          {t("articles.loading")}
        </p>
      ) : (
        <section className="grid grid-cols-3 gap-4.5 my-6 max-[850px]:grid-cols-1">
          {kartu.length > 0
            ? kartu.map((item, index) => (
                <article
                  className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] overflow-hidden pb-6"
                  key={item.key}
                >
                  {item.gambarUrl ? (
                    <img
                      className="h-[145px] w-full object-cover"
                      src={item.gambarUrl}
                      alt={item.judul}
                      loading="lazy"
                    />
                  ) : (
                    <div
                      className={`h-[145px] grid place-items-center text-white text-[52px] ${visual[index % visual.length]}`}
                    >
                      ⌁
                    </div>
                  )}
                  <h2 className="mx-5.5 mt-5 mb-2.5 text-xl font-bold text-[#24466e] leading-snug">
                    {item.judul}
                  </h2>
                  <span className="block mx-5.5 text-[#687f98] text-sm leading-relaxed">
                    {item.ringkasan}
                  </span>
                  <Link
                    to={`/artikel-edukasi/${item.slug}`}
                    className="inline-block mx-5.5 mt-4.5 text-[#244b75] text-sm font-extrabold no-underline hover:underline"
                  >
                    {t("articles.read")}
                  </Link>
                </article>
              ))
            : fallback.map(([title, text], index) => (
                <article
                  className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] overflow-hidden pb-6"
                  key={title}
                >
                  <div
                    className={`h-[145px] grid place-items-center text-white text-[52px] ${visual[index % visual.length]}`}
                  >
                    ⌁
                  </div>
                  <h2 className="mx-5.5 mt-5 mb-2.5 text-xl font-bold text-[#24466e] leading-snug">
                    {title}
                  </h2>
                  <span className="block mx-5.5 text-[#687f98] text-sm leading-relaxed">
                    {text}
                  </span>
                </article>
              ))}
        </section>
      )}
    </>
  );
}

function ArticleDetail({ slug }: { slug: string }) {
  const { language, t } = useLanguage();
  const [article, setArticle] = useState<Artikel | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    getPublishedBySlug(slug)
      .then((data) => {
        if (active) setArticle(data);
      })
      .catch(() => {
        if (active) setArticle(null);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (article === undefined) {
    return (
      <p className="rounded-2xl border border-[#e4ebf2] bg-white p-6 text-sm text-[#647b96]">
        {t("articles.loading")}
      </p>
    );
  }

  if (article === null) {
    return (
      <>
        <PageTitle
          eyebrow={t("articles.eyebrow")}
          title={t("articles.notFound")}
          text={t("articles.notFoundText")}
        />
        <Link className="inline-block font-bold text-[#244b75] underline" to="/artikel-edukasi">
          {t("articles.back")}
        </Link>
      </>
    );
  }

  const judul = pick(language, article.judul_id, article.judul_en);
  const ringkasan = pick(language, article.ringkasan_id, article.ringkasan_en);
  const isi = pick(language, article.isi_id, article.isi_en);
  const paragraf = isi
    .split(/\n{2,}/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  const media = Array.isArray(article.media)
    ? article.media.filter(
        (item) =>
          item &&
          typeof item.url === 'string' &&
          item.url.trim().length > 0 &&
          item.url !== article.gambar_url,
      )
    : [];

  return (
    <>
      <PageTitle eyebrow={t("articles.eyebrow")} title={judul} text={ringkasan} />
      {article.gambar_url && (
        <img
          className="mb-6 max-h-[420px] w-full rounded-2xl border border-[#e4ebf2] object-cover"
          src={article.gambar_url}
          alt={judul}
        />
      )}
      <article className="rounded-2xl border border-[#e4ebf2] bg-white p-9 shadow-[0_8px_24px_rgba(35,68,105,0.06)] max-[560px]:p-5">
        {paragraf.length > 0 ? (
          paragraf.map((item, index) => (
            <p className="m-0 mb-4 text-[15px] leading-relaxed text-[#4d647e] last:mb-0" key={index}>
              {item}
            </p>
          ))
        ) : (
          <p className="m-0 text-sm text-[#647b96]">{t("articles.empty")}</p>
        )}
        {media.length > 0 && (
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            {media.map((item, index) => {
              const keterangan = pick(language, item.keterangan_id, item.keterangan_en);
              return (
                <figure className="m-0 overflow-hidden rounded-xl border border-[#e4ebf2]" key={index}>
                  <img
                    className="max-h-[320px] w-full object-cover"
                    src={item.url}
                    alt={keterangan || `${judul} ${index + 1}`}
                    loading="lazy"
                  />
                  {keterangan && (
                    <figcaption className="m-0 px-4 py-3 text-sm leading-relaxed text-[#647b96]">
                      {keterangan}
                    </figcaption>
                  )}
                </figure>
              );
            })}
          </div>
        )}
        <ArticleQuiz artikelId={article.id} />
        <Link
          className="mt-7 inline-block text-sm font-extrabold text-[#244b75] no-underline hover:underline"
          to="/artikel-edukasi"
        >
          {t("articles.back")}
        </Link>
      </article>
    </>
  );
}

function ArticleQuiz({ artikelId }: { artikelId: number }) {
  const { language, t } = useLanguage();
  const [items, setItems] = useState<Kuis[] | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    let active = true;
    getKuisArtikel(artikelId)
      .then((data) => {
        if (!active) return;
        setItems(data);
        setAnswers({});
      })
      .catch(() => {
        if (active) setItems([]);
      });
    return () => {
      active = false;
    };
  }, [artikelId]);

  if (items === null || items.length === 0) {
    return null;
  }

  return (
    <section className="mt-8 border-t border-[#e4ebf2] pt-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="m-0 text-[10px] font-extrabold uppercase tracking-wider text-[#b08014]">
            {t("articles.quizEyebrow")}
          </p>
          <h2 className="mt-1 mb-0 text-xl font-bold leading-snug text-[#24466e]">
            {t("articles.quizTitle")}
          </h2>
          <p className="mt-1 mb-0 text-sm leading-relaxed text-[#647b96]">
            {t("articles.quizIntro")}
          </p>
        </div>
        {Object.keys(answers).length > 0 && (
          <button
            className="rounded-lg border border-[#c9d8e7] px-4 py-2 text-sm font-bold text-[#24466e] transition-colors hover:bg-[#f3f7fb]"
            type="button"
            onClick={() => setAnswers({})}
          >
            {t("articles.quizRetry")}
          </button>
        )}
      </div>

      <div className="mt-5 grid gap-4">
        {items.map((item, index) => {
          const jawaban = answers[item.id];
          const sudahMenjawab = jawaban !== undefined;
          const jawabanBenar = jawaban === item.jawaban_index;
          const pilihan =
            language === "en" &&
            item.pilihan_en &&
            item.pilihan_en.length === item.pilihan_id.length
              ? item.pilihan_en
              : item.pilihan_id;
          const pembahasan = pick(language, item.pembahasan_id, item.pembahasan_en);

          return (
            <article
              className="rounded-2xl border border-[#e4ebf2] bg-[#fbfdff] p-5"
              key={item.id}
            >
              <p className="m-0 text-[11px] font-extrabold uppercase tracking-wider text-[#7c93ab]">
                {t("articles.quizNumber", { number: index + 1 })}
              </p>
              <h3 className="mt-1.5 mb-0 text-base font-bold leading-relaxed text-[#24466e]">
                {pick(language, item.pertanyaan_id, item.pertanyaan_en)}
              </h3>

              <div className="mt-4 grid gap-2">
                {pilihan.map((teks, pilihanIndex) => {
                  const dipilih = jawaban === pilihanIndex;
                  const benar = pilihanIndex === item.jawaban_index;
                  let stateClass =
                    "border-[#dce5ee] bg-white text-[#345575] hover:border-[#9db4ca] hover:bg-[#f8fafc]";

                  if (sudahMenjawab) {
                    if (benar) {
                      stateClass = "border-[#7bb28a] bg-[#eef8f0] text-[#245c34]";
                    } else if (dipilih) {
                      stateClass = "border-[#d99a9a] bg-[#fdf1f1] text-[#8d2f2f]";
                    } else {
                      stateClass = "border-[#e4ebf2] bg-white text-[#7d8fa3]";
                    }
                  }

                  return (
                    <button
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm font-semibold transition-colors ${stateClass}`}
                      key={`${item.id}-${pilihanIndex}`}
                      type="button"
                      onClick={() =>
                        setAnswers((previous) => ({
                          ...previous,
                          [item.id]: pilihanIndex,
                        }))
                      }
                    >
                      <span>{teks}</span>
                      {sudahMenjawab && benar && <span aria-hidden="true">✓</span>}
                      {sudahMenjawab && dipilih && !benar && <span aria-hidden="true">✕</span>}
                    </button>
                  );
                })}
              </div>

              {sudahMenjawab && (
                <div
                  className={`mt-3 rounded-xl border p-4 text-sm leading-relaxed ${
                    jawabanBenar
                      ? "border-[#b9dcc2] bg-[#eef8f0] text-[#245c34]"
                      : "border-[#e8c5c5] bg-[#fdf1f1] text-[#8d2f2f]"
                  }`}
                >
                  <p className="m-0 font-bold">
                    {jawabanBenar ? t("articles.quizCorrect") : t("articles.quizWrong")}
                  </p>
                  {pembahasan && (
                    <p className="m-0 mt-1">
                      <b>{t("articles.quizExplanation")}:</b> {pembahasan}
                    </p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Progress({
  stage,
  t,
}: {
  stage: number;
  t: (key: string, vars?: Record<string, string | number>) => string;
}) {
  const labels = ["screen.stepStart", "screen.stepNarrow", "screen.stepSigns"];
  return (
    <div className="mb-7">
      <div className="mb-2 flex items-center justify-between gap-3 text-[11px] font-extrabold uppercase tracking-wide text-[#7a8fa6]">
        <span>{t("screen.stepOf", { now: stage + 1, total: 3 })}</span>
        <span className="text-[#a47d12]">{t(labels[stage] ?? labels[0])}</span>
      </div>
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <i
            key={index}
            className={`h-1.5 flex-1 rounded-full ${
              index <= stage ? "bg-[#d4a51c]" : "bg-[#e8eef4]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function Screening() {
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const { setResult } = useScreening();
  const [groups, setGroups] = useState<KelompokData[]>([]);
  const [relasi, setRelasi] = useState<RelasiGejalaPenyakit[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Alur: 0 gejala umum, 1 pertanyaan pembeda, 2 centang gejala khas,
  // 3 riwayat perilaku. Tahap 1 dan 2 sama-sama ditampilkan sebagai tahap 2.
  const [step, setStep] = useState(0);
  const [start, setStart] = useState<string | null>(null);
  const [pool, setPool] = useState<string[]>([]);
  const [candidates, setCandidates] = useState<string[]>([]);
  const [pembeda, setPembeda] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [waktu, setWaktu] = useState("");
  const [alurData, setAlurData] = useState<BundelAlurSkrining | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      getGejalaTerkelompok(),
      // Relasi gejala-penyakit bersifat opsional: bila migrasi 011 belum
      // dijalankan atau tabelnya kosong, halaman tetap memakai kelompok.
      getRelasiGejalaPenyakit().catch(() => [] as RelasiGejalaPenyakit[]),
    ])
      .then(([entries, relasiEntries]) => {
        if (!active) return;
        setGroups(entries);
        setRelasi(relasiEntries);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setGroups([]);
        setRelasi([]);
        setError(
          err instanceof Error ? err.message : t("screen.loadError"),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // t sengaja tidak dimasukkan: pesan error memakai kunci kamus di bawah.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Konten alur dimuat terpisah: bila migrasi 010 belum dijalankan,
  // halaman tetap berjalan memakai cadangan di engine (tanpa error).
  useEffect(() => {
    let active = true;
    getPublishedBundle()
      .then((bundle) => {
        if (active) setAlurData(bundle);
      })
      .catch(() => {
        if (active) setAlurData(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const kodeTersedia = useMemo(
    () => groups.map((entry) => entry.kelompok.kode),
    [groups],
  );

  const kelompokMap = useMemo(
    () => new Map(groups.map((entry) => [entry.kelompok.kode, entry])),
    [groups],
  );

  const semuaGejala = useMemo(
    () =>
      groups.flatMap((entry) =>
        entry.gejala.map((item) => ({
          item,
          kelompok: entry.kelompok.kode,
        })),
      ),
    [groups],
  );

  const gejalaMap = useMemo(
    () => new Map(semuaGejala.map(({ item }) => [item.kode, item])),
    [semuaGejala],
  );

  /**
   * Relasi gejala-penyakit (tabel `gejala_penyakit`) dipetakan balik ke
   * kelompok skrining. Peta penyakit->kelompok dibangun dinamis dari relasi
   * (DB). Bila tabel relasi kosong, mesin memakai keanggotaan kelompok.
   */
  const peta = useMemo(() => bangunPetaPenyakitKelompok(relasi), [relasi]);

  const relasiPerKelompok = useMemo(() => {
    const map = new Map<string, RelasiGejalaPenyakit[]>();
    for (const item of relasi) {
      const kelompok = peta.penyakitKeKelompok[item.penyakit_kode] ?? item.gejala?.kelompok_kode;
      if (!kelompok) continue;
      const daftar = map.get(kelompok) ?? [];
      daftar.push(item);
      map.set(kelompok, daftar);
    }
    return map;
  }, [relasi, peta]);

  const opsiSumber: readonly OpsiAwal[] = useMemo(
    () =>
      alurData && alurData.alur.length > 0 ? alurData.alur : [...OPSI_AWAL],
    [alurData],
  );

  const pembedaSumber: readonly PembedaKelompok[] = useMemo(
    () =>
      alurData && alurData.pembeda.length > 0
        ? alurData.pembeda
        : [...PEMBEDA_KELOMPOK],
    [alurData],
  );

  const khususSumber: readonly PembedaKhusus[] = useMemo(
    () =>
      alurData && alurData.khusus.length > 0
        ? alurData.khusus
        : [...PEMBEDA_KHUSUS],
    [alurData],
  );

  const waktuSumber: readonly OpsiWaktu[] = useMemo(
    () =>
      alurData && alurData.waktu.length > 0 ? alurData.waktu : [...OPSI_WAKTU],
    [alurData],
  );

  const pilihanSumber = useMemo(
    () => alurData?.pilihan ?? [],
    [alurData],
  );

  const rumpunKelompok = useMemo(() => {
    const peta: Record<string, string> = {};
    for (const entry of groups) {
      peta[entry.kelompok.kode] = entry.kelompok.rumpun;
    }
    return peta;
  }, [groups]);

  const opsiAwal = useMemo(
    () => opsiAwalTersedia(opsiSumber, kodeTersedia),
    [opsiSumber, kodeTersedia],
  );

  /**
   * Menyusun basis aturan dari data master.
   *
   * Sumber utama: relasi `gejala_penyakit` yang dapat diubah admin
   * (dipetakan dinamis penyakit->kelompok). Bila relasi belum tersedia,
   * dipakai keanggotaan kelompok + pendukung lintas kelompok (DOC-A DATA-4).
   */
  const penyakitList = useMemo<PenyakitMaster[]>(() => {
    if (groups.length === 0) return DATA_PENYAKIT;

    return groups.map((entry) => {
      const kode = entry.kelompok.kode;
      const relasiKelompok = relasiPerKelompok.get(kode) ?? [];

      let pemicu: GejalaTerkelompok[];
      let pendukung: GejalaTerkelompok[];

      if (relasiKelompok.length > 0) {
        pemicu = relasiKelompok
          .filter((item) => item.peran === "pemicu")
          .map((item) => gejalaMap.get(item.gejala_kode))
          .filter((item): item is GejalaTerkelompok => item !== undefined);
        const kodePemicu = new Set(pemicu.map((item) => item.kode));
        pendukung = relasiKelompok
          .filter((item) => item.peran === "pendukung")
          .map((item) => gejalaMap.get(item.gejala_kode))
          .filter(
            (item): item is GejalaTerkelompok =>
              item !== undefined && !kodePemicu.has(item.kode),
          );
      } else {
        pemicu = entry.gejala.filter((item) => item.peran === "pemicu");
        const kodePemicu = new Set(pemicu.map((item) => item.kode));
        const pendukungMap = new Map<string, GejalaTerkelompok>();
        for (const item of entry.gejala) {
          if (item.peran === "pendukung") pendukungMap.set(item.kode, item);
        }
        for (const { item } of semuaGejala) {
          if ((item.juga_pendukung_kelompok ?? []).includes(kode)) {
            pendukungMap.set(item.kode, item);
          }
        }
        pendukung = [...pendukungMap.values()].filter(
          (item) => !kodePemicu.has(item.kode),
        );
      }

      return {
        kode: kode as KategoriPenyakit,
        nama: pick(language, entry.kelompok.nama_id, entry.kelompok.nama_en),
        saran:
          pick(
            language,
            entry.kelompok.saran_pemeriksaan_id,
            entry.kelompok.saran_pemeriksaan_en,
          ) || undefined,
        gejalaPemicu: pemicu.map((item) => ({
          kode: item.kode,
          nama: pick(language, item.nama_id, item.nama_en),
          tipe: "Pemicu" as TipeGejala,
          bobot: BOBOT_PEMCU,
        })),
        gejalaPendukung: pendukung.map((item) => ({
          kode: item.kode,
          nama: pick(language, item.nama_id, item.nama_en),
          tipe: "Pendukung" as TipeGejala,
          bobot: BOBOT_PENUKUNG,
        })),
      };
    });
  }, [groups, semuaGejala, language, relasiPerKelompok, gejalaMap]);

  /** Gejala yang relevan untuk kelompok kandidat saat ini. */
  const hitungGejala = useCallback(
    (kandidat: readonly string[]) => {
      const terlihat = new Map<
        string,
        { item: GejalaTerkelompok; peran: "pemicu" | "pendukung" }
      >();
      const tambah = (
        item: GejalaTerkelompok,
        peran: "pemicu" | "pendukung" = item.peran,
      ) => {
        if (!terlihat.has(item.kode)) {
          terlihat.set(item.kode, { item, peran });
        }
      };

      for (const kode of kandidat) {
        const relasiKelompok = relasiPerKelompok.get(kode) ?? [];
        if (relasiKelompok.length > 0) {
          for (const relasiItem of relasiKelompok) {
            const item = gejalaMap.get(relasiItem.gejala_kode);
            if (item) tambah(item, relasiItem.peran);
          }
          continue;
        }

        const entry = kelompokMap.get(kode);
        if (!entry) continue;
        for (const item of entry.gejala) tambah(item);
        for (const { item } of semuaGejala) {
          if ((item.juga_pendukung_kelompok ?? []).includes(kode)) {
            tambah(item, "pendukung");
          }
        }
      }

      const daftar = [...terlihat.values()];
      const { paparan, gejala } = pisahkanPaparan(daftar);
      return {
        paparan,
        pemicu: gejala.filter((entry) => entry.peran === "pemicu"),
        pendukung: gejala.filter((entry) => entry.peran === "pendukung"),
      };
    },
    [kelompokMap, semuaGejala, relasiPerKelompok, gejalaMap],
  );

  const gejalaTampil = useMemo(
    () => hitungGejala(candidates),
    [candidates, hitungGejala],
  );

  const namaGejala = (item: GejalaTerkelompok) =>
    pick(language, item.nama_id, item.nama_en) || item.kode;

  const labelOpsi = (opsi: {
    label_id: string;
    label_en: string | null;
  }) => pick(language, opsi.label_id, opsi.label_en) || opsi.label_id;

  const opsiStart = opsiSumber.find((item) => item.kode === start) ?? null;
  const opsiWaktuAktif = cariOpsiWaktu(waktuSumber, waktu);

  const opsiKhususTampil = useMemo(
    () =>
      khususSumber.filter(
        (opsi) =>
          opsi.singkirkan_rumpun.length === 0 ||
          pool.some((kode) =>
            opsi.singkirkan_rumpun.includes(rumpunKelompok[kode] ?? ""),
          ),
      ),
    [khususSumber, pool, rumpunKelompok],
  );

  /**
   * Pilihan langkah kedua dari admin. Bila keluhan utama yang dipilih
   * belum punya pilihan terbit, halaman kembali memakai kelompok
   * kandidat seperti sebelum migrasi 012.
   */
  const pilihanTampil = useMemo(
    () =>
      pilihanSumber.filter(
        (item) =>
          item.alur_kode === start &&
          item.kandidat_kelompok.some((kode) => kodeTersedia.includes(kode)),
      ),
    [pilihanSumber, start, kodeTersedia],
  );

  const opsiPembedaTampil = useMemo(
    () =>
      pilihanTampil.length > 0
        ? pilihanTampil.map((item) => ({
            kode: item.kode,
            label: labelOpsi(item),
          }))
        : pool.map((kode) => {
            const deskripsi = pembedaSumber.find(
              (item) => item.kelompok_kode === kode,
            );
            const kunci = `screen.distinguish.${kode}`;
            const teksDistinguisih = t(kunci);
            // t() mengembalikan key-nya sendiri bila tidak ada terjemahan,
            // jadi dibandingkan dulu sebelum dipakai sebagai label.
            const teks = teksDistinguisih === kunci ? null : teksDistinguisih;
            return {
              kode,
              label:
                pick(language, deskripsi?.deskripsi_id, deskripsi?.deskripsi_en) ||
                teks ||
                kelompokMap.get(kode)?.kelompok.nama_id ||
                kode,
            };
          }),
    // labelOpsi stabil per render dan hanya membaca language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pilihanTampil, pool, pembedaSumber, language, t],
  );

  const tampilWaktu = useMemo(
    () => perluTanyaWaktuPaparan(candidates, rumpunKelompok),
    [candidates, rumpunKelompok],
  );

  const mulai = (opsi: OpsiAwal) => {
    const pilihanOpsi = pilihanSumber.filter(
      (item) =>
        item.alur_kode === opsi.kode &&
        item.kandidat_kelompok.some((kode) => kodeTersedia.includes(kode)),
    );
    // Satu pilihan tidak perlu ditanyakan; langsung pakai kelompoknya.
    const tunggal = pilihanOpsi.length === 1 ? pilihanOpsi[0] : null;
    setStart(opsi.kode);
    setPool([...opsi.kandidat_kelompok]);
    setCandidates(
      tunggal
        ? kandidatDariPilihan(tunggal, opsi.kandidat_kelompok, kodeTersedia)
        : [...opsi.kandidat_kelompok],
    );
    setPembeda(tunggal ? tunggal.kode : null);
    setSelected([]);
    setWaktu(waktuSumber[0]?.kode ?? "");
    setError("");
    setStep(
      tunggal
        ? 2
        : opsi.kandidat_kelompok.length > 1 || pilihanOpsi.length > 1
          ? 1
          : 2,
    );
  };

  const lanjutPembeda = () => {
    if (!pembeda) {
      setError(t("screen.pickOne"));
      return;
    }
    const pilihanAktif = pilihanTampil.find((item) => item.kode === pembeda);
    const sempit = pilihanAktif
      ? kandidatDariPilihan(pilihanAktif, pool, kodeTersedia)
      : terapkanPembeda(
          pembeda,
          pool,
          kodeTersedia,
          khususSumber,
          rumpunKelompok,
        );
    const ringkas = hitungGejala(sempit);
    const tersedia = new Set(
      [...ringkas.paparan, ...ringkas.pemicu, ...ringkas.pendukung].map(
        (entry) => entry.item.kode,
      ),
    );
    setCandidates(sempit);
    setSelected((previous) => previous.filter((kode) => tersedia.has(kode)));
    setError("");
    setStep(2);
  };

  const kembali = () => {
    setError("");
    if (step === 3) {
      setStep(2);
      return;
    }
    if (step === 2) {
      const adaPilihan =
        pilihanTampil.length > 1 ||
        (pilihanTampil.length === 0 && pool.length > 1);
      setStep(adaPilihan ? 1 : 0);
      return;
    }
    setStep(0);
  };

  /** Tahap 2 selesai dicentang; riwayat perilaku ditanyakan terakhir. */
  const lanjutGejala = () => {
    setError("");
    setStep(3);
  };

  // Tiga tahap yang terlihat pengguna: langkah pembeda dan centang gejala
  // sama-sama bagian dari tahap "Gejala khas".
  const stage = step === 0 ? 0 : step <= 2 ? 1 : 2;

  const toggle = (code: string) => {
    setError("");
    setSelected((previous) =>
      previous.includes(code)
        ? previous.filter((item) => item !== code)
        : [...previous, code],
    );
  };

  const submit = async () => {
    if (selected.length === 0) {
      setError(t("screen.pickSymptom"));
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const kandidatPenyakit = penyakitList.filter((penyakit) =>
        candidates.includes(penyakit.kode),
      );
      const penilaian = nilaiKelompok(kandidatPenyakit, selected);
      const terpicu = urutkanTerpicu(penilaian);

      const rekomendasi: Rekomendasi[] = terpicu.map((item) => ({
        kelompok: item.kode as Rekomendasi["kelompok"],
        judul: item.nama,
        saran:
          penyakitList.find((penyakit) => penyakit.kode === item.kode)?.saran ??
          "",
        gejala_pemicu: item.gejalaPemicu,
        gejala_pendukung: item.gejalaPendukung,
      }));

      // Simpan nama gejala dua bahasa agar halaman hasil bisa berganti
      // bahasa tanpa permintaan jaringan tambahan (tetap di memori saja).
      const namaGejalaDua: Record<string, { id: string; en: string | null }> = {};
      const kodePaparan = new Set<string>();
      for (const { item } of semuaGejala) {
        namaGejalaDua[item.kode] = { id: item.nama_id, en: item.nama_en };
        if (item.jenis === "paparan") kodePaparan.add(item.kode);
      }

      setResult({
        peringatan: t("result.warning"),
        rekomendasi,
        nama_gejala: namaGejalaDua,
        gejala_dipilih: selected,
        gejala_paparan: selected.filter((kode) => kodePaparan.has(kode)),
        penilaian: penilaian.map((item) => ({
          kelompok: item.kode,
          judul: item.nama,
          terpicu: item.terpicu,
          pemicu: item.gejalaPemicu,
          pendukung: item.gejalaPendukung,
        })),
        darurat_pep:
          tampilWaktu && perluPeringatanPep(waktuSumber, waktu),
      });
      navigate("/hasil");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("screen.error"));
    } finally {
      setSubmitting(false);
    }
  };

  const kartuOpsi =
    "flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left text-[#24466e] cursor-pointer transition-colors";
  const kartuOpsiDiam =
    "border-[#dce5ee] bg-white hover:border-[#355e8a] hover:bg-[#f3f8fc]";
  const kartuOpsiAktif = "border-[#1d4ed8] bg-[#edf4fa]";

  const tombolSekunder =
    "inline-flex min-h-[46px] max-[560px]:min-h-[48px] max-[560px]:w-full items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-[#27496f] bg-white hover:bg-[#edf3f8] disabled:opacity-50 cursor-pointer transition-colors";

  const tombolUtama =
    "inline-flex min-h-[46px] max-[560px]:min-h-[48px] max-[560px]:w-full items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] disabled:opacity-50 cursor-pointer transition-colors";

  return (
    <>
      <PageTitle
        eyebrow={t("screen.eyebrow")}
        title={t("screen.title")}
        text={t("screen.text")}
      />
      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5">
        {loading ? (
          <div className="p-5 rounded-xl text-[15px] leading-relaxed bg-[#edf4fa] text-[#345575]">
            {t("screen.loading")}
          </div>
        ) : error && groups.length === 0 ? (
          <div
            className="flex items-center justify-between gap-4 p-5 rounded-xl text-[15px] leading-relaxed bg-[#fff0ef] text-[#9d3333] max-[560px]:flex-col max-[560px]:items-start"
            role="alert"
          >
            <span>{t("screen.loadError")}</span>
            <button
              className="py-2 px-3 border border-current rounded-lg bg-transparent text-inherit font-bold cursor-pointer max-[560px]:min-h-10"
              onClick={() => window.location.reload()}
            >
              {t("screen.retry")}
            </button>
          </div>
        ) : (
          <>
            <Progress stage={stage} t={t} />

            {step === 0 && (
              <>
                <h2 className="m-0 mb-2 text-xl font-bold text-[#24466e]">
                  {t("screen.startTitle")}
                </h2>
                <p className="mt-0 mb-5.5 text-[#6b819a] text-[15px]">
                  {t("screen.startHint")}
                </p>
                {opsiAwal.length === 0 ? (
                  <div className="p-5 rounded-xl text-[15px] leading-relaxed bg-[#fff1c9] text-[#715b26]">
                    {t("screen.noOptions")}
                  </div>
                ) : (
                  <div className="grid gap-2.5">
                    {opsiAwal.map((opsi) => (
                      <button
                        key={opsi.kode}
                        type="button"
                        className={`${kartuOpsi} ${kartuOpsiDiam}`}
                        onClick={() => mulai(opsi)}
                      >
                        <span className="text-[15px] font-semibold leading-snug">
                          {labelOpsi(opsi)}
                        </span>
                        <span aria-hidden="true" className="text-[#a47d12]">
                          →
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {step === 1 && (
              <>
                <h2 className="m-0 mb-2 text-xl font-bold text-[#24466e]">
                  {t("screen.narrowTitle")}
                </h2>
                <p className="mt-0 mb-5.5 text-[#6b819a] text-[15px]">
                  {t("screen.narrowHint")}
                </p>
                <div className="grid gap-2.5">
                  {opsiPembedaTampil.map((opsi) => {
                    const aktif = pembeda === opsi.kode;
                    return (
                      <button
                        key={opsi.kode}
                        type="button"
                        aria-pressed={aktif}
                        className={`${kartuOpsi} ${
                          aktif ? kartuOpsiAktif : kartuOpsiDiam
                        }`}
                        onClick={() => {
                          setPembeda(opsi.kode);
                          setError("");
                        }}
                      >
                        <span className="text-[14.5px] leading-snug">
                          {opsi.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className={
                            aktif
                              ? "text-[#1d4ed8] font-bold"
                              : "text-[#a47d12]"
                          }
                        >
                          {aktif ? "✓" : "→"}
                        </span>
                      </button>
                    );
                  })}
                  {opsiKhususTampil.map((opsi) => {
                    const aktif = pembeda === opsi.kode;
                    return (
                      <button
                        key={opsi.kode}
                        type="button"
                        aria-pressed={aktif}
                        className={`${kartuOpsi} border-dashed ${
                          aktif ? kartuOpsiAktif : kartuOpsiDiam
                        }`}
                        onClick={() => {
                          setPembeda(opsi.kode);
                          setError("");
                        }}
                      >
                        <span className="text-[14.5px] leading-snug">
                          {labelOpsi(opsi)}
                        </span>
                        <span
                          aria-hidden="true"
                          className={
                            aktif
                              ? "text-[#1d4ed8] font-bold"
                              : "text-[#a47d12]"
                          }
                        >
                          {aktif ? "✓" : "→"}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {error && (
                  <p
                    role="alert"
                    className="mt-4 mb-0 p-3 rounded-lg bg-[#fff0ef] text-[#9d3333] text-sm font-bold"
                  >
                    {error}
                  </p>
                )}
                <div className="mt-7 flex flex-wrap justify-between gap-3 max-[560px]:flex-col">
                  <button
                    type="button"
                    className={tombolSekunder}
                    onClick={kembali}
                  >
                    {t("screen.back")}
                  </button>
                  <button
                    type="button"
                    className={tombolUtama}
                    onClick={lanjutPembeda}
                  >
                    {t("screen.next")}
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                {start && opsiStart && (
                  <span className="mb-5 block text-[11px] font-extrabold uppercase tracking-wide text-[#a47d12]">
                    {labelOpsi(opsiStart)}
                  </span>
                )}

                <h2 className="m-0 mb-2 text-xl font-bold text-[#24466e]">
                  {t("screen.checkTitle")}
                </h2>
                <p className="mt-0 mb-2 text-[#6b819a] text-[15px]">
                  {t("screen.checkHint")}
                </p>
                <p className="mt-0 mb-5 text-xs font-bold text-[#a47d12]">
                  {t("screen.selected", { count: selected.length })}
                </p>

                {(
                  [
                    ["pemicu", "screen.triggerHeading", "screen.triggerHint"],
                    ["pendukung", "screen.supportHeading", "screen.supportHint"],
                  ] as const
                ).map(([bagian, judul, petunjuk]) => {
                  const daftar =
                    bagian === "pemicu"
                      ? gejalaTampil.pemicu
                      : gejalaTampil.pendukung;
                  if (!daftar.length) return null;
                  return (
                    <div key={bagian} className="mt-5">
                      <h3 className="m-0 mb-1 text-[12px] font-extrabold uppercase tracking-wide text-[#7a8fa6]">
                        {t(judul)}
                      </h3>
                      <p className="mt-0 mb-3 text-xs text-[#8698ab]">
                        {t(petunjuk)}
                      </p>
                      <div className="grid grid-cols-2 gap-x-4.5 gap-y-2.5 max-[560px]:grid-cols-1">
                        {daftar.map(({ item }) => {
                          const isChecked = selected.includes(item.kode);
                          return (
                            <label
                              key={item.kode}
                              className={`flex min-h-[52px] cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 text-sm leading-snug transition-colors ${
                                isChecked
                                  ? "border-[#355e8a] bg-[#edf4fa] text-[#203f66]"
                                  : "border-[#dce5ee] text-[#345575] hover:bg-[#f8fafc]"
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="mt-0.5 h-4.5 w-4.5 shrink-0 cursor-pointer accent-[#254a73]"
                                checked={isChecked}
                                onChange={() => toggle(item.kode)}
                              />
                              <span>{namaGejala(item)}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {gejalaTampil.pemicu.length === 0 &&
                  gejalaTampil.pendukung.length === 0 && (
                    <div className="p-5 rounded-xl text-[15px] leading-relaxed bg-[#fff1c9] text-[#715b26]">
                      {t("screen.noSigns")}
                    </div>
                  )}

                {error && (
                  <p
                    role="alert"
                    className="mt-4 mb-0 p-3 rounded-lg bg-[#fff0ef] text-[#9d3333] text-sm font-bold"
                  >
                    {error}
                  </p>
                )}

                <div className="mt-7 flex flex-wrap justify-between gap-3 max-[560px]:flex-col">
                  <button
                    type="button"
                    className={tombolSekunder}
                    onClick={kembali}
                  >
                    {t("screen.back")}
                  </button>
                  <div className="flex gap-3 max-[560px]:w-full max-[560px]:flex-col">
                    <button
                      type="button"
                      className={tombolSekunder}
                      disabled={!selected.length}
                      onClick={() => setSelected([])}
                    >
                      {t("screen.clear")}
                    </button>
                    <button
                      type="button"
                      className={tombolUtama}
                      onClick={lanjutGejala}
                    >
                      {t("screen.next")}
                    </button>
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2 className="m-0 mb-2 text-xl font-bold text-[#24466e]">
                  {t("screen.behaviorTitle")}
                </h2>
                <p className="mt-0 mb-2 text-[#6b819a] text-[15px]">
                  {t("screen.behaviorHint")}
                </p>
                <p className="mt-0 mb-5 text-xs font-bold text-[#a47d12]">
                  {t("screen.selected", { count: selected.length })}
                </p>

                {gejalaTampil.paparan.length > 0 ? (
                  <div className="grid grid-cols-2 gap-x-4.5 gap-y-2.5 max-[560px]:grid-cols-1">
                    {gejalaTampil.paparan.map(({ item }) => {
                      const isChecked = selected.includes(item.kode);
                      return (
                        <label
                          key={item.kode}
                          className={`flex min-h-[52px] cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 text-sm leading-snug transition-colors ${
                            isChecked
                              ? "border-[#355e8a] bg-[#edf4fa] text-[#203f66]"
                              : "border-[#dce5ee] text-[#345575] hover:bg-[#f8fafc]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="mt-0.5 h-4.5 w-4.5 shrink-0 cursor-pointer accent-[#254a73]"
                            checked={isChecked}
                            onChange={() => toggle(item.kode)}
                          />
                          <span>{namaGejala(item)}</span>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-5 rounded-xl text-[15px] leading-relaxed bg-[#fff1c9] text-[#715b26]">
                    {t("screen.noExposure")}
                  </div>
                )}

                {tampilWaktu && (
                  <div className="mt-6 rounded-xl border border-[#dce5ee] bg-[#f8fafc] p-4">
                    <label
                      htmlFor="waktu-paparan"
                      className="block text-sm font-bold text-[#24466e]"
                    >
                      {t("screen.timeTitle")}
                    </label>
                    <p className="mt-1 mb-2 text-xs leading-relaxed text-[#647b96]">
                      {t("screen.timeHint")}
                    </p>
                    <select
                      id="waktu-paparan"
                      value={waktu}
                      onChange={(event) => setWaktu(event.target.value)}
                      className="w-full max-w-sm rounded-lg border border-[#c9d8e7] bg-white p-2.5 text-[#24466e]"
                    >
                      {waktuSumber.map((opsi) => (
                        <option key={opsi.kode} value={opsi.kode}>
                          {labelOpsi(opsi)}
                        </option>
                      ))}
                    </select>
                    {opsiWaktuAktif?.peringatan_pep && (
                      <p
                        role="alert"
                        className="mt-3 rounded-lg bg-[#fee2e2] p-3 text-sm font-bold leading-relaxed text-[#991b1b]"
                      >
                        {pick(
                          language,
                          opsiWaktuAktif.peringatan_id,
                          opsiWaktuAktif.peringatan_en,
                        ) || t("screen.pepNow")}
                      </p>
                    )}
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="mt-4 mb-0 p-3 rounded-lg bg-[#fff0ef] text-[#9d3333] text-sm font-bold"
                  >
                    {error}
                  </p>
                )}

                <div className="mt-7 flex flex-wrap justify-between gap-3 max-[560px]:flex-col">
                  <button
                    type="button"
                    className={tombolSekunder}
                    onClick={kembali}
                  >
                    {t("screen.back")}
                  </button>
                  <div className="flex gap-3 max-[560px]:w-full max-[560px]:flex-col">
                    <button
                      type="button"
                      className={tombolSekunder}
                      disabled={!selected.length}
                      onClick={() => setSelected([])}
                    >
                      {t("screen.clear")}
                    </button>
                    <button
                      type="button"
                      className={tombolUtama}
                      disabled={submitting}
                      onClick={submit}
                    >
                      {submitting
                        ? t("screen.submitting")
                        : t("screen.submit")}
                    </button>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </section>
    </>
  );
}


function RincianRekomendasi({
  rekomendasi,
  isHiv,
}: {
  rekomendasi: RekomendasiLab | null;
  isHiv: boolean;
}) {
  const { language, t } = useLanguage();
  const pemeriksaan = pick(
    language,
    rekomendasi?.pemeriksaan_id,
    rekomendasi?.pemeriksaan_en,
  ).trim();
  const alasan = pick(
    language,
    rekomendasi?.alasan_ilmiah_id,
    rekomendasi?.alasan_ilmiah_en,
  ).trim();
  const kosong = t("common.notFilled");

  return (
    <dl className="mt-3 grid gap-2.5 text-sm">
      <div>
        <dt className="m-0 text-xs font-extrabold uppercase tracking-wide text-[#7a8fa6]">
          {t("result.pemeriksaan")}
        </dt>
        <dd className="m-0 mt-1 text-[#345575]">{pemeriksaan || kosong}</dd>
      </div>
      <div>
        <dt className="m-0 text-xs font-extrabold uppercase tracking-wide text-[#7a8fa6]">
          {t("result.alasan")}
        </dt>
        <dd className="m-0 mt-1 text-[#345575]">{alasan || kosong}</dd>
      </div>
      {isHiv && (
        <div>
          <dt className="m-0 text-xs font-extrabold uppercase tracking-wide text-[#7a8fa6]">
            {t("result.window")}
          </dt>
          <dd className="m-0 mt-1 text-[#345575]">
            {rekomendasi?.window_maks_hari != null
              ? t("result.windowValue", { hari: rekomendasi.window_maks_hari })
              : kosong}
          </dd>
        </div>
      )}
    </dl>
  );
}

function Results() {
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const { result, setResult } = useScreening();

  const reset = () => {
    setResult(null);
    navigate("/skrining");
  };

  const [rekomendasiList, setRekomendasiList] = useState<RekomendasiLab[] | null>(null);
  const [rekomendasiGagal, setRekomendasiGagal] = useState(false);
  const [peta, setPeta] = useState<{ kelompokKePenyakit: Record<string, string> }>({
    kelompokKePenyakit: {},
  });
  const [rumpunByKelompok, setRumpunByKelompok] = useState<Record<string, string>>({});
  const [izin, setIzin] = useState(false);
  const [mengirimIzin, setMengirimIzin] = useState(false);
  const [izinTerkirim, setIzinTerkirim] = useState(false);
  const [izinError, setIzinError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      getRekomendasiLab(),
      getRelasiGejalaPenyakit().catch(() => [] as RelasiGejalaPenyakit[]),
      getGejalaTerkelompok().catch(() => [] as KelompokData[]),
    ])
      .then(([data, relasi, groups]) => {
        if (!active) return;
        setRekomendasiList(data);
        setPeta(bangunPetaPenyakitKelompok(relasi));
        setRumpunByKelompok(
          Object.fromEntries(groups.map((entry) => [entry.kelompok.kode, entry.kelompok.rumpun])),
        );
      })
      .catch(() => {
        if (active) {
          setRekomendasiList([]);
          setRekomendasiGagal(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const namaGejala = (kode: string) => {
    const entry = result?.nama_gejala?.[kode];
    if (!entry) return kode;
    return pick(language, entry.id, entry.en) || kode;
  };

  const ubahIzin = async (checked: boolean) => {
    setIzin(checked);
    if (!checked || izinTerkirim || mengirimIzin || !result) return;

    setMengirimIzin(true);
    setIzinError("");
    try {
      await catatSkrining(
        result.rekomendasi[0]?.kelompok ?? null,
        result.gejala_dipilih ?? [],
      );
      setIzinTerkirim(true);
    } catch (err) {
      setIzin(false);
      setIzinError(err instanceof Error ? err.message : t("consent.error"));
    } finally {
      setMengirimIzin(false);
    }
  };

  return (
    <>
      <PageTitle
        eyebrow={t("result.eyebrow")}
        title={t("result.title")}
        text={t("result.text")}
      />
      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-7.5 max-[560px]:py-5.5 max-[560px]:px-4.5">
        {result ? (
          <>
            {result.darurat_pep && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-[#f3b4b4] bg-[#fee2e2] p-4 text-[#991b1b]"
              >
                <b className="block text-sm font-extrabold">
                  {t("result.pepAlert")}
                </b>
                <span className="mt-1 block text-sm leading-relaxed">
                  {t("result.pepText")}
                </span>
              </div>
            )}

            {result.rekomendasi.length > 0 && (
              <p
                className={`mb-4 rounded-xl px-4 py-3 text-sm font-bold leading-relaxed ${
                  result.rekomendasi.length === 1
                    ? "bg-[#e8f3ec] text-[#1d6a41]"
                    : "bg-[#fff1c9] text-[#715b26]"
                }`}
              >
                {result.rekomendasi.length === 1
                  ? t("result.narrowOne")
                  : t("result.narrowMany")}
              </p>
            )}

            {result.rekomendasi.length ? (
            <div className="grid gap-3.5">
              {result.rekomendasi.map((item) => {
                const rekomendasi = rekomendasiUntukKelompok(
                  item.kelompok,
                  rekomendasiList ?? [],
                  peta.kelompokKePenyakit,
                );
                const saran =
                  pick(
                    language,
                    rekomendasi?.tindak_lanjut_id,
                    rekomendasi?.tindak_lanjut_en,
                  ) || item.saran;
                const kodePaparan = new Set(result.gejala_paparan ?? []);
                const paparan = [
                  ...item.gejala_pemicu,
                  ...item.gejala_pendukung,
                ].filter((kode) => kodePaparan.has(kode));
                const pemicu = item.gejala_pemicu.filter(
                  (kode) => !kodePaparan.has(kode),
                );
                const pendukung = item.gejala_pendukung.filter(
                  (kode) => !kodePaparan.has(kode),
                );
                return (
                  <article
                    className="p-5 border-l-4 border-[#d4a51c] rounded-xl bg-[#f8fafc]"
                    key={item.kelompok}
                  >
                    <span className="text-[#a47d12] text-xs font-extrabold uppercase tracking-wide">
                      {t("result.indication")}
                    </span>
                    <h2 className="my-1.5 text-xl font-bold text-[#24466e]">
                      {item.judul}
                    </h2>
                    <p className="m-0 text-[#607994] leading-relaxed">
                      {saran}
                    </p>
                    {rekomendasiList === null ? (
                      <p className="mb-0 mt-3 text-xs text-[#647b96]">
                        {t("labs.loading")}
                      </p>
                    ) : rekomendasiGagal ? (
                      <p className="mb-0 mt-3 text-xs font-bold text-[#a12c2c]" role="alert">
                        {t("labs.error")}
                      </p>
                    ) : (
                      <RincianRekomendasi
                        rekomendasi={rekomendasi}
                        isHiv={adalahKelompokHiv(item.kelompok, rumpunByKelompok)}
                      />
                    )}
                    {paparan.length > 0 && (
                      <small className="block mt-3.5 text-[#607994] font-bold text-xs">
                        {t("result.exposureMatched", {
                          list: paparan.map(namaGejala).join(", "),
                        })}
                      </small>
                    )}
                    {pemicu.length > 0 && (
                      <small className="block mt-3.5 text-[#607994] font-bold text-xs">
                        {t("result.matched", {
                          list: pemicu.map(namaGejala).join(", "),
                        })}
                      </small>
                    )}
                    {pendukung.length > 0 && (
                      <small className="block mt-3.5 text-[#607994] font-bold text-xs">
                        {t("result.additional", {
                          list: pendukung.map(namaGejala).join(", "),
                        })}
                      </small>
                    )}
                    <details className="mt-3">
                      <summary className="cursor-pointer text-xs font-bold text-[#27496f]">
                        {t("result.why")}
                      </summary>
                      <p className="mt-2 mb-0 text-xs leading-relaxed text-[#607994]">
                        {t("result.whyRule")}
                      </p>
                    </details>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="py-5">
              <h2 className="my-1.5 text-xl font-bold text-[#24466e]">
                {t("result.emptyTitle")}
              </h2>
              <p className="m-0 text-[#607994] leading-relaxed">
                {t("result.emptyText")}
              </p>
            </div>
          )}

            {result.penilaian && result.penilaian.length > 0 && (
              <section className="mt-5">
                <h3 className="m-0 mb-2 text-sm font-extrabold uppercase tracking-wide text-[#7a8fa6]">
                  {t("result.summaryTitle")}
                </h3>
                <div className="grid gap-2">
                  {result.penilaian.map((item) => {
                    const tag = item.terpicu
                      ? result.rekomendasi.length === 1
                        ? t("result.primary")
                        : t("result.stillPossible")
                      : t("result.eliminated");
                    return (
                      <article
                        key={item.kelompok}
                        className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 ${
                          item.terpicu
                            ? "border-[#c9d8e7] bg-white"
                            : "border-[#e4ebf2] bg-[#f8fafc] opacity-70"
                        }`}
                      >
                        <div>
                          <b className="block text-[14.5px] text-[#24466e]">
                            {item.judul}
                          </b>
                          {!item.terpicu && (
                            <span className="mt-1 block text-xs leading-relaxed text-[#8698ab]">
                              {t("result.eliminatedText")}
                            </span>
                          )}
                        </div>
                        <span
                          className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${
                            item.terpicu
                              ? "border-[#1d6a41] text-[#1d6a41]"
                              : "border-[#8698ab] text-[#8698ab]"
                          }`}
                        >
                          {tag}
                        </span>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        ) : (
          <div className="py-5">
            <h2 className="my-1.5 text-xl font-bold text-[#24466e]">
              {t("result.noneTitle")}
            </h2>
            <p className="m-0 text-[#607994] leading-relaxed">
              {t("result.noneText")}
            </p>
          </div>
        )}
        <p className="mt-5.5 p-4.5 rounded-xl bg-[#fff1c9] text-[#715b26] text-sm leading-relaxed">
          <b className="font-bold">{t("result.important")}</b> {t("result.warning")}
        </p>

        {result && (
          <section className="mt-5 rounded-xl border border-[#dce5ee] bg-[#f8fafc] p-4.5">
            <label className="flex cursor-pointer items-start gap-3 text-sm text-[#345575]">
              <input
                type="checkbox"
                className="mt-0.5 h-4.5 w-4.5 shrink-0 accent-[#254a73]"
                checked={izin}
                disabled={mengirimIzin || izinTerkirim}
                onChange={(event) => void ubahIzin(event.target.checked)}
              />
              <span>
                <b className="block text-[#24466e]">{t("consent.title")}</b>
                <span className="mt-1 block text-xs leading-relaxed text-[#647b96]">
                  {t("consent.text")}
                </span>
              </span>
            </label>
            {mengirimIzin && (
              <p className="mb-0 mt-2 text-xs font-bold text-[#647b96]">{t("consent.sending")}</p>
            )}
            {izinTerkirim && (
              <p className="mb-0 mt-2 text-xs font-bold text-[#1d6a41]">{t("consent.sent")}</p>
            )}
            {izinError && (
              <p className="mb-0 mt-2 text-xs font-bold text-[#a12c2c]">{izinError}</p>
            )}
          </section>
        )}

        {result && <FaskesFinder compact />}

        <button
          className="mt-6 inline-flex min-h-[46px] max-[560px]:min-h-[48px] max-[560px]:w-full items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] cursor-pointer transition-colors"
          type="button"
          onClick={reset}
        >
          {t("result.retry")}
        </button>
      </section>
    </>
  );
}

function Labs() {
  const { language, t } = useLanguage();
  const [rekomendasiList, setRekomendasiList] = useState<RekomendasiLab[] | null>(null);
  const [penyakitList, setPenyakitList] = useState<Penyakit[]>([]);
  const [peta, setPeta] = useState<{ penyakitKeKelompok: Record<string, string> }>({
    penyakitKeKelompok: {},
  });
  const [rumpunByKelompok, setRumpunByKelompok] = useState<Record<string, string>>({});
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      getRekomendasiLab(),
      // Nama penyakit hanya pelengkap judul; rekomendasi tetap tampil bila gagal.
      getPenyakitPublished().catch(() => [] as Penyakit[]),
      getRelasiGejalaPenyakit().catch(() => [] as RelasiGejalaPenyakit[]),
      getGejalaTerkelompok().catch(() => [] as KelompokData[]),
    ])
      .then(([rekomendasi, penyakit, relasi, groups]) => {
        if (!active) return;
        setRekomendasiList(rekomendasi);
        setPenyakitList(penyakit);
        setPeta(bangunPetaPenyakitKelompok(relasi));
        setRumpunByKelompok(
          Object.fromEntries(groups.map((entry) => [entry.kelompok.kode, entry.kelompok.rumpun])),
        );
      })
      .catch(() => {
        if (active) {
          setRekomendasiList([]);
          setGagal(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const namaPenyakit = (kode: string) => {
    const item = penyakitList.find((penyakit) => penyakit.kode === kode);
    return pick(language, item?.nama_id, item?.nama_en) || kode;
  };

  return (
    <>
      <PageTitle
        eyebrow={t("labs.eyebrow")}
        title={t("labs.title")}
        text={t("labs.text")}
      />
      {rekomendasiList === null ? (
        <Card title={t("labs.cardTitle")}>
          <p className="m-0">{t("labs.loading")}</p>
        </Card>
      ) : gagal ? (
        <Card title={t("labs.cardTitle")}>
          <p className="m-0 text-[#a12c2c]" role="alert">
            {t("labs.error")}
          </p>
        </Card>
      ) : rekomendasiList.length === 0 ? (
        <Card title={t("labs.cardTitle")}>
          <p className="m-0">{t("labs.empty")}</p>
        </Card>
      ) : (
        rekomendasiList.map((item) => {
          const kelompok = peta.penyakitKeKelompok[item.penyakit_kode] ?? "";
          const tindakLanjut = pick(
            language,
            item.tindak_lanjut_id,
            item.tindak_lanjut_en,
          ).trim();
          return (
            <Card key={item.id} title={namaPenyakit(item.penyakit_kode)}>
              <RincianRekomendasi
                rekomendasi={item}
                isHiv={adalahKelompokHiv(kelompok, rumpunByKelompok)}
              />
              <p className="m-0 mt-3 text-sm text-[#345575]">
                <b className="font-bold text-[#24466e]">
                  {t("labs.tindakLanjut")}:
                </b>{" "}
                {tindakLanjut || t("common.notFilled")}
              </p>
            </Card>
          );
        })
      )}
      <FaskesFinder />
    </>
  );
}

export default function Home() {
  const path = useLocation().pathname;
  const artikelSlug = path.startsWith("/artikel-edukasi/")
    ? decodeURIComponent(path.slice("/artikel-edukasi/".length))
    : "";
  const page =
    path === "/latar-belakang" ? (
      <Background />
    ) : path === "/metodologi" ? (
      <Methodology />
    ) : path === "/artikel-edukasi" ? (
      <Articles />
    ) : artikelSlug ? (
      <ArticleDetail key={artikelSlug} slug={artikelSlug} />
    ) : path === "/skrining" || path === "/skrining-awal" ? (
      <Screening />
    ) : path === "/hasil" ? (
      <Results />
    ) : path === "/rekomendasi-lab" ? (
      <Labs />
    ) : (
      <HomePage />
    );
  return <Layout>{page}</Layout>;
}
