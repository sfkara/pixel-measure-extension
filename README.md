# Pixel Measure Chrome Extension

This project is a Chrome extension that allows users to measure pixels on their screen using an interactive rectangle feature. The extension provides a user-friendly interface to draw rectangles and display their dimensions.

## Features

- Draw and manipulate a draggable rectangle on the screen.
- Display the width and height of the rectangle in real-time.
- Simple and intuitive user interface.

## Project Structure

```
pixel-measure-extension
├── src
│   ├── background
│   │   └── index.ts          # Background script for managing extension lifecycle
│   ├── content
│   │   ├── index.ts          # Entry point for content script
│   │   └── overlay.tsx       # Overlay component for measuring pixels
│   ├── popup
│   │   ├── index.tsx         # Entry point for popup UI
│   │   └── Popup.tsx         # Popup component for user interface
│   ├── components
│   │   ├── Rectangle.tsx     # Draggable rectangle component
│   │   └── MeasurementDisplay.tsx # Component to display rectangle dimensions
│   ├── hooks
│   │   └── useRectangle.ts    # Custom hook for rectangle logic
│   └── types
│       └── index.ts          # TypeScript types and interfaces
├── public
│   └── manifest.json         # Chrome extension configuration
├── package.json              # npm configuration
├── tsconfig.json             # TypeScript configuration
└── README.md                 # Project documentation
```

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd pixel-measure-extension
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Load the extension in Chrome:
   - Open Chrome and navigate to `chrome://extensions/`.
   - Enable "Developer mode".
   - Click "Load unpacked" and select the `pixel-measure-extension` directory.

## Usage

- Click on the extension icon to open the popup.
- Use the overlay to draw a rectangle on the screen.
- The dimensions of the rectangle will be displayed in real-time.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License

This project is licensed under the MIT License. See the LICENSE file for details.