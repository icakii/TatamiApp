import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabaseClient'

// A club's own equipment list, set from the Hub. No prices and no sizes:
// the coach reads height and weight from the order and messages the price.
export interface CatalogItem {
  key: string
  name: string
  // A choice the buyer makes, e.g. blue or red pads.
  options?: string[]
}

// Kept apart from useClub: if the column isn't there yet the app still
// opens, and the store falls back to the example catalogue.
export function useStoreCatalog(clubId: string | undefined) {
  return useQuery({
    queryKey: ['store-catalog', clubId],
    queryFn: async (): Promise<CatalogItem[] | null> => {
      const { data, error } = await supabase.from('clubs').select('store_catalog').eq('id', clubId as string).maybeSingle()
      if (error) return null
      const list = (data as { store_catalog: unknown } | null)?.store_catalog
      if (!Array.isArray(list)) return null
      const items = list.filter((i): i is CatalogItem => !!i && typeof i.key === 'string' && typeof i.name === 'string')
      return items.length ? items : null
    },
    enabled: !!clubId,
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}
