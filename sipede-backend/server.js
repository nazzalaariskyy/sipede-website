require('dotenv').config();

const express = require('express');
const http = require('http');
const pool = require('./db');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json({ limit: '40mb' }));

pool.query('SELECT NOW()', (err) => {
  if (err) {
    console.error('Gagal konek ke PostgreSQL:', err.message);
  } else {
    console.log('Terhubung ke PostgreSQL (sipededb)');
  }
});

// MIDDLEWARE AUTENTIKASI
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      status: false,
      message: 'Silakan login terlebih dahulu.',
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        status: false,
        message: 'Token tidak valid atau sudah kedaluwarsa.',
      });
    }

    req.user = user;
    next();
  });
};

// REGISTER
app.post('/api/auth/register', async (req, res) => {
  try {
    const namaLengkap = (req.body.nama_lengkap || req.body.fullName || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const noHp = (req.body.no_hp || req.body.phone || '').trim();
    const password = req.body.password || '';

    if (!namaLengkap || !email || !noHp || !password) {
      return res.status(400).json({
        status: false,
        message: 'Semua kolom wajib diisi.',
      });
    }

    const existing = await pool.query('SELECT id FROM users WHERE LOWER(email) = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({
        status: false,
        message: 'Email sudah terdaftar.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (nama_lengkap, email, no_hp, password, role, status_akun)
       VALUES ($1, $2, $3, $4, 'warga', 'Aktif')
       RETURNING id, nama_lengkap, email, no_hp, role, status_akun, created_at`,
      [namaLengkap, email, noHp, hashedPassword]
    );

    return res.status(201).json({
      status: true,
      message: 'Registrasi berhasil.',
      data: result.rows[0],
      user: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: false,
      message: 'Kesalahan server/database.',
    });
  }
});

// LOGIN (EMAIL ATAU NO_HP)
app.post('/api/auth/login', async (req, res) => {
  try {
    const identifier = (req.body.identifier || req.body.email || '').trim();
    const password = req.body.password || '';

    if (!identifier || !password) {
      return res.status(400).json({
        status: false,
        message: 'Email/No. HP dan kata sandi wajib diisi.',
      });
    }

    const userRes = await pool.query(
      `SELECT id, nama_lengkap, email, no_hp, password, role, status_akun
       FROM users
       WHERE LOWER(COALESCE(email, '')) = LOWER($1)
          OR COALESCE(no_hp, '') = $1
       LIMIT 1`,
      [identifier]
    );

    if (userRes.rows.length === 0) {
      return res.status(401).json({
        status: false,
        message: 'Akun tidak ditemukan atau kata sandi salah.',
      });
    }

    const user = userRes.rows[0];
    if (user.status_akun && String(user.status_akun).toLowerCase() === 'nonaktif') {
      return res.status(403).json({
        status: false,
        message: 'Akun Anda sedang dinonaktifkan.',
      });
    }

    const cocok = await bcrypt.compare(password, user.password);
    if (!cocok) {
      return res.status(401).json({
        status: false,
        message: 'Akun tidak ditemukan atau kata sandi salah.',
      });
    }

    const safeUser = {
      id: user.id,
      nama_lengkap: user.nama_lengkap,
      email: user.email,
      no_hp: user.no_hp,
      role: user.role,
      status_akun: user.status_akun || 'Aktif',
    };

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

  return res.status(200).json({
    status: true,
    message: 'Login berhasil.',
    data: safeUser,
    user: safeUser,
    token,
  });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: false,
      message: 'Kesalahan server/database.',
    });
  }
});

// BUAT PENGADUAN (WARGA & WALK-IN ADMIN)
app.post('/api/pengaduan', async (req, res) => {
  try {
    const {
      user_id,
      nama_pelapor,
      no_hp,
      kategori,
      dusun,
      rt_rw,
      patokan,
      lokasi,
      judul,
      deskripsi,
      foto_url,
      foto_urls = [],
      is_anonymous = false,
      is_anonim = false,
      is_public = true,
      is_published = true,
      prioritas = 'Sedang',
      status = 'Menunggu',
    } = req.body;

    const anonFlag = Boolean(is_anonymous || is_anonim);
    const pubFlag = is_published === false ? false : Boolean(is_public);

    const finalJudul = (judul || '').trim();
    const finalKategori = (kategori || 'Umum').trim();
    const finalDusun = (dusun || 'Dusun Gedangrowo').trim();
    const finalRtRw = (rt_rw || '-').trim();
    const finalDeskripsi = (deskripsi || finalJudul).trim();
    const finalPelapor = (nama_pelapor || 'Warga Desa').trim();

    // Pastikan foto berbentuk array
    const daftarFoto = Array.isArray(foto_urls)
      ? foto_urls
      : [];

    // Kompatibilitas dengan frontend lama
    const semuaFoto = daftarFoto.length > 0
      ? daftarFoto
      : foto_url
        ? [foto_url]
        : [];

    if (semuaFoto.length > 5) {
      return res.status(400).json({
        status: false,
        message: 'Maksimal 5 foto untuk setiap laporan.',
      });
    }

    if (!finalJudul) {
      return res.status(400).json({
        status: false,
        message: 'Lengkapi data pengaduan terlebih dahulu.',
      });
    }

    const kodeTiket = 'GDR-2026-' + Date.now().toString().slice(-4);

    const lokasiGabungan =
      (lokasi || '').trim() ||
      `${finalDusun} ${finalRtRw}${patokan && patokan.trim() ? ` (${patokan.trim()})` : ''}`;

    const result = await pool.query(
      `INSERT INTO pengaduan
        (
          kode_tiket, user_id, nama_pelapor, no_hp,
          kategori, dusun, rt_rw, patokan, lokasi,
          judul, deskripsi, foto_url, foto_urls,
          is_anonymous, is_anonim, is_public, is_published,
          prioritas, status, jumlah_vote
        )
       VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9,
          $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, 0
       )
       RETURNING *`,
      [
        kodeTiket,
        user_id || null,
        finalPelapor,
        no_hp ? no_hp.trim() : null,
        finalKategori,
        finalDusun,
        finalRtRw,
        patokan ? patokan.trim() : null,
        lokasiGabungan,
        finalJudul,
        finalDeskripsi,
        semuaFoto[0] || null,
        JSON.stringify(semuaFoto),
        anonFlag,
        anonFlag,
        pubFlag,
        pubFlag,
        prioritas || 'Sedang',
        status || 'Menunggu',
      ]
    );

    return res.status(201).json({
      status: true,
      message: 'Pengaduan berhasil dikirim.',
      data: result.rows[0],
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: false,
      message: 'Gagal menyimpan pengaduan.',
    });
  }
});

// VOTE DUKUNGAN PENGADUAN
app.post('/api/pengaduan/:id/vote', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        status: false,
        message: 'ID pengaduan tidak valid.',
      });
    }

    const pengaduanId = Number(id);

    // Pastikan pengaduan tersedia
    const report = await pool.query(
      'SELECT id FROM pengaduan WHERE id = $1',
      [pengaduanId]
    );

    if (report.rows.length === 0) {
      return res.status(404).json({
        status: false,
        message: 'Data pengaduan tidak ditemukan.',
      });
    }

    // Simpan vote. Akun yang sama tidak bisa vote dua kali.
    const result = await pool.query(
      `INSERT INTO votes (pengaduan_id, user_id)
       VALUES ($1, $2)
       ON CONFLICT (pengaduan_id, user_id) DO NOTHING
       RETURNING id`,
      [pengaduanId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        status: false,
        message: 'Kamu sudah memberikan vote pada pengaduan ini.',
      });
    }

    // Tambahkan jumlah vote
    const updated = await pool.query(
      `UPDATE pengaduan
       SET jumlah_vote = COALESCE(jumlah_vote, 0) + 1
       WHERE id = $1
       RETURNING *`,
      [pengaduanId]
    );

    return res.status(200).json({
      status: true,
      message: 'Vote berhasil ditambahkan.',
      data: updated.rows[0],
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: false,
      message: 'Gagal menambahkan vote.',
    });
  }
});

// CEK PENGADUAN

app.get('/api/pengaduan', async (req, res) => {
  try {
    const { kode, user_id, search } = req.query;
    let sql = `
      SELECT
        (
          (to_jsonb(p) - 'foto_url' - 'foto_urls')
          || jsonb_build_object(
            'foto_url',
            CASE
              WHEN p.foto_url LIKE 'data:image/%' THEN NULL
              ELSE p.foto_url
            END,
            'foto_urls',
            CASE
              WHEN jsonb_typeof(p.foto_urls) = 'array' THEN
                COALESCE(
                  (
                    SELECT jsonb_agg(to_jsonb(photo.url))
                    FROM jsonb_array_elements_text(p.foto_urls)
                      AS photo(url)
                    WHERE photo.url NOT LIKE 'data:image/%'
                  ),
                  '[]'::jsonb
                )
              ELSE '[]'::jsonb
            END
          )
        ) AS report
      FROM pengaduan p
      WHERE 1=1
    `;

    const params = [];

    if (kode) {
      params.push(kode.trim());
      sql += ` AND LOWER(p.kode_tiket) = LOWER($${params.length})`;
    }

    if (user_id) {
      params.push(user_id);
      sql += ` AND p.user_id = $${params.length}`;
    }

    if (search) {
      params.push(`%${search.trim()}%`);
      sql += `
        AND (
          LOWER(p.judul) LIKE LOWER($${params.length})
          OR LOWER(p.kode_tiket) LIKE LOWER($${params.length})
          OR LOWER(p.lokasi) LIKE LOWER($${params.length})
        )
      `;
    }

    sql += ' ORDER BY p.created_at DESC';

    const result = await pool.query(sql, params);

    return res.status(200).json({
      status: true,
      data: result.rows.map(row => row.report),
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: false,
      message: 'Gagal mengambil data pengaduan.',
    });
  }
});


// DETAIL PENGADUAN
app.get('/api/pengaduan/:idOrKode', async (req, res) => {
  try {
    const { idOrKode } = req.params;
    const isNumeric = /^\d+$/.test(idOrKode);

    const result = isNumeric
      ? await pool.query('SELECT * FROM pengaduan WHERE id = $1', [Number(idOrKode)])
      : await pool.query('SELECT * FROM pengaduan WHERE LOWER(kode_tiket) = LOWER($1)', [idOrKode]);

    if (result.rows.length === 0) {
      return res.status(404).json({ status: false, message: 'Data pengaduan tidak ditemukan.' });
    }

    return res.status(200).json({ status: true, data: result.rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Gagal mengambil detail pengaduan.' });
  }
});

// TAMBAH RIWAYAT PENANGANAN PENGADUAN
app.post('/api/pengaduan/:id/riwayat', async (req, res) => {
  try {
    const { id } = req.params;
    const { judul, keterangan, foto_url } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        status: false,
        message: 'ID pengaduan tidak valid.',
      });
    }

    if (!judul || !judul.trim()) {
      return res.status(400).json({
        status: false,
        message: 'Judul riwayat wajib diisi.',
      });
    }

    const result = await pool.query(
      `INSERT INTO riwayat_pengaduan
          (pengaduan_id, judul, keterangan, foto_url)
        VALUES ($1, $2, $3, $4)
        RETURNING *`,
        [
          Number(id),
          judul.trim(),
          keterangan?.trim() || null,
          foto_url || null,
        ]
    );

    return res.status(201).json({
      status: true,
      message: 'Riwayat penanganan berhasil ditambahkan.',
      data: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: false,
      message: 'Gagal menambahkan riwayat penanganan.',
    });
  }
});

// AMBIL RIWAYAT PENANGANAN PENGADUAN
app.get('/api/pengaduan/:id/riwayat', async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        status: false,
        message: 'ID pengaduan tidak valid.',
      });
    }

    const result = await pool.query(
      `SELECT * FROM riwayat_pengaduan
       WHERE pengaduan_id = $1
       ORDER BY created_at ASC`,
      [Number(id)]
    );

    return res.status(200).json({
      status: true,
      data: result.rows,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: false,
      message: 'Gagal mengambil riwayat penanganan.',
    });
  }
});

// UPDATE DISPOSISI / STATUS / PUBLIKASI PENGADUAN (ADMIN)
app.patch('/api/pengaduan/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({ status: false, message: 'ID pengaduan tidak valid.' });
    }

    const { status, catatan_admin, prioritas, is_published, is_public, judul, kategori } =
      req.body;
    const pubValue =
      typeof is_published === 'boolean'
        ? is_published
        : typeof is_public === 'boolean'
        ? is_public
        : null;

    const result = await pool.query(
      `UPDATE pengaduan
       SET status = COALESCE($1, status),
           catatan_admin = COALESCE($2, catatan_admin),
           prioritas = COALESCE($3, prioritas),
           is_published = COALESCE($4, is_published),
           is_public = COALESCE($4, is_public),
           judul = COALESCE($5, judul),
           kategori = COALESCE($6, kategori)
       WHERE id = $7
       RETURNING *`,
      [
        status || null,
        catatan_admin ?? null,
        prioritas || null,
        pubValue,
        judul || null,
        kategori || null,
        Number(id),
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ status: false, message: 'Data pengaduan tidak ditemukan.' });
    }

    return res.status(200).json({ status: true, data: result.rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Gagal memperbarui pengaduan.' });
  }
});

// HAPUS PENGADUAN (ADMIN)
app.delete('/api/pengaduan/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({ status: false, message: 'ID pengaduan tidak valid.' });
    }

    const result = await pool.query('DELETE FROM pengaduan WHERE id = $1 RETURNING id', [
      Number(id),
    ]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: false, message: 'Data pengaduan tidak ditemukan.' });
    }

    return res.status(200).json({ status: true, message: 'Pengaduan berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Gagal menghapus pengaduan.' });
  }
});

// DAFTAR PENGADUAN UNTUK FEED PUBLIK
app.get('/api/public/pengaduan', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        kode_tiket,
        kategori,
        dusun,
        rt_rw,
        lokasi,
        judul,
        deskripsi,
        CASE
          WHEN foto_url LIKE 'data:image/%' THEN NULL
          ELSE foto_url
        END AS foto_url,
        status,
        prioritas,
        jumlah_vote,
        created_at,
        is_anonymous,
        is_anonim
      FROM pengaduan
      WHERE COALESCE(is_public, TRUE) = TRUE
        AND COALESCE(is_published, TRUE) = TRUE
      ORDER BY created_at DESC
    `);

    return res.status(200).json({
      status: true,
      data: result.rows,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: false,
      message: 'Gagal mengambil feed publik.',
    });
  }
});

// DASHBOARD PUBLIC
app.get('/api/public/dashboard', async (req, res) => {
  try {
    const statsRes = await pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'Menunggu')::int AS menunggu,
        COUNT(*) FILTER (WHERE status = 'Diproses')::int AS diproses,
        COUNT(*) FILTER (WHERE status = 'Selesai')::int AS selesai
      FROM pengaduan
      WHERE COALESCE(is_public, TRUE) = TRUE AND COALESCE(is_published, TRUE) = TRUE
    `);

    const recentRes = await pool.query(`
      SELECT id, kode_tiket, kategori, lokasi, judul, status, created_at
      FROM pengaduan
      WHERE COALESCE(is_public, TRUE) = TRUE AND COALESCE(is_published, TRUE) = TRUE
      ORDER BY created_at DESC
      LIMIT 10
    `);

    return res.status(200).json({
      status: true,
      stats: statsRes.rows[0],
      recent: recentRes.rows,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Gagal memuat dashboard publik.' });
  }
});

// MANAJEMEN PENGGUNA (CRUD KE TABEL users)
app.get('/api/pengguna', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        nama_lengkap,
        email,
        no_hp,
        COALESCE(email, no_hp) AS kontak_email,
        COALESCE(role, 'warga') AS role,
        '-' AS wilayah_tugas,
        COALESCE(status_akun, 'Aktif') AS status_akun,
        created_at
      FROM users
      ORDER BY id DESC
    `);
    return res.status(200).json({ status: true, data: result.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Gagal mengambil data pengguna.' });
  }
});

app.post('/api/pengguna', async (req, res) => {
  try {
    const { nama_lengkap, email, no_hp, kontak_email, role, status_akun } = req.body;
    if (!(nama_lengkap || '').trim()) {
      return res.status(400).json({ status: false, message: 'Nama lengkap wajib diisi.' });
    }

    const rawKontak = (email || kontak_email || '').trim();
    const cleanEmail = rawKontak.includes('@') ? rawKontak.toLowerCase() : null;
    const cleanHp = (no_hp || (!rawKontak.includes('@') ? rawKontak : '') || '').trim() || null;
    const dummyPass = await bcrypt.hash('sipede123', 10);

    const result = await pool.query(
      `INSERT INTO users
        (nama_lengkap, email, no_hp, password, role, status_akun)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, nama_lengkap, email, no_hp, COALESCE(email, no_hp) AS kontak_email, role, status_akun, created_at`,
      [
        nama_lengkap.trim(),
        cleanEmail,
        cleanHp,
        dummyPass,
        (role || 'warga').trim(),
        (status_akun || 'Aktif').trim(),
      ]
    );

    return res.status(201).json({
      status: true,
      data: {
        ...result.rows[0],
        wilayah_tugas: '-',
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Gagal menambah pengguna.' });
  }
});

app.put('/api/pengguna/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nama_lengkap, email, no_hp, kontak_email, role, status_akun } = req.body;
    const rawKontak = (email || kontak_email || '').trim();
    const cleanEmail = rawKontak.includes('@') ? rawKontak.toLowerCase() : null;
    const cleanHp = (no_hp || (!rawKontak.includes('@') ? rawKontak : '') || '').trim() || null;

    const result = await pool.query(
      `UPDATE users
       SET nama_lengkap = COALESCE($1, nama_lengkap),
           email = COALESCE($2, email),
           no_hp = COALESCE($3, no_hp),
           role = COALESCE($4, role),
           status_akun = COALESCE($5, status_akun)
       WHERE id = $6
       RETURNING id, nama_lengkap, email, no_hp, COALESCE(email, no_hp) AS kontak_email, role, status_akun, created_at`,
      [
        nama_lengkap ? nama_lengkap.trim() : null,
        cleanEmail,
        cleanHp,
        role ? role.trim() : null,
        status_akun ? status_akun.trim() : null,
        Number(id),
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ status: false, message: 'Pengguna tidak ditemukan.' });
    }

    return res.status(200).json({
      status: true,
      data: {
        ...result.rows[0],
        wilayah_tugas: '-',
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Gagal mengupdate pengguna.' });
  }
});

app.delete('/api/pengguna/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = $1', [Number(req.params.id)]);
    return res.status(200).json({ status: true, message: 'Pengguna berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Gagal menghapus pengguna.' });
  }
});

// PENGATURAN SISTEM
app.get('/api/pengaturan', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM pengaturan_sistem WHERE id = 1');
    return res.status(200).json({ status: true, data: result.rows[0] || {} });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Gagal memuat pengaturan sistem.' });
  }
});

app.put('/api/pengaturan', async (req, res) => {
  try {
    const p = req.body;
    const result = await pool.query(
      `UPDATE pengaturan_sistem SET
         nama_sistem = COALESCE($1, nama_sistem),
         nama_instansi = COALESCE($2, nama_instansi),
         alamat_kantor = COALESCE($3, alamat_kantor),
         email_resmi = COALESCE($4, email_resmi),
         jam_pelayanan = COALESCE($5, jam_pelayanan),
         mode_publik_terbuka = COALESCE($6, mode_publik_terbuka),
         auto_verifikasi_laporan = COALESCE($7, auto_verifikasi_laporan),
         nomor_wa_gateway = COALESCE($8, nomor_wa_gateway),
         provider_gateway = COALESCE($9, provider_gateway),
         template_pesan_tiket = COALESCE($10, template_pesan_tiket)
       WHERE id = 1
       RETURNING *`,
      [
        p.nama_sistem,
        p.nama_instansi,
        p.alamat_kantor,
        p.email_resmi,
        p.jam_pelayanan,
        p.mode_publik_terbuka,
        p.auto_verifikasi_laporan,
        p.nomor_wa_gateway,
        p.provider_gateway,
        p.template_pesan_tiket,
      ]
    );

    return res.status(200).json({ status: true, data: result.rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Gagal menyimpan pengaturan sistem.' });
  }
});

const PORT = Number(process.env.PORT || 5001);
const server = http.createServer(app);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server backend SiPede berjalan di http://localhost:${PORT}`);
});

server.on('error', (err) => {
  console.error('Error pada server HTTP:', err);
});