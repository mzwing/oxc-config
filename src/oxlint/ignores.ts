import type { Ignores, OptionsConfig } from '../types.ts'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import parse from 'parse-gitignore'
import { defaultExcludeGlobs, tsxGlob, typescriptGlob } from '../globs.ts'

const gitmodulePathPattern = /path\s*=\s*(.+)/u
const lineBreakPattern = /\r?\n/u

function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

function findAncestorFile(name: string, cwd: string): string | undefined {
  let directory = path.resolve(cwd)
  const root = path.parse(directory).root

  while (directory !== root) {
    const candidate = path.join(directory, name)
    if (fs.existsSync(candidate)) return candidate
    directory = path.dirname(directory)
  }

  const candidate = path.join(root, name)
  return fs.existsSync(candidate) ? candidate : undefined
}

function findNestedGitignores(cwd: string, skipDirs: string[]): string[] {
  const files: string[] = []
  const directoriesToSkip = new Set(['.git', 'node_modules', ...skipDirs])
  const queue = [cwd]

  for (let index = 0; index < queue.length; index += 1) {
    const directory = queue[index]
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const absolutePath = path.join(directory, entry.name)
      if (entry.isFile() && entry.name === '.gitignore') files.push(absolutePath)
      if (entry.isDirectory() && !directoriesToSkip.has(entry.name)) queue.push(absolutePath)
    }
  }

  return files
}

function prefixPattern(pattern: string, directory: string): string {
  if (!directory || directory === '.') return pattern
  const negated = pattern.startsWith('!')
  const value = negated ? pattern.slice(1) : pattern
  return `${negated ? '!' : ''}${directory}/${value}`
}

function readIgnoreFile(file: string, strict: boolean): string | undefined {
  try {
    return fs.readFileSync(file, 'utf8')
  } catch (error) {
    if (strict) throw error
    return undefined
  }
}

function resolveGitignoreEntry(
  pattern: string,
  negated: boolean,
  relativeDirectory: string,
  pathFromIgnoreFile: string,
): string | undefined {
  const value = negated ? `!${pattern}` : pattern
  if (!relativeDirectory.startsWith('..')) return prefixPattern(value, relativeDirectory)
  if (pattern.startsWith('**')) return value
  if (!pattern.startsWith(`${pathFromIgnoreFile}/`)) return undefined

  const stripped = pattern.slice(pathFromIgnoreFile.length + 1)
  return negated ? `!${stripped}` : stripped
}

function patternsFromFile(file: string, cwd: string, strict: boolean): string[] {
  const content = readIgnoreFile(file, strict)
  if (content === undefined) return []

  const relativeDirectory = path.relative(cwd, path.dirname(file)).replaceAll('\\', '/')
  const pathFromIgnoreFile = path.relative(path.dirname(file), cwd).replaceAll('\\', '/')
  const patterns: string[] = []

  for (const glob of parse(content).globs()) {
    for (const pattern of glob.patterns) {
      const value = resolveGitignoreEntry(pattern, glob.type === 'unignore', relativeDirectory, pathFromIgnoreFile)
      if (value !== undefined) patterns.push(value)
    }
  }

  return patterns
}

function gitmodulePatterns(file: string, cwd: string, strict: boolean, prefixDirectory: boolean): string[] {
  const content = readIgnoreFile(file, strict)
  if (content === undefined) return []

  const relativeDirectory = path.relative(cwd, path.dirname(file)).replaceAll('\\', '/')
  const patterns: string[] = []

  for (const line of content.split(lineBreakPattern)) {
    const match = gitmodulePathPattern.exec(line)
    if (match) {
      const pattern = `${match[1].trim()}/**`
      patterns.push(prefixDirectory ? prefixPattern(pattern, relativeDirectory) : pattern)
    }
  }

  return patterns
}

function resolveDefaultGitmodules(cwd: string, root: boolean): string | undefined {
  if (!root) return findAncestorFile('.gitmodules', cwd)
  const candidate = path.join(cwd, '.gitmodules')
  return fs.existsSync(candidate) ? candidate : undefined
}

function resolveGitignorePatterns(option: OptionsConfig['gitignore']): string[] {
  if (option === false) return []

  const suppliedAsObject = typeof option === 'object'
  const options = suppliedAsObject ? option : {}
  const cwd = path.resolve(options.cwd ?? process.cwd())
  const root = options.root ?? false
  const strict = options.strict ?? suppliedAsObject
  const rootGitignore = path.join(cwd, '.gitignore')
  const defaultGitignore = root ? rootGitignore : findAncestorFile('.gitignore', cwd)
  const defaultGitmodules = resolveDefaultGitmodules(cwd, root)
  const gitignoreFiles = new Set(
    options.files === undefined
      ? toArray(defaultGitignore)
      : toArray(options.files).map(file => path.resolve(cwd, file)),
  )

  if (options.recursive !== undefined && options.recursive !== false) {
    const skipDirs = typeof options.recursive === 'object' ? options.recursive.skipDirs : []
    for (const file of findNestedGitignores(cwd, skipDirs)) gitignoreFiles.add(file)
  }

  if (strict && gitignoreFiles.size === 0) throw new Error('No .gitignore file found')

  const explicitGitmoduleFiles = options.filesGitModules !== undefined
  const gitmoduleFiles = explicitGitmoduleFiles
    ? toArray(options.filesGitModules).map(file => path.resolve(cwd, file))
    : toArray(defaultGitmodules)

  return [
    ...[...gitignoreFiles].flatMap(file => patternsFromFile(file, cwd, strict)),
    ...gitmoduleFiles.flatMap(file => gitmodulePatterns(file, cwd, strict, !explicitGitmoduleFiles)),
  ]
}

export function resolveIgnorePatterns(
  ignores: Ignores | undefined,
  typescript: boolean,
  gitignore: OptionsConfig['gitignore'],
): string[] {
  const defaults = [...defaultExcludeGlobs]
  if (!typescript) defaults.push(typescriptGlob, tsxGlob)

  const resolved = typeof ignores === 'function' ? ignores([...defaults]) : [...defaults, ...(ignores ?? [])]
  return [...resolveGitignorePatterns(gitignore), ...resolved]
}
