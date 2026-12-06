import React from 'react';
import { IconCheck, IconClock, IconShieldCheck, IconSearch, IconArrowRight } from '../common/Icons';

export default function Hero({ onOpenBuatModal, onOpenLacakModal }) {
  return (
    <section className="hero-section">
      <div className="hero-container">
        {/* Left Column: Content */}
        <div className="hero-content">
          {/* Badge */}
          <div className="hero-badge-pill">
            <span className="badge-dot"></span>
            <span className="badge-text">
              Layanan Aspirasi & Keluhan Resmi Warga <strong>Gedangrowo, Kec. Prambon</strong>
            </span>
          </div>

          {/* Heading */}
          <h1 className="hero-title">
            Sampaikan Pengaduan<br />
            Anda dengan Mudah
          </h1>

          {/* Subtitle description */}
          <p className="hero-description">
            Wadah terpadu warga Desa Gedangrowo untuk melaporkan kendala infrastruktur, pelayanan desa, kebersihan, dan sosial secara cepat, transparan, dan dapat dipantau langsung.
          </p>

          {/* Buttons */}
          <div className="hero-buttons">
            <button 
              type="button" 
              className="btn-hero-primary"
              onClick={onOpenBuatModal}
            >
              <span>Buat Pengaduan Sekarang</span>
              <IconArrowRight size={16} />
            </button>

            <button 
              type="button" 
              className="btn-hero-secondary"
              onClick={onOpenLacakModal}
            >
              <IconSearch size={16} />
              <span>Lacak Status</span>
            </button>
          </div>

          {/* 3 Trust Features Pills */}
          <div className="hero-features-row">
            <div className="feature-pill">
              <div className="feature-icon-wrapper teal">
                <IconCheck size={14} />
              </div>
              <span className="feature-text">100% Gratis & Resmi</span>
            </div>

            <div className="feature-pill">
              <div className="feature-icon-wrapper blue">
                <IconClock size={14} />
              </div>
              <span className="feature-text">Maksimal 2x24 Jam</span>
            </div>

            <div className="feature-pill">
              <div className="feature-icon-wrapper slate">
                <IconShieldCheck size={14} />
              </div>
              <span className="feature-text">Privasi Terlindungi</span>
            </div>
          </div>
        </div>

        {/* Right Column: Layered Images Collage */}
        <div className="hero-visual">
          <div className="hero-image-stack">
            {/* Top card: Village officer consulting with resident */}
            <div className="hero-image-card card-primary">
              <img 
                src="https://images.unsplash.com/photo-1573497620053-ea5300f94f21?auto=format&fit=crop&w=700&q=80" 
                alt="Pelayanan Warga dan Perangkat Desa Gedangrowo"
                className="hero-img"
              />
              <div className="image-overlay-badge">
                <span className="pulse-indicator"></span>
                <span>Pelayanan Langsung</span>
              </div>
            </div>

            {/* Bottom card: Staff reviewing reports on computer */}
            <div className="hero-image-card card-secondary">
              <img 
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80" 
                alt="Petugas Administrasi Desa Memverifikasi Dokumen"
                className="hero-img"
              />
              <div className="floating-stat-badge">
                <span className="stat-highlight">✓ Terverifikasi</span>
                <span className="stat-note">Admin SiPede Siap Respon</span>
              </div>
            </div>

            {/* Subtle background glow */}
            <div className="hero-glow-blob"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
