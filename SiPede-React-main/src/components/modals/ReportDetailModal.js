import React from 'react';
import { IconClose, IconMapPin, IconClock } from '../common/Icons';

export default function ReportDetailModal({ report, onClose, onTrackReport }) {
  if (!report) return null;

  const ticketCode = report.kode_tiket || report.ticket || report.id || '-';
  const title = report.judul || report.title || 'Detail Pengaduan';
  const category = report.kategori || report.category || '-';
  const statusText = report.status || 'Menunggu';

  const statusLower = statusText.toLowerCase();
  const statusType =
    report.statusType ||
    (statusLower.includes('selesai') || statusLower.includes('ditangani')
      ? 'success'
      : statusLower.includes('proses')
      ? 'process'
      : 'pending');

  const location =
    report.lokasi ||
    [report.dusun, report.rt_rw].filter(Boolean).join(' ') ||
    report.location ||
    'Wilayah Desa Gedangrowo';

  const formatDateTime = (rawDate) => {
    if (!rawDate) return report.time || '-';
    const d = new Date(rawDate);
    if (Number.isNaN(d.getTime())) return String(rawDate);
    const tgl = d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const jam = d.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${tgl}, ${jam} WIB`;
  };

  const timeText = formatDateTime(report.created_at || report.updated_at);
  const photoSrc = report.foto_url || report.image || report.photo || '';
  const quoteText = report.quote || '';
  const descriptionText =
    report.deskripsi ||
    report.details ||
    report.note ||
    'Laporan telah diverifikasi oleh pemerintah desa setempat dan dalam pengawasan terpadu.';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box report-detail-box" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="ticket-id-tag">#{ticketCode}</span>
            <h3 className="modal-title">{title}</h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Tutup detail"
          >
            <IconClose size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="report-detail-body">
          {photoSrc ? (
            <div className="report-detail-photo">
              <img
                src={photoSrc}
                alt={title}
                className="detail-img-full"
                style={{
                  width: '100%',
                  maxHeight: '280px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  display: 'block',
                }}
              />
            </div>
          ) : (
            <div
              className="report-detail-photo"
              style={{
                padding: '24px',
                textAlign: 'center',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                color: '#64748b',
                fontSize: '13px',
              }}
            >
              Tidak ada foto bukti terlampir pada laporan ini.
            </div>
          )}

          <div className="detail-meta-grid">
            <div className="detail-meta-card">
              <span className="meta-card-label">Kategori</span>
              <span className="meta-card-value">{category}</span>
            </div>
            <div className="detail-meta-card">
              <span className="meta-card-label">Status</span>
              <span className={`detail-status-text ${statusType}`}>
                {statusText}
              </span>
            </div>
            <div className="detail-meta-card">
              <span className="meta-card-label">Lokasi</span>
              <span className="meta-card-value">
                <IconMapPin size={13} style={{ display: 'inline', marginRight: 4 }} />
                {location}
              </span>
            </div>
            <div className="detail-meta-card">
              <span className="meta-card-label">Waktu</span>
              <span className="meta-card-value">
                <IconClock size={13} style={{ display: 'inline', marginRight: 4 }} />
                {timeText}
              </span>
            </div>
          </div>

          {quoteText && (
            <div className="detail-quote-box">
              <p className="detail-quote-text">{quoteText}</p>
            </div>
          )}

          <div className="detail-narrative">
            <h5 className="narrative-heading">Deskripsi &amp; Tindak Lanjut:</h5>
            <p className="narrative-text">{descriptionText}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="modal-actions-row">
          <button
            type="button"
            className="btn-modal-cancel"
            onClick={onClose}
          >
            Tutup
          </button>
          <button
            type="button"
            className="btn-modal-primary"
            onClick={() => {
              onClose();
              if (onTrackReport) {
                onTrackReport(ticketCode);
              }
            }}
          >
            Lacak Kronologi Tiket #{ticketCode}
          </button>
        </div>
      </div>
    </div>
  );
}