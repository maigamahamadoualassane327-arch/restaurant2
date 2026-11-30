type ApiError = {
  response?: {
    status?: number;
    data?: { message?: string; errors?: Record<string, string[]> };
  };
};

export const extractError = (err: unknown): string => {
  const res = (err as ApiError).response;
  if (!res) return 'Impossible de joindre le serveur.';
  if (res.status === 401) return 'Session expirée : reconnectez-vous.';
  if (res.status === 403) return "Action réservée à l'administrateur.";
  const first = res.data?.errors
    ? Object.values(res.data.errors)[0]?.[0]
    : undefined;
  return first ?? res.data?.message ?? 'Une erreur est survenue.';
};