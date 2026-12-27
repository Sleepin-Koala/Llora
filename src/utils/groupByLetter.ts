export interface LetterGroup<T> {
  letter: string;
  items: T[];
}

export function groupByLetter<T>(
  items: T[],
  getLabel: (item: T) => string
): LetterGroup<T>[] {
  const sorted = [...items].sort((a, b) =>
    getLabel(a).localeCompare(getLabel(b), undefined, { sensitivity: "base" })
  );

  const map = new Map<string, T[]>();
  for (const item of sorted) {
    const raw = getLabel(item).trim();
    const first = raw
      .charAt(0)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase();
    const letter = /^[A-Z]$/.test(first) ? first : "#";

    const group = map.get(letter);
    if (group) {
      group.push(item);
    } else {
      map.set(letter, [item]);
    }
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => {
      if (a === "#") return 1;
      if (b === "#") return -1;
      return a.localeCompare(b);
    })
    .map(([letter, groupItems]) => ({ letter, items: groupItems }));
}
