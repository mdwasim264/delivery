const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

/**
 * Triggered when a new order is created in Realtime Database.
 * Sends a high-priority notification to all online drivers.
 */
exports.sendNewOrderNotification = functions.database.ref('/orders/{orderId}')
    .onCreate(async (snapshot, context) => {
        const order = snapshot.val();
        const orderId = context.params.orderId;
        
        console.log(`New order detected: ${orderId}. Fetching drivers...`);

        // Fetch all drivers from the 'drivers' node
        const driversRef = admin.database().ref('drivers');
        const driversSnapshot = await driversRef.once('value');
        const drivers = driversSnapshot.val();

        if (!drivers) {
            console.log('No drivers found in the database.');
            return null;
        }

        const tokens = [];
        
        // Loop through all drivers to collect FCM tokens
        Object.keys(drivers).forEach(driverId => {
            const driver = drivers[driverId];
            
            // Requirement: Skip users without token and log error
            if (driver.fcmToken) {
                // Only send to online drivers (optional but recommended)
                if (driver.isOnline !== false) {
                    tokens.push(driver.fcmToken);
                }
            } else {
                console.error(`[Error] Driver ${driverId} is missing an FCM token. Skipping notification.`);
            }
        });

        if (tokens.length === 0) {
            console.log('No valid FCM tokens found to send notifications.');
            return null;
        }

        // Notification payload with high priority
        const message = {
            notification: {
                title: 'New Order Assigned! 🛵',
                body: `Order from ${order.customerName || 'Customer'} for ₹${order.amount || 0}. Tap to view details.`,
            },
            data: {
                orderId: orderId,
                type: 'NEW_ORDER',
                click_action: 'FLUTTER_NOTIFICATION_CLICK' // Important for mobile apps
            },
            tokens: tokens,
            android: {
                priority: 'high',
                notification: {
                    sound: 'default',
                    channelId: 'orders_channel', // Ensure this channel exists in your app
                    icon: 'stock_ticker_update',
                    color: '#FF6B00'
                }
            },
            apns: {
                payload: {
                    aps: {
                        contentAvailable: true,
                        sound: 'default'
                    }
                }
            }
        };

        try {
            // Send multicast message to all collected tokens
            const response = await admin.messaging().sendEachForMulticast(message);
            console.log(`Successfully sent notifications to ${response.successCount} drivers.`);
            
            // Log specific errors for failed tokens (e.g., expired tokens)
            if (response.failureCount > 0) {
                response.responses.forEach((resp, idx) => {
                    if (!resp.success) {
                        console.error(`Failure sending to token ${tokens[idx]}:`, resp.error.code);
                    }
                });
            }
        } catch (error) {
            console.error('Critical error sending multicast notification:', error);
        }

        return null;
    });