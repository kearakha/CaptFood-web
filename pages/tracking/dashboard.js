// pages/tracking/dashboard.js

// Fungsi untuk me-render daftar log makanan harian
const renderMealLogs = (mealType, logs) => {
    const mealLogsTitle = document.getElementById('meal-logs-title');
    const mealLogsList = document.getElementById('meal-logs-list');

    if (mealLogsTitle) mealLogsTitle.textContent = `Log Makanan ${mealType.charAt(0).toUpperCase() + mealType.slice(1)}`;
    if (!mealLogsList) return;

    mealLogsList.innerHTML = ''; // Kosongkan list sebelumnya
    
    if (logs.length === 0) {
        mealLogsList.innerHTML = '<p class="text-center">Belum ada makanan yang dilog untuk waktu ini.</p>';
        return;
    }
    
    logs.forEach(log => {
        // Asumsi struktur log: { name, time, calories, protein, carbs, fat }
        const logItemHTML = `
            <div class="log-item">
                <div class="log-details">
                    <span class="log-time">${log.time}</span>
                    <h4>${log.name}</h4>
                    <p>${log.calories} Cal | ${log.protein}g P | ${log.carbs}g C | ${log.fat}g F</p>
                </div>
            </div>
        `;
        mealLogsList.insertAdjacentHTML('beforeend', logItemHTML);
    });
};

document.addEventListener('DOMContentLoaded', () => {
    // -----------------------------------------------------------
    // --- ELEMEN DOM UTAMA ---
    // -----------------------------------------------------------
    const targetCalorieEl = document.getElementById('target-calorie');
    const calorieProgressFillEl = document.getElementById('calorie-progress-fill');
    
    // Quick Access Meal Buttons
    const mealButtons = document.querySelectorAll('.meal-btn'); 
    
    // LOG BARU: Container Log Makanan Harian (untuk toggle)
    const dailyMealContainer = document.getElementById('daily-meal-logs-container');

    // Goals & Recent
    const proteinGoalStatusEl = document.querySelector('#protein-goal .goal-status');
    const carbsGoalStatusEl = document.querySelector('#carbs-goal .goal-status');
    const fatGoalStatusEl = document.querySelector('#fat-goal .goal-status');
    const recentLoggedListEl = document.getElementById('recent-logged-list');
    
    // Modals lama (dihapus/dinonaktifkan listenernya)
    // const addToModal = document.getElementById('add-to-modal'); 
    // const notifyMeModal = document.getElementById('notify-me-modal'); // Tidak digunakan lagi untuk pop-up

    let activeMeal = null; // Melacak waktu makan yang sedang aktif

    // -----------------------------------------------------------
    // --- 1. FUNGSI RENDERING DATA ---
    // -----------------------------------------------------------

    /** Menampilkan Goals Nutrisi */
    const renderNutritionGoals = (targets, consumed) => {
        const nutrients = [
            { name: 'Protein', target: targets.protein ?? 0, consumed: consumed.protein ?? 0, statusEl: proteinGoalStatusEl },
            { name: 'Carbs', target: targets.carbs ?? 0, consumed: consumed.carbs ?? 0, statusEl: carbsGoalStatusEl },
            { name: 'Fat', target: targets.fat ?? 0, consumed: consumed.fat ?? 0, statusEl: fatGoalStatusEl },
        ];
        
        nutrients.forEach(nutri => {
            const remaining = nutri.target - nutri.consumed;
            
            if (nutri.statusEl) {
                if (remaining < 0) {
                    // Status Over (Melebihi target)
                    const overAmount = Math.abs(remaining);
                    nutri.statusEl.textContent = `${overAmount}g Over`;
                    nutri.statusEl.setAttribute('data-status', 'over');
                } else {
                    // Status Left (Tersisa)
                    nutri.statusEl.textContent = `${remaining}g Left`;
                    nutri.statusEl.setAttribute('data-status', 'left');
                }
            }
        });
    };

    /** Menampilkan ringkasan Kalori dan memanggil render Nutrisi */
    const renderCalorieSummary = () => {
        const dailyLog = typeof getDailyLog === 'function' ? getDailyLog() : { 
            calorie: 0, protein: 0, carbs: 0, fat: 0, goal: 2500 
        };
        const appState = typeof getAppState === 'function' ? getAppState() : { 
            user: { 
                dailyCalorieGoal: 2500, 
                targetNutrients: { protein: 120, carbs: 300, fat: 60 } 
            } 
        };
        
        const target = dailyLog.goal ?? 2500;
        const consumed = dailyLog.calorie ?? 0;
        const remaining = target - consumed;
        
        console.log('=== Calorie Summary Debug ===');
        console.log('Target:', target);
        console.log('Consumed:', consumed);
        console.log('Remaining:', remaining);
        console.log('Progress element:', calorieProgressFillEl);
        
        // Update tampilan Kalori Tersisa
        if (targetCalorieEl) {
            targetCalorieEl.textContent = Math.abs(remaining).toLocaleString('id-ID');
    
            const smallText = targetCalorieEl.nextElementSibling;
            if (smallText && smallText.tagName === 'SMALL') {
                smallText.textContent = remaining >= 0 ? 'Calories left' : 'Calories Over';
            }
        }
    
        if (calorieProgressFillEl) {
            let percentage = (consumed / target) * 100;
            
            console.log('Percentage calculated:', percentage);
            
            if (consumed > target) {
                percentage = 100;
                calorieProgressFillEl.style.backgroundColor = '#ff3b30';
            } else {
                calorieProgressFillEl.style.backgroundColor = '#34c759';
            }
            
            const finalWidth = Math.min(percentage, 100);
            console.log('Final width to set:', finalWidth + '%');
            
            // PERBAIKAN: Set width dengan !important dan tanpa transition dulu
            calorieProgressFillEl.style.cssText = `
                width: ${finalWidth}% !important;
                background-color: ${consumed > target ? '#ff3b30' : '#34c759'};
                transition: none;
            `;
            
            console.log('Width after set:', calorieProgressFillEl.style.width);
            console.log('Computed width:', window.getComputedStyle(calorieProgressFillEl).width);
        }
        
        const consumedNutrients = {
            protein: dailyLog.protein ?? 0,
            carbs: dailyLog.carbs ?? 0,
            fat: dailyLog.fat ?? 0
        };
    
        console.log('Consumed nutrients:', consumedNutrients);
        renderNutritionGoals(appState.user.targetNutrients || {}, consumedNutrients);
    };


    /** Menampilkan Daftar Makanan yang Baru Dicatat */
    /** Menampilkan Daftar Makanan yang Baru Dicatat */
const renderRecentLogged = () => {
    // PERBAIKAN: Gunakan fungsi getRecentMeals() yang baru
    const meals = typeof getRecentMeals === 'function' ? getRecentMeals() : [];
    
    if (!recentLoggedListEl) return;
    
    recentLoggedListEl.innerHTML = '';
    
    if (meals.length === 0) {
        recentLoggedListEl.innerHTML = '<p class="text-center text-gray-500">Belum ada makanan yang dicatat hari ini.</p>';
        return;
    }
    
    meals.forEach(meal => {
        const nutrientsHTML = `
            ${meal.nutrients?.p ?? 0}g <i class="fas fa-drumstick-bite"></i> 
            ${meal.nutrients?.c ?? 0}g <i class="fas fa-bread-slice"></i> 
            ${meal.nutrients?.f ?? 0}g <i class="fas fa-cheese"></i>
        `;

        const imageUrl = meal.imageUrl || 'https://images.unsplash.com/photo-1630315500315-43112e2bfd88?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2146';
        const protein = meal.protein ?? 0;
        const carbs = meal.carbs ?? 0;
        const fat = meal.fat ?? 0;
        
        const itemHTML = `
            <div class="logged-item">
                <div class="logged-image-placeholder">
                    <img src="${imageUrl}" alt="${meal.name}">
                </div>
                <div class="logged-details">
                    <p class="logged-food-name">${meal.foodName}</p>
                    <small class="logged-meal-type">${meal.mealType}</small>
                    <p class="logged-calorie">${meal.calories} Calories</p>
                    <p class="logged-nutrients">${nutrientsHTML}</p>
                </div>
                <div class="logged-time">${meal.time}</div>
            </div>
        `;
        
        recentLoggedListEl.insertAdjacentHTML('beforeend', itemHTML);
    });
};

    // -----------------------------------------------------------
    // --- 2. LOGIKA INTERAKSI TOMBOL ---
    // -----------------------------------------------------------
    
    // *PERUBAHAN* Logika Tombol Waktu Makan (Toggle Log Makanan)
    if (mealButtons && mealButtons.length) {
        mealButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const mealType = e.currentTarget.dataset.meal; // 'breakfast', 'lunch', dll.
                
                if (!dailyMealContainer) return;

                // 1. Cek apakah tombol yang sama ditekan lagi (untuk menutup)
                if (activeMeal === mealType) {
                    dailyMealContainer.style.display = 'none';
                    e.currentTarget.classList.remove('active');
                    activeMeal = null;
                    return;
                }
                
                // 2. Ambil data log (Fungsi ini harus ada di state.js)
                // getMealLogs(mealType) harus mengembalikan array log untuk waktu makan tersebut
                const logs = typeof getMealLogs === 'function' ? getMealLogs(mealType) : [];
                
                // 3. Tampilkan/Update container
                renderMealLogs(mealType, logs);
                dailyMealContainer.style.display = 'block';
                
                // 4. Update status active pada tombol
                mealButtons.forEach(btn => btn.classList.remove('active'));
                e.currentTarget.classList.add('active');
                activeMeal = mealType;
            });
        });
    }

    const appState = typeof getAppState === 'function' ? getAppState() : { 
        // Data Default/Placeholder jika state.js GAGAL:
        user: { targetCalorie: 2000, targetNutrients: { protein: 100, carbs: 200, fat: 50 } },
        // ...
    };

    // Panggil fungsi rendering data
    // renderCalorieSummary(); 
    // renderRecentLogged(); 
    // renderNutritionGoals(
    //     appState.user.targetNutrients || {}, 
    //     consumedNutrients // Didefinisikan di Perbaikan 1 sebelumnya
    // );
    const initializeDashboard = () => {
        console.log('=== Initializing Dashboard ===');
        
        if (typeof getAppState !== 'function' || typeof getDailyLog !== 'function') {
            console.error('State functions not available!');
            return;
        }
        
        const state = getAppState();
        console.log('Current state:', state);
        
        if (!state || !state.dailyLog) {
            console.error('State not properly loaded!');
            return;
        }
        
        console.log('Rendering dashboard components...');
        renderCalorieSummary(); 
        renderRecentLogged();
    };
    
    // POLLING: Cek state sampai ready
    let attempts = 0;
    const maxAttempts = 10;
    
    const checkAndInit = () => {
        attempts++;
        console.log(`Attempt ${attempts}: Checking if state is ready...`);
        
        if (typeof getAppState === 'function') {
            const state = getAppState();
            if (state && state.dailyLog && Array.isArray(state.dailyLog.meals)) {
                console.log('✅ State is ready! Initializing...');
                initializeDashboard();
                
                // Double render untuk stabilitas
                setTimeout(() => {
                    console.log('=== Double render ===');
                    renderCalorieSummary();
                }, 200);
                return;
            }
        }
        
        if (attempts < maxAttempts) {
            setTimeout(checkAndInit, 100);
        } else {
            console.error('❌ State failed to load after', maxAttempts, 'attempts');
        }
    };
    
    // Mulai polling
    checkAndInit();
});