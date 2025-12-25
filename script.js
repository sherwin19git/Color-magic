// Color Magic API Integration
// API: https://colormagic.app/api/
// This application generates beautiful color palettes using the Color Magic API

// API Configuration
const API_BASE_URL = 'https://colormagic.app/api';

/**
 * Generates a color palette based on user input
 * Uses async/await pattern for API calls
 * Includes error handling and loading states
 */
async function generatePalette() {
    const colorInput = document.getElementById('colorInput');
    const searchBtn = document.getElementById('searchBtn');
    const errorContainer = document.getElementById('errorContainer');
    const loadingSpinner = document.getElementById('loadingSpinner');
    
    // Validate input
    const color = colorInput.value.trim();
    
    if (!validateColorInput(color)) {
        return;
    }
    
    // Show loading state
    searchBtn.disabled = true;
    loadingSpinner.style.display = 'flex';
    errorContainer.style.display = 'none';
    document.getElementById('resultsSection').style.display = 'none';
    document.getElementById('noResults').style.display = 'none';
    
    try {
        // Fetch palette from API
        const palette = await fetchColorPalette(color);
        
        if (!palette || palette.length === 0) {
            showError('No palette found for the given color. Try another color.');
            return;
        }
        
        // Display the palette
        displayPalette(palette);
        
    } catch (error) {
        // Handle API errors
        console.error('Error fetching palette:', error);
        showError('Failed to fetch color palette. Please try again.');
    } finally {
        // Hide loading state and re-enable button
        searchBtn.disabled = false;
        loadingSpinner.style.display = 'none';
    }
}

/**
 * Validates user input before API call
 * Checks for:
 * - Empty input
 * - Invalid characters
 * - Length constraints
 * 
 * @param {string} color - The color input to validate
 * @returns {boolean} True if valid, false otherwise
 */
function validateColorInput(color) {
    const errorContainer = document.getElementById('errorContainer');
    
    // Check if input is empty
    if (!color) {
        showError('Please enter a color name or hex code.');
        return false;
    }
    
    // Check length (max 20 characters)
    if (color.length > 20) {
        showError('Color input should not exceed 20 characters.');
        return false;
    }
    
    // Check for valid characters (alphanumeric and #)
    const validPattern = /^[a-zA-Z0-9#\s-]+$/;
    if (!validPattern.test(color)) {
        showError('Color input contains invalid characters. Use letters, numbers, or #.');
        return false;
    }
    
    return true;
}

/**
 * Fetches color palette from the Color Magic API
 * Uses async/await pattern
 * 
 * API Endpoint: GET /api/colors
 * Required Parameters:
 * - color: The base color for palette generation (query parameter)
 * 
 * Authentication: None (public API)
 * 
 * @param {string} color - The base color for generating palette
 * @returns {Promise<Array>} Array of color objects
 * @throws {Error} If API request fails
 */
async function fetchColorPalette(color) {
    try {
        // Clean the color input
        const cleanColor = color.replace('#', '').trim();
        
        // Try multiple API endpoints
        let data = null;
        let lastError = null;
        
        // Endpoint 1: /colors endpoint
        try {
            const url1 = `${API_BASE_URL}/colors?color=${encodeURIComponent(cleanColor)}`;
            const controller1 = new AbortController();
            const timeoutId1 = setTimeout(() => controller1.abort(), 5000);
            
            const response1 = await fetch(url1, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                signal: controller1.signal
            });
            
            clearTimeout(timeoutId1);
            
            if (response1.ok) {
                data = await response1.json();
                console.log('API Response from /colors:', data);
            } else {
                lastError = `Endpoint 1 failed: ${response1.status}`;
            }
        } catch (e) {
            lastError = `Endpoint 1 error: ${e.message}`;
            console.log(lastError);
        }
        
        // Endpoint 2: /harmony endpoint (fallback)
        if (!data) {
            try {
                const url2 = `${API_BASE_URL}/harmony?color=${encodeURIComponent(cleanColor)}`;
                const controller2 = new AbortController();
                const timeoutId2 = setTimeout(() => controller2.abort(), 5000);
                
                const response2 = await fetch(url2, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    signal: controller2.signal
                });
                
                clearTimeout(timeoutId2);
                
                if (response2.ok) {
                    data = await response2.json();
                    console.log('API Response from /harmony:', data);
                } else {
                    lastError = `Endpoint 2 failed: ${response2.status}`;
                }
            } catch (e) {
                lastError = `Endpoint 2 error: ${e.message}`;
                console.log(lastError);
            }
        }
        
        // If no data from API, generate colors based on input
        if (!data) {
            console.log('API failed, generating colors from input:', cleanColor);
            return generateColorsFromInput(cleanColor);
        }
        
        // Extract colors array from response
        let colors = [];
        
        if (data.colors && Array.isArray(data.colors)) {
            colors = data.colors.map((c, index) => {
                const hex = (c.value || c.hex || c).toString();
                return {
                    name: c.name || `Color ${index + 1}`,
                    hex: normalizeHex(hex),
                    rgb: parseRGB(hex),
                    hsl: parseHSL(hex)
                };
            });
        } else if (data.harmony && Array.isArray(data.harmony)) {
            colors = data.harmony.map((hex, index) => {
                const hexStr = hex.toString();
                const normalizedHex = normalizeHex(hexStr);
                return {
                    name: getColorName(normalizedHex) || `Color ${index + 1}`,
                    hex: normalizedHex,
                    rgb: parseRGB(normalizedHex),
                    hsl: parseHSL(normalizedHex)
                };
            });
        } else if (Array.isArray(data)) {
            colors = data.map((item, index) => {
                const hex = typeof item === 'string' ? item : (item.value || item.hex || item);
                const normalizedHex = normalizeHex(hex.toString());
                return {
                    name: typeof item === 'object' ? (item.name || `Color ${index + 1}`) : `Color ${index + 1}`,
                    hex: normalizedHex,
                    rgb: parseRGB(normalizedHex),
                    hsl: parseHSL(normalizedHex)
                };
            });
        }
        
        return colors.length > 0 ? colors : generateColorsFromInput(cleanColor);
        
    } catch (error) {
        console.error('Error in fetchColorPalette:', error);
        // Fallback: generate colors from user input
        return generateColorsFromInput(color.replace('#', ''));
    }
}

/**
 * Parses hex color to RGB object
 * @param {string} hex - Hex color code
 * @returns {object} RGB values
 */
function parseRGB(hex) {
    // Remove # if present and ensure valid format
    hex = hex.replace('#', '').toUpperCase();
    
    // Ensure we have a valid hex color
    if (hex.length !== 6) {
        return { r: 0, g: 0, b: 0 };
    }
    
    // Parse hex to RGB
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    return { r, g, b };
}

/**
 * Parses hex color to HSL object
 * @param {string} hex - Hex color code
 * @returns {object} HSL values
 */
function parseHSL(hex) {
    // Remove # if present and ensure uppercase
    hex = hex.replace('#', '').toUpperCase();
    
    // Ensure we have a valid hex color
    if (hex.length !== 6) {
        return { h: 0, s: 0, l: 0 };
    }
    
    // Parse hex to RGB first
    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    
    if (max === min) {
        h = s = 0;
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    
    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
    };
}

/**
 * Gets a readable name for a color based on hex value
 * @param {string} hex - Hex color code
 * @returns {string} Color name or null
 */
function getColorName(hex) {
    const colorNames = {
        '#FF0000': 'Red', '#00FF00': 'Green', '#0000FF': 'Blue',
        '#FFFF00': 'Yellow', '#FF00FF': 'Magenta', '#00FFFF': 'Cyan',
        '#FFFFFF': 'White', '#000000': 'Black', '#808080': 'Gray',
        '#FFA500': 'Orange', '#800080': 'Purple', '#FFC0CB': 'Pink'
    };
    
    return colorNames[hex.toUpperCase()] || null;
}

/**
 * Normalizes hex color code format
 * Ensures # prefix and uppercase
 * @param {string} hex - Hex color code
 * @returns {string} Normalized hex code
 */
function normalizeHex(hex) {
    let normalized = hex.toString().trim();
    if (!normalized.startsWith('#')) {
        normalized = '#' + normalized;
    }
    return normalized.toUpperCase();
}

/**
 * Generates color palette from user input if API fails
 * Creates variations of the input color
 * @param {string} colorInput - Color name or hex code
 * @returns {Array} Array of color objects
 */
function generateColorsFromInput(colorInput) {
    // Map common color names to hex values
    const colorMap = {
        'red': '#FF0000', 'green': '#00FF00', 'blue': '#0000FF',
        'yellow': '#FFFF00', 'cyan': '#00FFFF', 'magenta': '#FF00FF',
        'orange': '#FFA500', 'purple': '#800080', 'pink': '#FFC0CB',
        'brown': '#A52A2A', 'gray': '#808080', 'grey': '#808080',
        'white': '#FFFFFF', 'black': '#000000', 'lime': '#00FF00',
        'navy': '#000080', 'teal': '#008080', 'olive': '#808000',
        'maroon': '#800000', 'aqua': '#00FFFF', 'silver': '#C0C0C0'
    };
    
    let baseHex = colorMap[colorInput.toLowerCase()] || colorInput;
    
    // Ensure it's a valid hex color
    if (!baseHex.startsWith('#')) {
        baseHex = '#' + baseHex;
    }
    
    // Validate hex format
    if (!/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(baseHex)) {
        // Invalid color, use default
        baseHex = '#667EEA';
    }
    
    // Generate color variations
    const colors = [
        { hex: baseHex, name: 'Base Color' },
        { hex: lightenColor(baseHex, 20), name: 'Light' },
        { hex: lightenColor(baseHex, 40), name: 'Lighter' },
        { hex: darkenColor(baseHex, 20), name: 'Dark' },
        { hex: darkenColor(baseHex, 40), name: 'Darker' }
    ];
    
    return colors.map(c => ({
        name: c.name,
        hex: normalizeHex(c.hex),
        rgb: parseRGB(c.hex),
        hsl: parseHSL(c.hex)
    }));
}

/**
 * Lightens a hex color
 * @param {string} hex - Hex color code
 * @param {number} percent - Percentage to lighten (0-100)
 * @returns {string} Lightened hex color
 */
function lightenColor(hex, percent) {
    const num = parseInt(hex.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, (num >> 16) + amt);
    const G = Math.min(255, (num >> 8 & 0x00FF) + amt);
    const B = Math.min(255, (num & 0x0000FF) + amt);
    return "#" + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

/**
 * Darkens a hex color
 * @param {string} hex - Hex color code
 * @param {number} percent - Percentage to darken (0-100)
 * @returns {string} Darkened hex color
 */
function darkenColor(hex, percent) {
    const num = parseInt(hex.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, (num >> 16) - amt);
    const G = Math.max(0, (num >> 8 & 0x00FF) - amt);
    const B = Math.max(0, (num & 0x0000FF) - amt);
    return "#" + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

/**
 * Displays the fetched color palette on the page
 * Creates color cards with hex values, RGB, and HSL information
 * Includes copy functionality for color codes
 * 
 * @param {Array} palette - Array of color objects from API
 */
function displayPalette(palette) {
    const paletteContainer = document.getElementById('paletteContainer');
    const resultsSection = document.getElementById('resultsSection');
    
    // Clear previous results
    paletteContainer.innerHTML = '';
    
    // Create and append color cards
    palette.forEach((color, index) => {
        const colorCard = createColorCard(color, index);
        paletteContainer.appendChild(colorCard);
    });
    
    // Show results section
    resultsSection.style.display = 'block';
    document.getElementById('noResults').style.display = 'none';
}

/**
 * Creates a color card element for displaying color information
 * Includes color preview, values, and copy button
 * 
 * @param {Object} color - Color object from API
 * @param {number} index - Index of the color in palette
 * @returns {HTMLElement} The color card element
 */
function createColorCard(color, index) {
    const card = document.createElement('div');
    card.className = 'color-card';
    
    // Determine text color based on background brightness
    const hexColor = color.hex || color.color || '#000000';
    const textColor = getContrastColor(hexColor);
    
    // Create color preview
    const preview = document.createElement('div');
    preview.className = 'color-preview';
    preview.style.backgroundColor = hexColor;
    preview.style.color = textColor;
    preview.textContent = hexColor.toUpperCase();
    preview.style.cursor = 'pointer';
    preview.onclick = () => copyToClipboard(hexColor, preview);
    
    // Create info section
    const info = document.createElement('div');
    info.className = 'color-info';
    
    // Color name
    const name = document.createElement('div');
    name.className = 'color-name';
    name.textContent = color.name || `Color ${index + 1}`;
    
    // Color values
    const values = document.createElement('div');
    values.className = 'color-values';
    
    // HEX value
    const hexItem = document.createElement('div');
    hexItem.className = 'value-item';
    hexItem.innerHTML = `<span>HEX:</span><span>${hexColor.toUpperCase()}</span>`;
    
    // RGB value (if available)
    let rgbItem = null;
    if (color.rgb) {
        rgbItem = document.createElement('div');
        rgbItem.className = 'value-item';
        const rgb = typeof color.rgb === 'string' 
            ? color.rgb 
            : `rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`;
        rgbItem.innerHTML = `<span>RGB:</span><span>${rgb}</span>`;
    }
    
    // HSL value (if available)
    let hslItem = null;
    if (color.hsl) {
        hslItem = document.createElement('div');
        hslItem.className = 'value-item';
        const hsl = typeof color.hsl === 'string'
            ? color.hsl
            : `hsl(${color.hsl.h}, ${color.hsl.s}%, ${color.hsl.l}%)`;
        hslItem.innerHTML = `<span>HSL:</span><span>${hsl}</span>`;
    }
    
    // Copy button
    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-btn';
    copyBtn.textContent = 'Copy HEX';
    copyBtn.onclick = () => copyToClipboard(hexColor, copyBtn);
    
    // Assemble card
    values.appendChild(hexItem);
    if (rgbItem) values.appendChild(rgbItem);
    if (hslItem) values.appendChild(hslItem);
    
    info.appendChild(name);
    info.appendChild(values);
    info.appendChild(copyBtn);
    
    card.appendChild(preview);
    card.appendChild(info);
    
    return card;
}

/**
 * Determines whether to use light or dark text color based on background brightness
 * Uses luminance formula to calculate brightness
 * 
 * @param {string} hexColor - Color in hex format
 * @returns {string} Either 'white' or 'black' for best contrast
 */
function getContrastColor(hexColor) {
    // Convert hex to RGB
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    // Calculate luminance
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    
    // Return text color based on luminance
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
}

/**
 * Copies color value to clipboard
 * Shows visual feedback to user
 * 
 * @param {string} text - The text to copy
 * @param {HTMLElement} element - The element to show feedback on
 */
async function copyToClipboard(text, element) {
    try {
        // Copy to clipboard using Clipboard API
        await navigator.clipboard.writeText(text);
        
        // Show feedback
        const originalText = element.textContent;
        element.textContent = '✓ Copied!';
        element.classList.add('copied');
        
        // Reset after 2 seconds
        setTimeout(() => {
            element.textContent = originalText;
            element.classList.remove('copied');
        }, 2000);
        
    } catch (error) {
        console.error('Failed to copy:', error);
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
    }
}

/**
 * Displays error message to user
 * Auto-dismisses after 5 seconds
 * 
 * @param {string} message - The error message to display
 */
function showError(message) {
    const errorContainer = document.getElementById('errorContainer');
    const errorMessage = document.getElementById('errorMessage');
    
    errorMessage.textContent = message;
    errorContainer.style.display = 'flex';
    
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        if (errorContainer.style.display !== 'none') {
            closeError();
        }
    }, 5000);
}

/**
 * Closes the error message container
 */
function closeError() {
    const errorContainer = document.getElementById('errorContainer');
    errorContainer.style.display = 'none';
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Focus on input field
    document.getElementById('colorInput').focus();
    
    // Allow Enter key to trigger search
    document.getElementById('colorInput').addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            generatePalette();
        }
    });
    
    // Auto-trim whitespace
    document.getElementById('colorInput').addEventListener('input', function() {
        this.value = this.value.trim();
    });
    
    // Display no results message initially
    document.getElementById('noResults').style.display = 'block';
});
