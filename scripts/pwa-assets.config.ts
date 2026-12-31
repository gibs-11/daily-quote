import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// The preset pads the Apple and maskable icons with white. `icon.svg` already has its own margin.
const edgeToEdge = {
  padding: 0,
  resizeOptions: { background: '#14181D' },
};

export default defineConfig({
  preset: {
    transparent: { ...minimal2023Preset.transparent, ...edgeToEdge },
    maskable: { ...minimal2023Preset.maskable, ...edgeToEdge },
    apple: { ...minimal2023Preset.apple, ...edgeToEdge },
  },
  images: ['public/icon.svg'],
});
