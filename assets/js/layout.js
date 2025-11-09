// assets/js/layout.js

// Ikon di sini adalah Font Awesome/Emoji. Pastikan Font Awesome ditautkan di HTML.
// assets/js/layout.js

// --- 1. DEFINISI HEADER (Navbar Atas) ---
// CaptFood (Kiri), Notifikasi dan Profile/Settings (Kanan)
const headerHTML = `
    <header class="app-header">
        <div class="app-logo">CaptFood</div>
        <div class="header-icons">
            <a href="#" class="notification-icon"><i class="fas fa-bell"></i></a> 
            <a href="#" class="profile-icon"><i class="fas fa-user"></i></a> 
        </div>
    </header>
`;

// --- 2. DEFINISI FOOTER (Navigasi Bawah) ---
// Dashboard, Scan (Besar di Tengah), Progress (Asumsi)
const footerHTML = `
    <footer class="app-footer-nav">
        <a href="../tracking/dashboard.html" class="nav-item" data-page="dashboard">
            <i class="fas fa-home"></i>
            <span>Dashboard</span>
        </a>
        
        <a href="../input/scan.html" class="nav-item nav-scan-btn" data-page="scan">
            <i class="fas fa-camera"></i>
        </a>
        
        <a href="../tracking/progress.html" class="nav-item" data-page="progress">
            <i class="fas fa-chart-line"></i> 
            <span>Progress</span>
        </a>
    </footer>
`;

const injectLayout = () => {
    // Suntikkan Header
    const headerPlaceholder = document.getElementById('header-placeholder');
    if (headerPlaceholder) {
        headerPlaceholder.innerHTML = headerHTML;
    }
    
    // Suntikkan Footer
    const footerPlaceholder = document.getElementById('footer-placeholder');
    if (footerPlaceholder) {
        footerPlaceholder.innerHTML = footerHTML;
        updateActiveNav();
    }
};

const updateActiveNav = () => {
    const path = window.location.pathname;
    const navItems = document.querySelectorAll('.app-footer-nav .nav-item');
    
    navItems.forEach(item => {
        item.classList.remove('active');
        const pageName = item.getAttribute('data-page');

        // Logic sederhana: cek apakah path URL mengandung nama halaman
        if (path.includes(pageName)) {
            item.classList.add('active');
        }
    });
};

document.addEventListener('DOMContentLoaded', injectLayout);