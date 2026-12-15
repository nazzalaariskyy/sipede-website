import React, { useState, useMemo, useRef } from 'react';
import { uploadToCloudinary } from '../../utils/uploadToCloudinary';

const API_BASE = 'https://sipede-website-xb6t.vercel.app/api';

const EMPTY_WALKIN = {
  nama_pelapor: '',
  is_anonim: false,
  kategori: '',
  judul: '',
  deskripsi: '',
  dusun: '',
  rt_rw: '',
  patokan: '',
  prioritas: 'Sedang',
  foto_url: '',
  foto_nama: '',
  foto_ukuran: '',
  pernyataan: false,
};

const KATEGORI_OPSI = [
  'Infrastruktur Desa',
  'Penerangan & Listrik',
  'Kebersihan & Drainase',
  'Pelayanan Administrasi',
  'Sosial & Keamanan',
];

const DUSUN_OPSI = [
  'Dusun Gedangrowo',
  'Dusun Karanganyar',
  'Dusun Sidomulyo',
];

export default function AdminPengaduan({
  reports,
  setReports,
  selectedReport,
  setSelectedReport,
  subView,
  setSubView,
  globalSearch,
  settings,
  onSelectDetail,
  onShowToast,
}) {
  const [mgmtSearch, setMgmtSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [dusunFilter, setDusunFilter] = useState('Semua');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [mgmtPage, setMgmtPage] = useState(1);
  const [mgmtPageSize, setMgmtPageSize] = useState(10);

  const [walkInForm, setWalkInForm] = useState(EMPTY_WALKIN);
  const [walkInPhotoFile, setWalkInPhotoFile] = useState(null);
  const [submittingWalkIn, setSubmittingWalkIn] = useState(false);
  const fileInputRef = useRef(null);

  const [editStatus, setEditStatus] = useState(selectedReport?.status || 'Menunggu');
  const [editPrioritas, setEditPrioritas] = useState(selectedReport?.prioritas || 'Sedang');
  const [editCatatan, setEditCatatan] = useState(selectedReport?.catatan_admin || '');
  const [savingReport, setSavingReport] = useState(false);
  const [riwayat, setRiwayat] = useState([]);
  const [judulRiwayat, setJudulRiwayat] = useState('');
  const [keteranganRiwayat, setKeteranganRiwayat] = useState('');
  const [savingRiwayat, setSavingRiwayat] = useState(false);
  const [fotoRiwayat, setFotoRiwayat] = useState('');
  const [namaFotoRiwayat, setNamaFotoRiwayat] = useState('');
  const [fotoRiwayatFile, setFotoRiwayatFile] = useState(null);
  const [previewFoto, setPreviewFoto] = useState(null);

  const mainPhotos = useMemo(() => {
    const photos = selectedReport?.foto_urls;

    if (Array.isArray(photos)) return photos;

    if (typeof photos === 'string') {
      try {
        return JSON.parse(photos);
      } catch {
        return selectedReport?.foto_url ? [selectedReport.foto_url] : [];
      }
    }

    return selectedReport?.foto_url
      ? [selectedReport.foto_url]
      : [];
  }, [selectedReport]);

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

    if (s.includes('ditolak')) return 'rejected';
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

  const openDetailEditor = async (row) => {
    setSelectedReport(row);
    setEditStatus(row?.status || 'Menunggu');
    setEditPrioritas(row?.prioritas || 'Sedang');
    setEditCatatan(row?.catatan_admin || '');
    setRiwayat([]);
    setSubView('detail');

    try {
      const res = await fetch(`${API_BASE}/pengaduan/${row.id}/riwayat`);
      const json = await res.json();

      if (!res.ok || json.status === false) {
        throw new Error(json.message || 'Gagal mengambil riwayat');
      }

      setRiwayat(json.data || []);
    } catch (err) {
      onShowToast && onShowToast(err.message);
    }
  };

  const filteredMgmtReports = useMemo(() => {
    const q = (mgmtSearch || globalSearch || '').trim().toLowerCase().replace(/^#/, '');
    return reports.filter((r) => {
      const cls = getStatusClass(r.status);
      if (statusFilter === 'Menunggu' && cls !== 'pending') return false;
      if (statusFilter === 'Diproses' && cls !== 'process') return false;
      if (statusFilter === 'Selesai' && cls !== 'done') return false;
      if (statusFilter === 'Ditolak' && cls !== 'rejected') return false;

      const rDusun = r.dusun || r.lokasi || '';
      if (dusunFilter !== 'Semua' && rDusun !== dusunFilter) return false;
      if (categoryFilter !== 'Semua' && (r.kategori || '') !== categoryFilter) return false;

      if (!q) return true;
      const hay = [r.kode_tiket, r.judul, r.kategori, r.nama_pelapor, r.dusun, r.rt_rw, r.lokasi]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [reports, mgmtSearch, globalSearch, statusFilter, dusunFilter, categoryFilter]);

  const paginatedMgmt = useMemo(() => {
    const start = (mgmtPage - 1) * mgmtPageSize;
    return filteredMgmtReports.slice(start, start + mgmtPageSize);
  }, [filteredMgmtReports, mgmtPage, mgmtPageSize]);

  const totalMgmtPages = Math.max(1, Math.ceil(filteredMgmtReports.length / mgmtPageSize));

  const handleExportCsv = () => {
    const headers = ['No Tiket', 'Tanggal', 'Pelapor', 'Judul', 'Kategori', 'Lokasi', 'Status', 'Prioritas'];
    const rows = filteredMgmtReports.map((r) => [
      r.kode_tiket || '',
      formatDateTime(r.created_at),
      `"${(r.nama_pelapor || 'Warga').replace(/"/g, '""')}"`,
      `"${(r.judul || '').replace(/"/g, '""')}"`,
      `"${(r.kategori || '').replace(/"/g, '""')}"`,
      `"${([r.dusun, r.rt_rw, r.lokasi].filter(Boolean).join(' ') || '').replace(/"/g, '""')}"`,
      r.status || 'Menunggu',
      r.prioritas || 'Sedang',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rekap-pengaduan-gedangrowo.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePhotoFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('File harus berupa gambar.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran foto maksimal 5 MB.');
      e.target.value = '';
      return;
    }

    setWalkInPhotoFile(file);

    setWalkInForm((prev) => ({
      ...prev,
      foto_url: URL.createObjectURL(file),
      foto_nama: file.name,
      foto_ukuran: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
    }));
  };

  const handleCreateWalkIn = async (e) => {
    e.preventDefault();
    if (!walkInForm.judul.trim()) return;
    setSubmittingWalkIn(true);
    try {
      const fotoUrl = walkInPhotoFile
      ? await uploadToCloudinary(walkInPhotoFile, 'sipede/pengaduan')
      : null;
      const lokasiGabungan = [
        walkInForm.dusun || 'Dusun Gedangrowo',
        walkInForm.rt_rw || '-',
        walkInForm.patokan ? `(${walkInForm.patokan.trim()})` : '',
      ]
        .filter(Boolean)
        .join(' ');

      const res = await fetch(`${API_BASE}/pengaduan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama_pelapor: walkInForm.is_anonim
            ? 'Anonim (Rahasia)'
            : walkInForm.nama_pelapor || 'Warga Walk-In',
          is_anonim: walkInForm.is_anonim,
          is_anonymous: walkInForm.is_anonim,
          kategori: walkInForm.kategori || 'Infrastruktur Desa',
          judul: walkInForm.judul.trim(),
          deskripsi: walkInForm.deskripsi.trim() || walkInForm.judul.trim(),
          dusun: walkInForm.dusun || 'Dusun Gedangrowo',
          rt_rw: walkInForm.rt_rw || '-',
          patokan: walkInForm.patokan || null,
          lokasi: lokasiGabungan,
          prioritas: walkInForm.prioritas || 'Sedang',
          foto_url: fotoUrl,
          status: settings?.auto_verifikasi_laporan ? 'Diproses' : 'Menunggu',
        }),
      });
      const json = await res.json();
      if (!res.ok || json.status === false) {
        throw new Error(json.message || 'Gagal input pengaduan walk-in');
      }
      if (json.data) {
        setReports((prev) => [json.data, ...prev]);
      }
      setWalkInForm(EMPTY_WALKIN);
      setWalkInPhotoFile(null);
      setSubView('list');
      onShowToast && onShowToast('Pengaduan walk-in berhasil disimpan ke database.');
    } catch (err) {
      onShowToast && onShowToast(err.message || 'Gagal menyimpan pengaduan walk-in.');
    } finally {
      setSubmittingWalkIn(false);
    }
  };

  const handleSaveDisposisi = async (e) => {
    e.preventDefault();
    if (!selectedReport?.id) return;
    setSavingReport(true);
    try {
      const res = await fetch(`${API_BASE}/pengaduan/${selectedReport.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editStatus,
          prioritas: editPrioritas,
          catatan_admin: editCatatan,
        }),
      });
      const json = await res.json();
      if (!res.ok || json.status === false) {
        throw new Error(json.message || 'Gagal menyimpan disposisi');
      }
      const updated = json.data || {
        ...selectedReport,
        status: editStatus,
        prioritas: editPrioritas,
        catatan_admin: editCatatan,
      };
      setReports((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setSelectedReport(updated);
      onShowToast && onShowToast('Perubahan status & disposisi berhasil disimpan ke database.');
    } catch (err) {
      onShowToast && onShowToast(err.message || 'Gagal memperbarui laporan.');
    } finally {
      setSavingReport(false);
    }
  };

  const handleFotoRiwayatChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('File harus berupa gambar.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran foto maksimal 5 MB.');
      e.target.value = '';
      return;
    }

    setFotoRiwayatFile(file);
    setFotoRiwayat(URL.createObjectURL(file));
    setNamaFotoRiwayat(file.name);
  };

  const handleAddRiwayat = async (e) => {
    e.preventDefault();

    if (!judulRiwayat.trim() || !selectedReport?.id) return;

    setSavingRiwayat(true);

    try {
      const fotoUrl = fotoRiwayatFile
      ? await uploadToCloudinary(fotoRiwayatFile, 'sipede/riwayat')
      : null;
      const res = await fetch(
        `${API_BASE}/pengaduan/${selectedReport.id}/riwayat`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            judul: judulRiwayat,
            keterangan: keteranganRiwayat,
            foto_url: fotoUrl,
          }),
        }
      );

      const json = await res.json();

      if (!res.ok || json.status === false) {
        throw new Error(json.message || 'Gagal menambahkan riwayat');
      }

      setRiwayat((prev) => [...prev, json.data]);
      setJudulRiwayat('');
      setKeteranganRiwayat('');
      setFotoRiwayat('');
      setNamaFotoRiwayat('');
      setFotoRiwayatFile(null);

      onShowToast && onShowToast('Riwayat berhasil ditambahkan.');
    } catch (err) {
      onShowToast && onShowToast(err.message);
    } finally {
      setSavingRiwayat(false);
    }
  };

  const handleDeleteReport = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/pengaduan/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || json.status === false) {
        throw new Error(json.message || 'Gagal menghapus laporan');
      }
      setReports((prev) => prev.filter((item) => item.id !== id));
      if (selectedReport?.id === id) {
        setSelectedReport(null);
        setSubView('list');
      }
      onShowToast && onShowToast('Laporan berhasil dihapus dari database.');
    } catch (err) {
      onShowToast && onShowToast(err.message || 'Gagal menghapus laporan.');
    }
  };

  if (subView === 'walk-in') {
    return (
      <div className="adm-stack">
        <button
          type="button"
          className="adm-back-inline"
          onClick={() => setSubView('list')}
        >
          &larr; Kembali ke Manajemen Pengaduan
        </button>

        <form onSubmit={handleCreateWalkIn} className="adm-panel adm-walkin-card">
          <h2 className="adm-walkin-title">Formulir pengaduan warga</h2>

          <div className="adm-walkin-section">
            <div className="adm-step-head">
              <span className="adm-step-num">1</span>
              <strong>Informasi Pelapor</strong>
            </div>

            <div className="adm-anon-banner">
              <div>
                <strong>&#128274; Kirim Sebagai Anonim</strong>
                <div className="adm-cell-sub">
                  Sembunyikan nama Anda dari publikasi mengenai warga
                </div>
              </div>
              <input
                type="checkbox"
                checked={walkInForm.is_anonim}
                onChange={(e) =>
                  setWalkInForm({ ...walkInForm, is_anonim: e.target.checked })
                }
              />
            </div>

            <label className="adm-label">
              <span>Nama Lengkap *</span>
              <input
                type="text"
                required={!walkInForm.is_anonim}
                disabled={walkInForm.is_anonim}
                placeholder="Sesuai KTP (contoh: Sugeng Raharjo)"
                value={walkInForm.nama_pelapor}
                onChange={(e) =>
                  setWalkInForm({ ...walkInForm, nama_pelapor: e.target.value })
                }
              />
            </label>
          </div>

          <div className="adm-walkin-section">
            <div className="adm-step-head">
              <span className="adm-step-num">2</span>
              <strong>Detail Pengaduan</strong>
            </div>

            <label className="adm-label">
              <span>Kategori Pengaduan *</span>
              <select
                required
                value={walkInForm.kategori}
                onChange={(e) =>
                  setWalkInForm({ ...walkInForm, kategori: e.target.value })
                }
              >
                <option value="">Pilih Kategori Permasalahan</option>
                {KATEGORI_OPSI.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </label>

            <label className="adm-label">
              <span>Judul Singkat Laporan *</span>
              <input
                type="text"
                required
                placeholder="Contoh: Pipa Saluran Air Pecah di Depan Musholla RT 03"
                value={walkInForm.judul}
                onChange={(e) =>
                  setWalkInForm({ ...walkInForm, judul: e.target.value })
                }
              />
            </label>

            <div className="adm-label">
              <div className="adm-label-flex">
                <span>Uraian Lengkap Masalah *</span>
                <span className="adm-cell-sub">
                  {walkInForm.deskripsi.length} / 1000 Karakter
                </span>
              </div>
              <textarea
                rows="4"
                maxLength={1000}
                placeholder="Jelaskan kronologi, dampak terhadap warga, dan kebutuhan perbaikan secara terperinci..."
                value={walkInForm.deskripsi}
                onChange={(e) =>
                  setWalkInForm({ ...walkInForm, deskripsi: e.target.value })
                }
              />
            </div>
          </div>

          <div className="adm-walkin-section">
            <div className="adm-step-head">
              <span className="adm-step-num">3</span>
              <strong>Lokasi Kejadian</strong>
            </div>

            <div className="adm-two-col">
              <label className="adm-label">
                <span>Dusun *</span>
                <select
                  required
                  value={walkInForm.dusun}
                  onChange={(e) =>
                    setWalkInForm({ ...walkInForm, dusun: e.target.value })
                  }
                >
                  <option value="">Pilih Dusun</option>
                  {DUSUN_OPSI.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
              <label className="adm-label">
                <span>RT / RW *</span>
                <input
                  type="text"
                  required
                  placeholder="Contoh: RT 02 / RW 01"
                  value={walkInForm.rt_rw}
                  onChange={(e) =>
                    setWalkInForm({ ...walkInForm, rt_rw: e.target.value })
                  }
                />
              </label>
            </div>

            <label className="adm-label">
              <span>Patokan Lokasi Spesifik</span>
              <input
                type="text"
                placeholder="Contoh: Dekat lapangan voli sebelah timur balai RW 01"
                value={walkInForm.patokan}
                onChange={(e) =>
                  setWalkInForm({ ...walkInForm, patokan: e.target.value })
                }
              />
            </label>
          </div>

          <div className="adm-walkin-section">
            <div className="adm-step-head">
              <span className="adm-step-num">4</span>
              <strong>Bukti Foto Pendukung</strong>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              style={{ display: 'none' }}
              onChange={handlePhotoFileChange}
            />

            <div
              className="adm-dropzone"
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
            >
              <div className="adm-dropzone-ico">&#128247;</div>
              <div>
                Tarik &amp; lepas foto ke sini atau{' '}
                <span className="adm-link-text">Klik untuk unggah</span>
              </div>
              <small className="adm-cell-sub">
                Sertakan foto kondisi terkini dengan pencahayaan terang
              </small>
            </div>

            {walkInForm.foto_url && (
              <div className="adm-file-preview-box">
                <img src={walkInForm.foto_url} alt="Preview bukti" />
                <div className="adm-file-info">
                  <strong>{walkInForm.foto_nama || 'bukti-foto.jpg'}</strong>
                  <span className="adm-cell-sub">
                    {walkInForm.foto_ukuran || 'Siap diunggah'}
                  </span>
                </div>
                <span className="adm-badge-done">Terunggah</span>
                <button
                  type="button"
                  className="adm-link-danger"
                  onClick={() => {
                    setWalkInForm({
                      ...walkInForm,
                      foto_url: '',
                      foto_nama: '',
                      foto_ukuran: '',
                    });
                    setWalkInPhotoFile(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                  }}
                >
                  Hapus
                </button>
              </div>
            )}
          </div>

          <label className="adm-checkbox-row">
            <input
              type="checkbox"
              required
              checked={walkInForm.pernyataan}
              onChange={(e) =>
                setWalkInForm({ ...walkInForm, pernyataan: e.target.checked })
              }
            />
            <span>
              Saya menyatakan bahwa laporan ini dibuat dengan sebenar-benarnya dan dapat dipertanggungjawabkan untuk kepentingan umum warga Desa Gedangrowo.
            </span>
          </label>

          <div className="adm-right-action">
            <button
              type="submit"
              className="adm-btn-dark"
              disabled={submittingWalkIn}
            >
              {submittingWalkIn ? 'Mengirim...' : 'Kirim Pengaduan Sekarang'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (subView === 'detail' && selectedReport) {
    return (
      <div className="adm-stack">
        <button
          type="button"
          className="adm-back-inline"
          onClick={() => setSubView('list')}
        >
          &larr; Kembali ke Manajemen Pengaduan
        </button>

        <div className="adm-panel">
          <div className="adm-panel-head-row">
            <div>
              <span className="adm-ticket-muted">
                #{selectedReport.kode_tiket || selectedReport.id} &middot;{' '}
                {formatDateTime(selectedReport.created_at)}
              </span>
              <h1>Detail pengaduan #{selectedReport.kode_tiket || selectedReport.id}</h1>
            </div>
            <div className="adm-head-btns">
              {onSelectDetail && (
                <button
                  type="button"
                  className="adm-btn-light"
                  onClick={() => onSelectDetail(selectedReport)}
                >
                  Buka Tampilan Publik
                </button>
              )}
              {selectedReport.id && (
                <button
                  type="button"
                  className="adm-btn-soft-red"
                  onClick={() => handleDeleteReport(selectedReport.id)}
                >
                  Hapus Laporan
                </button>
              )}
            </div>
          </div>

          <div className="adm-two-col-wide">
            <div className="adm-stack">
              <div>
                <strong>{selectedReport.judul}</strong>
                <p className="adm-muted" style={{ marginTop: 6 }}>
                  {selectedReport.deskripsi || '-'}
                </p>
              </div>

              <div className="adm-detail-meta-grid">
                <div>
                  <span className="adm-cell-sub">Pelapor</span>
                  <div>
                    <strong>{selectedReport.nama_pelapor || 'Warga'}</strong>
                    <div>
                      <span className="adm-cell-sub">Nomor Telepon</span>
                      <div>
                        <strong>
                          {selectedReport.no_hp ||
                            selectedReport.nomor_telepon ||
                            selectedReport.telepon ||
                            '-'}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <span className="adm-cell-sub">Kategori</span>
                  <div>
                    <strong>{selectedReport.kategori || 'Umum'}</strong>
                  </div>
                </div>
                <div>
                  <span className="adm-cell-sub">Lokasi</span>
                  <div>
                    <strong>
                      {[selectedReport.dusun, selectedReport.rt_rw]
                        .filter(Boolean)
                        .join(' ') || selectedReport.lokasi || '-'}
                    </strong>
                  </div>
                </div>
                <div>
                  <span className="adm-cell-sub">Dukungan Warga</span>
                  <div>
                    <strong>{Number(selectedReport.jumlah_vote || 0)} Vote</strong>
                  </div>
                </div>
              </div>

              {mainPhotos.length > 0 && (
                <div className="adm-detail-photo">
                  <h4>Foto Bukti Pengaduan ({mainPhotos.length})</h4>

                  <div className="adm-detail-photo-grid">
                    {mainPhotos.map((photo, index) => (
                      <div key={index} className="adm-detail-photo-item">
                        <img
                          src={photo}
                          alt={`Foto bukti ${index + 1}`}
                          onClick={() => setPreviewFoto(photo)}
                          style={{ cursor: 'zoom-in' }}
                        />
                        <span>Foto {index + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSaveDisposisi} className="adm-panel adm-form-stack">
              <h3>Form Disposisi &amp; Status</h3>

              <label className="adm-label">
                <span>Status Penanganan</span>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                >
                  <option value="Menunggu">Menunggu</option>
                  <option value="Diproses">Diproses</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Ditolak">Ditolak</option>
                </select>
              </label>

              <label className="adm-label">
                <span>Tingkat Prioritas</span>
                <select
                  value={editPrioritas}
                  onChange={(e) => setEditPrioritas(e.target.value)}
                >
                  <option value="Rendah">Rendah</option>
                  <option value="Sedang">Sedang</option>
                  <option value="Tinggi">Tinggi</option>
                </select>
              </label>

              <label className="adm-label">
                <span>Catatan Tindak Lanjut Admin</span>
                <textarea
                  rows="4"
                  placeholder="Tuliskan catatan disposisi atau hasil penanganan..."
                  value={editCatatan}
                  onChange={(e) => setEditCatatan(e.target.value)}
                />
              </label>

              <button type="submit" className="adm-btn-dark" disabled={savingReport}>
                {savingReport ? 'Menyimpan...' : 'Simpan Disposisi'}
              </button>
            </form>
          </div>

          <div className="adm-panel adm-riwayat-panel">
            <div className="adm-riwayat-header">
              <div>
                <span className="adm-riwayat-eyebrow">TRACKING LAPORAN</span>
                <h3>Riwayat Penanganan</h3>
                <p>Pantau setiap perkembangan tindak lanjut laporan ini.</p>
              </div>
              <span className="adm-riwayat-count">
                {riwayat.length} Aktivitas
              </span>
            </div>

            <form onSubmit={handleAddRiwayat} className="adm-riwayat-form">
              <h4>Tambah Aktivitas Baru</h4>

              <label className="adm-label">
                <span>Judul Aktivitas</span>
                <input
                  type="text"
                  value={judulRiwayat}
                  onChange={(e) => setJudulRiwayat(e.target.value)}
                  placeholder="Contoh: Pengecekan lokasi"
                  required
                />
              </label>

              <label className="adm-label">
                <span>Keterangan Aktivitas</span>
                <textarea
                  rows="3"
                  value={keteranganRiwayat}
                  onChange={(e) => setKeteranganRiwayat(e.target.value)}
                  placeholder="Jelaskan tindakan atau perkembangan penanganan..."
                />
              </label>

              <label className="adm-label">
                <span>Foto Dokumentasi (Opsional)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFotoRiwayatChange}
                />
              </label>

              {fotoRiwayat && (
                <div className="adm-file-preview-box">
                  <img
                    src={fotoRiwayat}
                    alt="Preview dokumentasi"
                    style={{
                      width: '120px',
                      height: '100px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                    }}
                  />
                  <span>{namaFotoRiwayat}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFotoRiwayat('');
                      setNamaFotoRiwayat('');
                      setFotoRiwayatFile(null);
                    }}
                  >
                    Hapus Foto
                  </button>
                </div>
              )}

              <div className="adm-riwayat-form-action">
                <button
                  type="submit"
                  className="adm-btn-dark"
                  disabled={savingRiwayat}
                >
                  {savingRiwayat ? 'Menyimpan...' : '+ Tambah Riwayat'}
                </button>
              </div>
            </form>

            <div className="adm-riwayat-list">
              <h4>Aktivitas Penanganan</h4>

              {riwayat.length === 0 ? (
                <div className="adm-riwayat-empty">
                  <span>◷</span>
                  <strong>Belum ada riwayat penanganan</strong>
                  <p>Aktivitas yang ditambahkan admin akan muncul di sini.</p>
                </div>
              ) : (
                <div className="adm-timeline">
                  {riwayat.map((item, index) => (
                    <div className="adm-timeline-item" key={item.id}>
                      <div className="adm-timeline-marker">
                        <span>{index + 1}</span>
                      </div>

                      <div className="adm-timeline-content">
                        <div className="adm-timeline-meta">
                          <span className="adm-timeline-date">
                            {formatDateTime(item.created_at)}
                          </span>
                          <span className="adm-timeline-badge">Tercatat</span>
                        </div>

                        <h4>{item.judul}</h4>

                        <p>
                          {item.keterangan || 'Tidak ada keterangan tambahan.'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
                  </div>
      </div>

      {/* POPUP PREVIEW FOTO */}
      {previewFoto && (
        <div
          className="adm-photo-preview"
          onClick={() => setPreviewFoto(null)}
        >
          <button
            type="button"
            className="adm-photo-preview-close"
            onClick={() => setPreviewFoto(null)}
          >
            &times;
          </button>

          <img
            src={previewFoto}
            alt="Preview foto pelapor"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

  return (
    <div className="adm-stack">
      <div className="adm-page-head-row">
        <div>
          <h1>Manajemen &amp; Disposisi Pengaduan Warga</h1>
          <p>
            Kelola, verifikasi, tentukan petugas lapangan, dan perbarui perkembangan keluhan warga Gedangrowo.
          </p>
        </div>
        <div className="adm-head-btns">
          <button type="button" className="adm-btn-light" onClick={handleExportCsv}>
            &#128229; Export Rekap (.CSV)
          </button>
          <button
            type="button"
            className="adm-btn-dark"
            onClick={() => setSubView('walk-in')}
          >
            + Input Pengaduan Walk-In
          </button>
        </div>
      </div>

      <div className="adm-panel adm-filter-box">
        <div className="adm-filter-grid-4">
          <div className="adm-filter-col">
            <label>CARI LAPORAN</label>
            <input
              type="text"
              placeholder="Ketik no tiket, judul, atau nama pelapor..."
              value={mgmtSearch}
              onChange={(e) => {
                setMgmtSearch(e.target.value);
                setMgmtPage(1);
              }}
            />
          </div>
          <div className="adm-filter-col">
            <label>STATUS PENANGANAN</label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setMgmtPage(1);
              }}
            >
              <option value="Semua">Semua Status</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Diproses">Diproses</option>
              <option value="Selesai">Selesai</option>
              <option value="Ditolak">Ditolak</option>
            </select>
          </div>
          <div className="adm-filter-col">
            <label>LOKASI DUSUN</label>
            <select
              value={dusunFilter}
              onChange={(e) => {
                setDusunFilter(e.target.value);
                setMgmtPage(1);
              }}
            >
              <option value="Semua">Semua Dusun</option>
              {Array.from(
                new Set(reports.map((r) => r.dusun || r.lokasi).filter(Boolean))
              ).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className="adm-filter-col">
            <label>KATEGORI LAYANAN</label>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setMgmtPage(1);
              }}
            >
              <option value="Semua">Semua Kategori</option>
              {Array.from(
                new Set(reports.map((r) => r.kategori).filter(Boolean))
              ).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="adm-panel">
        <div className="adm-table-scroll">
          <table className="adm-table">
            <thead>
              <tr>
                <th>NO. TIKET &amp; TANGGAL</th>
                <th>PELAPOR (PRIVASI)</th>
                <th>JUDUL &amp; KATEGORI ADUAN</th>
                <th>LOKASI KEJADIAN</th>
                <th>PRIORITAS WARGA</th>
                <th>STATUS PENANGANAN</th>
                <th>AKSI DISPOSISI</th>
              </tr>
            </thead>
            <tbody>
              {paginatedMgmt.length === 0 ? (
                <tr>
                  <td colSpan="7" className="adm-empty-cell">
                    Tidak ada data pengaduan yang sesuai.
                  </td>
                </tr>
              ) : (
                paginatedMgmt.map((r, idx) => {
                  const cls = getStatusClass(r.status);
                  const votes = Number(r.jumlah_vote || 0);
                  const prioMeta = getVotePriorityMeta(votes, r.status);
                  return (
                    <tr key={r.id || r.kode_tiket || idx}>
                      <td>
                        <strong>#{r.kode_tiket || '-'}</strong>
                        <div className="adm-cell-sub">{formatDateTime(r.created_at)}</div>
                      </td>
                      <td>
                        <strong>{r.nama_pelapor || 'Warga'}</strong>
                        <div className="adm-cell-sub">
                          {r.no_hp || r.nomor_telepon || r.telepon || '-'}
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
                        <span className={`adm-prio-tag ${prioMeta.cls}`}>
                          {votes} Vote ({prioMeta.label})
                        </span>
                      </td>
                      <td>
                        <span className={`adm-status-chip ${cls}`}>
                          {r.status || 'Menunggu'}
                        </span>
                      </td>
                      <td>
                        <div className="adm-action-row">
                          <button
                            type="button"
                            className="adm-btn-emerald"
                            onClick={() => openDetailEditor(r)}
                          >
                            Detail &amp; Disposisi
                          </button>
                          {r.id && (
                            <button
                              type="button"
                              className="adm-link-danger"
                              onClick={() => handleDeleteReport(r.id)}
                            >
                              Hapus
                            </button>
                          )}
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
          <div className="adm-pg-left">
            <span className="adm-muted">Tampilkan:</span>
            <select
              className="adm-inline-select"
              value={mgmtPageSize}
              onChange={(e) => {
                setMgmtPageSize(Number(e.target.value));
                setMgmtPage(1);
              }}
            >
              <option value={5}>5 Laporan</option>
              <option value={10}>10 Laporan</option>
              <option value={25}>25 Laporan</option>
            </select>
            <span className="adm-muted">
              Menampilkan {paginatedMgmt.length} dari {filteredMgmtReports.length} arsip laporan
            </span>
          </div>

          <div className="adm-page-btns">
            <button
              type="button"
              className="adm-pg-btn"
              disabled={mgmtPage <= 1}
              onClick={() => setMgmtPage((p) => Math.max(1, p - 1))}
            >
              &larr; Prev
            </button>
            {Array.from({ length: totalMgmtPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                className={`adm-pg-btn ${mgmtPage === pg ? 'active' : ''}`}
                onClick={() => setMgmtPage(pg)}
              >
                {pg}
              </button>
            ))}
            <button
              type="button"
              className="adm-pg-btn"
              disabled={mgmtPage >= totalMgmtPages}
              onClick={() => setMgmtPage((p) => Math.min(totalMgmtPages, p + 1))}
            >
              Next &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}