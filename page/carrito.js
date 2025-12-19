// Lógica del carrito
console.log('🛒 [CARRITO] Archivo carrito.js cargado');
let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
console.log('🛒 [CARRITO] Carrito inicial:', carrito);

// Función auxiliar para formatear precio
function formatPrice(price) {
    if (!price) return '0';
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Función para detectar si es dispositivo móvil (para mejoras responsive)
function isMobileDevice() {
    return window.innerWidth <= 768;
}

function agregarAlCarrito(auto) {
    console.log('➕ [CARRITO] Intentando agregar auto al carrito:', auto.id, auto.nombre);

    // Si es móvil, usar la función del carrito móvil
    if (isMobileDevice() && typeof agregarAlCarritoMobile === 'function') {
        console.log('📱 [CARRITO] Detectado dispositivo móvil, usando carrito móvil');
        agregarAlCarritoMobile(auto);
        return;
    }

    if (carrito.length >= 3) {
        console.log('🚫 [CARRITO] Carrito lleno, mostrando modal de límite');
        // Mostrar modal de límite en lugar de alert
        document.getElementById('modal-limite-carrito').style.display = 'block';
        return;
    }
    if (!carrito.find(a => a.id == auto.id)) {
        console.log('✅ [CARRITO] Agregando auto al carrito');
        carrito.push(auto);
        localStorage.setItem('carrito', JSON.stringify(carrito));
        renderCarrito();
        // Mostrar modal de éxito
        console.log('🎉 [CARRITO] Mostrando modal de decisión');
        const modalDecision = document.getElementById('modal-decision');
        console.log('🎯 [DECISION] Modal de decisión encontrado:', !!modalDecision);
        console.log('🎯 [DECISION] Mostrando modal con clase modal-show');
        modalDecision.classList.add('modal-show');
        console.log('🎯 [DECISION] Modal mostrado exitosamente');
    } else {
        console.log('⚠️ [CARRITO] Auto ya está en el carrito');
    }
}

function renderCarrito() {
    const modal = document.getElementById('modal-carrito');
    const layout = modal.querySelector('.carrito-layout') || modal.querySelector('.modal-content');

    // Crear estructura de 2 columnas
    layout.innerHTML = `
        <!-- Columna izquierda - Autos -->
        <div class="carrito-contenido">
            <div class="carrito-comparacion" id="carrito-container">
                <!-- Los autos se agregarán aquí -->
            </div>
        </div>

        <!-- Columna derecha - Panel de acciones -->
        <div class="carrito-sidebar">
            <div class="comparacion-panel">
                <h3>📊 Comparación Inteligente</h3>
                <div class="ventajas-lista" id="comparacion-ventajas">
                    <!-- Las ventajas se mostrarán aquí -->
                </div>
            </div>

            <div class="carrito-acciones">
                <button id="whatsapp-btn" class="whatsapp-btn-modal">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                    </svg>
                    Cotizar por WhatsApp
                </button>
                <button id="limpiar-carrito" class="limpiar-btn">Limpiar Carrito</button>
                <button id="cerrar-carrito-texto" class="cerrar-btn">Cerrar</button>
            </div>
        </div>
    `;

    const container = document.getElementById('carrito-container');
    const ventajasContainer = document.getElementById('comparacion-ventajas');

    if (carrito.length === 0) {
        container.innerHTML = `
            <div class="carrito-vacio">
                <h3>🛒 Carrito Vacío</h3>
                <p>Agrega autos al carrito para comparar y cotizar</p>
            </div>
        `;
        ventajasContainer.innerHTML = `
            <div class="ventaja-item">
                <div class="ventaja-icon">📝</div>
                <div class="ventaja-info">
                    <h4>Agrega autos</h4>
                    <p>Selecciona hasta 3 vehículos para comparar</p>
                </div>
            </div>
        `;
        return;
    }

    // Limpiar contenedores
    container.innerHTML = '';
    ventajasContainer.innerHTML = '';

    // Calcular ventajas para comparación
    const mejorPrecio = carrito.reduce((min, auto) => auto.precio < min.precio ? auto : min);
    const masNuevo = carrito.reduce((max, auto) => auto.anio > max.anio ? auto : max);
    const menosKm = carrito.reduce((min, auto) => auto.km < min.km ? auto : min);

    // Renderizar autos en grid de 3 columnas
    carrito.forEach(auto => {
        const item = document.createElement('div');
        item.className = 'carrito-item';

        // Determinar badges de ventajas
        let badgesHTML = '';
        if (auto.id === mejorPrecio.id) {
            badgesHTML += '<div class="badge-ventaja badge-mejor-precio">💰 Mejor Precio</div>';
        }
        if (auto.id === masNuevo.id) {
            badgesHTML += '<div class="badge-ventaja badge-mas-nuevo">🆕 Más Nuevo</div>';
        }
        if (auto.id === menosKm.id) {
            badgesHTML += '<div class="badge-ventaja badge-menos-km">📏 Menos Km</div>';
        }

        item.innerHTML = `
            <div class="carrito-item-badges">
                ${badgesHTML}
            </div>
            <img src="${auto.fotos && auto.fotos[0] ? auto.fotos[0] : 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDIwMCAxNTAiIGZpbGw9IiNGM0Y0RjYiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIxNTAiIGZpbGw9IiNGM0Y0RjYiLz48dGV4dCB4PSIxMDAiIHk9Ijc1IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIiIGZpbGw9IiM5Q0E0QUYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuMzVlbSI+QXV0byBzaW4gZm90bzwvdGV4dD48L3N2Zz4K'}" alt="${auto.nombre || auto.modelo}">
            <div class="carrito-item-details">
                <h4>${auto.nombre || auto.modelo}</h4>
                <p>${auto.marca} ${auto.anio}</p>
                <div class="specs-secondary">
                    ${auto.combustible ? `<span class="spec-badge">${auto.combustible}</span>` : ''}
                    ${auto.transmision ? `<span class="spec-badge">${auto.transmision}</span>` : ''}
                    ${auto.puertas ? `<span class="spec-badge">${auto.puertas}P</span>` : ''}
                </div>
                <span class="precio">$${formatPrice(auto.precio)}</span>
            </div>
            <button onclick="removerDelCarrito('${auto.id}')">Remover</button>
        `;
        container.appendChild(item);
    });

    // Renderizar panel de comparación
    const ventajas = [];

    if (mejorPrecio) {
        ventajas.push({
            icon: '💰',
            title: 'Mejor Precio',
            desc: `${mejorPrecio.nombre || mejorPrecio.modelo} - $${formatPrice(mejorPrecio.precio)}`
        });
    }

    if (masNuevo) {
        ventajas.push({
            icon: '🆕',
            title: 'Más Nuevo',
            desc: `${masNuevo.nombre || masNuevo.modelo} (${masNuevo.anio})`
        });
    }

    if (menosKm) {
        ventajas.push({
            icon: '📏',
            title: 'Menos Kilómetros',
            desc: `${menosKm.nombre || menosKm.modelo} - ${menosKm.km.toLocaleString()} km`
        });
    }

    if (ventajas.length === 0) {
        ventajasContainer.innerHTML = `
            <div class="ventaja-item">
                <div class="ventaja-icon">📊</div>
                <div class="ventaja-info">
                    <h4>Agrega más autos</h4>
                    <p>Para ver la comparación inteligente</p>
                </div>
            </div>
        `;
    } else {
        ventajasContainer.innerHTML = ventajas.map(ventaja => `
            <div class="ventaja-item">
                <div class="ventaja-icon">${ventaja.icon}</div>
                <div class="ventaja-info">
                    <h4>${ventaja.title}</h4>
                    <p>${ventaja.desc}</p>
                </div>
            </div>
        `).join('');
    }

    // Configurar event listeners para los botones del modal (después de crear el HTML)
    setupCarritoEventListeners();
}

function setupCarritoEventListeners() {
    console.log('🛒 [CARRITO] Configurando event listeners del modal...');

    // Limpiar carrito
    const limpiarBtn = document.getElementById('limpiar-carrito');
    if (limpiarBtn) {
        limpiarBtn.addEventListener('click', () => {
            console.log('🗑️ [CARRITO] Click en limpiar carrito');
            limpiarCarrito();
        });
    }

    // WhatsApp desde el modal del carrito
    const whatsappBtn = document.getElementById('whatsapp-btn');
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', () => {
            console.log('📱 [CARRITO] Click en WhatsApp desde modal');
            if (carrito.length === 0) {
                alert('Agrega autos al carrito antes de consultar');
                return;
            }

            if (carrito.length > 1) {
                // Mostrar modal de advertencia en lugar de alert feo
                document.getElementById('modal-advertencia').style.display = 'block';
                return;
            }

            // Mostrar formulario de WhatsApp
            mostrarModalWhatsAppCarrito();
        });
    }

    // Cerrar modal con botón "Cerrar"
    const cerrarBtn = document.getElementById('cerrar-carrito-texto');
    if (cerrarBtn) {
        cerrarBtn.addEventListener('click', () => {
            console.log('❌ [CARRITO] Click en cerrar modal');
            document.getElementById('modal-carrito').style.display = 'none';
        });
    }
}

function removerDelCarrito(id) {
    carrito = carrito.filter(a => a.id != id);
    localStorage.setItem('carrito', JSON.stringify(carrito));
    renderCarrito();
    actualizarBotonFlotante();
}

function limpiarCarrito() {
    // Mostrar modal de confirmación en lugar de alert feo
    document.getElementById('modal-confirmar-limpiar').style.display = 'block';
}

function actualizarBotonFlotante() {
    const contador = document.getElementById('carrito-contador');

    if (carrito.length > 0) {
        contador.textContent = carrito.length;
        contador.classList.remove('hidden');
    } else {
        contador.classList.add('hidden');
    }
}

// Event listeners para el modal del carrito
document.addEventListener('DOMContentLoaded', () => {
    const modalCarrito = document.getElementById('modal-carrito');

    // Botón flotante
    const abrirCarritoBtn = document.getElementById('abrir-carrito');
    if (abrirCarritoBtn) {
        abrirCarritoBtn.addEventListener('click', () => {
            if (isMobileDevice() && typeof abrirCarritoMobile === 'function') {
                console.log('📱 [CARRITO] Detectado móvil, usando carrito móvil');
                abrirCarritoMobile();
            } else {
                console.log('🖥️ [CARRITO] Usando carrito desktop');
                renderCarrito();
                modalCarrito.style.display = 'flex';
            }
        });
    } else {
        console.log('❌ [CARRITO] No se encontró el botón abrir-carrito');
    }

    // Cerrar modal con botón "Cerrar"
    const cerrarCarritoTextoBtn = document.getElementById('cerrar-carrito-texto');
    if (cerrarCarritoTextoBtn) {
        cerrarCarritoTextoBtn.addEventListener('click', () => {
            console.log('Clic en botón cerrar (texto) del carrito');
            modalCarrito.style.display = 'none';
        });
    } else {
        console.log('No se encontró el botón cerrar-carrito-texto');
    }

    // Cerrar al hacer click fuera
    modalCarrito.addEventListener('click', (e) => {
        if (e.target === modalCarrito) {
            console.log('Clic fuera del modal carrito');
            modalCarrito.style.display = 'none';
        }
    });

    // Los event listeners del modal del carrito se configuran en renderCarrito()

    // Modal de advertencia
    const modalAdvertencia = document.getElementById('modal-advertencia');
    document.getElementById('cerrar-advertencia').addEventListener('click', () => {
        modalAdvertencia.style.display = 'none';
    });

    // Cerrar modal de advertencia al hacer click fuera
    modalAdvertencia.addEventListener('click', (e) => {
        if (e.target === modalAdvertencia) {
            modalAdvertencia.style.display = 'none';
        }
    });

    // Modal de confirmación limpiar carrito
    const modalConfirmarLimpiar = document.getElementById('modal-confirmar-limpiar');
    document.getElementById('cancelar-limpiar').addEventListener('click', () => {
        modalConfirmarLimpiar.style.display = 'none';
    });

    document.getElementById('confirmar-limpiar').addEventListener('click', () => {
        // Limpiar el carrito
        carrito = [];
        localStorage.setItem('carrito', JSON.stringify(carrito));
        renderCarrito();
        actualizarBotonFlotante();
        // Cerrar ambos modales
        modalConfirmarLimpiar.style.display = 'none';
        modalCarrito.style.display = 'none';
    });

    // Cerrar modal de confirmación al hacer click fuera
    modalConfirmarLimpiar.addEventListener('click', (e) => {
        if (e.target === modalConfirmarLimpiar) {
            modalConfirmarLimpiar.style.display = 'none';
        }
    });

    // Modal de límite de carrito
    const modalLimiteCarrito = document.getElementById('modal-limite-carrito');

    // Botón "Ver Carrito" en modal de límite
    document.getElementById('ir-al-carrito-limite').addEventListener('click', () => {
        modalLimiteCarrito.style.display = 'none';
        renderCarrito();
        modalCarrito.style.display = 'block';
    });

    // Botón "Entendido" en modal de límite
    document.getElementById('cerrar-limite').addEventListener('click', () => {
        modalLimiteCarrito.style.display = 'none';
    });

    // Cerrar modal de límite al hacer click fuera
    modalLimiteCarrito.addEventListener('click', (e) => {
        if (e.target === modalLimiteCarrito) {
            modalLimiteCarrito.style.display = 'none';
        }
    });

    // Modal de decisión (se muestra cuando se agrega al carrito)
    const modalDecision = document.getElementById('modal-decision');
    console.log('🎯 [DECISION] Configurando modal de decisión, encontrado:', !!modalDecision);

    if (modalDecision) {
        // Función para agregar event listeners a los botones
        const setupDecisionButtons = () => {
            console.log('🎯 [DECISION] Agregando event listeners a botones...');

            // Remover listeners anteriores para evitar duplicados
            const oldSeguirBtn = document.getElementById('seguir-mirando');
            const oldIrCarritoBtn = document.getElementById('ir-carrito');

            // Crear nuevos botones si no existen
            if (!oldSeguirBtn) {
                console.log('❌ [DECISION] Botón "seguir-mirando" no encontrado');
            } else {
                console.log('✅ [DECISION] Botón "seguir-mirando" encontrado, agregando listener');
                console.log('🎯 [DECISION] Botón seguir-mirando:', oldSeguirBtn, 'tiene eventos:', oldSeguirBtn.onclick);
                oldSeguirBtn.addEventListener('click', (e) => {
                    console.log('🎯 [DECISION] CLICK DETECTADO en "Seguir mirando" - ejecutando...');
                    console.log('🎯 [DECISION] Event object:', e);
                    console.log('🎯 [DECISION] Target element:', e.target);
                    console.log('🎯 [DECISION] Current modal display before close:', modalDecision.style.display);
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('🎯 [DECISION] Cerrando modal...');
                    modalDecision.classList.remove('modal-show');
                    console.log('🎯 [DECISION] Modal class after close:', modalDecision.className);
                    console.log('🎯 [DECISION] Modal cerrado exitosamente - verificando en 100ms...');

                    // Verificar que realmente se cerró después de un tiempo
                    setTimeout(() => {
                        console.log('🎯 [DECISION] Verificación 100ms después - modal display:', modalDecision.style.display);
                        console.log('🎯 [DECISION] Verificación 100ms después - modal visibility:', getComputedStyle(modalDecision).visibility);
                        console.log('🎯 [DECISION] Verificación 100ms después - modal opacity:', getComputedStyle(modalDecision).opacity);
                    }, 100);
                });
                console.log('✅ [DECISION] Event listener agregado a "seguir-mirando"');
            }

            if (!oldIrCarritoBtn) {
                console.log('❌ [DECISION] Botón "ir-carrito" no encontrado');
            } else {
                console.log('✅ [DECISION] Botón "ir-carrito" encontrado, agregando listener');
                console.log('🎯 [DECISION] Botón ir-carrito:', oldIrCarritoBtn, 'tiene eventos:', oldIrCarritoBtn.onclick);
                oldIrCarritoBtn.addEventListener('click', (e) => {
                    console.log('🎯 [DECISION] CLICK DETECTADO en "Ir al carrito" - ejecutando...');
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('🎯 [DECISION] Cerrando modal y abriendo carrito...');
                    modalDecision.classList.remove('modal-show');

                    // Usar carrito apropiado según dispositivo
                    if (isMobileDevice() && typeof abrirCarritoMobile === 'function') {
                        console.log('📱 [DECISION] Abriendo carrito móvil desde modal de decisión');
                        abrirCarritoMobile();
                    } else {
                        console.log('🖥️ [DECISION] Abriendo carrito desktop desde modal de decisión');
                        renderCarrito();
                        document.getElementById('modal-carrito').style.display = 'flex';
                    }

                    console.log('🎯 [DECISION] Carrito abierto exitosamente');
                });
                console.log('✅ [DECISION] Event listener agregado a "ir-carrito"');
            }
        };

        // Configurar botones inicialmente
        setupDecisionButtons();

        // Re-configurar botones cada vez que se muestre el modal
        const originalShowDecision = () => {};
        modalDecision.showDecision = () => {
            console.log('🎯 [DECISION] Modal mostrado, re-configurando botones...');
            setTimeout(setupDecisionButtons, 100); // Dar tiempo para que el DOM se actualice
        };

        // Cerrar modal de decisión al hacer click fuera
        modalDecision.addEventListener('click', (e) => {
            console.log('🎯 [DECISION] Click en modal, target:', e.target.tagName, e.target.id);
            // Cerrar si se hace click en el overlay (fuera del modal-content)
            if (e.target === modalDecision || e.target.classList.contains('modal')) {
                console.log('🎯 [DECISION] Cerrando modal de decisión (click fuera)');
                modalDecision.classList.remove('modal-show');
            }
        });
    } else {
        console.log('❌ [DECISION] Modal de decisión NO encontrado en DOM');
    }

    // Actualizar botón flotante al inicio
    actualizarBotonFlotante();
});

// Modificar agregarAlCarrito para actualizar el botón
const originalAgregarAlCarrito = agregarAlCarrito;
agregarAlCarrito = function(auto) {
    originalAgregarAlCarrito(auto);
    actualizarBotonFlotante();
};

// Mostrar modal de WhatsApp para el carrito
function mostrarModalWhatsAppCarrito() {
    const modalHTML = `
        <div id="modal-whatsapp-carrito" class="modal" style="display: flex;">
            <div class="modal-content whatsapp-modal-carrito">
                <button class="modal-close-btn" onclick="cerrarModalWhatsAppCarrito()">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
                <h3>📱 Contactanos por WhatsApp</h3>
                <div class="whatsapp-form-carrito">
                    <div class="form-group-carrito">
                        <label for="whatsapp-nombre-carrito">Tu nombre completo</label>
                        <input type="text" id="whatsapp-nombre-carrito" placeholder="Ej: Juan Pérez" required>
                    </div>
                    <div class="form-group-carrito">
                        <label for="whatsapp-telefono-carrito">Tu teléfono</label>
                        <input type="tel" id="whatsapp-telefono-carrito" placeholder="Ej: 3511234567" required>
                    </div>
                    <button class="whatsapp-send-btn-carrito" onclick="enviarFormularioWhatsAppCarrito()">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                        </svg>
                        Enviar por WhatsApp
                    </button>
                    <button class="btn btn-secondary" onclick="cerrarModalWhatsAppCarrito()" style="margin-top: 10px; width: 100%;">
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// Cerrar modal de WhatsApp del carrito
function cerrarModalWhatsAppCarrito() {
    const modal = document.getElementById('modal-whatsapp-carrito');
    if (modal) {
        modal.remove();
    }
}

// Enviar formulario de WhatsApp del carrito
function enviarFormularioWhatsAppCarrito() {
    const nombre = document.getElementById('whatsapp-nombre-carrito').value.trim();
    const telefono = document.getElementById('whatsapp-telefono-carrito').value.trim();

    if (!nombre || !telefono) {
        alert('Por favor completa tu nombre y teléfono');
        return;
    }

    if (carrito.length !== 1) {
        alert('Error: Debes tener exactamente un auto seleccionado');
        return;
    }

    const auto = carrito[0];
    const mensaje = generarMensajeWhatsAppConPreguntasCarrito(auto, nombre, telefono);

    const numeroWhatsApp = '+5493854356825';
    const urlWhatsApp = `https://wa.me/${numeroWhatsApp.replace(/\D/g, '')}?text=${encodeURIComponent(mensaje)}`;

    window.open(urlWhatsApp, '_blank');

    // Cerrar ambos modales
    cerrarModalWhatsAppCarrito();
    document.getElementById('modal-carrito').style.display = 'none';
}

// Generar mensaje detallado para el carrito
function generarMensajeWhatsAppConPreguntasCarrito(auto, nombre, telefono) {
    return `🚗 *CONSULTA SOBRE VEHÍCULO*

👋 *Hola! Soy ${nombre}*
📞 *Mi teléfono: ${telefono}*

🎯 *VEHÍCULO DE INTERÉS:*
• *Modelo:* ${auto.nombre || auto.modelo}
• *Marca:* ${auto.marca}
• *Año:* ${auto.anio}
• *Precio:* $${formatPrice(auto.precio)}
• *Kilometraje:* ${auto.km.toLocaleString()} km
• *Estado:* ${auto.estado}

🔧 *CARACTERÍSTICAS TÉCNICAS:*
• *Combustible:* ${auto.combustible || 'No especificado'}
• *Transmisión:* ${auto.transmision || 'No especificado'}
• *Puertas:* ${auto.puertas || 'No especificado'}
${auto.Largo_cm ? `• *Largo:* ${auto.Largo_cm} cm` : ''}

📝 *DESCRIPCIÓN:*
${auto.descripcion || 'Sin descripción adicional disponible'}

🙏 *Gracias por tu interés! Te responderemos a la brevedad.*`;
}

// Persistencia al volver - solo actualizar UI, no mostrar modales automáticamente
window.addEventListener('load', () => {
    if (carrito.length > 0) {
        actualizarBotonFlotante();
        console.log(`📦 Carrito cargado con ${carrito.length} vehículos`);
    }
});
