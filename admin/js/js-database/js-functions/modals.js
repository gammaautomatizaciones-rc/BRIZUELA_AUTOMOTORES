// Modal Management
let currentEditingCar = null;

// Initialize modal functionality
function initModals() {
    // Add Car Modal
    const addCarBtn = document.getElementById('addCarBtn');
    const addCarModal = document.getElementById('addCarModal');
    const addCarForm = document.getElementById('addCarForm');

    if (addCarBtn && addCarModal) {
        addCarBtn.addEventListener('click', () => {
            openModal('addCarModal');
        });
    }

    if (addCarForm) {
        addCarForm.addEventListener('submit', handleAddCar);
    }

    // Edit Car Modal
    const editCarModal = document.getElementById('editCarModal');
    const editCarForm = document.getElementById('editCarForm');

    if (editCarForm) {
        editCarForm.addEventListener('submit', handleEditCar);
    }

    // Add direct event listener for edit modal cancel button
    const editCancelBtn = document.querySelector('#editCarModal .modal-footer .close');
    if (editCancelBtn) {
        editCancelBtn.addEventListener('click', function() {
            closeModal('editCarModal');
        });
    }

    // Delete Car Modal
    const deleteCarModal = document.getElementById('deleteCarModal');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', handleDeleteCar);
    }

    // Close modal handlers
    setupModalCloseHandlers();
}

// Setup modal close handlers
function setupModalCloseHandlers() {
    // Close buttons
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            const modalId = e.target.getAttribute('data-modal');
            closeModal(modalId);
        });
    });

    // Click outside modal to close
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });

    // ESC key to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.show').forEach(modal => {
                closeModal(modal.id);
            });
        }
    });
}

// Open modal
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden'; // Prevent background scroll
    }
}

// Close modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = ''; // Restore scroll

        // Reset form if it's a form modal
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
            // Clear image previews
            const previews = modal.querySelectorAll('.image-preview');
            previews.forEach(preview => preview.innerHTML = '');
        }
    }
}

// Handle Add Car Form Submission
async function handleAddCar(e) {
    e.preventDefault();

    // Disable save button immediately to prevent multi-click
    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Procesando...';
    }

    try {
        const formData = new FormData(e.target);

        // Validate basic form data
        const basicData = {
            id: formData.get('id'),
            marca: formData.get('marca'),
            modelo: formData.get('modelo'),
            anio: formData.get('anio'),
            precio: formData.get('precio'),
            estado: formData.get('estado')
        };

        AdminAPI.validateCarData(basicData);

        // Use the new upload flow that handles everything
        await AdminAPI.createCar(formData);

        // Refresh table
        loadCarsTable();

    } catch (error) {
        // Re-enable button on error
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Agregar Vehículo';
        }
        console.error('Error adding car:', error);
        // Error message already shown in uploadCarWithImages
    }
}

// Handle Edit Car Form Submission
async function handleEditCar(e) {
    e.preventDefault();
    console.log('[EDIT FORM] ===== STARTING EDIT FORM SUBMISSION =====');

    if (!currentEditingCar) {
        console.error('[EDIT FORM] No current editing car found!');
        return;
    }

    console.log('[EDIT FORM] Editing car:', currentEditingCar.id);

    // Disable save button immediately to prevent multi-click
    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Procesando...';
        console.log('[EDIT FORM] Submit button disabled');
    }

    try {
        const formData = new FormData(e.target);
        console.log('[EDIT FORM] FormData created from form');

        // Validate basic form data
        const basicData = {
            id: formData.get('id'),
            marca: formData.get('marca'),
            modelo: formData.get('modelo'),
            anio: formData.get('anio'),
            precio: formData.get('precio'),
            estado: formData.get('estado')
        };

        console.log('[EDIT FORM] Basic data to validate:', basicData);
        AdminAPI.validateCarData(basicData);
        console.log('[EDIT FORM] Basic validation passed');

        // Use the new edit upload flow that handles everything
        console.log('[EDIT FORM] Calling AdminAPI.updateCar...');
        await AdminAPI.updateCar(formData, currentEditingCar);

        // Refresh table
        console.log('[EDIT FORM] Refreshing table...');
        loadCarsTable();
        console.log('[EDIT FORM] ===== EDIT FORM SUBMISSION COMPLETED =====');

    } catch (error) {
        console.error('[EDIT FORM] ===== EDIT FORM SUBMISSION FAILED =====', error);

        // Re-enable button on error
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Actualizar Vehículo';
            console.log('[EDIT FORM] Submit button re-enabled due to error');
        }
        console.error('Error editing car:', error);
        // Error message already shown in uploadEditCarWithImages
    }
}

// Handle Delete Car
async function handleDeleteCar() {
    if (!currentEditingCar) return;

    try {
        showLoading('deleteCarModal', 'Eliminando auto...');
        await AdminAPI.deleteCar(currentEditingCar.id);

        closeModal('deleteCarModal');
        loadCarsTable();

    } catch (error) {
        hideLoading('deleteCarModal');
        showModalError('deleteCarModal', error.message);
    }
}

// Open Edit Modal with car data
function openEditModal(car) {
    console.log('[EDIT MODAL] Opening edit modal for car:', car.id);
    currentEditingCar = car;

    // Populate form
    console.log('[EDIT MODAL] Populating form with car data...');
    document.getElementById('editId').value = car.id;
    document.getElementById('editMarca').value = car.marca || '';
    document.getElementById('editAnio').value = car.anio || '';
    document.getElementById('editPrecio').value = car.precio || '';
    document.getElementById('editKm').value = car.km || '';
    document.getElementById('editLargo').value = car.Largo_cm || '';
    document.getElementById('editPuertas').value = car.puertas || '';
    document.getElementById('editTransmision').value = car.transmision || '';
    document.getElementById('editCombustible').value = car.combustible || '';
    document.getElementById('editDescripcion').value = car.descripcion || '';
    document.getElementById('editTelefono').value = car.telefono || '';
    document.getElementById('editEstado').value = car.estado || 'Disponible';

    // Update models for the selected brand and then set the model
    if (car.marca) {
        console.log('[EDIT MODAL] Updating models for brand:', car.marca);
        updateEditModels();

        // Set the model after a short delay to ensure models are loaded
        setTimeout(() => {
            console.log('[EDIT MODAL] Setting model value:', car.modelo);
            const modelSelect = document.getElementById('editModelo');
            if (modelSelect && car.modelo) {
                modelSelect.value = car.modelo;
                console.log('[EDIT MODAL] Model set successfully');
            }
        }, 100);
    } else {
        // Clear model if no brand
        document.getElementById('editModelo').value = '';
    }

    // Show existing images
    console.log('[EDIT MODAL] Showing existing images...');
    showExistingImages(car);

    console.log('[EDIT MODAL] Opening edit modal...');
    openModal('editCarModal');
    console.log('[EDIT MODAL] Edit modal opened successfully');
}

// Open Delete Modal with car data
function openDeleteModal(car) {
    currentEditingCar = car;

    const deleteInfo = document.getElementById('deleteCarInfo');
    deleteInfo.innerHTML = `
        <strong>ID:</strong> ${car.id}<br>
        <strong>Marca:</strong> ${car.marca}<br>
        <strong>Modelo:</strong> ${car.modelo}<br>
        <strong>Año:</strong> ${car.anio}
    `;

    openModal('deleteCarModal');
}

// Show existing images in edit modal
function showExistingImages(car) {
    const container = document.getElementById('currentImages');
    container.innerHTML = '';

    for (let i = 1; i <= 10; i++) {
        const imgUrl = car[`img${i}`];
        if (imgUrl) {
            const imageContainer = document.createElement('div');
            imageContainer.className = 'image-container';

            const img = document.createElement('img');
            img.src = imgUrl;
            img.alt = `Imagen ${i}`;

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
                fullImg.src = imgUrl;
                fullImg.alt = `Vista completa ${i}`;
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
            removeBtn.className = 'remove-image';
            removeBtn.innerHTML = '×';
            removeBtn.onclick = function(e) {
                e.preventDefault(); // Prevenir cualquier comportamiento por defecto
                e.stopPropagation(); // Detener propagación del evento

                console.log(`[EDIT IMAGES] Marking image ${i} for removal (visual only):`, imgUrl);
                // Solo marcar visualmente - no cambiar estado real hasta envío del formulario
                if (imageContainer.style.opacity === '0.5') {
                    // Si ya está marcado, desmarcar
                    imageContainer.style.opacity = '1';
                    imageContainer.classList.remove('marked-for-removal');
                    console.log(`[EDIT IMAGES] Image ${i} unmarked for removal`);
                } else {
                    // Marcar para eliminación
                    imageContainer.style.opacity = '0.5';
                    imageContainer.classList.add('marked-for-removal');
                    console.log(`[EDIT IMAGES] Image ${i} marked for removal (visual only)`);
                }
            };

            imageContainer.appendChild(img);
            imageContainer.appendChild(removeBtn);
            container.appendChild(imageContainer);
        }
    }
}

// Get existing image URLs from car data
function getExistingImageUrls(car) {
    const urls = [];
    for (let i = 1; i <= 10; i++) {
        const imgUrl = car[`img${i}`];
        if (imgUrl) {
            urls.push(imgUrl);
        }
    }
    return urls;
}

// Loading state in modal
function showLoading(modalId, message = 'Cargando...') {
    const modal = document.getElementById(modalId);
    const form = modal.querySelector('form');
    const actions = modal.querySelector('.modal-actions');

    if (form) form.style.display = 'none';
    if (actions) actions.style.display = 'none';

    let loadingDiv = modal.querySelector('.loading');
    if (!loadingDiv) {
        loadingDiv = document.createElement('div');
        loadingDiv.className = 'loading';
        modal.querySelector('.modal-content').appendChild(loadingDiv);
    }

    loadingDiv.innerHTML = `<div>${message}</div>`;
}

function hideLoading(modalId) {
    const modal = document.getElementById(modalId);
    const form = modal.querySelector('form');
    const actions = modal.querySelector('.modal-actions');
    const loadingDiv = modal.querySelector('.loading');

    if (form) form.style.display = '';
    if (actions) actions.style.display = '';
    if (loadingDiv) loadingDiv.remove();
}

// Show error in modal
function showModalError(modalId, message) {
    const modal = document.getElementById(modalId);
    const content = modal.querySelector('.modal-content');

    let errorDiv = modal.querySelector('.error');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        content.insertBefore(errorDiv, content.firstChild.nextSibling);
    }

    errorDiv.textContent = message;

    setTimeout(() => {
        if (errorDiv && errorDiv.parentNode) {
            errorDiv.remove();
        }
    }, 5000);
}

// Export functions
window.ModalManager = {
    initModals,
    openModal,
    closeModal,
    openEditModal,
    openDeleteModal
};
