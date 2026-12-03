---
title: "FRESH Fire Studio et WS4"
subtitle: "Un banc d'essai ouvert pour la propagation, la lutte et la planification des incendies de forêt"
author: "UBC FRESH Lab — Faculty of Forestry & Environmental Stewardship"
date: "Décembre 2026"
lang: fr
---

**Destinataire :** SOPFEU (Société de protection des forêts contre le feu) — Service de l'innovation scientifique et technologique

**Objet :** Note d'introduction et pistes de collaboration

**Version :** 1.0 — document de travail

## En bref

- **La plateforme.** FRESH Fire Studio est une plateforme publique de reconstitution 3D déterministe de feux de forêt canadiens. Elle est alimentée par WS4, le modèle de paysage forestier spatialement explicite du UBC FRESH Lab, et par le noyau de comportement du feu FBP : Rothermel pour le feu de surface, Van Wagner pour la couronne, les indices forêt-météo (FWI) et une propagation Huygens sur grille.
- **Ce qui est démontré.** Le noyau reproduit les cas standard Rothermel/Anderson et FBP/cffdrs. Six feux publics sont reconstitués en 3D. Un module de lutte explore déjà les lignes d'arrêt, les largages, les cycles d'aéronefs, la persistance de l'eau et les percées.
- **Ce qui ne l'est pas.** Le module de lutte est un banc d'essai de recherche, pas un outil opérationnel. Il ne prédit pas l'issue d'une intervention réelle et n'est pas calibré pour le Québec.
- **Pourquoi la SOPFEU.** Le Québec apporte des feux, des combustibles, une météo et des opérations qui manquent à nos cas actuels. Un partenariat permettrait de confronter le modèle à des données réelles et de développer un outil utile, ouvert et auditable.
- **Prochaine étape.** Une rencontre technique de 60 à 90 minutes pour choisir un ou deux feux québécois et définir un premier livrable de 4 à 6 mois.

## 1. Le contexte

Les décisions de gestion des incendies sont de plus en plus difficiles : saisons extrêmes, interfaces périurbaines, ressources limitées, changement climatique. Les organisations doivent choisir où intervenir, avec quels moyens et à quel moment, souvent avec des modèles propriétaires ou des outils qui ne permettent pas d'inspecter les hypothèses.

La modélisation du feu existe déjà et elle est mature à plusieurs égards : FBP, FSim, Prometheus, FireSTARR et Cell2Fire, entre autres. Le manque n'est pas un nouveau modèle de propagation. Le manque est une chaîne ouverte et auditable qui va des données publiques ou partenaires à la propagation, aux effets de la lutte, à la planification du paysage et à la communication 3D, avec des résultats reproductibles, des incertitudes explicites et des échecs documentés.

La question de recherche est donc la suivante : dans quelle mesure un tel banc d'essai peut-il aider une organisation comme la SOPFEU à comparer des stratégies de lutte et d'aménagement, sans surestimer ce que la science permet de prédire ?

## 2. La plateforme en cinq couches

| Couche | Ce qu'elle fait | État actuel |
| --- | --- | --- |
| 1. Comportement et propagation | FBP, Rothermel, couronne Van Wagner, FWI, Huygens | Validé sur cas standard ; limites à l'échelle de l'événement |
| 2. Effets de la lutte | Lignes, largages, eau, décroissance, percées | Prototype de recherche |
| 3. Logistique et décision | Déplacements, files, cycles, ressources | Prototype ; optimisation à venir |
| 4. Paysage et planification | WS4, régime de feu, risque, optimisation | Mûr pour la planification forestière ; intégration du feu à venir |
| 5. Visualisation et communication | Reconstitution 3D, périmètre observé vs modélisé | Public ; outil de communication, pas de prédiction |

### 2.1 Comportement et propagation

Le noyau FBP (Système canadien de prédiction du comportement des feux de forêt) implémente le feu de surface Rothermel, le feu de couronne Van Wagner, les indices forêt-météo (FWI) et une propagation Huygens sur grille. Chaque cellule est évaluée à partir du combustible, de la météo, de la pente et de l'aspect ; le front est l'enveloppe des temps d'arrivée. Le modèle est déterministe et reproductible.

Le noyau a été validé contre les cas standard Rothermel/Anderson et FBP/cffdrs, puis comparé à des feux observés, dont Dogrib 2001. Les comparaisons d'événements restent modestes, avec un IoU de l'ordre de 0,2 sur Dogrib, ce qui est cohérent avec l'état de l'art publié. Nous ne présentons pas un IoU élevé comme preuve de compétence opérationnelle.

### 2.2 Effets de la lutte

Le module de lutte représente des événements temporels : lignes d'arrêt construites, tenues, percées ou abandonnées ; largages d'eau ou de retardant avec géométrie, profondeur, pénétration de la canopée et décroissance ; cycles d'aéronefs ; files d'attente ; profondeur requise ; et effets locaux sur le taux de propagation.

Les paramètres d'effet proviennent de la littérature : Wheatley (2024) pour les réductions de taux de propagation, d'intensité et les temps de tenue ; McFayden et al. (2023) pour les contours de largage, l'empilement et les critères de percée ; Van Wagner et Taylor (2022) pour les profondeurs d'eau théoriques. Ces paramètres sont traités comme des plages d'incertitude, pas comme des constantes.

### 2.3 Logistique et décision

Un prototype déterministe de répartition et d'affectation existe déjà : il calcule les déplacements, les temps de service, les fenêtres de disponibilité, les retards et l'utilisation des ressources. La prochaine étape est un moteur à événements discrets avec bases, sources d'eau, ravitaillement, relèves, contraintes de sécurité et incidents concurrents. Ce moteur alimentera l'optimisation des ressources et des tactiques.

### 2.4 Paysage et planification

WS4 (Wood Supply Simulation System) est un modèle de paysage forestier spatialement explicite : les fragments sont les unités de décision, les blocs sont agrégés à l'exécution, et l'adjacence, la structure spatiale des peuplements et l'accès routier sont pris en compte dans la simulation et l'optimisation. Il possède un moteur d'optimisation mûr pour les calendriers de récolte et les cibles spatiales, avec réévaluation exacte ; l'accélération GPU fait partie de l'architecture de recherche Fresh Solutions.

Le feu y entre comme source d'événements et de risque. L'optimisation intégrant le feu (« fire-aware ») n'est pas encore supportée : dans le scénario de territoire actuel, l'objectif reste la récolte, et une répétition sans le feu donne le même calendrier. C'est une frontière que nous documentons explicitement, et non une capacité que nous revendiquons.

### 2.5 Visualisation et communication

FRESH Fire Studio ajoute une couche 3D : paysage, combustibles, terrain, arbres synthétiques, flammes, fumée, états des arbres et comparaison entre périmètre observé et périmètre modélisé. La reconstitution est déterministe et peut être scrutée, mise en pause et comparée.

![Reconstitution 3D d'un paysage pilote VRI en Colombie-Britannique. La couche d'arbres est synthétique ; les couleurs distinguent les états des arbres (vivants, brûlés, consumés).](assets/vri-pilot.jpg){width=75%}

La couche d'arbres est synthétique et la reconstitution n'est pas une prédiction opérationnelle. C'est un outil de communication et d'inspection, utile pour expliquer un scénario, un résultat ou une limite.

## 3. Ce que nous avons déjà démontré

### 3.1 Validation du noyau

Les cas standard passent : Rothermel/Anderson, FBP/cffdrs, couronne Van Wagner et ellipse de croissance. La comparaison avec Dogrib est un test d'événement distinct. Ces tests sont nécessaires mais ne suffisent pas à valider un paysage. Les comparaisons d'événements restent dans l'enveloppe publiée, avec des biais de superficie et de périmètre importants.

### 3.2 Le cas 2003_526

Le cas 2003_526 est un feu de 520 ha observé. En brûlage libre, le modèle remplit le bassin combustible et atteint 5 325 ha. C'est un résultat négatif important : le modèle ne contient pas le feu, parce que la lutte n'est pas dans le noyau. C'est précisément le problème que le module de lutte cherche à représenter.

Une mission réaliste de 21 sorties et 126 000 L ne change pas la superficie finale : elle reste à 5 325 ha. La ligne est trop courte, trop mince ou mal placée ; les flancs restent ouverts ; l'eau s'évapore. Une barrière de contrôle synthétique de 20 cellules, maintenue en permanence, réduit la superficie à 3 575 ha. Le message est clair : lorsque la géométrie est suffisante, le module d'effet répond ; lorsque la géométrie ne l'est pas, le résultat est un échec de placement, pas un échec du noyau.

Un scénario à 12 aéronefs et 228 sorties mouille entièrement la ligne avant l'arrivée, mais l'eau n'est efficace que pendant 17 à 18 minutes ; toutes les cellules cèdent après expiration. Pour maintenir une ligne par réhumectage, les bornes inférieures des cas réussis vont de 54 à 65 aéronefs, avec un approvisionnement continu parfait. Ce sont des résultats diagnostiques, pas des plans opérationnels, mais ils montrent le type de question que le banc d'essai peut éclairer.

### 3.3 Optimisation

Le moteur WS4 optimise déjà des calendriers de récolte à grande échelle, avec des centaines de milliers de blocs, des contraintes spatiales, des cibles et une réévaluation exacte. Dans le scénario de territoire, le feu est une source d'événements, mais l'objectif reste la récolte.

La frontière actuelle est donc nette : nous savons optimiser le paysage, pas encore la lutte. La prochaine étape consiste à mettre les décisions de lutte dans la boucle d'optimisation, avec des objectifs explicites et des contraintes opérationnelles.

## 4. La simulation et l'optimisation de la lutte

Le programme de développement se divise en trois étapes.

| Étape | Contenu | État |
| --- | --- | --- |
| 1. Contrat et effets | Scénarios, lignes, largages, eau, décroissance, percées | Prototype |
| 2. Logistique | Bases, sources d'eau, cycles, files, ravitaillement, relèves, sécurité | En développement |
| 3. Optimisation | Ressources, moment, placement, flotte, horizon glissant, visualisation 3D | À construire |

L'optimisation visera des objectifs explicites et multiples : superficie brûlée à un horizon donné, temps de maîtrise (containment), volume d'eau ou de retardant, risque résiduel, coût et respect des contraintes de sécurité. Les résultats seront des scénarios comparés sous incertitude, pas un « optimum » unique.

L'architecture d'optimisation est celle de WS4 et de Fresh Solutions : état compilé, évaluateur exact, recherche hybride CPU/GPU et réévaluation exacte de chaque solution. Elle a été démontrée sur des problèmes de grande taille. Nous voulons l'appliquer à la logistique de lutte, où les décisions sont séquentielles, spatiales et soumises à des ressources limitées.

## 5. Pourquoi la SOPFEU, pourquoi maintenant

Le Québec n'est pas la Colombie-Britannique. Les combustibles, la météo, la topographie, les pratiques de lutte, la flotte et les contraintes opérationnelles diffèrent. Nos cas actuels sont canadiens, mais ils ne sont pas québécois.

Un partenariat avec la SOPFEU apporterait :

- des feux de référence et des données opérationnelles ;
- une expertise sur les tactiques, les ressources et les décisions ;
- un terrain d'essai pour la calibration et la validation ;
- des questions de recherche pertinentes et un ancrage terrain.

En retour, la SOPFEU obtiendrait :

- un banc d'essai indépendant et ouvert pour comparer des scénarios ;
- un outil de formation et de retour d'expérience ;
- une capacité d'analyse de la logistique et des ressources ;
- un levier pour des subventions et des collaborations ;
- aucune dépendance à un fournisseur propriétaire.

## 6. Quatre pistes de collaboration

| Piste | Question | Premier livrable | Horizon |
| --- | --- | --- | --- |
| A. Benchmark québécois | Le modèle reproduit-il adéquatement deux ou trois feux du Québec ? | Rapport de benchmark et reconstitution 3D | 4 à 6 mois |
| B. Logistique de lutte | Quelles ressources, quels délais et quels placements contiennent un feu ? | Simulateur de scénarios et prototype d'optimisation | 6 à 12 mois |
| C. Formation et communication | La reconstitution 3D peut-elle appuyer les retours d'expérience et les briefings ? | Module de reconstitution et atelier | 3 à 6 mois |
| D. Paysage et traitements | Où traiter le combustible pour réduire le risque à l'échelle du paysage ? | Analyse de scénarios de traitements | 12 à 18 mois |

### A. Benchmark québécois

Nous proposons de choisir deux ou trois feux récents, représentatifs de conditions et de tailles différentes, et de les reconstituer avec les données disponibles : périmètres, ignition, météo, combustible, terrain et, si possible, actions de lutte. Une partie du travail consistera à adapter les règles de conversion des données écoforestières québécoises vers les types de combustible FBP, et à vérifier la sensibilité des résultats à ces règles. L'objectif n'est pas de « gagner » un concours d'IoU, mais de comprendre les biais, les sensibilités et les conditions dans lesquelles le modèle est utile.

### B. Logistique de lutte

C'est la piste la plus directement liée à la prochaine étape de développement. Il s'agit d'encoder les ressources, les bases, les sources d'eau, les cycles, les règles de sécurité et les priorités de la SOPFEU dans un scénario, puis de simuler et d'optimiser des choix de déploiement. Les questions typiques : combien d'aéronefs, à quel moment, sur quel segment, avec quelle rotation, et avec quel niveau de confiance ?

### C. Formation et communication

La reconstitution 3D peut servir à expliquer un feu, un scénario ou une décision. Elle peut aussi appuyer des retours d'expérience et des briefings auprès de partenaires ou de communautés. La condition est de distinguer clairement ce qui est observé, ce qui est simulé et ce qui est illustratif.

### D. Paysage et traitements

À plus long terme, le banc d'essai peut relier la lutte à la planification du paysage : traitements de combustible, coupures de combustible, accès, risque résiduel. Cette piste rejoint la capacité actuelle de WS4 en optimisation spatiale et la calibration du régime de feu.

## 7. Données, gouvernance et propriété

Notre politique par défaut est simple :

- données publiques seulement dans les dépôts publics ;
- données partenaires dans une instance privée, sous convention de partage ;
- aucun transfert de données brutes sans accord écrit ;
- validation des résultats par le partenaire avant toute publication ;
- reconnaissance et co-signature selon les règles du laboratoire.

Les données peuvent rester chez la SOPFEU ou être hébergées à UBC, dans un environnement cloisonné. Les documents sensibles ne sont pas publiés. Les questions autochtones et les données de territoires sont traitées selon les principes de consentement libre, préalable et éclairé, et avec les communautés concernées.

Le code est ouvert, mais cela ne signifie pas que les données le sont. La séparation entre code public, données partenaires et résultats publiés est explicite dans notre façon de travailler.

Pour un premier pilote, les données les plus utiles seraient :

- les périmètres observés et leur progression temporelle ;
- le point et l'heure d'ignition ;
- la météo horaire ou journalière ;
- la carte écoforestière et les types de combustible ;
- le modèle numérique de terrain ;
- le journal des ressources et des actions (type, heure, position, volume) ;
- les heures de maîtrise et la localisation des lignes.

Les données manquantes peuvent être remplacées par des valeurs publiques ou des scénarios, mais la qualité du benchmark en dépend.

## 8. Prochaines étapes

Nous proposons la séquence suivante :

1. Une rencontre technique de 60 à 90 minutes, avec le Service de l'innovation scientifique et technologique et, si pertinent, les opérations.
2. Le choix d'un ou deux feux québécois et un audit rapide des données disponibles.
3. La définition d'un pilote de 4 à 6 mois, avec livrables, responsabilités et critères de réussite.
4. Une convention de partage de données et, si l'adéquation est bonne, une demande de subvention conjointe.

Quelques questions à discuter dès la première rencontre :

- Quels feux sont les plus représentatifs pour la SOPFEU ?
- Quelles données sont disponibles, à quel niveau de détail et sous quelles conditions ?
- Quel problème décisionnel prioriser : attaque initiale, soutien aérien, gestion de la flotte, formation ?
- Quel niveau de fidélité et quel horizon de décision sont utiles ?
- Qui sont les experts métier qui pourraient valider les scénarios ?

## Annexe A — Ce que le système ne fait pas

- Ce n'est pas un système de prédiction opérationnelle en temps réel.
- Ce n'est pas un modèle validé de l'efficacité de la lutte au Québec.
- Ce n'est pas un remplacement du jugement professionnel de la SOPFEU.
- Ce n'est pas un modèle couplé feu-atmosphère.
- Le transport de brandons et la projection de brandons (spotting) sont des approximations de criblage, désactivées par défaut.
- La couche d'arbres est synthétique ; elle ne représente pas un inventaire mesuré.
- Les pertes de structures, l'évacuation et les impacts sur la santé sont des couches adjacentes, pas des sorties du modèle de lutte.
- L'optimisation intégrant le feu et l'optimisation de la logistique de lutte sont des directions de recherche, pas des produits livrés.

## Annexe B — Références et liens

**Liens**

- FRESH Fire Studio : <https://ubc-fresh.github.io/fresh-fire-studio/>
- Pilote VRI (paysage réel, arbres synthétiques) : <https://ubc-fresh.github.io/fresh-fire-studio/pilot-vri.html>
- Étude de cas sur la lutte : <https://ubc-fresh.github.io/fresh-fire-studio/static/p179-case-study.pdf>
- Visualisation diagnostique de la lutte : <https://ubc-fresh.github.io/fresh-fire-studio/suppression/>
- Code du studio : <https://github.com/UBC-FRESH/fresh-fire-studio>
- Code de WS4 : <https://github.com/UBC-FRESH/ws4>

**Références principales**

- Forestry Canada Fire Danger Group. 1992. *Development and structure of the Canadian Forest Fire Behavior Prediction System*. Information Report ST-X-3.
- Rothermel, R.C. 1972. *A mathematical model for predicting fire spread in wildland fuels*. USDA Forest Service Research Paper INT-115.
- Van Wagner, C.E. 1977. Conditions for the start and spread of crown fire. *Canadian Journal of Forest Research* 7: 23–34.
- Van Wagner, C.E., et Taylor, S.W. 2022. *Theoretical Amounts of Water to Put Out Forest Fires*. Canadian Forest Service Information Report BC-X-458.
- Wheatley, M.J. 2024. *Forest Fire Suppression Effectiveness in the Canadian Boreal Forest*. PhD thesis, University of Toronto.
- McFayden, C.B., Wotton, B.M., Robinson, J.W., et al. 2023. *Reference Guide to the Drop Effectiveness of Skimmer and Rotary Wing Airtankers*. Canadian Forest Service Information Report GLC-X-35.
- Martell, D.L. 1982. A review of operational research studies in forest fire management. *Canadian Journal of Forest Research* 12: 119–140.
- Podur, J.J., et Martell, D.L. 2007. A simulation model of the growth and suppression of large forest fires in Ontario. *International Journal of Wildland Fire* 16: 285–294.

**Contact**

Gregory Paradis, P.Eng., PhD — UBC FRESH Lab  
<gregory.paradis@ubc.ca>
