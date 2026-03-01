import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export interface Generation {
  id: string
  prompt: string
  lighting: string | null
  style: string | null
  image_url: string
  storage_path: string
  width: number
  height: number
  created_at: string
}

export function useGenerations() {
  const [generations, setGenerations] = useState<Generation[]>([])
  const [loading, setLoading] = useState(true)

  const fetchGenerations = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('generations')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) {
      console.error('Failed to fetch generations:', error.message)
    } else {
      setGenerations((data as Generation[]) ?? [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchGenerations()
  }, [fetchGenerations])

  const addGeneration = useCallback((gen: Generation) => {
    setGenerations((prev) => [gen, ...prev])
  }, [])

  return { generations, loading, refresh: fetchGenerations, addGeneration }
}
