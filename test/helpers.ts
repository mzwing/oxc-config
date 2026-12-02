import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { onTestFinished } from 'vitest'

export interface TempDir {
  path: string
  remove: () => Promise<void>
}

export async function createTempDir(prefix: string, options: { isolated?: boolean } = {}): Promise<TempDir> {
  let directory: string
  if (options.isolated === true) {
    directory = await fs.mkdtemp(path.join(os.tmpdir(), `oxc-config-${prefix}-`))
  } else {
    const baseDir = path.resolve('.temp')
    await fs.mkdir(baseDir, { recursive: true })
    directory = await fs.mkdtemp(path.join(baseDir, `${prefix}-`))
  }
  return { path: directory, remove: async () => fs.rm(directory, { force: true, recursive: true }) }
}

export async function useTempDir(prefix: string, options: { isolated?: boolean } = {}): Promise<string> {
  const directory = await createTempDir(prefix, options)
  onTestFinished(async () => directory.remove())
  return directory.path
}
