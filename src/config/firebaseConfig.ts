import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBPIlkE5-28egZeNx2GcfUwj6N9N7InyF4',
  authDomain: 'itsupporttracker.firebaseapp.com',
  projectId: 'itsupporttracker',
  storageBucket: 'itsupporttracker.firebasestorage.app',
  messagingSenderId: '734305602757',
  appId: '1:734305602757:web:46df83197098cf222df4ac',
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);