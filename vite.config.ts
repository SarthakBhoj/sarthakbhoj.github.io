import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'three-vendor': ['three'],
          'r3f-vendor': ['@react-three/fiber', '@react-three/drei'],
          'motion-vendor': ['framer-motion'],
        },
      },
    },
  },
  server: {
    watch: {
      // Avoid EBUSY errors from OneDrive or externally locked binary files in workspace root
      ignored: ['**/*.pdf', '**/*.jpg', '**/*.jpeg', '**/*.png', '**/*.webp'],
    },
  },
});
