# SiRuang Kelas - Sistem Manajemen Ruang Kelas FEB

<div align="center">

![SiRuang Kelas](https://img.shields.io/badge/Version-1.0.0-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![Status](https://img.shields.io/badge/Status-Production-orange)

**Sistem Informasi dan Manajemen Ruang Kelas**  
Fakultas Ekonomi dan Bisnis - Universitas Singaperbangsa Karawang

[Fitur](#fitur) • [Demo](#demo) • [Instalasi](#instalasi) • [Penggunaan](#penggunaan) • [Teknologi](#teknologi)

</div>

---

## 📋 Tentang Project

**SiRuang Kelas** adalah aplikasi berbasis web untuk manajemen dan booking ruang kelas di lingkungan Fakultas Ekonomi dan Bisnis (FEB) UNSIKA. Sistem ini memudahkan mahasiswa, dosen, dan administrator dalam mengelola penggunaan ruang kelas untuk kegiatan akademik maupun organisasi.

### ✨ Fitur Utama

#### 🏫 **Manajemen Ruangan**
- Denah ruang kelas interaktif (Lantai 1 & 2)
- Status ruangan real-time (Tersedia, Digunakan, Organisasi, Dibatalkan)
- Timeline visual penggunaan ruangan per hari
- Kapasitas dan fasilitas ruangan

#### 📅 **Sistem Booking**
- Booking untuk kegiatan akademik (perkuliahan, ujian)
- Booking untuk kegiatan organisasi (BEM, BLM, HIMMAS, HIMAKASI, dll)
- Booking kegiatan tambahan
- Upload surat izin otomatis (PDF/JPG/PNG, max 5MB)
- Deteksi konflik jadwal otomatis
- Validasi jam operasional (07:00 - 17:00)

#### 👥 **Multi-User System**
- **Mahasiswa** (@student.unsika.ac.id) - Akses booking & dashboard
- **Dosen** (@teacher.unsika.ac.id) - Akses booking & dashboard  
- **Admin** (@feb.unsika.ac.id) - Akses penuh + panel admin & approval

#### 📊 **Dashboard & Reporting**
- Statistik penggunaan ruangan real-time
- Gantt chart jadwal penggunaan semua ruangan
- Riwayat aktivitas (log) semua booking
- Filter berdasarkan lantai dan status

#### 🔐 **Keamanan**
- Autentikasi berbasis Supabase
- Validasi domain email UNSIKA
- Password minimal 6 karakter
- Session management

---

## 🚀 Teknologi

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Supabase (PostgreSQL + Auth + Storage)
- **Database:** PostgreSQL (Supabase)
- **Storage:** Supabase Storage (untuk upload surat)
- **Deployment:** Vercel
- **Version Control:** Git & GitHub

---

## 📦 Instalasi

### Prasyarat
- Node.js (opsional, untuk live server)
- Akun Supabase
- Akun Vercel (untuk deployment)
- Text editor (VS Code recommended)

### Langkah Instalasi

1. **Clone repository ini**
   ```bash
   git clone https://github.com/username-anda/siruang-kelas.git
   cd siruang-kelas