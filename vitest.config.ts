import { defineConfig } from 'vitest/config'
import { mergeConfig } from 'vite'

// Расширение файла указано явно: будущий нативный загрузчик конфига Vite его требует.
import viteConfig from './vite.config.ts'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'node',
      include: ['src/**/*.spec.ts'],
      clearMocks: true,
      restoreMocks: true,
    },
  }),
)
