import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './components/common/Navbar';
import Hero from './components/home/Hero';
import AlurPengaduan from './components/home/AlurPengaduan';
import StatistikKinerja from './components/home/StatistikKinerja';
import FeedPengaduan from './components/home/FeedPengaduan';
import CtaBanner from './components/common/CtaBanner';
import Footer from './components/common/Footer';
import BuatPengaduanPage from './pages/public/BuatPengaduanPage';
import CekPengaduanPage from './pages/public/CekPengaduanPage';
import DetailPengaduanPage from './pages/public/DetailPengaduanPage';
import DashboardPublikPage from './pages/public/DashboardPublikPage';
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import AdminPage from './components/admin/AdminPage';
import ReportDetailModal from './components/modals/ReportDetailModal';
import './App.css';
import ScrollReveal from './components/common/ScrollReveal';
import FAQ from './components/home/FAQ';
import { motion } from 'framer-motion';

const API_BASE = 'https://sipede-website-xb6t.vercel.app/api';

function normalizeReportItem(raw) {
  if (!raw || typeof raw !== 'object') return raw;
  const isAnon = Boolean(raw.is_anonim ?? raw.is_anonymous ?? false);
  const isPub = Boolean(raw.is_published ?? raw.is_public ?? true);
  return {
    ...raw,
    id: raw.id,
    kode_tiket: raw.kode_tiket || raw.ticket_number || '',
    nama_pelapor: isAnon ? 'Anonim' : raw.nama_pelapor || raw.reporter_name || 'Warga',
    is_anonim: isAnon,
    is_anonymous: isAnon,
    is_published: isPub,
    is_public: isPub,
    judul: raw.judul || raw.title || '',
    deskripsi: raw.deskripsi || raw.description || '',
    kategori: raw.kategori || raw.category || 'Infrastruktur Desa',
    dusun: raw.dusun || raw.location || '',
    rt_rw: raw.rt_rw || '',
    lokasi:
      raw.lokasi ||
      [raw.dusun, raw.rt_rw].filter(Boolean).join(' ') ||
      raw.location ||
      'Desa Gedangrowo',
    status: raw.status || 'Menunggu',
    prioritas: raw.prioritas || raw.priority || 'Sedang',
    jumlah_vote: Number(raw.jumlah_vote ?? raw.votes ?? 0),
    foto_url: raw.foto_url || raw.photo_url || null,
    catatan_admin: raw.catatan_admin || raw.admin_note || '',
    created_at: raw.created_at || '',
  };
}

export default function App() {
  const [activePage, setActivePage] = useState(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('sipede_user') || 'null');
      const role = String(savedUser?.role || '').trim().toLowerCase();

      if (role === 'admin' || role === 'operator' || role === 'admin desa') {
        return 'admin';
      }

      return 'beranda';
    } catch {
      return 'beranda';
    }
  });
  const [reports, setReports] = useState([]);
  const [publicReportsData, setPublicReportsData] = useState([]);
  const [settings, setSettings] = useState({});
  const [reportsLoading, setReportsLoading] = useState(true);
  const [publicReportsLoading, setPublicReportsLoading] = useState(true);

  const [reportsError, setReportsError] = useState('');
  const [publicReportsError, setPublicReportsError] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sipede_user') || 'null');
    } catch {
      return null;
    }
  });

  const [detailModalReport, setDetailModalReport] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  };

  const fetchReports = async () => {
    setReportsLoading(true);
    setReportsError('');

    try {
      const res = await fetch(`${API_BASE}/pengaduan`);
      if (!res.ok) throw new Error('Gagal mengambil data pengaduan.');

      const json = await res.json();

      if (json.status && Array.isArray(json.data)) {
        setReports(json.data.map(normalizeReportItem));
      } else {
        throw new Error('Format data pengaduan tidak sesuai.');
      }
    } catch (err) {
      console.error('Gagal mengambil pengaduan:', err);
      setReportsError('Tidak dapat memuat data pengaduan.');
    } finally {
      setReportsLoading(false);
    }
  };

  const fetchPublicReports = async () => {
    setPublicReportsLoading(true);
    setPublicReportsError('');

    try {
      const res = await fetch(`${API_BASE}/public/pengaduan`);
      if (!res.ok) throw new Error('Gagal mengambil data publik.');

      const json = await res.json();

      if (json.status && Array.isArray(json.data)) {
        setPublicReportsData(json.data);
      } else {
        throw new Error('Format data publik tidak sesuai.');
      }
    } catch (err) {
      console.error('Gagal mengambil data publik:', err);
      setPublicReportsError('Tidak dapat memuat data transparansi publik.');
    } finally {
      setPublicReportsLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_BASE}/pengaturan`);
      if (!res.ok) return;

      const json = await res.json();

      if (json.status && json.data) {
        setSettings(json.data);
      }
    } catch (err) {
    console.error('GAGAL FETCH SETTINGS:', err);
    }
  };

  useEffect(() => {
    fetchReports();
    fetchPublicReports();
    fetchSettings();
  }, []);

  const publicReports = useMemo(() => {
    return reports.filter((r) => r.is_published !== false && r.is_public !== false);
  }, [reports]);

  const handleNavigate = (pageName) => {
    if (pageName === 'admin') {
      const role = String(currentUser?.role || '').toLowerCase();
      if (role === 'admin' || role === 'operator' || role === 'admin desa') {
        setActivePage('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setActivePage('masuk');
      return;
    }
    setActivePage(pageName);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectDetail = (reportItem) => {
    const normalized = normalizeReportItem(reportItem);
    setSelectedReport(normalized);
    setDetailModalReport(null);
    setActivePage('detail-pengaduan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVoteReport = async (reportItem) => {
    if (!reportItem) return;
    const targetId = reportItem.id;
    const nextVotes = Number(reportItem.jumlah_vote || 0) + 1;

    setReports((prev) =>
      prev.map((r) =>
        (r.id && r.id === targetId) || r.kode_tiket === reportItem.kode_tiket
          ? { ...r, jumlah_vote: nextVotes }
          : r
      )
    );
    if (selectedReport?.id === targetId) {
      setSelectedReport((prev) => (prev ? { ...prev, jumlah_vote: nextVotes } : prev));
    }
    if (detailModalReport?.id === targetId) {
      setDetailModalReport((prev) => (prev ? { ...prev, jumlah_vote: nextVotes } : prev));
    }

    if (targetId) {
      try {
        await fetch(`${API_BASE}/pengaduan/${targetId}/vote`, { method: 'POST' });
      } catch {
        // Abaikan jika gagal jaringan
      }
    }
    showToast('Dukungan (vote) Anda berhasil ditambahkan.');
  };

  const handleLoginSuccess = (loginData) => {
    const loggedUser = loginData?.user || loginData?.data || loginData;

    if (loginData?.token) {
      localStorage.setItem('sipede_token', loginData.token);
    }

    if (loggedUser) {
      localStorage.setItem('sipede_user', JSON.stringify(loggedUser));
      setCurrentUser(loggedUser);

      showToast(`Selamat datang, ${loggedUser.nama_lengkap || 'Pengguna'}!`);

      const role = String(loggedUser.role || '').trim().toLowerCase();

      if (role === 'admin' || role === 'operator' || role === 'admin desa') {
        setActivePage('admin');
      } else {
        setActivePage('beranda');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('sipede_user');
    localStorage.removeItem('sipede_token');

    setCurrentUser(null);
    setActivePage('beranda');
    showToast('Anda telah keluar dari akun.');
  };

  if (activePage === 'admin') {
    return (
      <div className="sipede-app">
        <AdminPage
          onSelectDetail={handleSelectDetail}
          onBackHome={() => {
            fetchReports();
            fetchPublicReports();
            setActivePage('beranda');
          }}
          onLogout={handleLogout}
        />
        {toastMsg && <div className="adm-toast">{toastMsg}</div>}
      </div>
    );
  }

  if (activePage === 'masuk' || activePage === 'login') {
    return (
      <div className="sipede-app">
        <LoginPage
          onNavigate={handleNavigate}
          onLoginSuccess={handleLoginSuccess}
        />
        {toastMsg && <div className="adm-toast">{toastMsg}</div>}
      </div>
    );
  }

  if (activePage === 'daftar' || activePage === 'register') {
    return (
      <div className="sipede-app">
        <RegisterPage onNavigate={handleNavigate} />
        {toastMsg && <div className="adm-toast">{toastMsg}</div>}
      </div>
    );
  }

  return (
    <div className="sipede-app">
      <div className="page-with-nav-footer">
        <Navbar
          currentPage={activePage}
          currentUser={currentUser}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />

        <main className="main-content">
          
        {activePage === 'beranda' && (
          <>
            <ScrollReveal delay={0}>
            <motion.div
              initial={{ opacity: 0, y: -70 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 1.2,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <Hero
                onOpenBuatModal={() => handleNavigate('buat-pengaduan')}
                onOpenLacakModal={() => handleNavigate('cek-pengaduan')}
              />
            </motion.div>
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
              <AlurPengaduan />
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
              <StatistikKinerja reports={publicReports} />
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
              <FeedPengaduan
                reports={publicReports}
                onSelectDetail={(item) => setDetailModalReport(item)}
                onLihatSemua={() => handleNavigate('cek-pengaduan')}
                onVote={handleVoteReport}
              />
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
              <FAQ />
            </ScrollReveal>

            <ScrollReveal>
              <CtaBanner
                onBuatPengaduan={() => handleNavigate('buat-pengaduan')}
              />
            </ScrollReveal>
          </>
        )}


          {(activePage === 'buat-pengaduan' || activePage === 'buat') && (
            <BuatPengaduanPage
              onNavigate={handleNavigate}
              onComplaintSubmitted={() => {
                fetchReports();
                fetchPublicReports();
                showToast('Pengaduan berhasil dikirim!');
              }}
            />
          )}

          {(activePage === 'cek-pengaduan' || activePage === 'cek') && (
            <CekPengaduanPage
              reports={reports}
              loading={reportsLoading}
              errorMsg={reportsError}
              onRefresh={fetchReports}
              onSelectDetail={handleSelectDetail}
              onBackHome={() => handleNavigate('beranda')}
            />
          )}

          {(activePage === 'detail-pengaduan' || activePage === 'detail') && (
            <DetailPengaduanPage
              report={selectedReport || publicReports[0] || null}
              onBack={() => handleNavigate('cek-pengaduan')}
              onVote={handleVoteReport}
            />
          )}

          {(activePage === 'dashboard-publik' || activePage === 'dashboard') && (
            <DashboardPublikPage
              reports={publicReportsData}
              loading={publicReportsLoading}
              errorMsg={publicReportsError}
              onRefresh={fetchPublicReports}
              onSelectDetail={handleSelectDetail}
              onOpenBuat={() => handleNavigate('buat-pengaduan')}
              onOpenCek={() => handleNavigate('cek-pengaduan')}
              currentUser={currentUser}
              onNavigate={handleNavigate}
            />
          )}
        </main>

        <Footer
          onNavigate={handleNavigate}
          settings={settings}
        />
      </div>

      {detailModalReport && (
        <ReportDetailModal
          report={detailModalReport}
          onClose={() => setDetailModalReport(null)}
          onVote={handleVoteReport}
          onOpenFullPage={handleSelectDetail}
        />
      )}

      {toastMsg && <div className="adm-toast">{toastMsg}</div>}
    </div>
  );
}