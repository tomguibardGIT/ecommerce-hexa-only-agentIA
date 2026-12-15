# Buy my car pieces

Site e-commerce responsive de pièces automobiles, basé sur les maquettes Desktop et Smartphone du dossier `_docs_/Design`.

## Technologies

- Frontend : React, TypeScript et Vite.
- API : Symfony 7.4, sessions PHP et SQLite.
- Backend organisé en architecture hexagonale, avec des règles métier isolées de Symfony et SQLite.
- Le catalogue de démonstration est initialisé automatiquement dans `backend/var/store.sqlite`.

## Architecture

Le backend suit une dépendance orientée vers le cœur métier :

```text
Presentation/Api -> Application -> Domain
Infrastructure   -> Domain and Application (ports)
```

- `Domain/` contient les modèles, règles métier et interfaces de dépôt.
- `Application/` contient les cas d’usage et les ports nécessaires au cœur.
- `Infrastructure/` implémente les ports avec SQLite, les sessions Symfony et le hachage des mots de passe.
- `Presentation/Api/` adapte les requêtes/réponses HTTP aux cas d’usage.

Pour changer de base de données ou de mécanisme de session, ajouter un adaptateur qui implémente le port correspondant puis modifier son alias dans `backend/config/services.yaml`. Le frontend sépare également les pages, composants partagés, accès API et état du panier/session.

## Lancer le projet

Prérequis : Node.js 20+, PHP 8.2+ avec `pdo_sqlite` et `mbstring`, et Composer.

Dans un premier terminal :

```powershell
cd frontend
npm install
npm run dev
```

Dans un second terminal :

```powershell
cd backend
composer install
php -S 127.0.0.1:8000 -t public public/index.php
```

Ouvrir l’URL affichée par Vite (habituellement `http://localhost:5173`). Vite transmet les requêtes `/api` à Symfony sur le port 8000.

## Fonctionnalités

- Accueil et catalogue responsive avec recherche, filtres, tri et ajout au panier.
- Panier persistant dans le navigateur, modification des quantités et calcul de livraison.
- Création de compte et connexion avec mot de passe haché.
- Création de commandes pour un utilisateur connecté.
- API JSON : `GET /api/products`, `GET /api/categories`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/account` et `POST /api/orders`.

Les prix sont stockés en centimes dans SQLite puis exposés en euros par l’API. Les inscriptions et commandes alimentent les tables utilisateurs, adresses, commandes et lignes de commande.
