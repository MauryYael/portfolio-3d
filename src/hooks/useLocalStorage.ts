import { useEffect, useState } from 'react'

// mon custom hook sauvegarde dans le navigateur
export function useLocalStorage<T>(key: string, initialValue: T) {
  // La value est lue et la donnée passe au state
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem(key)
    try {
      return saved ? (JSON.parse(saved) as T) : initialValue
    } catch {
      return initialValue
    }
  })

  // a chaque changement de value je réécris dans le localStorage
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}
