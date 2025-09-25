// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCSBQ5XKCDvOLOlb5nmkqA3ZbRZ_Gfdv0Q",
  authDomain: "gestor-financeiro-56bea.firebaseapp.com",
  projectId: "gestor-financeiro-56bea",
  storageBucket: "gestor-financeiro-56bea.firebasestorage.app",
  messagingSenderId: "261700597993",
  appId: "1:261700597993:web:eed79e22d1c57db16b5878",
  measurementId: "G-E9TW0HSD2H"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Conectar aos emuladores em desenvolvimento (opcional)
if (import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true') {
  try {
    connectAuthEmulator(auth, 'http://localhost:9099');
    connectFirestoreEmulator(db, 'localhost', 8080);
    console.log('🔧 Conectado aos emuladores do Firebase');
  } catch (error) {
    console.warn('⚠️ Erro ao conectar aos emuladores:', error);
  }
}

// Initialize Analytics (optional) - apenas em produção
let analytics = null;
if (typeof window !== 'undefined' && !import.meta.env.DEV) {
  try {
    analytics = getAnalytics(app);
  } catch (error) {
    console.warn('⚠️ Analytics não disponível:', error);
  }
}

export { analytics };
export default app;