// Main Admin Panel Functionality

// Global cars data
let carsData = [];

// Initialize the admin panel
async function initAdminPanel() {
    console.log('🚗 [ADMIN] Inicializando panel de administración...');

    try {
        // Initialize components
        ModalManager.initModals();
        ImageUpload.initFileInputs();

        // Load initial data
        await loadCarsTable();

        console.log('✅ [ADMIN] Panel de administración inicializado correctamente');
    } catch (error) {
        console.error('❌ [ADMIN] Error al inicializar panel:', error);
        showError('Error al cargar el panel de administración: ' + error.message);
    }
}

// Load and display cars table
async function loadCarsTable() {
    const tableBody = document.getElementById('carsTableBody');
    if (!tableBody) {
        console.error('❌ [ADMIN] No se encontró el tbody de la tabla');
        return;
    }

    try {
        // Show loading state
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="loading">
                    <div>Cargando autos...</div>
                </td>
            </tr>
        `;

        // Fetch cars data
        carsData = await AdminAPI.fetchCars();
        console.log('📊 [ADMIN] Autos cargados:', carsData.length);

        // Render table
        renderCarsTable(carsData);

    } catch (error) {
        console.error('❌ [ADMIN] Error al cargar autos:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="error">
                    Error al cargar los autos: ${error.message}
                    <button onclick="loadCarsTable()" class="btn btn-secondary" style="margin-top: 10px;">Reintentar</button>
                </td>
            </tr>
        `;
    }
}

// Render cars table
function renderCarsTable(cars) {
    const tableBody = document.getElementById('carsTableBody');

    if (cars.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 40px; color: #6c757d;">
                    No hay autos registrados.
                    <br><br>
                    <button onclick="ModalManager.openModal('addCarModal')" class="btn btn-primary">Agregar el primer auto</button>
                </td>
            </tr>
        `;
        return;
    }

    const rows = cars.map(car => {
        const formattedCar = AdminAPI.formatCarData(car);

        return `
            <tr>
                <td>${formattedCar.id}</td>
                <td>${formattedCar.marca}</td>
                <td>${formattedCar.modelo}</td>
                <td>${formattedCar.anio}</td>
                <td>${formattedCar.precio}</td>
                <td>
                    <span class="status-badge status-${car.estado?.toLowerCase() || 'disponible'}">
                        ${car.estado || 'Disponible'}
                    </span>
                </td>
                <td>
                    <button onclick="editCar('${car.id}')" class="action-btn edit-btn" title="Editar">
                        ✏️ Editar
                    </button>
                    <button onclick="deleteCar('${car.id}')" class="action-btn delete-btn" title="Eliminar">
                        🗑️ Eliminar
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    tableBody.innerHTML = rows;

    // Add status badge styles
    addStatusBadgeStyles();
}

// Add status badge styles dynamically
function addStatusBadgeStyles() {
    if (document.getElementById('status-styles')) return;

    const style = document.createElement('style');
    style.id = 'status-styles';
    style.textContent = `
        .status-badge {
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: 500;
            text-transform: uppercase;
        }
        .status-disponible {
            background: #d4edda;
            color: #155724;
        }
        .status-vendido {
            background: #f8d7da;
            color: #721c24;
        }
        .status-reservado {
            background: #fff3cd;
            color: #856404;
        }
    `;
    document.head.appendChild(style);
}

// Edit car function (called from table buttons)
function editCar(carId) {
    const car = carsData.find(c => c.id === carId);
    if (car) {
        ModalManager.openEditModal(car);
    } else {
        showError('Auto no encontrado');
    }
}

// Delete car function (called from table buttons)
function deleteCar(carId) {
    const car = carsData.find(c => c.id === carId);
    if (car) {
        ModalManager.openDeleteModal(car);
    } else {
        showError('Auto no encontrado');
    }
}

// Show error message
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error';
    errorDiv.textContent = message;
    errorDiv.style.position = 'fixed';
    errorDiv.style.top = '20px';
    errorDiv.style.left = '50%';
    errorDiv.style.transform = 'translateX(-50%)';
    errorDiv.style.zIndex = '9999';
    errorDiv.style.maxWidth = '400px';

    document.body.appendChild(errorDiv);

    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

// Search and filter functionality
function setupSearchAndFilter() {
    // Create search input
    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-container';
    searchContainer.innerHTML = `
        <input type="text" id="searchInput" placeholder="Buscar por marca, modelo, ID..." class="search-input">
        <select id="statusFilter" class="filter-select">
            <option value="">Todos los estados</option>
            <option value="Disponible">Disponible</option>
            <option value="Vendido">Vendido</option>
            <option value="Reservado">Reservado</option>
        </select>
    `;

    // Insert before the table
    const tableContainer = document.querySelector('.table-container');
    tableContainer.insertBefore(searchContainer, tableContainer.firstChild);

    // Setup event listeners
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');

    function filterCars() {
        const searchTerm = searchInput.value.toLowerCase();
        const statusTerm = statusFilter.value;

        const filteredCars = carsData.filter(car => {
            const matchesSearch = !searchTerm ||
                car.marca?.toLowerCase().includes(searchTerm) ||
                car.modelo?.toLowerCase().includes(searchTerm) ||
                car.id?.toLowerCase().includes(searchTerm);

            const matchesStatus = !statusTerm || car.estado === statusTerm;

            return matchesSearch && matchesStatus;
        });

        renderCarsTable(filteredCars);
    }

    searchInput.addEventListener('input', filterCars);
    statusFilter.addEventListener('change', filterCars);
}

// Add some animations
function addAnimations() {
    // Animate table rows on load
    const rows = document.querySelectorAll('#carsTableBody tr');
    rows.forEach((row, index) => {
        row.style.opacity = '0';
        row.style.transform = 'translateY(20px)';
        row.style.transition = 'opacity 0.3s ease, transform 0.3s ease';

        setTimeout(() => {
            row.style.opacity = '1';
            row.style.transform = 'translateY(0)';
        }, index * 50);
    });
}

// Make functions globally available
window.AdminPanel = {
    initAdminPanel,
    loadCarsTable,
    editCar,
    deleteCar
};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initAdminPanel().then(() => {
        setupSearchAndFilter();
        addAnimations();
        initTableSorting();
    });
});
function abrirModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function cerrarModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove('show');
  document.body.style.overflow = '';
}

// cerrar con overlay o botón
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-pro-overlay') ||
      e.target.classList.contains('modal-pro-close')) {
    e.target.closest('.modal-pro').classList.remove('show');
    document.body.style.overflow = '';
  }
});

// Table sorting functionality
let currentSortColumn = null;
let currentSortDirection = 'asc';

function initTableSorting() {
    const sortableHeaders = document.querySelectorAll('.cars-table th.sortable');

    sortableHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const column = header.getAttribute('data-column');
            const type = header.getAttribute('data-type');

            // Remove sort classes from all headers
            document.querySelectorAll('.cars-table th').forEach(th => {
                th.classList.remove('sort-asc', 'sort-desc');
            });

            // Determine sort direction
            if (currentSortColumn === column) {
                currentSortDirection = currentSortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                currentSortColumn = column;
                currentSortDirection = 'asc';
            }

            // Add sort class to current header
            header.classList.add(`sort-${currentSortDirection}`);

            // Sort and render table
            const sortedCars = sortCars(carsData, column, type, currentSortDirection);
            renderCarsTable(sortedCars);
        });
    });
}

function sortCars(cars, column, type, direction) {
    return [...cars].sort((a, b) => {
        let valueA = a[column];
        let valueB = b[column];

        // Handle null/undefined values
        if (valueA == null && valueB == null) return 0;
        if (valueA == null) return direction === 'asc' ? -1 : 1;
        if (valueB == null) return direction === 'asc' ? 1 : -1;

        // Convert to appropriate type for comparison
        if (type === 'number') {
            valueA = parseFloat(valueA) || 0;
            valueB = parseFloat(valueB) || 0;
        } else {
            // String comparison - case insensitive
            valueA = String(valueA).toLowerCase();
            valueB = String(valueB).toLowerCase();
        }

        if (direction === 'asc') {
            return valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
        } else {
            return valueA > valueB ? -1 : valueA < valueB ? 1 : 0;
        }
    });
}
