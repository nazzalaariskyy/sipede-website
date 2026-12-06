import React from 'react';
import { IconMapPin, IconClock, IconWhatsApp, IconMail, IconGlobe, IconMegaphone, IconDocument } from './Icons';

export default function Footer({
  onNavigate,
  onOpenLacakModal,
  onOpenBuatModal,
  settings,
}) {

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="footer-wrapper">
      <div className="section-container">
        {/* Main 4-Column Grid */}
        <div className="footer-grid">
          {/* Col 1: Brand & Office Info */}
          <div className="footer-col brand-col">
            <div className="footer-brand">
              <span className="brand-primary">SiPede</span>
              <span className="brand-sub">Gedangrowo</span>
            </div>
            <p className="brand-tagline">Sistem Pengaduan & Layanan Warga</p>
            <p className="footer-bio">
              Kanal aspirasi dan pengaduan digital resmi warga Desa Gedangrowo untuk mewujudkan tata kelola desa yang transparan, responsif, dan akuntabel.
            </p>

            <div className="footer-info-item">
              <IconMapPin size={16} className="footer-icon-muted" />
              <span>{settings?.alamat_kantor || '-'}</span>
            </div>

            <div className="footer-info-item">
              <IconClock size={16} className="footer-icon-muted" />
              <span>{settings?.jam_pelayanan || '-'}</span>
            </div>
          </div>

          {/* Col 2: Navigasi Cepat */}
          <div className="footer-col">
            <h4 className="footer-heading">Navigasi Cepat</h4>
            <ul className="footer-links">
              <li>
                <button type="button" className="footer-link-btn" onClick={() => onNavigate('beranda')}>
                  Beranda
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={() => scrollTo('alur-pengaduan')}>
                  Alur Pengaduan
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={onOpenLacakModal}>
                  Lacak Tiket
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={() => scrollTo('statistik')}>
                  Statistik Terbuka
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={() => scrollTo('dashboard-publik')}>
                  FAQ Warga
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Kategori Layanan */}
          <div className="footer-col">
            <h4 className="footer-heading">Kategori Layanan</h4>
            <ul className="footer-links">
              <li>
                <button type="button" className="footer-link-btn" onClick={onOpenBuatModal}>
                  Infrastruktur Desa
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={onOpenBuatModal}>
                  Pelayanan Administrasi
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={onOpenBuatModal}>
                  Ketertiban & Keamanan
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={onOpenBuatModal}>
                  Bantuan Sosial
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Kontak & Bantuan */}
          <div className="footer-col">
            <h4 className="footer-heading">Kontak & Bantuan</h4>
            <div className="footer-contact-list">
              <a
                href={`https://wa.me/${(settings?.nomor_wa_gateway || '').replace(/\D/g, '').replace(/^0/, '62')}`}
                target="_blank"
                rel="noreferrer"
                className="contact-item"
              >
                <IconWhatsApp size={16} className="contact-icon green" />
                <span>WhatsApp: {settings?.nomor_wa_gateway || '-'}</span>
              </a>

              <a
                href={`mailto:${settings?.email_resmi || ''}`}
                className="contact-item"
              >
                <IconMail size={16} className="contact-icon blue" />
                <span>{settings?.email_resmi || '-'}</span>
              </a>
            </div>

            <div className="official-channels">
              <span className="channels-title">Saluran Informasi Resmi</span>
              <div className="channel-icons-row">
                <a 
                  href="https://gedangrowo.desa.id" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="channel-icon-btn" 
                  title="Website Resmi Desa"
                >
                  <IconGlobe size={16} />
                </a>
                <button 
                  type="button" 
                  className="channel-icon-btn" 
                  title="Papan Pengumuman Digital"
                  onClick={() => alert("Pengumuman desa terbaru dapat dipantau langsung di Balai Desa dan Portal SiPede.")}
                >
                  <IconMegaphone size={16} />
                </button>
                <button 
                  type="button" 
                  className="channel-icon-btn" 
                  title="Transparansi APBDes & Perdes"
                  onClick={() => alert("Dokumen transparansi APBDes Gedangrowo tersedia untuk publik.")}
                >
                  <IconDocument size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="footer-bottom-bar">
          <p className="copyright-text">
            © 2026 Desa Gedangrowo. Seluruh hak cipta dilindungi.
          </p>
          <p className="powered-text">
            Didukung oleh Pelayanan Digital Terpadu Kabupaten Sidoarjo.
          </p>
        </div>
      </div>
    </footer>
  );
}
