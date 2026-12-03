---
title: "FRESH Fire Studio × SOPFEU"
subtitle: "Un banc d'essai ouvert pour la propagation, la lutte et la planification des incendies de forêt"
author: "UBC FRESH Lab — Faculty of Forestry & Environmental Stewardship"
date: "Décembre 2026"
lang: fr
fontsize: 10pt
---

**Fiche de présentation — Service de l'innovation scientifique et technologique**

## Ce que c'est

FRESH Fire Studio est une plateforme publique de reconstitution 3D déterministe de feux de forêt canadiens. Elle est alimentée par WS4, le modèle de paysage forestier spatialement explicite du UBC FRESH Lab. Le noyau de comportement du feu est le Système canadien de prédiction du comportement des feux de forêt (FBP) : Rothermel pour le feu de surface, Van Wagner pour la couronne, les indices forêt-météo (FWI) et une propagation Huygens sur grille, avec combustible, terrain et météo réels.

## Ce qui est déjà en place

- Six feux de référence publics, dont Dogrib 2001, Hay River 2023 et plusieurs feux du CFSDS.
- Un noyau validé contre les cas standard Rothermel/Anderson et FBP/cffdrs, puis comparé à des feux observés.
- Un module de lutte avec lignes d'arrêt, largages, cycles d'aéronefs, délais, profondeur d'eau, percées et incertitude.
- Un moteur d'optimisation pour la planification spatiale des forêts, avec réévaluation exacte ; une architecture accélérée par GPU est développée dans Fresh Solutions.
- Une reconstitution 3D déterministe : chaque scénario peut être relancé, inspecté et comparé.

## Ce qui est en développement

- La simulation de la logistique de lutte : répartition et affectation des ressources, files d'attente, bases, ravitaillement, relèves et contraintes de sécurité.
- L'optimisation des ressources et des tactiques : où, quand et avec quoi intervenir, à quelle échelle.
- L'intégration des animations de lutte (aéronefs, équipes, lignes, pompage) dans le même paysage 3D.

## Ce que nous ne revendiquons pas

- Ce n'est pas un système de prédiction opérationnelle.
- Ce n'est pas un modèle validé de l'efficacité de la lutte au Québec.
- La couche d'arbres est synthétique ; la reconstitution 3D est une visualisation, pas un inventaire.
- L'optimisation intégrant le feu est une direction de recherche, pas un produit livré.

## Pourquoi la SOPFEU

Le Québec offre des feux, des combustibles, une météo et des opérations de lutte qui manquent à nos cas actuels. Un partenariat permettrait de confronter le modèle à des données opérationnelles, de calibrer les scénarios québécois et de développer un outil réellement utile à la SOPFEU — sans boîte noire propriétaire.

## Trois pistes concrètes

1. **Benchmark québécois** — reconstituer deux ou trois feux récents avec les données de la SOPFEU et comparer les périmètres, les délais et les décisions.
2. **Logistique de lutte** — encoder les ressources, bases, cycles et règles de la SOPFEU dans un scénario, puis tester des hypothèses de déploiement.
3. **Formation et communication** — utiliser la reconstitution 3D pour des retours d'expérience, des briefings et la mobilisation des communautés.

## Prochaine étape

Une rencontre technique de 60 à 90 minutes avec le Service de l'innovation scientifique et technologique, pour choisir un cas québécois et définir un premier livrable de 4 à 6 mois.

---

**Studio :** <https://ubc-fresh.github.io/fresh-fire-studio/> · **Code :** <https://github.com/UBC-FRESH/fresh-fire-studio> · <https://github.com/UBC-FRESH/ws4> · **Contact :** Gregory Paradis, UBC FRESH Lab — <gregory.paradis@ubc.ca>

*Cette fiche est autonome. La note d'introduction complète fournit les détails scientifiques, les limites et les modalités de collaboration.*
