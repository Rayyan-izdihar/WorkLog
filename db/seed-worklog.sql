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


-- ------------------------------------------------------------
-- 1. PENGGUNA
-- ------------------------------------------------------------
INSERT INTO pengguna
  (id_pengguna, nama,                    email,                     kata_sandi_hash,                                                peran,   aktif, login_terakhir,                dibuat_pada)
VALUES
  (1,           'Administrator WorkLog', 'admin.worklog@gmail.com', '$2b$10$HaCnli6jnaespyeZUmUPdOYPhH8pOUb9dvMwwU8/zUkcp4wYgpvs.', 'admin', TRUE,  NOW() - INTERVAL '20 minutes', NOW() - INTERVAL '120 days'),
  (2,           'Rayyan Pratama',        'rayyan.demo@gmail.com',   '$2b$10$HaCnli6jnaespyeZUmUPdOYPhH8pOUb9dvMwwU8/zUkcp4wYgpvs.', 'user',  TRUE,  NOW() - INTERVAL '2 hours',    NOW() - INTERVAL '75 days'),
  (3,           'Alya Putri',            'alya.demo@gmail.com',     '$2b$10$HaCnli6jnaespyeZUmUPdOYPhH8pOUb9dvMwwU8/zUkcp4wYgpvs.', 'user',  TRUE,  NOW() - INTERVAL '1 day',      NOW() - INTERVAL '48 days'),
  (4,           'Bima Saputra',          'bima.demo@gmail.com',     '$2b$10$HaCnli6jnaespyeZUmUPdOYPhH8pOUb9dvMwwU8/zUkcp4wYgpvs.', 'user',  FALSE, NOW() - INTERVAL '35 days',    NOW() - INTERVAL '90 days'),
  (5,           'Dika Ramadhan',         'dika.demo@gmail.com',     '$2b$10$HaCnli6jnaespyeZUmUPdOYPhH8pOUb9dvMwwU8/zUkcp4wYgpvs.', 'user',  TRUE,  NOW() - INTERVAL '6 days',     NOW() - INTERVAL '18 days');


-- ------------------------------------------------------------
-- 2. KATEGORI
-- User 2: kategori kuliah, kerja, pribadi, dan kategori sampah.
-- User 3 dan 5: data tambahan untuk dashboard agregat admin.
-- ------------------------------------------------------------
INSERT INTO kategori
  (id_kategori, id_pengguna, nama,                   deskripsi,                                                    warna,     dibuat_pada,                diubah_pada,                dihapus_pada)
VALUES
  (1,           2,           'Kuliah Semester 5',    'Tugas perkuliahan dan kegiatan akademik.',                   '#4F46E5', NOW() - INTERVAL '70 days', NOW() - INTERVAL '2 days',  NULL),
  (2,           2,           'Proyek WorkLog',       'Pengembangan website dan persiapan demonstrasi.',            '#0D9488', NOW() - INTERVAL '55 days', NOW() - INTERVAL '1 day',   NULL),
  (3,           2,           'Pekerjaan Freelance',  'Pekerjaan desain dan pengembangan untuk klien.',             '#F59E0B', NOW() - INTERVAL '42 days', NOW() - INTERVAL '3 days',  NULL),
  (4,           2,           'Pribadi',              'Agenda dan kebutuhan pribadi.',                              '#EC4899', NOW() - INTERVAL '35 days', NOW() - INTERVAL '5 days',  NULL),
  (5,           2,           'Persiapan Portofolio', 'Kumpulan pekerjaan untuk portofolio.',                       '#8B5CF6', NOW() - INTERVAL '30 days', NOW() - INTERVAL '30 days', NULL),

  -- Kategori terhapus dengan tugas yang ikut terhapus.
  (6,           2,           'Proyek Lama',          'Kategori arsip untuk menguji restore kategori.',             '#64748B', NOW() - INTERVAL '28 days', NOW() - INTERVAL '8 days',  NOW() - INTERVAL '8 days'),

  -- Nama sama dengan kategori aktif (ID 4): restore kategori ini harus ditolak.
  (7,           2,           'Pribadi',              'Kategori terhapus untuk menguji konflik nama saat restore.', '#DB2777', NOW() - INTERVAL '24 days', NOW() - INTERVAL '6 days',  NOW() - INTERVAL '6 days'),
  (8,           3,           'Perkuliahan',          'Tugas kuliah Alya.',                                         '#2563EB', NOW() - INTERVAL '45 days', NOW() - INTERVAL '1 day',   NULL),
  (9,           3,           'Organisasi',           'Agenda organisasi kampus.',                                  '#16A34A', NOW() - INTERVAL '32 days', NOW() - INTERVAL '4 days',  NULL),
  (10,          5,           'Pekerjaan',            'Task pekerjaan Dika.',                                       '#EA580C', NOW() - INTERVAL '15 days', NOW() - INTERVAL '2 days',  NULL),

  -- Kategori terhapus milik user lain untuk pengujian isolasi data.
  (11,          3,           'Arsip Organisasi',     'Kategori sampah milik Alya.',                                '#64748B', NOW() - INTERVAL '20 days', NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days');


-- ------------------------------------------------------------
-- 3. TUGAS
-- Data aktif user 2 mencakup:
--   * Belum, Proses, Selesai
--   * Mudah, Sedang, Sulit, dan tanpa level
--   * Deadline lampau, hari ini, besok, dan mendatang
--   * Selesai pada beberapa minggu berbeda untuk grafik 8 minggu
-- ------------------------------------------------------------
INSERT INTO tugas
  (id_tugas, id_pengguna, id_kategori, judul,                                         deskripsi,                                                                      level,    deadline,          status,    selesai_pada,               notifikasi_dibaca_tahap, dihapus_bersama_kategori, dibuat_pada,                diubah_pada,                dihapus_pada)
VALUES
  -- Kategori Kuliah Semester 5 (aktif)
  (1,        2,           1,           'Menyelesaikan laporan praktikum basis data',  'Merapikan hasil praktikum, query SQL, tangkapan layar, dan kesimpulan.',       'Sulit',  CURRENT_DATE + 2,  'Proses',  NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '12 days', NOW() - INTERVAL '1 day',   NULL),
  (2,        2,           1,           'Membaca materi normalisasi database',         'Mempelajari 1NF, 2NF, 3NF, dan contoh penerapannya.',                          'Sedang', CURRENT_DATE + 1,  'Belum',   NULL,                       'besok',                 FALSE,                    NOW() - INTERVAL '8 days',  NOW() - INTERVAL '3 days',  NULL),
  (3,        2,           1,           'Mengumpulkan tugas analisis sistem',          'Mengunggah dokumen analisis sistem sebelum batas pengumpulan.',                'Sulit',  CURRENT_DATE,      'Belum',   NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '10 days', NOW() - INTERVAL '2 days',  NULL),
  (4,        2,           1,           'Meringkas materi manajemen proyek',           'Membuat ringkasan materi untuk persiapan diskusi.',                            'Mudah',  CURRENT_DATE - 3,  'Belum',   NULL,                       'terlambat',             FALSE,                    NOW() - INTERVAL '14 days', NOW() - INTERVAL '2 days',  NULL),
  (5,        2,           1,           'Membuat ERD sistem informasi',                'Menyusun entitas, atribut, primary key, foreign key, dan kardinalitas.',       'Sedang', CURRENT_DATE - 1,  'Proses',  NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '9 days',  NOW() - INTERVAL '1 day',   NULL),
  (6,        2,           1,           'Mengerjakan latihan query JOIN',              'Latihan INNER JOIN, LEFT JOIN, dan penggabungan beberapa tabel.',              'Sedang', CURRENT_DATE - 12, 'Selesai', NOW() - INTERVAL '10 days', NULL,                    FALSE,                    NOW() - INTERVAL '24 days', NOW() - INTERVAL '10 days', NULL),
  (7,        2,           1,           'Membaca referensi rekayasa perangkat lunak',  'Membaca satu bab referensi dan mencatat poin penting.',                        NULL,     CURRENT_DATE + 8,  'Belum',   NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '6 days',  NOW() - INTERVAL '6 days',  NULL),
  (8,        2,           1,           'Menyusun presentasi mata kuliah',             'Menyusun slide dan membagi materi presentasi.',                                'Sedang', CURRENT_DATE - 20, 'Selesai', NOW() - INTERVAL '18 days', NULL,                    FALSE,                    NOW() - INTERVAL '32 days', NOW() - INTERVAL '18 days', NULL),
  (9,        2,           1,           'Mengikuti kuis pemrograman',                  'Menyelesaikan kuis mingguan pemrograman.',                                     'Mudah',  CURRENT_DATE - 31, 'Selesai', NOW() - INTERVAL '29 days', NULL,                    FALSE,                    NOW() - INTERVAL '40 days', NOW() - INTERVAL '29 days', NULL),

  -- Kategori Proyek WorkLog
  (10,       2,           2,           'Menguji fitur pemindahan tugas massal',       'Pastikan semua tugas berpindah atau seluruh transaksi dibatalkan jika gagal.', 'Sulit',  CURRENT_DATE + 4,  'Proses',  NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '7 days',  NOW() - INTERVAL '1 day',   NULL),
  (11,       2,           2,           'Memeriksa tampilan dashboard',                'Memeriksa kartu statistik, grafik, dan daftar deadline terdekat.',             'Sedang', CURRENT_DATE + 3,  'Belum',   NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '5 days',  NOW() - INTERVAL '2 days',  NULL),
  (12,       2,           2,           'Menguji notifikasi deadline',                 'Memastikan tahap besok, hari ini, dan terlambat berubah sesuai tanggal WITA.', 'Sulit',  CURRENT_DATE,      'Proses',  NULL,                       'hari_ini',              FALSE,                    NOW() - INTERVAL '4 days',  NOW() - INTERVAL '1 day',   NULL),
  (13,       2,           2,           'Membuat dokumentasi instalasi',               'Menulis langkah konfigurasi environment dan menjalankan proyek lokal.',        'Mudah',  CURRENT_DATE - 5,  'Selesai', NOW() - INTERVAL '4 days',  NULL,                    FALSE,                    NOW() - INTERVAL '12 days', NOW() - INTERVAL '4 days',  NULL),
  (14,       2,           2,           'Menguji restore kategori dan tugas',          'Menguji restore kategori beserta tugas yang ikut terhapus.',                   'Sulit',  CURRENT_DATE + 6,  'Belum',   NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '3 days',  NOW() - INTERVAL '3 days',  NULL),
  (15,       2,           2,           'Merapikan komponen navigasi',                 'Memastikan navigasi konsisten di halaman user dan halaman admin.',             NULL,     CURRENT_DATE - 9,  'Selesai', NOW() - INTERVAL '7 days',  NULL,                    FALSE,                    NOW() - INTERVAL '16 days', NOW() - INTERVAL '7 days',  NULL),

  -- Kategori Pekerjaan Freelance
  (16,       2,           3,           'Membuat wireframe halaman klien',             'Menyusun wireframe halaman utama dan halaman detail layanan.',                 'Sedang', CURRENT_DATE + 1,  'Proses',  NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '6 days',  NOW() - INTERVAL '1 day',   NULL),
  (17,       2,           3,           'Merevisi desain landing page',                'Menerapkan masukan klien pada bagian hero dan daftar layanan.',                'Sulit',  CURRENT_DATE - 2,  'Belum',   NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '11 days', NOW() - INTERVAL '2 days',  NULL),
  (18,       2,           3,           'Mengirim invoice pekerjaan',                  'Mengirim rincian biaya pekerjaan kepada klien.',                               'Mudah',  CURRENT_DATE - 15, 'Selesai', NOW() - INTERVAL '14 days', NULL,                    FALSE,                    NOW() - INTERVAL '22 days', NOW() - INTERVAL '14 days', NULL),
  (19,       2,           3,           'Menyiapkan aset ilustrasi',                   'Mengumpulkan aset ilustrasi dan ikon untuk proyek.',                           NULL,     CURRENT_DATE + 10, 'Belum',   NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '2 days',  NOW() - INTERVAL '2 days',  NULL),

  -- Kategori Pribadi
  (20,       2,           4,           'Menyusun jadwal kegiatan mingguan',           'Mengatur waktu belajar, pekerjaan, dan waktu istirahat.',                      'Mudah',  CURRENT_DATE + 5,  'Belum',   NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '3 days',  NOW() - INTERVAL '1 day',   NULL),
  (21,       2,           4,           'Memperbarui CV',                              'Memperbarui pengalaman proyek dan keterampilan.',                              'Sedang', CURRENT_DATE - 7,  'Selesai', NOW() - INTERVAL '6 days',  NULL,                    FALSE,                    NOW() - INTERVAL '18 days', NOW() - INTERVAL '6 days',  NULL),
  (22,       2,           4,           'Membayar tagihan bulanan',                    'Memeriksa dan menyelesaikan tagihan rutin.',                                   'Mudah',  CURRENT_DATE,      'Belum',   NULL,                       'hari_ini',              FALSE,                    NOW() - INTERVAL '2 days',  NOW() - INTERVAL '1 day',   NULL),

  -- Kategori Persiapan Portofolio: aktif tetapi belum memiliki tugas.

  -- Berguna untuk menguji PDF kategori tanpa tugas belum selesai.
  (23,       2,           5,           'Menyelesaikan halaman profil portofolio',     'Halaman profil sudah selesai dibuat dan siap ditinjau.',                       'Sedang', CURRENT_DATE - 11, 'Selesai', NOW() - INTERVAL '9 days',  NULL,                    FALSE,                    NOW() - INTERVAL '20 days', NOW() - INTERVAL '9 days',  NULL),

  -- Tugas di kategori yang dihapus: seluruhnya ikut masuk sampah.
  (24,       2,           6,           'Merapikan catatan proyek lama',               'Data tugas ini ikut terhapus ketika kategori Proyek Lama dihapus.',            'Mudah',  CURRENT_DATE + 2,  'Belum',   NULL,                       NULL,                    TRUE,                     NOW() - INTERVAL '18 days', NOW() - INTERVAL '8 days',  NOW() - INTERVAL '8 days'),
  (25,       2,           6,           'Mengarsipkan dokumen proyek lama',            'Tugas kedua dalam kategori yang sama untuk menguji restore sebagian.',         'Sedang', CURRENT_DATE - 4,  'Proses',  NULL,                       NULL,                    TRUE,                     NOW() - INTERVAL '16 days', NOW() - INTERVAL '8 days',  NOW() - INTERVAL '8 days'),

  -- Tugas kategori ID 7 ikut terhapus bersama kategori yang bentrok nama.
  (26,       2,           7,           'Menyimpan daftar kebutuhan pribadi',          'Tugas ini berada di kategori terhapus bernama Pribadi.',                       NULL,     CURRENT_DATE + 9,  'Belum',   NULL,                       NULL,                    TRUE,                     NOW() - INTERVAL '14 days', NOW() - INTERVAL '6 days',  NOW() - INTERVAL '6 days'),

  -- Tugas yang dihapus sendiri, kategori induk masih aktif.
  (27,       2,           4,           'Mencatat ide kegiatan akhir pekan',           'Tugas dihapus secara mandiri, bukan karena kategori dihapus.',                 'Mudah',  CURRENT_DATE + 3,  'Belum',   NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '9 days',  NOW() - INTERVAL '2 days',  NOW() - INTERVAL '2 days'),

  -- User 3: data aktif tambahan untuk statistik admin dan isolasi data.
  (28,       3,           8,           'Menyusun makalah pengantar sistem informasi', 'Membuat kerangka makalah dan mengumpulkan referensi.',                         'Sulit',  CURRENT_DATE + 2,  'Proses',  NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '8 days',  NOW() - INTERVAL '1 day',   NULL),
  (29,       3,           8,           'Membaca materi sistem basis data',            'Membaca materi dan membuat catatan ringkas.',                                  'Mudah',  CURRENT_DATE - 1,  'Belum',   NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '5 days',  NOW() - INTERVAL '1 day',   NULL),
  (30,       3,           9,           'Menyiapkan rapat organisasi',                 'Menyusun agenda rapat dan daftar kebutuhan.',                                  'Sedang', CURRENT_DATE + 5,  'Belum',   NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '4 days',  NOW() - INTERVAL '2 days',  NULL),
  (31,       3,           9,           'Membuat notulen rapat sebelumnya',            'Merapikan hasil rapat untuk dibagikan ke anggota.',                            'Mudah',  CURRENT_DATE - 8,  'Selesai', NOW() - INTERVAL '6 days',  NULL,                    FALSE,                    NOW() - INTERVAL '16 days', NOW() - INTERVAL '6 days',  NULL),

  -- User 3: tugas yang ikut terhapus bersama kategori sampah miliknya.
  (32,       3,           11,          'Mengarsipkan dokumen organisasi',             'Tugas sampah milik Alya untuk menguji pemisahan data per pengguna.',           'Sedang', CURRENT_DATE + 4,  'Belum',   NULL,                       NULL,                    TRUE,                     NOW() - INTERVAL '15 days', NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days'),

  -- User 5: data aktif tambahan.
  (33,       5,           10,          'Menyelesaikan rancangan laporan bulanan',     'Menyusun ringkasan pekerjaan bulan berjalan.',                                 'Sedang', CURRENT_DATE + 1,  'Proses',  NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '7 days',  NOW() - INTERVAL '1 day',   NULL),
  (34,       5,           10,          'Mengirim hasil pekerjaan kepada supervisor',  'Memeriksa hasil akhir sebelum dikirim.',                                       'Sulit',  CURRENT_DATE - 2,  'Belum',   NULL,                       NULL,                    FALSE,                    NOW() - INTERVAL '6 days',  NOW() - INTERVAL '2 days',  NULL),
  (35,       5,           10,          'Mengikuti briefing tim',                      'Mengikuti briefing dan mencatat tindak lanjut.',                               'Mudah',  CURRENT_DATE - 10, 'Selesai', NOW() - INTERVAL '8 days',  NULL,                    FALSE,                    NOW() - INTERVAL '18 days', NOW() - INTERVAL '8 days',  NULL);


-- ------------------------------------------------------------
-- 4. SARAN
-- Mencakup seluruh jenis, status menarik TRUE/FALSE, beberapa
-- pengirim, dan satu saran anonim (id_pengguna NULL).
-- ------------------------------------------------------------
INSERT INTO saran
  (id_saran, id_pengguna, jenis,      judul,                                              isi,                                                                                                                                                menarik, dibuat_pada)
VALUES
  (1,        2,           'Fitur',    'Tambahkan filter berdasarkan level kesulitan',     'Akan membantu jika daftar tugas bisa difilter berdasarkan Mudah, Sedang, dan Sulit agar pengguna lebih mudah menentukan prioritas.',               TRUE,    NOW() - INTERVAL '12 days'),
  (2,        3,           'Tampilan', 'Informasi deadline dibuat lebih menonjol',         'Informasi deadline sebaiknya memiliki penanda visual yang mudah dibedakan, terutama untuk tugas yang sudah terlambat.',                            TRUE,    NOW() - INTERVAL '10 days'),
  (3,        2,           'Bug',      'Pencarian tidak menampilkan hasil yang sesuai',    'Saat mencari sebagian judul dengan huruf kapital, hasil terkadang tidak muncul. Mohon pastikan pencarian tidak membedakan huruf besar dan kecil.', FALSE,   NOW() - INTERVAL '8 days'),
  (4,        5,           'Fitur',    'Tambahkan pengurutan tugas berdasarkan prioritas', 'Pengurutan berdasarkan level kesulitan atau deadline akan membantu saat jumlah tugas sudah banyak.',                                               FALSE,   NOW() - INTERVAL '7 days'),
  (5,        3,           'Lainnya',  'Terima kasih untuk aplikasi WorkLog',              'Tampilan pencatatan tugas cukup mudah dipahami. Semoga pengembangan berikutnya berjalan lancar.',                                                  TRUE,    NOW() - INTERVAL '6 days'),
  (6,        2,           'Tampilan', 'Perbaiki tampilan tabel pada layar kecil',         'Pada layar ponsel, beberapa kolom tabel berpotensi terlalu rapat. Pertimbangkan tampilan kartu atau scroll horizontal.',                           FALSE,   NOW() - INTERVAL '4 days'),
  (7,        5,           'Bug',      'Status tugas belum langsung diperbarui',           'Setelah mengubah status tugas, pastikan ringkasan statistik ikut diperbarui tanpa perlu memuat ulang halaman secara manual.',                      FALSE,   NOW() - INTERVAL '3 days'),
  (8,        3,           'Fitur',    'Tambahkan ringkasan aktivitas mingguan',           'Ringkasan jumlah tugas yang diselesaikan setiap minggu akan membantu pengguna melihat perkembangan produktivitas.',                                TRUE,    NOW() - INTERVAL '2 days'),
  (9,        2,           'Lainnya',  'Saran untuk pengembangan berikutnya',              'Semoga WorkLog dapat dikembangkan dengan fitur profil pengguna dan pengaturan akun pada versi berikutnya.',                                        FALSE,   NOW() - INTERVAL '1 day'),
  (10,       NULL,        'Tampilan', 'Saran dari pengunjung',                            'Gunakan kontras warna yang cukup agar informasi status tetap mudah dibaca.',                                                                       FALSE,   NOW() - INTERVAL '5 hours'),
  (11,       4,           'Fitur',    'Tambahkan pengingat berulang',                     'Akan menarik jika tersedia tugas berulang untuk aktivitas rutin.',                                                                                 FALSE,   NOW() - INTERVAL '20 days'),
  (12,       2,           'Bug',      'Periksa kembali proses restore kategori',          'Pastikan restore kategori ditolak jika sudah ada kategori aktif dengan nama yang sama.',                                                           TRUE,    NOW() - INTERVAL '30 minutes');


-- ------------------------------------------------------------
-- 5. SINKRONISASI SEQUENCE SERIAL
-- Agar INSERT berikutnya tetap menghasilkan ID setelah ID eksplisit.
-- ------------------------------------------------------------
SELECT setval(pg_get_serial_sequence('pengguna', 'id_pengguna'),
              (SELECT MAX(id_pengguna) FROM pengguna), TRUE);
SELECT setval(pg_get_serial_sequence('kategori', 'id_kategori'),
              (SELECT MAX(id_kategori) FROM kategori), TRUE);
SELECT setval(pg_get_serial_sequence('tugas', 'id_tugas'),
              (SELECT MAX(id_tugas) FROM tugas), TRUE);
SELECT setval(pg_get_serial_sequence('saran', 'id_saran'),
              (SELECT MAX(id_saran) FROM saran), TRUE);