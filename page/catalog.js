// ============================================
// LÓGICA DEL CATÁLOGO - RENDERIZADO
// ============================================

// Variables globales para el catálogo
let allVehicles = [];
let filteredVehicles = [];

// Función para inicializar el catálogo
async function initCatalog() {
    console.log('🚀 Iniciando catálogo...');

    try {
        // Mostrar loading
        showLoadingState();

        // Obtener vehículos desde la API usando actions
        console.log('📡 Intentando conectar con API...');
        allVehicles = await fetchVehicles();
        filteredVehicles = [...allVehicles];

        // Renderizar catálogo
        renderCatalog();

        // Poblar filtros
        populateBrandFilter();

        // Ocultar loading
        hideLoadingState();

        console.log('✅ Catálogo cargado exitosamente desde API');

    } catch (error) {
        console.error('❌ Error inicializando catálogo:', error);
        showErrorState(error.message);
    }
}

// Función para mostrar estado de carga
function showLoadingState() {
    const container = document.getElementById('autos-container');
    if (container) {
        container.innerHTML = `
            <div class="loading-catalog">
                <div class="loading-spinner"></div>
                <p>Cargando vehículos...</p>
            </div>
        `;
    }
}

// Función para ocultar estado de carga
function hideLoadingState() {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.style.display = 'none';
    }
}

// Función para mostrar estado de error
function showErrorState(message) {
    const container = document.getElementById('autos-container');
    if (container) {
        // Determinar el tipo de error y mostrar mensaje apropiado
        let userMessage = '';
        let icon = '❌';

        if (message.includes('Failed to fetch') || message.includes('ERR_FAILED')) {
            userMessage = 'No se puede conectar con el servidor. Verifica tu conexión a internet.';
            icon = '🌐';
        } else if (message.includes('502') || message.includes('Bad Gateway')) {
            userMessage = 'El servidor está temporalmente fuera de servicio. Inténtalo más tarde.';
            icon = '⚠️';
        } else if (message.includes('CORS') || message.includes('Access-Control-Allow-Origin')) {
            userMessage = 'Error de configuración del servidor. Contacta al administrador.';
            icon = '🔧';
        } else if (message.includes('404')) {
            userMessage = 'Servicio no encontrado. Contacta al administrador.';
            icon = '🔍';
        } else if (message.includes('500')) {
            userMessage = 'Error interno del servidor. Inténtalo más tarde.';
            icon = '🚨';
        } else {
            userMessage = message;
        }

        container.innerHTML = `
            <div class="error-catalog">
                <div class="error-icon">${icon}</div>
                <h3>Error al cargar vehículos</h3>
                <p>${userMessage}</p>
                <div class="error-actions">
                    <button onclick="retryLoadCatalog()" class="retry-btn">Reintentar</button>
                    <button onclick="contactSupport()" class="support-btn">Contactar Soporte</button>
                </div>
                <div class="error-details">
                    <small>Detalles técnicos: ${message}</small>
                </div>
            </div>
        `;
    }
    hideLoadingState();
}

// Función para reintentar carga
function retryLoadCatalog() {
    initCatalog();
}

// Función para contactar soporte
function contactSupport() {
    // Abrir WhatsApp con mensaje de soporte
    const mensaje = encodeURIComponent(
        `Hola, tengo un problema con la aplicación BRIZUELA AUTOMOTORES.\n\n` +
        `Error: No se pueden cargar los vehículos.\n` +
        `URL actual: ${window.location.href}\n` +
        `Hora: ${new Date().toLocaleString()}`
    );
    const numeroWhatsApp = '+5493854356825';
    const urlWhatsApp = `https://wa.me/${numeroWhatsApp.replace(/\D/g, '')}?text=${mensaje}`;
    window.open(urlWhatsApp, '_blank');
}

// Función para obtener datos de fallback para testing
function getFallbackVehicles() {
    return [
        {
            id: 'DEMO_001',
            modelo: 'Etios XLS Pack',
            marca: 'Toyota',
            anio: 2019,
            precio: 12500000,
            km: 45000,
            estado: 'Disponible',
            combustible: 'Nafta',
            transmision: 'Manual',
            puertas: 4,
            Largo_cm: 3884,
            telefono: '+5493851234567',
            descripcion: 'Excelente estado, único dueño, service al día. Equipado con aire acondicionado, dirección asistida y cierre centralizado.',
            fotos: ['https://via.placeholder.com/400x300/FF6B35/FFFFFF?text=Toyota+Etios+XLS']
        },
        {
            id: 'DEMO_002',
            modelo: 'Cronos Precision AT',
            marca: 'Fiat',
            anio: 2021,
            precio: 15800000,
            km: 28000,
            estado: 'Disponible',
            combustible: 'Nafta',
            transmision: 'Automático',
            puertas: 4,
            Largo_cm: 4360,
            telefono: '+5493851234567',
            descripcion: 'Vehículo en perfectas condiciones, caja automática, pantalla táctil, control de estabilidad. Financiación disponible.',
            fotos: ['https://via.placeholder.com/400x300/1E3A8A/FFFFFF?text=Fiat+Cronos+AT']
        },
        {
            id: 'DEMO_003',
            modelo: 'T-Cross Highline',
            marca: 'Volkswagen',
            anio: 2023,
            precio: 22500000,
            km: 12000,
            estado: 'Disponible',
            combustible: 'Nafta',
            transmision: 'Automático',
            puertas: 4,
            Largo_cm: 4211,
            telefono: '+5493851234567',
            descripcion: 'SUV moderna, equipada con pantalla de 8", asistente de estacionamiento, techo panorámico y sistema de infotainment.',
            fotos: ['https://via.placeholder.com/400x300/059669/FFFFFF?text=VW+T-Cross+Highline']
        },
        {
            id: 'DEMO_004',
            modelo: 'Compass Longitude',
            marca: 'Jeep',
            anio: 2020,
            precio: 19500000,
            km: 35000,
            estado: 'Disponible',
            combustible: 'Nafta',
            transmision: 'Automático',
            puertas: 4,
            Largo_cm: 4394,
            telefono: '+5493851234567',
            descripcion: '4x4 con tracción total, interior en cuero, sistema Uconnect con pantalla táctil. Ideal para todo terreno.',
            fotos: ['https://via.placeholder.com/400x300/DC2626/FFFFFF?text=Jeep+Compass']
        },
        {
            id: 'DEMO_005',
            modelo: 'Hilux SR 4x4',
            marca: 'Toyota',
            anio: 2018,
            precio: 18500000,
            km: 85000,
            estado: 'Disponible',
            combustible: 'Diésel',
            transmision: 'Manual',
            puertas: 4,
            Largo_cm: 5330,
            telefono: '+5493851234567',
            descripcion: 'Pick-up robusta, motor diésel 2.4L, capacidad de carga 1060kg. Perfecta para trabajo y recreación.',
            fotos: ['https://via.placeholder.com/400x300/7C3AED/FFFFFF?text=Toyota+Hilux+SR']
        },
        {
            id: 'DEMO_006',
            modelo: 'Toro Volcano',
            marca: 'Fiat',
            anio: 2022,
            precio: 16800000,
            km: 22000,
            estado: 'Disponible',
            combustible: 'Nafta',
            transmision: 'Automático',
            puertas: 4,
            Largo_cm: 4914,
            telefono: '+5493851234567',
            descripcion: 'Pick-up mediana con caja automática, pantalla táctil de 7", control de tracción y gran capacidad de carga.',
            fotos: ['https://via.placeholder.com/400x300/EA580C/FFFFFF?text=Fiat+Toro+Volcano']
        }
    ];
}

// Función para mostrar mensaje de fallback
function showFallbackMessage() {
    // Crear un banner temporal para informar sobre los datos de prueba
    const banner = document.createElement('div');
    banner.id = 'fallback-banner';
    banner.innerHTML = `
        <div style="
            position: fixed;
            top: 70px;
            left: 0;
            right: 0;
            background: linear-gradient(135deg, #FF6B35, #F7931E);
            color: white;
            padding: 10px 20px;
            text-align: center;
            font-size: 14px;
            z-index: 1000;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        ">
            <strong>🔧 Modo Testing:</strong> Usando datos de demostración porque la API no está disponible.
            <button onclick="this.parentElement.remove()" style="
                margin-left: 15px;
                background: rgba(255,255,255,0.2);
                border: none;
                color: white;
                padding: 5px 10px;
                border-radius: 4px;
                cursor: pointer;
                font-size: 12px;
            ">×</button>
        </div>
    `;

    document.body.appendChild(banner);

    // Auto-remover después de 10 segundos
    setTimeout(() => {
        const bannerElement = document.getElementById('fallback-banner');
        if (bannerElement) {
            bannerElement.remove();
        }
    }, 10000);
}

// Función para renderizar el catálogo
function renderCatalog() {
    const container = document.getElementById('autos-container');

    if (!container) {
        console.error('❌ No se encontró el contenedor del catálogo');
        return;
    }

    // Limpiar contenedor
    container.innerHTML = '';

    if (filteredVehicles.length === 0) {
        container.innerHTML = `
            <div class="no-vehicles">
                <h3>No se encontraron vehículos</h3>
                <p>Intenta ajustar los filtros de búsqueda</p>
            </div>
        `;
        return;
    }

    // Crear cards para cada vehículo
    filteredVehicles.forEach((vehicle) => {
        const card = createVehicleCard(vehicle);
        container.appendChild(card);
    });
}

// Función para crear una card de vehículo
function createVehicleCard(vehicle, index) {
    const card = document.createElement('div');
    card.className = 'car-card';
    card.setAttribute('data-vehicle-id', vehicle.id);

    // Determinar badge según características
    let badgeText = '';
    let badgeClass = '';

    if (vehicle.anio >= 2022) {
        badgeText = '2022+';
        badgeClass = 'badge-new';
    } else if (vehicle.km < 30000) {
        badgeText = 'Bajo KM';
        badgeClass = 'badge-low-km';
    } else if (vehicle.precio < 12000000) {
        badgeText = 'Oportunidad';
        badgeClass = 'badge-opportunity';
    }

    // Crear specs dinámicos con más información
    const specs = [];
    specs.push(`<div class="spec-item"><span class="spec-label">Año:</span> <span class="spec-value">${vehicle.anio}</span></div>`);
    specs.push(`<div class="spec-item"><span class="spec-label">Km:</span> <span class="spec-value">${vehicle.km.toLocaleString()}</span></div>`);

    // Agregar más información si está disponible
    if (vehicle.combustible) {
        specs.push(`<div class="spec-item"><span class="spec-label">Comb.:</span> <span class="spec-value">${vehicle.combustible}</span></div>`);
    }
    if (vehicle.transmision) {
        specs.push(`<div class="spec-item"><span class="spec-label">Trans.:</span> <span class="spec-value">${vehicle.transmision}</span></div>`);
    }
    if (vehicle.puertas) {
        specs.push(`<div class="spec-item"><span class="spec-label">Puertas:</span> <span class="spec-value">${vehicle.puertas}</span></div>`);
    }

    // Mostrar estado si no está disponible
    const statusBadge = vehicle.estado !== 'Disponible' ?
        `<div class="vehicle-status status-${vehicle.estado.toLowerCase()}">${vehicle.estado}</div>` : '';

    // Indicador de múltiples fotos
    const photoIndicator = vehicle.fotos && vehicle.fotos.length > 1 ?
        `<div class="photo-indicator">📸 ${vehicle.fotos.length}</div>` : '';

    // Mostrar primera foto disponible o placeholder
    const photoUrl = vehicle.fotos && Array.isArray(vehicle.fotos) && vehicle.fotos.length > 0 ? vehicle.fotos[0] : null;

    let imageHtml;
    if (photoUrl && typeof photoUrl === 'string' && photoUrl.trim() !== '') {
        imageHtml = `<img src="${photoUrl.trim()}"
                         alt="${vehicle.modelo || vehicle.nombre || 'Vehículo'}"
                         class="car-image"
                         loading="lazy"
                         onerror="this.onerror=null; this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDIwMCAxNTAiIGZpbGw9IiNGM0Y0RjYiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIxNTAiIGZpbGw9IiNGM0Y0RjYiLz48dGV4dCB4PSIxMDAiIHk9Ijc1IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIiIGZpbGw9IiM5Q0E0QUYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuMzVlbSI+QXV0byBzaW4gZm90bzwvdGV4dD48L3N2Zz4K'">`;
    } else {
        imageHtml = `<img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDIwMCAxNTAiIGZpbGw9IiNGM0Y0RjYiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIxNTAiIGZpbGw9IiNGM0Y0RjYiLz48dGV4dCB4PSIxMDAiIHk9Ijc1IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIiIGZpbGw9IiM5Q0E0QUYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuMzVlbSI+QXV0byBzaW4gZm90bzwvdGV4dD48L3N2Zz4K"
                     alt="${vehicle.modelo || vehicle.nombre || 'Vehículo'}"
                     class="car-image">`;
    }

    card.innerHTML = `
        <!-- COLUMNA IMAGEN (35%) -->
        <div class="car-image-section">
            <div class="car-image-container">
                ${imageHtml}
                ${badgeText ? `<div class="car-badge ${badgeClass}">${badgeText}</div>` : ''}
                ${photoIndicator}
                ${statusBadge}
            </div>
        </div>

        <!-- COLUMNA INFO (45%) -->
        <div class="car-info-section">
            <h3 class="car-title">${vehicle.modelo || vehicle.nombre}</h3>
            <p class="car-brand">${vehicle.marca}</p>
            <div class="car-specs">
                ${specs.join('')}
            </div>
        </div>

        <!-- COLUMNA ACCIÓN (20%) -->
        <div class="car-action-section">
            <div class="car-price">$${formatPrice(vehicle.precio)}</div>
            <button class="car-action" onclick="viewVehicleDetails('${vehicle.id}')">
                Ver Detalles
            </button>
        </div>
    `;

    // Hacer toda la card clickable
    card.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
        // Evitar que se active si se hizo click en el botón
        if (!e.target.classList.contains('car-action')) {
            viewVehicleDetails(vehicle.id);
        }
    });

    return card;
}

// Función para formatear precio
function formatPrice(price) {
    if (!price) return '0';
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Función para poblar el filtro de marcas
function populateBrandFilter() {
    const select = document.getElementById('marca');
    if (!select) return;

    // Obtener marcas únicas
    const brands = [...new Set(allVehicles.map(vehicle => vehicle.marca))].sort();

    // Limpiar opciones existentes excepto "Todas las marcas"
    select.innerHTML = '<option value="">Todas las marcas</option>';

    // Agregar marcas
    brands.forEach(brand => {
        const option = document.createElement('option');
        option.value = brand;
        option.textContent = brand;
        select.appendChild(option);
    });

    // Marcas agregadas al filtro
}

// Función para filtrar vehículos
function filterVehicles() {
    const brandFilter = document.getElementById('marca')?.value || '';
    const yearMin = parseInt(document.getElementById('anio')?.value) || 0;
    const priceMax = parseInt(document.getElementById('precio')?.value.replace(/\./g, '')) || Infinity;
    const kmMax = parseInt(document.getElementById('km')?.value.replace(/\./g, '')) || Infinity;

    filteredVehicles = allVehicles.filter(vehicle => {
        const matchesBrand = !brandFilter || vehicle.marca === brandFilter;
        const matchesYear = vehicle.anio >= yearMin;
        const matchesPrice = vehicle.precio <= priceMax;
        const matchesKm = vehicle.km <= kmMax;

        return matchesBrand && matchesYear && matchesPrice && matchesKm;
    });

    renderCatalog();
}

// Función para ver detalles del vehículo
function viewVehicleDetails(vehicleId) {
    // Buscar el vehículo en nuestros datos
    const vehicle = allVehicles.find(v => v.id == vehicleId);
    if (!vehicle) {
        console.error('Vehicle not found:', vehicleId);
        alert('Vehículo no encontrado');
        return;
    }

    // Usar la función verDetalle del modalDetalle.js
    // Pero primero necesitamos hacer que el vehículo esté disponible globalmente
    window.currentVehicleForModal = vehicle;

    // Llamar a la función del modal existente
    if (typeof verDetalle === 'function') {
        verDetalle(vehicleId);
    } else {
        console.error('Función verDetalle no encontrada');
        // Fallback: mostrar alert con info básica
        const details = `
            ID: ${vehicle.id}
            Modelo: ${vehicle.modelo || vehicle.nombre || 'N/A'}
            Marca: ${vehicle.marca || 'N/A'}
            Año: ${vehicle.anio || 'N/A'}
            Precio: $${formatPrice(vehicle.precio)}
            Kilometraje: ${vehicle.km ? vehicle.km.toLocaleString() : 'N/A'} km
            Estado: ${vehicle.estado || 'N/A'}
        `;
        alert(`Detalles del vehículo:\n\n${details}`);
    }
}

// Función para actualizar el catálogo (útil para después de cambios)
async function refreshCatalog() {
    await initCatalog();
}

// Configurar event listeners para filtros
document.addEventListener('DOMContentLoaded', () => {
    // Filtros automáticos en tiempo real - todos usan selects ahora
    document.getElementById('marca').addEventListener('change', filterVehicles);
    document.getElementById('anio').addEventListener('change', filterVehicles);
    document.getElementById('precio').addEventListener('change', filterVehicles);
    document.getElementById('km').addEventListener('change', filterVehicles);
});
