import type { Config } from "tailwindcss";

const config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
  	container: {
  		center: 'true',
  		padding: '2rem',
  		screens: {
  			'2xl': '1400px'
  		}
  	},
  	extend: {
  		screens: {
  			'lt-md': {
  				max: '767px'
  			},
  			'md-range': {
  				min: '768px',
  				max: '999px'
  			},
  			'gt-md': {
  				min: '1000px'
  			}
  		},
  		colors: {
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			body: 'hsl(var(--body))',
  			primary: {
  				'50': '#F6F8FF',
  				'100': '#EDF0FF',
  				'200': '#D1DAFE',
  				'300': '#B4C2FD',
  				'400': '#8092FF',
  				'500': '#4669fa',
  				'600': '#3F5EDF',
  				'700': '#2A3F96',
  				'800': '#203071',
  				'900': '#151F49',
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				'50': '#F9FAFB',
  				'100': '#F4F5F7',
  				'200': '#E5E7EB',
  				'300': '#D2D6DC',
  				'400': '#9FA6B2',
  				'500': '#A0AEC0',
  				'600': '#475569',
  				'700': '#334155',
  				'800': '#1E293B',
  				'900': '#0F172A',
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			danger: {
  				'50': '#FFF7F7',
  				'100': '#FEEFEF',
  				'200': '#FCD6D7',
  				'300': '#FABBBD',
  				'400': '#F68B8D',
  				'500': '#F1595C',
  				'600': '#D75052',
  				'700': '#913638',
  				'800': '#6D292A',
  				'900': '#461A1B'
  			},
  			black: {
  				'50': '#F9FAFB',
  				'100': '#F4F5F7',
  				'200': '#E5E7EB',
  				'300': '#D2D6DC',
  				'400': '#9FA6B2',
  				'500': '#111112',
  				'600': '#475569',
  				'700': '#334155',
  				'800': '#1E293B',
  				'900': '#0F172A'
  			},
  			warning: {
  				'50': '#FFFAF8',
  				'100': '#FFF4F1',
  				'200': '#FEE4DA',
  				'300': '#FDD2C3',
  				'400': '#FCB298',
  				'500': '#FA916B',
  				'600': '#DF8260',
  				'700': '#965741',
  				'800': '#714231',
  				'900': '#492B20'
  			},
  			info: {
  				'50': '#F3FEFF',
  				'100': '#E7FEFF',
  				'200': '#C5FDFF',
  				'300': '#A3FCFF',
  				'400': '#5FF9FF',
  				'500': '#0CE7FA',
  				'600': '#00B8D4',
  				'700': '#007A8D',
  				'800': '#005E67',
  				'900': '#003F42'
  			},
  			success: {
  				'50': '#F3FEF8',
  				'100': '#E7FDF1',
  				'200': '#C5FBE3',
  				'300': '#A3F9D5',
  				'400': '#5FF5B1',
  				'500': '#50C793',
  				'600': '#3F9A7A',
  				'700': '#2E6D61',
  				'800': '#1F4B47',
  				'900': '#0F2A2E'
  			},
  			gray: {
  				'50': '#F9FAFB',
  				'100': '#F4F5F7',
  				'200': '#E5E7EB',
  				'300': '#D2D6DC',
  				'400': '#9FA6B2',
  				'500': '#68768A',
  				'600': '#475569',
  				'700': '#334155',
  				'800': '#1E293B',
  				'900': '#0F172A'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			'color-1': 'hsl(var(--color-1))',
  			'color-2': 'hsl(var(--color-2))',
  			'color-3': 'hsl(var(--color-3))',
  			'color-4': 'hsl(var(--color-4))',
  			'color-5': 'hsl(var(--color-5))'
  		},
  		fontSize: {
  			'14': '14px',
  			'6xl': ["4.4rem", "1.1"],
  			'7xl': ["4.8rem", "1.1"],
  			'8xl': ["8rem", "1.1"]
  		},
  		fontFamily: {
  			sans: 'SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif'
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		keyframes: {
  			'spin-around': {
  				'0%': {
  					transform: 'translateZ(0) rotate(0)'
  				},
  				'15%, 35%': {
  					transform: 'translateZ(0) rotate(90deg)'
  				},
  				'65%, 85%': {
  					transform: 'translateZ(0) rotate(270deg)'
  				},
  				'100%': {
  					transform: 'translateZ(0) rotate(360deg)'
  				}
  			},
  			'shimmer-slide': {
  				to: {
  					transform: 'translate(calc(100cqw - 100%), 0)'
  				}
  			},
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
  			bounce: {
  				'50%': {
  					transform: 'scale(0.98)'
  				}
  			},
  			'glow-line-horizontal': {
  				'0%': {
  					opacity: '0',
  					transform: 'translateX(0)'
  				},
  				'5%': {
  					opacity: '1',
  					transform: 'translateX(0)'
  				},
  				'90%': {
  					opacity: '1'
  				},
  				'100%': {
  					opacity: '0',
  					transform: 'translateX(min(60vw, 45rem))'
  				}
  			},
  			'glow-line-vertical': {
  				'0%': {
  					opacity: '0',
  					transform: 'translateY(0)'
  				},
  				'5%': {
  					opacity: '1',
  					transform: 'translateY(0)'
  				},
  				'90%': {
  					opacity: '1'
  				},
  				'100%': {
  					opacity: '0',
  					transform: 'translateY(min(21vw, 45rem))'
  				}
  			},
  			'fade-in': {
  				from: {
  					opacity: '0',
  					transform: 'translateY(-10px)'
  				},
  				to: {
  					opacity: '1',
  					transform: 'none'
  				}
  			},
  			'image-glow': {
  				'0%': {
  					opacity: '0',
  					'animation-timing-function': 'cubic-bezier(0.74, 0.25, 0.76, 1)'
  				},
  				'10%': {
  					opacity: '1',
  					'animation-timing-function': 'cubic-bezier(0.12, 0.01, 0.08, 0.99)'
  				},
  				'100%': {
  					opacity: '0.2'
  				}
  			},
  			'image-rotate': {
  				'0%': {
  					transform: 'rotateX(25deg)'
  				},
  				'25%': {
  					transform: 'rotateX(25deg) scale(0.9)'
  				},
  				'60%': {
  					transform: 'none'
  				},
  				'100%': {
  					transform: 'none'
  				}
  			},
  			'sketch-lines': {
  				'0%': {
  					'stroke-dashoffset': '1'
  				},
  				'50%': {
  					'stroke-dashoffset': '0'
  				},
  				'99%': {
  					'stroke-dashoffset': '0'
  				},
  				'100%': {
  					visiblity: 'hidden'
  				}
  			},
  			zap: {
  				'0%, 9%, 11%, 100% ': {
  					fill: 'transparent'
  				},
  				'10%': {
  					fill: 'white'
  				}
  			},
  			rainbow: {
  				'0%': {
  					'background-position': '0%'
  				},
  				'100%': {
  					'background-position': '200%'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			bounce: '240ms ease 0s running bounce',
  			'glow-line-horizontal': 'glow-line-horizontal var(--animation-duration) ease-in forwards',
  			'glow-line-vertical': 'glow-line-vertical var(--animation-duration) ease-in forwards',
  			'fade-in': 'fade-in 800ms var(--animation-delay, 0ms) ease forwards',
  			'image-glow': 'image-glow 4100ms 600ms ease-out forwards',
  			'image-rotate': 'image-rotate 1400ms ease forwards',
  			'sketch-lines': 'sketch-lines 1200ms ease-out forwards',
  			zap: 'zap 2250ms calc(var(--index) * 20ms) linear infinite',
  			'shimmer-slide': 'shimmer-slide var(--speed) ease-in-out infinite alternate',
  			'spin-around': 'spin-around calc(var(--speed) * 2) infinite linear',
  			rainbow: 'rainbow var(--speed, 2s) infinite linear'
  		},
  		backgroundImage: {
  			'glass-gradient': 'linear-gradient(rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.05) 100%)',
  			'glow-lines': 'linear-gradient(var(--direction), #9d9bf2 0.43%, #7877c6 14.11%, rgba(120, 119, 198, 0) 62.95%)',
  			'hero-glow': 'conic-gradient(from 230.29deg at 51.63% 52.16%, rgb(36, 0, 255) 0deg, rgb(0, 135, 255) 67.5deg, rgb(108, 39, 157) 198.75deg, rgb(24, 38, 163) 251.25deg, rgb(54, 103, 196) 301.88deg, rgb(105, 30, 255) 360deg)',
  			'hero-gradient': 'radial-gradient(ellipse 50% 80% at 20% 40%, rgba(93, 52, 221, 0.1), transparent), radial-gradient(ellipse 50% 80% at 80% 50%, rgba(120, 119, 198, 0.15),transparent)',
  			'page-gradient': 'radial-gradient(ellipse 80% 50% at 50% -20%,rgba(120, 119, 198, 0.3), transparent)',
  			'primary-gradient': 'linear-gradient(92.88deg, rgb(69, 94, 181) 9.16%, rgb(86, 67, 204) 43.89%, rgb(103, 63, 215) 64.72%)',
  			'radial-faded': 'radial-gradient(circle at bottom center, var(--color), transparent 70%)'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
