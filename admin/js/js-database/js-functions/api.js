// API Configuration
const API_BASE_URL = 'https://gammadb.ngrok.pro/api/brizuela_automotores/autos';
const API_KEY = 'key123';

// Utility function to show messages
function showMessage(message, type = 'success') {
    const messageDiv = document.createElement('div');
    messageDiv.className = type;
    messageDiv.textContent = message;
    messageDiv.style.position = 'fixed';
    messageDiv.style.top = '20px';
    messageDiv.style.right = '20px';
    messageDiv.style.zIndex = '9999';
    messageDiv.style.padding = '15px 20px';
    messageDiv.style.borderRadius = '6px';
    messageDiv.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
    messageDiv.style.maxWidth = '300px';

    document.body.appendChild(messageDiv);

    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// Generic API call function
async function apiCall(endpoint, options = {}) {
    const defaultOptions = {
        headers: {
            'x-api-key': API_KEY,
            'Content-Type': 'application/json'
        }
    };

    const finalOptions = { ...defaultOptions, ...options };
    if (options.headers) {
        finalOptions.headers = { ...defaultOptions.headers, ...options.headers };
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, finalOptions);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        showMessage(`Error: ${error.message}`, 'error');
        throw error;
    }
}

// GET - Fetch all cars
async function fetchCars() {
    try {
        const cars = await apiCall('');
        return cars;
    } catch (error) {
        console.error('Error fetching cars:', error);
        return [];
    }
}

// POST - Create new car with image upload flow
async function createCar(formData) {
    try {
        // Use the new upload flow that handles images and GammaDB
        const result = await window.ImageUpload.uploadCarWithImages(formData);
        return result;
    } catch (error) {
        // Error already handled in uploadCarWithImages
        throw error;
    }
}

// PUT - Update existing car with image upload flow
async function updateCar(formData, existingCar) {
    try {
        // Use the new edit upload flow that handles images and GammaDB PUT
        const result = await window.ImageUpload.uploadEditCarWithImages(formData, existingCar);
        return result;
    } catch (error) {
        // Error already handled in uploadEditCarWithImages
        throw error;
    }
}

// DELETE - Delete car
async function deleteCar(id) {
    try {
        const deletedCar = await apiCall(`/${id}`, {
            method: 'DELETE'
        });
        showMessage('Auto eliminado exitosamente', 'success');
        return deletedCar;
    } catch (error) {
        throw error;
    }
}

// Format car data for display
function formatCarData(car) {
    return {
        id: car.id,
        marca: car.marca,
        modelo: car.modelo,
        anio: car.anio,
        precio: car.precio ? `$${parseInt(car.precio).toLocaleString()}` : 'N/A',
        estado: car.estado,
        km: car.km ? `${car.km} km` : 'N/A'
    };
}

// Validate car data
function validateCarData(data) {
    const required = ['id', 'marca', 'modelo', 'anio', 'precio', 'estado'];
    const missing = required.filter(field => !data[field]);

    if (missing.length > 0) {
        throw new Error(`Campos requeridos faltantes: ${missing.join(', ')}`);
    }

    if (data.id && typeof data.id !== 'string') {
        throw new Error('El ID debe ser una cadena de texto');
    }

    return true;
}

// Export functions for use in other modules
window.AdminAPI = {
    fetchCars,
    createCar,
    updateCar,
    deleteCar,
    formatCarData,
    validateCarData
};
