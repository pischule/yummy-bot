import { building } from '$app/env';
import { defineEnvVars } from '@sveltejs/kit/env';

function requiredAtRuntime(fallback = '') {
	return (value: string | undefined) => {
		if (value === undefined) {
			if (building) return fallback;
			throw new Error('Environment variable is not set');
		}
		return value;
	};
}

export const variables = defineEnvVars({
	ADMIN_CHAT_IDS: { schema: (value) => value ?? '' },
	APP_URL: { schema: requiredAtRuntime() },
	BOT_PROXY: { schema: (value) => value ?? '' },
	BOT_TOKEN: { schema: requiredAtRuntime() },
	COOKIE_ENCRYPTION_KEY: { schema: requiredAtRuntime() },
	DB_URL: { schema: requiredAtRuntime(':memory:') }
});
