-- ============================================================
-- WorkLog - Data Seed Demonstrasi
-- PostgreSQL
--
-- Prasyarat:
--   1. Jalankan schema-worklog.sql pada database kosong.
--   2. Jalankan file ini SATU KALI pada database tersebut.
--
-- Akun demo (semua memakai password yang sama):
--   Admin : admin.worklog@gmail.com
--   User  : rayyan.demo@gmail.com
--   User  : alya.demo@gmail.com
--   User  : bima.demo@gmail.com (akun nonaktif)
--   User  : dika.demo@gmail.com
--   Password seluruh akun: WorkLog123!
--
-- Hash password dibuat dengan bcrypt cost 10.
-- Tanggal deadline memakai CURRENT_DATE setelah timezone sesi
-- diatur ke Asia/Makassar, sehingga skenario notifikasi selalu
-- mengikuti tanggal ketika seed dijalankan.
-- ============================================================


SET TIME ZONE 'Asia/Makassar';

-- Satu transaksi: NOW() seragam dan batal semua jika ada yang gagal.
BEGIN;


-- ------------------------------------------------------------
-- 1. PENGGUNA
-- ------------------------------------------------------------
INSERT INTO pengguna
  (id_pengguna, nama,                    email,                      kata_sandi_hash,                                                peran,        aktif, login_terakhir,                dibuat_pada                )
VALUES
  (1,           'Administrator WorkLog', 'admin.worklog@gmail.com',  '$2b$10$HaCnli6jnaespyeZUmUPdOYPhH8pOUb9dvMwwU8/zUkcp4wYgpvs.', 'superadmin', TRUE,  NOW() - INTERVAL '20 minutes', NOW() - INTERVAL '120 days'),
  (6,           'Admin WorkLog',         'admin2.worklog@gmail.com', '$2b$10$HaCnli6jnaespyeZUmUPdOYPhH8pOUb9dvMwwU8/zUkcp4wYgpvs.', 'admin',      TRUE,  NOW() - INTERVAL '3 days',     NOW() - INTERVAL '60 days' ),
  (2,           'Rayyan Pratama',        'rayyan.demo@gmail.com',    '$2b$10$HaCnli6jnaespyeZUmUPdOYPhH8pOUb9dvMwwU8/zUkcp4wYgpvs.', 'user',       TRUE,  NOW() - INTERVAL '2 hours',    NOW() - INTERVAL '75 days' ),
  (3,           'Alya Putri',            'alya.demo@gmail.com',      '$2b$10$HaCnli6jnaespyeZUmUPdOYPhH8pOUb9dvMwwU8/zUkcp4wYgpvs.', 'user',       TRUE,  NOW() - INTERVAL '1 day',      NOW() - INTERVAL '48 days' ),
  (4,           'Bima Saputra',          'bima.demo@gmail.com',      '$2b$10$HaCnli6jnaespyeZUmUPdOYPhH8pOUb9dvMwwU8/zUkcp4wYgpvs.', 'user',       FALSE, NOW() - INTERVAL '35 days',    NOW() - INTERVAL '90 days' ),
  (5,           'Dika Ramadhan',         'dika.demo@gmail.com',      '$2b$10$HaCnli6jnaespyeZUmUPdOYPhH8pOUb9dvMwwU8/zUkcp4wYgpvs.', 'user',       TRUE,  NOW() - INTERVAL '6 days',     NOW() - INTERVAL '18 days' );


-- ------------------------------------------------------------
-- 2. FOLDER
-- 10 folder per user. Sebagian disematkan.
-- ------------------------------------------------------------
INSERT INTO folder
  (id_folder, id_pengguna, nama,                disematkan, dibuat_pada,                diubah_pada               )
VALUES
  -- User 2
  (1,         2,           'Kuliah',            TRUE,       NOW() - INTERVAL '73 days', NOW() - INTERVAL '73 days'),
  (2,         2,           'Karier',            TRUE,       NOW() - INTERVAL '73 days', NOW() - INTERVAL '73 days'),
  (3,         2,           'Organisasi Kampus', FALSE,      NOW() - INTERVAL '73 days', NOW() - INTERVAL '73 days'),
  (4,         2,           'Magang',            FALSE,      NOW() - INTERVAL '73 days', NOW() - INTERVAL '73 days'),
  (5,         2,           'Freelance',         TRUE,       NOW() - INTERVAL '73 days', NOW() - INTERVAL '73 days'),
  (6,         2,           'Pribadi',           FALSE,      NOW() - INTERVAL '73 days', NOW() - INTERVAL '73 days'),
  (7,         2,           'Proyek',            FALSE,      NOW() - INTERVAL '73 days', NOW() - INTERVAL '73 days'),
  (8,         2,           'Sertifikasi',       FALSE,      NOW() - INTERVAL '73 days', NOW() - INTERVAL '73 days'),
  (9,         2,           'Lomba',             FALSE,      NOW() - INTERVAL '73 days', NOW() - INTERVAL '73 days'),
  (10,        2,           'Arsip',             FALSE,      NOW() - INTERVAL '73 days', NOW() - INTERVAL '73 days'),

  -- User 3
  (11,        3,           'Kuliah',            TRUE,       NOW() - INTERVAL '46 days', NOW() - INTERVAL '46 days'),
  (12,        3,           'Karier',            FALSE,      NOW() - INTERVAL '46 days', NOW() - INTERVAL '46 days'),
  (13,        3,           'Organisasi Kampus', TRUE,       NOW() - INTERVAL '46 days', NOW() - INTERVAL '46 days'),
  (14,        3,           'Magang',            FALSE,      NOW() - INTERVAL '46 days', NOW() - INTERVAL '46 days'),
  (15,        3,           'Freelance',         FALSE,      NOW() - INTERVAL '46 days', NOW() - INTERVAL '46 days'),
  (16,        3,           'Pribadi',           FALSE,      NOW() - INTERVAL '46 days', NOW() - INTERVAL '46 days'),
  (17,        3,           'Riset',             FALSE,      NOW() - INTERVAL '46 days', NOW() - INTERVAL '46 days'),
  (18,        3,           'Kepanitiaan',       TRUE,       NOW() - INTERVAL '46 days', NOW() - INTERVAL '46 days'),
  (19,        3,           'Beasiswa',          FALSE,      NOW() - INTERVAL '46 days', NOW() - INTERVAL '46 days'),
  (20,        3,           'Kesehatan',         FALSE,      NOW() - INTERVAL '46 days', NOW() - INTERVAL '46 days'),

  -- User 4
  (21,        4,           'Kuliah',            TRUE,       NOW() - INTERVAL '85 days', NOW() - INTERVAL '85 days'),
  (22,        4,           'Karier',            FALSE,      NOW() - INTERVAL '85 days', NOW() - INTERVAL '85 days'),
  (23,        4,           'Organisasi Kampus', FALSE,      NOW() - INTERVAL '85 days', NOW() - INTERVAL '85 days'),
  (24,        4,           'Magang',            FALSE,      NOW() - INTERVAL '85 days', NOW() - INTERVAL '85 days'),
  (25,        4,           'Freelance',         FALSE,      NOW() - INTERVAL '85 days', NOW() - INTERVAL '85 days'),
  (26,        4,           'Pribadi',           TRUE,       NOW() - INTERVAL '85 days', NOW() - INTERVAL '85 days'),
  (27,        4,           'Keluarga',          FALSE,      NOW() - INTERVAL '85 days', NOW() - INTERVAL '85 days'),
  (28,        4,           'Olahraga',          FALSE,      NOW() - INTERVAL '85 days', NOW() - INTERVAL '85 days'),
  (29,        4,           'Belajar Bahasa',    FALSE,      NOW() - INTERVAL '85 days', NOW() - INTERVAL '85 days'),
  (30,        4,           'Keuangan',          FALSE,      NOW() - INTERVAL '85 days', NOW() - INTERVAL '85 days'),

  -- User 5
  (31,        5,           'Kuliah',            FALSE,      NOW() - INTERVAL '17 days', NOW() - INTERVAL '17 days'),
  (32,        5,           'Karier',            TRUE,       NOW() - INTERVAL '17 days', NOW() - INTERVAL '17 days'),
  (33,        5,           'Organisasi Kampus', FALSE,      NOW() - INTERVAL '17 days', NOW() - INTERVAL '17 days'),
  (34,        5,           'Magang',            TRUE,       NOW() - INTERVAL '17 days', NOW() - INTERVAL '17 days'),
  (35,        5,           'Freelance',         FALSE,      NOW() - INTERVAL '17 days', NOW() - INTERVAL '17 days'),
  (36,        5,           'Pribadi',           FALSE,      NOW() - INTERVAL '17 days', NOW() - INTERVAL '17 days'),
  (37,        5,           'Pelatihan',         FALSE,      NOW() - INTERVAL '17 days', NOW() - INTERVAL '17 days'),
  (38,        5,           'Rumah',             FALSE,      NOW() - INTERVAL '17 days', NOW() - INTERVAL '17 days'),
  (39,        5,           'Keuangan',          FALSE,      NOW() - INTERVAL '17 days', NOW() - INTERVAL '17 days'),
  (40,        5,           'Komunitas',         FALSE,      NOW() - INTERVAL '17 days', NOW() - INTERVAL '17 days');


-- ------------------------------------------------------------
-- 3. KATEGORI
-- id_folder NULL = tanpa folder. nama_folder_asal hanya terisi
-- pada kategori di sampah yang sebelumnya berada dalam folder.
-- ------------------------------------------------------------
INSERT INTO kategori
  (id_kategori, id_pengguna, nama,                   deskripsi,                                                    warna,     dibuat_pada,                diubah_pada,                dihapus_pada,               id_folder, nama_folder_asal   )
VALUES
  -- User 2: aktif (12 tanpa folder, 14 kosong, 24 senama dengan 3 tetapi beda warna).
  (1,           2,           'Kuliah Semester 5',    'Tugas perkuliahan dan kegiatan akademik.',                   '#1E3A8A', NOW() - INTERVAL '70 days', NOW() - INTERVAL '2 days',  NULL,                       1,         NULL               ),
  (2,           2,           'Proyek WorkLog',       'Pengembangan website dan persiapan demonstrasi.',            '#006766', NOW() - INTERVAL '55 days', NOW() - INTERVAL '1 day',   NULL,                       7,         NULL               ),
  (3,           2,           'Pekerjaan Freelance',  'Pekerjaan desain dan pengembangan untuk klien.',             '#EAB308', NOW() - INTERVAL '42 days', NOW() - INTERVAL '3 days',  NULL,                       5,         NULL               ),
  (4,           2,           'Pribadi',              'Agenda dan kebutuhan pribadi.',                              '#EC4899', NOW() - INTERVAL '35 days', NOW() - INTERVAL '5 days',  NULL,                       6,         NULL               ),
  (5,           2,           'Persiapan Portofolio', 'Kumpulan pekerjaan untuk portofolio.',                       '#A78BFA', NOW() - INTERVAL '30 days', NOW() - INTERVAL '30 days', NULL,                       2,         NULL               ),
  (12,          2,           'Belajar Mandiri',      'Materi yang dipelajari di luar perkuliahan.',                '#3B82F6', NOW() - INTERVAL '26 days', NOW() - INTERVAL '2 days',  NULL,                       NULL,      NULL               ),
  (13,          2,           'Panitia Seminar',      'Persiapan seminar himpunan mahasiswa.',                      '#15803D', NOW() - INTERVAL '40 days', NOW() - INTERVAL '13 days', NULL,                       3,         NULL               ),
  (14,          2,           'Persiapan Magang',     'Berkas dan agenda pendaftaran magang.',                      '#7E22CE', NOW() - INTERVAL '4 days',  NOW() - INTERVAL '4 days',  NULL,                       4,         NULL               ),
  (24,          2,           'Pekerjaan Freelance',  NULL,                                                         '#2DD4BF', NOW() - INTERVAL '15 days', NOW() - INTERVAL '2 days',  NULL,                       4,         NULL               ),

  -- User 2: sampah, dihapus sendiri. ID 7: nama sama dengan ID 4 tetapi warna beda, jadi dipulihkan biasa.
  (6,           2,           'Proyek Lama',          'Kategori arsip untuk menguji restore kategori.',             '#64748B', NOW() - INTERVAL '28 days', NOW() - INTERVAL '8 days',  NOW() - INTERVAL '8 days',  7,         'Proyek'           ),
  (7,           2,           'Pribadi',              'Kategori terhapus untuk menguji konflik nama saat restore.', '#DC2626', NOW() - INTERVAL '24 days', NOW() - INTERVAL '6 days',  NOW() - INTERVAL '6 days',  6,         'Pribadi'          ),

  -- User 2: sampah, nama dan warna sama dengan ID 2, jadi tombolnya "Gabungkan".
  (23,          2,           'Proyek WorkLog',       'Versi awal kategori proyek.',                                '#006766', NOW() - INTERVAL '62 days', NOW() - INTERVAL '56 days', NOW() - INTERVAL '56 days', 7,         'Proyek'           ),

  -- User 2: sampah karena folder "Semester Lalu" dihapus.
  (15,          2,           'Tugas Semester 4',     'Tugas perkuliahan semester sebelumnya.',                     '#64748B', NOW() - INTERVAL '65 days', NOW() - INTERVAL '12 days', NOW() - INTERVAL '12 days', NULL,      'Semester Lalu'    ),
  (16,          2,           'Praktikum Semester 4', 'Laporan praktikum semester sebelumnya.',                     '#78350F', NOW() - INTERVAL '63 days', NOW() - INTERVAL '12 days', NOW() - INTERVAL '12 days', NULL,      'Semester Lalu'    ),

  -- User 2: sampah tanpa folder asal.
  (25,          2,           'Rencana Liburan',      'Rencana perjalanan yang dibatalkan.',                        '#84CC16', NOW() - INTERVAL '20 days', NOW() - INTERVAL '5 days',  NOW() - INTERVAL '5 days',  NULL,      NULL               ),

  -- User 3: aktif (17 tanpa folder).
  (8,           3,           'Perkuliahan',          'Tugas kuliah Alya.',                                         '#3B82F6', NOW() - INTERVAL '45 days', NOW() - INTERVAL '1 day',   NULL,                       11,        NULL               ),
  (9,           3,           'Organisasi',           'Agenda organisasi kampus.',                                  '#15803D', NOW() - INTERVAL '32 days', NOW() - INTERVAL '4 days',  NULL,                       13,        NULL               ),
  (17,          3,           'Catatan Harian',       'Agenda ringan sehari-hari.',                                 '#EC4899', NOW() - INTERVAL '22 days', NOW() - INTERVAL '1 day',   NULL,                       NULL,      NULL               ),
  (18,          3,           'Persiapan Beasiswa',   'Dokumen dan jadwal pendaftaran beasiswa.',                   '#A78BFA', NOW() - INTERVAL '19 days', NOW() - INTERVAL '1 day',   NULL,                       19,        NULL               ),

  -- User 3: sampah (19 karena folder "Kegiatan Lama" dihapus).
  (11,          3,           'Arsip Organisasi',     'Kategori sampah milik Alya.',                                '#64748B', NOW() - INTERVAL '20 days', NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days', 13,        'Organisasi Kampus'),
  (19,          3,           'Panitia Dies Natalis', 'Persiapan acara dies natalis.',                              '#DC2626', NOW() - INTERVAL '30 days', NOW() - INTERVAL '9 days',  NOW() - INTERVAL '9 days',  NULL,      'Kegiatan Lama'    ),

  -- User 5: aktif (20 tanpa folder, 21 belum punya tugas).
  (10,          5,           'Pekerjaan',            'Task pekerjaan Dika.',                                       '#F97316', NOW() - INTERVAL '15 days', NOW() - INTERVAL '2 days',  NULL,                       32,        NULL               ),
  (20,          5,           'Urusan Pribadi',       'Keperluan di luar pekerjaan.',                               '#2DD4BF', NOW() - INTERVAL '12 days', NOW() - INTERVAL '1 day',   NULL,                       NULL,      NULL               ),
  (21,          5,           'Pelatihan Kerja',      'Jadwal dan materi pelatihan.',                               '#EAB308', NOW() - INTERVAL '3 days',  NOW() - INTERVAL '3 days',  NULL,                       37,        NULL               ),

  -- User 5: sampah karena folder "Proyek Kontrak" dihapus.
  (22,          5,           'Kontrak Klien Lama',   'Pekerjaan dari kontrak yang sudah berakhir.',                '#64748B', NOW() - INTERVAL '14 days', NOW() - INTERVAL '5 days',  NOW() - INTERVAL '5 days',  NULL,      'Proyek Kontrak'   );


-- ------------------------------------------------------------
-- 4. TUGAS
-- Status, level, dan deadline bervariasi untuk notifikasi
-- dan grafik selesai per minggu.
-- ------------------------------------------------------------
INSERT INTO tugas
  (id_tugas, id_pengguna, id_kategori, judul,                                         deskripsi,                                                                      prioritas, level,    deadline,          status,    selesai_pada,               notifikasi_dibaca_tahap, notifikasi_dihapus_tahap, dihapus_bersama_kategori, dibuat_pada,                diubah_pada,                dihapus_pada              )
VALUES
  -- User 2: Kuliah Semester 5
  (1,        2,           1,           'Menyelesaikan laporan praktikum basis data',  'Merapikan hasil praktikum, query SQL, tangkapan layar, dan kesimpulan.',       'Normal', 'Sulit',  CURRENT_DATE + 2,  'Proses',  NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '12 days', NOW() - INTERVAL '1 day',   NULL                      ),
  (2,        2,           1,           'Membaca materi normalisasi database',         'Mempelajari 1NF, 2NF, 3NF, dan contoh penerapannya.',                          'Rendah', 'Sedang', CURRENT_DATE + 1,  'Belum',   NULL,                       'besok',                 NULL, FALSE,                    NOW() - INTERVAL '8 days',  NOW() - INTERVAL '3 days',  NULL                      ),
  (3,        2,           1,           'Mengumpulkan tugas analisis sistem',          'Mengunggah dokumen analisis sistem sebelum batas pengumpulan.',                'Normal', 'Sulit',  CURRENT_DATE,      'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '10 days', NOW() - INTERVAL '2 days',  NULL                      ),
  (4,        2,           1,           'Meringkas materi manajemen proyek',           'Membuat ringkasan materi untuk persiapan diskusi.',                            'Tinggi', 'Mudah',  CURRENT_DATE - 3,  'Belum',   NULL,                       'terlambat',             NULL, FALSE,                    NOW() - INTERVAL '14 days', NOW() - INTERVAL '2 days',  NULL                      ),
  (5,        2,           1,           'Membuat ERD sistem informasi',                'Menyusun entitas, atribut, primary key, foreign key, dan kardinalitas.',       'Normal', 'Sedang', CURRENT_DATE - 1,  'Proses',  NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '9 days',  NOW() - INTERVAL '1 day',   NULL                      ),
  (6,        2,           1,           'Mengerjakan latihan query JOIN',              'Latihan INNER JOIN, LEFT JOIN, dan penggabungan beberapa tabel.',              'Rendah', 'Sedang', CURRENT_DATE - 12, 'Selesai', NOW() - INTERVAL '10 days', NULL,                    NULL, FALSE,                    NOW() - INTERVAL '24 days', NOW() - INTERVAL '10 days', NULL                      ),
  (7,        2,           1,           'Membaca referensi rekayasa perangkat lunak',  'Membaca satu bab referensi dan mencatat poin penting.',                        'Normal', NULL,     CURRENT_DATE + 8,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '6 days',  NOW() - INTERVAL '6 days',  NULL                      ),
  (8,        2,           1,           'Menyusun presentasi mata kuliah',             'Menyusun slide dan membagi materi presentasi.',                                'Tinggi', 'Sedang', CURRENT_DATE - 20, 'Selesai', NOW() - INTERVAL '18 days', NULL,                    NULL, FALSE,                    NOW() - INTERVAL '32 days', NOW() - INTERVAL '18 days', NULL                      ),
  (9,        2,           1,           'Mengikuti kuis pemrograman',                  'Menyelesaikan kuis mingguan pemrograman.',                                     'Normal', 'Mudah',  CURRENT_DATE - 31, 'Selesai', NOW() - INTERVAL '29 days', NULL,                    NULL, FALSE,                    NOW() - INTERVAL '40 days', NOW() - INTERVAL '29 days', NULL                      ),
  (60,       2,           1,           'Menyusun rencana studi semester',             'Memilih mata kuliah dan mengatur jadwal.',                                     'Tinggi', 'Mudah',  CURRENT_DATE - 36, 'Selesai', NOW() - INTERVAL '37 days', NULL,                    NULL, FALSE,                    NOW() - INTERVAL '48 days', NOW() - INTERVAL '37 days', NULL                      ),
  (62,       2,           1,           'Mendaftar ulang perkuliahan',                 'Melengkapi berkas pendaftaran ulang.',                                         'Rendah', 'Mudah',  CURRENT_DATE - 50, 'Selesai', NOW() - INTERVAL '51 days', NULL,                    NULL, FALSE,                    NOW() - INTERVAL '60 days', NOW() - INTERVAL '51 days', NULL                      ),

  -- User 2: Proyek WorkLog
  (10,       2,           2,           'Menguji fitur pemindahan tugas massal',       'Pastikan semua tugas berpindah atau seluruh transaksi dibatalkan jika gagal.', 'Rendah', 'Sulit',  CURRENT_DATE + 4,  'Proses',  NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '7 days',  NOW() - INTERVAL '1 day',   NULL                      ),
  (11,       2,           2,           'Memeriksa tampilan dashboard',                'Memeriksa kartu statistik, grafik, dan daftar deadline terdekat.',             'Normal', 'Sedang', CURRENT_DATE + 3,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '5 days',  NOW() - INTERVAL '2 days',  NULL                      ),
  (12,       2,           2,           'Menguji notifikasi deadline',                 'Memastikan tahap besok, hari ini, dan terlambat berubah sesuai tanggal WITA.', 'Tinggi', 'Sulit',  CURRENT_DATE,      'Proses',  NULL,                       'hari_ini',              NULL, FALSE,                    NOW() - INTERVAL '4 days',  NOW() - INTERVAL '1 day',   NULL                      ),
  (13,       2,           2,           'Membuat dokumentasi instalasi',               'Menulis langkah konfigurasi environment dan menjalankan proyek lokal.',        'Normal', 'Mudah',  CURRENT_DATE - 5,  'Selesai', NOW() - INTERVAL '4 days',  NULL,                    NULL, FALSE,                    NOW() - INTERVAL '12 days', NOW() - INTERVAL '4 days',  NULL                      ),
  (14,       2,           2,           'Menguji restore kategori dan tugas',          'Menguji restore kategori beserta tugas yang ikut terhapus.',                   'Rendah', 'Sulit',  CURRENT_DATE + 6,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '3 days',  NOW() - INTERVAL '3 days',  NULL                      ),
  (15,       2,           2,           'Merapikan komponen navigasi',                 'Memastikan navigasi konsisten di halaman user dan halaman admin.',             'Normal', NULL,     CURRENT_DATE - 9,  'Selesai', NOW() - INTERVAL '7 days',  NULL,                    NULL, FALSE,                    NOW() - INTERVAL '16 days', NOW() - INTERVAL '7 days',  NULL                      ),
  (61,       2,           2,           'Menyusun jadwal proyek',                      'Membagi pekerjaan per tahap pembangunan.',                                     'Normal', 'Sedang', CURRENT_DATE - 43, 'Selesai', NOW() - INTERVAL '44 days', NULL,                    NULL, FALSE,                    NOW() - INTERVAL '53 days', NOW() - INTERVAL '44 days', NULL                      ),

  -- User 2: Pekerjaan Freelance
  (16,       2,           3,           'Membuat wireframe halaman klien',             'Menyusun wireframe halaman utama dan halaman detail layanan.',                 'Tinggi', 'Sedang', CURRENT_DATE + 1,  'Proses',  NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '6 days',  NOW() - INTERVAL '1 day',   NULL                      ),
  (17,       2,           3,           'Merevisi desain landing page',                'Menerapkan masukan klien pada bagian hero dan daftar layanan.',                'Normal', 'Sulit',  CURRENT_DATE - 2,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '11 days', NOW() - INTERVAL '2 days',  NULL                      ),
  (18,       2,           3,           'Mengirim invoice pekerjaan',                  'Mengirim rincian biaya pekerjaan kepada klien.',                               'Rendah', 'Mudah',  CURRENT_DATE - 15, 'Selesai', NOW() - INTERVAL '14 days', NULL,                    NULL, FALSE,                    NOW() - INTERVAL '22 days', NOW() - INTERVAL '14 days', NULL                      ),
  (19,       2,           3,           'Menyiapkan aset ilustrasi',                   'Mengumpulkan aset ilustrasi dan ikon untuk proyek.',                           'Normal', NULL,     CURRENT_DATE + 10, 'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '2 days',  NOW() - INTERVAL '2 days',  NULL                      ),

  -- User 2: Pribadi
  (20,       2,           4,           'Menyusun jadwal kegiatan mingguan',           'Mengatur waktu belajar, pekerjaan, dan waktu istirahat.',                      'Tinggi', 'Mudah',  CURRENT_DATE + 5,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '3 days',  NOW() - INTERVAL '1 day',   NULL                      ),
  (21,       2,           4,           'Memperbarui CV',                              'Memperbarui pengalaman proyek dan keterampilan.',                              'Normal', 'Sedang', CURRENT_DATE - 7,  'Selesai', NOW() - INTERVAL '6 days',  NULL,                    NULL, FALSE,                    NOW() - INTERVAL '18 days', NOW() - INTERVAL '6 days',  NULL                      ),
  (22,       2,           4,           'Membayar tagihan bulanan',                    'Memeriksa dan menyelesaikan tagihan rutin.',                                   'Rendah', 'Mudah',  CURRENT_DATE,      'Belum',   NULL,                       'hari_ini',              NULL, FALSE,                    NOW() - INTERVAL '2 days',  NOW() - INTERVAL '1 day',   NULL                      ),

  -- User 2: Persiapan Portofolio (semua selesai)
  (23,       2,           5,           'Menyelesaikan halaman profil portofolio',     'Halaman profil sudah selesai dibuat dan siap ditinjau.',                       'Normal', 'Sedang', CURRENT_DATE - 11, 'Selesai', NOW() - INTERVAL '9 days',  NULL,                    NULL, FALSE,                    NOW() - INTERVAL '20 days', NOW() - INTERVAL '9 days',  NULL                      ),

  -- User 2: Belajar Mandiri
  (36,       2,           12,          'Mempelajari dasar Docker',                    'Mencoba image, container, dan volume.',                                        'Tinggi', 'Sedang', CURRENT_DATE + 7,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '5 days',  NOW() - INTERVAL '5 days',  NULL                      ),
  (37,       2,           12,          'Mengikuti tutorial Git branching',            'Latihan branch, merge, dan penyelesaian konflik.',                             'Normal', NULL,     CURRENT_DATE + 1,  'Proses',  NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '6 days',  NOW() - INTERVAL '2 days',  NULL                      ),
  (38,       2,           12,          'Membaca dokumentasi PostgreSQL',              'Mempelajari constraint dan transaksi.',                                        'Rendah', 'Mudah',  CURRENT_DATE - 1,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '9 days',  NOW() - INTERVAL '2 days',  NULL                      ),

  -- User 2: Panitia Seminar (semua selesai)
  (39,       2,           13,          'Menyusun rundown seminar',                    'Menentukan urutan acara dan penanggung jawab.',                                'Normal', 'Sedang', CURRENT_DATE - 22, 'Selesai', NOW() - INTERVAL '23 days', NULL,                    NULL, FALSE,                    NOW() - INTERVAL '35 days', NOW() - INTERVAL '23 days', NULL                      ),
  (40,       2,           13,          'Mengirim undangan pemateri',                  'Mengirim surat undangan kepada pemateri.',                                     'Tinggi', 'Mudah',  CURRENT_DATE - 14, 'Selesai', NOW() - INTERVAL '13 days', NULL,                    NULL, FALSE,                    NOW() - INTERVAL '30 days', NOW() - INTERVAL '13 days', NULL                      ),

  -- User 2: Pekerjaan Freelance (Magang)
  (65,       2,           24,          'Menghubungi klien baru',                      NULL,                                                                           'Normal', 'Sedang', CURRENT_DATE + 9,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '4 days',  NOW() - INTERVAL '2 days',  NULL                      ),

  -- User 2: dihapus sendiri, kategori masih aktif
  (27,       2,           4,           'Mencatat ide kegiatan akhir pekan',           'Tugas dihapus secara mandiri, bukan karena kategori dihapus.',                 'Normal', 'Mudah',  CURRENT_DATE + 3,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '9 days',  NOW() - INTERVAL '2 days',  NOW() - INTERVAL '2 days' ),
  (44,       2,           1,           'Menyalin jadwal kuliah lama',                 'Jadwal sudah tidak dipakai.',                                                  'Tinggi', 'Mudah',  CURRENT_DATE - 16, 'Selesai', NOW() - INTERVAL '17 days', NULL,                    NULL, FALSE,                    NOW() - INTERVAL '25 days', NOW() - INTERVAL '5 days',  NOW() - INTERVAL '5 days' ),
  (45,       2,           2,           'Mencoba palet warna alternatif',              'Eksperimen warna yang batal dipakai.',                                         'Normal', NULL,     CURRENT_DATE + 7,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '6 days',  NOW() - INTERVAL '3 days',  NOW() - INTERVAL '3 days' ),
  (64,       2,           12,          'Menonton video tutorial lama',                'Materinya sudah usang.',                                                       'Tinggi', NULL,     CURRENT_DATE + 3,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '12 days', NOW() - INTERVAL '3 days',  NOW() - INTERVAL '3 days' ),

  -- User 2: dihapus sendiri, lalu kategorinya ikut dihapus
  (63,       2,           6,           'Menghapus berkas rancangan lama',             'Dihapus sendiri sebelum kategorinya dihapus.',                                 'Normal', 'Mudah',  CURRENT_DATE - 6,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '20 days', NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days'),

  -- User 2: ikut terhapus bersama kategori
  (24,       2,           6,           'Merapikan catatan proyek lama',               'Data tugas ini ikut terhapus ketika kategori Proyek Lama dihapus.',            'Tinggi', 'Mudah',  CURRENT_DATE + 2,  'Belum',   NULL,                       NULL,                    NULL, TRUE,                     NOW() - INTERVAL '18 days', NOW() - INTERVAL '8 days',  NOW() - INTERVAL '8 days' ),
  (25,       2,           6,           'Mengarsipkan dokumen proyek lama',            'Tugas kedua dalam kategori yang sama untuk menguji restore sebagian.',         'Normal', 'Sedang', CURRENT_DATE - 4,  'Proses',  NULL,                       NULL,                    NULL, TRUE,                     NOW() - INTERVAL '16 days', NOW() - INTERVAL '8 days',  NOW() - INTERVAL '8 days' ),
  (26,       2,           7,           'Menyimpan daftar kebutuhan pribadi',          'Tugas ini berada di kategori terhapus bernama Pribadi.',                       'Rendah', NULL,     CURRENT_DATE + 9,  'Belum',   NULL,                       NULL,                    NULL, TRUE,                     NOW() - INTERVAL '14 days', NOW() - INTERVAL '6 days',  NOW() - INTERVAL '6 days' ),
  (41,       2,           15,          'Mengumpulkan laporan akhir semester',         'Laporan akhir mata kuliah semester 4.',                                        'Normal', 'Sulit',  CURRENT_DATE - 30, 'Selesai', NOW() - INTERVAL '31 days', NULL,                    NULL, TRUE,                     NOW() - INTERVAL '50 days', NOW() - INTERVAL '12 days', NOW() - INTERVAL '12 days'),
  (42,       2,           15,          'Melengkapi catatan struktur data',            'Merapikan catatan stack, queue, dan tree.',                                    'Rendah', 'Sedang', CURRENT_DATE - 13, 'Belum',   NULL,                       NULL,                    NULL, TRUE,                     NOW() - INTERVAL '45 days', NOW() - INTERVAL '12 days', NOW() - INTERVAL '12 days'),
  (43,       2,           16,          'Merevisi laporan praktikum jaringan',         'Memperbaiki bagian analisis hasil.',                                           'Normal', NULL,     CURRENT_DATE - 10, 'Proses',  NULL,                       NULL,                    NULL, TRUE,                     NOW() - INTERVAL '40 days', NOW() - INTERVAL '12 days', NOW() - INTERVAL '12 days'),
  (59,       2,           23,          'Membuat sketsa awal tampilan',                'Sketsa kasar halaman utama WorkLog.',                                          'Normal', 'Mudah',  CURRENT_DATE - 50, 'Belum',   NULL,                       NULL,                    NULL, TRUE,                     NOW() - INTERVAL '60 days', NOW() - INTERVAL '56 days', NOW() - INTERVAL '56 days'),
  (66,       2,           25,          'Memesan tiket perjalanan',                    'Membandingkan harga tiket.',                                                   'Rendah', NULL,     CURRENT_DATE + 14, 'Belum',   NULL,                       NULL,                    NULL, TRUE,                     NOW() - INTERVAL '18 days', NOW() - INTERVAL '5 days',  NOW() - INTERVAL '5 days' ),

  -- User 3: aktif
  (28,       3,           8,           'Menyusun makalah pengantar sistem informasi', 'Membuat kerangka makalah dan mengumpulkan referensi.',                         'Tinggi', 'Sulit',  CURRENT_DATE + 2,  'Proses',  NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '8 days',  NOW() - INTERVAL '1 day',   NULL                      ),
  (29,       3,           8,           'Membaca materi sistem basis data',            'Membaca materi dan membuat catatan ringkas.',                                  'Normal', 'Mudah',  CURRENT_DATE - 1,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '5 days',  NOW() - INTERVAL '1 day',   NULL                      ),
  (30,       3,           9,           'Menyiapkan rapat organisasi',                 'Menyusun agenda rapat dan daftar kebutuhan.',                                  'Rendah', 'Sedang', CURRENT_DATE + 5,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '4 days',  NOW() - INTERVAL '2 days',  NULL                      ),
  (31,       3,           9,           'Membuat notulen rapat sebelumnya',            'Merapikan hasil rapat untuk dibagikan ke anggota.',                            'Normal', 'Mudah',  CURRENT_DATE - 8,  'Selesai', NOW() - INTERVAL '6 days',  NULL,                    NULL, FALSE,                    NOW() - INTERVAL '16 days', NOW() - INTERVAL '6 days',  NULL                      ),
  (46,       3,           17,          'Membeli perlengkapan kuliah',                 'Membeli buku catatan dan alat tulis.',                                         'Rendah', 'Mudah',  CURRENT_DATE,      'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '3 days',  NOW() - INTERVAL '1 day',   NULL                      ),
  (47,       3,           17,          'Merapikan folder unduhan',                    'Menghapus berkas ganda di laptop.',                                            'Normal', NULL,     CURRENT_DATE + 7,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '2 days',  NOW() - INTERVAL '2 days',  NULL                      ),
  (48,       3,           18,          'Menulis esai motivasi',                       'Menyusun draf esai untuk pendaftaran.',                                        'Tinggi', 'Sulit',  CURRENT_DATE + 7,  'Proses',  NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '10 days', NOW() - INTERVAL '1 day',   NULL                      ),
  (49,       3,           18,          'Meminta surat rekomendasi',                   'Menghubungi dosen pembimbing akademik.',                                       'Normal', 'Sedang', CURRENT_DATE - 4,  'Selesai', NOW() - INTERVAL '5 days',  NULL,                    NULL, FALSE,                    NOW() - INTERVAL '15 days', NOW() - INTERVAL '5 days',  NULL                      ),
  (50,       3,           18,          'Melegalisir transkrip nilai',                 'Mengurus legalisir di bagian akademik.',                                       'Rendah', 'Mudah',  CURRENT_DATE + 1,  'Belum',   NULL,                       'besok',                 NULL, FALSE,                    NOW() - INTERVAL '7 days',  NOW() - INTERVAL '1 day',   NULL                      ),

  -- User 3: dihapus sendiri, kategori masih aktif
  (51,       3,           8,           'Mencetak ulang materi lama',                  'Materi sudah tersedia dalam bentuk digital.',                                  'Normal', 'Mudah',  CURRENT_DATE + 4,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '8 days',  NOW() - INTERVAL '4 days',  NOW() - INTERVAL '4 days' ),

  -- User 3: ikut terhapus bersama kategori
  (32,       3,           11,          'Mengarsipkan dokumen organisasi',             'Tugas sampah milik Alya untuk menguji pemisahan data per pengguna.',           'Tinggi', 'Sedang', CURRENT_DATE + 4,  'Belum',   NULL,                       NULL,                    NULL, TRUE,                     NOW() - INTERVAL '15 days', NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days'),
  (52,       3,           19,          'Menghubungi calon sponsor',                   'Mengirim proposal kepada calon sponsor.',                                      'Tinggi', 'Sulit',  CURRENT_DATE - 5,  'Proses',  NULL,                       NULL,                    NULL, TRUE,                     NOW() - INTERVAL '25 days', NOW() - INTERVAL '9 days',  NOW() - INTERVAL '9 days' ),
  (53,       3,           19,          'Memesan konsumsi acara',                      'Mencari vendor konsumsi.',                                                     'Normal', 'Sedang', CURRENT_DATE - 3,  'Belum',   NULL,                       NULL,                    NULL, TRUE,                     NOW() - INTERVAL '20 days', NOW() - INTERVAL '9 days',  NOW() - INTERVAL '9 days' ),

  -- User 5: aktif
  (33,       5,           10,          'Menyelesaikan rancangan laporan bulanan',     'Menyusun ringkasan pekerjaan bulan berjalan.',                                 'Normal', 'Sedang', CURRENT_DATE + 1,  'Proses',  NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '7 days',  NOW() - INTERVAL '1 day',   NULL                      ),
  (34,       5,           10,          'Mengirim hasil pekerjaan kepada supervisor',  'Memeriksa hasil akhir sebelum dikirim.',                                       'Rendah', 'Sulit',  CURRENT_DATE - 2,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '6 days',  NOW() - INTERVAL '2 days',  NULL                      ),
  (35,       5,           10,          'Mengikuti briefing tim',                      'Mengikuti briefing dan mencatat tindak lanjut.',                               'Normal', 'Mudah',  CURRENT_DATE - 10, 'Selesai', NOW() - INTERVAL '8 days',  NULL,                    NULL, FALSE,                    NOW() - INTERVAL '18 days', NOW() - INTERVAL '8 days',  NULL                      ),
  (54,       5,           20,          'Memperpanjang SIM',                           'Menyiapkan dokumen perpanjangan.',                                             'Rendah', NULL,     CURRENT_DATE + 7,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '8 days',  NOW() - INTERVAL '1 day',   NULL                      ),
  (55,       5,           20,          'Membayar iuran komunitas',                    'Iuran bulanan komunitas.',                                                     'Normal', 'Mudah',  CURRENT_DATE - 6,  'Selesai', NOW() - INTERVAL '6 days',  NULL,                    NULL, FALSE,                    NOW() - INTERVAL '10 days', NOW() - INTERVAL '6 days',  NULL                      ),

  -- User 5: dihapus sendiri, kategori masih aktif
  (56,       5,           10,          'Menyusun draf email lama',                    'Email sudah tidak perlu dikirim.',                                             'Tinggi', 'Mudah',  CURRENT_DATE + 2,  'Belum',   NULL,                       NULL,                    NULL, FALSE,                    NOW() - INTERVAL '5 days',  NOW() - INTERVAL '2 days',  NOW() - INTERVAL '2 days' ),

  -- User 5: ikut terhapus bersama kategori
  (57,       5,           22,          'Menyerahkan berkas akhir klien',              'Mengirim seluruh berkas hasil pekerjaan.',                                     'Normal', 'Sedang', CURRENT_DATE - 6,  'Selesai', NOW() - INTERVAL '7 days',  NULL,                    NULL, TRUE,                     NOW() - INTERVAL '13 days', NOW() - INTERVAL '5 days',  NOW() - INTERVAL '5 days' ),
  (58,       5,           22,          'Membuat rekap jam kerja',                     'Merekap jam kerja selama kontrak.',                                            'Rendah', 'Mudah',  CURRENT_DATE + 1,  'Belum',   NULL,                       NULL,                    NULL, TRUE,                     NOW() - INTERVAL '11 days', NOW() - INTERVAL '5 days',  NOW() - INTERVAL '5 days' );


-- ------------------------------------------------------------
-- 5. SARAN
-- Semua jenis, menarik TRUE/FALSE, dan satu saran anonim.
-- ------------------------------------------------------------
INSERT INTO saran
  (id_saran, id_pengguna, jenis,      judul,                                              isi,                                                                                                                                                menarik, dibuat_pada                  )
VALUES
  (1,        2,           'Fitur',    'Tambahkan filter berdasarkan level kesulitan',     'Akan membantu jika daftar tugas bisa difilter berdasarkan Mudah, Sedang, dan Sulit agar pengguna lebih mudah menentukan prioritas.',               TRUE,    NOW() - INTERVAL '12 days'   ),
  (2,        3,           'Tampilan', 'Informasi deadline dibuat lebih menonjol',         'Informasi deadline sebaiknya memiliki penanda visual yang mudah dibedakan, terutama untuk tugas yang sudah terlambat.',                            TRUE,    NOW() - INTERVAL '10 days'   ),
  (3,        2,           'Bug',      'Pencarian tidak menampilkan hasil yang sesuai',    'Saat mencari sebagian judul dengan huruf kapital, hasil terkadang tidak muncul. Mohon pastikan pencarian tidak membedakan huruf besar dan kecil.', FALSE,   NOW() - INTERVAL '8 days'    ),
  (4,        5,           'Fitur',    'Tambahkan pengurutan tugas berdasarkan prioritas', 'Pengurutan berdasarkan level kesulitan atau deadline akan membantu saat jumlah tugas sudah banyak.',                                               FALSE,   NOW() - INTERVAL '7 days'    ),
  (5,        3,           'Lainnya',  'Terima kasih untuk aplikasi WorkLog',              'Tampilan pencatatan tugas cukup mudah dipahami. Semoga pengembangan berikutnya berjalan lancar.',                                                  TRUE,    NOW() - INTERVAL '6 days'    ),
  (6,        2,           'Tampilan', 'Perbaiki tampilan tabel pada layar kecil',         'Pada layar ponsel, beberapa kolom tabel berpotensi terlalu rapat. Pertimbangkan tampilan kartu atau scroll horizontal.',                           FALSE,   NOW() - INTERVAL '4 days'    ),
  (7,        5,           'Bug',      'Status tugas belum langsung diperbarui',           'Setelah mengubah status tugas, pastikan ringkasan statistik ikut diperbarui tanpa perlu memuat ulang halaman secara manual.',                      FALSE,   NOW() - INTERVAL '3 days'    ),
  (8,        3,           'Fitur',    'Tambahkan ringkasan aktivitas mingguan',           'Ringkasan jumlah tugas yang diselesaikan setiap minggu akan membantu pengguna melihat perkembangan produktivitas.',                                TRUE,    NOW() - INTERVAL '2 days'    ),
  (9,        2,           'Lainnya',  'Saran untuk pengembangan berikutnya',              'Semoga WorkLog dapat dikembangkan dengan fitur profil pengguna dan pengaturan akun pada versi berikutnya.',                                        FALSE,   NOW() - INTERVAL '1 day'     ),
  (10,       NULL,        'Tampilan', 'Saran dari pengunjung',                            'Gunakan kontras warna yang cukup agar informasi status tetap mudah dibaca.',                                                                       FALSE,   NOW() - INTERVAL '5 hours'   ),
  (11,       4,           'Fitur',    'Tambahkan pengingat berulang',                     'Akan menarik jika tersedia tugas berulang untuk aktivitas rutin.',                                                                                 FALSE,   NOW() - INTERVAL '20 days'   ),
  (12,       2,           'Bug',      'Periksa kembali proses restore kategori',          'Pastikan restore kategori ditolak jika sudah ada kategori aktif dengan nama yang sama.',                                                           TRUE,    NOW() - INTERVAL '30 minutes');


-- ------------------------------------------------------------
-- 6. SINKRONISASI SEQUENCE SERIAL
-- Agar INSERT berikutnya tetap menghasilkan ID setelah ID eksplisit.
-- ------------------------------------------------------------
SELECT setval(pg_get_serial_sequence('pengguna', 'id_pengguna'),
              (SELECT MAX(id_pengguna) FROM pengguna), TRUE);
SELECT setval(pg_get_serial_sequence('folder', 'id_folder'),
              (SELECT MAX(id_folder) FROM folder), TRUE);
SELECT setval(pg_get_serial_sequence('kategori', 'id_kategori'),
              (SELECT MAX(id_kategori) FROM kategori), TRUE);
SELECT setval(pg_get_serial_sequence('tugas', 'id_tugas'),
              (SELECT MAX(id_tugas) FROM tugas), TRUE);
SELECT setval(pg_get_serial_sequence('saran', 'id_saran'),
              (SELECT MAX(id_saran) FROM saran), TRUE);

COMMIT;