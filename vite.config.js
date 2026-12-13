import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // Valori implicite, ca %VITE_SITE_URL% din index.html să fie mereu completat.
  process.env.VITE_SITE_URL = (env.VITE_SITE_URL || 'https://dube.catcourier.ro').replace(/\/+$/, '')
  process.env.VITE_SUPABASE_URL = env.VITE_SUPABASE_URL || 'https://supabase.co'

  return {
    plugins: [react()],
    build: {
      // Suport și pentru iPhone/iPad mai vechi (iOS 14+) și browsere mai vechi.
      target: ['es2020', 'safari14', 'ios14', 'chrome87', 'firefox78', 'edge88'],
      cssTarget: ['safari14', 'ios14', 'chrome87', 'firefox78', 'edge88'],
      rolldownOptions: {
        output: {
          // React separat: se păstrează în cache între actualizările site-ului.
          codeSplitting: {
            groups: [{ name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ }],
          },
        },
      },
    },
  }
})
