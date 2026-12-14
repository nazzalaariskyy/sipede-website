import React, { useState, useEffect, useMemo } from 'react';
import { IconSearch } from '../common/Icons';
import AdminOverview from '../../pages/admin/AdminOverview';
import AdminPengaduan from '../../pages/admin/AdminPengaduan';
import AdminPublikasi from '../../pages/admin/AdminPublikasi';
import AdminPengguna from '../../pages/admin/AdminPengguna';
import AdminPengaturan from '../../pages/admin/AdminPengaturan';
import './admin.css';

import {
  LayoutDashboard,
  ClipboardList,
  Megaphone,
  Users,
  ExternalLink,
  Settings,
  LogOut
} from 'lucide-react';

const API_BASE = 'https://sipede-website-xb6t.vercel.app/api';

const INITIAL_SETTINGS = {
  nama_sistem: 'SiPede (Sistem Pengaduan & Layanan Warga)',
  nama_instansi: 'Pemerintah Desa Gedangrowo',
  alamat_kantor: 'Jl. Balai Desa No. 12, Kec. Prambon, Kab. Sidoarjo, Jawa Timur 61264',
  email_resmi: 'pemdes@gedangrowo.desa.id',
  jam_pelayanan: 'Senin - Jumat (08.00 - 15.00 WIB)',
  mode_publik_terbuka: true,
  auto_verifikasi_laporan: false,
  nomor_wa_gateway: '0812-3456-7890',
  provider_gateway: 'Fonnte Official Gateway (Aktif)',
  template_pesan_tiket:
    'Halo Warga Gedangrowo, pengaduan Anda telah terdaftar dengan No. Tiket #{ticket_number}. Pantau status penanganan secara transparan melalui portal resmi SiPede.',
};

export default function AdminPage({ onSelectDetail, onBackHome, onLogout }) {
  const [activeMenu, setActiveMenu] = useState('overview');
  const [pengaduanSubView, setPengaduanSubView] = useState('list');
  const [selectedReport, setSelectedReport] = useState(null);
  const [globalSearch, setGlobalSearch] = useState('');

  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [repRes, usrRes, setRes] = await Promise.allSettled([
        fetch(`${API_BASE}/pengaduan`),
        fetch(`${API_BASE}/pengguna`),
        fetch(`${API_BASE}/pengaturan`),
      ]);

      if (repRes.status === 'fulfilled' && repRes.value.ok) {
        const repJson = await repRes.value.json();
        if (repJson.status && Array.isArray(repJson.data)) {
          setReports(repJson.data);
        }
      }

      if (usrRes.status === 'fulfilled' && usrRes.value.ok) {
        const usrJson = await usrRes.value.json();
        if (usrJson.status && Array.isArray(usrJson.data)) {
          setUsers(usrJson.data);
        }
      }

      if (setRes.status === 'fulfilled' && setRes.value.ok) {
        const setJson = await setRes.value.json();
        if (setJson.status && setJson.data && typeof setJson.data === 'object') {
          setSettings((prev) => ({ ...prev, ...setJson.data }));
        }
      }
    } catch (err) {
      console.error('Gagal memuat data admin:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const currentUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('sipede_user') || 'null');
    } catch {
      return null;
    }
  }, []);

  const displayAdminName = currentUser?.nama_lengkap || 'Admin Pemdes';
  const displayAdminRole = currentUser?.role
    ? String(currentUser.role).toUpperCase()
    : 'Kasie Pembangunan';

  const handleNavigateMenu = (menuKey) => {
    setActiveMenu(menuKey);
    if (menuKey === 'manajemen-pengaduan') {
      setPengaduanSubView('list');
    }
  };

  const handleOpenDetailFromAnyTab = (reportRow) => {
    setSelectedReport(reportRow);
    setActiveMenu('manajemen-pengaduan');
    setPengaduanSubView('detail');
  };

  return (
    <div className="adm-shell">
      <aside className="adm-sidebar">
        <div className="adm-brand-box">
          <div className="adm-brand-logo">S</div>
          <div>
            <div className="adm-brand-name">SiPede</div>
            <div className="adm-brand-sub">Admin Panel</div>
          </div>
        </div>

        <div className="adm-profile-card">
          <div className="adm-avatar">ADM</div>
          <div>
            <div className="adm-profile-name">{displayAdminName}</div>
            <div className="adm-profile-role-teal">{displayAdminRole}</div>
          </div>
        </div>

        <div className="adm-menu-group-label">MENU UTAMA</div>
        <nav className="adm-nav">
          <button
            type="button"
            className={`adm-nav-item ${activeMenu === 'overview' ? 'active' : ''}`}
            onClick={() => handleNavigateMenu('overview')}
          >
            <LayoutDashboard className="adm-nav-ico" />
            <span>Overview</span>
          </button>
          <button
            type="button"
            className={`adm-nav-item ${activeMenu === 'manajemen-pengaduan' ? 'active' : ''}`}
            onClick={() => handleNavigateMenu('manajemen-pengaduan')}
          >
            <ClipboardList className="adm-nav-ico" />
            <span>Manajemen Pengaduan</span>
          </button>
          <button
            type="button"
            className={`adm-nav-item ${activeMenu === 'publikasi-pengaduan' ? 'active' : ''}`}
            onClick={() => handleNavigateMenu('publikasi-pengaduan')}
          >
            <Megaphone className="adm-nav-ico" />
            <span>Publikasi Pengaduan</span>
          </button>
          <button
            type="button"
            className={`adm-nav-item ${activeMenu === 'manajemen-pengguna' ? 'active' : ''}`}
            onClick={() => handleNavigateMenu('manajemen-pengguna')}
          >
            <Users className="adm-nav-ico" />
            <span>Manajemen Pengguna</span>
          </button>
        </nav>

        <div className="adm-menu-group-label">PINTASAN SYSTEM</div>
        <nav className="adm-nav">
          <button
            type="button"
            className="adm-nav-item"
            onClick={() => onBackHome && onBackHome()}
          >
            <ExternalLink className="adm-nav-ico" />
            <span>Buka Portal Warga</span>
          </button>
          <button
            type="button"
            className={`adm-nav-item ${activeMenu === 'pengaturan-sistem' ? 'active' : ''}`}
            onClick={() => handleNavigateMenu('pengaturan-sistem')}
          >
            <Settings className="adm-nav-ico" />
            <span>Pengaturan Sistem</span>
          </button>
        </nav>

        <div className="adm-sidebar-footer">
          <button
            type="button"
            className="adm-exit-btn"
            onClick={onLogout}
          >
            <LogOut size={17} />
            Keluar Akun Admin
          </button>
        </div>
      </aside>

      <div className="adm-content-col">
        <header className="adm-topbar">
          <div className="adm-topbar-search">
            <IconSearch size={15} className="search-icon-muted" />
            <input
              type="text"
              placeholder="Cari kata kunci..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
            />
          </div>
          <div className="adm-topbar-right">
            <button type="button" className="adm-mini-btn" onClick={loadAdminData}>
              Segarkan Data
            </button>
          </div>
        </header>

        {toastMsg && <div className="adm-toast">{toastMsg}</div>}

        <main className="adm-main-pad">
          {activeMenu === 'overview' && (
            <AdminOverview
              reports={reports}
              loading={loading}
              globalSearch={globalSearch}
              displayAdminName={displayAdminName}
              onNavigate={handleNavigateMenu}
              onOpenDetail={handleOpenDetailFromAnyTab}
            />
          )}

          {activeMenu === 'manajemen-pengaduan' && (
            <AdminPengaduan
              reports={reports}
              setReports={setReports}
              selectedReport={selectedReport}
              setSelectedReport={setSelectedReport}
              subView={pengaduanSubView}
              setSubView={setPengaduanSubView}
              globalSearch={globalSearch}
              settings={settings}
              onSelectDetail={onSelectDetail}
              onShowToast={showToast}
            />
          )}

          {activeMenu === 'publikasi-pengaduan' && (
            <AdminPublikasi
              reports={reports}
              setReports={setReports}
              settings={settings}
              setSettings={setSettings}
              globalSearch={globalSearch}
              onOpenDetail={handleOpenDetailFromAnyTab}
              onShowToast={showToast}
            />
          )}

          {activeMenu === 'manajemen-pengguna' && (
            <AdminPengguna
              users={users}
              setUsers={setUsers}
              globalSearch={globalSearch}
              onShowToast={showToast}
            />
          )}

          {activeMenu === 'pengaturan-sistem' && (
            <AdminPengaturan
              settings={settings}
              setSettings={setSettings}
              reports={reports}
              onReload={loadAdminData}
              onShowToast={showToast}
            />
          )}
        </main>
      </div>
    </div>
  );
}