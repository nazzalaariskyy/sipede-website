import React, { useState, useEffect } from 'react';
import { IconMapPin } from '../common/Icons';

export default function FeedPengaduan({ onSelectReport, onViewAll }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    const fetchLatest = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await fetch('https://sipede-website-xb6t.vercel.app/api/pengaduan');
        const json = await res.json();
        const list = json.status && Array.isArray(json.data) ? json.data : [];
        if (active) setReports(list.slice(0, 3));
      } catch (err) {
        console.error('Gagal memuat update pengaduan publik:', err);
        if (active) {
          setErrorMsg('Belum dapat memuat update pengaduan dari server (port 5001).');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchLatest();
    return () => {
      active = false;
    };
  }, []);

  const getStatusBadge = (statusRaw) => {
    const val = (statusRaw || 'Menunggu').trim();
    const lower = val.toLowerCase();

    if (lower.includes('selesai') || lower.includes('ditangani')) {
      return { label: 'Selesai', cls: 'update-badge-done' };
    }
    if (lower.includes('proses') || lower.includes('pengerjaan')) {
      return { label: 'Diproses', cls: 'update-badge-process' };
    }
    return { label: val || 'Menunggu', cls: 'update-badge-pending' };
  };

  return (
    <section id="update-pengaduan-publik" className="update-publik-section">
      <div className="section-container">
        <div className="update-publik-header">
          <div>
            <span className="update-eyebrow">TRANSPARANSI TERKINI</span>
            <h2 className="update-main-heading">Update Pengaduan Publik Terbaru</h2>
            <p className="update-sub-heading">
              Pantau tindak lanjut laporan warga terbaru secara terbuka.
            </p>
          </div>

          {typeof onViewAll === 'function' && (
            <button
              type="button"
              className="update-view-all-link"
              onClick={onViewAll}
            >
              Lihat Semua Laporan &rsaquo;
            </button>
          )}
        </div>

        {loading && (
          <div className="update-empty-card">
            Memuat update pengaduan terbaru dari database...
          </div>
        )}

        {!loading && errorMsg && (
          <div className="update-empty-card">{errorMsg}</div>
        )}

        {!loading && !errorMsg && reports.length === 0 && (
          <div className="update-empty-card">
            Belum ada laporan pengaduan yang masuk di database.
          </div>
        )}

        {!loading && !errorMsg && reports.length > 0 && (
          <div className="update-cards-grid">
            {reports.map((item, idx) => {
              const key = item.id || item.kode_tiket || idx;
              const badge = getStatusBadge(item.status);
              const lokasi =
                [item.dusun, item.rt_rw].filter(Boolean).join(' ') ||
                item.lokasi ||
                'Desa Gedangrowo';
              const ringkasan =
                item.deskripsi ||
                item.kategori ||
                'Laporan warga tercatat pada sistem SiPede Desa Gedangrowo.';

              return (
                <article
                  key={key}
                  className="update-report-card"
                  onClick={() => onSelectReport && onSelectReport(item)}
                >
                  <div className="update-card-top">
                    <span className="update-ticket-pill">
                      #{item.kode_tiket || '-'}
                    </span>
                    <span className={`update-status-pill ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>

                  <span className="update-category-tag">
                    {item.kategori || 'Layanan Desa'}
                  </span>

                  <h3 className="update-card-title">{item.judul}</h3>
                  <p className="update-card-desc">{ringkasan}</p>

                  <div className="update-photo-box">
                    {item.foto_url ? (
                      <img
                        src={item.foto_url}
                        alt={item.judul || 'Foto pengaduan'}
                        className="update-photo-img"
                      />
                    ) : (
                      <div className="update-photo-fallback">
                        <span>{item.kategori || 'SiPede Gedangrowo'}</span>
                      </div>
                    )}
                  </div>

                  <div className="update-card-bottom">
                    <span className="update-loc-text">
                      <IconMapPin size={13} /> {lokasi}
                    </span>
                    <button
                      type="button"
                      className="update-detail-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectReport && onSelectReport(item);
                      }}
                    >
                      Lihat Detail &rsaquo;
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}