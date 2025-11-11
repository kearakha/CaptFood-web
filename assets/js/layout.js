// assets/js/layout.js

// --- 1. DEFINISI HEADER (Navbar Atas) ---
const headerHTML = `
    <header class="app-header">
        <div class="app-logo">CaptFood</div>
        <div class="header-icons">
            
            <div class="notification-container">
                <a href="#" class="notification-icon" id="notification-btn-layout">
                    <i class="fas fa-bell"></i>
                </a> 
                
                <div class="header-dropdown notification-dropdown" id="notification-dropdown" style="display:none;">
                    <div class="dropdown-header">Notifikasi (2 Baru)</div>
                    <div class="dropdown-item">
                        <p>🔔 Waktunya Sarapan! (07:00)</p>
                    </div>
                    <div class="dropdown-item">
                        <p>📈 Target berat badan tercapai!</p>
                    </div>
                    <div class="dropdown-footer">Lihat Semua</div>
                </div>
            </div>
            
            <div class="profile-container">
                <a href="#" class="profile-icon" id="profile-btn-layout">
                    <i class="fas fa-user"></i>
                </a> 
                
                <div class="header-dropdown profile-dropdown" id="profile-dropdown" style="display:none;">
                    <div class="dropdown-header">Akun Saya</div>
                    
                    <a href="../user/profile.html" class="dropdown-item">
                        <i class="fas fa-id-card"></i> Lihat Akun
                    </a>
                    
                    <a href="../user/settings.html" class="dropdown-item">
                        <i class="fas fa-cog"></i> Pengaturan
                    </a>
                    
                    <div class="dropdown-footer logout-link">
                        Keluar
                    </div>
                </div>
            </div>

        </div>
    </header>
`;

// --- 2. DEFINISI FOOTER (Navigasi Bawah) ---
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
        setupHeaderInteractions(); // Ganti nama fungsi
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
        if (path.includes(pageName)) {
            item.classList.add('active');
        }
    });
};

// --- FUNGSI BARU: Logika Toggle Notifikasi dan Akun ---
const setupHeaderInteractions = () => {
    const notificationBtn = document.getElementById('notification-btn-layout');
    const notificationDropdown = document.getElementById('notification-dropdown');
    
    const profileBtn = document.getElementById('profile-btn-layout');
    const profileDropdown = document.getElementById('profile-dropdown');
    
    // Array untuk memudahkan penanganan tutup/buka
    const dropdowns = [
        { btn: notificationBtn, el: notificationDropdown, container: document.querySelector('.notification-container') },
        { btn: profileBtn, el: profileDropdown, container: document.querySelector('.profile-container') }
    ];

    // Logika Toggle dan Tutup Dropdown
    dropdowns.forEach(({ btn, el, container }) => {
        if (btn && el) {
            btn.addEventListener('click', (e) => {
                e.preventDefault(); 
                
                // 1. Tutup dropdown lain yang sedang terbuka
                dropdowns.filter(d => d.el !== el).forEach(d => {
                    if (d.el) d.el.style.display = 'none';
                });
                
                // 2. Toggle display dropdown saat ini
                const isVisible = el.style.display === 'block';
                el.style.display = isVisible ? 'none' : 'block';
                
                e.stopPropagation(); // Mencegah window listener langsung menutupnya
            });
        }
    });

    // Tutup dropdown saat klik di luar (Global Listener)
    window.addEventListener('click', (event) => {
        dropdowns.forEach(({ btn, el, container }) => {
            if (el && btn) {
                // Cek apakah target klik BUKAN tombol, BUKAN dropdown itu sendiri, dan BUKAN di dalam containernya.
                if (event.target !== btn && !el.contains(event.target) && !btn.contains(event.target)) {
                    el.style.display = 'none';
                }
            }
        });
    });
};

document.addEventListener('DOMContentLoaded', injectLayout);