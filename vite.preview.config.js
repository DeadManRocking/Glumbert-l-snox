import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],base:'./',publicDir:false,build:{outDir:'dist-preview',assetsInlineLimit:100000000,cssCodeSplit:false,rollupOptions:{output:{format:'iife',inlineDynamicImports:true,entryFileNames:'app.js',assetFileNames:'app.[ext]'}}}});
