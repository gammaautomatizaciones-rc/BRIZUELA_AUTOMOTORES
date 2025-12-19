// Photo Upload Configuration
const UPLOAD_API_URL = 'https://gammaphotolink.ngrok.app/api/upload';
const UPLOAD_API_KEY = 'ph0t0l1nk_4p1_k3y_2025_s3cr3t';
const GAMMA_DB_URL = 'https://gammadb.ngrok.pro/api/brizuela_automotores/autos';
const MAX_PHOTOS = 10;
const BATCH_SIZE = 5;

// LocalStorage keys for failed requests
const FAILED_REQUESTS_KEY = 'failed_gamma_requests';
const ADMIN_BLOCKED_KEY = 'admin_panel_blocked';

// Upload single image to PhotoLink
async function uploadImage(file) {
    const formData = new FormData();
    formData.append('photos', file);

    try {
        const response = await fetch(`${UPLOAD_API_URL}?api_key=${UPLOAD_API_KEY}`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `Upload failed: ${response.status}`);
        }

        const result = await response.json();
        return result.link;
    } catch (error) {
        console.error('Upload error:', error);
        throw new Error(`Error al subir imagen: ${error.message}`);
    }
}

// Upload images in batches of 5
async function uploadImagesInBatches(files, progressCallback) {
    const allFiles = Array.from(files);
    const allLinks = [];
    const totalBatches = Math.ceil(allFiles.length / BATCH_SIZE);

    console.log(`[PHOTO UPLOAD] Starting batch upload: ${allFiles.length} images, ${totalBatches} batches`);

    for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
        const startIndex = batchIndex * BATCH_SIZE;
        const endIndex = Math.min(startIndex + BATCH_SIZE, allFiles.length);
        const batchFiles = allFiles.slice(startIndex, endIndex);

        console.log(`[PHOTO UPLOAD] Processing batch ${batchIndex + 1}/${totalBatches}: ${batchFiles.length} images`);

        try {
            // Upload batch
            const batchPromises = batchFiles.map(file => uploadImage(file));
            const batchLinks = await Promise.all(batchPromises);
            allLinks.push(...batchLinks);

            console.log(`[PHOTO UPLOAD] Batch ${batchIndex + 1} completed: ${batchLinks.length} links obtained`);

            // Update progress
            if (progressCallback) {
                progressCallback(allLinks.length, allFiles.length);
            }

        } catch (error) {
            // If any batch fails, cancel everything
            console.error(`[PHOTO UPLOAD] Batch ${batchIndex + 1} failed:`, error);
            throw new Error(`Error en lote ${batchIndex + 1}: ${error.message}`);
        }
    }

    console.log(`[PHOTO UPLOAD] All batches completed: ${allLinks.length} total links`);
    return allLinks;
}

// Create extremely small progress indicator
function createProgressIndicator() {
    const indicator = document.createElement('div');
    indicator.id = 'upload-progress-indicator';
    indicator.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        width: 12px;
        height: 12px;
        background: #007bff;
        border-radius: 50%;
        display: none;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        box-shadow: 0 1px 2px rgba(0,0,0,0.2);
    `;

    const spinner = document.createElement('div');
    spinner.style.cssText = `
        width: 6px;
        height: 6px;
        border: 1px solid #ffffff;
        border-top: 1px solid transparent;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    `;

    indicator.appendChild(spinner);
    document.body.appendChild(indicator);

    return indicator;
}

// Show/hide progress indicator
function showProgressIndicator(show = true) {
    let indicator = document.getElementById('upload-progress-indicator');
    if (!indicator) {
        indicator = createProgressIndicator();
    }
    indicator.style.display = show ? 'flex' : 'none';
}

// Save failed GammaDB request to localStorage
function saveFailedRequest(carData) {
    const failedRequests = JSON.parse(localStorage.getItem(FAILED_REQUESTS_KEY) || '[]');
    failedRequests.push({
        data: carData,
        timestamp: Date.now(),
        attempts: 0
    });
    localStorage.setItem(FAILED_REQUESTS_KEY, JSON.stringify(failedRequests));
}

// Block admin panel
function blockAdminPanel() {
    localStorage.setItem(ADMIN_BLOCKED_KEY, 'true');

    // Create overlay
    const overlay = document.createElement('div');
    overlay.id = 'admin-block-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0,0,0,0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 99999;
    `;

    const message = document.createElement('div');
    message.style.cssText = `
        background: white;
        padding: 30px;
        border-radius: 10px;
        text-align: center;
        max-width: 400px;
    `;

    message.innerHTML = `
        <h3 style="color: #dc3545; margin-bottom: 15px;">⚠️ Panel Bloqueado</h3>
        <p style="margin-bottom: 20px;">Hay peticiones pendientes que no pudieron enviarse a la base de datos.</p>
        <input type="password" id="unlock-code" placeholder="Código de desbloqueo" style="padding: 8px; width: 100%; margin-bottom: 15px; border: 1px solid #ccc; border-radius: 4px;">
        <button id="unlock-btn" style="padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">Desbloquear</button>
    `;

    overlay.appendChild(message);
    document.body.appendChild(overlay);

    // Handle unlock
    document.getElementById('unlock-btn').addEventListener('click', () => {
        const code = document.getElementById('unlock-code').value;
        if (code === 'adminunlock2024') { // You can change this code
            localStorage.removeItem(ADMIN_BLOCKED_KEY);
            overlay.remove();
            location.reload();
        } else {
            alert('Código incorrecto');
        }
    });
}

// Check if admin panel should be blocked
function checkAdminBlock() {
    if (localStorage.getItem(ADMIN_BLOCKED_KEY) === 'true') {
        blockAdminPanel();
    }
}

// Send car data to GammaDB with retry logic
async function sendToGammaDB(carData) {
    const maxRetries = 3;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await fetch(GAMMA_DB_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': 'key123'
                },
                body: JSON.stringify(carData)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const result = await response.json();
            console.log('Car saved successfully:', result);
            return result;

        } catch (error) {
            console.error(`GammaDB attempt ${attempt} failed:`, error);

            if (attempt === maxRetries) {
                // Save failed request and block admin
                saveFailedRequest(carData);
                blockAdminPanel();
                throw new Error(`Error al guardar en base de datos después de ${maxRetries} intentos`);
            }

            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
    }
}

// Preview images before upload (very small thumbnails)
function previewImages(files, container) {
    container.innerHTML = '';

    Array.from(files).forEach((file, index) => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const imageContainer = document.createElement('div');
                imageContainer.className = 'image-container-small';
                imageContainer.style.cssText = `
                    display: inline-block;
                    margin: 2px;
                    position: relative;
                    border: 1px solid #ddd;
                    border-radius: 3px;
                    overflow: hidden;
                `;

                const img = document.createElement('img');
                img.src = e.target.result;
                img.alt = `Preview ${index + 1}`;
                img.style.cssText = `
                    width: 32px;
                    height: 32px;
                    object-fit: cover;
                    display: block;
                    cursor: pointer;
                `;

                // Add click handler to view full size
                img.addEventListener('click', () => {
                    const fullView = document.createElement('div');
                    fullView.style.cssText = `
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100vw;
                        height: 100vh;
                        background: rgba(0,0,0,0.9);
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        z-index: 10001;
                        cursor: pointer;
                    `;

                    const fullImg = document.createElement('img');
                    fullImg.src = e.target.result;
                    fullImg.alt = `Vista completa ${index + 1}`;
                    fullImg.style.cssText = `
                        max-width: 90vw;
                        max-height: 90vh;
                        object-fit: contain;
                        border-radius: 8px;
                        box-shadow: 0 4px 20px rgba(0,0,0,0.5);
                    `;

                    fullView.appendChild(fullImg);
                    fullView.addEventListener('click', () => fullView.remove());
                    document.body.appendChild(fullView);
                });

                const removeBtn = document.createElement('button');
                removeBtn.className = 'remove-image-small';
                removeBtn.innerHTML = '×';
                removeBtn.style.cssText = `
                    position: absolute;
                    top: -3px;
                    right: -3px;
                    width: 14px;
                    height: 14px;
                    background: #dc3545;
                    color: white;
                    border: none;
                    border-radius: 50%;
                    font-size: 10px;
                    line-height: 1;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                `;
                removeBtn.onclick = function() {
                    imageContainer.remove();
                    // Update file input to remove this file
                    updateFileInput(container);
                };

                imageContainer.appendChild(img);
                imageContainer.appendChild(removeBtn);
                container.appendChild(imageContainer);
            };
            reader.readAsDataURL(file);
        }
    });
}

// Update file input after removing preview
function updateFileInput(container) {
    const fileInput = container.parentElement.querySelector('input[type="file"]');
    if (fileInput) {
        // Create new DataTransfer to update files
        const dt = new DataTransfer();
        const images = container.querySelectorAll('img');
        // Note: This is a simplified version. In a real implementation,
        // you'd need to track which files correspond to which previews
        fileInput.files = dt.files;
    }
}

// Handle file input change
function handleFileInputChange(event, previewContainer) {
    const files = event.target.files;
    if (files.length > 0) {
        previewImages(files, previewContainer);
    }
}

// Initialize file input handlers
function initFileInputs() {
    // Add car modal file input
    const addImagesInput = document.getElementById('addImages');
    const imagePreview = document.getElementById('imagePreview');

    if (addImagesInput && imagePreview) {
        addImagesInput.addEventListener('change', (e) => {
            handleFileInputChange(e, imagePreview);
        });
    }

    // Edit car modal file input
    const editImagesInput = document.getElementById('editImages');
    const editImagePreview = document.getElementById('editImagePreview');

    if (editImagesInput && editImagePreview) {
        editImagesInput.addEventListener('change', (e) => {
            handleFileInputChange(e, editImagePreview);
        });
    }
}

// Get image URLs from preview container
function getImageUrlsFromPreview(container) {
    const images = container.querySelectorAll('img');
    return Array.from(images).map(img => img.src);
}

// Validate image files
function validateImageFiles(files) {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

    for (let file of files) {
        if (!allowedTypes.includes(file.type)) {
            throw new Error(`Tipo de archivo no permitido: ${file.type}. Solo se permiten imágenes JPG, PNG, GIF, WebP.`);
        }

        if (file.size > maxSize) {
            throw new Error(`Archivo demasiado grande: ${file.name}. Máximo 5MB por imagen.`);
        }
    }

    return true;
}

// Assign uploaded URLs to car data (sequential img1, img2, etc.)
function assignImageUrlsToCar(carData, uploadedUrls, existingUrls = []) {
    // First, clear ALL image fields to ensure removed images are properly emptied
    for (let i = 1; i <= MAX_PHOTOS; i++) {
        carData[`img${i}`] = null;
    }

    // Combine existing and new URLs
    const allUrls = [...existingUrls, ...uploadedUrls];

    // Assign to img1, img2, etc. (always sequential, no gaps)
    for (let i = 0; i < allUrls.length && i < MAX_PHOTOS; i++) {
        carData[`img${i + 1}`] = allUrls[i];
    }

    return carData;
}

// Main upload function that handles the complete flow
async function uploadCarWithImages(formData) {
    console.log('[CAR UPLOAD] ===== STARTING CAR UPLOAD PROCESS =====');
    const startTime = Date.now();

    try {
        // Show loading modal
        showLoadingModal("Agregando Vehículo", "Preparando datos...");

        // 1. Get form data
        console.log('[CAR UPLOAD] Step 1: Extracting form data...');
        updateLoadingMessage("Validando datos del formulario...");
        const carData = {
            id: formData.get('id'),
            marca: formData.get('marca'),
            modelo: formData.get('modelo'),
            anio: formData.get('anio'),
            precio: formData.get('precio'),
            km: formData.get('km'),
            Largo_cm: formData.get('Largo_cm'),
            puertas: formData.get('puertas'),
            transmision: formData.get('transmision'),
            combustible: formData.get('combustible'),
            descripcion: formData.get('descripcion'),
            telefono: formData.get('telefono'),
            estado: formData.get('estado')
        };
        console.log('[CAR UPLOAD] Form data extracted:', carData);

        // 2. Get uploaded files
        console.log('[CAR UPLOAD] Step 2: Getting uploaded files...');
        updateLoadingMessage("Revisando imágenes...");
        const imageFiles = document.getElementById('addImages').files;
        console.log(`[CAR UPLOAD] Found ${imageFiles.length} image files`);

        if (imageFiles.length > MAX_PHOTOS) {
            console.error(`[CAR UPLOAD] Too many photos: ${imageFiles.length} > ${MAX_PHOTOS}`);
            throw new Error(`Máximo ${MAX_PHOTOS} fotos permitidas`);
        }

        // 3. Validate images if any
        console.log('[CAR UPLOAD] Step 3: Validating images...');
        updateLoadingMessage("Validando imágenes...");
        if (imageFiles.length > 0) {
            validateImageFiles(imageFiles);
            console.log('[CAR UPLOAD] Image validation passed');
        } else {
            console.log('[CAR UPLOAD] No images to validate');
        }

        // 4. Upload images to PhotoLink in batches
        console.log('[CAR UPLOAD] Step 4: Starting PhotoLink upload...');
        updateLoadingMessage("Subiendo fotos...");
        let uploadedUrls = [];
        if (imageFiles.length > 0) {
            try {
                uploadedUrls = await uploadImagesInBatches(imageFiles, (uploaded, total) => {
                    const progress = Math.round((uploaded / total) * 100);
                    updateLoadingMessage(`Subiendo fotos... ${uploaded}/${total}`, progress);
                    console.log(`[CAR UPLOAD] Progress: ${uploaded}/${total} images uploaded`);
                });
                console.log(`[CAR UPLOAD] PhotoLink upload completed: ${uploadedUrls.length} URLs obtained`);
            } catch (error) {
                // If PhotoLink fails, cancel everything
                console.error('[CAR UPLOAD] PhotoLink upload failed, cancelling process');
                hideLoadingModal();
                throw new Error(`Error subiendo fotos: ${error.message}`);
            }
        } else {
            console.log('[CAR UPLOAD] No images to upload');
        }

        // 5. Assign URLs to car data
        console.log('[CAR UPLOAD] Step 5: Assigning URLs to car data...');
        updateLoadingMessage("Procesando datos...");
        const completeCarData = assignImageUrlsToCar(carData, uploadedUrls);
        console.log('[CAR UPLOAD] URLs assigned, final car data:', completeCarData);

        // 6. Send to GammaDB with retry logic
        console.log('[CAR UPLOAD] Step 6: Sending to GammaDB...');
        updateLoadingMessage("Guardando en base de datos...");
        const result = await sendToGammaDB(completeCarData);
        console.log('[CAR UPLOAD] GammaDB submission successful:', result);

        // 7. Success - reset form and close modal
        console.log('[CAR UPLOAD] Step 7: Cleaning up and completing...');
        updateLoadingMessage("¡Completado exitosamente!");
        setTimeout(() => {
            hideLoadingModal();
            document.getElementById('addCarForm').reset();
            document.getElementById('imagePreview').innerHTML = '';
            document.querySelector('[data-modal="addCarModal"]').click();
        }, 1000);

        const totalTime = Date.now() - startTime;
        console.log(`[CAR UPLOAD] ===== PROCESS COMPLETED SUCCESSFULLY in ${totalTime}ms =====`);

        return result;

    } catch (error) {
        const totalTime = Date.now() - startTime;
        console.error(`[CAR UPLOAD] ===== PROCESS FAILED after ${totalTime}ms =====`, error);
        hideLoadingModal();
        alert(`Error: ${error.message}`);
        throw error;
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Check if admin should be blocked
    checkAdminBlock();

    // Add CSS animation for spinner
    const style = document.createElement('style');
    style.textContent = `
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
});

// Edit car with images function
async function uploadEditCarWithImages(formData, existingCar) {
    console.log('[EDIT CAR] ===== STARTING CAR EDIT PROCESS =====');
    const startTime = Date.now();

    try {
        // Show loading modal
        showLoadingModal("Actualizando Vehículo", "Preparando datos...");

        // 1. Get form data
        console.log('[EDIT CAR] Step 1: Extracting form data...');
        updateLoadingMessage("Validando datos del formulario...");
        const carData = {
            id: formData.get('id'), // Keep the existing ID
            marca: formData.get('marca'),
            modelo: formData.get('modelo'),
            anio: formData.get('anio'),
            precio: formData.get('precio'),
            km: formData.get('km'),
            Largo_cm: formData.get('Largo_cm'),
            puertas: formData.get('puertas'),
            transmision: formData.get('transmision'),
            combustible: formData.get('combustible'),
            descripcion: formData.get('descripcion') || null, // Send null for empty fields
            telefono: formData.get('telefono') || null,
            estado: formData.get('estado')
        };
        console.log('[EDIT CAR] Form data extracted:', carData);

        // 2. Get existing images that are NOT marked for removal
        console.log('[EDIT CAR] Step 2: Getting existing images...');
        updateLoadingMessage("Revisando imágenes existentes...");
        const existingImageUrls = getExistingImagesNotMarkedForRemoval();
        console.log(`[EDIT CAR] Found ${existingImageUrls.length} existing images to keep`);

        // 3. Get newly uploaded files
        console.log('[EDIT CAR] Step 3: Getting new uploaded files...');
        updateLoadingMessage("Revisando nuevas imágenes...");
        const newImageFiles = document.getElementById('editImages').files;
        console.log(`[EDIT CAR] Found ${newImageFiles.length} new image files`);

        // 4. Calculate total images
        const totalImages = existingImageUrls.length + newImageFiles.length;
        console.log(`[EDIT CAR] Total images would be: ${totalImages}`);

        if (totalImages > MAX_PHOTOS) {
            throw new Error(`Máximo ${MAX_PHOTOS} fotos permitidas. Actualmente tienes ${existingImageUrls.length} existentes + ${newImageFiles.length} nuevas = ${totalImages} total`);
        }

        // 5. Validate new images if any
        console.log('[EDIT CAR] Step 4: Validating new images...');
        updateLoadingMessage("Validando nuevas imágenes...");
        if (newImageFiles.length > 0) {
            validateImageFiles(newImageFiles);
            console.log('[EDIT CAR] New image validation passed');
        } else {
            console.log('[EDIT CAR] No new images to validate');
        }

        // 6. Upload new images to PhotoLink in batches
        console.log('[EDIT CAR] Step 5: Starting PhotoLink upload for new images...');
        updateLoadingMessage("Subiendo nuevas fotos...");
        let newUploadedUrls = [];
        if (newImageFiles.length > 0) {
            try {
                newUploadedUrls = await uploadImagesInBatches(newImageFiles, (uploaded, total) => {
                    const progress = Math.round((uploaded / total) * 100);
                    updateLoadingMessage(`Subiendo nuevas fotos... ${uploaded}/${total}`, progress);
                    console.log(`[EDIT CAR] Progress: ${uploaded}/${total} new images uploaded`);
                });
                console.log(`[EDIT CAR] PhotoLink upload completed: ${newUploadedUrls.length} new URLs obtained`);
            } catch (error) {
                // If PhotoLink fails, cancel everything
                console.error('[EDIT CAR] PhotoLink upload failed, cancelling process');
                hideLoadingModal();
                throw new Error(`Error subiendo fotos nuevas: ${error.message}`);
            }
        } else {
            console.log('[EDIT CAR] No new images to upload');
        }

        // 7. Combine existing and new URLs
        console.log('[EDIT CAR] Step 6: Combining existing and new image URLs...');
        updateLoadingMessage("Procesando imágenes...");
        const allImageUrls = [...existingImageUrls, ...newUploadedUrls];
        console.log(`[EDIT CAR] Combined ${allImageUrls.length} total image URLs`);

        // 8. Assign URLs to car data (sequential img1, img2, etc.)
        console.log('[EDIT CAR] Step 7: Assigning URLs to car data...');
        updateLoadingMessage("Preparando datos finales...");
        const completeCarData = assignImageUrlsToCar(carData, [], allImageUrls);
        console.log('[EDIT CAR] URLs assigned, final car data:', completeCarData);

        // 9. Send to GammaDB with PUT request
        console.log('[EDIT CAR] Step 8: Sending PUT request to GammaDB...');
        updateLoadingMessage("Actualizando en base de datos...");
        const result = await sendEditToGammaDB(completeCarData);
        console.log('[EDIT CAR] GammaDB edit successful:', result);

        // 10. Success - reset form and close modal
        console.log('[EDIT CAR] Step 9: Cleaning up and completing...');
        updateLoadingMessage("¡Actualización completada!");
        setTimeout(() => {
            hideLoadingModal();
            document.getElementById('editCarForm').reset();
            document.getElementById('currentImages').innerHTML = '';
            document.getElementById('editImagePreview').innerHTML = '';
            closeModal('editCarModal');
        }, 1000);

        const totalTime = Date.now() - startTime;
        console.log(`[EDIT CAR] ===== EDIT PROCESS COMPLETED SUCCESSFULLY in ${totalTime}ms =====`);

        return result;

    } catch (error) {
        const totalTime = Date.now() - startTime;
        console.error(`[EDIT CAR] ===== EDIT PROCESS FAILED after ${totalTime}ms =====`, error);
        hideLoadingModal();
        alert(`Error: ${error.message}`);
        throw error;
    }
}

// Get existing images that are NOT marked for removal
function getExistingImagesNotMarkedForRemoval() {
    const currentImagesContainer = document.getElementById('currentImages');
    const imageContainers = currentImagesContainer.querySelectorAll('.image-container');
    const urls = [];

    imageContainers.forEach(container => {
        // If not marked for removal, get the image URL
        if (!container.classList.contains('marked-for-removal')) {
            const img = container.querySelector('img');
            if (img && img.src) {
                urls.push(img.src);
            }
        }
    });

    return urls;
}

// Send edit data to GammaDB with PUT request
async function sendEditToGammaDB(carData) {
    const carId = carData.id;
    const maxRetries = 3;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await fetch(`${GAMMA_DB_URL}/${carId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': 'key123'
                },
                body: JSON.stringify(carData)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const result = await response.json();
            console.log(`Car ${carId} updated successfully:`, result);
            return result;

        } catch (error) {
            console.error(`GammaDB edit attempt ${attempt} failed:`, error);

            if (attempt === maxRetries) {
                // Save failed request and block admin
                saveFailedRequest(carData);
                blockAdminPanel();
                throw new Error(`Error actualizando auto después de ${maxRetries} intentos`);
            }

            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
    }
}

// Loading modal management functions
function showLoadingModal(title = "Procesando...", message = "Subiendo fotos...") {
    console.log('[LOADING MODAL] Showing loading modal:', title, message);
    const modal = document.getElementById('loadingModal');
    const titleEl = document.getElementById('loadingTitle');
    const messageEl = document.getElementById('loadingMessage');
    const progressBar = document.getElementById('loadingProgressBar');

    if (titleEl) titleEl.textContent = title;
    if (messageEl) messageEl.textContent = message;
    if (progressBar) progressBar.style.width = '0%';

    if (modal) {
        modal.classList.add('show');
        // Disable all interactions
        document.body.style.pointerEvents = 'none';
        modal.style.pointerEvents = 'auto';
    }
}

function hideLoadingModal() {
    console.log('[LOADING MODAL] Hiding loading modal');
    const modal = document.getElementById('loadingModal');
    if (modal) {
        modal.classList.remove('show');
        // Re-enable all interactions
        document.body.style.pointerEvents = 'auto';
    }
}

function updateLoadingMessage(message, progress = null) {
    console.log('[LOADING MODAL] Updating message:', message, progress);
    const messageEl = document.getElementById('loadingMessage');
    const progressBar = document.getElementById('loadingProgressBar');

    if (messageEl) messageEl.textContent = message;
    if (progressBar && progress !== null) {
        progressBar.style.width = Math.min(progress, 100) + '%';
    }
}

// Export functions
window.ImageUpload = {
    uploadImage,
    uploadImagesInBatches,
    previewImages,
    handleFileInputChange,
    initFileInputs,
    getImageUrlsFromPreview,
    validateImageFiles,
    assignImageUrlsToCar,
    uploadCarWithImages,
    uploadEditCarWithImages,
    showProgressIndicator,
    checkAdminBlock,
    showLoadingModal,
    hideLoadingModal,
    updateLoadingMessage
};
