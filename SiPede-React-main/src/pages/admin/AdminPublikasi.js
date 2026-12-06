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
  const [pubTab, setPubTab] = useState('dipublikasikan');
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
    let dipublikasikan = 0;
    let disembunyikan = 0;
    let totalVotes = 0;

    reports.forEach((r) => {
      const isPub = r.is_published !== false && r.is_public !== false;
      if (isPub) dipublikasikan += 1;
      else disembunyikan += 1;
      totalVotes += Number(r.jumlah_vote || 0);
    });

    return { dipublikasikan, disembunyikan, totalVotes };
  }, [reports]);

  const filteredPubReports = useMemo(() => {
    const q = (globalSearch || '').trim().toLowerCase().replace(/^#/, '');
    const list = reports.filter((r) => {
      const isPub = r.is_published !== false && r.is_public !== false;
      if (pubTab === 'dipublikasikan' && !isPub) return false;
      if (pubTab === 'privat' && isPub) return false;

      const rDusun = r.dusun || r.lokasi || '';
      if (pubDusun !== 'Semua' && !rDusun.toLowerCase().includes(pubDusun.toLowerCase())) {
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
      return [...list].sort((a, b) => Number(b.jumlah_vote || 0) - Number(a.jumlah_vote || 0));
    }
    return list;
  }, [reports, pubTab, pubDusun, pubSort, globalSearch]);

  const paginatedPub = useMemo(() => {
    const start = (pubPage - 1) * pubPageSize;
    return filteredPubReports.slice(start, start + pubPageSize);
  }, [filteredPubReports, pubPage]);

  const totalPubPages = Math.max(1, Math.ceil(filteredPubReports.length / pubPageSize));

  const handleTogglePublish = async (row) => {
    const currentPub = row.is_published !== false && row.is_public !== false;
    const nextPub = !currentPub;
    try {
      const res = await fetch(`${API_BASE}/pengaduan/${row.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_published: nextPub, is_public: nextPub }),
      });
      const json = await res.json();
      const updated = json.data || { ...row, is_published: nextPub, is_public: nextPub };
      setReports((prev) => prev.map((item) => (item.id === row.id ? updated : item)));
      onShowToast &&
        onShowToast(
          nextPub
            ? 'Laporan ditampilkan pada Feed Publik.'
            : 'Laporan dipindahkan ke Sensitif & Privat.'
        );
    } catch {
      onShowToast && onShowToast('Gagal mengubah status publikasi.');
    }
  };

  return (
    <div className="adm-stack">
      <div className="adm-page-head-row">
        <div>
          <h1>Manajemen Feed &amp; Moderasi Transparansi Publik</h1>
          <p>
            Atur pengaduan yang tampil pada Feed Warga, saring isu sensitif, dan kelola antrean prioritas (Vote).
          </p>
        </div>
      </div>

      <div className="adm-kpi-grid adm-kpi-3">
        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>FEED DIPUBLIKASIKAN</span>
            <span className="adm-kpi-ico green">&#128065;</span>
          </div>
          <strong>{pubStats.dipublikasikan}</strong>
          <small className="adm-kpi-green">Transparan untuk warga</small>
        </div>
        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>DISEMBUNYIKAN (PRIVAT)</span>
            <span className="adm-kpi-ico slate">&#128683;</span>
          </div>
          <strong>{pubStats.disembunyikan}</strong>
          <small className="adm-muted">Diproses internal saja</small>
        </div>
        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>TOTAL VOTE MASUK</span>
            <span className="adm-kpi-ico teal">&#128077;</span>
          </div>
          <strong>{pubStats.totalVotes}</strong>
          <small className="adm-kpi-teal">Partisipasi aktif warga</small>
        </div>
      </div>

      <div className="adm-panel">
        <div className="adm-subtabs-row">
          <button
            type="button"
            className={`adm-subtab-btn ${pubTab === 'dipublikasikan' ? 'active' : ''}`}
            onClick={() => {
              setPubTab('dipublikasikan');
              setPubPage(1);
            }}
          >
            Feed Dipublikasikan ({pubStats.dipublikasikan})
          </button>
          <button
            type="button"
            className={`adm-subtab-btn ${pubTab === 'privat' ? 'active' : ''}`}
            onClick={() => {
              setPubTab('privat');
              setPubPage(1);
            }}
          >
            Laporan Sensitif &amp; Privat ({pubStats.disembunyikan})
          </button>
        </div>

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
                <th>AKSI MODERASI</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPub.length === 0 ? (
                <tr>
                  <td colSpan="6" className="adm-empty-cell">
                    Tidak ada laporan pada kategori publikasi ini.
                  </td>
                </tr>
              ) : (
                paginatedPub.map((r, idx) => {
                  const votes = Number(r.jumlah_vote || 0);
                  const prioMeta = getVotePriorityMeta(votes, r.status);
                  const isPub = r.is_published !== false && r.is_public !== false;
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
                          <button
                            type="button"
                            className={isPub ? 'adm-btn-soft-red' : 'adm-btn-emerald'}
                            onClick={() => handleTogglePublish(r)}
                          >
                            {isPub ? 'Sembunyikan' : 'Publikasikan'}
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