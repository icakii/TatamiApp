// Splits a list into one section per group (in the groups' order), with
// anything not in one of those groups at the end.
export interface Section<T> {
  key: string
  title: string
  rows: T[]
}

export function groupSections<T>(
  rows: T[],
  groupOf: (row: T) => string | null | undefined,
  groups: { id: string; name: string }[] | undefined,
  noGroupTitle: string,
): Section<T>[] {
  const known = new Set((groups ?? []).map((g) => g.id))
  const out: Section<T>[] = []
  for (const g of groups ?? []) {
    const inGroup = rows.filter((r) => groupOf(r) === g.id)
    if (inGroup.length) out.push({ key: g.id, title: g.name, rows: inGroup })
  }
  const none = rows.filter((r) => {
    const id = groupOf(r)
    return !id || !known.has(id)
  })
  if (none.length) out.push({ key: 'none', title: noGroupTitle, rows: none })
  return out
}

// The hall each group trains in: the group's own room, else the room of its
// classes in the schedule. Halls come back in schedule order.
export function hallsOfGroups(
  groups: { id: string; room: string | null }[] | undefined,
  classes: { group_id: string | null; room: string | null }[] | undefined,
): { halls: string[]; hallOf: Map<string, string> } {
  const hallOf = new Map<string, string>()
  for (const g of groups ?? []) if (g.room) hallOf.set(g.id, g.room)
  for (const c of classes ?? []) if (c.group_id && c.room && !hallOf.has(c.group_id)) hallOf.set(c.group_id, c.room)
  const halls = [...new Set([...(classes ?? []).map((c) => c.room), ...hallOf.values()].filter((r): r is string => !!r))]
  return { halls, hallOf }
}
