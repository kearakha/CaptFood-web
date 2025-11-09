# 🥗 CaptFood - Web Application

Ini adalah repositori untuk pengembangan aplikasi web CaptFood, versi web dari wireframe mobile yang telah kita sepakati. Proyek ini dibangun menggunakan **HTML, CSS, dan JavaScript murni** (DOM Manipulation).

## 🚀 Setup Proyek Lokal

1.  **Clone Repositori:**
    ```bash
    git clone <URL_REPO_ANDA>
    ```
2.  **Buka:** Cukup buka file `index.html` di browser Anda untuk menjalankan aplikasi (karena ini adalah proyek JavaScript murni).
3.  **Mulai Kerja:** Selalu buat **branch baru** sebelum mulai mengerjakan fitur baru untuk menghindari konflik (misalnya: `git checkout -b fitur/tombol-notifikasi`).

## 🗺️ Struktur Folder

Kami menggunakan struktur folder yang memisahkan aset umum dan halaman spesifik tim.

| Folder/File             | Deskripsi                                                                                                           | Kepemilikan Utama |
| :---------------------- | :------------------------------------------------------------------------------------------------------------------ | :---------------- |
| `index.html`            | Halaman _landing_ utama. Biasanya diarahkan ke Dashboard.                                                           | Bersama           |
| `assets/css/global.css` | Semua **styling dasar** yang digunakan di semua halaman (header, footer navigasi, tombol, typography).              | Bersama           |
| `assets/js/state.js`    | Logika JavaScript untuk manajemen **data bersama** menggunakan `localStorage` (data kalori harian, daftar belanja). | Bersama           |
| `pages/tracking/`       | Modul **Pelacakan dan Perencanaan Harian** (Dashboard & Shop).                                                      | **Rakha**         |
| `pages/input/`          | Modul **Input dan Analisis Data** (Scan & Recommendation/Result).                                                   | **Rafiq**         |

## 🧑‍💻 Pembagian Tugas Tim

| Anggota Tim | Halaman yang Dikuasai        | File Utama yang Dikerjakan                                         |
| :---------- | :--------------------------- | :----------------------------------------------------------------- |
| **[Rakha]** | Dashboard (Homepage) & Shop  | `dashboard.html`, `dashboard.js`, `shop.html`, `shop.js`           |
| **[Rafiq]** | Scan & Recommendation/Result | `scan.html`, `scan.js`, `recommendation.html`, `recommendation.js` |

> **Catatan Penting:** Pastikan kita berkomunikasi saat memodifikasi `assets/js/state.js` atau `assets/css/global.css` karena file tersebut digunakan bersama.
