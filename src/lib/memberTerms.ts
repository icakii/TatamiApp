import { CLUB_TERMS_BG } from '../legal/clubLegal'

// A club's rules and consent text, shown at registration and accepted with
// the tick. Built on the paper "форма за съгласие" clubs hand out. The coach
// can rewrite it (admin panel); until then every club gets this standard
// text. Plain text: a line starting with a number is a heading, a blank
// line separates paragraphs.
export function defaultMemberTerms(club: string): string {
  return `1. Картотекиране и лични данни
${club} обработва личните данни на трениращия, за да го картотекира във федерацията и в клуба и за участие в тренировки, състезания в България и чужбина и лагери. За целта се събират: имена, ЕГН, телефон, имейл и, когато федерацията или застрахователят го изискват, адрес, медицинско свидетелство и застраховка.

2. Тренировъчен процес
Запознат съм с правилата в залите на клуба и ще ги спазвам. Трениращият следва указанията на треньора. Промени в графика клубът обявява в приложението.

3. Вноски
Месечната вноска и отстъпките (например за братя и сестри) са според ценоразписа на клуба. Първата тренировка е безплатна. Вноската важи от датата на плащане до същата дата на следващия месец; пропуснатите тренировки не намаляват вноската.

4. Здраве
Родителят (или пълнолетният трениращ) потвърждава, че трениращият е в добро здраве, и уведомява треньора за алергии, заболявания, травми и лекарства, като при нужда представя медицински документ. Тези данни се ползват само за безопасността на тренировките. При признаци на заболяване клубът може да не допусне трениращия до тренировка.

5. Рискове
Участието е доброволно. При тренировки и състезания по карате има риск от наранявания. Клубът отговаря за организацията и безопасността на тренировките според закона, но не носи отговорност за събития извън тренировъчния процес.

6. Оттегляне на съгласието
Мога да оттегля съгласието си по всяко време, като уведомя клуба. Оттеглянето не засяга законността на обработването дотогава. След това данните се изтриват, освен тези, които клубът е длъжен да пази по закон.`
}

type TermsClub = { name: string; slug?: string; member_terms?: string | null }

// The starting text for a club: its own Общи условия when it sent us some
// (Spartak 14), otherwise the standard rules above.
export function baseMemberTerms(club: TermsClub): string {
  const own = club.slug ? CLUB_TERMS_BG[club.slug] : undefined
  if (!own) return defaultMemberTerms(club.name)
  return [own.intro, ...own.sections.map((s, i) => `${i + 1}. ${s.title}\n${s.body.join('\n')}`)].join('\n\n')
}

export function memberTermsFor(club: TermsClub | null | undefined): string {
  return club?.member_terms?.trim() || (club ? baseMemberTerms(club) : defaultMemberTerms('Клубът'))
}

// Plain text -> sections for display.
export function termsBlocks(text: string): { heading: boolean; text: string }[] {
  return text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => ({ heading: /^\d+[.)]\s/.test(l) && l.length < 80, text: l }))
}
