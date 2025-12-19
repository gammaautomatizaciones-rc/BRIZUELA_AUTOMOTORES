
// ============================================
// VEHICLE ACTIONS - GAMMA DB API INTEGRATION
// ============================================

// Configuración de la API - Usar configuración centralizada
const GAMMA_API_BASE = CONFIG.API_BASE;
const GAMMA_API_BASE_ALT = CONFIG.API_BASE_ALT;
const API_KEY = CONFIG.API_KEY;

// Función para obtener todos los vehículos
async function fetchVehicles() {
    try {
        console.log(`🔄 Conectando a GAMMA DB: ${GAMMA_API_BASE}`);

        const response = await fetch(`${GAMMA_API_BASE}?apiKey=${API_KEY}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status} ${response.statusText}`);
        }

        const vehicles = await response.json();

        // Validar estructura de datos
        if (!Array.isArray(vehicles)) {
            throw new Error('La respuesta de la API no es un array válido');
        }

        // Procesar y normalizar los datos TAL CUAL LLEGAN DE LA API
        const processedVehicles = vehicles.map(vehicle => {
            // Convertir campos img1-img10 en array de fotos
            const fotos = [];
            for (let i = 1; i <= 10; i++) {
                const imgKey = `img${i}`;
                if (vehicle[imgKey] && vehicle[imgKey].trim() !== '') {
                    fotos.push(vehicle[imgKey]);
                }
            }

            const processedVehicle = {
                id: vehicle.id || '',
                modelo: vehicle.modelo || vehicle.nombre || 'Sin modelo',
                marca: vehicle.marca || 'Sin marca',
                anio: parseInt(vehicle.anio) || 0,
                precio: parseInt(vehicle.precio) || 0,
                km: parseInt(vehicle.km) || 0,
                estado: vehicle.estado || 'Disponible',
                combustible: vehicle.combustible || null,
                transmision: vehicle.transmision || null,
                puertas: parseInt(vehicle.puertas) || null,
                Largo_cm: vehicle.Largo_cm || null,
                telefono: vehicle.telefono || null,
                descripcion: vehicle.descripcion || null,
                fotos: fotos // ARRAY CREADO DE LOS CAMPOS img1-img10
            };

            return processedVehicle;
        });

        // Log de los datos que llegan de la base de datos
        console.log('📊 Datos que llegan de GAMMA DB:', processedVehicles);
        console.log(`✅ Conexión exitosa - ${processedVehicles.length} vehículos cargados`);

        return processedVehicles;

    } catch (error) {
        console.error('❌ Error al obtener vehículos de GAMMA DB:', error);
        throw new Error(`Error al cargar vehículos: ${error.message}`);
    }
}

// Función para obtener un vehículo específico por ID
async function fetchVehicleById(vehicleId) {
    try {
        const response = await fetch(`${GAMMA_API_BASE}/${vehicleId}?apiKey=${API_KEY}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Vehículo no encontrado');
            }
            throw new Error(`Error HTTP: ${response.status} ${response.statusText}`);
        }

        const vehicle = await response.json();

        // Convertir campos img1-img10 en array de fotos
        const fotos = [];
        for (let i = 1; i <= 10; i++) {
            const imgKey = `img${i}`;
            if (vehicle[imgKey] && vehicle[imgKey].trim() !== '') {
                fotos.push(vehicle[imgKey]);
            }
        }

        // Normalizar datos
        return {
            id: vehicle.id || '',
            modelo: vehicle.modelo || vehicle.nombre || 'Sin modelo',
            marca: vehicle.marca || 'Sin marca',
            anio: parseInt(vehicle.anio) || 0,
            precio: parseInt(vehicle.precio) || 0,
            km: parseInt(vehicle.km) || 0,
            estado: vehicle.estado || 'Disponible',
            combustible: vehicle.combustible || null,
            transmision: vehicle.transmision || null,
            puertas: parseInt(vehicle.puertas) || null,
            Largo_cm: vehicle.Largo_cm || null,
            telefono: vehicle.telefono || null,
            descripcion: vehicle.descripcion || null,
            fotos: fotos // ARRAY CREADO DE LOS CAMPOS img1-img10
        };

    } catch (error) {
        console.error(`❌ Error al obtener vehículo ${vehicleId}:`, error);
        throw error;
    }
}

// Exponer funciones globalmente para que otros archivos puedan usarlas
window.fetchVehicles = fetchVehicles;
window.fetchVehicleById = fetchVehicleById;
