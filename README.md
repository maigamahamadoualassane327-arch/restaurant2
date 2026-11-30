# Restaurant2 - Application de gestion de restaurant

Application web en deux parties : une API *Laravel 11* (backend) et une interface *Next.js* (frontend), reliées par l'authentification par session de *Laravel Sanctum*.

## Fonctionnalités

- *Client* : consulter la carte (photos, recherche, catégories), composer un panier, commander, suivre ses commandes en direct.
- *Cuisinier* : voir les commandes à traiter et les faire avancer (en attente, en préparation, prête, livrée) ou les annuler.
- *Administrateur* : gérer les plats (photos, disponibilité), les catégories et les utilisateurs (rôles), consulter les statistiques de vente.
- *Sécurité* : pages et API protégées selon le rôle, prix calculés côté serveur, déconnexion, session expirée gérée.

## Prérequis

PHP 8.3, Composer, Node.js, MySQL/MariaDB (par exemple XAMPP).

## Installation

### Backend


cd backend
composer install
copy .env.example .env
php artisan key:generate


Dans backend/.env :


DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=restaurant_db
DB_USERNAME=root
DB_PASSWORD=
SESSION_DRIVER=database
SESSION_DOMAIN=localhost
FRONTEND_URL=http://localhost:3000
SANCTUM_STATEFUL_DOMAINS=localhost:3000,127.0.0.1:3000


Créer la base restaurant_db dans phpMyAdmin, puis :


php artisan migrate --seed
php artisan storage:link
php artisan serve


L'API tourne sur http://localhost:8000.

### Frontend


cd frontend
npm install
npm run dev


L'application est disponible sur http://localhost:3000. Utiliser localhost (et non 127.0.0.1) pour que les cookies fonctionnent.

## Comptes de démonstration

| Rôle | E-mail | Page d'accueil |
|------|--------|----------------|
| Administrateur | admin@restaurant.com | /admin |
| Cuisinier | cook@restaurant.com | /kitchen |
| Client | client@restaurant.com | /menu |

Les mots de passe sont définis dans backend/database/seeders/UserSeeder.php.

## Architecture

- backend/routes/api.php : routes de l'API (publiques, connectées, réservées à l'admin via le middleware role:admin).
- backend/app/Http/Controllers/Api : Auth, Category, Dish, Order, Stats, User.
- frontend/src/app : pages (login, menu, orders, kitchen, admin/*).
- frontend/src/components/AuthGuard.tsx : protection des pages par rôle et déconnexion.
- frontend/src/lib/axios.ts : client HTTP (cookies, CSRF, session expirée).