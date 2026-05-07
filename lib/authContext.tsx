'use client'

import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { User, onAuthStateChanged } from 'firebase/auth'
import { collection, doc, onSnapshot } from 'firebase/firestore'
import { auth, db } from './firebase'
import { useStore } from './store'
import { Bet, Config } from './types'

const DEFAULT_CONFIG: Config = { initialBankroll: 1000, unitPct: 2 }

interface AuthContextType {
  user: User | null
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true })

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const unsubBetsRef = useRef<(() => void) | null>(null)
  const unsubConfigRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      // Clean up previous Firestore listeners
      unsubBetsRef.current?.()
      unsubConfigRef.current?.()

      setUser(firebaseUser)
      setLoading(false)

      if (!firebaseUser) {
        useStore.setState({ bets: [], config: DEFAULT_CONFIG })
        return
      }

      unsubBetsRef.current = onSnapshot(
        collection(db, 'users', firebaseUser.uid, 'bets'),
        (snapshot) => {
          const bets = snapshot.docs.map((d) => d.data() as Bet)
          bets.sort((a, b) => b.createdAt - a.createdAt)
          useStore.setState({ bets })
        }
      )

      unsubConfigRef.current = onSnapshot(
        doc(db, 'users', firebaseUser.uid, 'config'),
        (snap) => {
          if (snap.exists()) useStore.setState({ config: snap.data() as Config })
        }
      )
    })

    return () => {
      unsubAuth()
      unsubBetsRef.current?.()
      unsubConfigRef.current?.()
    }
  }, [])

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
