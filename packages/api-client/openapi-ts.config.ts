import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  input: '../../contracts/openapi/app.json',
  output: './src/generated',
  plugins: ['@hey-api/client-fetch'],
});
