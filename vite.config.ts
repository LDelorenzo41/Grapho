import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // Année affichée par le pied de page avant l'activation de React (voir Footer.tsx)
    __BUILD_YEAR__: new Date().getFullYear(),
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
