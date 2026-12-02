export interface JobRepository {
  listJobs(): unknown[]
  findJob(id: string): unknown
}

export async function createJobRepository(
  filePaths: readonly string[],
): Promise<JobRepository> {
  void filePaths
  throw new Error('not implemented')
}
