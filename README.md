# Les Doubles · Noël | Qui suis-je ? · Le traître · Décollage

Une TV pour le canal des doubles, un téléphone pour piloter, un téléphone par joueur. Deux personnes prêtes suffisent. Aucun compte invité. Les amis peuvent suggérer un trait en privé, le joueur décide de l’accepter ou de le refuser. Le ton est taquin et bienveillant. Le traître reçoit une mission cachée. Les masques servent uniquement au jeu de reconnaissance.

## Installer sans terminal

1. **Supabase.** Ouvre le [tableau de bord](https://supabase.com/dashboard). Choisis un projet que tu administres. Le jeu crée un schéma doubles_private et trois fonctions ld_*. Il ne modifie aucune table des autres applications. Un projet séparé limite toutefois l’accès de la clé serveur à ce seul jeu.
2. Va dans **SQL Editor → New query**. Copie tout le contenu de schema.sql, puis **Run**. Vérifie que le projet est actif et que la Data API expose public. N’expose jamais doubles_private.
3. **Vercel et GitHub.** Dans [Vercel](https://vercel.com/new), importe le dépôt GitHub KamilaKare/les-doubles avec **Import Git Repository**. Si le projet Vercel existe déjà, utilise **Settings → Git → Connect Git Repository** sur ce projet. Conserve la racine du dépôt et la branche de production main. Le fichier vercel.json définit le build et la sortie public. Ne choisis pas public comme racine.
4. Dans **Settings → Environment Variables**, ajoute les quatre variables ci-dessous pour **Production**. Les deux premières doivent correspondre au même projet Supabase.
5. Clique sur **Deploy** pour le premier import. Pour les changements suivants de variables, ouvre **Deployments → dernier déploiement → … → Redeploy** après toute modification des variables. Attends **Ready**. Dans **Resources**, vérifie que la fonction /api/game existe. Si la page est statique ou renvoie 404, vérifie que le build lit vercel.json à la racine, que le framework est Other et que la sortie est public. Un GET sur /api/game doit répondre en JSON que POST est attendu.
6. Dans **Settings → Domains**, copie le domaine de production. Vérifie en navigation privée que la page de jeu s’affiche sans authentification Vercel. Ouvre cette adresse sur ton PC et ton téléphone. N’utilise pas une URL temporaire de déploiement protégé.

| Variable Vercel | Valeur |
| --- | --- |
| SUPABASE_URL | URL HTTPS du projet Supabase, finissant par .supabase.co |
| SUPABASE_SECRET_KEY | Secret Key serveur du même projet, depuis Project Settings → API Keys |
| ADMIN_KEY | Nouveau secret aléatoire privé d’au moins 24 caractères, idéalement 32 ou plus, créé avec un gestionnaire de mots de passe |
| OPENAI_API_KEY | Clé API personnelle créée sur [OpenAI Platform](https://platform.openai.com/api-keys), avec crédits API et accès au modèle et à la modération. Sans cette clé, le jeu emploie des répliques locales. |

Ne communique jamais les clés aux invités. Utilise une clé API personnelle. L’application n’a besoin d’aucune clé Supabase publique. Seule la clé organisateur est saisie sur le domaine de production, en HTTPS, avant projection. L’accès hôte reste sur cet appareil.

**Options facultatives** · PUBLIC_ORIGIN permet d’imposer l’adresse du QR code, par exemple https://mon-domaine.vercel.app sans barre finale. Par défaut, le site utilise VERCEL_PROJECT_PRODUCTION_URL si disponible, sinon l’adresse ouverte. OPENAI_MODEL vaut gpt-4.1-mini par défaut. Utilise un modèle compatible Chat Completions, temperature et max_completion_tokens. MAX_AI_TURNS limite les tours IA réservés par salon, 1 000 par défaut et 1 000 maximum. Une réservation peut déclencher un appel de génération et un appel de modération. Les tours annulés ou défaillants restent comptés. Ce plafond ne fixe aucun montant en euros.

## Répéter avant l’arrivée des amis

- **Sans installation.** Ouvre le fichier séparé Les-Doubles-Demo.html dans Chrome ou Edge sur le PC. C’est une mini-partie solo scénarisée, indépendante de l’application en réseau. Si un aperçu bloque les boutons, télécharge le fichier puis ouvre-le dans le navigateur.
- **Sur le site déployé.** Clique sur Organiser, saisis ADMIN_KEY puis Répétition. Les huit doubles sont fictifs et utilisent un répertoire de répliques locales. Clique sur Ouvrir la TV. Si le navigateur bloque le nouvel onglet, autorise-le pour ce site. Lance Bali et vérifie le son, la visibilité et la pause. Pour tester un vrai vote dans ce salon, rejoins-le avec un pseudo inédit et crée ton double avant de lancer la scène. Les figurants ne votent pas.
- **Vrai test de connexion IA.** Crée un salon normal. Fais rejoindre deux navigateurs distincts, par exemple ton téléphone et une fenêtre privée sur PC. Fais valider deux portraits. Lance quatre répliques à 2 secondes. Vérifie que la console indique IA et aucune réponse de secours. Si toutes les lignes passent en secours, vérifie la clé API personnelle, les crédits, le modèle et les droits de modération. Le compteur indique des tentatives, pas des succès. Teste le QR code avec le téléphone sur le réseau mobile.
- Supprime le salon de test depuis Accès et fin de partie. Crée un salon normal pour les invités.

## Déroulement conseillé pour huit joueurs

1. Sur le PC, avant de projeter, ouvre **Organiser → Créer le salon** avec ta clé. Note le code de six caractères. Clique sur **Ouvrir la TV** puis **Plein écran**. Active le son si souhaité. Projette seulement la fenêtre TV et coupe les notifications du PC.
2. Sur ton téléphone, ouvre le domaine, choisis **Organiser**, saisis la clé et le code du salon, puis **Reprendre avec la même clé**. Pour créer Alex IA, utilise **Jouer aussi**, qui ouvre un autre onglet. La console reste accessible.
3. Les invités scannent le QR ou saisissent le code sur la page publique. Ils choisissent un pseudo et un avatar, répondent aux neuf questions de personnalité plus une limite de conversation et valident leur portrait. Le portrait est calculé par le serveur à partir des réponses, sans appel au modèle. Le modèle joue chaque personnage au moment des échanges.
4. Laisse une minute pour suggérer un trait à un ami. Les suggestions sont signées et visibles de leur destinataire uniquement dans l’interface. Seules celles acceptées influencent les répliques. Utilisez des anecdotes dont tout le monde peut rire. Ne saisissez ni données sensibles ni secrets. Les expressions peuvent ressortir en public.
5. Quand les doubles sont prêts, choisis **Découverte → Bloqués à Bali**, 20 à 24 répliques, 6 à 8 secondes de lecture. Le temps de génération s’ajoute à chaque pause. Les entrées ferment automatiquement. Les téléphones servent aux réactions, aux trois instructions privées et au joker humain. Un joker propose une phrase à la prochaine prise de parole disponible. La modération peut la remplacer. Évite les interventions au dernier tour.
6. Tu peux mettre en pause, masquer un message, arrêter ou introduire un événement. « Idée surprise » ne publie rien avant validation. Les événements et prénoms sont visibles par tous. La modération automatique des dialogues IA ne remplace pas la vigilance de l’hôte. Le mode local n’a aucune modération IA.
7. À l’entracte, choisis **Incognito** et un autre scénario, par exemple Noël catastrophe. Prévois au moins deux tours par invité. Le serveur redistribue les masques et cache la correspondance jusqu’au dépouillement. Oreillette et joker sont coupés dans cette phase. Ne mentionne pas les vrais prénoms dans le scénario ou les événements.
8. À la fin de la scène, chacun associe un prénom distinct à chaque masque, y compris le sien. Un seul bulletin par appareil inscrit. La TV laisse la conversation accessible. Lorsque tous ont voté, clique sur **Dévoiler les identités**. Le score vaut 100 points par autre double reconnu, zéro pour soi. Huit joueurs donnent 700 points possibles par joueur.
9. Rouvre le salon pour accueillir les retardataires ou relance directement une scène. Les portraits validés restent disponibles. Le chat et les votes sont remis à zéro à la scène suivante. Utilise **Supprimer cette partie** en fin de soirée pour effacer les données du salon.

## En cas d’incident

- Téléphone verrouillé ou hors ligne, l’agent reste actif. La présence est approximative sur 40 secondes. Utilise le même navigateur et le même appareil pour retrouver ton double. Un autre navigateur ne peut pas récupérer la session par simple prénom. Dans le salon, l’hôte peut retirer une ancienne inscription puis faire rejoindre à nouveau la personne.
- Télévision fermée, la console peut prendre le relais. Si la TV et la console sont toutes deux en arrière-plan, le dialogue attend. Rouvre l’une des deux. En cas d’appel interrompu, un verrou expire en 35 secondes. Rafraîchis avant de relancer une action dont le succès est incertain.
- Connexion instable, la synchronisation se fait par requêtes courtes toutes les 2 à 4 secondes. Il n’y a pas de serveur WebSocket à configurer. Un effet peut prendre quelques secondes. L’écran et les téléphones doivent avoir Internet. En cas de panne réseau générale, la démo autonome fonctionne sur PC.
- Aucun plafond arbitraire à huit. L’état d’un salon est stocké en un document JSONB. Ce choix convient à une soirée privée, sans garantie de charge pour un grand événement. Les personnes ayant le code peuvent entrer tant que le salon est ouvert. Ferme les entrées si le lien a circulé. À partir de quinze personnes, allonge la scène.
- L’accès expire 24 heures après création. Les données expirées sont purgées au prochain accès déclenchant la limitation (création, connexion, inscription ou action d’un joueur). Pour une purge régulière même sans trafic, active l’intégration Cron de Supabase puis exécute purge.sql. Le nettoyage a lieu toutes les dix minutes. Le bouton de suppression agit immédiatement sur les tables actives. Les politiques de sauvegarde et de conservation des prestataires sont distinctes.
- Supabase contient les réponses en clair dans un schéma privé. Les propriétaires de la base y ont accès. Le serveur transmet à OpenAI le profil utile du double, ses limites, ses suggestions acceptées, son instruction et le contexte récent, puis le texte à modérer. La génération demande store:false.  Les journaux applicatifs ne contiennent ni clés ni réponses. Préviens les participants de ce fonctionnement.

## Vérification technique facultative

Avec Node 24, depuis le dossier décompressé, exécute node tests/game.js. Il utilise un faux service IA et une base mémoire. Pour une répétition sur un ordinateur seul, node local.js donne une adresse de boucle locale et une clé temporaire. Cette adresse locale ne permet pas de joindre la partie depuis un téléphone. La base mémoire disparaît à l’arrêt. Aucune installation npm nécessaire.

Les tests de livraison couvrent un parcours à deux participants dans Chromium, une base PostgreSQL 16 locale derrière une passerelle de test et des appels IA simulés. La configuration réelle Vercel, Supabase et OpenAI reste à valider sur ton compte. Les autres manches sont hors du périmètre de cette livraison.


## Publication continue et limites des messages

Les changements validés sur main déclenchent un déploiement dès que Vercel est relié au dépôt. Conserver les secrets dans Vercel, hors Git et hors des aperçus publics. Les tests de npm test sont hors ligne. Les migrations SQL restent une opération distincte dans Supabase.

Chaque tour utilise uniquement le portrait du double actif, le scénario, jusqu’à trois événements récents, un maximum de vingt pseudonymes comme repères et les dix derniers messages au plus. Les autres doubles continuent à participer. Le JSON variable est limité à 6 000 octets UTF-8. Les instructions système fixes s’ajoutent à ce budget. L’historique le plus ancien est retiré en premier. La génération est plafonnée à 120 tokens, la réplique affichée à 32 mots et 250 caractères. Les messages ne sont pas tous renvoyés au modèle à chaque tour.

## Manche 2 · Le traître de Noël

Dans la console, sélectionne **2 · Le traître de Noël** avec au moins trois doubles prêts. Le salon et les portraits sont conservés. Choisis une enquête, ou écris un méfait commis à minuit par un seul double. Le serveur tire le coupable au sort à chaque lancement. Même son propriétaire enquête. Les jokers et l’oreillette sont désactivés.

Laisse Répliques vide pour quatre interventions par double en moyenne, ou saisis un total de 4 à 60. À mi-parcours, la photo innocente un tiers des doubles (arrondi inférieur). Un arrêt anticipé affiche aussi cet indice. À la fin, chacun vote une fois, même pour son propre double. Attends les votes avant de dévoiler le traître. Il est démasqué seulement s’il arrive seul en tête. La TV montre les totaux sans identifier les votants. En répétition, les huit figurants ne votent pas. Ajoute des invités pour tester le vote.

Le compteur de la console indique les réservations IA restantes pour tout le salon, toutes manches confondues. Un tour commencé puis annulé ou remplacé par une réplique locale peut être décompté.

## Manche 3 · Mission Noël

Aperçu d’environ 57 secondes sans compte ni IA sur [la page de démonstration](https://les-doubles.vercel.app/?vol=demo). Le fichier public replay.json provient d’un vol fictif local, reproductible avec `node tests/replay.js` (les réglages changent).

1. Ouvre la console, reprends ton salon ou crée-le. Attends trois portraits prêts minimum. Pour tester hors IA, utilise Répétition avec huit figurants.
2. Sur le PC, clique sur **Ouvrir la TV**, projette cet onglet en plein écran. Garde la TV visible et contrôle le salon depuis ton téléphone avec le code et la clé. Sans console ni TV visible, la simulation attend.
3. Depuis le salon, l’entracte ou les résultats, appuie sur **Lancer le décollage**. Tous les doubles prêts au décollage décident en parallèle à chaque tour. Les commandes changent de mains entre les étapes. Les autres postes assurent le soutien. Une page de manuel est détenue par un collègue. Le tableau affiche les réglages partagés. Une fois toutes les pages reçues, toutes les commandes doivent être correctes au même tour. Les équipiers sans commande peuvent refroidir ou stabiliser.
4. Sur les téléphones, chaque joueur a deux messages privés par essai pour son agent en mode IA. Une consigne attend le prochain quart du double. Le SOS confirme un réglage, la réparation rend jusqu’à 30 points de coque, le vote à la majorité absolue des joueurs humains recharge et stabilise. Chaque aide collective fonctionne une fois par essai. Les figurants ne votent pas.
5. Les mauvais ordres endommagent la coque. Une panne aléatoire survient après la montée. Atteins l’orbite en 20 tours avant épuisement de la coque, de l’énergie ou du carburant. Après un échec, utilise Relancer pour reprendre avec le bilan précédent et des réglages neufs, dans la limite de trois essais. Rouvrir le salon termine la mission et garde les portraits.
6. La pause abandonne les ordres en vol. Le budget partagé de 1 000 réservations par salon reste décompté, y compris les tentatives abandonnées. Un essai complet coûte au plus 20 réservations par double hors interruptions. Chaque réservation peut entraîner une génération et une modération. La console signale les décisions locales en cas d’erreur, de répétition ou de budget épuisé. Le pilote de secours suit le tableau partagé. Les récompenses utilisent les commandes correctes, les partages, les erreurs et la durée maximale de réponse (premier ex æquo affiché).

**Rythme radio** — Choisis 4, 5, 7 ou 9 secondes avant le décollage. Les agents décident ensemble, puis chaque message passe seul à l’antenne. L’intervalle est un minimum, auquel peut s’ajouter le rafraîchissement du navigateur. Les essais suivants conservent le réglage. La pause suspend aussi la diffusion. L’aperçu public reste accéléré avec une intervention par tour. En cas d’erreur, vérifie le journal pour comparer l’ordre envoyé à la valeur confirmée.

### Manœuvres du décollage

La TV indique le numéro de la manœuvre en cours. Les agents réunissent les pages, amorcent les circuits, équilibrent la pression et croisent les réglages pour allumer les moteurs. Les attaches nécessitent ensuite un déverrouillage puis une commande croisée. En montée, la direction du vent détermine comment corriger le cap et le roulis sans toucher à la poussée. Une erreur laisse la manœuvre en cours et les dernières valeurs validées restent affichées. Le minimum est de 14 tours sur 20, panne et évasion comprises. À six doubles et cinq secondes par message, compte au moins sept minutes pour le vol parfait, plus le temps de calcul et de rafraîchissement.
