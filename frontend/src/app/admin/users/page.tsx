'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import axiosClient from '../../../lib/axios';
import { extractError } from '../../../lib/errors';
import { useToast } from '../../../components/ToastProvider';

type User = { id: number; name: string; email: string; role: string };

const ROLE_LABELS: Record<string, string> = {
  client: 'Client',
  cook: 'Cuisinier',
  admin: 'Administrateur',
};

const emptyForm = { name: '', email: '', password: '', role: 'client' };

export default function AdminUsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [meId, setMeId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      axiosClient
        .get('/api/users')
        .then((res) => setUsers(res.data))
        .catch((err) => toast.error(extractError(err)))
        .finally(() => setLoading(false)),
    [toast]
  );

  useEffect(() => {
    axiosClient
      .get('/api/user')
      .then((res) => setMeId(res.data.id))
      .catch(() => undefined);
    load();
  }, [load]);

  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      await load();
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setBusy(false);
    }
  };

  const createUser = () =>
    run(async () => {
      await axiosClient.post('/api/users', {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
      });
      setForm(emptyForm);
    }, 'Utilisateur créé.');

  const changeRole = (user: User, role: string) =>
    run(
      () => axiosClient.put('/api/users/' + user.id, { role }),
      'Rôle modifié.'
    );

  const removeUser = (user: User) => {
    if (!window.confirm('Supprimer le compte de « ' + user.name + ' » ?')) return;
    run(
      () => axiosClient.delete('/api/users/' + user.id),
      'Utilisateur supprimé.'
    );
  };

  if (loading) return <p className="p-8">Chargement...</p>;

  const canCreate =
    form.name.trim() && form.email.trim() && form.password.length >= 8;

  return (
    <main className="mx-auto max-w-3xl p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Utilisateurs</h1>
        <Link href="/admin" className="rounded-full border px-4 py-1 text-sm">
          Retour
        </Link>
      </div>

      <div className="mb-6 rounded-lg border p-4">
        <h2 className="mb-3 font-semibold">Nouveau compte</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Nom"
            className="rounded border bg-white p-2 text-black"
          />
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="E-mail"
            className="rounded border bg-white p-2 text-black"
          />
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Mot de passe (8 caractères minimum)"
            className="rounded border bg-white p-2 text-black"
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="rounded border bg-white p-2 text-black"
          >
            {Object.entries(ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={createUser}
          disabled={busy || !canCreate}
          className="mt-3 rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          Créer le compte
        </button>
      </div>

      {users.map((user) => (
        <div
          key={user.id}
          className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
        >
          <div>
            <span className="font-medium">{user.name}</span>
            {user.id === meId && (
              <span className="ml-2 text-xs text-gray-500">(vous)</span>
            )}
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
          <div className="flex gap-2">
            <select
              value={user.role}
              disabled={busy || user.id === meId}
              onChange={(e) => changeRole(user, e.target.value)}
              className="rounded border bg-white p-2 text-sm text-black"
            >
              {Object.entries(ROLE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <button
              onClick={() => removeUser(user)}
              disabled={busy || user.id === meId}
              className="rounded border border-red-300 px-3 py-1 text-sm text-red-600 disabled:opacity-50"
            >
              Supprimer
            </button>
          </div>
        </div>
      ))}
    </main>
  );
}