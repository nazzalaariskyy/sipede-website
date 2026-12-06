import React, { useState, useMemo } from 'react';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export default function AdminOverview({
  reports,
  loading,
  globalSearch,
  displayAdminName,
  onNavigate,
  onOpenDetail,
}) {
  const [overviewFilterMode, setOverviewFilterMode] = useState('Semua');
  const [recentPage, setRecentPage] = useState(1);
  const recentPageSize = 5;

  const getStatusClass = (statusText) => {
    const s = String(statusText || 'Menunggu').toLowerCase();
    if (s.includes('selesai') || s.includes('ditangani')) return 'done';
    if (s.includes('proses') || s.includes('pengerjaan') || s.includes('lapangan')) return 'process';
    return 'pending';
  };

  const getVotePriorityMeta = (votes, statusText) => {
    const s = String(statusText || '').toLowerCase();
    if (s.includes('selesai') || s.includes('ditangani')) {
      return { label: 'Selesai', cls: 'prio-done' };
    }
    const v = Number(votes || 0);
    if (v >= 100) return { label: 'Darurat', cls: 'prio-high' };
    if (v >= 50) return { label: 'Tinggi', cls: 'prio-mid' };
    if (v >= 10) return { label: 'Sedang', cls: 'prio-low' };
    return { label: 'Normal', cls: 'prio-low' };
  };

  const stats = useMemo(() => {
    const total = reports.length;
    let perluVerifikasi = 0;
    let sedangDiproses = 0;
    let selesaiDitangani = 0;

    const catMap = {};
    const monthBuckets = MONTH_LABELS.map((label, idx) => ({
      month: label,
      index: idx,
      masuk: 0,
      selesai: 0,
    }));

    reports.forEach((r) => {
      const cls = getStatusClass(r.status);
      if (cls === 'done') selesaiDitangani += 1;
      else if (cls === 'process') sedangDiproses += 1;
      else perluVerifikasi += 1;

      const cat = r.kategori || 'Lainnya';
      catMap[cat] = (catMap[cat] || 0) + 1;

      if (r.created_at) {
        const dt = new Date(r.created_at);
        if (!Number.isNaN(dt.getTime())) {
          const mIdx = dt.getMonth();
          monthBuckets[mIdx].masuk += 1;
          if (cls === 'done') monthBuckets[mIdx].selesai += 1;
        }
      }
    });

    const sectors = Object.entries(catMap)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({
        name,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      }));

    return {
      total,
      perluVerifikasi,
      sedangDiproses,
      selesaiDitangani,
      sectors,
      monthBuckets,
    };
  }, [reports]);

  const maxMonthlyVal = useMemo(() => {
    let m = 1;
    stats.monthBuckets.forEach((b) => {
      if (b.masuk > m) m = b.masuk;
      if (b.selesai > m) m = b.selesai;
    });
    return m;
  }, [stats.monthBuckets]);

  const donutGradient = useMemo(() => {
    if (stats.total === 0 || stats.sectors.length === 0) {
      return 'conic-gradient(#e2e8f0 0% 100%)';
    }
    const colors = ['#059669', '#f59e0b', '#0d9488', '#64748b'];
    let acc = 0;
    const parts = stats.sectors.map((s, idx) => {
      const start = acc;
      const end = idx === stats.sectors.length - 1 ? 100 : acc + s.pct;
      acc = end;
      return `${colors[idx % colors.length]} ${start}% ${end}%`;
    });
    return `conic-gradient(${parts.join(', ')})`;
  }, [stats]);

  const priorityReports = useMemo(() => {
    return [...reports]
      .filter((r) => r.is_published !== false && r.is_public !== false)
      .sort((a, b) => Number(b.jumlah_vote || 0) - Number(a.jumlah_vote || 0))
      .slice(0, 3);
  }, [reports]);

  const recentReports = useMemo(() => {
    const q = (globalSearch || '').trim().toLowerCase().replace(/^#/, '');
    return reports.filter((r) => {
      const cls = getStatusClass(r.status);
      if (overviewFilterMode === 'Menunggu' && cls !== 'pending') return false;
      if (overviewFilterMode === 'Diproses' && cls !== 'process') return false;
      if (overviewFilterMode === 'Selesai' && cls !== 'done') return false;

      if (!q) return true;
      const hay = [r.kode_tiket, r.judul, r.kategori, r.nama_pelapor, r.dusun, r.lokasi]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [reports, overviewFilterMode, globalSearch]);

  const paginatedRecent = useMemo(() => {
    const start = (recentPage - 1) * recentPageSize;
    return recentReports.slice(start, start + recentPageSize);
  }, [recentReports, recentPage]);

  const totalRecentPages = Math.max(1, Math.ceil(recentReports.length / recentPageSize));

  return (
    <div className="adm-stack">
      <div className="adm-hero-banner">
        <span className="adm-hero-date">
          {new Date().toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </span>
        <h1>Selamat Datang, {displayAdminName} &#128075;</h1>
        <p>
          Pantau keluhan warga, verifikasi pengaduan masuk, dan percepat tindak lanjut pembangunan desa dalam satu panel terpadu.
        </p>
      </div>

      <div className="adm-kpi-grid">
        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>TOTAL LAPORAN MASUK</span>
            <span className="adm-kpi-ico blue">&#128193;</span>
          </div>
          <strong>{loading ? '...' : stats.total}</strong>
          <small className="adm-kpi-green">Tercatat di database</small>
        </div>
        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>PERLU VERIFIKASI</span>
            <span className="adm-kpi-ico amber">&#9200;</span>
          </div>
          <strong>{loading ? '...' : stats.perluVerifikasi}</strong>
          <small className="adm-kpi-amber">Menunggu tindakan awal</small>
        </div>
        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>SEDANG DIPROSES</span>
            <span className="adm-kpi-ico sky">&#128221;</span>
          </div>
          <strong>{loading ? '...' : stats.sedangDiproses}</strong>
          <small className="adm-kpi-sky">Dalam penanganan</small>
        </div>
        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>SELESAI DITANGANI</span>
            <span className="adm-kpi-ico green">&#10003;</span>
          </div>
          <strong>{loading ? '...' : stats.selesaiDitangani}</strong>
          <small className="adm-kpi-green">Laporan tuntas</small>
        </div>
      </div>

      <div className="adm-two-col">
        <div className="adm-panel">
          <div className="adm-panel-head-row">
            <div>
              <h3>Tren Laporan {new Date().getFullYear()}</h3>
              <p className="adm-panel-sub">Masuk vs Selesai Per Bulan</p>
            </div>
            <span className="adm-pill-tag">Jan - Des</span>
          </div>

          <div className="adm-chart-bars">
            {stats.monthBuckets.map((b) => {
              const hMasuk = Math.round((b.masuk / maxMonthlyVal) * 100);
              const hSelesai = Math.round((b.selesai / maxMonthlyVal) * 100);
              return (
                <div key={b.month} className="adm-bar-col">
                  <div className="adm-bar-pair">
                    <div
                      className="adm-bar-navy"
                      style={{ height: `${b.masuk > 0 ? Math.max(hMasuk, 10) : 0}%` }}
                      title={`Masuk: ${b.masuk}`}
                    />
                    <div
                      className="adm-bar-emerald"
                      style={{ height: `${b.selesai > 0 ? Math.max(hSelesai, 10) : 0}%` }}
                      title={`Selesai: ${b.selesai}`}
                    />
                  </div>
                  <span className="adm-bar-month">{b.month}</span>
                </div>
              );
            })}
          </div>

          <div className="adm-chart-legend">
            <span>
              <i className="dot-navy" /> Masuk
            </span>
            <span>
              <i className="dot-emerald" /> Selesai
            </span>
          </div>
        </div>

        <div className="adm-panel">
          <div className="adm-panel-head-row">
            <div>
              <h3>Sektor Terbanyak</h3>
              <p className="adm-panel-sub">Persentase Pengaduan Warga</p>
            </div>
            <span className="adm-pill-tag">Total {stats.total}</span>
          </div>

          <div className="adm-donut-wrap">
            <div className="adm-donut-ring" style={{ background: donutGradient }}>
              <div className="adm-donut-hole">
                <strong>{stats.total}</strong>
                <span>Laporan</span>
              </div>
            </div>
          </div>

          <div className="adm-donut-legend">
            {stats.sectors.length === 0 ? (
              <span className="adm-muted">Belum ada data kategori di database.</span>
            ) : (
              stats.sectors.slice(0, 4).map((sec, idx) => {
                const dotCls = ['d-green', 'd-amber', 'd-teal', 'd-slate'][idx % 4];
                return (
                  <span key={sec.name} className="adm-legend-item">
                    <i className={dotCls} />
                    {sec.name} ({sec.pct}%)
                  </span>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="adm-panel">
        <div className="adm-panel-head-row">
          <div>
            <h3>&#128293; Prioritas Darurat Warga</h3>
            <p className="adm-panel-sub">Laporan dengan Dukungan/Vote Terbanyak</p>
          </div>
          <span className="adm-badge-urgent">Butuh Perhatian</span>
        </div>

        <div className="adm-priority-list">
          {priorityReports.length === 0 ? (
            <p className="adm-muted">Belum ada laporan terpublikasi di database.</p>
          ) : (
            priorityReports.map((item, index) => {
              const votes = Number(item.jumlah_vote || 0);
              const prioMeta = getVotePriorityMeta(votes, item.status);
              return (
                <div
                  key={item.id || item.kode_tiket || index}
                  className={`adm-priority-card ${index === 0 ? 'top-urgent' : ''}`}
                >
                  <div className="adm-priority-left">
                    <div className="adm-priority-top-meta">
                      <span className="adm-vote-pill">
                        #{index + 1} &middot; {votes} Vote
                      </span>
                      <span className="adm-ticket-muted">#{item.kode_tiket || '-'}</span>
                    </div>
                    <div className="adm-priority-title">{item.judul}</div>
                    <div className="adm-priority-loc">
                      {[item.dusun, item.rt_rw].filter(Boolean).join(' ') || item.lokasi || '-'}
                    </div>
                    <span className={`adm-status-chip ${getStatusClass(item.status)}`}>
                      {item.status || 'Menunggu'} &middot; {prioMeta.label}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="adm-link-btn"
                    onClick={() => onOpenDetail(item)}
                  >
                    Tindak Lanjut &rsaquo;
                  </button>
                </div>
              );
            })
          )}
        </div>

        <button
          type="button"
          className="adm-full-gray-btn"
          onClick={() => onNavigate('publikasi-pengaduan')}
        >
          Kelola Moderasi Publik &amp; Vote &rarr;
        </button>
      </div>

      <div className="adm-panel">
        <div className="adm-panel-head-row">
          <div>
            <h3>Aktivitas Laporan Terbaru</h3>
            <p className="adm-panel-sub">5 Pengaduan yang baru dikirim warga atau diperbarui</p>
          </div>
          <div className="adm-head-btns">
            <select
              className="adm-inline-select"
              value={overviewFilterMode}
              onChange={(e) => {
                setOverviewFilterMode(e.target.value);
                setRecentPage(1);
              }}
            >
              <option value="Semua">Filter</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Diproses">Diproses</option>
              <option value="Selesai">Selesai</option>
            </select>
            <button
              type="button"
              className="adm-btn-dark"
              onClick={() => onNavigate('manajemen-pengaduan')}
            >
              Lihat Semua Laporan &rarr;
            </button>
          </div>
        </div>

        <div className="adm-table-scroll">
          <table className="adm-table">
            <thead>
              <tr>
                <th>PELAPOR</th>
                <th>JUDUL &amp; KATEGORI</th>
                <th>LOKASI KEJADIAN</th>
                <th>STATUS</th>
                <th>AKSI</th>
              </tr>
            </thead>
            <tbody>
              {paginatedRecent.length === 0 ? (
                <tr>
                  <td colSpan="5" className="adm-empty-cell">
                    Belum ada data laporan di database.
                  </td>
                </tr>
              ) : (
                paginatedRecent.map((r, idx) => {
                  const cls = getStatusClass(r.status);
                  const isAnon = Boolean(r.is_anonim || r.is_anonymous);
                  return (
                    <tr key={r.id || r.kode_tiket || idx}>
                      <td>
                        <strong>{isAnon ? 'Anonim (Rahasia)' : r.nama_pelapor || 'Warga'}</strong>
                        <div className="adm-cell-sub">
                          {isAnon ? 'Privasi Terjaga' : 'Publik'}
                        </div>
                      </td>
                      <td>
                        <strong>{r.judul}</strong>
                        <div>
                          <span className="adm-cat-pill">{r.kategori || 'Umum'}</span>
                        </div>
                      </td>
                      <td>
                        <div>{r.dusun || r.lokasi || '-'}</div>
                        {r.rt_rw && <div className="adm-cell-sub">{r.rt_rw}</div>}
                      </td>
                      <td>
                        <span className={`adm-status-chip ${cls}`}>
                          {r.status || 'Menunggu'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="adm-link-btn"
                          onClick={() => onOpenDetail(r)}
                        >
                          Detail &rsaquo;
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="adm-pagination-bar">
          <span className="adm-muted">
            Menampilkan {paginatedRecent.length} dari {recentReports.length} total laporan
          </span>
          <div className="adm-page-btns">
            <button
              type="button"
              className="adm-pg-btn"
              disabled={recentPage <= 1}
              onClick={() => setRecentPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </button>
            {Array.from({ length: totalRecentPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                className={`adm-pg-btn ${recentPage === pg ? 'active' : ''}`}
                onClick={() => setRecentPage(pg)}
              >
                {pg}
              </button>
            ))}
            <button
              type="button"
              className="adm-pg-btn"
              disabled={recentPage >= totalRecentPages}
              onClick={() => setRecentPage((p) => Math.min(totalRecentPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}