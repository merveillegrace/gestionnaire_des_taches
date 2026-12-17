# Gestionnaire de tâches

Mini-application web pour noter, filtrer et suivre une liste de tâches. Elle fonctionne entièrement dans le navigateur : les données restent dans `localStorage`, sans compte ni serveur.

## Fonctions

- Ajouter une tâche avec une priorité (haute, normale, basse)
- Marquer une tâche comme terminée ou à faire
- Modifier le titre (bouton crayon, ou clic sur le titre, puis Entrée)
- Supprimer une tâche, ou effacer toutes les tâches terminées
- Filtrer : toutes, à faire, terminées
- Rechercher dans les titres
- Conserver la liste entre les visites sur le même navigateur

## Lancer en local

Aucun install n’est nécessaire. Ouvrez `index.html` dans un navigateur, ou servez le dossier :

```bash
python -m http.server 8080
```

Puis ouvrez `http://localhost:8080`.

## Publication

Le site statique est prévu pour GitHub Pages, à partir de la branche `main` et du dossier racine (`index.html`, `styles.css`, `app.js`).

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure de la page |
| `styles.css` | Mise en page |
| `app.js` | Liste, filtres et enregistrement local |
| `SPECIFICATION.md` | Spécification courte du projet |

## Limites

Les tâches ne sont pas synchronisées entre appareils. Vider les données du site les efface.
