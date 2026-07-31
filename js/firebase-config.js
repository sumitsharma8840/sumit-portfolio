// Firebase Configuration & Cloud Persistence Store - Sumit Sharma Portfolio

// Paste your Firebase Project Config here:
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "sumit-portfolio-dev.firebaseapp.com",
  projectId: "sumit-portfolio-dev",
  storageBucket: "sumit-portfolio-dev.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abc123def456"
};

let db = null;
let isFirebaseEnabled = false;

// Initialize Firebase SDK if credentials are valid
try {
  if (window.firebase && firebaseConfig.apiKey && firebaseConfig.apiKey !== "YOUR_FIREBASE_API_KEY") {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    isFirebaseEnabled = true;
    console.log("🔥 Firebase Cloud Firestore connected successfully!");
  } else {
    console.log("ℹ️ Firebase running in Demo / Local fallback mode. Replace firebaseConfig credentials in js/firebase-config.js to sync live to your Firebase project.");
  }
} catch (e) {
  console.warn("Firebase initialization warning (falling back to LocalStorage):", e);
}

/**
 * Subscribe to live cloud updates from Firebase
 */
function listenToCloudPortfolio(callback) {
  if (!isFirebaseEnabled || !db) return null;

  try {
    return db.collection("portfolio").doc("sumit_data").onSnapshot((doc) => {
      if (doc.exists) {
        const cloudData = doc.data();
        callback(cloudData);
      }
    }, (err) => {
      console.error("Firebase cloud snapshot error:", err);
    });
  } catch (err) {
    console.error("Firebase snapshot subscription failed:", err);
    return null;
  }
}

/**
 * Push data updates to Firebase Cloud Firestore
 */
async function saveToCloudPortfolio(data) {
  if (!isFirebaseEnabled || !db) return false;

  try {
    await db.collection("portfolio").doc("sumit_data").set(data, { merge: true });
    console.log("🔥 Saved portfolio changes live to Firebase Cloud Firestore!");
    return true;
  } catch (err) {
    console.error("Failed to save to Firebase Cloud Firestore:", err);
    return false;
  }
}
