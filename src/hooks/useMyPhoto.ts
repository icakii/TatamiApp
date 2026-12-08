import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabaseClient'

// Downscale to a 512px JPEG in the browser: small uploads, and no EXIF
// (location etc.) from phone photos. The bucket is private.
async function toSmallJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not read image'))), 'image/jpeg', 0.85),
  )
}

// The student (or the parent, for the selected child) sets the photo from
// the profile. Only their own members rows (see migration 0051).
export function useSetMyPhoto(clubId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ memberId, file }: { memberId: string; file: File }) => {
      const blob = await toSmallJpeg(file)
      const path = `${clubId}/${memberId}/${Date.now()}.jpg`
      const { error } = await supabase.storage.from('member-photos').upload(path, blob, { contentType: 'image/jpeg' })
      if (error) throw error
      const { data: old, error: setError } = await supabase.rpc('set_my_member_photo', { p_member_id: memberId, p_path: path })
      if (setError) {
        await supabase.storage.from('member-photos').remove([path])
        throw setError
      }
      if (old) await supabase.storage.from('member-photos').remove([old as string])
      return path
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-members', clubId] })
      queryClient.invalidateQueries({ queryKey: ['admin-members', clubId] })
    },
  })
}
