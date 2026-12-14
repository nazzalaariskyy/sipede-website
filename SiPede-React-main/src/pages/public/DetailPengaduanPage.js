import React, { useState, useRef, useEffect } from 'react';
import { IconClock, IconMapPin, IconCheck } from '../../components/common/Icons';

export default function DetailPengaduanPage({ report, onBack }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [shareMsg, setShareMsg] = useState('');
  const [shareBoxText, setShareBoxText] = useState('');
  const [riwayat, setRiwayat] = useState([]);
  const [loadingRiwayat, setLoadingRiwayat] = useState(true);
  const [previewFoto, setPreviewFoto] = useState(null);
  const galleryRef = useRef(null);

  useEffect(() => {
    if (!report?.id) return;

    const fetchRiwayat = async () => {
      try {
        setLoadingRiwayat(true);

        const response = await fetch(
          `https://sipede-website-xb6t.vercel.app/api/pengaduan/${report.id}/riwayat`
        );

        const result = await response.json();

        if (!response.ok || !result.status) {
          throw new Error(result.message || 'Gagal mengambil riwayat.');
        }

        setRiwayat(result.data || []);
      } catch (error) {
        console.error('Gagal mengambil riwayat:', error);
        setRiwayat([]);
      } finally {
        setLoadingRiwayat(false);
      }
    };

    fetchRiwayat();
  }, [report?.id]);

  if (!report) return null;

  const ticketCode = report.kode_tiket || report.ticket || report.id || '-';
  const title = report.judul || report.title || 'Detail Pengaduan Warga';
  const category = report.kategori || report.category || 'Infrastruktur Desa';
  const statusRaw = (report.status || 'Menunggu').trim();
  const statusLower = statusRaw.toLowerCase();

  const isDone =
    statusLower.includes('selesai') || statusLower.includes('ditangani');
  const isProcess = statusLower.includes('proses');

  const statusBadgeLabel = isDone
    ? statusRaw === 'Selesai'
      ? 'Selesai Ditangani'
      : statusRaw
    : statusRaw || 'Menunggu';

  const isRejected = statusLower.includes('ditolak');

  const statusBadgeClass = isRejected
    ? 'badge-rejected'
    : isDone
    ? 'badge-success'
    : isProcess
    ? 'badge-process'
    : 'badge-pending';

  const dusunRtRw =
    [report.dusun, report.rt_rw].filter(Boolean).join(' ') ||
    report.lokasi ||
    report.location ||
    'Wilayah Desa Gedangrowo';

  const formatTanggalWaktu = (dateString) => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return String(dateString);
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

  const tanggalKirim = formatTanggalWaktu(report.created_at || report.time);
  const terakhirDiperbarui = formatTanggalWaktu(
    report.updated_at || report.created_at || report.time
  );

  const descriptionText =
    report.deskripsi ||
    report.details ||
    'Laporan warga telah tercatat di sistem SiPede Desa Gedangrowo dan dipantau tindak lanjutnya.';

  const mainPhotos = Array.isArray(report.foto_urls)
    ? report.foto_urls
    : report.foto_urls
      ? JSON.parse(report.foto_urls)
      : report.foto_url || report.image || report.photo
        ? [report.foto_url || report.image || report.photo]
        : [];

  const afterPhoto = report.foto_selesai_url || report.after_image || '';

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?tiket=${encodeURIComponent(ticketCode)}`;
    const text = `Pantau pengaduan SiPede Gedangrowo - Tiket #${ticketCode}: ${title}\n${shareUrl}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Tiket #${ticketCode} - SiPede Gedangrowo`,
          text: `Pantau pengaduan SiPede Gedangrowo - Tiket #${ticketCode}: ${title}`,
          url: shareUrl,
        });
        setShareMsg(`Menu bagikan dibuka untuk tiket #${ticketCode}.`);
        setTimeout(() => setShareMsg(''), 2500);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    setShareBoxText(text);
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Abaikan
    }
    setShareMsg(`Teks tiket #${ticketCode} siap disalin / ditempel ke WhatsApp.`);
  };

  const handlePrintPdf = () => {
    const printWin = window.open('', '_blank', 'width=820,height=680');
    if (!printWin) return;

    const fotoBlock = mainPhotos.length > 0
    ? `
      <div style="margin-top:16px;">
        <p><strong>Foto Bukti:</strong></p>
        ${mainPhotos.map((photo) => `
          <img src="${photo}" alt="${title}"
            style="max-width:220px;max-height:220px;object-fit:cover;margin:5px;border-radius:8px;border:1px solid #e2e8f0;" />
        `).join('')}
      </div>
    `
    : '';

    printWin.document.write(`
      <html>
        <head>
          <title>Bukti Pengaduan - #${ticketCode}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #0f2744; line-height: 1.5; }
            h2 { margin-bottom: 4px; }
            .sub { color: #64748b; font-size: 13px; margin-bottom: 20px; }
            .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 20px; }
            .row { margin-bottom: 10px; font-size: 14px; }
            .lbl { font-weight: bold; display: inline-block; width: 165px; }
          </style>
        </head>
        <body>
          <h2>Detail &amp; Bukti Pengaduan - SiPede Gedangrowo</h2>
          <div class="sub">Desa Gedangrowo, Kec. Prambon, Kab. Sidoarjo</div>
          <div class="card">
            <div class="row"><span class="lbl">Nomor Tiket:</span> #${ticketCode}</div>
            <div class="row"><span class="lbl">Judul Laporan:</span> ${title}</div>
            <div class="row"><span class="lbl">Status:</span> ${statusBadgeLabel}</div>
            <div class="row"><span class="lbl">Kategori:</span> ${category}</div>
            <div class="row"><span class="lbl">Dusun / RT / RW:</span> ${dusunRtRw}</div>
            <div class="row"><span class="lbl">Tanggal Kirim:</span> ${tanggalKirim}</div>
            <div class="row"><span class="lbl">Terakhir Diperbarui:</span> ${terakhirDiperbarui}</div>
            <div class="row"><span class="lbl">Uraian Masalah:</span> ${descriptionText}</div>
            ${fotoBlock}
          </div>
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!rating) return;
    setReviewSubmitted(true);
  };

  return (
    <section className="detail-page-wrapper">
      <div className="detail-page-container">
        {/* Breadcrumb & Top Actions */}
        <div className="detail-top-breadcrumb">
          <button type="button" className="detail-back-btn" onClick={onBack}>
            &larr; KEMBALI &gt; DETAIL LAPORAN
          </button>
        </div>

        <div className="detail-page-title-row">
          <h1 className="detail-main-ticket-title">Tiket #{ticketCode}</h1>
          <div className="detail-top-actions">
            <button type="button" className="btn-card-secondary" onClick={handlePrintPdf}>
              Unduh Bukti (PDF)
            </button>
            <button type="button" className="btn-card-secondary" onClick={handleShare}>
              Bagikan
            </button>
          </div>
        </div>

        {(shareMsg || shareBoxText) && (
          <div className="detail-share-banner">
            {shareMsg && <p className="detail-share-status">{shareMsg}</p>}
            {shareBoxText && (
              <div className="detail-share-box">
                <input
                  type="text"
                  readOnly
                  value={shareBoxText.replace(/\n/g, ' ')}
                  onFocus={(e) => e.target.select()}
                  className="detail-share-input"
                />
                <button
                  type="button"
                  className="btn-card-primary"
                  onClick={() => setShareBoxText('')}
                >
                  Tutup
                </button>
              </div>
            )}
          </div>
        )}

        {/* 1. Kartu Ringkasan Tiket */}
        <div className="detail-summary-card">
          <div className="pengaduan-tags-row">
            <span className={`status-badge ${statusBadgeClass}`}>
              {isDone && <IconCheck size={13} />}
              <span>{statusBadgeLabel}</span>
            </span>
            <span className="ticket-code-text">Tiket #{ticketCode}</span>
            <span className="public-verified-pill">Publik (Terverifikasi)</span>
          </div>

          <h2 className="detail-report-heading">{title}</h2>

          <div className="detail-reporter">
            <span>Dilaporkan oleh</span>
            <strong>
              {report.is_anonim
                ? 'Pelapor Anonim'
                : report.nama_pelapor || 'Tidak diketahui'}
            </strong>
          </div>

          <div className="pengaduan-meta-grid">
            <div className="pengaduan-meta-box">
              <span className="meta-label">Kategori</span>
              <span className="meta-value">{category}</span>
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
              <span className="meta-value">{tanggalKirim}</span>
            </div>
            <div className="pengaduan-meta-box">
              <span className="meta-label">
                <IconClock size={13} /> Terakhir Diperbarui
              </span>
              <span className="meta-value">{terakhirDiperbarui}</span>
            </div>
          </div>
        </div>

        {/* 2. Uraian Masalah */}
        <div className="detail-section-card">
          <h3 className="detail-section-title">Uraian Masalah</h3>
          <div className="uraian-grid">
            <div className="uraian-text-box">
              <p>{descriptionText}</p>
            </div>
            <div className="uraian-photo-box">
              {mainPhotos.length > 0 ? (
                <div className="uraian-multiple-photos">
                  <div className="photo-carousel">
                    <button
                      type="button"
                      className="photo-arrow photo-arrow-left"
                      onClick={() => {
                        galleryRef.current?.scrollBy({
                          left: -400,
                          behavior: 'smooth',
                        });
                      }}
                    >
                      &#10094;
                    </button>

                    <div className="photo-carousel-track" ref={galleryRef}>
                      {mainPhotos.map((photo, index) => (
                        <div className="photo-carousel-item" key={index}>
                          <img
                            src={photo}
                            alt={`Foto bukti ${index + 1}`}
                            onClick={() => setPreviewFoto(photo)}
                          />
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="photo-arrow photo-arrow-right"
                      onClick={() => {
                        galleryRef.current?.scrollBy({
                          left: 400,
                          behavior: 'smooth',
                        });
                      }}
                    >
                      &#10095;
                    </button>
                  </div>
                  <span className="photo-caption-pill">
                    {mainPhotos.length} Foto Bukti Laporan
                  </span>
                </div>
              ) : (
                <div className="uraian-photo-placeholder">
                  Foto bukti belum tersedia untuk laporan ini.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. Grid Dua Kolom: Linimasa + Penanggung Jawab & Penilaian */}
        <div className="detail-two-col-grid">
          <div className="detail-left-stack">
            {/* Linimasa Penanganan Laporan */}
            <div className="detail-section-card">
              <div className="detail-section-header-inline">
                <h3 className="detail-section-title">
                  Linimasa Penanganan Laporan
                </h3>

                <span className="timeline-count-pill">
                  {riwayat.length} Aktivitas Tercatat
                </span>
              </div>

              <div className="timeline-list">
                {loadingRiwayat ? (
                  <p>Memuat riwayat penanganan...</p>
                ) : riwayat.length > 0 ? (
                  riwayat.map((item, idx) => (
                    <div
                      key={item.id}
                      className="timeline-step-card is-done"
                    >
                      <div className="timeline-step-top">
                        <div className="timeline-step-title-wrap">
                          <span className="timeline-step-title">
                            {item.judul}
                          </span>
                        </div>

                        <span className="timeline-step-time">
                          {formatTanggalWaktu(item.created_at)}
                        </span>
                      </div>

                      {item.keterangan && (
                        <p className="timeline-step-desc">
                          {item.keterangan}
                        </p>
                      )}

                      {idx < riwayat.length - 1 && (
                        <span
                          className="timeline-connector-hint"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  ))
                ) : (
                  <p className="timeline-empty">
                    Belum ada riwayat penanganan dari petugas.
                  </p>
                )}
              </div>
            </div>

            {/* Tanggapan / Catatan Pejabat */}
            <div className="detail-section-card">
              <div className="official-header">
                <div className="official-avatar">PD</div>
                <div>
                  <div className="official-name-row">
                    <strong className="official-name">Pemerintah Desa Gedangrowo</strong>
                    <span className="official-role-pill">Petugas Verifikasi</span>
                  </div>
                  <span className="official-sub">Layanan Pengaduan Desa Gedangrowo</span>
                </div>
              </div>
              <blockquote className="official-quote-box">
              {report.catatan_admin?.trim()
                ? `“${report.catatan_admin}”`
                : 'Belum ada tanggapan dari petugas. Silakan pantau perkembangan laporan Anda.'}
            </blockquote>
            </div>
          </div>

          <div className="detail-right-stack">
            {/* Penanggung Jawab Wilayah */}
            <div className="detail-section-card">
              <h3 className="detail-section-title">Penanggung Jawab Wilayah</h3>
              <div className="pj-highlight-box">
                <div className="pj-avatar">DW</div>
                <div>
                  <div className="pj-name">Perangkat Wilayah Terkait</div>
                  <div className="pj-sub">{dusunRtRw}</div>
                </div>
              </div>

              <div className="pj-meta-list">
                <div className="pj-meta-item">
                  <span>Pelaksana Lapangan</span>
                  <strong>Tim Layanan Desa</strong>
                </div>
                <div className="pj-meta-item">
                  <span>Estimasi Respons</span>
                  <strong>Sesuai Antrean</strong>
                </div>
                <div className="pj-meta-item">
                  <span>Status Saat Ini</span>
                  <strong>{statusBadgeLabel}</strong>
                </div>
              </div>
            </div>

            {/* Beri Penilaian Pelayanan */}
            <div className="detail-section-card">
              <h3 className="detail-section-title">Beri Penilaian Pelayanan</h3>
              <p className="rating-subtext">
                Bagaimana tanggapan dan informasi layanan pada laporan ini?
              </p>

              {reviewSubmitted ? (
                <div className="rating-success-box">
                  Terima kasih atas penilaian ({rating} bintang) dan masukan Anda.
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="rating-form">
                  <div className="star-row" role="group" aria-label="Pilih rating bintang">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= (hoverRating || rating);
                      return (
                        <button
                          key={star}
                          type="button"
                          className={`star-btn ${active ? 'active' : ''}`}
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          aria-label={`${star} bintang`}
                        >
                          &#9733;
                        </button>
                      );
                    })}
                  </div>

                  <textarea
                    rows={3}
                    className="rating-textarea"
                    placeholder="Tuliskan ulasan atau apresiasi singkat Anda untuk tim desa..."
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                  />

                  <button
                    type="submit"
                    className="btn-rating-submit"
                    disabled={!rating}
                  >
                    Kirim Penilaian Warga
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* 4. Dokumentasi Lapangan */}
        <div className="detail-section-card">
          <div className="detail-section-header-inline">
            <div>
              <h3 className="detail-section-title">Dokumentasi Lapangan</h3>
              <p className="doc-subtext">
                Bukti visual laporan dan kondisi penanganan yang tercatat pada tiket ini.
              </p>
            </div>
            <span className="timeline-count-pill">
              {mainPhotos.length +
                (afterPhoto ? 1 : 0) +
                riwayat.filter((item) => item.foto_url).length} Foto Terlampir
            </span>
          </div>

          <div className="doc-photo-grid">
            {/* Semua foto bukti laporan */}
            {mainPhotos.length > 0 ? (
              mainPhotos.map((photo, index) => (
                <div className="doc-photo-card" key={`foto-awal-${index}`}>
                  <div className="doc-photo-frame">
                    <img
                      src={photo}
                      alt={`Kondisi awal laporan ${index + 1}`}
                      className="doc-img"
                      onClick={() => setPreviewFoto(photo)}
                      style={{ cursor: 'zoom-in' }}
                    />
                    <span className="doc-tag-badge before">
                      FOTO BUKTI {index + 1}
                    </span>
                  </div>
                  <p className="doc-caption">{title}</p>
                </div>
              ))
            ) : (
              <div className="doc-photo-card">
                <div className="doc-photo-frame">
                  <div className="doc-empty">
                    Belum ada foto kondisi awal
                  </div>
                </div>
              </div>
            )}

            {/* Dokumentasi penanganan */}
            {riwayat
              .filter((item) => item.foto_url)
              .map((item) => (
                <div className="doc-photo-card" key={item.id}>
                  <div className="doc-photo-frame">
                    <img
                      src={item.foto_url}
                      alt={`Dokumentasi ${item.judul}`}
                      className="doc-img"
                      onClick={() => setPreviewFoto(item.foto_url)}
                      style={{ cursor: 'zoom-in' }}
                    />
                    <span className="doc-tag-badge after">
                      DOKUMENTASI PENANGANAN
                    </span>
                  </div>
                  <p className="doc-caption">{item.judul}</p>
                  <p className="doc-subtext">
                    {formatTanggalWaktu(item.created_at)}
                  </p>
                </div>
              ))}
          </div>

        </div>
          {previewFoto && (
            <div
              className="photo-lightbox"
              onClick={() => setPreviewFoto(null)}
            >
              <button
                type="button"
                className="photo-lightbox-close"
                onClick={() => setPreviewFoto(null)}
              >
                &times;
              </button>

              <img
                src={previewFoto}
                alt="Preview dokumentasi"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          )}
      </div>
    </section>
  );
}