// Lógica del modal de detalle
let currentAuto;

// Función auxiliar para formatear precio
function formatPrice(price) {
    if (!price) return '0';
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function verDetalle(id) {
    // Buscar en nuestros datos del catálogo
    let auto = window.allVehicles?.find(a => a.id == id);

    // Si no está en allVehicles, buscar en currentVehicleForModal
    if (!auto && window.currentVehicleForModal && window.currentVehicleForModal.id == id) {
        auto = window.currentVehicleForModal;
    }

    if (!auto) {
        console.error('Auto no encontrado:', id);
        return;
    }
    currentAuto = auto;

    // Usar la nueva estructura del modal
    const modal = document.getElementById('modal-detalle');
    const fotos = auto.fotos && auto.fotos.length > 0 ? auto.fotos : ['assets/placeholders/auto-default.jpg'];

    // Cambiar la clase del modal para usar el nuevo CSS
    modal.className = 'modal-detalle';

    modal.innerHTML = `
        <div class="modal-content">
            <!-- Header del modal -->
            <div class="modal-detalle-header">
                <h1 class="modal-detalle-title">Detalles del Vehículo</h1>
                <button class="modal-close-btn" aria-label="Cerrar modal">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            </div>

            <!-- Body del modal -->
            <div class="modal-detalle-body">
                <!-- Sección de imagen -->
                <div class="modal-imagen">
                    <div class="carousel">
                        <div class="carousel-container">
                            ${fotos.map((foto, index) => `
                                <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
                                    <img src="${foto}" alt="${auto.nombre || auto.modelo} - Foto ${index + 1}" loading="lazy" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDIwMCAxNTAiIGZpbGw9IiNGM0Y0RjYiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIxNTAiIGZpbGw9IiNGM0Y0RjYiLz48dGV4dCB4PSIxMDAiIHk9Ijc1IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIiIGZpbGw9IiM5Q0E0QUYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuMzVlbSI+QXV0byBzaW4gZm90bzwvdGV4dD48L3N2Zz4K';">
                                </div>
                            `).join('')}
                        </div>
                        ${fotos.length > 1 ? `
                        <button class="carousel-prev" aria-label="Imagen anterior">‹</button>
                        <button class="carousel-next" aria-label="Imagen siguiente">›</button>
                        <div class="carousel-indicators">
                            ${fotos.map((_, index) => `<div class="carousel-indicator ${index === 0 ? 'active' : ''}" data-slide="${index}" aria-label="Ir a imagen ${index + 1}"></div>`).join('')}
                        </div>
                        ` : ''}
                    </div>
                </div>

                <!-- Sección de información -->
                <div class="modal-info">
                    <h1 class="auto-title">${auto.nombre || auto.modelo}</h1>
                    <p class="auto-subtitle">${auto.marca} ${auto.anio}</p>
                    <div class="auto-price">$${formatPrice(auto.precio)}</div>

                    <div class="auto-details">
                        <div class="detail-row detail-row-small">
                            <span class="detail-label">MARCA</span>
                            <span class="detail-value">${auto.marca}</span>
                        </div>
                        <div class="detail-row detail-row-small">
                            <span class="detail-label">AÑO</span>
                            <span class="detail-value">${auto.anio}</span>
                        </div>
                        <div class="detail-row detail-row-small">
                            <span class="detail-label">COMBUSTIBLE</span>
                            <span class="detail-value">${auto.combustible || 'N/A'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">KILOMETRAJE</span>
                            <span class="detail-value">${auto.km.toLocaleString()} km</span>
                        </div>
                        ${auto.transmision ? `
                        <div class="detail-row">
                            <span class="detail-label">TRANSMISIÓN</span>
                            <span class="detail-value">${auto.transmision}</span>
                        </div>
                        ` : ''}
                        ${auto.puertas ? `
                        <div class="detail-row">
                            <span class="detail-label">PUERTAS</span>
                            <span class="detail-value">${auto.puertas}</span>
                        </div>
                        ` : ''}
                        ${auto.Largo_cm ? `
                        <div class="detail-row">
                            <span class="detail-label">LARGO</span>
                            <span class="detail-value">${auto.Largo_cm} cm</span>
                        </div>
                        ` : ''}
                        <div class="detail-row">
                            <span class="detail-label">ESTADO</span>
                            <span class="detail-value">${auto.estado}</span>
                        </div>
                        ${auto.descripcion ? `
                        <div class="detail-row detail-row-full">
                            <span class="detail-label">DESCRIPCIÓN</span>
                            <span class="detail-value">${auto.descripcion}</span>
                        </div>
                        ` : ''}
                    </div>
                </div>
            </div>

            <!-- Acciones del modal -->
            <div class="modal-acciones">
                <button id="agregar-carrito" class="btn-agregar-carrito">Agregar al Carrito</button>
                <button id="cerrar-modal-detalle" class="btn-secondary">Cerrar</button>
            </div>
        </div>
    `;

    // Inicializar carrusel
    if (fotos.length > 1) {
        initCarousel();
    }

    // Event listeners
    const agregarBtn = modal.querySelector('#agregar-carrito');
    const cerrarBtn = modal.querySelector('#cerrar-modal-detalle');
    const closeBtn = modal.querySelector('.modal-close-btn');

    if (agregarBtn) {
        agregarBtn.addEventListener('click', () => {
            modal.style.display = 'none';
            modal.className = 'modal'; // Restaurar clase original
            agregarAlCarrito(currentAuto);
        });
    }

    if (cerrarBtn) {
        cerrarBtn.addEventListener('click', () => {
            modal.style.display = 'none';
            modal.className = 'modal'; // Restaurar clase original
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
            modal.className = 'modal'; // Restaurar clase original
        });
    }

    // Cerrar al hacer click fuera
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            modal.className = 'modal'; // Restaurar clase original
        }
    });

    // Mostrar el modal
    modal.style.display = 'flex';
}




// Función para inicializar el carrusel
function initCarousel() {
    const carousel = document.querySelector('.carousel');
    if (!carousel) {
        console.error('Carrusel no encontrado');
        return;
    }

    const slides = carousel.querySelectorAll('.carousel-slide');
    const prevBtn = carousel.querySelector('.carousel-prev');
    const nextBtn = carousel.querySelector('.carousel-next');
    const indicators = carousel.querySelectorAll('.carousel-indicator');

    if (slides.length === 0) {
        console.error('No hay slides en el carrusel');
        return;
    }

    let currentSlide = 0;
    console.log(`Inicializando carrusel con ${slides.length} fotos`);

    function showSlide(index) {
        // Ocultar todos los slides
        slides.forEach(slide => {
            slide.classList.remove('active');
            slide.style.display = 'none';
        });

        // Ocultar todos los indicadores
        indicators.forEach(ind => ind.classList.remove('active'));

        // Mostrar slide actual
        slides[index].classList.add('active');
        slides[index].style.display = 'block';

        // Activar indicador correspondiente
        if (indicators[index]) {
            indicators[index].classList.add('active');
        }

        currentSlide = index;
        console.log(`Mostrando slide ${index + 1} de ${slides.length}`);
    }

    function nextSlide() {
        const nextIndex = (currentSlide + 1) % slides.length;
        showSlide(nextIndex);
    }

    function prevSlide() {
        const prevIndex = (currentSlide - 1 + slides.length) % slides.length;
        showSlide(prevIndex);
    }

    // Event listeners con verificación
    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            prevSlide();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            nextSlide();
        });
    }

    // Indicadores
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            showSlide(index);
        });
    });

    // Mostrar primera slide
    showSlide(0);
}
