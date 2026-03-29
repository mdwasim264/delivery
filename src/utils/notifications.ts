import { messaging, db, auth } from "@/lib/firebase";
import { getToken, onMessage } from "firebase/messaging";
import { ref, update } from "firebase/database";
import { showSuccess } from "./toast";

// Replace with your actual VAPID key from Firebase Console -> Project Settings -> Cloud Messaging -> Web Push certificates
const VAPID_KEY = "YOUR_PUBLIC_VAPID_KEY_HERE";

export const requestNotificationPermission = async () => {
  if (!messaging) return;

  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      const token = await getToken(messaging, { vapidKey: VAPID_KEY });
      if (token && auth.currentUser) {
        // Save token to Realtime Database
        await update(ref(db, `drivers/${auth.currentUser.uid}`), {
          fcmToken: token,
          lastTokenUpdate: new Date().toISOString()
        });
        console.log("FCM Token saved:", token);
      }
    }
  } catch (error) {
    console.error("Error getting notification permission:", error);
  }
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    if (!messaging) return;
    onMessage(messaging, (payload) => {
      console.log("Foreground message received:", payload);
      showSuccess(`${payload.notification?.title}: ${payload.notification?.body}`);
      resolve(payload);
    });
  });