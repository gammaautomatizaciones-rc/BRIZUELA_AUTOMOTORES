// Animaciones optimizadas y livianas para mejor rendimiento
document.addEventListener('DOMContentLoaded', function() {

    // Solo animación esencial de entrada para cards
    const cards = document.querySelectorAll('.auto-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'all 0.5s ease-out';

        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100); // Delay escalonado simple
    });

    // Solo animación esencial para secciones
    const sections = document.querySelectorAll('section');
    sections.forEach((section, index) => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'all 0.6s ease-out';

        setTimeout(() => {
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        }, 200 + (index * 150));
    });

    // Efecto simple para el carrito flotante
    const carritoFlotante = document.getElementById('carrito-flotante');
    if (carritoFlotante) {
        setTimeout(() => {
            carritoFlotante.style.transition = 'all 0.8s ease-out';
            carritoFlotante.style.transform = 'translateX(0) scale(1)';
        }, 1500);
    }

    // Efecto simple de scroll para elementos importantes
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const headerVideo = document.querySelector('.header-video');

        // Solo parallax sutil en desktop
        if (headerVideo && window.innerWidth > 768) {
            const rate = scrolled * -0.3;
            headerVideo.style.transform = `translateY(${rate}px)`;
        }
    });

    // Animaciones CSS optimizadas
    const style = document.createElement('style');
    style.textContent = `
        /* Solo animaciones esenciales y optimizadas */
        @keyframes gentlePulse {
            0%, 100% { box-shadow: 0 4px 15px rgba(40, 167, 69, 0.3); }
            50% { box-shadow: 0 6px 20px rgba(40, 167, 69, 0.5); }
        }

        /* Hover optimizados */
        .auto-card:hover {
            transform: translateY(-3px) !important;
            transition: all 0.2s ease !important;
        }

        .auto-card:hover .auto-card-content {
            transform: translateY(-2px);
            transition: transform 0.2s ease;
        }

        /* Botones con efectos simples */
        .filtro-btn:hover {
            transform: translateY(-1px) scale(1.02);
        }

        .auto-card button:hover {
            transform: translateY(-1px);
        }

        /* Carrito flotante optimizado */
        #carrito-flotante {
            transform: translateX(20px) scale(0.9);
        }
    `;
    document.head.appendChild(style);

});
