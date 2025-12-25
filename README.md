# Color Magic 🎨

A beautiful color palette generator using the Color Magic API. Generate stunning color palettes based on any color name or hex code.

## Features

- ✅ Generate color palettes from color names or hex codes
- ✅ Display multiple color options with names
- ✅ Show color values in HEX, RGB, and HSL formats
- ✅ Copy colors to clipboard with one click
- ✅ Input validation and error handling
- ✅ Loading spinner during API calls
- ✅ Responsive design (works on all devices)
- ✅ Beautiful card-based UI with hover effects
- ✅ Auto-trim whitespace from input
- ✅ Auto-focus on input field

## Project Requirements Met

### ✅ 1. Base URL
- API Base: `https://colormagic.app/api`

### ✅ 2. Endpoints
- `GET /api/colors` - Generate color palette for a given color

### ✅ 3. Required Parameters
- `color` (query parameter) - Base color name or hex code for palette generation

### ✅ 4. Authentication
- ✅ None - This API is public and requires no authentication

### ✅ 5. Sample JSON Response
```json
{
  "colors": [
    {
      "name": "Color Name",
      "hex": "#RRGGBB",
      "rgb": { "r": 255, "g": 0, "b": 0 },
      "hsl": { "h": 0, "s": 100, "l": 50 }
    }
  ]
}
```

### ✅ 6. Fetch Implementation
- Uses `async/await` pattern for API calls
- Proper error handling and timeout management
- Request timeout set to 5 seconds

### ✅ 7. DOM Display
- Card layout for each color
- Color preview with hex value
- Color information including RGB and HSL
- Copy buttons for easy sharing

### ✅ 8. Error Handling
- ✅ No results found message
- ✅ Invalid input validation
- ✅ Failed API call handling
- ✅ Loading message display
- Auto-dismiss error after 5 seconds

### ✅ 9. Input Validation
- Check empty fields
- Check invalid characters
- Disable button while loading
- Auto-trim whitespace

### ✅ 10. Loading State
- Loading spinner animation
- "Loading palette..." text message

### ✅ 11. Responsive Design
- Mobile-first design approach
- Works on all screen sizes
- Touch-friendly buttons

### ✅ 12. Code Comments
- Function explanations
- API call comments
- DOM manipulation comments

### ✅ 13. File Requirements
- ✅ index.html (HTML structure)
- ✅ style.css (All styling)
- ✅ script.js (All JavaScript)
- No inline CSS or JS

### ✅ 14. Code Organization
- Separated API functions
- DOM manipulation functions
- Utility functions
- No code duplication

### ✅ 15. UI Requirements
- ✅ Search bar (color input)
- ✅ Buttons (Generate Palette, Copy buttons)
- ✅ Results container (palette-container)
- ✅ Error container (error-container)
- ✅ Footer with API credits

### ✅ 19. CSS Features
- Card layout design
- Hover effects on cards
- Gradient color theme
- Dark mode support (prefers-color-scheme)
- Responsive grid layout

## File Structure

```
color-magic/
├── index.html      # HTML structure
├── style.css       # Styling and responsive design
└── script.js       # API integration and logic
```

## How to Use

1. **Open** `index.html` in your web browser
2. **Enter** a color name (e.g., "red", "blue", "green") or hex code (e.g., "#FF5733")
3. **Click** "Generate Palette" button or press Enter
4. **View** the generated color palette with all color information
5. **Click** "Copy HEX" on any color card to copy the hex code to clipboard
6. **See** visual feedback when colors are copied

## Color Input Examples

Valid inputs:
- Color names: `red`, `blue`, `cyan`, `magenta`
- Hex codes: `#FF0000`, `#00FF00`, `#0000FF`
- Named colors: `lime`, `navy`, `teal`, `purple`

## API Documentation

### Color Magic API

**Base URL**: `https://colormagic.app/api`

**Endpoint**: `GET /colors`

**Query Parameters**:
- `color` (required) - Color name or hex code

**Example Request**:
```
https://colormagic.app/api/colors?color=red
```

**Response Format**:
```json
{
  "colors": [
    {
      "name": "Crimson",
      "hex": "#DC143C",
      "rgb": { "r": 220, "g": 20, "b": 60 },
      "hsl": { "h": 348, "s": 83, "l": 47 }
    }
  ]
}
```

## Technologies Used

- **HTML5** - Structure
- **CSS3** - Styling with gradients, animations, and responsive design
- **JavaScript (Vanilla)** - API integration and logic
- **Fetch API** - For HTTP requests with async/await

## Code Organization

### API Functions
- `fetchColorPalette(color)` - Fetches palette from API

### DOM Functions
- `displayPalette(palette)` - Displays color cards
- `createColorCard(color, index)` - Creates individual color card
- `getContrastColor(hexColor)` - Determines text color for contrast

### Utility Functions
- `validateColorInput(color)` - Validates user input
- `copyToClipboard(text, element)` - Copies to clipboard
- `showError(message)` - Displays error message
- `closeError()` - Closes error message

### Event Handlers
- `generatePalette()` - Main search function
- `document.keypress` - Enter key support
- `document.input` - Auto-trim whitespace

## Browser Compatibility

- Chrome ✅
- Firefox ✅
- Safari ✅
- Edge ✅
- Mobile browsers ✅

## Responsive Breakpoints

- Desktop (1200px+): Grid with 4+ columns
- Tablet (768px-1199px): Grid with 2-3 columns
- Mobile (480px-767px): Grid with 1-2 columns
- Small devices (below 480px): Single column

## Features in Detail

### Input Validation
- Empty field detection
- Invalid character checking
- Maximum length enforcement (20 characters)
- Pattern matching for valid characters

### Error Handling
- API timeout after 5 seconds
- Network error messages
- Invalid input feedback
- User-friendly error messages
- Auto-dismiss after 5 seconds

### Copy Functionality
- Click card color preview to copy
- Click "Copy HEX" button
- Visual feedback with checkmark and color change
- Fallback for older browsers using execCommand

### Responsive Design
- Mobile-first approach
- Flexible grid layout
- Touch-friendly buttons and cards
- Optimized text sizing

## CSS Classes

- `.calculator-container` - Main container
- `.color-card` - Individual color card
- `.color-preview` - Color display area
- `.color-info` - Color details section
- `.copy-btn` - Copy button
- `.error-container` - Error display
- `.loading-spinner` - Loading animation

## Future Enhancements

- [ ] Save favorite colors to localStorage
- [ ] Color palette history
- [ ] Export palette as CSS variables or JSON
- [ ] Shade and tint variations
- [ ] Complementary color suggestions
- [ ] Accessibility contrast checker
- [ ] Multi-color palette generation

## Notes

- No external dependencies (vanilla JS)
- Uses modern browser APIs (Fetch, Clipboard API)
- Graceful fallback for older browsers
- Keyboard accessible
- Touch-friendly interface

## Credits

- **API**: [Color Magic](https://colormagic.app/)
- **Icons**: FontAwesome (if used)
- **Build**: HTML, CSS & JavaScript

---

**Author**: Student Name  
**Date**: December 2025  
**Status**: Complete ✅
