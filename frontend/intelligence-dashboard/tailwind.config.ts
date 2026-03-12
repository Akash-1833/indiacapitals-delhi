import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: "class",
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
                // Indian Flag Primary Colors
                saffron: {
                    50: '#FFF7ED',
                    100: '#FFEDD5',
                    200: '#FED7AA',
                    300: '#FDBA74',
                    400: '#FB923C',
                    500: '#0ea5e9',
                    600: '#EA580C',
                    700: '#C2410C',
                    800: '#9A3412',
                    900: '#7C2D12',
                },
                'teal': {
                    50: '#F0FDF4',
                    100: '#DCFCE7',
                    200: '#BBF7D0',
                    300: '#86EFAC',
                    400: '#4ADE80',
                    500: '#0891b2',
                    600: '#16A34A',
                    700: '#15803D',
                    800: '#166534',
                    900: '#14532D',
                },
                navy: {
                    50: '#EFF6FF',
                    100: '#DBEAFE',
                    200: '#BFDBFE',
                    300: '#93C5FD',
                    400: '#60A5FA',
                    500: '#000080',
                    600: '#1E3A5F',
                    700: '#1E2A4A',
                    800: '#172035',
                    900: '#0F1629',
                },
                // Keep backward-compat tatva keys mapped to Indian palette
                tatva: {
                    teal: "#0ea5e9",        // saffron as primary accent now
                    "teal-light": "#FFF7ED",
                    dark: "#0F1629",
                    card: "#FFFFFF",
                    border: "#E2E8F0",
                    input: "#F8FAFC",
                    accent: "#0ea5e9",
                    text: {
                        primary: "#1E2A4A",
                        secondary: "#64748B",
                        muted: "#94A3B8",
                    }
                },
                domain: {
                    geopolitics: "#000080",  // Navy blue
                    economics: "#0891b2",    // India green
                    defense: "#0ea5e9",      // Saffron
                    technology: "#6366F1",   // Indigo
                    climate: "#059669",      // Emerald
                    society: "#D97706",      // Amber
                },
            },
            backgroundImage: {
                'tricolor-gradient': 'linear-gradient(135deg, #0ea5e9 0%, #FFFFFF 50%, #0891b2 100%)',
                'tricolor-horizontal': 'linear-gradient(90deg, #0ea5e9 0%, #0ea5e9 33%, #FFFFFF 33%, #FFFFFF 66%, #0891b2 66%, #0891b2 100%)',
                'navy-gradient': 'linear-gradient(180deg, #1E2A4A 0%, #0F1629 100%)',
                'saffron-glow': 'radial-gradient(ellipse at top, rgba(255,153,51,0.15) 0%, transparent 70%)',
            },
            boxShadow: {
                'glow': '0 0 20px rgba(255, 153, 51, 0.15)',
                'premium': '0 10px 30px -10px rgba(0, 0, 0, 0.5)',
                'saffron': '0 4px 14px 0 rgba(255, 153, 51, 0.25)',
                'navy-glow': '0 4px 14px 0 rgba(0, 0, 128, 0.2)',
                'green-glow': '0 4px 14px 0 rgba(19, 136, 8, 0.2)',
                'card': '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)',
                'card-hover': '0 10px 25px rgba(0,0,0,0.1), 0 6px 10px rgba(0,0,0,0.08)',
            },
            fontFamily: {
                display: ['Inter', 'system-ui', 'sans-serif'],
            },
            animation: {
                'pulse-saffron': 'pulse-saffron 2s ease-in-out infinite',
                'slide-in': 'slideIn 0.3s ease-out',
                'fade-in': 'fadeIn 0.4s ease-out',
            },
            keyframes: {
                'pulse-saffron': {
                    '0%, 100%': { boxShadow: '0 0 0 0 rgba(255, 153, 51, 0.4)' },
                    '50%': { boxShadow: '0 0 0 8px rgba(255, 153, 51, 0)' },
                },
                slideIn: {
                    '0%': { transform: 'translateX(-10px)', opacity: '0' },
                    '100%': { transform: 'translateX(0)', opacity: '1' },
                },
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
            },
        },
    },
    plugins: [],
};
export default config;
