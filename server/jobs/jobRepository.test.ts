import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createJobRepository } from './jobRepository'

const shortPath = fileURLToPath(new URL('../../jobs/short.json', import.meta.url))
const longPath = fileURLToPath(new URL('../../jobs/long.json', import.meta.url))
const badPath = fileURLToPath(new URL('../../jobs/bad.json', import.meta.url))
const missingIdPath = fileURLToPath(
  new URL('./test-fixtures/missing-id.json', import.meta.url),
)
const invalidJsonPath = fileURLToPath(
  new URL('./test-fixtures/invalid.json', import.meta.url),
)

async function readFixture(filePath: string): Promise<unknown> {
  return JSON.parse(await readFile(filePath, 'utf8'))
}

describe('createJobRepository', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('listJobs() returns the three configs in file order, deep-equal to the file contents', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const [shortExpected, longExpected, badExpected] = await Promise.all([
      readFixture(shortPath),
      readFixture(longPath),
      readFixture(badPath),
    ])

    const repository = await createJobRepository([shortPath, longPath, badPath])

    expect(repository.listJobs()).toEqual([shortExpected, longExpected, badExpected])
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('findJob("job-long") returns the long.json config', async () => {
    const longExpected = await readFixture(longPath)
    const repository = await createJobRepository([shortPath, longPath, badPath])

    expect(repository.findJob('job-long')).toEqual(longExpected)
  })

  it('findJob returns undefined for an unknown id', async () => {
    const repository = await createJobRepository([shortPath, longPath, badPath])

    expect(repository.findJob('job-does-not-exist')).toBeUndefined()
  })

  it('skips a file without a string id with a warning naming the file and loads the rest', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const shortExpected = await readFixture(shortPath)

    const repository = await createJobRepository([missingIdPath, shortPath])

    expect(repository.listJobs()).toEqual([shortExpected])
    expect(warnSpy).toHaveBeenCalledTimes(1)
    expect(String(warnSpy.mock.calls[0]?.[0] ?? '')).toContain('missing-id.json')
  })

  it('skips a file with invalid JSON with a warning naming the file and loads the rest', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const shortExpected = await readFixture(shortPath)

    const repository = await createJobRepository([invalidJsonPath, shortPath])

    expect(repository.listJobs()).toEqual([shortExpected])
    expect(warnSpy).toHaveBeenCalledTimes(1)
    expect(String(warnSpy.mock.calls[0]?.[0] ?? '')).toContain('invalid.json')
  })
})
