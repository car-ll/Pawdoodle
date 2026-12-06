@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer utilities {
  .btn-pressed {
    transform: translateY(4px);
    box-shadow: inset 0 4px 6px rgba(0, 0, 0, 0.3) !important;
    filter: brightness(0.85);
  }
}

body {
  margin: 0;
  font-family: 'Inter', system-ui, 'Segoe UI', sans-serif;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

textarea {
  user-select: text;
}
