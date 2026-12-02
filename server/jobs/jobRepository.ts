import { readFile } from "node:fs/promises";
import { z } from "zod";
export interface JobRepository {
  listJobs(): unknown[];
  findJob(id: string): unknown;
}

export async function createJobRepository(
  filePaths: readonly string[],
): Promise<JobRepository> {
  const jobs = new Map<string, unknown>();
  const jobSchema = z.object({ id: z.string().min(1) });
  for (const path of filePaths) {
    const stringifiedJob = await readFile(path, "utf8");
    const job = JSON.parse(stringifiedJob);
    const result = jobSchema.safeParse(job);
    if (result.success) {
      jobs.set(job.id, job);
    } else {
      console.warn(`Skipped ${path}: it has no valid id`);
    }
  }
  return {
    listJobs: () => [...jobs.values()],
    findJob: (id) => jobs.get(id),
  };
}
