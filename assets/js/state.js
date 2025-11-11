// assets/js/state.js

/**
 * Mengelola semua data state aplikasi menggunakan localStorage.
 */

const APP_KEY = 'CaptFoodApp';

// Data default
const DEFAULT_STATE = {
    user: {
        name: "Rakha",
        heightCm: 180,
        currentWeight: 80,
        targetWeight: 70.0,
        dailyCalorieGoal: 2500,
        targetNutrients: { protein: 120, carbs: 300, fat: 60 }
    },

    dailyLog: {
        date: new Date().toDateString(),
        calorieConsumed: 1080,
        proteinGrams: 100,
        carbsGrams: 75,
        fatGrams: 42,
        meals: [
            { 
                type: 'Breakfast', 
                name: 'Roti Keju Telur', 
                calories: 230, 
                protein: 20, 
                carbs: 10, 
                fat: 9, 
                time: '07:30' 
            },
            { 
                type: 'Lunch', 
                name: 'Ayam Dada Panggang', 
                calories: 350, 
                protein: 45, 
                carbs: 5, 
                fat: 18, 
                time: '13:09' 
            },
            { 
                type: 'Dinner', 
                name: 'Bubur Ayam', 
                calories: 500, 
                protein: 35, 
                carbs: 60, 
                fat: 15, 
                time: '19:00' 
            },
        ],
    },

    history: {
        weightTrend: [
            { label: 'M1', weight: 76.5 },
            { label: 'M2', weight: 76.0 },
            { label: 'M3', weight: 75.5 },
            { label: 'M4', weight: 75.0 },
            { label: 'M5', weight: 74.5 },
        ],
        weeklyCalorieAvg: [
            { label: 'Sen', calorie: 1800 },
            { label: 'Sel', calorie: 2100 },
            { label: 'Rab', calorie: 1750 },
            { label: 'Kam', calorie: 1950 },
            { label: 'Jum', calorie: 2200 },
            { label: 'Sab', calorie: 1850 },
            { label: 'Min', calorie: 2050 },
        ],
    }
};

let currentAppState = JSON.parse(JSON.stringify(DEFAULT_STATE)); 

// ----------------------------------------------------
// FUNGSI UTAMA
// ----------------------------------------------------

function saveAppState() {
    localStorage.setItem(APP_KEY, JSON.stringify(currentAppState));
    console.log('State saved:', currentAppState);
}

function loadAppState() {
    const serializedState = localStorage.getItem(APP_KEY);
    
    if (serializedState === null) {
        console.log('No state in localStorage, using default');
        return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
    
    try {
        const loaded = JSON.parse(serializedState);
        console.log('State loaded from localStorage:', loaded);
        return loaded;
    } catch (e) {
        console.error("Failed to parse state, using default.", e);
        return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
}

function getAppState() {
    return currentAppState;
}

/**
 * PERBAIKAN: Mendapatkan data log harian
 */
function getDailyLog() {
    const dailyLog = currentAppState.dailyLog || DEFAULT_STATE.dailyLog;
    const user = currentAppState.user || DEFAULT_STATE.user;
    
    // Hitung total dari meals array
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    
    // Pastikan meals adalah array
    if (Array.isArray(dailyLog.meals)) {
        dailyLog.meals.forEach(meal => {
            totalCalories += meal.calories || 0;
            totalProtein += meal.protein || 0;
            totalCarbs += meal.carbs || 0;
            totalFat += meal.fat || 0;
        });
    } else {
        console.warn('dailyLog.meals is not an array:', dailyLog.meals);
    }
    
    // Jika masih 0, gunakan nilai dari calorieConsumed
    if (totalCalories === 0) {
        totalCalories = dailyLog.calorieConsumed || 0;
        totalProtein = dailyLog.proteinGrams || 0;
        totalCarbs = dailyLog.carbsGrams || 0;
        totalFat = dailyLog.fatGrams || 0;
    }
    
    const totalGrams = totalProtein + totalCarbs + totalFat;
    const ratioMultiplier = totalGrams > 0 ? 100 / totalGrams : 0;

    const result = {
        calorie: totalCalories,
        protein: totalProtein,
        carbs: totalCarbs,
        fat: totalFat,
        goal: user.dailyCalorieGoal,
        recentMeal: dailyLog.meals || [],
        macroRatio: [
            totalProtein * ratioMultiplier,
            totalCarbs * ratioMultiplier,
            totalFat * ratioMultiplier,
        ]
    };
    
    console.log('getDailyLog result:', result);
    return result;
}

/**
 * PERBAIKAN: Mendapatkan meal logs berdasarkan tipe
 */
function getMealLogs(mealType) {
    const dailyLog = currentAppState.dailyLog || DEFAULT_STATE.dailyLog;
    const allMeals = dailyLog.meals;
    
    // Validasi array
    if (!Array.isArray(allMeals)) {
        console.error('meals is not an array:', allMeals);
        return [];
    }
    
    const normalizedType = mealType.toLowerCase();
    
    return allMeals.filter(meal => {
        return meal.type && meal.type.toLowerCase() === normalizedType;
    });
}

/**
 * PERBAIKAN: Mendapatkan recent meals
 */
function getRecentMeals() {
    const dailyLog = currentAppState.dailyLog || DEFAULT_STATE.dailyLog;
    const allMeals = dailyLog.meals;
    
    // Validasi array
    if (!Array.isArray(allMeals)) {
        console.error('meals is not an array:', allMeals);
        return [];
    }
    
    // Ambil 3 terakhir dan reverse
    return allMeals.slice(-3).reverse().map(meal => ({
        foodName: meal.name,
        mealType: meal.type,
        calories: meal.calories,
        time: meal.time,
        nutrients: {
            p: meal.protein || 0,
            c: meal.carbs || 0,
            f: meal.fat || 0
        }
    }));
}

function updateCurrentWeight(newWeight) {
    if (newWeight > 0) {
        currentAppState.user.currentWeight = newWeight;
        
        const dateStr = new Date().toLocaleDateString('id-ID', { month: 'short', day: 'numeric' });
        currentAppState.history.weightTrend.push({
            label: dateStr,
            weight: newWeight
        });
        
        saveAppState();
        return true; 
    }
    return false;
}

function updateTargetWeight(newTarget) {
    if (newTarget > 0) {
        currentAppState.user.targetWeight = newTarget;
        saveAppState();
        return true;
    }
    return false;
}

// ----------------------------------------------------
// INISIALISASI
// ----------------------------------------------------

console.log('=== Initializing state.js ===');

// ✅ PERBAIKAN: Load state dengan benar
try {
    currentAppState = loadAppState();
    
    // Jika localStorage kosong, simpan default
    if (localStorage.getItem(APP_KEY) === null) {
        console.log('💾 First time - saving default state');
        saveAppState();
    }
    
    console.log('✅ State initialized successfully');
    console.log('Current state:', currentAppState);
    
} catch (e) {
    console.error('❌ Failed to initialize state:', e);
    currentAppState = JSON.parse(JSON.stringify(DEFAULT_STATE));
}