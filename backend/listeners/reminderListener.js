const appointmentEvents = require('../events/appointmentEvents');

let isRegistered = false;

function registerReminderListener() {
  if (isRegistered) return;
  isRegistered = true;

  appointmentEvents.on('appointment-booked', (payload) => {
    setImmediate(() => {
      try {
        const startTs = new Date().toISOString();
        console.log(
          `[REMINDER] start [${startTs}] Sending SMS for ${payload.appointmentNo} (${payload.doctorName}, ${payload.date}, ${payload.timeSlot})`
        );

        setTimeout(() => {
          try {
            const doneTs = new Date().toISOString();
            console.log(
              `[REMINDER] done [${doneTs}] SMS reminder sent for ${payload.appointmentNo}`
            );
          } catch (innerErr) {
            console.error('[REMINDER] error during completion:', innerErr.message);
          }
        }, 2000);
      } catch (err) {
        console.error('[REMINDER] error:', err.message);
      }
    });
  });
}

module.exports = registerReminderListener;
