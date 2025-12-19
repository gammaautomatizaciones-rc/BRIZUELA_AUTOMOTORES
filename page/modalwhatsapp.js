// Función global para abrir WhatsApp
function abrirWhatsApp() {
    document.getElementById('modal-whatsapp').style.display = 'block';
}

// Función para cerrar modal de WhatsApp
function cerrarModalWhatsApp() {
    document.getElementById('modal-whatsapp').style.display = 'none';
}

// Lógica de WhatsApp
document.addEventListener('DOMContentLoaded', () => {
    const modalWhatsapp = document.getElementById('modal-whatsapp');

    // Cerrar con botón
    const closeBtn = modalWhatsapp.querySelector('.modal-close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modalWhatsapp.style.display = 'none';
        });
    }

    // Cerrar al hacer click fuera
    modalWhatsapp.addEventListener('click', (e) => {
        if (e.target === modalWhatsapp) {
            modalWhatsapp.style.display = 'none';
        }
    });

    const enviarBtn = document.getElementById('enviar-whatsapp');
    if (enviarBtn) {
        enviarBtn.addEventListener('click', () => {
            const nombre = document.getElementById('nombre').value;
            const telefono = document.getElementById('telefono').value;

            if (!nombre || !telefono) {
                alert('Por favor completa nombre y teléfono');
                return;
            }

            const listaAutos = carrito.map(auto => `${auto.nombre} (${auto.marca} ${auto.anio}) - $${formatPrice(auto.precio)}`).join('\n');
            const mensaje = `Hola, soy ${nombre}. Estoy interesado en:\n${listaAutos}`;

            const whatsappUrl = `https://wa.me/549XXXXXXXXX?text=${encodeURIComponent(mensaje)}`; // Reemplazar con número real
            window.location.href = whatsappUrl;
        });
    }
});
