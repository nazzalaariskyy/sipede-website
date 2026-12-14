import React, { useState, useEffect, useMemo } from 'react';
import { IconSearch, IconClock, IconMapPin, IconCheck } from '../../components/common/Icons';

export default function CekPengaduanPage({
  onSelectDetail,
  onBackHome,
  initialSearch = '',
}) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [sortOrder, setSortOrder] = useState('terbaru');
  const [copiedTicket, setCopiedTicket] = useState('');
  const [shareNotice, setShareNotice] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  const fetchReports = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('https://sipede-website-xb6t.vercel.app/api/pengaduan');
      const json = await res.json();

      if (json.status && Array.isArray(json.data)) {
        setReports(json.data);
      } else {
        setReports([]);
      }
    } catch (err) {
      console.error('Gagal memuat daftar pengaduan:', err);
      setErrorMsg('Tidak dapat memuat data pengaduan dari server (port 5001).');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, sortOrder]);

  const formatTanggalWaktu = (dateString) => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return dateString;
    const tanggal = d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const jam = d.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${tanggal}, ${jam} WIB`;
  };

  const getStatusBadge = (statusRaw) => {
    const val = (statusRaw || 'Menunggu').trim();
    const lower = val.toLowerCase();

    if (lower.includes('selesai') || lower.includes('ditangani')) {
      return {
        label: val === 'Selesai' ? 'Selesai Ditangani' : val,
        className: 'badge-success',
        isDone: true,
      };
    }
    if (lower.includes('proses')) {
      return {
        label: val,
        className: 'badge-process',
        isDone: false,
      };
    }
    return {
      label: val || 'Menunggu',
      className: 'badge-pending',
      isDone: false,
    };
  };

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase().replace(/^#/, '');

    const list = reports.filter((item) => {
      const kode = (item.kode_tiket || '').toLowerCase();
      const judul = (item.judul || '').toLowerCase();
      const lokasi = (item.lokasi || '').toLowerCase();
      const kategori = (item.kategori || '').toLowerCase();
      const status = (item.status || 'Menunggu').toLowerCase();

      const matchSearch =
        !q ||
        kode.includes(q) ||
        judul.includes(q) ||
        lokasi.includes(q) ||
        kategori.includes(q);

      const matchStatus =
        statusFilter === 'Semua' || status === statusFilter.toLowerCase();

      return matchSearch && matchStatus;
    });

    return [...list].sort((a, b) => {
      const timeA = new Date(a.created_at || 0).getTime();
      const timeB = new Date(b.created_at || 0).getTime();
      return sortOrder === 'terbaru' ? timeB - timeA : timeA - timeB;
    });
  }, [reports, searchQuery, statusFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / itemsPerPage));
  const paginatedReports = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredReports.slice(start, start + itemsPerPage);
  }, [filteredReports, currentPage]);

  const showShareFeedback = (kodeTiket, message) => {
    setCopiedTicket(kodeTiket);
    setShareNotice(message);
    setTimeout(() => {
      setCopiedTicket('');
      setShareNotice('');
    }, 3000);
  };

  const handleShareTicket = async (item) => {
    const kodeTiket = item.kode_tiket || item.id || '';
    const judul = item.judul || 'Pengaduan Warga';
    const shareUrl = `${window.location.origin}${window.location.pathname}?tiket=${encodeURIComponent(kodeTiket)}`;
    const shareText = `Pantau pengaduan SiPede Gedangrowo - Tiket #${kodeTiket}: ${judul}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Tiket #${kodeTiket} - SiPede Gedangrowo`,
          text: shareText,
          url: shareUrl,
        });
        showShareFeedback(kodeTiket, `Menu bagikan dibuka untuk tiket #${kodeTiket}.`);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') {
          setShareNotice('Berbagi dibatalkan.');
          setTimeout(() => setShareNotice(''), 2000);
          return;
        }
      }
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(`${shareText} (${shareUrl})`);
      }
    } catch {
      // Abaikan jika akses clipboard dibatasi browser
    }
    showShareFeedback(
      kodeTiket,
      `Teks & tautan tiket #${kodeTiket} disalin ke clipboard — siap ditempel ke WhatsApp atau pesan.`
    );
  };

  const handleDownloadProof = (item) => {
    const printWin = window.open('', '_blank', 'width=800,height=650');
    if (!printWin) return;

    const fotoHtml = item.foto_url
      ? `<div style="margin-top:16px;"><p><strong>Foto Bukti:</strong></p><img src="${item.foto_url}" alt="Bukti Pengaduan" style="max-width:360px;border-radius:8px;border:1px solid #e2e8f0;" /></div>`
      : '';

    printWin.document.write(`
      <html>
        <head>
          <title>Bukti Pengaduan - #${item.kode_tiket}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #0f172a; line-height: 1.5; }
            h2 { margin-bottom: 4px; color: #0f2942; }
            .meta { color: #475569; margin-bottom: 20px; font-size: 14px; }
            .box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 20px; }
            .row { margin-bottom: 10px; font-size: 14px; }
            .label { font-weight: bold; display: inline-block; width: 160px; }
          </style>
        </head>
        <body>
          <h2>Bukti Pengaduan Warga - SiPede Gedangrowo</h2>
          <div class="meta">Sistem Pengaduan & Layanan Desa Gedangrowo, Kec. Prambon, Kab. Sidoarjo</div>
          <div class="box">
            <div class="row"><span class="label">Kode Tiket:</span> #${item.kode_tiket}</div>
            <div class="row"><span class="label">Judul Laporan:</span> ${item.judul || '-'}</div>
            <div class="row"><span class="label">Status:</span> ${item.status || 'Menunggu'}</div>
            <div class="row"><span class="label">Kategori:</span> ${item.kategori || '-'}</div>
            <div class="row"><span class="label">Dusun / Lokasi:</span> ${item.lokasi || `${item.dusun || ''} ${item.rt_rw || ''}`}</div>
            <div class="row"><span class="label">Tanggal Kirim:</span> ${formatTanggalWaktu(item.created_at)}</div>
            <div class="row"><span class="label">Deskripsi:</span> ${item.deskripsi || '-'}</div>
            ${fotoHtml}
          </div>
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  return (
    <section className="cek-pengaduan-page">
      <div className="cek-pengaduan-container">
        <div className="cek-pengaduan-header">
          {onBackHome && (
            <button
              type="button"
              className="btn-back-link"
              onClick={onBackHome}
            >
              &larr; Kembali ke Beranda
            </button>
          )}
          <span className="cek-eyebrow">KANAL CEK STATUS PENGADUAN</span>
          <h1 className="cek-page-title">Lacak Status Pengaduan Anda</h1>
          <p className="cek-page-subtitle">
            Status pelaporan ditampilkan secara transparan agar pelapor mengetahui tindak lanjut laporannya
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="cek-filter-card">
          <div className="cek-filter-row">
            <div className="cek-search-box">
              <IconSearch size={18} className="search-icon-muted" />
              <input
                type="text"
                className="cek-search-input"
                placeholder="Masukkan nomor tiket pengaduan (contoh: GDR-2026-6792)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="cek-select"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              aria-label="Urutkan pengaduan"
            >
              <option value="terbaru">Pengajuan Terbaru</option>
              <option value="terlama">Pengajuan Terlama</option>
            </select>

            <select
              className="cek-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status pengaduan"
            >
              <option value="Semua">Status: Semua</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Diproses">Diproses</option>
              <option value="Selesai">Selesai</option>
            </select>
          </div>

          <p className="cek-filter-hint">
            Gunakan pencarian jika Anda kesulitan mencari laporan yang telah Anda kirim.
          </p>
        </div>

        {shareNotice && (
          <div
            role="status"
            style={{
              backgroundColor: '#e0f2fe',
              color: '#0369a1',
              border: '1px solid #bae6fd',
              borderRadius: '10px',
              padding: '10px 16px',
              fontSize: '13px',
              fontWeight: 600,
              marginBottom: '16px',
            }}
          >
            {shareNotice}
          </div>
        )}

        {/* List Area */}
        <div className="cek-list-wrapper">
          {loading && (
            <div className="cek-state-box">
              Memuat data pengaduan dari database...
            </div>
          )}

          {!loading && errorMsg && (
            <div className="cek-state-box error">
              <p>{errorMsg}</p>
              <button type="button" className="btn-retry" onClick={fetchReports}>
                Coba Muat Ulang
              </button>
            </div>
          )}

          {!loading && !errorMsg && paginatedReports.length === 0 && (
            <div className="cek-state-box">
              Belum ada data pengaduan yang cocok dengan pencarian atau filter.
            </div>
          )}

          {!loading &&
            !errorMsg &&
            paginatedReports.map((item) => {
              const badge = getStatusBadge(item.status);
              const dusunRtRw =
                [item.dusun, item.rt_rw].filter(Boolean).join(' ') ||
                item.lokasi ||
                'Wilayah Desa Gedangrowo';

              return (
                <article key={item.id || item.kode_tiket} className="pengaduan-item-card">
                  <div className="pengaduan-card-top">
                    <div className="pengaduan-card-left">
                      <div className="pengaduan-tags-row">
                        <span className={`status-badge ${badge.className}`}>
                          {badge.isDone && <IconCheck size={13} />}
                          <span>{badge.label}</span>
                        </span>
                        <span className="ticket-code-text">
                          Tiket #{item.kode_tiket}
                        </span>
                        {item.is_public !== false && (
                          <span className="public-verified-pill">
                            Publik (Terverifikasi)
                          </span>
                        )}
                      </div>

                      <h2 className="pengaduan-card-title">{item.judul}</h2>
                    </div>

                    <div className="pengaduan-card-actions">
                      <button
                        type="button"
                        className="btn-card-secondary"
                        onClick={() => handleDownloadProof(item)}
                      >
                        Unduh Bukti (PDF)
                      </button>

                      <button
                        type="button"
                        className="btn-card-secondary"
                        onClick={() => handleShareTicket(item)}
                      >
                        {copiedTicket === item.kode_tiket ? 'Tersalin' : 'Bagikan'}
                      </button>

                      <button
                        type="button"
                        className="btn-card-primary"
                        onClick={() => onSelectDetail && onSelectDetail(item)}
                      >
                        Lihat Detail
                      </button>
                    </div>
                  </div>

                  <div className="pengaduan-meta-grid">
                    <div className="pengaduan-meta-box">
                      <span className="meta-label">Kategori</span>
                      <span className="meta-value">{item.kategori || '-'}</span>
                    </div>

                    <div className="pengaduan-meta-box">
                      <span className="meta-label">
                        <IconMapPin size={13} /> Dusun RT / RW
                      </span>
                      <span className="meta-value">{dusunRtRw}</span>
                    </div>

                    <div className="pengaduan-meta-box">
                      <span className="meta-label">
                        <IconClock size={13} /> Tanggal Kirim
                      </span>
                      <span className="meta-value">
                        {formatTanggalWaktu(item.created_at)}
                      </span>
                    </div>

                    <div className="pengaduan-meta-box">
                      <span className="meta-label">
                        <IconClock size={13} /> Terakhir Diperbarui
                      </span>
                      <span className="meta-value">
                        {formatTanggalWaktu(item.updated_at || item.created_at)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}

          {/* Pagination Bar */}
          {!loading && !errorMsg && filteredReports.length > 0 && (
            <div className="cek-pagination-bar">
              <span className="pagination-info">
                Menampilkan <strong>{paginatedReports.length}</strong> dari{' '}
                <strong>{filteredReports.length}</strong> laporan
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

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    className={`page-btn ${currentPage === pageNum ? 'active' : ''}`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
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
      </div>
    </section>
  );
}