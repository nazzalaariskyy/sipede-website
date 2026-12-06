import React from 'react';
import { IconDocument, IconClipboardCheck, IconShieldCheck, IconCheck } from '../common/Icons';

export default function AlurPengaduan() {
  const steps = [
    {
      stepNumber: "LANGKAH 01",
      title: "1. Isi Formulir Laporan",
      desc: "Lengkapi kategori masalah, uraian singkat kejadian, titik lokasi dusun/RT/RW yang jelas, dan sertakan foto dokumentasi pendukung.",
      badge: "Bisa anonim atau terlindungi",
      iconBg: "#EEF2F6",
      iconColor: "#475569",
      icon: <IconDocument size={22} />
    },
    {
      stepNumber: "LANGKAH 02",
      title: "2. Verifikasi & Tindak Lanjut",
      desc: "Perangkat desa dan kepala dusun memverifikasi kelayakan laporan serta menugaskan tim pelaksana lapangan dalam kurun 24–48 jam kerja.",
      badge: "Petugas lapangan terverifikasi",
      iconBg: "#E0F2FE",
      iconColor: "#0284C7",
      icon: <IconClipboardCheck size={22} />
    },
    {
      stepNumber: "LANGKAH 03",
      title: "3. Pantau & Selesai",
      desc: "Cek progres penanganan langsung lewat nomor tiket transparan hingga perbaikan selesai dibuktikan dengan dokumentasi foto hasil akhir.",
      badge: "Rating kepuasan pelayanan",
      iconBg: "#FFEDD5",
      iconColor: "#EA580C",
      icon: <IconShieldCheck size={22} />
    }
  ];

  return (
    <section className="alur-section" id="alur-pengaduan">
      <div className="section-container">
        {/* Section Header */}
        <div className="section-header center">
          <span className="section-tag">TRANSPARAN & AKUNTABEL</span>
          <h2 className="section-heading">Alur Pengaduan Mudah dalam 3 Langkah</h2>
          <p className="section-subtext">
            Kami mempermudah seluruh alur agar setiap aspirasi dan keluhan dari masyarakat ditindaklanjuti secara terstruktur.
          </p>
        </div>

        {/* 3 Step Cards Grid */}
        <div className="steps-grid">
          {steps.map((step, idx) => (
            <div key={idx} className="step-card">
              <div 
                className="step-icon-box"
                style={{ backgroundColor: step.iconBg, color: step.iconColor }}
              >
                {step.icon}
              </div>

              <span className="step-badge-label">{step.stepNumber}</span>
              <h3 className="step-card-title">{step.title}</h3>
              <p className="step-card-desc">{step.desc}</p>

              <div className="step-card-footer">
                <IconCheck size={14} className="check-icon-teal" />
                <span>{step.badge}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="section-divider"></div>
      </div>
    </section>
  );
}
