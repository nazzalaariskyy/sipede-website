import React, { useState, useEffect } from 'react';
import { IconClose, IconSearch, IconCheck, IconClock, IconMapPin } from './Icons';

export default function LacakStatusModal({ isOpen, onClose, initialTicket = null }) {
  const [ticketInput, setTicketInput] = useState(initialTicket || 'GDR-2025-0089');
  const [searchResult, setSearchResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const sampleTickets = {
    'GDR-2025-0089': {
      id: 'GDR-2025-0089',
      title: 'Jalan Berlubang Gapura Timur',
      category: 'Infrastruktur Jalan & Saluran Air',
      location: 'Dusun Gedangrowo RT 04 / RW 02',
      date: '24 November 2026',
      status: 'Selesai',
      statusType: 'success',
      officer: 'Tim Pekerjaan Umum Pemdes Gedangrowo',
      steps: [
        { label: 'Laporan Diterima Sistem', date: '24 Nov 2026, 08:15 WIB', done: true },
        { label: 'Verifikasi oleh Kepala Dusun', date: '24 Nov 2026, 09:30 WIB', done: true },
        { label: 'Penugasan Tim Teknis Lapangan', date: '24 Nov 2026, 11:00 WIB', done: true },
        { label: 'Pekerjaan Pengaspalan Selesai & ACC', date: '24 Nov 2026, 14:20 WIB', done: true }
      ],
      photo: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
      note: 'Perbaikan lubang jalan sedalam 15 cm dekat gapura timur telah selesai ditambal dan diaspal halus.'
    },
    'GDR-2025-0092': {
      id: 'GDR-2025-0092',
      title: 'Lampu Bohlam LED Tenaga Surya',
      category: 'Penerangan Jalan Umum (PJU)',
      location: 'Dusun Rowo RT 02 / RW 01',
      date: '24 November 2026',
      status: 'Diproses',
      statusType: 'process',
      officer: 'Satgas Kelistrikan Desa & Teknisi Mitra',
      steps: [
        { label: 'Laporan Diterima Sistem', date: '24 Nov 2026, 10:00 WIB', done: true },
        { label: 'Verifikasi oleh Kepala Dusun', date: '24 Nov 2026, 10:45 WIB', done: true },
        { label: 'Pekerjaan Lapangan Sedang Berlangsung', date: '24 Nov 2026, 13:00 WIB', done: true },
        { label: 'Pengujian & Selesai', date: 'Estimasi: 25 Nov 2026', done: false }
      ],
      photo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80',
      note: 'Petugas lapangan sedang memasang aki baru dan unit lampu LED hemat energi 50 Watt.'
    },
    'GDR-2025-0095': {
      id: 'GDR-2025-0095',
      title: 'Pembersihan Saluran Air Tersumbat',
      category: 'Kebersihan & Sampah',
      location: 'Dusun Klagen RT 01 / RW 03',
      date: '23 November 2026',
      status: 'Menunggu',
      statusType: 'pending',
      officer: 'Ketua RT 01 & Koordinator Kebersihan',
      steps: [
        { label: 'Laporan Diterima Sistem', date: '23 Nov 2026, 16:30 WIB', done: true },
        { label: 'Peninjauan Lokasi & Jadwal Kerja Bakti', date: '24 Nov 2026, 08:00 WIB', done: true },
        { label: 'Eksekusi Kerja Bakti Masal', date: 'Dijadwalkan: Jumat Pagi', done: false },
        { label: 'Pembersihan Tuntas & Validasi Warga', date: 'Menunggu pelaksanaan', done: false }
      ],
      photo: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
      note: 'Laporan penumpukan sampah saluran air telah dijadwalkan kerja bakti Jumat bersih bersama warga Dusun Klagen.'
    }
  };

  const mapDbToTicket = (item) => {
    const statusText = item.status || 'Menunggu';
    const lowerStatus = statusText.toLowerCase();
    const statusType = lowerStatus.includes('selesai')
      ? 'success'
      : lowerStatus.includes('proses')
      ? 'process'
      : 'pending';

    return {
      id: item.kode_tiket,
      title: item.judul || 'Pengaduan Terdaftar',
      category: item.kategori || 'Laporan Warga',
      location: item.lokasi || 'Wilayah Desa Gedangrowo',
      date: item.created_at
        ? new Date(item.created_at).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })
        : 'Hari ini',
      status: statusText,
      statusType,
      officer: 'Perangkat Desa Gedangrowo',
      steps: [
        { label: 'Laporan Diterima Sistem', date: 'Baru saja', done: true },
        { label: 'Dalam Antrean Verifikasi Lapangan', date: 'Sedang berlangsung', done: true },
        { label: 'Tindak Lanjut Fisik Lapangan', date: 'Menunggu giliran', done: lowerStatus.includes('selesai') },
        { label: 'Penyelesaian & Dokumentasi', date: lowerStatus.includes('selesai') ? 'Selesai' : 'Menunggu', done: lowerStatus.includes('selesai') }
      ],
      photo: item.foto_url || null,
      note: item.deskripsi || 'Laporan Anda sudah masuk ke antrean database SiPede dan siap ditindaklanjuti oleh petugas terkait.'
    };
  };

  const cariTiket = async (rawCode) => {
    const cleanId = (rawCode || '').trim().replace('#', '').toUpperCase();
    if (!cleanId) return;

    if (sampleTickets[cleanId]) {
      setSearchResult(sampleTickets[cleanId]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`https://sipede-website-xb6t.vercel.app/api/pengaduan?kode=${encodeURIComponent(cleanId)}`);
      const json = await res.json();

      if (json.status && Array.isArray(json.data) && json.data.length > 0) {
        setSearchResult(mapDbToTicket(json.data[0]));
      } else {
        setSearchResult({
          id: cleanId,
          title: 'Tiket Tidak Ditemukan',
          category: 'Laporan Warga',
          location: 'Wilayah Desa Gedangrowo',
          date: 'Hari ini',
          status: 'Tidak Ditemukan',
          statusType: 'pending',
          officer: 'Perangkat Desa Gedangrowo',
          steps: [
            { label: 'Laporan Diterima Sistem', date: '-', done: false },
            { label: 'Verifikasi Lapangan', date: '-', done: false }
          ],
          photo: null,
          note: `Data dengan kode tiket #${cleanId} belum ditemukan di database.`
        });
      }
    } catch (err) {
      console.error(err);
      setSearchResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && initialTicket) {
      setTicketInput(initialTicket);
      cariTiket(initialTicket);
    }
  }, [isOpen, initialTicket]);

  if (!isOpen) return null;

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    cariTiket(ticketInput);
  };

  const currentData = searchResult || sampleTickets[initialTicket] || sampleTickets['GDR-2025-0089'];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box track-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <h3 className="modal-title">Lacak Status Pengaduan Warga</h3>
            <p className="modal-subtitle">Pantau transparansi penanganan laporan secara real-time</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Tutup pelacakan"
          >
            <IconClose size={20} />
          </button>
        </div>

        <form onSubmit={handleSearch} className="track-search-form">
          <div className="track-input-wrap">
            <IconSearch size={18} className="search-icon-muted" />
            <input
              type="text"
              className="track-input"
              placeholder="Masukkan nomor tiket (contoh: GDR-2025-0089)"
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
            />
            <button type="submit" className="btn-track-submit" disabled={loading}>
              {loading ? 'Mencari...' : 'Lacak'}
            </button>
          </div>
          <div className="quick-tickets-chips">
            <span className="chips-label">Coba tiket contoh:</span>
            {['GDR-2025-0089', 'GDR-2025-0092', 'GDR-2025-0095'].map((id) => (
              <button
                key={id}
                type="button"
                className={`chip-btn ${ticketInput.includes(id) ? 'active' : ''}`}
                onClick={() => {
                  setTicketInput(id);
                  setSearchResult(sampleTickets[id]);
                }}
              >
                #{id}
              </button>
            ))}
          </div>
        </form>

        {currentData && (
          <div className="track-result-card">
            <div className="track-result-header">
              <div>
                <span className="ticket-id-tag">#{currentData.id}</span>
                <h4 className="track-result-title">{currentData.title}</h4>
                <div className="track-result-meta">
                  <span className="meta-item">
                    <IconMapPin size={13} />
                    {currentData.location}
                  </span>
                  <span className="meta-item">
                    <IconClock size={13} />
                    {currentData.date}
                  </span>
                </div>
              </div>

              <div className={`track-status-pill ${currentData.statusType}`}>
                {currentData.statusType === 'success' && <IconCheck size={14} />}
                <span>Status: {currentData.status}</span>
              </div>
            </div>

            <div className="track-content-row">
              <div className="track-note-box">
                <p className="note-text">{currentData.note}</p>
                <div className="officer-box">
                  <span className="officer-label">Penanggung Jawab:</span>
                  <span className="officer-val">{currentData.officer}</span>
                </div>
              </div>

              {currentData.photo && (
                <div className="track-photo-box">
                  <img
                    src={currentData.photo}
                    alt={currentData.title}
                    className="track-photo-img"
                  />
                </div>
              )}
            </div>

            <div className="track-timeline">
              <h5 className="timeline-title">Kronologi Penyelesaian:</h5>
              <div className="timeline-items">
                {currentData.steps.map((step, idx) => (
                  <div key={idx} className={`timeline-step ${step.done ? 'completed' : 'upcoming'}`}>
                    <div className="step-node">
                      {step.done ? <IconCheck size={12} /> : <span>{idx + 1}</span>}
                    </div>
                    <div className="step-content">
                      <p className="step-name">{step.label}</p>
                      <span className="step-time">{step.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}