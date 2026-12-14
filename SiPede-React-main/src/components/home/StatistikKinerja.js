import React, { useState, useEffect, useMemo } from 'react';

export default function StatistikKinerja() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const res = await fetch('https://sipede-website-xb6t.vercel.app/api/pengaduan');
        const json = await res.json();
        const list = json.status && Array.isArray(json.data) ? json.data : [];
        if (active) setReports(list);
      } catch (err) {
        console.error('Gagal memuat statistik kinerja:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = reports.length;
    let selesai = 0;
    let diproses = 0;

    const categoryCounts = {};

    reports.forEach((item) => {
      const st = (item.status || '').toLowerCase();
      if (st.includes('selesai') || st.includes('ditangani')) {
        selesai += 1;
      } else {
        diproses += 1;
      }

      const cat = (item.kategori || 'Lainnya').trim();
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    const tingkatSelesai =
      total > 0 ? `${((selesai / total) * 100).toFixed(1)}%` : '0.0%';

    const sortedCategories = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count], idx) => ({
        name,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
        barClass: `cat-bar-${idx + 1}`,
      }));

    return {
      total,
      diproses,
      selesai,
      tingkatSelesai,
      sortedCategories,
    };
  }, [reports]);

  return (
    <section className="stat-kinerja-section">
      <div className="section-container">
        <div className="stat-kinerja-top-row">
          <div>
            <span className="stat-eyebrow">RINGKASAN KINERJA DESA</span>
            <h2 className="stat-main-heading">Statistik Kinerja Penanganan Keluhan</h2>
          </div>
          <span className="stat-live-pill">
            &#9679; Data Real-Time SiPede
          </span>
        </div>

        {/* 4 Kartu Statistik Asli dari DB */}
        <div className="stat-four-grid">
          <div className="stat-metric-card">
            <div className="stat-metric-head">
              <span className="stat-metric-label">TOTAL TIKET</span>
              <span className="stat-metric-icon navy">&#9776;</span>
            </div>
            <div className="stat-metric-num navy">
              {loading ? '...' : stats.total}
            </div>
            <p className="stat-metric-sub">Seluruh pengaduan warga tercatat</p>
          </div>

          <div className="stat-metric-card">
            <div className="stat-metric-head">
              <span className="stat-metric-label">SEDANG DIPROSES</span>
              <span className="stat-metric-icon amber">&#9201;</span>
            </div>
            <div className="stat-metric-num amber">
              {loading ? '...' : stats.diproses}
            </div>
            <p className="stat-metric-sub">Menunggu verifikasi &amp; penanganan</p>
          </div>

          <div className="stat-metric-card">
            <div className="stat-metric-head">
              <span className="stat-metric-label">SUDAH DITANGANI</span>
              <span className="stat-metric-icon green">&#10003;</span>
            </div>
            <div className="stat-metric-num green">
              {loading ? '...' : stats.selesai}
            </div>
            <p className="stat-metric-sub">Laporan selesai ditindaklanjuti</p>
          </div>

          <div className="stat-metric-card">
            <div className="stat-metric-head">
              <span className="stat-metric-label">TINGKAT SELESAI</span>
              <span className="stat-metric-icon blue">&#9733;</span>
            </div>
            <div className="stat-metric-num blue">
              {loading ? '...' : stats.tingkatSelesai}
            </div>
            <p className="stat-metric-sub">Rasio keluhan terselesaikan</p>
          </div>
        </div>

        {/* Blok Kategori Paling Banyak Dilaporkan */}
        <div className="stat-category-card">
          <div className="stat-category-left">
            <span className="stat-cat-eyebrow">DISTRIBUSI KATEGORI</span>
            <h3 className="stat-category-title">Kategori Paling Banyak Dilaporkan</h3>
            <p className="stat-category-desc">
              Persentase sebaran pengaduan berdasarkan kategori layanan di database SiPede.
            </p>
          </div>

          <div className="stat-category-right">
            {loading ? (
              <p className="stat-cat-empty">Memuat sebaran kategori...</p>
            ) : stats.sortedCategories.length === 0 ? (
              <p className="stat-cat-empty">Belum ada data kategori pengaduan.</p>
            ) : (
              stats.sortedCategories.map((cat) => (
                <div key={cat.name} className="stat-cat-row">
                  <div className="stat-cat-label-line">
                    <span className="stat-cat-name">{cat.name}</span>
                    <span className="stat-cat-count">
                      {cat.count} laporan ({cat.pct}%)
                    </span>
                  </div>
                  <div className="stat-cat-track">
                    <div
                      className={`stat-cat-fill ${cat.barClass}`}
                      style={{ width: `${Math.max(cat.pct, cat.count > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}