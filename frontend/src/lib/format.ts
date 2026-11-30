// Tous les montants de l'application sont en FCFA, sans décimales
export const formatPrice = (value: number | string): string =>
  Math.round(Number(value)).toLocaleString('fr-FR') + '\u00a0FCFA';