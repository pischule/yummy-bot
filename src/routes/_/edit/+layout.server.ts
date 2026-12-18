import { APP_TZ } from '#lib/server/utils.js';
import { bot } from '#lib/server/bot.js';
import { logger } from '#lib/server/logger.js';
import { getLocations } from '#lib/server/location.js';
import { getMenuFromLocation, isMenuPostedToday, menuItemsToDisplay } from '#lib/server/menu.js';
import type { LayoutServerLoad } from './$types';
import { authenticateAdmin } from '#lib/server/auth.js';

export const load: LayoutServerLoad = async ({ cookies, url }) => {
	await authenticateAdmin(cookies, url.searchParams);
	const locations = await getLocations();
	const today = Temporal.Now.plainDateISO(APP_TZ).toJSON();
	let botUsername: string | undefined;
	try {
		botUsername = bot.botInfo.username;
	} catch (e) {
		logger.warn(e, 'Failed to fetch bot username');
	}

	const enriched = locations.map((loc) => {
		const menu = getMenuFromLocation(loc);
		return {
			id: loc.id,
			name: loc.name,
			chatId: loc.chatId,
			items: menuItemsToDisplay(loc.menu),
			receiptDate: loc.receiptDate,
			updatedAt: loc.updatedAt,
			postedAt: loc.postedAt,
			hasActiveMenu: menu !== null,
			isPosted: isMenuPostedToday(loc),
			postedAtInstant: menu?.postedAt?.toJSON() ?? null
		};
	});

	return { locations: enriched, today, botUsername };
};
