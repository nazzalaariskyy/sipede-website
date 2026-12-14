import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { IconSearch } from '../../components/common/Icons';

export default function DashboardPublikPage({
  onSelectDetail,
  onOpenBuat,
  onOpenCek,
  currentUser,
  onNavigate,
}) {

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Filter & Sort state
  const [periodFilter, setPeriodFilter] = useState('Semua');
  const [dusunFilter, setDusunFilter] = useState('Semua');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [quickTab, setQuickTab] = useState('Semua'); // 'Semua' | 'Prioritas' | 'Selesai'
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('prioritas'); // 'prioritas' | 'terbaru'

  // Vote state per report key (tanpa angka dummy)
  const [votesMap, setVotesMap] = useState({});
  const [votedIds, setVotedIds] = useState({});
  const [voteModal, setVoteModal] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 7;

  const getReportKey = (item, index = 0) =>
    String(item.id || item.kode_tiket || `report-${index}`);

  // Ambil angka asli dari field database/API jika ada; kalau tidak ada, mulai dari 0
  const getBaseVotes = (item) => {
    if (typeof item.jumlah_vote === 'number') return item.jumlah_vote;
    if (typeof item.votes === 'number') return item.votes;
    if (typeof item.dukungan === 'number') return item.dukungan;
    const parsedNum = Number(item.jumlah_vote ?? item.votes ?? item.dukungan);
    return Number.isFinite(parsedNum) && parsedNum > 0 ? parsedNum : 0;
  };

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('https://sipede-website-xb6t.vercel.app/api/public/pengaduan');
      const json = await res.json();
      const list = json.status && Array.isArray(json.data) ? json.data : [];
      setReports(list);

      const initialVotes = {};

      list.forEach((item, idx) => {
        const key = getReportKey(item, idx);
        initialVotes[key] = getBaseVotes(item);
      });

      setVotesMap(initialVotes);
    } catch (err) {
      console.error('Gagal memuat dashboard publik:', err);
      setErrorMsg('Tidak dapat memuat data transparansi dari server (port 5001).');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  useEffect(() => {
    setCurrentPage(1);
  }, [periodFilter, dusunFilter, categoryFilter, quickTab, searchQuery, sortBy]);

  const formatShortDate = (dateString) => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return String(dateString);
    return d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getYearFromDate = (dateString) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return '';
    return String(d.getFullYear());
  };

  const getStatusInfo = (statusRaw) => {
    const val = (statusRaw || 'Menunggu').trim();
    const lower = val.toLowerCase();

    if (lower.includes('selesai') || lower.includes('ditangani')) {
      return {
        label: 'Selesai',
        badgeClass: 'pub-status-done',
        isDone: true,
      };
    }
    if (lower.includes('proses') || lower.includes('pengerjaan')) {
      return {
        label: 'Dalam Pengerjaan',
        badgeClass: 'pub-status-progress',
        isDone: false,
      };
    }
    return {
      label: 'Menunggu Verifikasi',
      badgeClass: 'pub-status-waiting',
      isDone: false,
    };
  };

  const getPriorityBadge = (voteCount, isDone) => {
    if (isDone) return { text: 'Terselesaikan', cls: 'prio-done' };
    if (voteCount >= 90) return { text: 'Prioritas Utama', cls: 'prio-high' };
    if (voteCount >= 45) return { text: 'Prioritas Sedang', cls: 'prio-mid' };
    return { text: 'Pantau Warga', cls: 'prio-low' };
  };

  const yearOptions = useMemo(() => {
    const set = new Set();
    reports.forEach((r) => {
      const yr = getYearFromDate(r.created_at);
      if (yr) set.add(yr);
    });
    return ['Semua', ...Array.from(set).sort().reverse()];
  }, [reports]);

  const dusunOptions = useMemo(() => {
    const set = new Set();
    reports.forEach((r) => {
      const loc = r.dusun || r.lokasi || '';
      if (loc) set.add(loc);
    });
    return ['Semua', ...Array.from(set)];
  }, [reports]);

  const categoryOptions = useMemo(() => {
    const set = new Set();
    reports.forEach((r) => {
      if (r.kategori) set.add(r.kategori);
    });
    return ['Semua', ...Array.from(set)];
  }, [reports]);

  const enrichedAndFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase().replace(/^#/, '');

    const mapped = reports.map((item, idx) => {
      const key = getReportKey(item, idx);
      const voteCount = votesMap[key] ?? getBaseVotes(item);
      const statusInfo = getStatusInfo(item.status);
      const prioInfo = getPriorityBadge(voteCount, statusInfo.isDone);
      const locationText =
        [item.dusun, item.rt_rw].filter(Boolean).join(' ') ||
        item.lokasi ||
        'Wilayah Desa Gedangrowo';

      return {
        ...item,
        _key: key,
        _votes: voteCount,
        _statusInfo: statusInfo,
        _prioInfo: prioInfo,
        _locationText: locationText,
      };
    });

    const filtered = mapped.filter((row) => {
      const yr = getYearFromDate(row.created_at);
      const matchPeriod = periodFilter === 'Semua' || yr === periodFilter;
      const matchDusun =
        dusunFilter === 'Semua' ||
        (row.dusun || row.lokasi || '') === dusunFilter;
      const matchCategory =
        categoryFilter === 'Semua' || (row.kategori || '') === categoryFilter;

      const matchTab =
        quickTab === 'Semua' ||
        (quickTab === 'Selesai' && row._statusInfo.isDone) ||
        (quickTab === 'Prioritas' && !row._statusInfo.isDone && row._votes >= 45);

      const kode = (row.kode_tiket || '').toLowerCase();
      const judul = (row.judul || '').toLowerCase();
      const loc = row._locationText.toLowerCase();
      const matchSearch =
        !q || kode.includes(q) || judul.includes(q) || loc.includes(q);

      return (
        matchPeriod &&
        matchDusun &&
        matchCategory &&
        matchTab &&
        matchSearch
      );
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'terbaru') {
        return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      }
      return b._votes - a._votes;
    });
  }, [
    reports,
    votesMap,
    periodFilter,
    dusunFilter,
    categoryFilter,
    quickTab,
    searchQuery,
    sortBy,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(enrichedAndFiltered.length / itemsPerPage)
  );

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return enrichedAndFiltered.slice(start, start + itemsPerPage);
  }, [enrichedAndFiltered, currentPage]);

  const handleToggleVote = async (row) => {
    const token = localStorage.getItem('sipede_token');

    // Jika belum login
    if (!currentUser || !token) {
      setVoteModal({
        type: 'login',
        title: 'Masuk Terlebih Dahulu',
        message: 'Silakan masuk ke akun SiPede untuk memberikan dukungan pada pengaduan ini.',
      });
      return;
    }

    const key = row._key;

    // Jika sudah pernah vote
    if (votedIds[key]) {
      setVoteModal({
        type: 'info',
        title: 'Sudah Memberikan Dukungan',
        message: 'Kamu sudah memberikan vote pada pengaduan ini. Satu akun hanya bisa memberikan satu vote.',
      });
      return;
    }

    try {
      const res = await fetch(
        `https://sipede-website-xb6t.vercel.app/api/pengaduan/${row.id}/vote`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await res.json();

      if (!res.ok) {
        if (res.status === 409) {
          setVotedIds((prev) => ({ ...prev, [key]: true }));

          setVoteModal({
            type: 'info',
            title: 'Sudah Memberikan Dukungan',
            message: 'Akun kamu sudah pernah memberikan vote pada pengaduan ini.',
          });
          return;
        }

        setVoteModal({
          type: 'error',
          title: 'Vote Gagal',
          message: result.message || 'Maaf, vote belum berhasil dikirim.',
        });
        return;
      }

      const updatedCount = Number(result.data.jumlah_vote);

      setVotesMap((prev) => ({
        ...prev,
        [key]: updatedCount,
      }));

      setVotedIds((prev) => ({
        ...prev,
        [key]: true,
      }));

      setVoteModal({
        type: 'success',
        title: 'Dukungan Berhasil!',
        message: 'Terima kasih! Dukungan kamu telah berhasil dicatat dan akan menjadi salah satu pertimbangan prioritas pengaduan.',
      });

    } catch (error) {
      console.error('Gagal mengirim vote:', error);

      setVoteModal({
        type: 'error',
        title: 'Terjadi Kesalahan',
        message: 'Tidak dapat terhubung ke server. Silakan coba kembali.',
      });
    }
  };

  const handleDownloadReport = () => {
    const printWin = window.open('', '_blank', 'width=900,height=700');
    if (!printWin) return;

    const rowsHtml = enrichedAndFiltered
      .map(
        (r, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>#${r.kode_tiket || '-'}</td>
            <td>${r.judul || '-'}</td>
            <td>${r._locationText}</td>
            <td>${r.kategori || '-'}</td>
            <td>${r._statusInfo.label}</td>
            <td>${r._votes}</td>
          </tr>
        `
      )
      .join('');

    printWin.document.write(`
      <html>
        <head>
          <title>Laporan Transparansi Publik - SiPede Gedangrowo</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 28px; color: #0f2744; }
            h2 { margin-bottom: 4px; }
            p { color: #64748b; font-size: 13px; margin-bottom: 18px; }
            table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
            th { background: #f1f5f9; }
          </style>
        </head>
        <body>
          <h2>Dashboard Publik &amp; Prioritas Pengaduan Warga</h2>
          <p>Desa Gedangrowo, Kec. Prambon, Kab. Sidoarjo — Total ${enrichedAndFiltered.length} laporan tampil</p>
          <table>
            <thead>
              <tr>
                <th>No</th>
                <th>No. Tiket</th>
                <th>Judul &amp; Lokasi</th>
                <th>Lokasi</th>
                <th>Kategori</th>
                <th>Status</th>
                <th>Dukungan</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  return (
    <section className="publik-page-wrapper">
      <div className="publik-page-container">
        {/* Header */}
        <div className="publik-header">
          <span className="publik-eyebrow">KANAL PENGADUAN PUBLIK</span>
          <h1 className="publik-title">
            Dashboard Publik &amp; Prioritas Pengaduan Warga
          </h1>
          <p className="publik-subtitle">
            Pantau statistik kinerja desa dan berikan dukungan (vote) pada laporan lingkungan agar menjadi prioritas utama penanganan pemdes desa.
          </p>
        </div>

        {/* Top Filter Bar */}
        <div className="publik-top-filter-bar">
          <div className="publik-filter-field">
            <label className="publik-mini-label">PERIODE / TAHUN</label>
            <select
              className="publik-select"
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
            >
              {yearOptions.map((yr) => (
                <option key={yr} value={yr}>
                  {yr === 'Semua' ? 'Tahun Aktif (Semua)' : `Tahun ${yr}`}
                </option>
              ))}
            </select>
          </div>

          <div className="publik-filter-field">
            <label className="publik-mini-label">WILAYAH / DUSUN</label>
            <select
              className="publik-select"
              value={dusunFilter}
              onChange={(e) => setDusunFilter(e.target.value)}
            >
              {dusunOptions.map((d) => (
                <option key={d} value={d}>
                  {d === 'Semua' ? 'Semua Dusun' : d}
                </option>
              ))}
            </select>
          </div>

          <div className="publik-filter-field">
            <label className="publik-mini-label">KATEGORI LAYANAN</label>
            <select
              className="publik-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c === 'Semua' ? 'Semua Kategori' : c}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn-unduh-laporan"
            onClick={handleDownloadReport}
          >
            &darr; Unduh Laporan
          </button>
        </div>

        {/* Main Transparency Table Card */}
        <div className="publik-table-card">
          <div className="publik-card-head">
            <div>
              <span className="publik-card-eyebrow">AKSES &amp; TRANSPARANSI PUBLIK</span>
              <h2 className="publik-card-heading">Daftar Transparansi Pengaduan Warga</h2>
            </div>

            <div className="publik-quick-tabs">
              {['Semua', 'Prioritas', 'Selesai'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`publik-tab-btn ${quickTab === tab ? 'active' : ''}`}
                  onClick={() => setQuickTab(tab)}
                >
                  {tab === 'Prioritas' ? 'Prioritas Warga' : tab}
                </button>
              ))}
            </div>
          </div>

          {/* Search & Sort Toolbar */}
          <div className="publik-toolbar">
            <div className="publik-search-box">
              <IconSearch size={16} className="search-icon-muted" />
              <input
                type="text"
                className="publik-search-input"
                placeholder="Cari nomor tiket, judul laporan, atau dusun..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="publik-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Urutkan daftar pengaduan"
            >
              <option value="prioritas">Urutan: Dukungan Terbanyak (Prioritas)</option>
              <option value="terbaru">Urutan: Pengajuan Terbaru</option>
            </select>
          </div>

          {/* Table */}
          {loading && (
            <div className="publik-empty-box">Memuat data transparansi publik...</div>
          )}

          {!loading && errorMsg && (
            <div className="publik-empty-box error">
              <p>{errorMsg}</p>
              <button type="button" className="btn-retry" onClick={fetchReports}>
                Coba Lagi
              </button>
            </div>
          )}

          {!loading && !errorMsg && paginatedRows.length === 0 && (
            <div className="publik-empty-box">
              Tidak ada pengaduan yang sesuai dengan filter saat ini.
            </div>
          )}

          {!loading && !errorMsg && paginatedRows.length > 0 && (
            <div className="publik-table-responsive">
              <table className="publik-table">
                <thead>
                  <tr>
                    <th>DUKUNGAN VOTE</th>
                    <th>NO. TIKET &amp; TANGGAL</th>
                    <th>JUDUL &amp; LOKASI AREA</th>
                    <th>KATEGORI</th>
                    <th>STATUS PENANGANAN</th>
                    <th>AKSI</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRows.map((row) => {
                    const isVoted = Boolean(votedIds[row._key]);

                    return (
                      <tr key={row._key}>
                        <td>
                          <div className="vote-cell-stack">
                            <button
                              type="button"
                              className={`vote-pill-btn ${isVoted ? 'voted' : ''}`}
                              onClick={() => handleToggleVote(row)}
                              title="Beri dukungan prioritas"
                            >
                              <span>&#9650;</span>
                              <strong>{row._votes}</strong>
                            </button>
                            <span className={`prio-sub-badge ${row._prioInfo.cls}`}>
                              {row._prioInfo.text}
                            </span>
                          </div>
                        </td>

                        <td>
                          <div className="pub-ticket-col">
                            <strong className="pub-ticket-code">
                              #{row.kode_tiket || '-'}
                            </strong>
                            <span className="pub-ticket-date">
                              {formatShortDate(row.created_at)}
                            </span>
                          </div>
                        </td>

                        <td>
                          <div className="pub-title-col">
                            <strong className="pub-report-title">{row.judul}</strong>
                            <span className="pub-report-loc">{row._locationText}</span>
                          </div>
                        </td>

                        <td>
                          <span className="pub-category-chip">
                            {row.kategori || 'Umum'}
                          </span>
                        </td>

                        <td>
                          <span className={`pub-status-badge ${row._statusInfo.badgeClass}`}>
                            {row._statusInfo.label}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="btn-pub-detail"
                            onClick={() => onSelectDetail && onSelectDetail(row)}
                          >
                            Detail &rsaquo;
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && !errorMsg && enrichedAndFiltered.length > 0 && (
            <div className="publik-pagination">
              <span className="pagination-info">
                Menampilkan <strong>{paginatedRows.length}</strong> dari{' '}
                <strong>{enrichedAndFiltered.length}</strong> data
              </span>

              <div className="pagination-buttons">
                <button
                  type="button"
                  className="page-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  &lsaquo;
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((num) => (
                  <button
                    key={num}
                    type="button"
                    className={`page-btn ${currentPage === num ? 'active' : ''}`}
                    onClick={() => setCurrentPage(num)}
                  >
                    {num}
                  </button>
                ))}

                <button
                  type="button"
                  className="page-btn"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  &rsaquo;
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom CTA Banner */}
        <div className="publik-cta-banner">
          <div className="publik-cta-left">
            <span className="publik-cta-badge">PARTISIPASI MASYARAKAT</span>
            <h2 className="publik-cta-title">
              Punya keluhan lingkungan atau saran untuk kemajuan Desa Gedangrowo?
            </h2>
            <p className="publik-cta-desc">
              Sampaikan aspirasi Anda secara langsung atau dukung laporan warga lainnya agar segera menjadi prioritas pembangunan desa.
            </p>
          </div>

          <div className="publik-cta-right">
            <button
              type="button"
              className="btn-publik-cta-primary"
              onClick={onOpenBuat}
            >
              + Buat Pengaduan Sekarang
            </button>
            <button
              type="button"
              className="btn-publik-cta-secondary"
              onClick={onOpenCek}
            >
              Cek Status Tiket
            </button>
          </div>
        </div>
      </div>

      {/* Modal Vote */}
      {voteModal && (
        <div className="vote-modal-overlay">
          <div className="vote-modal">

            <div className={`vote-modal-icon ${voteModal.type}`}>
              {voteModal.type === 'success' && '✓'}
              {voteModal.type === 'login' && '↗'}
              {voteModal.type === 'info' && 'i'}
              {voteModal.type === 'error' && '!'}
            </div>

            <h3>{voteModal.title}</h3>

            <p>{voteModal.message}</p>

            <div className="vote-modal-actions">
              {voteModal.type === 'login' ? (
                <>
                  <button
                    className="vote-modal-btn secondary"
                    onClick={() => setVoteModal(null)}
                  >
                    Kembali
                  </button>

                  <button
                    className="vote-modal-btn primary"
                    onClick={() => {
                      setVoteModal(null);
                      onNavigate('masuk');
                    }}
                  >
                    Masuk Sekarang
                  </button>
                </>
              ) : (
                <button
                  className="vote-modal-btn primary"
                  onClick={() => setVoteModal(null)}
                >
                  Mengerti
                </button>
              )}
            </div>

          </div>
        </div>
      )}

    </section>
  );
}