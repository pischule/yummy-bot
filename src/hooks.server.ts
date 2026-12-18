import { validateConfig } from '#lib/server/config.js';
import { runMigrations } from '#lib/server/db/migrate.js';
import * as bot from '#lib/server/bot.js';
import { scheduleOldLinkDeletion } from '#lib/server/menu-link.js';
import { scheduleTrackedMessageDeletion } from '#lib/server/message-deletion.js';

validateConfig();
await runMigrations();
bot.init();
scheduleOldLinkDeletion();
scheduleTrackedMessageDeletion();

process.on('SIGTERM', async () => {
	await bot.stop();
	process.exit(0);
});
