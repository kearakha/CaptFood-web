// assets/js/state.js

/**
 * Mengelola semua data state aplikasi menggunakan localStorage.
 * Semua modul (Dashboard, Scan, dsb.) harus mengakses data melalui fungsi ini.
 */

const APP_KEY = 'CaptFoodApp';

// Dapatkan semua data dari localStorage
const getAppState = () => {
    const data = localStorage.getItem(APP_KEY);
    return data ? JSON.parse(data) : {
        user: { name: 'Pengguna', targetCalorie: 2500 },
        dailyLog: {
            date: new Date().toDateString(),
            consumedCalorie: 0,
            meals: {
                breakfast: [],
                lunch: [],
                dinner: [],
                snack: []
            }
        }
    };
};

// Simpan state ke localStorage
const saveAppState = (state) => {
    localStorage.setItem(APP_KEY, JSON.stringify(state));
};

// Fungsi untuk mendapatkan log harian
const getDailyLog = () => {
    const state = getAppState();
    // Logic untuk mereset log jika tanggal sudah berbeda
    if (state.dailyLog.date !== new Date().toDateString()) {
        // Reset Log
        state.dailyLog = {
            date: new Date().toDateString(),
            consumedCalorie: 0,
            meals: { breakfast: [], lunch: [], dinner: [], snack: [] }
        };
        saveAppState(state);
    }
    return state.dailyLog;
};

// Inisialisasi awal (pastikan ada data awal di localStorage)
// Cukup panggil getAppState sekali untuk memastikan data default tersimpan.
getAppState();