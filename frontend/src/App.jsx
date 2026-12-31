import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Outlet, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import AOS from "aos";
import "aos/dist/aos.css";
import { SettingsProvider } from "@/context/SettingsContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import HomePage from "@/pages/HomePage";
import UmrohPackagesPage from "@/pages/UmrohPackagesPage";
import HajiKhususPage from "@/pages/HajiKhususPage";
import OfficeLocationPage from "@/pages/OfficeLocationPage";
import ContactPage from "@/pages/ContactPage";
import PackageDetailPage from "@/pages/PackageDetailPage";
import AdminLoginPage from "@/pages/AdminLoginPage";
import AdminDashboardPage from "@/pages/AdminDashboardPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] overflow-x-clip">
      <Navbar />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}

export default function App() {
  useEffect(() => {
    AOS.init({
      duration: 650,
      once: true,
      easing: "ease-out-cubic",
      offset: 40,
    });
  }, []);
  return (
    <SettingsProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/paket-umroh" element={<UmrohPackagesPage />} />
            <Route path="/paket-haji-khusus" element={<HajiKhususPage />} />
            <Route path="/paket/:id" element={<PackageDetailPage />} />
            <Route path="/alamat-kantor" element={<OfficeLocationPage />} />
            <Route path="/hubungi-kami" element={<ContactPage />} />
          </Route>

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
        </Routes>
      </BrowserRouter>
    </SettingsProvider>
  );
}
