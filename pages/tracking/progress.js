// pages/tracking/progress.js

// Deklarasikan variabel chart di lingkup luar agar bisa diakses dan dihancurkan oleh fungsi
let calorieChart, weightChart, nutrientChart; 

// Fungsi helper untuk menghitung BMI
const calculateBMI = (weightKg, heightMeters) => {
    if (!weightKg || !heightMeters || weightKg === 'N/A') return { value: 0, status: 'N/A' };
    const bmi = weightKg / (heightMeters * heightMeters);
    
    let status = 'Unknown';
    if (bmi < 18.5) status = 'Underweight';
    else if (bmi >= 18.5 && bmi < 24.9) status = 'Normal';
    else if (bmi >= 25 && bmi < 29.9) status = 'Overweight';
    else if (bmi >= 30) status = 'Obese';
    
    return { value: parseFloat(bmi.toFixed(1)), status };
};

// FUNGSI BARU: Untuk menghancurkan instance chart yang ada
const destroyChart = (chartInstance) => {
    if (chartInstance && typeof chartInstance.destroy === 'function') {
        chartInstance.destroy();
    }
};


document.addEventListener('DOMContentLoaded', () => {
    // 1. Elemen DOM
    const calorieChartCanvas = document.getElementById('calorie-trend-chart');
    const weightChartCanvas = document.getElementById('weight-trend-chart'); 
    const nutrientChartCanvas = document.getElementById('nutrient-breakdown-chart');
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    // Elemen Harian
    const currentDateDisplay = document.getElementById('current-date-display');
    const prevDayBtn = document.getElementById('prev-day-btn');
    const nextDayBtn = document.getElementById('next-day-btn');
    const dailyCalorieEl = document.getElementById('daily-calorie');
    const dailyProteinEl = document.getElementById('daily-protein');
    const dailyCarbsEl = document.getElementById('daily-carbs');
    const dailyFatEl = document.getElementById('daily-fat');
    
    // Elemen Metrik Tubuh
    const currentWeightEl = document.getElementById('current-weight');
    const goalWeightEl = document.getElementById('goal-weight');
    const currentBmiEl = document.getElementById('current-bmi');
    const bmiStatusEl = document.getElementById('bmi-status');

    // Elemen Update Berat Saat Ini
    const updateWeightBtn = document.getElementById('update-weight-btn');
    const weightModal = document.getElementById('weight-update-modal');
    const newWeightInput = document.getElementById('new-weight-input');
    const saveWeightBtn = document.getElementById('save-weight-btn');
    const closeWeightModalBtn = document.getElementById('close-weight-modal');

    // Elemen Update Target Berat
    const updateTargetBtn = document.getElementById('update-target-btn');
    const targetModal = document.getElementById('target-update-modal');
    const newTargetInput = document.getElementById('new-target-input');
    const saveTargetBtn = document.getElementById('save-target-btn');
    const closeTargetModalBtn = document.getElementById('close-target-modal');

    let currentDay = new Date(); 
    
    // Sembunyikan placeholder setelah chart.js siap
    const hidePlaceholders = () => {
        document.querySelectorAll('.chart-placeholder').forEach(el => el.style.display = 'none');
    };

    const getWeightTrendData = (appState) => {
        const history = appState.history.weightTrend;
        const labels = history.map(item => item.label);
        const values = history.map(item => item.weight);
        return { labels, values, goal: appState.user.targetWeight };
    };

    // 2. Render Metrik Tubuh (Weight & BMI)
    const renderBodyMetrics = (appState) => {
        const user = appState.user || {};
        const weight = user.currentWeight || 'N/A';
        const target = user.targetWeight || 'N/A'; 
        const heightM = (user.heightCm / 100) || 0;
        
        const { value: bmiValue, status: bmiStatus } = calculateBMI(weight, heightM);

        if (currentWeightEl) currentWeightEl.textContent = weight;
        if (goalWeightEl) goalWeightEl.textContent = target; 
        
        if (currentBmiEl) currentBmiEl.textContent = bmiValue;
        if (bmiStatusEl) {
            bmiStatusEl.textContent = bmiStatus;
            bmiStatusEl.className = `metric-unit bmi-status-${bmiStatus.toLowerCase().replace(/\s/g, '-')}`; 
        }
    
        initWeightChart(appState);
    };

    // 3. Render Data Harian (Filter Day)
    const renderDailySummary = (date) => {
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        currentDateDisplay.textContent = date.toLocaleDateString('id-ID', options);
        
        const today = new Date();
        if (date.toDateString() === today.toDateString()) {
            currentDateDisplay.textContent = 'Hari Ini';
            nextDayBtn.disabled = true;
        } else {
            nextDayBtn.disabled = date.getTime() > today.getTime();
        }

        // Ambil data dari state.js
        const logData = typeof getDailyLog === 'function' ? getDailyLog(date) : { calorie: 2100, protein: 120, carbs: 280, fat: 55 }; 

        if (dailyCalorieEl) dailyCalorieEl.textContent = logData.calorie;
        if (dailyProteinEl) dailyProteinEl.textContent = `${logData.protein}g`;
        if (dailyCarbsEl) dailyCarbsEl.textContent = `${logData.carbs}g`;
        if (dailyFatEl) dailyFatEl.textContent = `${logData.fat}g`;
    };

    // 4. Inisialisasi Grafik Weight (Tren Berat Badan)
    const initWeightChart = (appState) => {
        destroyChart(weightChart); 
        // ... (Kode Inisialisasi Chart Weight) ...
        const data = getWeightTrendData(appState);
        const targetWeight = appState.user.targetWeight;

        const minValue = Math.min(...data.values, targetWeight) - 1; 
        const maxValue = Math.max(...data.values, targetWeight) + 1;

        if (weightChartCanvas) { // FIX: Pastikan canvas ada
            weightChart = new Chart(weightChartCanvas, {
                type: 'line',
                data: {
                    labels: data.labels,
                    datasets: [{
                        label: 'Berat Badan',
                        data: data.values,
                        borderColor: '#007aff',
                        tension: 0.4
                    }, {
                        label: 'Target Berat',
                        data: data.labels.map(() => data.goal), 
                        borderColor: '#ff3b30', 
                        borderDash: [5, 5],
                        pointRadius: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: false, 
                            min: minValue, 
                            max: maxValue, 
                            ticks: { stepSize: 0.5 } 
                        }
                    },
                    plugins: {
                        title: {
                            display: true,
                            text: 'Tren Berat Badan vs Target',
                            font: { size: 14 }
                        }
                    }
                }
            });
        }
    };

    // 5. Inisialisasi Grafik Kalori
    const initCalorieChart = (period = 'weekly') => {
        destroyChart(calorieChart); 
        
        const appState = typeof getAppState === 'function' ? getAppState() : {};
        const data = period === 'weekly' ? 
        { labels: appState?.history?.weeklyCalorieAvg?.map(i => i.label) || ['Sen', 'Sel', 'Rab'], values: appState?.history?.weeklyCalorieAvg?.map(i => i.calorie) || [1900, 2000, 1950] } :
        { labels: ['Wk 1', 'Wk 2'], values: [1950, 2010] };

        if (calorieChartCanvas) { // FIX: Pastikan canvas ada
            calorieChart = new Chart(calorieChartCanvas, {
                type: 'line',
                data: {
                    labels: data.labels,
                    datasets: [{
                        label: 'Kalori Rata-Rata',
                        data: data.values,
                        borderColor: '#007aff',
                        backgroundColor: 'rgba(0, 122, 255, 0.1)',
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { beginAtZero: false } }
                }
            });
        }
    };

    // 6. Inisialisasi Grafik Nutrisi
    const initNutrientChart = () => {
        destroyChart(nutrientChart);

        const logData = typeof getDailyLog === 'function' ? getDailyLog(new Date()) : { macroRatio: [40, 40, 20] };

        if (nutrientChartCanvas) { // FIX: Pastikan canvas ada
            nutrientChart = new Chart(nutrientChartCanvas, {
                type: 'doughnut',
                data: {
                    labels: ['Protein', 'Karbohidrat', 'Lemak'],
                    datasets: [{
                        data: logData.macroRatio,
                        backgroundColor: ['#34c759', '#ff9500', '#5856d6'], 
                        hoverOffset: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { 
                        legend: { position: 'bottom', labels: { boxWidth: 10, padding: 10 } } 
                    },
                    layout: { padding: 10 }
                }
            });
        }
    };

    // FUNGSI UPDATE BERAT SAAT INI
    const toggleWeightModal = (show) => {
        if (weightModal) { // FIX: Pastikan modal ada
            weightModal.style.display = show ? 'flex' : 'none'; 
            if (show && newWeightInput) newWeightInput.focus();
        }
    };

    const handleSaveWeight = () => {
        if (!newWeightInput) { alert("Error: Input berat tidak ditemukan."); return; } // FIX: Pengecekan input
        if (typeof getAppState !== 'function' || typeof updateCurrentWeight !== 'function') { alert("Error: Fungsi state.js tidak dimuat. Pastikan file state.js sudah benar."); return; } // FIX: Pengecekan fungsi state

        const newWeight = parseFloat(newWeightInput.value);
        
        if (isNaN(newWeight) || newWeight <= 0) {
            alert("Mohon masukkan berat badan yang valid (angka positif).");
            return;
        }

        if (updateCurrentWeight(newWeight)) {
            const updatedState = getAppState(); 
            renderBodyMetrics(updatedState);
            toggleWeightModal(false);
            newWeightInput.value = '';
            alert(`Berat badan berhasil diperbarui menjadi ${newWeight} kg dan dicatat dalam tren.`);
        } else {
            alert("Gagal memperbarui berat badan.");
        }
    };
    
    // FUNGSI UPDATE TARGET BERAT
    const toggleTargetModal = (show) => {
        if (targetModal) { // FIX: Pastikan modal ada
            targetModal.style.display = show ? 'flex' : 'none'; 
            if (show && newTargetInput) newTargetInput.focus();
        }
    };
    
    const handleSaveTarget = () => {
        if (!newTargetInput) { alert("Error: Input target tidak ditemukan."); return; } // FIX: Pengecekan input
        if (typeof getAppState !== 'function' || typeof updateTargetWeight !== 'function') { alert("Error: Fungsi state.js tidak dimuat. Pastikan file state.js sudah benar."); return; } // FIX: Pengecekan fungsi state

        const newTarget = parseFloat(newTargetInput.value);
        
        if (isNaN(newTarget) || newTarget <= 0) {
            alert("Mohon masukkan target berat yang valid (angka positif).");
            return;
        }

        if (updateTargetWeight(newTarget)) {
            const updatedState = getAppState(); 
            renderBodyMetrics(updatedState);
            toggleTargetModal(false);
            newTargetInput.value = '';
            alert(`Target berat badan berhasil diperbarui menjadi ${newTarget} kg.`);
        } else {
            alert("Gagal memperbarui target berat badan.");
        }
    };

    // -----------------------------------------------------------
    // --- EVENT LISTENERS ---
    // -----------------------------------------------------------
    
    // Logika Navigasi Hari
    prevDayBtn.addEventListener('click', () => { currentDay.setDate(currentDay.getDate() - 1); renderDailySummary(currentDay); });
    nextDayBtn.addEventListener('click', () => { 
        const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
        if (currentDay.getTime() < tomorrow.getTime()) { 
            currentDay.setDate(currentDay.getDate() + 1); renderDailySummary(currentDay);
        }
    });

    // Logika Tombol Filter Mingguan/Bulanan
    filterButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            initCalorieChart(e.target.dataset.period);
        });
    });

    // EVENT LISTENERS BERAT SAAT INI
    if (updateWeightBtn) {
        updateWeightBtn.addEventListener('click', () => {
            if (typeof getAppState !== 'function') { alert("Error: Fungsi getAppState() tidak dimuat. Cek state.js."); return; } // FIX: Pengecekan fungsi
            const currentAppState = getAppState(); 
            if (newWeightInput && currentAppState.user.currentWeight) {
                newWeightInput.value = currentAppState.user.currentWeight; 
            }
            toggleWeightModal(true);
        });
    }
    if (closeWeightModalBtn) closeWeightModalBtn.addEventListener('click', () => toggleWeightModal(false));
    if (saveWeightBtn) saveWeightBtn.addEventListener('click', handleSaveWeight);
    if (weightModal) weightModal.addEventListener('click', (e) => { if (e.target === weightModal) toggleWeightModal(false); });
    
    // EVENT LISTENERS TARGET BERAT
    if (updateTargetBtn) {
        updateTargetBtn.addEventListener('click', () => {
            if (typeof getAppState !== 'function') { alert("Error: Fungsi getAppState() tidak dimuat. Cek state.js."); return; } // FIX: Pengecekan fungsi
            const currentAppState = getAppState(); 
            if (newTargetInput && currentAppState.user.targetWeight) {
                newTargetInput.value = currentAppState.user.targetWeight; 
            }
            toggleTargetModal(true);
        });
    }
    if (closeTargetModalBtn) closeTargetModalBtn.addEventListener('click', () => toggleTargetModal(false));
    if (saveTargetBtn) saveTargetBtn.addEventListener('click', handleSaveTarget);
    if (targetModal) targetModal.addEventListener('click', (e) => { if (e.target === targetModal) toggleTargetModal(false); });
    
    
    // -----------------------------------------------------------
    // --- INISIALISASI AKHIR ---
    // -----------------------------------------------------------
    
    // FIX: Pastikan getAppState() ada sebelum dipanggil
    const appState = typeof getAppState === 'function' ? getAppState() : { 
        user: { heightCm: 180, currentWeight: 86.0, targetWeight: 75.0 },
        history: { 
            weightTrend: [ { label: 'M1', weight: 87.0 }, { label: 'M5', weight: 86.0 } ],
            weeklyCalorieAvg: [] 
        }
    };
    
    renderBodyMetrics(appState); 
    renderDailySummary(currentDay); 
    initCalorieChart('weekly'); 
    initNutrientChart(); 
    
    hidePlaceholders(); 

    function initProgress() {
        console.log('=== Initializing Progress Page ===');
        
        // Cek wajib: Pastikan fungsi state sudah tersedia
        if (typeof getAppState !== 'function' || typeof getDailyLog !== 'function') {
            console.error('❌ State functions are not available!');
            return;
        }
        
        renderBodyMetrics();
        renderDailySummary();
        renderNutrientChart();
        renderWeightTrendChart();
        renderCalorieTrendChart();
        
        console.log('✅ Progress page initialized');
    }
    
    // ➡️ KRUSIAL: Gunakan timeout yang aman
    setTimeout(initProgress, 150);
});