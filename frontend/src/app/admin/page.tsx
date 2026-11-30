import Link from 'next/link';

const SECTIONS = [
  { href: '/admin/stats', title: 'Statistiques', text: 'Revenus, commandes et plats les plus vendus.' },
  { href: '/admin/dishes', title: 'Plats', text: 'Ajouter, modifier, photographier ou retirer des plats.' },
  { href: '/admin/categories', title: 'Catégories', text: 'Organiser la carte du restaurant.' },
  { href: '/admin/users', title: 'Utilisateurs', text: 'Créer des comptes et gérer les rôles.' },
  { href: '/kitchen', title: 'Cuisine', text: 'Suivre et faire avancer les commandes.' },
  { href: '/menu', title: 'Vue client', text: 'Voir la carte comme un client.' },
];

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="mb-6 text-2xl font-bold">Administration</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {SECTIONS.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="rounded-lg border p-6 shadow-sm"
          >
            <h2 className="font-semibold">{section.title}</h2>
            <p className="text-sm text-gray-600">{section.text}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}