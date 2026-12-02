// Paste here the config of your Firebase web app
// (Firebase console > Project settings > Your apps > SDK setup and configuration).
// These values are not secret: access is controlled by database.rules.json.
export const firebaseConfig = {
  apiKey: 'REPLACE_ME',
  authDomain: 'REPLACE_ME.firebaseapp.com',
  databaseURL: 'https://REPLACE_ME-default-rtdb.firebaseio.com',
  projectId: 'REPLACE_ME',
  storageBucket: 'REPLACE_ME.appspot.com',
  messagingSenderId: 'REPLACE_ME',
  appId: 'REPLACE_ME',
};

export const isConfigured = () => !firebaseConfig.apiKey.startsWith('REPLACE');
