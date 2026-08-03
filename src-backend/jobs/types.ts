export interface ScheduledJob {
	/** Stable identifier, used in logs to tell jobs apart in a shared run. */
	name: string;

	/**
	 * Cron expression this job runs on. Must also be listed in
	 * `triggers.crons` in wrangler.jsonc — Cloudflare only invokes the Worker
	 * for expressions declared there, and the dispatcher matches on the exact
	 * string Cloudflare passes back in `controller.cron`.
	 */
	cron: string;

	/** What the job actually does. Throwing is contained by the dispatcher. */
	run: (env: Env, ctx: ExecutionContext) => Promise<void>;
}

export interface ScheduledJobResult {
	name: string;
	ok: boolean;
	durationMs: number;
	error?: string;
}
