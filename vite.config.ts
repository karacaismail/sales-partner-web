/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv, type ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * `karma` ve `sunucu` veri kaynağında `/api` istekleri gerçek sunucuya aktarılır.
 * Tarayıcı yalnız Vite sunucusunu görür. Böylece çerez ve CSRF aynı kökende çalışır.
 * Hedef `SP_API_HEDEFI` ile değişir. Frappe sitesi `SP_API_SITESI` ile seçilir.
 * Ayrıntı `docs/kararlar/0010-veri-kaynagi.md` belgesindedir.
 */
function apiAktarimi(ortam: Record<string, string>): Record<string, ProxyOptions> | undefined {
  const kaynak = ortam.VITE_API_KAYNAGI;
  if (kaynak !== 'karma' && kaynak !== 'sunucu') return undefined;
  const hedef = ortam.SP_API_HEDEFI || 'http://127.0.0.1:8510';
  const site = ortam.SP_API_SITESI;
  return {
    '/api': {
      target: hedef,
      changeOrigin: !site,
      ...(site ? { headers: { Host: site } } : {}),
    },
  };
}

export default defineConfig(({ mode }) => {
  const ortam = { ...loadEnv(mode, process.cwd(), ['VITE_', 'SP_']), ...process.env } as Record<
    string,
    string
  >;
  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: Number(process.env.PORT ?? 5600),
      strictPort: true,
      proxy: apiAktarimi(ortam),
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/kurulum.ts'],
      include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.mjs'],
      css: false,
      restoreMocks: true,
      // Tembel sayfa beklemesi 15 saniyedir. Test süresi bu beklemeden uzun olmalı.
      testTimeout: 30_000,
    },
  };
});
