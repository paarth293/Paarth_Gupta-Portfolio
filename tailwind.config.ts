import type { Config } from 'tailwindcss'
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg:     '#0A0A0A',
        layer:  '#111118',
        cyan:   '#00F0FF',
        purple: '#B84CFF',
        accent: '#E07A5F',
        amber:  '#FFB74D',
      },
      fontFamily: {
        mono: ['"Courier New"', 'Courier', 'monospace'],
      },
    },
  },
  plugins: [],
}
export default config
