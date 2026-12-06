import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDummyKeyForLocalPreview123456",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "furniture-go-demo.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "furniture-go-demo",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "furniture-go-demo.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1234567890:web:abcdef123456"
};

let app: any = null;
let auth: any = null;
let db: any = null;

try {
  // Hanya inisialisasi jika API key asli tersedia, atau tangkap error agar tidak blank screen
  const hasRealKey =
    import.meta.env.VITE_FIREBASE_API_KEY &&
    !import.meta.env.VITE_FIREBASE_API_KEY.includes("Dummy") &&
    !import.meta.env.VITE_FIREBASE_API_KEY.includes("your_");

  if (hasRealKey) {
    app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
} catch (error) {
  console.warn("Firebase tidak aktif, beralih ke mode localStorage:", error);
}

export { app, auth, db };
export default app;