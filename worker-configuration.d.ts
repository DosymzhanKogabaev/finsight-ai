interface Env {
	// Secrets
	TURNSTILE_SECRET_KEY: string;
	JWT_SECRET_TOKEN: string;
	ANTHROPIC_API_KEY: string;
	RESEND_API_KEY: string;

	// Variables
	ACCESS_TOKEN_EXPIRES_IN: number;
	REFRESH_TOKEN_EXPIRES_IN: number;
	// Verified Resend sender, e.g. "FinSight AI <noreply@yourdomain.kz>"
	EMAIL_FROM: string;

	// Bindings
	DB_D1: D1Database;
	ASSETS: Fetcher;
	REFRESH_TOKENS_KV: KVNamespace;
	R2_BUCKET: R2Bucket;
	RATE_LIMITER_DURABLE_OBJECT: DurableObjectNamespace;
}
