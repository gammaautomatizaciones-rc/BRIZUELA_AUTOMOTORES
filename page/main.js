// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    // Inicializar navbar y navegación suave
    initNavbar();
    initSmoothScroll();

    // Inicializar catálogo después de un breve delay para asegurar que todos los scripts estén cargados
    setTimeout(() => {
        if (typeof initCatalog === 'function') {
            initCatalog();
        }
    }, 100);

    // Fallback: Ocultar loading screen después de 10 segundos si algo falla
    setTimeout(() => {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen && loadingScreen.style.display !== 'none') {
            console.log('⏰ Fallback: Ocultando pantalla de carga...');
            loadingScreen.classList.add('fade-out');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 800);
        }
    }, 10000);

    // Fallback adicional para móviles (5 segundos extra)
    setTimeout(() => {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen && (loadingScreen.style.display !== 'none' || loadingScreen.offsetHeight > 0)) {
            console.log('📱 Fallback móvil: Forzando ocultamiento de pantalla de carga');
            loadingScreen.style.display = 'none !important';
            loadingScreen.style.opacity = '0 !important';
            loadingScreen.style.visibility = 'hidden !important';
        }
    }, 15000);

    // Actualización automática removida - solo manual cuando sea necesario
});

// Los event listeners para los modales de decisión y carrito están en carrito.js

/* Funcionalidad del Navbar Responsive */
function initNavbar() {
    const navbarToggle = document.getElementById('navbar-toggle');
    const navbarMenu = document.getElementById('navbar-menu');

    if (navbarToggle && navbarMenu) {
        navbarToggle.addEventListener('click', function() {
            navbarToggle.classList.toggle('active');
            navbarMenu.classList.toggle('active');
        });

        // Cerrar menú al hacer click en un enlace
        const navbarLinks = navbarMenu.querySelectorAll('.navbar-link');
        navbarLinks.forEach(link => {
            link.addEventListener('click', () => {
                navbarToggle.classList.remove('active');
                navbarMenu.classList.remove('active');
            });
        });

        // Cerrar menú al hacer click fuera
        document.addEventListener('click', (e) => {
            if (!navbarToggle.contains(e.target) && !navbarMenu.contains(e.target)) {
                navbarToggle.classList.remove('active');
                navbarMenu.classList.remove('active');
            }
        });
    }
}

/* Smooth Scroll para navegación */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerOffset = 80; // Altura del navbar
                const elementPosition = target.offsetTop;
                const offsetPosition = elementPosition - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/* Actualizar navbar activo según scroll */
function updateActiveNavbarLink() {
    const sections = document.querySelectorAll('section[id]');
    const navbarLinks = document.querySelectorAll('.navbar-link');

    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        if (window.pageYOffset >= sectionTop) {
            current = section.getAttribute('id');
        }
    });

    navbarLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

// Actualizar navbar activo en scroll
window.addEventListener('scroll', updateActiveNavbarLink);
