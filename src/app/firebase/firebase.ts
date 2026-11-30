// import { initializeApp } from 'firebase/app';
// import { getAuth } from 'firebase/auth';
// import { getDatabase } from 'firebase/database';
// import { getStorage } from 'firebase/storage';

// const firebaseConfig = {
//   apiKey: "AIzaSyBBWZM40t0pSvYn-wZHMOKZnZlyfLxTcmM",
//   authDomain: "portfolioadminpanel-6a641.firebaseapp.com",
//   databaseURL: "https://portfolioadminpanel-6a641-default-rtdb.firebaseio.com",
//   projectId: "portfolioadminpanel-6a641",
//   storageBucket: "portfolioadminpanel-6a641.appspot.com",
//   messagingSenderId: "608763718437",
//   appId: "1:608763718437:web:666e062c69c769a70008cc"
// };
// const app = initializeApp(firebaseConfig);
// export const auth = getAuth(app);
// export const database = getDatabase(app);
// export const storage = getStorage(app);

// firebase/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyBBWZM40t0pSvYn-wZHMOKZnZlyfLxTcmM",
  authDomain: "portfolioadminpanel-6a641.firebaseapp.com",
  databaseURL: "https://portfolioadminpanel-6a641-default-rtdb.firebaseio.com",
  projectId: "portfolioadminpanel-6a641",
  storageBucket: "portfolioadminpanel-6a641.appspot.com",
  messagingSenderId: "608763718437",
  appId: "1:608763718437:web:666e062c69c769a70008cc"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);
