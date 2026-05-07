import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyC7snl-qP4_hjVH4IPGykfbBk-fhPJbMts',
  authDomain: 'vendix-50739.firebaseapp.com',
  projectId: 'vendix-50739',
  storageBucket: 'vendix-50739.firebasestorage.app',
  messagingSenderId: '373915306642',
  appId: '1:373915306642:web:6d65bb9ec478d9e4a7f44b',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
