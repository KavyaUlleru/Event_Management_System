const cron = require('node-cron');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

// Run every hour to update event statuses and expire old events
cron.schedule('0 * * * *', async () => {
    try {
        console.log('[Event Lifecycle Job] Starting...');

        // Get events that will be expired
        const eventsToExpire = await Event.find({
            isExpired: false,
            expiresAt: { $lte: new Date() }
        });

        // Expire old events
        const expiredCount = await Event.expireOldEvents();
        console.log(`[Event Lifecycle Job] Expired ${expiredCount} events`);

        // Update status for all active events
        const activeEvents = await Event.find({ isExpired: false });
        let updatedCount = 0;

        for (const event of activeEvents) {
            await event.updateStatus();
            updatedCount++;
        }

        console.log(`[Event Lifecycle Job] Updated ${updatedCount} event statuses`);
        console.log('[Event Lifecycle Job] Completed successfully');
    } catch (error) {
        console.error('[Event Lifecycle Job] Error:', error);
    }
});

console.log('[Event Lifecycle Job] Scheduled to run every hour');

module.exports = {};
