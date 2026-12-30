# Cap sur 2027 avec Tara

## Pour la soirée

1. Sur le PC, ouvrir [la régie](https://les-doubles.vercel.app/quiz?admin=1), saisir la clé organisateur habituelle et laisser le code vide. Le salon dure 24 h à partir de sa création. En créer un nouveau le soir même.
2. Cliquer sur **Ouvrir la TV** dans le même navigateur. Projeter uniquement cet onglet ou cette fenêtre sur la TV. Cliquer sur **Activer Tara · voix IA** puis **Plein écran**. Tester le son avant de lancer.
3. Chaque invité scanne le QR ou ouvre [le quiz](https://les-doubles.vercel.app/quiz) et saisit les six caractères. Il choisit un pseudo et un avatar. Un navigateur par personne. Utiliser le même navigateur en cas de reconnexion. La pastille verte signale une présence récente.
4. Sur la TV, même en plein écran, cliquer sur **Préparer le quiz**. Le bouton **Afficher le QR code** permet de revoir les inscriptions sans perdre les réglages. On peut aussi préparer la partie dans la régie. Choisir le format, la durée et les thèmes. Commencer par 2 questions + finale pour répéter. Vérifier les inscrits avant de valider. En équipe, il faut au moins six joueurs. Les groupes sont tirés au sort et peuvent être remélangés avant de démarrer.
5. Après validation de la sélection, cliquer sur **Lancer le quiz** sur la TV ou dans la régie. Après chaque correction, **Suite** ou **Voir le podium** apparaît aussi sur la TV. Quand Tara est activée, le chrono démarre à la fin de la lecture. Sans voix ou en cas de blocage, cliquer sur **Démarrer le chrono manuellement**. Chaque participant répond en solo. En équipe seule la personne marquée 👑 valide. Le rôle tourne, y compris au moment de la finale. Le capitaine doit rester connecté.
6. La régie ou la TV doit rester ouverte. La correction est lancée quand tout le monde a répondu ou à la fin du temps. Laisser Tara finir son explication. La régie peut réviser une réponse avec **Accepter** ou **Refuser**, demander un commentaire avec **Micro à Tara**, puis lancer la suite.
7. Avant la dernière question, 30 secondes pour miser au maximum la moitié de son score. Sans mise, le score ne change pas. Afficher le podium et les distinctions. Photographier les scores avant **Rejouer**. Le salon conserve les joueurs et privilégie les questions inédites. Un retour au salon en cours de jeu efface les scores.
8. Pour reprendre la régie sur un autre ordinateur, saisir la clé et le code du salon. N’activer le micro de Tara que sur un écran. Fermer les onglets et effacer les données du site sur un appareil partagé après usage.

## Répétition à deux

Avec exactement deux joueurs inscrits, choisir **Test 1 contre 1** dans Format. Chacun est capitaine de sa propre équipe pour toutes les questions. Choisir 2 questions pour une répétition courte avec finale. Au retour au salon, le format revient à **Équipes de 3 ou 4**. Il faudra six inscrits minimum pour le lancer. La rotation des capitaines se vérifie dans ce format normal.

## Choisir puis valider

Sur le téléphone, toucher une proposition ou écrire une réponse. Le choix reste modifiable et les jokers restent accessibles jusqu’au clic sur **Je valide ma réponse**. Le 50/50 peut retirer un choix provisoire. Dans ce cas, choisir à nouveau. Le bonus de vitesse dépend de la validation définitive. La TV montre qui a validé sans révéler les choix.

À zéro, le serveur conserve le dernier choix sauvegardé, sans bonus de vitesse. Vérifier la mention **Sauvegardé**, surtout si la connexion est lente. Une saisie effacée ne compte pas. En équipe, seul le capitaine du tour choisit et valide. La mise de finale garde son bouton séparé.

## Barème

100, 150 ou 200 points, plus 0 à 50 de rapidité et 100 toutes les trois bonnes réponses consécutives. Erreur ordinaire sans pénalité. Score plancher à zéro. Les estimations les plus proches gagnent, ex æquo inclus. Aux indices, 300 puis 200 puis 100 points sans bonus de vitesse. La finale fait uniquement gagner ou perdre la mise.

Chaque joker est utilisable une fois par joueur ou équipe, un seul par question avant validation, hors finale et défi. Le 50/50 retire deux options. L’indice donne l’initiale et la longueur. Le bouclier conserve la série. Le double double le gain ou retire 100 points. Le défi ajoute une question bonus pour deux adversaires, 100 points par bonne réponse.

## Technique

Même configuration Vercel et Supabase que Les Doubles. Les salons du quiz utilisent le préfixe Q: dans les RPC existantes. Aucune migration supplémentaire. Les réponses et le barème restent sur le serveur avant correction. Les pseudos et réponses sont visibles des participants après correction. OpenAI peut recevoir les variantes de réponse libre, les pseudonymes du classement et les statistiques de partie. La synthèse vocale et les commentaires utilisent des appels facturables. La voix du navigateur et les références locales servent de secours. Les questions proviennent de la banque locale, avec des séries thématiques. Relire les corrections en cas de contestation.

Lancer npm test pour les simulations hors ligne. Avec Node 24, npm start ouvre le serveur de répétition sur http://127.0.0.1:3145/quiz et fournit une clé locale temporaire si ADMIN_KEY est absente. La mémoire du serveur local est réinitialisée à l’arrêt.

## Thèmes et jokers

Dans les réglages, **Thème de la finale** permet de choisir une catégorie indépendamment des questions ordinaires. **Surprise** pioche parmi les catégories cochées compatibles avec le niveau, en évitant la dernière finale du salon si possible. La finale est réservée avant les autres questions. En difficulté mixte, elle privilégie les questions difficiles inédites. Si la sélection est trop étroite, réduire le nombre de questions ou élargir les catégories.

Les jokers apparaissent avant les réponses sur le téléphone. Ils sont visibles dès la lecture et activables pendant le chrono par le capitaine ou le joueur solo. Leur disponibilité dépend du type de question et des jokers déjà utilisés. Ni la finale ni les défis ne permettent de jouer un joker.
