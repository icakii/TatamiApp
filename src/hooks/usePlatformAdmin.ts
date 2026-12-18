import { useQuery } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { getViewAs, subscribeViewAs } from '../lib/viewAs'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './useAuth'

// Tatami team (platform_admins). Only decides what the interface offers; the
// database checks the same thing on every read and write.
export function usePlatformAdmin() {
  const { session } = useAuth()
  const userId = session?.user.id
  return useQuery({
    queryKey: ['platform-admin', userId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('is_platform_admin')
      if (error) return false
      return data === true
    },
    enabled: !!userId,
    staleTime: Infinity,
  })
}

export function useViewAs() {
  return useSyncExternalStore(subscribeViewAs, getViewAs)
}

// Every club, for the team's club list.
export function useAllClubs(enabled: boolean) {
  return useQuery({
    queryKey: ['all-clubs'],
    queryFn: async () => {
      const { data, error } = await supabase.from('clubs').select('id, slug, name, logo_path, accent_color, status').order('name')
      if (error) throw error
      return data
    },
    enabled,
  })
}
