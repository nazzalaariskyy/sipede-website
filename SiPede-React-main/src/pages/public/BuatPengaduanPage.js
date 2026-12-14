import React, { useState, useRef } from 'react';
import { uploadToCloudinary } from '../../utils/uploadToCloudinary';
import { 
  IconCheck, 
  IconUser, 
  IconEyeOff, 
  IconCamera, 
  IconTrash, 
  IconSend, 
  IconLightbulb, 
  IconShieldCheck, 
  IconLock, 
  IconMapPin, 
  IconMessageSquare, 
  IconScale, 
  IconPhone, 
  IconAlertBeacon 
} from '../../components/common/Icons';

export default function BuatPengaduanPage({ onNavigate, onComplaintSubmitted }) {
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(() => {
    const user = JSON.parse(localStorage.getItem('sipede_user') || 'null');
    return user?.no_hp || '';
  });
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dusun, setDusun] = useState('');
  const [rtRw, setRtRw] = useState('');
  const [patokan, setPatokan] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successTicket, setSuccessTicket] = useState(null);

  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = [];

    if (uploadedPhotos.length + files.length > 5) {
      alert("Maksimal 5 foto untuk setiap laporan.");
      e.target.value = '';
      return;
    }

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        alert(`${file.name} bukan file gambar.`);
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} melebihi ukuran 5MB.`);
        continue;
      }

      validFiles.push({
        file,
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
        url: URL.createObjectURL(file)
      });
    }

    setUploadedPhotos((prev) => [...prev, ...validFiles]);

    e.target.value = '';
  };

  const handleRemovePhoto = (index) => {
    setUploadedPhotos((prev) => {
      const photoToRemove = prev[index];

      if (photoToRemove?.url) {
        URL.revokeObjectURL(photoToRemove.url);
      }

      return prev.filter((_, i) => i !== index);
    });
  };

  const handleShareWhatsApp = () => {
    const message = `Halo, saya ingin menyimpan nomor tiket pengaduan SiPede saya: ${successTicket}. Gunakan nomor ini untuk mengecek status pengaduan.`;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, '_blank');
  };

  
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!fullName.trim()) {
      alert("Harap masukkan Nama Lengkap sesuai KTP.");
      return;
    }

    if (!phoneNumber.trim()) {
      alert('Nomor WhatsApp harus diisi.');
      return;
    }

    if (!category) {
      alert("Harap pilih Kategori Pengaduan.");
      return;
    }

    if (!title.trim() || !description.trim()) {
      alert("Harap lengkapi Judul dan Uraian Lengkap Masalah.");
      return;
    }

    if (!dusun || !rtRw.trim()) {
      alert("Harap pilih Dusun dan masukkan RT/RW kejadian.");
      return;
    }

    if (!agreeTerms) {
      alert("Harap centang pernyataan kebenaran laporan sebelum mengirim.");
      return;
    }

    setIsSubmitting(true);

    try {
      const savedUser = JSON.parse(
        localStorage.getItem('sipede_user') || 'null'
      );

      // 1. Upload semua foto ke Cloudinary
      const fotoUrls = await Promise.all(
        uploadedPhotos.map((photo) =>
          uploadToCloudinary(photo.file, 'sipede/pengaduan')
        )
      );

      // 2. Kirim data pengaduan beserta URL foto ke backend
      const res = await fetch(
        'https://sipede-website-xb6t.vercel.app/api/pengaduan',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: savedUser ? savedUser.id : null,
            nama_pelapor: fullName,
            no_hp: phoneNumber,
            kategori: category,
            dusun: dusun,
            rt_rw: rtRw,
            patokan: patokan,
            judul: title,
            deskripsi: description,
            foto_url: fotoUrls.length > 0 ? fotoUrls[0] : null,
            foto_urls: fotoUrls,
            is_anonymous: isAnonymous,
            is_public: true,
          }),
        }
      );

      const result = await res.json();

      if (!res.ok || !result.status) {
        throw new Error(result.message || 'Gagal mengirim pengaduan.');
      }

      const created = result.data;
      setSuccessTicket(created.kode_tiket);

      if (onComplaintSubmitted) {
        onComplaintSubmitted({
          id: created.kode_tiket,
          title: created.judul,
          category: created.kategori,
          location: created.lokasi,
          reporter: created.nama_pelapor,
          quote: `"${created.judul}"`,
          image: created.foto_url || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
          time: 'Baru saja'
        });
      }

    } catch (err) {
      console.error('Gagal mengirim pengaduan:', err);
      alert(err.message || 'Terjadi kesalahan saat mengirim pengaduan.');
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div className="pengaduan-page-wrapper">
      <div className="section-container">
        <div className="pengaduan-header">
          <span className="pengaduan-tag">KANAL PELAYANAN PENGADUAN WARGA</span>
          <h1 className="pengaduan-main-title">Formulir Pengaduan & Aspirasi Warga</h1>
        </div>

        <div className="pengaduan-alert-banner">
          <div className="alert-banner-icon">
            <IconCheck size={16} />
          </div>
          <div className="alert-banner-content">
            <p className="alert-banner-title">
              Laporan Anda akan langsung diteruskan ke Kepala Desa dan Perangkat Teknis terkait di Kantor Desa Gedangrowo.
            </p>
            <p className="alert-banner-desc">
              Identitas pelapor dilindungi sepenuhnya oleh sistem tata kelola desa dan tidak akan ditampilkan secara publik.
            </p>
          </div>
        </div>

        {successTicket && (
          <div className="form-success-overlay">
            <div className="form-success-card">
              <div className="success-badge-circle">
                <IconCheck size={36} />
              </div>
              <h2 className="success-card-title">Pengaduan Berhasil Terkirim!</h2>
              <p className="success-card-desc">
                Laporan Anda telah berhasil dicatat dalam Sistem Layanan SiPede Desa Gedangrowo dan siap diverifikasi oleh perangkat desa.
              </p>

              <div className="success-ticket-box">
                <span className="ticket-box-label">NOMOR TIKET RESMI ANDA:</span>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px'
                }}>
                  <span className="ticket-box-number">#{successTicket}</span>

                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    title="Bagikan tiket melalui WhatsApp"
                    aria-label="Bagikan tiket melalui WhatsApp"
                    style={{
                      border: 'none',
                      background: '#25D366',
                      color: '#fff',
                      borderRadius: '50%',
                      width: '38px',
                      height: '38px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <IconMessageSquare size={19} />
                  </button>
                </div>
              </div>

              <p className="success-ticket-hint">
                Gunakan nomor tiket ini pada menu "Cek Pengaduan" untuk memantau proses tindak lanjut teknisi di lapangan.
              </p>

              <div className="success-action-btns">
                <button 
                  type="button" 
                  className="btn-success-home"
                  onClick={() => onNavigate('beranda')}
                >
                  Kembali ke Beranda Utama
                </button>
                <button 
                  type="button" 
                  className="btn-success-reset"
                  onClick={() => {
                    setSuccessTicket(null);
                    setTitle('');
                    setDescription('');
                    setPatokan('');
                    setUploadedPhotos([]);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                  }}
                >
                  Buat Laporan Lainnya
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="pengaduan-grid-layout">
          <div className="pengaduan-form-card">
            <form onSubmit={handleSubmit}>
              <div className="form-step-section">
                <div className="step-section-header">
                  <span className="step-num-badge">1</span>
                  <h3 className="step-section-title">Informasi Pelapor</h3>
                </div>

                <div className="anon-toggle-card">
                  <div className="anon-card-left">
                    <div className="anon-icon-wrap">
                      <IconEyeOff size={18} />
                    </div>
                    <div>
                      <h4 className="anon-title">Tampilkan Sebagai Anonim</h4>
                      <p className="anon-desc">Sembunyikan nama Anda dari publikasi rangkuman warga</p>
                    </div>
                  </div>

                  <label className="toggle-switch">
                    <input 
                      type="checkbox" 
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>

                <div className="form-field-group">
                  <label className="form-label" htmlFor="nama-pelapor">
                    Nama Lengkap <span className="req-red">*</span>
                  </label>
                  <div className="field-input-icon-wrap">
                    <span className="field-prefix-icon">
                      <IconUser size={18} />
                    </span>
                    <input 
                      id="nama-pelapor"
                      type="text" 
                      className="field-text-input"
                      placeholder="Sesuai KTP (contoh: Sugeng Raharjo)"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                  <div className="form-field-group">
                  <label className="form-label" htmlFor="no-hp">
                    Nomor WhatsApp <span className="req-red">*</span>
                  </label>
                  <div className="field-input-icon-wrap">
                    <span className="field-prefix-icon">
                      <IconPhone size={18} />
                    </span>
                    <input
                      id="no-hp"
                      type="tel"
                      className="field-text-input"
                      placeholder="Contoh: 081234567890"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      readOnly={!!JSON.parse(localStorage.getItem('sipede_user') || 'null')}
                      required
                    />
                  </div>
                </div>
              </div>


              <div className="form-step-section">
                <div className="step-section-header">
                  <span className="step-num-badge">2</span>
                  <h3 className="step-section-title">Detail Pengaduan</h3>
                </div>

                <div className="form-field-group">
                  <label className="form-label" htmlFor="kategori-pengaduan">
                    Kategori Pengaduan <span className="req-red">*</span>
                  </label>
                  <select 
                    id="kategori-pengaduan"
                    className="field-select-input"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                  >
                    <option value="" disabled>Pilih Kategori Permasalahan</option>
                    <option value="Infrastruktur Jalan & Jembatan">Infrastruktur Jalan & Jembatan</option>
                    <option value="Saluran Air & Drainase">Saluran Air & Drainase</option>
                    <option value="Penerangan Jalan Umum (PJU)">Penerangan Jalan Umum (PJU)</option>
                    <option value="Kebersihan & Pengelolaan Sampah">Kebersihan & Pengelolaan Sampah</option>
                    <option value="Pelayanan Administrasi & Kependudukan">Pelayanan Administrasi & Kependudukan</option>
                    <option value="Keamanan & Ketertiban Lingkungan">Keamanan & Ketertiban Lingkungan</option>
                    <option value="Bantuan Sosial & Kesejahteraan">Bantuan Sosial & Kesejahteraan</option>
                  </select>
                </div>

                <div className="form-field-group">
                  <label className="form-label" htmlFor="judul-laporan">
                    Judul Singkat Laporan <span className="req-red">*</span>
                  </label>
                  <input 
                    id="judul-laporan"
                    type="text" 
                    className="field-text-input"
                    placeholder="Contoh: Pipa Saluran Air Pecah di Depan Musholla RT 03"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field-group">
                  <div className="field-label-row">
                    <label className="form-label" htmlFor="uraian-masalah">
                      Uraian Lengkap Masalah <span className="req-red">*</span>
                    </label>
                    <span className="char-counter">
                      {description.length}/500 Karakter
                    </span>
                  </div>
                  <textarea 
                    id="uraian-masalah"
                    className="field-textarea-input"
                    rows="4"
                    maxLength={500}
                    placeholder="Jelaskan kronologi, dampak terhadap warga, dan kebutuhan perbaikan secara terperinci..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  ></textarea>
                </div>
              </div>

              <div className="form-step-section">
                <div className="step-section-header">
                  <span className="step-num-badge">3</span>
                  <h3 className="step-section-title">Lokasi Kejadian</h3>
                </div>

                <div className="grid-2col-fields">
                  <div className="form-field-group">
                    <label className="form-label" htmlFor="pilih-dusun">
                      Dusun <span className="req-red">*</span>
                    </label>
                    <select 
                      id="pilih-dusun"
                      className="field-select-input"
                      value={dusun}
                      onChange={(e) => setDusun(e.target.value)}
                      required
                    >
                      <option value="" disabled>Pilih Dusun</option>
                      <option value="Dusun Gedangrowo">Dusun Gedangrowo</option>
                      <option value="Dusun Rowo">Dusun Rowo</option>
                      <option value="Dusun Klagen">Dusun Klagen</option>
                    </select>
                  </div>

                  <div className="form-field-group">
                    <label className="form-label" htmlFor="input-rt-rw">
                      RT / RW <span className="req-red">*</span>
                    </label>
                    <input 
                      id="input-rt-rw"
                      type="text" 
                      className="field-text-input"
                      placeholder="Contoh: RT 02 / RW 01"
                      value={rtRw}
                      onChange={(e) => setRtRw(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-field-group">
                  <label className="form-label" htmlFor="patokan-lokasi">
                    Patokan Lokasi Spesifik
                  </label>
                  <input 
                    id="patokan-lokasi"
                    type="text" 
                    className="field-text-input"
                    placeholder="Contoh: Dekat lapangan voli sebelah timur balai RW 01"
                    value={patokan}
                    onChange={(e) => setPatokan(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-step-section">
                <div className="step-section-header justify-between">
                  <div className="flex-row items-center gap-2">
                    <span className="step-num-badge">4</span>
                    <h3 className="step-section-title">Bukti Foto Pendukung</h3>
                  </div>
                  <span className="file-size-badge">Maksimal 5MB (JPG, PNG)</span>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/png, image/jpeg, image/jpg"
                  multiple
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />

                <div 
                  className="upload-dropzone"
                  onClick={() => fileInputRef.current && fileInputRef.current.click()}
                  role="button"
                  tabIndex={0}
                >
                  <div className="dropzone-camera-icon">
                    <IconCamera size={26} />
                  </div>
                  <p className="dropzone-main-text">
                    Tarik & lepas foto ke sini atau <span className="dropzone-link">Klik untuk unggah</span>
                  </p>
                  <p className="dropzone-sub-text">
                    Sertakan foto kondisi terkini dengan pencahayaan terang
                  </p>
                </div>

                {uploadedPhotos.map((photo, index) => (
                  <div className="uploaded-file-row" key={`${photo.name}-${index}`}>
                    <div className="uploaded-file-left">
                      <div className="uploaded-file-thumb">
                        <img src={photo.url} alt={photo.name} />
                      </div>

                      <div className="uploaded-file-meta">
                        <span className="uploaded-filename">{photo.name}</span>
                        <span className="uploaded-filesize">
                          {photo.size} • Siap diunggah
                        </span>
                      </div>
                    </div>

                    <div className="uploaded-file-right">
                      <span className="uploaded-status-badge">
                        <IconCheck size={12} />
                        <span>Siap</span>
                      </span>

                      <button
                        type="button"
                        className="btn-delete-upload"
                        onClick={() => handleRemovePhoto(index)}
                        title="Hapus foto"
                      >
                        <IconTrash size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="form-declaration-row">
                <label className="declaration-label">
                  <input 
                    type="checkbox" 
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    required
                  />
                  <span className="declaration-custom-box"></span>
                  <span className="declaration-text">
                    Saya menyatakan bahwa laporan ini dibuat dengan sebenar-benarnya dan dapat dipertanggungjawabkan untuk kepentingan umum warga Desa Gedangrowo.
                  </span>
                </label>
              </div>

              <div className="form-submit-row">
                <button 
                  type="submit" 
                  className="btn-submit-pengaduan"
                  disabled={isSubmitting}
                >
                  <IconSend size={16} />
                  <span>{isSubmitting ? 'Mengunggah Foto & Mengirim...' : 'Kirim Pengaduan Sekarang'}</span>
                </button>
              </div>
            </form>
          </div>

          <div className="pengaduan-sidebar">
            <div className="sidebar-card">
              <div className="sidebar-card-header">
                <div className="sidebar-card-icon-wrap teal">
                  <IconLightbulb size={18} />
                </div>
                <h4 className="sidebar-card-title">Tips Agar Cepat Diproses</h4>
              </div>
              <p className="sidebar-card-intro">
                Pemerintah Desa menindaklanjuti keluhan berdasarkan kejelasan bukti dan akurasi titik lokasi:
              </p>

              <div className="sidebar-tips-list">
                <div className="tip-item">
                  <span className="tip-bullet-icon">
                    <IconMapPin size={15} />
                  </span>
                  <p className="tip-text">
                    Tulis RT/RW dan patokan fisik yang mudah ditemukan petugas lapangan.
                  </p>
                </div>

                <div className="tip-item">
                  <span className="tip-bullet-icon">
                    <IconCamera size={15} />
                  </span>
                  <p className="tip-text">
                    Ambil foto bukti dengan sudut pandang yang memperlihatkan skala kerusakan atau pengambilan gambar yang jelas.
                  </p>
                </div>

                <div className="tip-item">
                  <span className="tip-bullet-icon">
                    <IconMessageSquare size={15} />
                  </span>
                  <p className="tip-text">
                    Gunakan bahasa yang santun, objektif, dan tidak bernada provokatif.
                  </p>
                </div>

                <div className="tip-item">
                  <span className="tip-bullet-icon">
                    <IconScale size={15} />
                  </span>
                  <p className="tip-text">
                    Pilih kategori yang paling sesuai agar langsung diterima kasie terkait.
                  </p>
                </div>
              </div>
            </div>

            <div className="sidebar-card">
              <div className="sidebar-card-header">
                <div className="sidebar-card-icon-wrap blue">
                  <IconShieldCheck size={18} />
                </div>
                <h4 className="sidebar-card-title">Jaminan Keamanan & Privasi</h4>
              </div>
              <p className="sidebar-card-intro">
                Kerahasiaan Anda adalah komitmen utama kami dalam mewujudkan keterbukaan pelayanan desa yang aman bagi semua warga.
              </p>

              <div className="sidebar-inner-box">
                <div className="inner-box-header">
                  <IconLock size={14} className="inner-lock-icon" />
                  <span className="inner-box-title">Enkripsi Database Desa</span>
                </div>
                <p className="inner-box-text">
                  Nomor WhatsApp hanya digunakan bot SMS/WA untuk mengirimkan notifikasi nomor tiket dan perubahan status verifikasi.
                </p>
              </div>
            </div>

            <div className="emergency-callout-card">
              <div className="emergency-top-row">
                <span className="emergency-tag">SITUASI DARURAT</span>
                <IconAlertBeacon size={18} className="emergency-beacon-icon" />
              </div>

              <h4 className="emergency-title">Perlu Penanganan Cepat?</h4>
              <p className="emergency-desc">
                Untuk kebakaran, bencana angin puting beliung, atau keadaan darurat medis, segera hubungi Satgas Siaga Bencana Desa:
              </p>

              <a 
                href="tel:081234567890" 
                className="emergency-action-btn"
              >
                <IconPhone size={16} />
                <span>Posko Siaga: 0812-3456-7890</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}