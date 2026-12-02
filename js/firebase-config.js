// Paste here the config of your Firebase web app
// (Firebase console > Project settings > Your apps > SDK setup and configuration).
// These values are not secret: access is controlled by database.rules.json.
export const firebaseConfig = {
  apiKey: 'AIzaSyBPxVdZZ7WnaVHjGuMuBxIidTNp9feZbiI',
  authDomain: 'viejito-pascuero-c340j.firebaseapp.com',
  databaseURL: 'https://viejito-pascuero-c340j-default-rtdb.firebaseio.com',
  projectId: 'viejito-pascuero-c340j',
  storageBucket: 'viejito-pascuero-c340j.firebasestorage.app',
  messagingSenderId: '581858291031',
  appId: '1:581858291031:web:5066b71e410dbeb7102212',
};

export const isConfigured = () => !firebaseConfig.apiKey.startsWith('REPLACE');
