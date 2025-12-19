// ============================================
// CONFIGURACIÓN GENERAL - BRIZUELA AUTOMOTORES
// ============================================

// Configuración de la aplicación
const CONFIG = {
    // API Settings
    API_BASE: 'https://gammadb.ngrok.pro/api/brizuela_automotores/autos',
    API_KEY: 'key123',

    // Alternative API settings for fallback
    API_BASE_ALT: 'https://gammadb.ngrok.pro/api/autos',

    // App Settings
    APP_NAME: 'BRIZUELA AUTOMOTORES',
    APP_VERSION: '1.0.0',

    // UI Settings
    ITEMS_PER_PAGE: 12,
    MAX_CART_ITEMS: 3,
    LOADING_TIMEOUT: 10000,

    // WhatsApp Settings
    WHATSAPP_NUMBER: '+5493854356825',

    // Debug Settings
    DEBUG_MODE: true,
    LOG_LEVEL: 'info'
};

// Función para obtener configuración
function getConfig(key) {
    return CONFIG[key];
}

// Función para actualizar configuración
function setConfig(key, value) {
    CONFIG[key] = value;
    if (CONFIG.DEBUG_MODE) {
        console.log(`⚙️ Configuración actualizada: ${key} = ${value}`);
    }
}

// Función para loggear en modo debug
function debugLog(message, level = 'info') {
    if (CONFIG.DEBUG_MODE && CONFIG.LOG_LEVEL !== 'none') {
        const levels = ['error', 'warn', 'info', 'debug'];
        const currentLevelIndex = levels.indexOf(CONFIG.LOG_LEVEL);
        const messageLevelIndex = levels.indexOf(level);

        if (messageLevelIndex <= currentLevelIndex) {
            console.log(`[${level.toUpperCase()}] ${message}`);
        }
    }
}

// Exponer configuración globalmente
window.CONFIG = CONFIG;
window.getConfig = getConfig;
window.setConfig = setConfig;
window.debugLog = debugLog;
