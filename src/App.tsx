import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ScreeningProvider } from "./context/ScreeningProvider";
import { LanguageProvider } from "./i18n/LanguageProvider";
import Home from "./pages/Home";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminRiwayat from "./pages/admin/AdminRiwayat";
import AdminArtikel from "./pages/admin/AdminArtikel";
import AdminStadiumHiv from "./pages/admin/AdminStadiumHiv";
import AdminFaskes from "./pages/admin/AdminFaskes";
import AdminKuis from "./pages/admin/AdminKuis";
import AdminPenyakit from "./pages/admin/AdminPenyakit";
import AdminGejala from "./pages/admin/AdminGejala";
import AdminRelasi from "./pages/admin/AdminRelasi";
import AdminRekomendasiLab from "./pages/admin/AdminRekomendasiLab";
import AdminKelompokGejala from "./pages/admin/AdminKelompokGejala";
import AdminRumpun from "./pages/admin/AdminRumpun";
import AdminAlurSkrining from "./pages/admin/AdminAlurSkrining";
import AdminPustaka from "./pages/admin/AdminPustaka";
import AdminAkun from "./pages/admin/AdminAkun";

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <ScreeningProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/faskes" element={<Navigate to="/rekomendasi-lab" replace />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="riwayat" element={<AdminRiwayat />} />
              <Route path="penyakit" element={<AdminPenyakit />} />
              <Route path="gejala" element={<AdminGejala />} />
              <Route path="relasi-penyakit-gejala" element={<AdminRelasi />} />
              <Route path="rumpun" element={<AdminRumpun />} />
              <Route path="kelompok-gejala" element={<AdminKelompokGejala />} />
              <Route path="alur-skrining" element={<AdminAlurSkrining />} />
              <Route path="stadium-hiv" element={<AdminStadiumHiv />} />
              <Route path="rekomendasi-lab" element={<AdminRekomendasiLab />} />
              <Route path="faskes" element={<AdminFaskes />} />
              <Route path="pustaka" element={<AdminPustaka />} />
              <Route path="artikel" element={<AdminArtikel />} />
              <Route path="kuis" element={<AdminKuis />} />
              <Route path="akun" element={<AdminAkun />} />
            </Route>
            <Route path="*" element={<Home />} />
          </Routes>
        </ScreeningProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
