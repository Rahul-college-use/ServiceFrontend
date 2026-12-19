import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: 'AIzaSyB3Eo_K4MYIorEn-pOMxTx8QXgGpPhDG_U',
  projectId: 'quickfix-e9f80',
  messagingSenderId: '169039062687',
  appId: '1:169039062687:web:fcc9213b88897ac414e4aa',
};

const VAPID_KEY ='BEC0buApK8Lw8PLqSx38SAybHMmxxWSxfN8OIF5Dw0tIueVGoD8RS3FCMCegZ4PvD48kzrLwrQHAI87Jo-UDE04';

// डुप्लीकेट listener रोकने के लिए फ्लैग्स
let isForegroundListenerAttached = false;
let isNativeListenerAttached = false;

export async function registerForNotifications(saveTokenToBackend) {
  // ---------------------------------------------------
  // 1. Android / iOS APK (Capacitor)
  // ---------------------------------------------------
  if (Capacitor.isNativePlatform()) {
    try {
      const perm = await PushNotifications.requestPermissions();
      if (perm.receive !== 'granted') {
        console.warn('[FCM Native] Notification permission denied');
        return;
      }

      if (!isNativeListenerAttached) {
        isNativeListenerAttached = true;

        PushNotifications.addListener('registration', (token) => {
          console.log('[FCM Native] Token:', token.value);
          localStorage.setItem('fcm_token', token.value);
          if (typeof saveTokenToBackend === 'function') {
            saveTokenToBackend(token.value);
          } else {
            console.warn('[FCM Native] saveTokenToBackend function pass nahi hua!');
          }
        });

        PushNotifications.addListener('registrationError', (err) => {
          console.error('[FCM Native] Registration Error:', err);
        });

        PushNotifications.addListener('pushNotificationReceived', (notif) => {
          console.log('[FCM Native] Foreground Notification:', notif);
          alert(`${notif.title ?? 'Notification'}: ${notif.body ?? ''}`);
        });
      }

      await PushNotifications.register();
    } catch (err) {
      console.error('[FCM Native] Setup error:', err);
    }
    return;
  }

  // ---------------------------------------------------
  // 2. Web / PWA (Browser)
  // ---------------------------------------------------
  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    console.warn('[FCM Web] Is browser mein Push Notifications support nahi hain.');
    return;
  }

  // Push API सिर्फ HTTPS या localhost पर काम करती है
  const isLocalhost =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (!window.isSecureContext && !isLocalhost) {
    console.error(
      '[FCM Web] Connection "Not Secure" (HTTP) hai! Web Push sirf HTTPS ya localhost par kaam karta hai.'
    );
    return;
  }

  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      console.warn('[FCM Web] Notification permission denied by user.');
      return;
    }

    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    const messaging = getMessaging(app);

    // सर्विस वर्कर रजिस्टर करें और नया वर्जन हो तो अपडेट चेक करें
    const reg = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    try {
      await reg.update();
    } catch (updateErr) {
      console.warn('[FCM Web] SW update check skipped:', updateErr?.message);
    }

    // उसके पूरी तरह ACTIVE/READY होने का इंतज़ार करें
    const readySwReg = await navigator.serviceWorker.ready;
    console.log('[FCM Web] Service Worker ready:', readySwReg.active?.state);

    // Foreground मैसेज लिस्नर (सिर्फ एक बार अटैच होगा)
    if (!isForegroundListenerAttached) {
      isForegroundListenerAttached = true;
      onMessage(messaging, (payload) => {
        console.log('[FCM Web] Foreground message received:', payload);
        const title = payload.notification?.title || payload.data?.title || 'New Notification';
        const body = payload.notification?.body || payload.data?.body || '';
        alert(`${title}: ${body}`);
      });
    }

    // टोकन निकालें (AbortError आने पर पुराना subscription हटाकर retry करेगा)
    console.log('uper get fcm ')
    const token = await getFcmTokenWithRetry(messaging, readySwReg, 2);
    console.log(token)

    if (token) {
      console.log('[FCM Web] Token generated successfully:', token);
      localStorage.setItem('fcm_token', token);

      if (typeof saveTokenToBackend === 'function') {
        await saveTokenToBackend(token);
      } else {
        console.warn('[FCM Web] Token mil gaya, lekin saveTokenToBackend function pass nahi hua!');
      }
    } else {
      console.warn('[FCM Web] Token empty mila. VAPID key aur SW check karein.');
    }
  } catch (err) {
    console.error('[FCM Web] Registration error:', err?.name, err?.message, err);
  }
}

// AbortError से बचने के लिए Retry + Stale Subscription Cleanup Helper
async function getFcmTokenWithRetry(messaging, swReg, retries = 2) {
  
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(VAPID_KEY)
      const token = await getToken(messaging, {
        vapidKey: VAPID_KEY,
        serviceWorkerRegistration: swReg,
      });
      return token;
    } catch (err) {
      console.warn(`[FCM Web] getToken attempt ${attempt} failed:`, err?.name, err?.message);

      if (err?.name === 'AbortError' && attempt < retries) {
        // पुराना अटका हुआ push subscription क्लियर करके फिर से कोशिश करें
        try {
          console.log('hello')
          const existingSub = await swReg.pushManager.getSubscription();
          console.log(existingSub)
          if (existingSub) {
            await existingSub.unsubscribe();
            console.log('[FCM Web] Cleared stale push subscription.');
          }
        } catch (unsubErr) {
          console.warn('[FCM Web] Unsubscribe skipped:', unsubErr?.message);
        }

        // 1.5 सेकंड रुककर फिर से कोशिश करें
        await new Promise((res) => setTimeout(res, 1500));
        continue;
      }

      throw err;
    }
  }
}