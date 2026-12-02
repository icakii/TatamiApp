import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabaseClient'

// Coaches manage their own groups and weekly schedule (2026-12-02).

export interface GroupFields {
  name: string
  room: string | null
}

export interface ClassFields {
  title: string
  group_id: string | null
  weekday: number
  start_time: string
  duration_min: number
  room: string | null
}

function useRefresh(clubId: string | undefined) {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['groups', clubId] })
    queryClient.invalidateQueries({ queryKey: ['schedule', clubId] })
  }
}

export function useSaveGroup(clubId: string | undefined) {
  const refresh = useRefresh(clubId)
  return useMutation({
    mutationFn: async ({ id, fields }: { id?: string; fields: GroupFields }) => {
      const { error } = id
        ? await supabase.from('groups').update(fields).eq('id', id)
        : await supabase.from('groups').insert({ ...fields, club_id: clubId })
      if (error) throw error
    },
    onSuccess: refresh,
  })
}

export function useDeleteGroup(clubId: string | undefined) {
  const refresh = useRefresh(clubId)
  return useMutation({
    // Its classes go with it; its students stay, without a group.
    mutationFn: async (id: string) => {
      const { error: classesError } = await supabase.from('classes').delete().eq('group_id', id)
      if (classesError) throw classesError
      const { error } = await supabase.from('groups').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: refresh,
  })
}

export function useSaveClass(clubId: string | undefined) {
  const refresh = useRefresh(clubId)
  return useMutation({
    mutationFn: async ({ id, fields }: { id?: string; fields: ClassFields }) => {
      const { error } = id
        ? await supabase.from('classes').update(fields).eq('id', id)
        : await supabase.from('classes').insert({ ...fields, club_id: clubId })
      if (error) throw error
    },
    onSuccess: refresh,
  })
}

export function useDeleteClass(clubId: string | undefined) {
  const refresh = useRefresh(clubId)
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('classes').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: refresh,
  })
}
