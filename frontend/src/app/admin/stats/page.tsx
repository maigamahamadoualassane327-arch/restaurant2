'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import axiosClient from '../../../lib/axios';
import { extractError } from '../../../lib/errors';
import { formatPrice } from '../../../lib/format';

type Row = {
  period: string;
  orders: number | string;
  revenue: number | string;
};

type TopDish = {
  name: string;
  quantity: number | string;
  revenue: number | string;
};

type Stats = {
  revenue_total: number;
  orders_completed: number;
  orders_in_progress: number;
  orders_cancelled: number;
  by_day: Row[];
  by_month: Row[];
  top_dishes: TopDish[];
};



// Les N derniers jours, du plus ancien au plus récent (AAAA-MM-JJ)
const lastDays = (count: number) =>
  Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - (count - 1 - i));
    return d.toISOString().slice(0, 10);
  });

const monthLabel = (period: string) =>
  new Date(period + '-01T00:00:00Z').toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

export default function AdminStatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axiosClient
      .get('/api/stats')
      .then((res) => setStats(res.data))
      .catch((err) => setError(extractError(err)));
  }, []);

  if (error) return <p className="p-8 text-red-600">{error}</p>;
  if (!stats) return <p className="p-8">Chargement des statistiques...</p>;

  const days = lastDays(14);
  const byDay: Record<string, Row> = Object.fromEntries(
    stats.by_day.map((row) => [row.period, row])
  );
  const maxRevenue = Math.max(
    0,
    ...days.map((day) => Number(byDay[day]?.revenue ?? 0))
  );

  const cards = [
    { label: "Chiffre d'affaires", value: formatPrice(stats.revenue_total) },
    { label: 'Commandes livrées', value: String(stats.orders_completed) },
    {
      label: 'Panier moyen',
      value: stats.orders_completed
        ? formatPrice(stats.revenue_total / stats.orders_completed)
        : '-',
    },
    { label: 'En cours', value: String(stats.orders_in_progress) },
    { label: 'Annulées', value: String(stats.orders_cancelled) },
  ];

  return (
    <main className="mx-auto max-w-4xl p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Statistiques</h1>
        <Link href="/admin" className="rounded-full border px-4 py-1 text-sm">
          Retour
        </Link>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-lg border p-4 shadow-sm">
            <p className="text-sm text-gray-500">{card.label}</p>
            <p className="mt-1 text-xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      <section className="mb-8">
        <h2 className="mb-3 font-semibold">Revenus des 14 derniers jours</h2>
        <div className="flex items-end gap-1">
          {days.map((day) => {
            const revenue = Number(byDay[day]?.revenue ?? 0);
            const orders = Number(byDay[day]?.orders ?? 0);
            const height =
              maxRevenue > 0
                ? Math.max((revenue / maxRevenue) * 100, revenue > 0 ? 4 : 0)
                : 0;
            return (
              <div
                key={day}
                className="flex flex-1 flex-col items-center"
                title={day + ' : ' + formatPrice(revenue) + ' (' + orders + ' commande(s))'}
              >
                <div className="flex h-32 w-full items-end">
                  <div
                    className="w-full rounded-t bg-black"
                    style={{ height: height + '%' }}
                  />
                </div>
                <span className="mt-1 text-xs text-gray-500">{day.slice(8)}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 font-semibold">Par mois</h2>
        {stats.by_month.length === 0 ? (
          <p className="text-gray-500">Aucune commande livrée.</p>
        ) : (
          stats.by_month.map((row) => (
            <div
              key={row.period}
              className="mb-2 flex justify-between rounded border p-3"
            >
              <span className="capitalize">{monthLabel(row.period)}</span>
              <span>
                {row.orders} commande(s) · <strong>{formatPrice(row.revenue)}</strong>
              </span>
            </div>
          ))
        )}
      </section>

      <section>
        <h2 className="mb-3 font-semibold">Plats les plus vendus</h2>
        {stats.top_dishes.length === 0 ? (
          <p className="text-gray-500">Aucune vente pour le moment.</p>
        ) : (
          stats.top_dishes.map((dish, index) => (
            <div
              key={dish.name}
              className="mb-2 flex justify-between rounded border p-3"
            >
              <span>
                {index + 1}. {dish.name}
              </span>
              <span>
                {dish.quantity} vendu(s) · {formatPrice(dish.revenue)}
              </span>
            </div>
          ))
        )}
      </section>
    </main>
  );
}