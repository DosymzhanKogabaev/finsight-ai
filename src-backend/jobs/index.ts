import { ScheduledJob, ScheduledJobResult } from './types';

export type { ScheduledJob, ScheduledJobResult } from './types';

/**
 * Cron expressions the Worker is wired for. Keep in sync with
 * `triggers.crons` in wrangler.jsonc — a job pointed at an expression that
 * isn't declared there will simply never run, silently.
 */
export const CRON_DAILY = '0 6 * * *';

/**
 * Every recurring job in the app (FIN-67). This is plumbing only — the jobs
 * themselves land with the tickets that need them:
 *   - scheduled AI insights digests (FIN-68)
 *   - Pro quota renewal, alongside real billing (Phase 2)
 *
 * To add one: implement a ScheduledJob, register it here, and make sure its
 * cron is listed in wrangler.jsonc.
 */
export const SCHEDULED_JOBS: ScheduledJob[] = [];

/**
 * Runs everything registered for a given cron expression and reports how each
 * one went. Never throws — a failing job is a result, not an exception, so one
 * bad job cannot stop the others or hide their outcomes.
 *
 * This deliberately does not decide what a failure *means*; see
 * runScheduledJobsOrThrow for the variant the Worker actually schedules.
 *
 * Jobs run sequentially. These share one Worker invocation with a CPU budget,
 * and every planned job is D1/LLM-bound rather than latency-critical, so
 * predictable ordering is worth more here than concurrency.
 */
export async function runScheduledJobs(cron: string, env: Env, ctx: ExecutionContext): Promise<ScheduledJobResult[]> {
	const due = SCHEDULED_JOBS.filter((job) => job.cron === cron);

	if (due.length === 0) {
		console.log(`[cron ${cron}] no jobs registered`);
		return [];
	}

	const results: ScheduledJobResult[] = [];

	for (const job of due) {
		const startedAt = Date.now();
		try {
			await job.run(env, ctx);
			const durationMs = Date.now() - startedAt;
			results.push({ name: job.name, ok: true, durationMs });
			console.log(`[cron ${cron}] ${job.name} ok in ${durationMs}ms`);
		} catch (error) {
			const durationMs = Date.now() - startedAt;
			const message = error instanceof Error ? error.message : String(error);
			results.push({ name: job.name, ok: false, durationMs, error: message });
			console.error(`[cron ${cron}] ${job.name} FAILED after ${durationMs}ms:`, error);
		}
	}

	const failed = results.filter((r) => !r.ok).length;
	console.log(`[cron ${cron}] ran ${results.length} job(s), ${failed} failed`);

	return results;
}

/**
 * What the Worker schedules. Runs the jobs, then rejects if any of them
 * failed.
 *
 * The rejection is load-bearing, not decoration: Cloudflare records the first
 * failing `ctx.waitUntil` promise as the status in the Cron Trigger "Past
 * Events" table, and reports success otherwise. Resolving unconditionally —
 * which is what swallowing every error would do — makes that table show green
 * forever no matter how badly a run went, and takes the platform's own
 * failure signal away with it.
 *
 * Per-job isolation still holds: every job gets to run, and every outcome is
 * logged. Only the run's overall verdict propagates.
 */
export async function runScheduledJobsOrThrow(cron: string, env: Env, ctx: ExecutionContext): Promise<void> {
	const results = await runScheduledJobs(cron, env, ctx);
	const failed = results.filter((r) => !r.ok);

	if (failed.length > 0) {
		throw new Error(
			`[cron ${cron}] ${failed.length} of ${results.length} job(s) failed: ` +
				failed.map((r) => `${r.name} (${r.error ?? 'unknown error'})`).join('; '),
		);
	}
}
