-- =====================================================
-- schema-worklog.sql
-- Skema database WorkLog (PostgreSQL)
-- Jalankan sekali pada database yang masih kosong.
-- =====================================================

-- Tabel 1: pengguna (admin dan user)
CREATE TABLE pengguna (
  id_pengguna     SERIAL       PRIMARY KEY,
  nama            VARCHAR(100) NOT NULL,
  email           VARCHAR(255) NOT NULL UNIQUE,      -- disimpan huruf kecil, wajib @gmail.com
  kata_sandi_hash VARCHAR(255) NOT NULL,             -- hasil bcrypt, bukan kata sandi asli
  peran           VARCHAR(10)  NOT NULL DEFAULT 'user'
                  CHECK (peran IN ('superadmin', 'admin', 'user')),
  aktif           BOOLEAN      NOT NULL DEFAULT TRUE, -- FALSE = akun dinonaktifkan
  login_terakhir  TIMESTAMPTZ,                       -- diisi saat login berhasil
  dibuat_pada     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Tabel 2: folder untuk mengelompokkan kategori (contoh: Kuliah, Kerja, Pribadi)
CREATE TABLE folder (
  id_folder   SERIAL       PRIMARY KEY,
  id_pengguna INT          NOT NULL REFERENCES pengguna(id_pengguna) ON DELETE CASCADE,
  nama        VARCHAR(50)  NOT NULL,
  disematkan  BOOLEAN      NOT NULL DEFAULT FALSE,      -- TRUE = tampil di bagian DISEMATKAN
  dibuat_pada TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  diubah_pada TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Tabel 3: kategori tugas (contoh: Tugas Semester 1, Task Kantor)
CREATE TABLE kategori (
  id_kategori      SERIAL       PRIMARY KEY,
  id_pengguna      INT          NOT NULL REFERENCES pengguna(id_pengguna) ON DELETE CASCADE,
  id_folder        INT          REFERENCES folder(id_folder) ON DELETE SET NULL, -- NULL = tanpa folder
  nama             VARCHAR(100) NOT NULL,
  deskripsi        VARCHAR(255),
  warna            VARCHAR(7)   NOT NULL DEFAULT '#3B82F6', -- kode hex
  nama_folder_asal VARCHAR(50),                             -- nama folder saat kategori dihapus; dipakai membuat ulang folder yang sudah tidak ada
  dibuat_pada      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  diubah_pada      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  dihapus_pada     TIMESTAMPTZ                              -- NULL = aktif, terisi = ada di sampah
);

-- Tabel 4: tugas
CREATE TABLE tugas (
  id_tugas                 SERIAL       PRIMARY KEY,
  id_pengguna              INT          NOT NULL REFERENCES pengguna(id_pengguna) ON DELETE CASCADE,
  id_kategori              INT          NOT NULL REFERENCES kategori(id_kategori) ON DELETE CASCADE,
  judul                    VARCHAR(150) NOT NULL,
  deskripsi                TEXT,
  prioritas                VARCHAR(10)  NOT NULL DEFAULT 'Normal'
                           CHECK (prioritas IN ('Rendah', 'Normal', 'Tinggi')),
  level                    VARCHAR(10)
                           CHECK (level IN ('Mudah', 'Sedang', 'Sulit')), -- opsional
  deadline                 DATE         NOT NULL,
  status                   VARCHAR(10)  NOT NULL DEFAULT 'Belum'
                           CHECK (status IN ('Belum', 'Proses', 'Selesai')),
  selesai_pada             TIMESTAMPTZ,                  -- terisi saat status menjadi Selesai
  notifikasi_dibaca_tahap  VARCHAR(10)
                           CHECK (notifikasi_dibaca_tahap IN ('besok', 'hari_ini', 'terlambat')),
  notifikasi_dihapus_tahap VARCHAR(10)
                           CHECK (notifikasi_dihapus_tahap IN ('besok', 'hari_ini', 'terlambat')),
  dihapus_bersama_kategori BOOLEAN      NOT NULL DEFAULT FALSE, -- TRUE = ikut terhapus karena kategorinya dihapus
  dibuat_pada              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  diubah_pada              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  dihapus_pada             TIMESTAMPTZ                   -- NULL = aktif, terisi = ada di sampah
);

-- Tabel 5: saran dan rekomendasi dari user untuk pengembangan website
CREATE TABLE saran (
  id_saran    SERIAL       PRIMARY KEY,
  id_pengguna INT          REFERENCES pengguna(id_pengguna) ON DELETE SET NULL,
  jenis       VARCHAR(15)  NOT NULL
              CHECK (jenis IN ('Fitur', 'Bug', 'Tampilan', 'Lainnya')),
  judul       VARCHAR(100) NOT NULL,
  isi         TEXT         NOT NULL,
  menarik     BOOLEAN      NOT NULL DEFAULT FALSE,      -- ditandai admin
  dibuat_pada TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
