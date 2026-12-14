import React, { useState, useMemo } from 'react';

const API_BASE = 'https://sipede-website-xb6t.vercel.app/api';

const EMPTY_USER = {
  nama_lengkap: '',
  email: '',
  no_hp: '',
  role: 'warga',
  wilayah_tugas: '',
  status_akun: 'Aktif',
};

export default function AdminPengguna({
  users,
  setUsers,
  globalSearch,
  onShowToast,
}) {
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('Semua');
  const [accountStatusFilter, setAccountStatusFilter] = useState('Semua');
  const [userPage, setUserPage] = useState(1);
  const userPageSize = 5;

  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [userForm, setUserForm] = useState(EMPTY_USER);
  const [savingUser, setSavingUser] = useState(false);

  const userStats = useMemo(() => {
    const total = users.length;
    let adminKasie = 0;
    let kasun = 0;
    users.forEach((u) => {
      const rl = String(u.role || '').toLowerCase();
      if (rl.includes('admin') || rl.includes('kasie')) adminKasie += 1;
      else if (rl.includes('kasun') || rl.includes('dusun')) kasun += 1;
    });
    return { total, adminKasie, kasun };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = (userSearch || globalSearch || '').trim().toLowerCase();
    return users.filter((u) => {
      const rl = String(u.role || 'warga').toLowerCase();
      if (roleFilter !== 'Semua' && rl !== roleFilter.toLowerCase()) return false;

      const st = String(u.status_akun || 'Aktif').toLowerCase();
      if (accountStatusFilter !== 'Semua' && st !== accountStatusFilter.toLowerCase()) {
        return false;
      }

      if (!q) return true;
      const hay = [u.nama_lengkap, u.email, u.no_hp, u.kontak_email, u.role, u.wilayah_tugas]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [users, userSearch, globalSearch, roleFilter, accountStatusFilter]);

  const paginatedUsers = useMemo(() => {
    const start = (userPage - 1) * userPageSize;
    return filteredUsers.slice(start, start + userPageSize);
  }, [filteredUsers, userPage]);

  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / userPageSize));

  const handleSubmitUser = async (e) => {
    e.preventDefault();
    if (!userForm.nama_lengkap.trim()) return;
    setSavingUser(true);
    try {
      if (editingUserId) {
        const res = await fetch(`${API_BASE}/pengguna/${editingUserId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userForm),
        });
        const json = await res.json();
        if (!res.ok || json.status === false) {
          throw new Error(json.message || 'Gagal memperbarui pengguna');
        }
        const updated = json.data;
        setUsers((prev) => prev.map((u) => (u.id === editingUserId ? updated : u)));
        onShowToast && onShowToast('Data pengguna berhasil diperbarui.');
      } else {
        const res = await fetch(`${API_BASE}/pengguna`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userForm),
        });
        const json = await res.json();
        if (!res.ok || json.status === false) {
          throw new Error(json.message || 'Gagal menambah pengguna');
        }
        if (json.data) {
          setUsers((prev) => [...prev, json.data]);
        }
        onShowToast && onShowToast('Pengguna baru berhasil ditambahkan.');
      }
      setEditingUserId(null);
      setUserForm(EMPTY_USER);
      setShowUserForm(false);
    } catch (err) {
      onShowToast && onShowToast(err.message || 'Gagal menyimpan data pengguna.');
    } finally {
      setSavingUser(false);
    }
  };

  const handleToggleUserStatus = async (u) => {
    const nextStatus = (u.status_akun || 'Aktif') === 'Aktif' ? 'Nonaktif' : 'Aktif';
    try {
      const res = await fetch(`${API_BASE}/pengguna/${u.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...u, status_akun: nextStatus }),
      });
      const json = await res.json();
      if (json.data) {
        setUsers((prev) => prev.map((item) => (item.id === u.id ? json.data : item)));
        onShowToast &&
          onShowToast(`Status akun ${u.nama_lengkap} diubah menjadi ${nextStatus}.`);
      }
    } catch {
      onShowToast && onShowToast('Gagal mengubah status akun.');
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await fetch(`${API_BASE}/pengguna/${id}`, { method: 'DELETE' });
      setUsers((prev) => prev.filter((u) => u.id !== id));
      onShowToast && onShowToast('Akun pengguna dihapus.');
    } catch {
      onShowToast && onShowToast('Gagal menghapus pengguna.');
    }
  };

  return (
    <div className="adm-stack">
      <div className="adm-page-head-row">
        <div>
          <h1>Manajemen Akun Perangkat &amp; Warga Desa</h1>
          <p>
            Kelola hak akses sistem, tambah akun perangkat dusun, dan verifikasi akun warga SiPede.
          </p>
        </div>
        <button
          type="button"
          className="adm-btn-dark"
          onClick={() => {
            setEditingUserId(null);
            setUserForm(EMPTY_USER);
            setShowUserForm((prev) => !prev);
          }}
        >
          + Tambah Pengguna Baru
        </button>
      </div>

      <div className="adm-kpi-grid adm-kpi-3">
        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>TOTAL AKUN TERDAFTAR</span>
            <span className="adm-kpi-ico blue">&#128101;</span>
          </div>
          <strong>{userStats.total}</strong>
          <small className="adm-kpi-green">Aktif di sistem desa</small>
        </div>
        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>ADMIN DESA / KASIE</span>
            <span className="adm-kpi-ico green">&#128737;</span>
          </div>
          <strong>{userStats.adminKasie}</strong>
          <small className="adm-kpi-teal">Hak akses penuh</small>
        </div>
        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span>KEPALA DUSUN (KASUN)</span>
            <span className="adm-kpi-ico amber">&#128100;</span>
          </div>
          <strong>{userStats.kasun}</strong>
          <small className="adm-kpi-amber">Wilayah RW/RT</small>
        </div>
      </div>

      {showUserForm && (
        <form onSubmit={handleSubmitUser} className="adm-panel adm-form-stack">
          <h3>{editingUserId ? 'Edit Data Pengguna' : 'Tambah Pengguna Baru'}</h3>
          <div className="adm-two-col">
            <label className="adm-label">
              <span>Nama Lengkap *</span>
              <input
                type="text"
                required
                placeholder="Masukkan nama lengkap"
                value={userForm.nama_lengkap}
                onChange={(e) => setUserForm({ ...userForm, nama_lengkap: e.target.value })}
              />
            </label>
            <label className="adm-label">
              <span>Email</span>
              <input
                type="email"
                placeholder="contoh@gedangrowo.desa.id"
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              />
            </label>
          </div>
          <div className="adm-two-col">
            <label className="adm-label">
              <span>No. WhatsApp / HP</span>
              <input
                type="text"
                placeholder="0812xxxxxxxx"
                value={userForm.no_hp}
                onChange={(e) => setUserForm({ ...userForm, no_hp: e.target.value })}
              />
            </label>
            <label className="adm-label">
              <span>Role / Jabatan</span>
              <select
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              >
                <option value="admin">Admin Desa</option>
                <option value="operator">Operator / Kasun</option>
                <option value="warga">Warga</option>
              </select>
            </label>
          </div>
          <div className="adm-two-col">
            <label className="adm-label">
              <span>Wilayah Kerja / Dusun</span>
              <input
                type="text"
                placeholder="Contoh: Dusun Gedangrowo / Kantor Balai Desa"
                value={userForm.wilayah_tugas}
                onChange={(e) => setUserForm({ ...userForm, wilayah_tugas: e.target.value })}
              />
            </label>
            <label className="adm-label">
              <span>Status Akun</span>
              <select
                value={userForm.status_akun}
                onChange={(e) => setUserForm({ ...userForm, status_akun: e.target.value })}
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </label>
          </div>
          <div className="adm-head-btns">
            <button type="submit" className="adm-btn-dark" disabled={savingUser}>
              {savingUser ? 'Menyimpan...' : editingUserId ? 'Simpan Perubahan' : 'Simpan Akun'}
            </button>
            <button
              type="button"
              className="adm-btn-light"
              onClick={() => {
                setShowUserForm(false);
                setEditingUserId(null);
              }}
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="adm-panel adm-filter-box">
        <div className="adm-filter-grid-3">
          <div className="adm-filter-col">
            <label>CARI PENGGUNA</label>
            <input
              type="text"
              placeholder="Ketik nama, email, atau nomor WhatsApp..."
              value={userSearch}
              onChange={(e) => {
                setUserSearch(e.target.value);
                setUserPage(1);
              }}
            />
          </div>
          <div className="adm-filter-col">
            <label>FILTER ROLE / JABATAN</label>
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setUserPage(1);
              }}
            >
              <option value="Semua">Semua Role</option>
              <option value="admin">Admin</option>
              <option value="operator">Operator</option>
              <option value="warga">Warga</option>
            </select>
          </div>
          <div className="adm-filter-col">
            <label>STATUS AKUN</label>
            <select
              value={accountStatusFilter}
              onChange={(e) => {
                setAccountStatusFilter(e.target.value);
                setUserPage(1);
              }}
            >
              <option value="Semua">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>
      </div>

      <div className="adm-panel">
        <div className="adm-table-scroll">
          <table className="adm-table">
            <thead>
              <tr>
                <th>NAMA LENGKAP</th>
                <th>KONTAK (WHATSAPP / EMAIL)</th>
                <th>ROLE / JABATAN</th>
                <th>WILAYAH KERJA / DUSUN</th>
                <th>STATUS AKUN</th>
                <th>AKSI MANAJEMEN</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="adm-empty-cell">
                    Belum ada akun pengguna yang sesuai.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((u, idx) => {
                  const isAktif = (u.status_akun || 'Aktif') === 'Aktif';
                  return (
                    <tr key={u.id || idx}>
                      <td>
                        <strong>{u.nama_lengkap}</strong>
                      </td>
                      <td>
                        <div>{u.no_hp || '-'}</div>
                        <div className="adm-cell-sub">{u.email || u.kontak_email || '-'}</div>
                      </td>
                      <td>
                        <span className="adm-role-chip">{u.role || 'warga'}</span>
                      </td>
                      <td>{u.wilayah_tugas || '-'}</td>
                      <td>
                        <span className={`adm-status-chip ${isAktif ? 'done' : 'pending'}`}>
                          &bull; {u.status_akun || 'Aktif'}
                        </span>
                      </td>
                      <td>
                        <div className="adm-action-row">
                          <button
                            type="button"
                            className="adm-icon-sq-btn"
                            title="Edit Pengguna"
                            onClick={() => {
                              setEditingUserId(u.id);
                              setUserForm({
                                nama_lengkap: u.nama_lengkap || '',
                                email: u.email || '',
                                no_hp: u.no_hp || '',
                                role: u.role || 'warga',
                                wilayah_tugas: u.wilayah_tugas || '',
                                status_akun: u.status_akun || 'Aktif',
                              });
                              setShowUserForm(true);
                            }}
                          >
                            &#9998;
                          </button>
                          <button
                            type="button"
                            className="adm-icon-sq-btn"
                            title="Ubah Status Aktif/Nonaktif"
                            onClick={() => handleToggleUserStatus(u)}
                          >
                            &#128273;
                          </button>
                          {u.id && (
                            <button
                              type="button"
                              className="adm-icon-sq-btn danger"
                              title="Hapus Akun"
                              onClick={() => handleDeleteUser(u.id)}
                            >
                              &#128683;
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
          <span className="adm-muted">
            Menampilkan {paginatedUsers.length} dari {filteredUsers.length} total pengguna terdaftar
          </span>
          <div className="adm-page-btns">
            <button
              type="button"
              className="adm-pg-btn"
              disabled={userPage <= 1}
              onClick={() => setUserPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </button>
            {Array.from({ length: totalUserPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                className={`adm-pg-btn ${userPage === pg ? 'active' : ''}`}
                onClick={() => setUserPage(pg)}
              >
                {pg}
              </button>
            ))}
            <button
              type="button"
              className="adm-pg-btn"
              disabled={userPage >= totalUserPages}
              onClick={() => setUserPage((p) => Math.min(totalUserPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}