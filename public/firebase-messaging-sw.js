// public/firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyB3Eo_K4MYIorEn-pOMxTx8QXgGpPhDG_U',
  projectId: 'quickfix-e9f80',
  messagingSenderId: '169039062687',
  appId: '1:169039062687:web:fcc9213b88897ac414e4aa',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || 'New Alert';
  const options = {
    body: payload.notification?.body || '',
  };
  self.registration.showNotification(title, options);
});
