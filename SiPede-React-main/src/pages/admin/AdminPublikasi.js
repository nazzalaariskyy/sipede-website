import React, { useState, useMemo } from 'react';

const API_BASE = 'http://localhost:5001/api';

const DUSUN_OPSI = [
  'Dusun Gedangrowo',
  'Dusun Karanganyar',
  'Dusun Sidomulyo',
];

export default function AdminPublikasi({
  reports,
  setReports,
  settings,
  setSettings,
  globalSearch,
  onOpenDetail,
  onShowToast,
}) {
  const [pubSort, setPubSort] = useState('votes');
  const [pubDusun, setPubDusun] = useState('Semua');
  const [pubPage, setPubPage] = useState(1);
  const pubPageSize = 5;

  const formatDateTime = (raw) => {
    if (!raw) return '-';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return String(raw);
    return `${d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })} ${d.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    })} WIB`;
  };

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

  const pubStats = useMemo(() => {
    let totalVotes = 0;

    reports.forEach((r) => {
      totalVotes += Number(r.jumlah_vote || 0);
    });

    return {
      totalLaporan: reports.length,
      totalVotes,
    };
  }, [reports]);

  const filteredPubReports = useMemo(() => {
    const q = (globalSearch || '').trim().toLowerCase().replace(/^#/, '');

    const list = reports.filter((r) => {
      const rDusun = r.dusun || r.lokasi || '';

      if (
        pubDusun !== 'Semua' &&
        !rDusun.toLowerCase().includes(pubDusun.toLowerCase())
      ) {
        return false;
      }

      if (!q) return true;

      const hay = [r.kode_tiket, r.judul, r.kategori, r.dusun, r.lokasi]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return hay.includes(q);
    });

    if (pubSort === 'votes') {
      return [...list].sort(
        (a, b) => Number(b.jumlah_vote || 0) - Number(a.jumlah_vote || 0)
      );
    }

    return list.sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
  }, [reports, pubDusun, pubSort, globalSearch]);

  const paginatedPub = useMemo(() => {
    const start = (pubPage - 1) * pubPageSize;
    return filteredPubReports.slice(start, start + pubPageSize);
  }, [filteredPubReports, pubPage]);

  const totalPubPages = Math.max(1, Math.ceil(filteredPubReports.length / pubPageSize));

  return (
    <div className="adm-stack">
      <div className="adm-page-head-row">
        <div>
          <h1>Manajemen Laporan Publik</h1>
          <p>
            Kelola daftar laporan warga, pantau dukungan, dan prioritaskan penanganan pengaduan.
          </p>
        </div>
      </div>

      <div className="adm-kpi-grid adm-kpi-3">
        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>TOTAL LAPORAN</span>
          </div>
          <strong>{pubStats.totalLaporan}</strong>
          <small className="adm-muted">Seluruh laporan warga</small>
        </div>

        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>TOTAL VOTE MASUK</span>
          </div>
          <strong>{pubStats.totalVotes}</strong>
          <small className="adm-kpi-teal">Partisipasi aktif warga</small>
        </div>
      </div>

      <div className="adm-panel">

        <div className="adm-pub-toolbar">
          <div className="adm-pub-left-filters">
            <select
              className="adm-inline-select"
              value={pubSort}
              onChange={(e) => setPubSort(e.target.value)}
            >
              <option value="votes">Urutkan: Dukungan Terbanyak (Prioritas)</option>
              <option value="terbaru">Urutkan: Terbaru</option>
            </select>
            <select
              className="adm-inline-select"
              value={pubDusun}
              onChange={(e) => {
                setPubDusun(e.target.value);
                setPubPage(1);
              }}
            >
              <option value="Semua">Semua Dusun</option>
              {DUSUN_OPSI.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <span className="adm-muted">
            Menampilkan {paginatedPub.length} dari {filteredPubReports.length} laporan
          </span>
        </div>

        <div className="adm-table-scroll">
          <table className="adm-table">
            <thead>
              <tr>
                <th>DUKUNGAN WARGA</th>
                <th>NO. TIKET &amp; TANGGAL</th>
                <th>JUDUL &amp; LOKASI ADUAN</th>
                <th>KATEGORI LAYANAN</th>
                <th>STATUS PENANGANAN</th>
                <th>AKSI</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPub.length === 0 ? (
                <tr>
                  <td colSpan="6" className="adm-empty-cell">
                    Tidak ada laporan yang ditemukan.
                  </td>
                </tr>
              ) : (
                paginatedPub.map((r, idx) => {
                  const votes = Number(r.jumlah_vote || 0);
                  const prioMeta = getVotePriorityMeta(votes, r.status);
                  return (
                    <tr key={r.id || r.kode_tiket || idx}>
                      <td>
                        <strong>&#128077; {votes}</strong>
                        <div>
                          <span className={`adm-prio-tag ${prioMeta.cls}`}>
                            {prioMeta.label}
                          </span>
                        </div>
                      </td>
                      <td>
                        <strong>#{r.kode_tiket || '-'}</strong>
                        <div className="adm-cell-sub">{formatDateTime(r.created_at)}</div>
                      </td>
                      <td>
                        <strong>{r.judul}</strong>
                        <div className="adm-cell-sub">
                          {[r.dusun, r.rt_rw].filter(Boolean).join(' ') || r.lokasi || '-'}
                        </div>
                      </td>
                      <td>
                        <span className="adm-cat-pill">{r.kategori || 'Umum'}</span>
                      </td>
                      <td>
                        <span className={`adm-status-chip ${getStatusClass(r.status)}`}>
                          {r.status || 'Menunggu'}
                        </span>
                      </td>
                      <td>
                        <div className="adm-action-row">
                          <button
                            type="button"
                            className="adm-btn-light"
                            onClick={() => onOpenDetail(r)}
                          >
                            &#128065; Detail
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="adm-pagination-bar">
          <span className="adm-muted">Status Moderasi: Terhubung ke Database SiPede</span>
          <div className="adm-page-btns">
            <button
              type="button"
              className="adm-pg-btn"
              disabled={pubPage <= 1}
              onClick={() => setPubPage((p) => Math.max(1, p - 1))}
            >
              &larr; Prev
            </button>
            {Array.from({ length: totalPubPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                className={`adm-pg-btn ${pubPage === pg ? 'active' : ''}`}
                onClick={() => setPubPage(pg)}
              >
                {pg}
              </button>
            ))}
            <button
              type="button"
              className="adm-pg-btn"
              disabled={pubPage >= totalPubPages}
              onClick={() => setPubPage((p) => Math.min(totalPubPages, p + 1))}
            >
              Next &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}