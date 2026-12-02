import { oxlint } from './src/oxlint/index.ts'

export default oxlint({
  antislop: true,
  ignores: ['fixtures'],
  type: 'lib',
  typescript: true,
})
