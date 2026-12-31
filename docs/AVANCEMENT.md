# Avancement – GuitarsNStuff

## Étape 1 – Décrire le projet (validée le 2026-12-31)

- **Utilisateur :** guitariste et bassiste, possède beaucoup de matériel. Niveau : n'a jamais codé.
- **Problème :** gérer son matériel de musique (guitares, basses, amplis, pédales, cordes, accessoires).
- **Plateforme :** app web (validée).
- **Contraintes :** 3 soirées par semaine, 0 € d'outils en plus de l'abonnement Claude, Samsung Galaxy S25 Ultra.
- **Priorités :** beau, facile à utiliser, gratuit.

## Étape 2 – Cadrer (validée le 2026-12-31)

- Utilisateur unique (moi seul), données sensibles, synchronisation entre téléphone et ordinateur.
- PRD (`App/docs/PRD.md`) et backlog (`App/docs/BACKLOG.md`) écrits et validés.
- V1 : fiches matériel, compte privé et synchronisation, vue d'ensemble, entretiens, export PDF et sauvegarde.
- Stack : HTML, CSS et JavaScript sans framework, Supabase (compte, base, photos), Netlify (hébergement).

## Étape 3 – Connecter les outils (validée le 2026-12-31)

- GitHub : connecté (compte CeD-73, GitHub CLI installé, `gh auth status` OK).
- Netlify : connecté (compte lié à GitHub CeD-73).
- Supabase : connecté, projet « GuitarsNStuff » créé (région Paris, gratuit, statut actif).

## Étape 4 – Git et règles du projet (faite le 2026-12-31)

- Dépôt GitHub : https://github.com/CeD-73/GuitarsNStuff (public depuis le 2026-12-31, pour que Netlify construise les previews sur le forfait gratuit).
- Règles du projet : `App/CLAUDE.md` et `App/.gitignore`.
- Site Netlify : guitarsnstuff.netlify.app, relié au dépôt (branche `main`).

## Étape 5 – Construire (en cours)

- **Phase 1 – Fiches matériel : livrée** (pull request #1, fusionnée dans `main`, testée sur la preview).
- **Phase 2 – Photos des fiches : livrée** (pull request #2, fusionnée dans `main`, testée sur la preview). Photos stockées dans le navigateur, 5 maximum par fiche.
- Phase 3 – Vue d'ensemble (recherche et filtres) : à faire.
- Phase 4 – Entretien (cordes, dernier entretien, alerte) : à faire.
- Phase 5 – Export PDF et sauvegarde : à faire.
- Phase 6 – Compte privé et synchronisation (Supabase) : à faire. Les données saisies avant devront être transférées.

## Étape 6 – Mettre en ligne

- À faire après les phases de l'étape 5.
