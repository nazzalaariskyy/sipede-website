import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import './FAQ.css';

const faqData = [
  {
    question: 'Bagaimana cara membuat pengaduan di SiPede?',
    answer:
      'Pilih menu Buat Pengaduan, kemudian isi formulir dengan informasi yang dibutuhkan. Setelah selesai, kirim laporan untuk mendapatkan kode tiket pengaduan.',
  },
  {
    question: 'Bagaimana cara mengetahui status pengaduan saya?',
    answer:
      'Buka menu Cek Pengaduan, lalu masukkan kode tiket yang diperoleh setelah mengirim laporan. Kamu dapat melihat perkembangan penanganan pengaduan melalui halaman tersebut.',
  },
  {
    question: 'Apakah saya perlu melampirkan foto bukti?',
    answer:
      'Tidak wajib, tetapi melampirkan foto atau bukti pendukung dapat membantu petugas memahami kondisi dan permasalahan yang dilaporkan.',
  },
  {
    question: 'Apakah semua pengaduan dapat dilihat oleh warga lain?',
    answer:
      'Tidak semua pengaduan ditampilkan kepada publik. Pengaduan yang dipublikasikan akan melalui pengaturan dan proses verifikasi oleh admin desa.',
  },
  {
    question: 'Berapa lama pengaduan akan ditindaklanjuti?',
    answer:
      'Waktu penanganan bergantung pada jenis permasalahan, tingkat prioritas, dan kondisi di lapangan. Warga dapat memantau perkembangan status melalui SiPede.',
  },
  {
    question: 'Bagaimana jika saya mengalami kendala saat menggunakan SiPede?',
    answer:
      'Kamu dapat menghubungi perangkat Desa Gedangrowo melalui kontak resmi pemerintah desa untuk mendapatkan bantuan.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="faq-section" id="faq">
      <div className="faq-container">

        <div className="faq-heading">
          <div className="faq-label">
            <HelpCircle size={16} />
            <span>FAQ</span>
          </div>

          <h2>
            Punya Pertanyaan?
            <br />
            <span>Kami Siap Membantu.</span>
          </h2>

          <p>
            Temukan jawaban dari pertanyaan yang sering diajukan
            seputar layanan pengaduan SiPede.
          </p>
        </div>

        <div className="faq-list">
          {faqData.map((item, index) => (
            <div
              className={`faq-item ${
                openIndex === index ? 'is-open' : ''
              }`}
              key={index}
            >
              <button
                type="button"
                className="faq-question"
                onClick={() => toggleFAQ(index)}
                aria-expanded={openIndex === index}
                aria-controls={`faq-answer-${index}`}
              >
                <span className="faq-number">
                  {String(index + 1).padStart(2, '0')}
                </span>

                <span className="faq-question-text">
                  {item.question}
                </span>

                <span className="faq-chevron">
                  <ChevronDown size={20} />
                </span>
              </button>

              <div
                className="faq-answer-wrap"
                id={`faq-answer-${index}`}
              >
                <div className="faq-answer">
                  <p>{item.answer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
