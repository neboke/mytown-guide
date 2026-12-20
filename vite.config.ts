/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// base を './'（相対パス）にしておくと、リポジトリ名が何であっても
// GitHub Pages の https://<ユーザー名>.github.io/<リポジトリ名>/ でそのまま動く。
// 画面の切り替えは URL の # 以降で行う（src/lib/router.ts）ので、
// サーバー側の設定（404 の書き換えなど）も要らない。
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // 町の名前やアイコンは public/manifest.webmanifest を直接書き換える。
      // （プログラムを触らずに差し替えられるよう、ここには書かない）
      manifest: false,
      workbox: {
        // アプリ本体・地域データ・写真をオフラインでも読めるようにする。
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,csv,json,webmanifest}'],
        // 地図タイルはキャッシュしない。OpenStreetMap のタイル利用規約は
        // 一括取得やオフライン用の先読みを禁じているため（docs/architecture.md）。
        navigateFallback: 'index.html',
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}'],
  },
})
