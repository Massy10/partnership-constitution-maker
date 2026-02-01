/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                "primary": "#ee9d2b", // Updated per user request
                "secondary": "#c0c09b", // Keeping for compatibility
                "background-light": "#f8f7f6",
                "background-dark": "#0f172a", // Deep Navy per request
                "process-bg-dark": "#221a10", // Process Screen Dark
                "process-card-dark": "#2c241b", // Process Screen Card Dark
                "process-card-light": "#ffffff", // Process Screen Card Light
                "surface-dark": "#1e293b",
                "glow-purple": "#6366f1",
                "glow-indigo": "#4f46e5",
                "paper": "#f5f5dc", // Keeping for compatibility
                "ink": "#1f1f14", // Keeping for compatibility
            },
            fontFamily: {
                "display": ["Manrope", "sans-serif"],
                "serif-jp": ['"Noto Serif JP"', "serif"],
                "serif": ["Noto Serif JP", "serif"], // Keeping for compatibility
            },
            borderRadius: {
                "DEFAULT": "1rem",
                "lg": "2rem",
                "xl": "3rem",
                "full": "9999px"
            },
            backgroundImage: {
                'paper-texture': "url('https://www.transparenttextures.com/patterns/cream-paper.png')", // Keeping
                'stardust': "url(\"data:image/svg+xml,%3Csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3CradialGradient id='a' cx='50%25' cy='50%25' r='50%25' fx='50%25' fy='50%25'%3E%3Cstop offset='0%25' stop-color='%23ffffff' stop-opacity='0.8'/%3E%3Cstop offset='100%25' stop-color='%23ffffff' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect fill='transparent' width='100%25' height='100%25'/%3E%3Ccircle cx='10%25' cy='10%25' r='1' fill='url(%23a)' opacity='0.5'/%3E%3Ccircle cx='20%25' cy='80%25' r='1.5' fill='url(%23a)' opacity='0.3'/%3E%3Ccircle cx='50%25' cy='50%25' r='1' fill='url(%23a)' opacity='0.6'/%3E%3Ccircle cx='80%25' cy='20%25' r='1.5' fill='url(%23a)' opacity='0.4'/%3E%3Ccircle cx='90%25' cy='90%25' r='1' fill='url(%23a)' opacity='0.5'/%3E%3C/svg%3E\")",
                'gradient-blue': 'linear-gradient(135deg, #60a5fa 0%, #2563eb 100%)',
                'gradient-emerald': 'linear-gradient(135deg, #34d399 0%, #059669 100%)',
                'gradient-rose': 'linear-gradient(135deg, #fb7185 0%, #e11d48 100%)',
            },
        },
    },
    plugins: [],
}
