import Pino from 'pino';

async function createLogger() {
	if (import.meta.env.DEV) {
		const { default: pretty } = await import('pino-pretty');
		return Pino(pretty());
	}

	return Pino();
}

export const logger = await createLogger();
