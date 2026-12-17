# Spécification — Gestionnaire de tâches

## Objectif

Offrir une page unique pour capturer des tâches du quotidien, les classer par priorité et suivre ce qui reste à faire, sans installation ni backend.

## Utilisateur

Une personne qui ouvre la page dans son navigateur et veut une liste personnelle, persistante sur cet appareil.

## Exigences fonctionnelles

1. Créer une tâche avec un titre (1 à 140 caractères) et une priorité : haute, normale ou basse.
2. Afficher les tâches de la plus récente à la plus ancienne, avec la date de création.
3. Basculer une tâche entre « à faire » et « terminée ».
4. Modifier le titre d’une tâche existante. Un titre vide annule la modification.
5. Supprimer une tâche, et supprimer en une action toutes les tâches terminées.
6. Filtrer la liste : toutes, à faire, terminées.
7. Rechercher par fragment de titre, sans tenir compte de la casse.
8. Afficher le nombre de tâches par filtre et une barre de progression.
9. Réafficher la même liste au rechargement, via le stockage local du navigateur.
10. Au premier lancement, proposer trois tâches d’exemple.

## Modèle

Chaque tâche contient :

- `id` : identifiant unique
- `title` : texte
- `priority` : `high`, `normal` ou `low`
- `done` : booléen
- `createdAt` : date ISO

## Exigences non fonctionnelles

- Pages statiques, déployables sur GitHub Pages.
- Interface en français, utilisable au clavier et lisible sur mobile.
- Aucune donnée envoyée à un serveur.
- Les titres sont affichés comme du texte, pas comme du HTML.

## Hors périmètre

Comptes, partage, dates d’échéance, pièces jointes, synchronisation multi-appareils.
