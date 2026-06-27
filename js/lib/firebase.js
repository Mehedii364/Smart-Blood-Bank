/* =========================================================================
   Firebase configuration & adapter (READY, not required).

   The app ships with a fully working LOCAL backend (js/lib/db.js). To move to a
   real cloud backend, fill in the config below with your Firebase project keys
   and load the Firebase SDKs. The exported `firebaseConfig` and `isConfigured`
   are consumed by app.js to decide whether to initialise Firebase services
   (Auth, Firestore, Storage, Cloud Messaging, Analytics).

   1. Create a project at https://console.firebase.google.com
   2. Add a Web App and copy its config into firebaseConfig below.
   3. Enable Authentication (Email/Password, Google, Phone OTP), Firestore,
      Storage and Cloud Messaging.
   4. Add your VAPID key for web push to VAPID_KEY.
   ========================================================================= */

export const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID",
};

export const VAPID_KEY = "YOUR_WEB_PUSH_VAPID_KEY";

/** True only once real keys are filled in. Until then the app uses local data. */
export function isConfigured() {
  return !/^YOUR_/.test(firebaseConfig.apiKey) && !!firebaseConfig.projectId && firebaseConfig.projectId !== "your-project";
}

/* Firestore collection names — keep in sync with js/lib/db.js collections. */
export const COLLECTIONS = {
  users: "users", donors: "donors", requests: "blood_requests", hospitals: "hospitals",
  volunteers: "volunteers", camps: "camps", news: "news", tips: "health_tips",
  notifications: "notifications", audit: "audit_logs", settings: "settings",
};
