import { Platform } from 'react-native';
import { initializeApp, getApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, initializeAuth, Auth } from 'firebase/auth';
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, Firestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Replace these with your actual Firebase config values
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "student-compass-app.firebaseapp.com",
    projectId: "student-compass-app",
    storageBucket: "student-compass-app.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

if (!getApps().length) {
    app = initializeApp(firebaseConfig);

    if (Platform.OS === 'web') {
        // Web: Use default browser persistence (no extra config needed for basic usage)
        auth = getAuth(app);
        db = getFirestore(app);
    } else {
        // Native: Use AsyncStorage persistence
        // We require it dynamically to avoid TS errors as 'getReactNativePersistence' might not be in the top-level export types
        // depending on the firebase version resolution in strict mode.
        try {
            const { getReactNativePersistence } = require('firebase/auth');
            auth = initializeAuth(app, {
                persistence: getReactNativePersistence(AsyncStorage)
            });
        } catch (e) {
            console.warn("Could not find getReactNativePersistence, falling back to default auth (might lack persistence)", e);
            auth = getAuth(app);
        }

        db = initializeFirestore(app, {
            localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
        });
    }
} else {
    app = getApp();
    auth = getAuth(app);
    db = getFirestore(app);
}

export { auth, db };
