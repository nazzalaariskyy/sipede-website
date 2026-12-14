import React, { useState } from 'react';

const API_BASE = 'https://sipede-website-xb6t.vercel.app/api';

export default function AdminPengaturan({
  settings,
  setSettings,
  reports,
  onReload,
  onShowToast,
}) {
  const [savingSettings, setSavingSettings] = useState(false);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch(`${API_BASE}/pengaturan`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok || json.status === false) {
        throw new Error(json.message || 'Gagal menyimpan pengaturan');
      }
      if (json.data) {
        setSettings((prev) => ({ ...prev, ...json.data }));
      }
      onShowToast && onShowToast('Konfigurasi sistem berhasil disimpan ke database.');
    } catch (err) {
      onShowToast && onShowToast(err.message || 'Gagal menyimpan pengaturan.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleExportSqlBackup = () => {
    const lines = [
      '-- Backup Data Pengaduan SiPede Gedangrowo',
      `-- Tanggal: ${new Date().toISOString()}`,
      '',
      ...reports.map((r) => {
        const esc = (v) => `'${String(v ?? '').replace(/'/g, "''")}'`;
        return `INSERT INTO pengaduan (kode_tiket, nama_pelapor, kategori, judul, deskripsi, lokasi, status, prioritas) VALUES (${esc(
          r.kode_tiket
        )}, ${esc(r.nama_pelapor)}, ${esc(r.kategori)}, ${esc(r.judul)}, ${esc(
          r.deskripsi
        )}, ${esc(r.lokasi)}, ${esc(r.status || 'Menunggu')}, ${esc(r.prioritas || 'Sedang')});`;
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/sql;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'backup-sipede-gedangrowo.sql';
    a.click();
    URL.revokeObjectURL(url);
    onShowToast && onShowToast('File cadangan (.SQL) berhasil diunduh.');
  };

  return (
    <form onSubmit={handleSaveSettings} className="adm-stack">
      <div className="adm-settings-layout">
        <div className="adm-settings-left">
          <div className="adm-panel adm-form-stack">
            <h3>&#127979; Identitas &amp; Informasi Balai Desa</h3>
            <p className="adm-panel-sub">
              Nama instansi dan alamat kantor yang tertera di kop surat &amp; footer
            </p>

            <div className="adm-two-col">
              <label className="adm-label">
                <span>Nama Sistem / Aplikasi</span>
                <input
                  type="text"
                  value={settings.nama_sistem || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, nama_sistem: e.target.value })
                  }
                />
              </label>
              <label className="adm-label">
                <span>Nama Instansi Desa</span>
                <input
                  type="text"
                  value={settings.nama_instansi || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, nama_instansi: e.target.value })
                  }
                />
              </label>
            </div>

            <label className="adm-label">
              <span>Alamat Kantor Balai Desa</span>
              <input
                type="text"
                value={settings.alamat_kantor || ''}
                onChange={(e) =>
                  setSettings({ ...settings, alamat_kantor: e.target.value })
                }
              />
            </label>

            <div className="adm-two-col">
              <label className="adm-label">
                <span>Email Resmi Desa</span>
                <input
                  type="text"
                  value={settings.email_resmi || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, email_resmi: e.target.value })
                  }
                />
              </label>
              <label className="adm-label">
                <span>Jam Pelayanan Publik</span>
                <input
                  type="text"
                  value={settings.jam_pelayanan || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, jam_pelayanan: e.target.value })
                  }
                />
              </label>
            </div>
          </div>

          <div className="adm-panel adm-form-stack">
            <h3>&#128172; Integrasi WhatsApp Gateway &amp; Bot Notifikasi</h3>
            <p className="adm-panel-sub">
              Pengiriman otomatis nomor tiket dan update progres ke warga
            </p>

            <div className="adm-two-col">
              <label className="adm-label">
                <span>Nomor Hotline WhatsApp Desa</span>
                <input
                  type="text"
                  value={settings.nomor_wa_gateway || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, nomor_wa_gateway: e.target.value })
                  }
                />
              </label>
              <label className="adm-label">
                <span>API Provider Gateway</span>
                <input
                  type="text"
                  value={settings.provider_gateway || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, provider_gateway: e.target.value })
                  }
                />
              </label>
            </div>

            <label className="adm-label">
              <span>Template Pesan Otomatis Nomor Tiket</span>
              <textarea
                rows="3"
                value={settings.template_pesan_tiket || ''}
                onChange={(e) =>
                  setSettings({ ...settings, template_pesan_tiket: e.target.value })
                }
              />
            </label>
          </div>
        </div>

        <div className="adm-settings-right">
          <div className="adm-panel adm-form-stack">
            <h3>&#128737; Keamanan &amp; Enkripsi</h3>
            <p className="adm-panel-sub">Perlindungan data pelapor desa</p>

            <div className="adm-switch-row">
              <div>
                <strong>Mode Publik Terbuka</strong>
                <div className="adm-cell-sub">Izinkan warga vote laporan</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(settings.mode_publik_terbuka)}
                onChange={(e) =>
                  setSettings({ ...settings, mode_publik_terbuka: e.target.checked })
                }
              />
            </div>

            <div className="adm-switch-row">
              <div>
                <strong>Auto-Verifikasi Laporan</strong>
                <div className="adm-cell-sub">Butuh persetujuan kasie</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(settings.auto_verifikasi_laporan)}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    auto_verifikasi_laporan: e.target.checked,
                  })
                }
              />
            </div>
          </div>

          <div className="adm-panel adm-form-stack">
            <h3>&#128190; Cadangan Data (Backup)</h3>
            <p className="adm-panel-sub">Arsip data pengaduan desa</p>
            <p className="adm-muted">
              Lakukan backup berkala database SiPede untuk mengamankan {reports.length} arsip pengaduan warga Desa Gedangrowo.
            </p>
            <button
              type="button"
              className="adm-btn-dark adm-full-btn"
              onClick={handleExportSqlBackup}
            >
              &#11015; Unduh Backup Database (.SQL)
            </button>
          </div>
        </div>
      </div>

      <div className="adm-save-bar">
        <div>
          <strong>Simpan Perubahan Konfigurasi</strong>
          <div className="adm-cell-sub">
            Pastikan seluruh data balai desa dan nomor hotline WhatsApp sudah benar.
          </div>
        </div>
        <div className="adm-head-btns">
          <button
            type="button"
            className="adm-btn-light"
            onClick={() => onReload && onReload()}
          >
            Batalkan
          </button>
          <button type="submit" className="adm-btn-dark" disabled={savingSettings}>
            {savingSettings ? 'Menyimpan...' : 'Simpan Konfigurasi'}
          </button>
        </div>
      </div>
    </form>
  );
}