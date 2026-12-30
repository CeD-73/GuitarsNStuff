# CLAUDE.md – GuitarsNStuff

Application web pour gérer mon matériel de guitariste et bassiste.
Le cadrage est dans `docs/PRD.md`, les idées reportées dans `docs/BACKLOG.md`, l'avancement dans `docs/AVANCEMENT.md`.

## Stack (ne pas changer sans accord de l'utilisateur)
- Front : HTML, CSS et JavaScript, sans framework.
- Back : Supabase (compte, base de données, photos). Projet « GuitarsNStuff », région Paris.
- Hébergement : Netlify, relié à la branche `main`.
- Coût visé : 0 €.

## Périmètre
- Rien hors `docs/PRD.md`. Toute idée nouvelle va dans `docs/BACKLOG.md`, avec la mention « hors cadre ».
- V1 : 5 fonctionnalités maximum, listées dans le PRD.

## Façon de travailler
- Plan d'abord, puis une fonctionnalité à la fois.
- Une fonctionnalité = une pull request, avec un lien de preview Netlify.
- Ne jamais modifier `main` directement.
- Expliquer simplement chaque notion technique : l'utilisateur n'a jamais codé.

## Conventions
- Interface en français (V1). Les dates au format JJ/MM/AAAA. Les prix en euros, avec le symbole €.
- Les valeurs et numéros de série sont des données privées : elles ne sortent jamais de l'app ni de la base.

## Secrets
- Aucune clé dans le code ni dans le chat.
- Les clés vont dans `.env` (listé dans `.gitignore`) et dans les variables d'environnement de Netlify.
- Seule la clé publique de Supabase peut figurer côté navigateur.

## Sécurité des données
- Accès à la base réservé au compte connecté (règles Supabase Row Level Security activées sur chaque table).
- Les photos sont stockées dans un espace privé Supabase, pas en accès public.
