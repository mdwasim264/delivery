importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCpzoIC_x-7XErjNqDTjtTf0hVcE52CCsQ",
  authDomain: "pani-puri-784c6.firebaseapp.com",
  databaseURL: "https://pani-puri-784c6-default-rtdb.firebaseio.com",
  projectId: "pani-puri-784c6",
  storageBucket: "pani-puri-784c6.firebasestorage.app",
  messagingSenderId: "652444846026",
  appId: "1:652444846026:web:dee6cfe904fdf74aa1b133"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/logo.svg',
    badge: '/logo.svg',
    data: payload.data,
    priority: 'high'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});