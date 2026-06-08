/**
data.js — SiRuang FEB
*/

// ── Ruangan ─────────────────────────────────────────────────────────────────
const ROOMS = [
    { id: 'C1.001', floor: 1, capacity: 40 },
    { id: 'C1.002', floor: 1, capacity: 40 },
    { id: 'C1.003', floor: 1, capacity: 40 },
    { id: 'C1.004', floor: 1, capacity: 40 },
    { id: 'C1.005', floor: 1, capacity: 40 },
    { id: 'C1.006', floor: 1, capacity: 40 },
    { id: 'C1.007', floor: 1, capacity: 40 },
    { id: 'C1.008', floor: 1, capacity: 40 },
    { id: 'C1.009', floor: 1, capacity: 40 },
    { id: 'C1.010', floor: 1, capacity: 40 },
    { id: 'C1.011', floor: 1, capacity: 40 },
    { id: 'C1.012', floor: 1, capacity: 40 },
    { id: 'C2.013', floor: 2, capacity: 40 },
    { id: 'C2.014', floor: 2, capacity: 40 },
    { id: 'C2.015', floor: 2, capacity: 40 },
    { id: 'C2.016', floor: 2, capacity: 40 },
    { id: 'C2.017', floor: 2, capacity: 40 },
    { id: 'C2.018', floor: 2, capacity: 40 },
    { id: 'C2.019', floor: 2, capacity: 40 },
    { id: 'C2.020', floor: 2, capacity: 40 },
    { id: 'C2.021', floor: 2, capacity: 40 },
    { id: 'C2.022', floor: 2, capacity: 40 },
];

// ── Jam Operasional ──────────────────────────────────────────────────────────
const OPERATING_HOURS = { start: '07:00', end: '17:00' };
const TIMELINE_HOURS = ['07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00'];
const MIN_BOOKING_DURATION = 60;

// ── Status Ruangan ───────────────────────────────────────────────────────────
const ROOM_STATUS = {
    AVAILABLE: 'available',
    OCCUPIED: 'occupied',
    ORG: 'org',
    BOOKED: 'booked',
    CANCELLED: 'cancelled',
};

// ── Organisasi ──────────────────────────────────────────────────────────────
const ORGANIZATIONS = ['BEM', 'BLM', 'HIMMAS', 'HIMAKASI'];

// ── Prodi & Kelas ────────────────────────────────────────────────────────────
const PRODI = ['S1 Manajemen', 'S1 Akuntansi', 'D3 Akuntansi'];
const KELAS = ['A', 'B', 'C', 'D', 'E', 'F'];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

// ── Data Dosen per Prodi (SUDAH DIPERBAIKI TYPO) ─────────────────────────────
const DOSEN_DATA = {
    'S1 Manajemen': [
        'Fety Nurlia Muzayanah, S.E., M.Si.',
        'Angga Sanita Putra, S.E., M.M.',
        'Rediawan Miharja, S.E., M.S.M.',
        'Rabhi Fathan Muhammad, S.T., M.M.',
        'Dr. H. Odang Kusmayadi, M.M.',
        'Dr. Achmad Suherman, M.Pd.',
        'Dr. Hawignyo, M.M.',
        'H. Anwar Musadad, S.E., M.M.',
        'Reminta Lumban Batu, S.Pd., M.M.',
        'Dr. Endang Taufiqurahman, S.E., M.T.',
        'Dr. Drs. Chaerudin, M.M., M.Si.',
        'Agustifa Zea Tazliqoh, S.Si., M.Si.',
        'Salim Siregar, S.E., M.M.',
        'Danang Kusnanto, S.E., M.M.',
        'Anggi Pasca Arnu, S.E., M.M',
        'Dr. Rina Maria Hendriyani, S.E., M.M',
        'Yosep Rahman Hidayat, S.E., M.M.',
        'Yudi Helfi, S.E., MSM.',
        'Novi Permata Indah, S.Si., M.Si',
        'Dr. Medi Nopiana, S.E., M.S.E.',
        'Neneng Sofiyanti, S.E., M.M.',
        'Evi Selvi, S.E., M.M.',
        'Arif Fadilla, S.E., M.T.',
        'Novian Ekawaty, S.E., M.M.',
        'Liya Megawati, S.E., M.M.',
        'Dr. Danny Ramdani, S.S., S.E., M.M.',
        'Dr. Tiar Lina Situngkir, S.E., M.M.',
        'Asep Maulana, S.E., M.M.',
        'Annisa Aghniarahma Junia, S.T., M.S.M',
        'Dr. Suhono, S.E., M.M.',
        'Dr. Gusganda Suria Manda, S.E., M.M.',
        'Dr. Irvan Yoga Pardistya, S.E., M.M.',
        'Dr. Hari Sulistiyo, Drs., M.M.',
        'H. Cecep Hermana, S.E., M.M.',
        'Abdul Yusuf, S.E., M.M.',
        'Ina Ratnasari, S.E., M.M.',
        'Dadan Ahmad Fadili, Drs., M.M.',
        'Ajat Sudrajat, S.E., M.M.',
        'Dr. H. Kosasih, S.E., M.M.',
        'Dr. Eman Sulaeman, S.E., M.M.',
        'Dr. Fajar Ramadhan, S.E., M.M.',
        'Dr. Nelly Martini, S.E., M.M.',
        'H. Asep Muslihat, S.E., M.M.',
        'Dikky Nophiansah, S.E., M.M.'
    ],
    'S1 Akuntansi': [
        'Venni Avionita, S.E., M.Ak.',
        'Kamaluddin Rahmat, S.E., M.Ak.',
        'Afifa Nurhanifah, S.E., M.S.Ak.',
        'Soni Okabrian, S.Pd., M.Ak.',
        'Rizke Wiliyanti, S.E., M.Ak.',
        'Syamsul Huda, S.Pd., M.Si.',
        'Jaja Muhammad Zakaria, S.E., M.Ak.',
        'Dr. Dailibas, S.E., Akt., M.M.',
        'Dr. R. Nasution, S.E., M.M.',
        'Heikal Muhammad Zakaria, SE., M.Si.',
        'Dr. Endang Mahpudin, Drs., M.M.',
        'Solihin Sidik, S.E., M.M.',
        'Dian Hakip Nurdiansyah, S.E., M.M.',
        'Dr. Nanu Hasanuh, S.E., M.M., M.Ak.',
        'Dr. Suparno, Drs., M.M., MBA.',
        'Eva Maria Sulastri, S.E., M.M.',
        'Wirman, SE., M.Si.',
        'Widya Febryari Anita, S.E., M.Ak, Ak,CA.',
        'Dr. Drs. Nahruddien Akbar M., S.E., CA., CPA., BKP., M.H.',
        'Muhammad Nasim Harahap, S.E., MSE.',
        "Isro'iyatul Mubarokah, S.E., M. Si",
        'Dr. Sri Suartini, S.E., M.M., AMA., M.Ak.',
        'Eva Theresna Ruchjana, S.E., M.Si.',
        'Dr. H. Vitra Yozi Chaniago, S.E., M.E., AK., CA',
        'Fauziah Fajrin, S.E.,M.Akt.',
        'Nana Diana, SE., M.E.Sy.'
    ],
    'D3 Akuntansi': [
        'Kholida Atiyatul Maula, S.E.,Akt., M.Si.',
        'Arif Rakhman, S.E., M.Si.',
        'Madjidainun Rahma, S.E., Ak., M.Ak.., CA., CPA., BKP.',
        'Nesti Hapsari, S.E., M.Si.',
        'H. Achmad Nawawi, S.E., M.Si.'
    ]
};

// ── Data Mata Kuliah ─────────────────────────────────────────────────────────
const MATKUL_DATA = {
    'S1 Manajemen': {
        1: ['Bahasa Indonesia', 'Pancasila', 'Bahasa Inggris', 'Pengantar Manajemen', 'Pengantar Bisnis', 'Pengantar Akuntansi 1', 'Matematika Ekonomi', 'Pengantar Ilmu Ekonomi Mikro', 'Budaya Bangsa'],
        2: ['Agama', 'Pendidikan Kewarganegaraan', 'Pengantar Ilmu Ekonomi Makro', 'Pengantar Akuntansi 2', 'Pengantar Literasi Digital', 'Analisis Data Bisnis 1 (Lab)', 'Manajemen Pemasaran', 'Manajemen Sumber Daya Manusia'],
        3: ['Akuntansi Dalam Pengambilan Keputusan Manajemen', 'Analisis Data Bisnis 2 (Lab)', 'Manajemen Keuangan', 'Artificial Intelligence And Data Analytics', 'Perilaku Organisasi', 'Manajemen Lintas Budaya', 'Ekonomi Manajerial'],
        4: ['Perpajakan dan Aplikasi Pelaporan Pajak (Lab)', 'Kewirausahaan', 'Manajemen Operasi', 'Bisnis Digital (Lab)', 'Blockchain And Cloud Computing', 'Metodologi Penelitian'],
        5: ['Bank Dan Lembaga Keuangan Non Bank', 'Komunikasi Bisnis (Lab)', 'Sistem Informasi Manajemen (Lab)', 'Analisis Laporan Keuangan', 'Final Proyek Literasi Digital', 'Kepemimpinan', 'Manajemen Strategis'],
        6: ['Manajemen Risiko Bisnis', 'Manajemen Mutu Terpadu', 'Hubungan Industrial', 'Perilaku Konsumen', 'Perencanaan Bisnis', 'Bisnis Internasional', 'Manajemen Event'],
        7: ['Manajemen Kinerja', 'Hukum dan Etika Bisnis', 'KKN', 'Karya Ilmiah Manajemen Pemasaran', 'Pemasaran Jasa', 'Strategi Pemasaran', 'Pemasaran Global', 'Karya Ilmiah MSDM', 'Manajemen Perencanaan Dan Pengembangan Karir SDM', 'Manajemen Kompensasi', 'Manajemen Perubahan dan Pengembangan Organisasi', 'Karya Ilmiah Manajemen Keuangan', 'Pasar Modal Dan Portofolio', 'Manajemen Utang Dan Aset', 'Manajemen Keuangan Internasional', 'Karya Ilmiah Manajemen Operasi', 'Rantai Nilai dan Perencanaan Sumber Daya Perusahaan', 'Manajemen Proyek', 'Teori Pengambilan Keputusan dan Riset Operasi', 'Karya Ilmiah Kewirausahaan', 'Manajemen UMKM', 'Manajemen Inovasi', 'Pengembangan Bisnis'],
        8: ['Skripsi', 'Uji Komprehensif']
    }
};

// ── Batas Sesi Per Hari ─────────────────────────────────────────────────────
const MAX_SESSIONS_PER_CLASS_PER_DAY = 3;

// ── LocalStorage Key ─────────────────────────────────────────────────────────
const STORAGE_KEY_BOOKINGS = 'feb_bookings_v5';
const STORAGE_KEY_LOG = 'feb_log_v5';

// ── Supabase Config ──────────────────────────────────────────────────────────
const SUPABASE_URL = 'https://xveyiakqsrigrhzhsgdq.supabase.co';
const SUPABASE_KEY = 'sb_publishable_EHeJ0xJ02gH_JZWsHg3swA_lkdQCvrR';