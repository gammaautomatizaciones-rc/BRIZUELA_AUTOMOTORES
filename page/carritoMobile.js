// Lógica del carrito móvil
console.log('📱 [CARRITO MOBILE] Archivo carritoMobile.js cargado');

let carritoMobile = JSON.parse(localStorage.getItem('carrito')) || [];
console.log('📱 [CARRITO MOBILE] Carrito móvil inicial:', carritoMobile);

// Función auxiliar para formatear precio
function formatPrice(price) {
    if (!price) return '0';
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Función para detectar si es dispositivo móvil
function isMobile() {
    return window.innerWidth <= 768;
}

// Renderizar carrito móvil
function renderCarritoMobile() {
    const modal = document.getElementById('modal-carrito-mobile');
    const body = document.getElementById('carrito-mobile-body');

    if (carritoMobile.length === 0) {
        body.innerHTML = `
            <div class="carrito-mobile-empty">
                <h3>🛒 Carrito Vacío</h3>
                <p>Agrega autos al carrito para comparar y cotizar</p>
            </div>
            <div class="carrito-mobile-actions">
                <div class="carrito-mobile-buttons">
                    <button class="carrito-mobile-btn carrito-mobile-btn-primary" onclick="cotizarPorWhatsAppMobile()">
                        <svg class="carrito-mobile-whatsapp-icon" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                        </svg>
                        Cotizar por WhatsApp
                    </button>
                    <button class="carrito-mobile-btn carrito-mobile-btn-secondary" onclick="cerrarCarritoMobile()">
                        Seguir mirando
                    </button>
                </div>
            </div>
        `;
        return;
    }

    // Calcular ventajas para comparación
    const mejorPrecio = carritoMobile.reduce((min, auto) => auto.precio < min.precio ? auto : min);
    const masNuevo = carritoMobile.reduce((max, auto) => auto.anio > max.anio ? auto : max);
    const menosKm = carritoMobile.reduce((min, auto) => auto.km < min.km ? auto : min);

    // Panel de comparación
    let comparisonHTML = '';
    if (carritoMobile.length > 1) {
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
                title: 'Menos Km',
                desc: `${menosKm.nombre || menosKm.modelo} - ${menosKm.km.toLocaleString()} km`
            });
        }

        if (ventajas.length > 0) {
            comparisonHTML = `
                <div class="carrito-mobile-comparison">
                    <h3>📊 Comparación Inteligente</h3>
                    <div class="carrito-mobile-ventajas">
                        ${ventajas.map(ventaja => `
                            <div class="carrito-mobile-ventaja">
                                <div class="carrito-mobile-ventaja-icon">${ventaja.icon}</div>
                                <div class="carrito-mobile-ventaja-content">
                                    <h4>${ventaja.title}</h4>
                                    <p>${ventaja.desc}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    }

    // Items del carrito
    const itemsHTML = `
        <div class="carrito-mobile-items">
            ${carritoMobile.map(auto => {
                // Determinar badges de ventajas
                let badgesHTML = '';
                if (auto.id === mejorPrecio.id) {
                    badgesHTML += '<div class="carrito-mobile-badge badge-mejor-precio">💰 Mejor</div>';
                }
                if (auto.id === masNuevo.id) {
                    badgesHTML += '<div class="carrito-mobile-badge badge-mas-nuevo">🆕 Nuevo</div>';
                }
                if (auto.id === menosKm.id) {
                    badgesHTML += '<div class="carrito-mobile-badge badge-menos-km">📏 Menos Km</div>';
                }

                return `
                    <div class="carrito-mobile-item">
                        <img src="${auto.fotos && auto.fotos[0] ? auto.fotos[0] : 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDIwMCAxNTAiIGZpbGw9IiNGM0Y0RjYiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIxNTAiIGZpbGw9IiNGM0Y0RjYiLz48dGV4dCB4PSIxMDAiIHk9Ijc1IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIiIGZpbGw9IiM5Q0E0QUYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuMzVlbSI+QXV0byBzaW4gZm90bzwvdGV4dD48L3N2Zz4K'}" alt="${auto.nombre || auto.modelo}" class="carrito-mobile-item-image">
                        <div class="carrito-mobile-item-content">
                            <div class="carrito-mobile-item-title">${auto.nombre || auto.modelo}</div>
                            <div class="carrito-mobile-item-subtitle">${auto.marca} ${auto.anio}</div>
                            <div class="carrito-mobile-item-specs">
                                ${auto.combustible ? `<span class="carrito-mobile-item-spec">${auto.combustible}</span>` : ''}
                                ${auto.transmision ? `<span class="carrito-mobile-item-spec">${auto.transmision}</span>` : ''}
                                ${auto.puertas ? `<span class="carrito-mobile-item-spec">${auto.puertas}P</span>` : ''}
                            </div>
                            <div class="carrito-mobile-item-badges">${badgesHTML}</div>
                            <div class="carrito-mobile-item-price">$${formatPrice(auto.precio)}</div>
                        </div>
                        <button class="carrito-mobile-item-remove" onclick="removerDelCarritoMobile('${auto.id}')">×</button>
                    </div>
                `;
            }).join('')}
        </div>
    `;

    // Botones de acción
    const actionsHTML = `
        <div class="carrito-mobile-actions">
            <div class="carrito-mobile-buttons">
                ${carritoMobile.length === 1 ? `
                    <button class="carrito-mobile-btn carrito-mobile-btn-primary" onclick="enviarWhatsAppMobile()">
                        <svg class="carrito-mobile-whatsapp-icon" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                        </svg>
                        Cotizar por WhatsApp
                    </button>
                ` : `
                    <div class="whatsapp-warning-message">
                        <div class="warning-icon">⚠️</div>
                        <div class="warning-text">
                            <strong>Para cotizar por WhatsApp</strong><br>
                            selecciona exactamente 1 vehículo
                        </div>
                    </div>
                `}
                <button class="carrito-mobile-btn carrito-mobile-btn-danger" onclick="limpiarCarritoMobile()">
                    Limpiar Carrito
                </button>
                <button class="carrito-mobile-btn carrito-mobile-btn-secondary" onclick="cerrarCarritoMobile()">
                    Cerrar
                </button>
            </div>
        </div>
    `;

    body.innerHTML = comparisonHTML + itemsHTML + actionsHTML;

    // Actualizar contador flotante
    actualizarBotonFlotante();
}

// Agregar al carrito móvil
function agregarAlCarritoMobile(auto) {
    console.log('➕ [CARRITO MOBILE] Intentando agregar auto al carrito móvil:', auto.id, auto.nombre);
    if (carritoMobile.length >= 3) {
        console.log('🚫 [CARRITO MOBILE] Carrito lleno, mostrando modal de límite');
        // Mostrar modal de límite en lugar de alert
        document.getElementById('modal-limite-carrito').style.display = 'block';
        return;
    }
    if (!carritoMobile.find(a => a.id == auto.id)) {
        console.log('✅ [CARRITO MOBILE] Agregando auto al carrito móvil');
        carritoMobile.push(auto);
        localStorage.setItem('carrito', JSON.stringify(carritoMobile));
        renderCarritoMobile();
        // Mostrar modal de éxito
        console.log('🎉 [CARRITO MOBILE] Mostrando modal de decisión');
        const modalDecision = document.getElementById('modal-decision');
        console.log('🎯 [DECISION] Modal de decisión encontrado:', !!modalDecision);
        console.log('🎯 [DECISION] Mostrando modal con clase modal-show');
        modalDecision.classList.add('modal-show');
        console.log('🎯 [DECISION] Modal mostrado exitosamente');
    } else {
        console.log('⚠️ [CARRITO MOBILE] Auto ya está en el carrito móvil');
    }
}

// Remover del carrito móvil
function removerDelCarritoMobile(id) {
    console.log('🗑️ [CARRITO MOBILE] Removiendo auto del carrito móvil:', id);
    carritoMobile = carritoMobile.filter(a => a.id != id);
    localStorage.setItem('carrito', JSON.stringify(carritoMobile));
    renderCarritoMobile();
}

// Limpiar carrito móvil
function limpiarCarritoMobile() {
    console.log('🗑️ [CARRITO MOBILE] Limpiando carrito móvil');
    // Mostrar modal de confirmación
    document.getElementById('modal-confirmar-limpiar').style.display = 'block';
}

// Confirmar limpiar carrito móvil
function confirmarLimpiarCarritoMobile() {
    carritoMobile = [];
    localStorage.setItem('carrito', JSON.stringify(carritoMobile));
    renderCarritoMobile();
    cerrarCarritoMobile();
}

// Enviar WhatsApp desde móvil
function enviarWhatsAppMobile() {
    console.log('📱 [CARRITO MOBILE] Abriendo formulario WhatsApp desde móvil');
    if (carritoMobile.length !== 1) {
        alert('Selecciona exactamente un auto para cotizar');
        return;
    }

    // Mostrar modal de WhatsApp móvil
    mostrarModalWhatsAppMobile();
}

// Mostrar modal de WhatsApp móvil
function mostrarModalWhatsAppMobile() {
    const modalHTML = `
        <div id="modal-whatsapp-mobile" class="modal" style="display: flex; z-index: 10001;">
            <div class="modal-content whatsapp-mobile-modal">
                <button class="modal-close-btn" onclick="cerrarModalWhatsAppMobile()">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
                <h3>📱 Contactanos por WhatsApp</h3>
                <div class="whatsapp-form-mobile">
                    <div class="form-group-mobile">
                        <label for="whatsapp-nombre-mobile">Tu nombre completo</label>
                        <input type="text" id="whatsapp-nombre-mobile" placeholder="Ej: Juan Pérez" required>
                    </div>
                    <div class="form-group-mobile">
                        <label for="whatsapp-telefono-mobile">Tu teléfono</label>
                        <input type="tel" id="whatsapp-telefono-mobile" placeholder="Ej: 3511234567" required>
                    </div>
                    <button class="whatsapp-send-btn-mobile" onclick="enviarFormularioWhatsAppMobile()">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                        </svg>
                        Enviar por WhatsApp
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// Cerrar modal de WhatsApp móvil
function cerrarModalWhatsAppMobile() {
    const modal = document.getElementById('modal-whatsapp-mobile');
    if (modal) {
        modal.remove();
    }
}

// Enviar formulario de WhatsApp móvil
function enviarFormularioWhatsAppMobile() {
    const nombre = document.getElementById('whatsapp-nombre-mobile').value.trim();
    const telefono = document.getElementById('whatsapp-telefono-mobile').value.trim();

    if (!nombre || !telefono) {
        alert('Por favor completa tu nombre y teléfono');
        return;
    }

    if (carritoMobile.length !== 1) {
        alert('Error: Debes tener exactamente un auto seleccionado');
        return;
    }

    const auto = carritoMobile[0];
    const mensaje = generarMensajeWhatsAppConPreguntas(auto, nombre, telefono);

    const numeroWhatsApp = '+5493854356825';
    const urlWhatsApp = `https://wa.me/${numeroWhatsApp.replace(/\D/g, '')}?text=${encodeURIComponent(mensaje)}`;

    window.open(urlWhatsApp, '_blank');

    // Cerrar ambos modales
    cerrarModalWhatsAppMobile();
    cerrarCarritoMobile();
}

// Función para cotizar por WhatsApp (directo desde carrito vacío)
function cotizarPorWhatsAppMobile() {
    const mensaje = `🚗 *SOLICITUD DE COTIZACIÓN - BRIZUELA AUTOMOTORES*

👋 *Hola! Me gustaría obtener información sobre los vehículos disponibles*

📋 *Estoy interesado en:*
• Ver catálogo completo de autos
• Obtener cotizaciones personalizadas
• Conocer opciones de financiación
• Información sobre entrega y documentación

📞 *Por favor contáctame para asesorarme sobre cuál vehículo se adapta mejor a mis necesidades*

🙏 *Gracias por su atención!*`;

    const numeroWhatsApp = '+5493854356825';
    const urlWhatsApp = `https://wa.me/${numeroWhatsApp.replace(/\D/g, '')}?text=${encodeURIComponent(mensaje)}`;

    window.open(urlWhatsApp, '_blank');
    cerrarCarritoMobile();
}

// Generar mensaje detallado
function generarMensajeWhatsAppConPreguntas(auto, nombre, telefono) {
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

// Cerrar carrito móvil
function cerrarCarritoMobile() {
    console.log('❌ [CARRITO MOBILE] Cerrando modal móvil');
    const modal = document.getElementById('modal-carrito-mobile');
    modal.style.display = 'none';
}

// Abrir carrito móvil
function abrirCarritoMobile() {
    console.log('📱 [CARRITO MOBILE] Abriendo modal móvil');
    renderCarritoMobile();
    const modal = document.getElementById('modal-carrito-mobile');
    modal.style.display = 'flex';
}

// Actualizar botón flotante
function actualizarBotonFlotanteMobile() {
    const contador = document.getElementById('carrito-contador');
    if (contador) {
        if (carritoMobile.length > 0) {
            contador.textContent = carritoMobile.length;
            contador.classList.remove('hidden');
        } else {
            contador.classList.add('hidden');
        }
    }
}

// Event listeners para el carrito móvil
document.addEventListener('DOMContentLoaded', () => {
    console.log('📱 [CARRITO MOBILE] Configurando event listeners');

    // Botón flotante para móvil
    const abrirCarritoBtn = document.getElementById('abrir-carrito');
    if (abrirCarritoBtn) {
        abrirCarritoBtn.addEventListener('click', () => {
            if (isMobile()) {
                abrirCarritoMobile();
            } else {
                // Usar carrito desktop (esto será manejado por carrito.js)
                console.log('🖥️ [CARRITO MOBILE] Detectado desktop, delegando a carrito.js');
            }
        });
    }

    // Botón cerrar carrito móvil
    const cerrarBtn = document.getElementById('cerrar-carrito-mobile');
    if (cerrarBtn) {
        cerrarBtn.addEventListener('click', cerrarCarritoMobile);
    }

    // Cerrar al hacer click fuera
    const modal = document.getElementById('modal-carrito-mobile');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.classList.contains('carrito-mobile-overlay')) {
                cerrarCarritoMobile();
            }
        });
    }

    // Modal de confirmación limpiar carrito
    const modalConfirmarLimpiar = document.getElementById('modal-confirmar-limpiar');
    if (modalConfirmarLimpiar) {
        document.getElementById('confirmar-limpiar').addEventListener('click', () => {
            confirmarLimpiarCarritoMobile();
            modalConfirmarLimpiar.style.display = 'none';
        });
    }

    // Actualizar al inicio
    actualizarBotonFlotanteMobile();
});

// Persistencia al volver
window.addEventListener('load', () => {
    if (carritoMobile.length > 0) {
        actualizarBotonFlotanteMobile();
        console.log(`📦 Carrito móvil cargado con ${carritoMobile.length} vehículos`);
    }
});
