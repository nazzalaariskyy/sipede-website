import React, { useState } from 'react';

export default function Navbar({
  onNavigate,
  currentPage,
  onOpenBuatModal,
  onOpenLacakModal,
  currentUser,
  onLogout,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleOpenDashboardPublik = () => {
    if (typeof onNavigate === 'function') {
      onNavigate('dashboard-publik');
    }
  };

  return (
    <header className="navbar-header">
      <div className="navbar-container">
        {/* Brand Logo */}
        <div
          className="navbar-brand"
          onClick={() => onNavigate('beranda')}
          role="button"
          tabIndex={0}
        >
          <span className="brand-title">SiPede</span>
        </div>

        {/* Desktop Nav Items */}
        <nav className="navbar-nav">
          <button
            type="button"
            className={`nav-link ${currentPage === 'beranda' ? 'active' : ''}`}
            onClick={() => onNavigate('beranda')}
          >
            Beranda
          </button>
          <button
            type="button"
            className={`nav-link ${currentPage === 'buat-pengaduan' ? 'active' : ''}`}
            onClick={() =>
              typeof onOpenBuatModal === 'function'
                ? onOpenBuatModal()
                : onNavigate('buat-pengaduan')
            }
          >
            Buat Pengaduan
          </button>
          <button
            type="button"
            className={`nav-link ${
              currentPage === 'cek-pengaduan' || currentPage === 'detail-pengaduan'
                ? 'active'
                : ''
            }`}
            onClick={() =>
              typeof onOpenLacakModal === 'function'
                ? onOpenLacakModal()
                : onNavigate('cek-pengaduan')
            }
          >
            Cek Pengaduan
          </button>
          <button
            type="button"
            className={`nav-link ${currentPage === 'dashboard-publik' ? 'active' : ''}`}
            onClick={handleOpenDashboardPublik}
          >
            Dashboard Publik
          </button>
        </nav>

        {/* Right CTA Actions */}
        <div className="navbar-actions">
          {currentUser ? (
            <div className="navbar-profile">
              <button
                type="button"
                className="navbar-profile-trigger"
                aria-label="Menu akun"
              >
                <icon-placeholder />
                <span className="navbar-profile-initial">
                  {(currentUser.nama_lengkap || 'P').charAt(0).toUpperCase()}
                </span>
              </button>

              <div className="navbar-profile-dropdown">
                <div className="profile-dropdown-info">
                  <strong>
                    {currentUser.nama_lengkap || 'Pengguna'}
                  </strong>
                  <span>Akun SiPede</span>
                </div>

                <div className="profile-dropdown-divider"></div>

                <button
                  type="button"
                  className="profile-logout"
                  onClick={onLogout}
                >
                  <span>↪</span>
                  Keluar
                </button>
              </div>
            </div>
          ) : (
            <>
              <button
                type="button"
                className="btn-link-daftar"
                onClick={() => onNavigate('daftar')}
              >
                Daftar
              </button>

              <button
                type="button"
                className="btn-masuk-pill"
                onClick={() => onNavigate('masuk')}
              >
                Masuk
              </button>
            </>
          )}
        </div>
      </div> {/* Penutup navbar-container */}

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="mobile-dropdown">
          <button
            type="button"
            className="mobile-nav-link"
            onClick={() => {
              onNavigate('beranda');
              setMobileMenuOpen(false);
            }}
          >
            Beranda
          </button>
          <button
            type="button"
            className="mobile-nav-link"
            onClick={() => {
              if (typeof onOpenBuatModal === 'function') {
                onOpenBuatModal();
              } else {
                onNavigate('buat-pengaduan');
              }
              setMobileMenuOpen(false);
            }}
          >
            Buat Pengaduan
          </button>
          <button
            type="button"
            className="mobile-nav-link"
            onClick={() => {
              if (typeof onOpenLacakModal === 'function') {
                onOpenLacakModal();
              } else {
                onNavigate('cek-pengaduan');
              }
              setMobileMenuOpen(false);
            }}
          >
            Cek Pengaduan
          </button>
          <button
            type="button"
            className="mobile-nav-link"
            onClick={() => {
              handleOpenDashboardPublik();
              setMobileMenuOpen(false);
            }}
          >
            Dashboard Publik
          </button>
          <div className="mobile-dropdown-auth">
          {currentUser ? (
            <>
              <span className="navbar-user-name">
                {currentUser.nama_lengkap || 'Pengguna'}
              </span>

              <button
                type="button"
                className="btn-mobile-masuk"
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn-mobile-daftar"
                onClick={() => {
                  onNavigate('daftar');
                  setMobileMenuOpen(false);
                }}
              >
                Daftar Akun
              </button>

              <button
                type="button"
                className="btn-mobile-masuk"
                onClick={() => {
                  onNavigate('masuk');
                  setMobileMenuOpen(false);
                }}
              >
                Masuk
              </button>
            </>
          )}
        </div>
        </div>
      )}
    </header>
  );
}