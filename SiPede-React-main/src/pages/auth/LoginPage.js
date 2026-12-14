import React, { useState } from 'react';
import { IconArrowLeft, IconArrowRight, IconMail, IconLock, IconEye, IconEyeOff, IconUser } from '../../components/common/Icons';
import { LoginIllustration } from '../../components/illustrations/Illustrations';

export default function LoginPage({ onNavigate, onLoginSuccess }) {
  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
    remember: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.identifier || !formData.password) {
      setMessage({ type: 'error', text: 'Mohon isi Email/Username dan Kata Sandi.' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch('https://sipede-website-xb6t.vercel.app/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: formData.identifier,
          password: formData.password,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok || !data.status) {
        setMessage({ type: 'error', text: data.message || 'Login gagal.' });
        return;
      }

      const userData = data.user || data.data || {};
      const role = String(userData.role || '').trim().toLowerCase();
      const isAdmin =
        role === 'admin' ||
        role === 'admin desa' ||
        role === 'operator';

      localStorage.setItem('sipede_user', JSON.stringify(userData));

      if (data.token) {
        localStorage.setItem('sipede_token', data.token);
      }
      setMessage({
        type: 'success',
        text: isAdmin
          ? `Selamat datang, ${userData.nama_lengkap || 'Admin'}! Mengalihkan ke Panel Admin...`
          : `Selamat datang kembali, ${userData.nama_lengkap || 'Warga'}! Anda berhasil masuk ke portal SiPede Gedangrowo.`
      });

      setTimeout(() => {
        if (typeof onLoginSuccess === 'function') {
          onLoginSuccess({
            user: userData,
            token: data.token,
          });
        } else if (typeof onNavigate === 'function') {
          onNavigate(isAdmin ? 'admin' : 'beranda');
        }
      }, 900);
    } catch (err) {
      setLoading(false);
      setMessage({ type: 'error', text: 'Tidak dapat terhubung ke server backend (port 5001).' });
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-split-container">
        <div className="auth-left-pane">
          <div className="auth-brand-header">
            <div className="auth-brand-row">
              <span className="auth-brand-name">SiPede</span>
              <span className="auth-village-badge">GEDANGROWO</span>
            </div>
            <p className="auth-brand-sub">Kec. Prambon, Kab. Sidoarjo</p>
          </div>

          <div className="auth-catchphrase">
            <h2 className="catchphrase-text">
              Suara Anda,<br />
              Perubahan untuk Desa.
            </h2>
          </div>

          <div className="auth-illustration-box">
            <LoginIllustration />
          </div>
        </div>

        <div className="auth-right-pane">
          <div className="auth-white-card">
            <button 
              type="button" 
              className="back-home-link"
              onClick={() => onNavigate('beranda')}
            >
              <IconArrowLeft size={16} />
              <span>Kembali ke Beranda Utama</span>
            </button>

            <div className="auth-role-badge">
              <IconUser size={14} />
              <span>Portal Akun Warga &amp; Admin</span>
            </div>

            <h1 className="auth-form-title">Selamat Datang Kembali!</h1>
            <p className="auth-form-subtitle">
              Masuk untuk mengelola dan memantau status penyelesaian pengaduan Anda secara berkala.
            </p>

            {message && (
              <div className={`auth-alert ${message.type}`}>
                <span>{message.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label className="form-label" htmlFor="email-username">
                  Email atau Username <span className="req-star">*</span>
                </label>
                <div className="input-with-icon">
                  <span className="input-prefix-icon">
                    <IconMail size={18} />
                  </span>
                  <input
                    id="email-username"
                    type="text"
                    className="form-input"
                    placeholder="Masukkan Email atau Username"
                    value={formData.identifier}
                    onChange={(e) => setFormData({ ...formData, identifier: e.target.value })}
                    required
                  />
                </div>
                <span className="form-helper-text">
                  Gunakan alamat email atau nomor NIK/ID yang telah diverifikasi.
                </span>
              </div>

              <div className="form-group">
                <div className="label-with-action">
                  <label className="form-label" htmlFor="login-password">
                    Kata Sandi (Password) <span className="req-star">*</span>
                  </label>
                  <button 
                    type="button" 
                    className="forgot-pass-btn"
                    onClick={() => alert("Fitur reset kata sandi telah dikirim ke admin desa atau email terdaftar Anda.")}
                  >
                    Lupa password?
                  </button>
                </div>
                <div className="input-with-icon">
                  <span className="input-prefix-icon">
                    <IconLock size={18} />
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Masukkan kata sandi"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    className="toggle-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                  </button>
                </div>
              </div>

              <div className="checkbox-row">
                <label className="custom-checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.remember}
                    onChange={(e) => setFormData({ ...formData, remember: e.target.checked })}
                  />
                  <span className="checkbox-custom-box"></span>
                  <span className="checkbox-text">Ingat saya di perangkat ini</span>
                </label>
              </div>

              <button 
                type="submit" 
                className="btn-auth-submit"
                disabled={loading}
              >
                {loading ? (
                  <span>Memproses...</span>
                ) : (
                  <>
                    <span>Masuk ke SiPede</span>
                    <IconArrowRight size={16} />
                  </>
                )}
              </button>

              <div className="auth-switch-text">
                Belum memiliki akun warga?{' '}
                <button 
                  type="button" 
                  className="switch-link-btn"
                  onClick={() => onNavigate('daftar')}
                >
                  Daftar sekarang
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}