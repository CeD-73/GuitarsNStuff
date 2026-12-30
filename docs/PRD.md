# PRD – GuitarsNStuff (brouillon, à valider)

## Objectif
Savoir à tout moment ce que je possède, où c'est, dans quel état, et garder sous la main les infos utiles (valeur, numéro de série, réglages, entretien).

## Utilisateurs finaux
- **Moi seul** (guitariste et bassiste, beaucoup de matériel). Problème : retrouver vite une info sur un instrument ou un ampli, préparer une assurance ou une revente, ne rien oublier d'entretien.

## Fonctionnalités V1 (5 maximum)
1. **Fiches matériel** : guitares, basses, amplis, pédales, divers. Champs de base (marque, modèle, année, n° de série, état, valeur, prix d'achat), photos, et un champ « réglages préférés » en texte libre.
2. **Compte privé et synchronisation** : connexion par e-mail, données visibles seulement par moi, identiques sur téléphone et ordinateur.
3. **Vue d'ensemble** : liste avec recherche et filtres (type, état, emplacement).
4. **Entretien** : date du dernier entretien et du dernier changement de cordes, avec une alerte visuelle quand c'est en retard.
5. **Export et sauvegarde** : export PDF de la liste et fichier de sauvegarde pour réimporter.

## Hors cadre (idées repoussées)
- Associer des pédales entre elles et à un ampli ou une guitare (« sons préférés ») : V2, trop lourd pour la V1.
- Champs spécifiques ToneX (ampli simulé) et Mesa Boogie Triaxis (paramètres complets) : V2.
- Version multilingue (français, anglais, espagnol) : V2, la V1 est en français.
- Partage avec d'autres musiciens ou un groupe : hors cadre, données strictement personnelles.
- Estimation automatique de la valeur sur internet : hors cadre, la valeur est saisie à la main.

## V2 (après mise en ligne)
- Sons préférés (pédales + réglages + ampli + guitare).
- Paramètres ToneX et Triaxis.
- Thème clair/foncé et langues, si la V1 ne suffit pas.

## Niveau d'ambition
- Usage : une personne, quelques centaines de fiches au maximum.
- Gravité d'une perte de données : moyenne, d'où la sauvegarde exportable.
- Données sensibles : oui (valeurs, n° de série, photos). Elles doivent rester privées : compte protégé, accès réservé à moi.

## Stack (proposition)
- **Front** : site HTML, CSS et JavaScript, sans framework. Installable sur le téléphone comme une application (écran d'accueil).
- **Back** : Supabase (base de données, connexion par e-mail, stockage des photos). Nécessaire pour la synchronisation.
- **Hébergement** : Netlify (site).
- **Coût mensuel estimé** : 0 € (offres gratuites de Supabase et Netlify). Limites à connaître : Supabase met en pause un projet gratuit après une longue inactivité, et l'espace photos est limité.
- **Alternative plus simple** : pas de synchronisation, données dans le navigateur + export/import à la main. Moins de maintenance, mais une seule source de données par appareil.

## Design
- Style soigné proche des applications Apple : sobre, typographie claire, coins arrondis.
- Thème foncé ou clair (V1 : au moins un des deux, bien fait).
- Références : à mettre dans `Ressources/` si tu en as (captures d'écran, couleurs).
