import React from 'react';
import { IconMegaphone, IconWhatsApp } from './Icons';

export default function CtaBanner({ onOpenBuatModal }) {
  const handleWhatsApp = () => {
    window.open("https://wa.me/6281234567890?text=Halo%20Pemdes%20Gedangrowo%2C%20saya%20ingin%20menyampaikan%20aspirasi%2Fkeluhan%20warga", "_blank");
  };

  return (
    <section className="cta-section">
      <div className="section-container">
        <div className="cta-banner-card">
          {/* Left Info */}
          <div className="cta-info">
            <div className="cta-badge">
              <IconMegaphone size={14} />
              <span>Partisipasi Warga Membangun Desa</span>
            </div>

            <h2 className="cta-heading">
              Punya keluhan lingkungan atau saran untuk kemajuan Desa Gedangrowo?
            </h2>

            <p className="cta-description">
              Setiap laporan Anda sangat berharga bagi peningkatan fasilitas publik, keamanan, serta kesejahteraan bersama di seluruh dusun.
            </p>
          </div>

          {/* Right Action Buttons */}
          <div className="cta-actions">
            <button 
              type="button" 
              className="btn-cta-submit"
              onClick={onOpenBuatModal}
            >
              <span className="btn-plus-icon">+</span>
              <span>Kirim Pengaduan Sekarang</span>
            </button>

            <button 
              type="button" 
              className="btn-cta-whatsapp"
              onClick={handleWhatsApp}
            >
              <IconWhatsApp size={18} />
              <span>Hotline WhatsApp Cepat</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
