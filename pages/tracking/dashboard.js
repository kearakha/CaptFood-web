// pages/tracking/dashboard.js

// Pastikan state.js sudah dimuat sebelum ini
document.addEventListener('DOMContentLoaded', () => {
    // Elemen DOM utama
    const targetCalorieEl = document.getElementById('target-calorie');
    const consumedCalorieEl = document.getElementById('consumed-calorie');
    const calorieProgressFillEl = document.getElementById('calorie-progress-fill');
    const mealLogContainer = document.querySelector('.meal-log');
    const addToModal = document.getElementById('add-to-modal');
    const addMealButtons = document.querySelectorAll('.add-meal-btn');
    const modalOptions = document.querySelectorAll('#add-to-modal .modal-option');
    const notifyMeModal = document.getElementById('notify-me-modal');
    const closeNotifyBtn = document.getElementById('close-notify-me');

    let currentMealType = ''; // menyimpan jenis waktu makan yang diklik

    // 1. Fungsi untuk menampilkan data kalori (versi terbaru)
    const renderCalorieSummary = () => {
        const dailyLog = typeof getDailyLog === 'function' ? getDailyLog() : { consumedCalorie: 0 };
        const appState = typeof getAppState === 'function' ? getAppState() : { user: { targetCalorie: 2000 } };
        const target = appState.user.targetCalorie;

        if (targetCalorieEl) targetCalorieEl.textContent = target;
        if (consumedCalorieEl) consumedCalorieEl.textContent = dailyLog.consumedCalorie ?? 0;

        if (calorieProgressFillEl) {
            let percentage = target ? (dailyLog.consumedCalorie / target) * 100 : 0;
            if (percentage > 100) {
                percentage = 100;
                calorieProgressFillEl.style.backgroundColor = '#ff3b30';
            } else {
                // reset warna ke default jika diinginkan
                calorieProgressFillEl.style.backgroundColor = '';
            }
            calorieProgressFillEl.style.width = `${percentage}%`;
        }
    };

    // 2. Fungsi untuk menampilkan makanan yang sudah dicatat (placeholder)
    const renderMealLog = () => {
        // Ambil data dari dailyLog.meals (via getDailyLog) dan render ke #breakfast-items, #lunch-items, dst.
        // Implementasi aktual bergantung struktur data dari state.js
        // Contoh placeholder:
        // const dailyLog = getDailyLog();
        // ... render ...
    };

    // 3. Menampilkan modal "Add to?" saat tombol ditekan (menggunakan tombol yang ada sekarang)
    if (addMealButtons && addMealButtons.length) {
        addMealButtons.forEach(button => {
            button.addEventListener('click', (event) => {
                currentMealType = event.currentTarget.dataset.meal || '';
                if (addToModal) {
                    addToModal.style.display = 'flex';
                    addToModal.setAttribute('data-current-meal', currentMealType);
                }
            });
        });
    }

    // Jika tombol .add-meal-btn bisa dibuat dinamis, kita juga gunakan event delegation sebagai fallback
    if (mealLogContainer) {
        mealLogContainer.addEventListener('click', (event) => {
            const btn = event.target.closest && event.target.closest('.add-meal-btn');
            if (btn) {
                currentMealType = btn.dataset.meal || '';
                if (addToModal) {
                    addToModal.style.display = 'flex';
                    addToModal.setAttribute('data-current-meal', currentMealType);
                }
            }
        });
    }

    // 4. Tutup modal saat klik di luar
    window.addEventListener('click', (event) => {
        if (addToModal && event.target === addToModal) {
            addToModal.style.display = 'none';
        }
        if (notifyMeModal && event.target === notifyMeModal) {
            notifyMeModal.style.display = 'none';
        }
    });

    // 5. Pilihan modal "Add to?"
    if (modalOptions && modalOptions.length) {
        modalOptions.forEach(option => {
            option.addEventListener('click', (event) => {
                const timeSelected = event.currentTarget.dataset.time || '';
                console.log(`Pengguna memilih ${timeSelected} untuk kategori ${currentMealType || addToModal?.getAttribute('data-current-meal')}.`);
                // TODO: navigasi ke halaman Scan/Search:
                // window.location.href = `../input/scan.html?meal=${currentMealType}&time=${timeSelected}`;
                if (addToModal) addToModal.style.display = 'none';
            });
        });
    }

    // 6. Logika untuk Pop-up "Notify Me"
    if (closeNotifyBtn) {
        closeNotifyBtn.addEventListener('click', () => {
            if (notifyMeModal) notifyMeModal.style.display = 'none';
            // Simpan ke state.js bila perlu
            alert('Waktu notifikasi disimpan!');
        });
    }

    // Panggil fungsi rendering saat halaman dimuat
    renderCalorieSummary();
    renderMealLog();
});