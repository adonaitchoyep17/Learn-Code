# Programme du secondaire camerounais — sources et choix

## Sources

- **Principale** : fiches de progression de l'Inspection générale des enseignements du MINESEC, https://www.minesec-ige.com/progression-sheets, sous-système francophone, enseignement général, **session 2026-2027**. Fichiers locaux : `raw/ige/subjects_2026.json` (matières par classe) et `raw/ige/prev/2/<classe>_<matière>.json` (tableau Trimestre / Semaine / Chapitre / Titre).
- **Session précédente** (`raw/ige/subjects_1.json`, `raw/ige/prev/1/`), utilisée seulement pour combler un manque : **1re ABI, Anglais et Informatique TIC**, absents de la liste 2026-2027.
- Pages d'archives MINESEC et Veritas déjà téléchargées dans `raw/` (contexte uniquement).
- Noms des séries : Office du Baccalauréat du Cameroun, https://officedubac.cm/nomenclature-des-examens/ (une consultation).

## Séries (second cycle, enseignement général francophone)

| Série | Signification | Classes |
|---|---|---|
| A | Lettres (A4 : Lettres, Langues vivantes II et Philosophie) | 2nde, 1re, Tle |
| ABI | Lettres bilingues | 2nde, 1re, Tle |
| AC | Art et cinématographie | 2nde, 1re, Tle |
| C | Mathématiques, physique-chimie | 2nde, 1re, Tle |
| D | Mathématiques, Sciences de la vie et de la Terre, éducation à l'environnement | 1re, Tle (pas de 2nde D) |
| E | Mathématiques et techniques | 2nde, 1re, Tle |
| SH | Sciences humaines | 2nde, 1re, Tle |
| TI | Technologie de l'information | 2nde, 1re, Tle |

Examens : BEPC en 3e, Probatoire en 1re, Baccalauréat en Terminale. La page de l'OBC range aussi « SH » sous « Séries Artistiques » avec la mention « Art et cinématographie » ; c'est incohérent avec sa propre ligne « SH : sciences humaines » et avec les matières SH des fiches, donc non retenu.

## Matières du premier cycle

- **Tronc commun** : Français, Anglais, Mathématiques, Histoire, Géographie, ECM, Informatique, Arts, Cultures nationales, Orientation Conseil ; Sciences en 6e et 5e ; PCT et SVTEEHB en 4e et 3e.
- **Optionnelles / variantes** (`optional: true`) : Latin (dès la 6e), Grec et langues vivantes II (Allemand, Espagnol, Italien, Arabe, Chinois, à partir de la 4e), Langues nationales, Économie Sociale et Familiale (6e à 4e), les options de Travail manuel (Artisanat, Production Animale, Production Végétale), et les variantes anglophones des classes bilingues : Citizenship Education, Literature awareness, Manual Labour (Animal Production, Food Crop Production, Handicraft).
- Anglais « bilingue » et Anglais standard partagent le même identifiant de matière et donc la même fiche : une seule entrée Anglais.

## Exclusions

- **Éducation physique et sportive (EPS)**, 6e à 3e : matière non adaptée à des leçons en ligne. Seule exclusion.
- Travail manuel / Manual Labour est conservé mais marqué optionnel.

## Nettoyage appliqué

- Préfixes de numérotation retirés (Chap, Chapitre, Module, Séquence, UA, SF, Thème, I., III., « 4 : »), suffixes « (suite) », « (suite et fin) », « (continued) » retirés, chapitres répétés fusionnés dans l'ordre d'apparition.
- Lignes non pédagogiques retirées : évaluation, activités d'intégration, apprentissage de l'intégration, correction, remédiation, révision, compositions, congés / interruptions / breaks, en-têtes « Modules », « Chapitres », « Titres des leçons ».
- Les leçons de Français intitulées « Activités d'intégration sur… » sont de vraies leçons de production écrite et sont conservées.
- 2nde ABI Informatique TIC : les colonnes sont décalées (dates à la place des chapitres) ; les unités d'apprentissage (UA) servent de chapitres, et chacune devient sa propre leçon faute de détail.
- Quelques chapitres de la source ne contiennent que des séances d'intégration ou d'évaluation (compétences « C.A. » en Sciences, « SYNTHESE » en Analyse filmique 1re AC) : ils sont omis faute de leçon.

## Lacunes

- **2nde TI** : la source ne liste que Anglais, Français, Orientation Conseil et les trois options de Travail manuel, dans les deux sessions. Mathématiques, sciences et informatique de la série TI manquent.
- **2nde E** : ni Physique ni SVTEEHB dans la liste, dans les deux sessions.
- **1re ABI** : Anglais et Informatique TIC repris de la session précédente.
- 7 groupes de leçons placés avant tout intitulé de chapitre dans la fiche source sont rangés sous « Sans chapitre » : Arts 6e et 5e, Français 3e, Français 2nde C, 2nde E et 2nde TI, Outils et métiers du cinéma 2nde AC.
- Certaines fiches placent l'intitulé du chapitre après ses leçons, ou répètent des leçons sous un autre chapitre ; l'ordre et le rattachement de la source sont conservés.
- En 1re D Mathématiques, une cellule cite deux chapitres (« Orthogonalité dans l'espace » et « introduction à la théorie des graphes ») ; seul le premier est gardé, donc les leçons de graphes sont rangées sous Orthogonalité.
- La session précédente liste aussi des matières absentes en 2026-2027 (Arts en 2nde C, 1re C/D, Tle C/D ; Sciences en 1re A ; Genres cinématographiques en 2nde AC). Elles ne sont pas reprises, car ce n'est pas un manque de contenu d'une matière listée.
