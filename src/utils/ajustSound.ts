export type AjustingType = "linear" | "squared";

export function ajustSound(pseudoVolume: number, ajustType: AjustingType): number {
  switch (ajustType) {
    case "linear":
      return pseudoVolume;
    case "squared":
      return Math.pow(pseudoVolume, 2);
  }
}
