// Firebase Configuration
// This will sync data across all devices to a central database

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyB-XLE9apQpCyigkwSLwtTosrahDhT_AIc",
    authDomain: "aviater-game-2e632.firebaseapp.com",
    databaseURL: "https://aviater-game-2e632-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "aviater-game-2e632",
    storageBucket: "aviater-game-2e632.firebasestorage.app",
    messagingSenderId: "626067704055",
    appId: "1:626067704055:web:8481bac76abd52156a6bf2"
};

// Initialize Firebase (will be loaded from CDN)
let database;
let isFirebaseEnabled = false;

// Initialize Firebase when available
function initFirebase() {
    try {
        if (typeof firebase !== 'undefined') {
            firebase.initializeApp(firebaseConfig);
            database = firebase.database();
            isFirebaseEnabled = true;
            console.log('✅ Firebase connected - Central database active!');
            
            // Start real-time sync
            setupRealtimeSync();
        }
    } catch (error) {
        console.log('⚠️ Firebase not available, using localStorage fallback');
        isFirebaseEnabled = false;
    }
}

// Setup real-time synchronization
function setupRealtimeSync() {
    if (!isFirebaseEnabled) return;
    
    // Listen for user changes
    database.ref('users').on('value', (snapshot) => {
        const users = snapshot.val() || {};
        const usersArray = Object.values(users);
        localStorage.setItem('aviator_users', JSON.stringify(usersArray));
        console.log('📥 Users synced from cloud:', usersArray.length);
    });
    
    // Listen for support chats
    database.ref('support_chats').on('value', (snapshot) => {
        const chats = snapshot.val() || {};
        const chatsArray = Object.values(chats);
        localStorage.setItem('support_chats', JSON.stringify(chatsArray));
        console.log('📥 Chats synced from cloud:', chatsArray.length);
    });
    
    // Listen for game history
    database.ref('game_history').on('value', (snapshot) => {
        const history = snapshot.val() || {};
        localStorage.setItem('aviator_global_history', JSON.stringify(history));
        console.log('📥 History synced from cloud');
    });
}

// Save user to Firebase
function saveUserToFirebase(user) {
    if (!isFirebaseEnabled) {
        console.log('Using localStorage only');
        return Promise.resolve();
    }
    
    return database.ref('users/' + user.id).set(user)
        .then(() => {
            console.log('✅ User saved to cloud:', user.email || user.phone);
        })
        .catch((error) => {
            console.error('❌ Error saving user:', error);
        });
}

// Save support chat to Firebase
function saveChatToFirebase(chat) {
    if (!isFirebaseEnabled) return Promise.resolve();
    
    return database.ref('support_chats/' + chat.id).set(chat)
        .then(() => {
            console.log('✅ Chat saved to cloud');
        })
        .catch((error) => {
            console.error('❌ Error saving chat:', error);
        });
}

// Save game history to Firebase
function saveHistoryToFirebase(history) {
    if (!isFirebaseEnabled) return Promise.resolve();
    
    return database.ref('game_history').set(history)
        .then(() => {
            console.log('✅ History saved to cloud');
        })
        .catch((error) => {
            console.error('❌ Error saving history:', error);
        });
}

// Update user balance in Firebase
function updateUserBalanceInFirebase(userId, balance, bonusBalance) {
    if (!isFirebaseEnabled) return Promise.resolve();
    
    return database.ref('users/' + userId).update({
        balance: balance,
        bonusBalance: bonusBalance,
        lastUpdated: new Date().toISOString()
    });
}

// Delete user from Firebase
function deleteUserFromFirebase(userId) {
    if (!isFirebaseEnabled) return Promise.resolve();
    
    return database.ref('users/' + userId).remove();
}

// Get all users from Firebase
function getUsersFromFirebase() {
    if (!isFirebaseEnabled) return Promise.resolve([]);
    
    return database.ref('users').once('value')
        .then((snapshot) => {
            const users = snapshot.val() || {};
            return Object.values(users);
        });
}

// Initialize on page load
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
        // Wait for Firebase SDK to load
        setTimeout(initFirebase, 1000);
    });
}
