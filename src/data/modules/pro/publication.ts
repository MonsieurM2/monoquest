import type { Lesson } from '../../types';

const lesson: Lesson = {
  slug: 'publication',
  chapter: 20,
  module: 'pro',
  title: 'Packager et publier ton jeu',
  navTitle: 'Packager et publier',
  description:
    'Produis un binaire autonome pour Windows, macOS ou Linux, prépare ta page itch.io et termine le parcours avec un jeu distribuable.',
  duration: 45,
  objectives: [
    'Publier une version self-contained',
    'Comprendre ReadyToRun, TieredCompilation et le trimming',
    'Préparer une archive propre par plateforme',
    'Créer une page itch.io et y uploader le jeu',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Un jeu qui tourne sur ta machine n’est pas encore un jeu distribuable. Il faut inclure le runtime .NET, compiler les assets, choisir les bons paramètres de publication et fournir une archive que le joueur peut lancer sans rien installer.',
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Version et chemins',
      html: 'Les exemples utilisent <code>net10.0</code> et se lancent depuis le dossier du projet <code>DungeonSlime</code> (celui qui contient <code>DungeonSlime.csproj</code>). Le modèle classique <code>mgdesktopgl</code> cible encore <code>net9.0</code>, qui n’est plus supporté depuis le 10 novembre 2026 : avant de publier, remplace <code>net9.0</code> par <code>net10.0</code> dans le <code>TargetFramework</code> de ton <code>.csproj</code> (ou crée ton projet avec le modèle <code>monogame</code>, déjà en <code>net10.0</code>). Le dossier <code>Content</code> doit toujours accompagner l’exécutable.',
    },
    { t: 'h2', text: 'Publier pour Windows' },
    {
      t: 'code',
      lang: 'bash',
      title: 'Windows x64',
      code: `dotnet publish -c Release -r win-x64 \
  -p:PublishReadyToRun=false \
  -p:TieredCompilation=false \
  --self-contained

# Sortie : bin/Release/net10.0/win-x64/publish/`,
    },
    {
      t: 'p',
      html: 'Le dossier <code>publish</code> contient l’exécutable, les DLL du runtime et le dossier <code>Content</code>. Zippe <strong>tout le contenu</strong> du dossier, pas seulement le .exe. Le joueur décompresse et lance l’exécutable.',
    },
    { t: 'h2', text: 'Publier pour macOS' },
    {
      t: 'code',
      lang: 'bash',
      code: `# Intel
dotnet publish -c Release -r osx-x64 -p:PublishReadyToRun=false -p:TieredCompilation=false --self-contained

# Apple Silicon
dotnet publish -c Release -r osx-arm64 -p:PublishReadyToRun=false -p:TieredCompilation=false --self-contained`,
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Le bundle macOS se fabrique sur macOS',
      html: 'Les commandes ci-dessous utilisent les outils Apple <code>lipo</code>, <code>iconutil</code> et <code>codesign</code>. Exécute-les sur un Mac, avec les deux publications <code>osx-x64</code> et <code>osx-arm64</code> du même dossier <code>bin/Release</code>.',
    },
    {
      t: 'p',
      html: 'Une application macOS n’est pas un simple exécutable : c’est un bundle <code>DungeonSlime.app</code> avec une structure précise. Sans <code>Contents/Info.plist</code>, macOS ne reconnaît pas l’application et refuse de la lancer normalement.',
    },
    {
      t: 'code',
      lang: 'bash',
      title: 'Créer le bundle DungeonSlime.app',
      code: `# Structure du bundle
mkdir -p bin/Release/DungeonSlime.app/Contents/MacOS/
mkdir -p bin/Release/DungeonSlime.app/Contents/Resources/Content

# Copier la publication Intel dans Contents/MacOS
cp -R bin/Release/net10.0/osx-x64/publish/* bin/Release/DungeonSlime.app/Contents/MacOS/

# Créer un binaire universel Intel + Apple Silicon
lipo -create \\
  bin/Release/net10.0/osx-x64/publish/DungeonSlime \\
  bin/Release/net10.0/osx-arm64/publish/DungeonSlime \\
  -output bin/Release/DungeonSlime.app/Contents/MacOS/DungeonSlime

# Déplacer Content dans Resources, comme le veut la convention macOS
mv bin/Release/DungeonSlime.app/Contents/MacOS/Content \\
  bin/Release/DungeonSlime.app/Contents/Resources/

# Rendre l’exécutable exécutable
touch bin/Release/DungeonSlime.app/Contents/MacOS/DungeonSlime
chmod +x bin/Release/DungeonSlime.app/Contents/MacOS/DungeonSlime`,
    },
    {
      t: 'p',
      html: 'Crée ensuite <code>bin/Release/DungeonSlime.app/Contents/Info.plist</code> avec ce contenu (adapte le nom, l’identifiant et le copyright) :',
    },
    {
      t: 'code',
      lang: 'xml',
      title: 'DungeonSlime.app/Contents/Info.plist',
      code: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDevelopmentRegion</key>
    <string>en</string>
    <key>CFBundleExecutable</key>
    <string>DungeonSlime</string>
    <key>CFBundleIconFile</key>
    <string>DungeonSlime</string>
    <key>CFBundleIdentifier</key>
    <string>com.yourdomain.dungeonslime</string>
    <key>CFBundleInfoDictionaryVersion</key>
    <string>6.0</string>
    <key>CFBundleName</key>
    <string>DungeonSlime</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleShortVersionString</key>
    <string>1.0</string>
    <key>CFBundleSignature</key>
    <string>FONV</string>
    <key>CFBundleVersion</key>
    <string>1</string>
    <key>LSApplicationCategoryType</key>
    <string>public.app-category.games</string>
    <key>LSMinimumSystemVersion</key>
    <string>10.15</string>
    <key>NSHumanReadableCopyright</key>
    <string>Copyright © 2026</string>
    <key>NSPrincipalClass</key>
    <string>NSApplication</string>
    <key>LSRequiresNativeExecution</key>
    <true/>
    <key>LSArchitecturePriority</key>
    <array>
        <string>arm64</string>
    </array>
</dict>
</plist>`,
    },
    {
      t: 'p',
      html: 'Pour l’icône, crée <code>DungeonSlime.icns</code> à partir d’une image PNG avec <code>iconutil</code> et place-le dans <code>Contents/Resources/</code> (le nom doit correspondre à <code>CFBundleIconFile</code>). Signe ensuite le bundle avec <code>codesign --deep --force --sign - bin/Release/DungeonSlime.app</code>, puis notarise-le avec <code>xcrun notarytool submit</code> et <code>xcrun stapler staple</code> pour une distribution publique. Sans notarisation, macOS affiche un avertissement de sécurité. Le chapitre 25 officiel détaille la création de l’icône et la notarisation. Pour un prototype, une archive du dossier <code>publish</code> avec le binaire et <code>Content/</code> suffit.',
    },
    { t: 'h2', text: 'Publier pour Linux' },
    {
      t: 'code',
      lang: 'bash',
      title: 'Linux x64',
      code: `dotnet publish -c Release -r linux-x64 \
  -p:PublishReadyToRun=false \
  -p:TieredCompilation=false \
  --self-contained

chmod +x bin/Release/net10.0/linux-x64/publish/DungeonSlime
tar -czf DungeonSlime-linux-x64.tar.gz \
  -C bin/Release/net10.0/linux-x64/publish/ .`,
    },
    {
      t: 'p',
      html: 'Le bit exécutable n’est pas toujours conservé dans une archive ZIP. Fournis un <code>.tar.gz</code> ou indique <code>chmod +x DungeonSlime</code> dans les instructions.',
    },
    {
      t: 'p',
      html: 'Avec le nouveau modèle <code>monogame</code>, chaque plateforme a son projet dans <code>Platforms/</code> : publie le projet de la plateforme visée (par exemple <code>Platforms/DesktopGL</code>) avec les mêmes options.',
    },
    { t: 'h2', text: 'Les paramètres qui comptent' },
    {
      t: 'table',
      head: ['Paramètre', 'Effet', 'Recommandation'],
      rows: [
        ['<code>--self-contained</code>', 'Inclut le runtime .NET', 'Oui pour une distribution simple'],
        [
          '<code>PublishReadyToRun</code>',
          'Précompile du code pour réduire le temps de démarrage',
          'Souvent false pour les jeux MonoGame',
        ],
        ['<code>TieredCompilation</code>', 'Compilation JIT progressive', 'Désactivé pour un comportement stable'],
        ['<code>PublishTrimmed</code>', 'Supprime le code inutilisé', 'Risqué avec la réflexion ; tester'],
        [
          '<code>PublishSingleFile</code>',
          'Un seul exécutable',
          'Déconseillé pour un jeu (extraction au démarrage) ; le Content reste externe de toute façon',
        ],
      ],
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Le trimming et MonoGame',
      html: 'MonoGame utilise la réflexion pour charger le contenu et certains types. Un trimming agressif peut supprimer du code nécessaire et provoquer des erreurs au runtime. Teste toujours un build trimmé sur une machine propre ; dans le doute, ne trime pas.',
    },
    { t: 'h2', text: 'Préparer la page itch.io' },
    {
      t: 'steps',
      items: [
        {
          title: 'Créer un projet',
          html: 'Sur <a href="https://itch.io/game/new" target="_blank" rel="noreferrer">itch.io/game/new</a>, renseigne le titre, le type (Downloadable), le prix (ou « No payments »), et une description courte.',
        },
        {
          title: 'Uploader les builds',
          html: 'Ajoute une archive par plateforme. Coche la bonne plateforme pour chaque fichier (Windows, macOS, Linux). Évite les exécutables seuls : fournis un ZIP ou un TAR.GZ.',
        },
        {
          title: 'Ajouter des visuels',
          html: 'Une cover 630 × 500, trois à cinq captures d’écran, et éventuellement un GIF. C’est ce que les joueurs voient en premier.',
        },
        {
          title: 'Rédiger la page',
          html: 'Explique les contrôles, la configuration requise, la durée, et comment lancer le jeu. Ajoute les crédits des assets et des musiques.',
        },
        {
          title: 'Publier et tester',
          html: 'Passe la visibilité en public, ouvre la page dans un navigateur déconnecté, télécharge l’archive et lance-la sur une machine sans SDK .NET.',
        },
      ],
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'Le test de la machine propre',
      html: 'La seule validation qui compte : une personne qui n’a pas .NET installé télécharge ton archive, la décompresse et lance le jeu. Si cela fonctionne, tu as un jeu distribuable. Tout le reste est du polish.',
    },
    { t: 'h2', text: 'Sécurité et code' },
    {
      t: 'p',
      html: 'Les fichiers <code>.xnb</code> ne sont pas chiffrés. Un utilisateur motivé peut extraire tes textures et tes sons. L’obfuscation du code C# ralentit l’analyse mais ne la rend pas impossible. Ne mets jamais de secrets (clés API, mots de passe) dans un client de jeu : tout ce qui est embarqué peut être extrait.',
    },
    { t: 'h2', text: 'Terminer, vraiment' },
    {
      t: 'p',
      html: 'Tu as construit un jeu complet : boucle, rendu, entrées, collisions, tilemaps, audio, texte, scènes, interface, shaders et publication. Ce n’est pas seulement un tutoriel terminé ; c’est une base réutilisable. La prochaine étape n’est pas d’apprendre encore un framework, mais de <strong>finir un petit jeu original</strong>.',
    },
    {
      t: 'list',
      items: [
        'Choisis un concept que tu peux terminer en une à deux semaines.',
        'Réutilise Core, Scene, InputManager, AudioController et TextureAtlas.',
        'Coupe les fonctionnalités qui ne servent pas la boucle principale.',
        'Publie une version jouable, même imparfaite. Les retours valent plus que le polish isolé.',
        'Recommence avec ce que tu as appris.',
      ],
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Le mot de la fin',
      html: 'La différence entre un développeur de jeux et une personne qui suit des tutoriels, c’est un jeu terminé et publié. Tu viens de faire le plus dur. Continue.',
    },
    {
      t: 'order',
      title: 'Remets la publication dans l’ordre',
      intro: 'De la commande de publication jusqu’à la page itch.io, remets les étapes dans le bon ordre.',
      items: [
        'Publier en Release avec <code>--self-contained</code> pour la plateforme visée.',
        'Vérifier que le dossier <code>publish</code> contient l’exécutable, les DLL et <code>Content/</code>.',
        'Créer l’archive ZIP ou TAR.GZ de tout le dossier <code>publish</code>.',
        'Tester l’archive sur une machine sans SDK .NET.',
        'Créer la page itch.io et envoyer une archive par plateforme.',
      ],
    },
  ],
  quiz: [
    {
      question: 'Que fait --self-contained ?',
      options: [
        'Il inclut le runtime .NET dans la publication',
        'Il compresse les textures',
        'Il crée une page itch.io',
        'Il désactive le Content Pipeline',
      ],
      correct: 0,
      explanation: 'Le runtime est copié avec le jeu. Le joueur n’a pas besoin d’installer .NET séparément.',
    },
    {
      question: 'Pourquoi ne pas publier uniquement le fichier .exe ?',
      options: [
        'Parce que Windows le bloque',
        'Parce que le jeu a besoin des DLL, du runtime et du dossier Content',
        'Parce que l’exécutable est trop petit',
        'Parce que MonoGame exige un .sln',
      ],
      correct: 1,
      explanation:
        'L’exécutable dépend du runtime, des assemblies et des assets compilés. Il faut distribuer tout le dossier publish.',
    },
    {
      question: 'Quel est le risque du trimming avec MonoGame ?',
      options: [
        'Il augmente la taille du build',
        'Il peut supprimer du code utilisé par réflexion',
        'Il désactive le son',
        'Il empêche la publication',
      ],
      correct: 1,
      explanation:
        'Le trimmer ne voit pas les usages via réflexion. Il peut retirer des types nécessaires au chargement du contenu.',
    },
    {
      question: 'Quel test valide vraiment une publication ?',
      options: [
        'Lancer le jeu sur sa machine de développement',
        'Télécharger l’archive et la lancer sur une machine sans SDK .NET',
        'Compiler sans erreur',
        'Avoir une page itch.io',
      ],
      correct: 1,
      explanation:
        'Seule une machine propre reproduit les conditions du joueur : runtime inclus, fichiers présents, chemins corrects.',
    },
  ],
  exercises: [
    {
      title: 'Publier une version Windows',
      level: 'Facile',
      prompt:
        'Publie le jeu en Release pour win-x64, zippe le dossier publish et vérifie que le dossier Content est présent.',
      hint: 'La commande est donnée dans le chapitre. Ouvre l’archive et inspecte la structure.',
      solution:
        'Commande : dotnet publish -c Release -r win-x64 -p:PublishReadyToRun=false -p:TieredCompilation=false --self-contained. L’archive doit contenir DungeonSlime.exe, les DLL, et Content/ avec les .xnb. Lance l’exe depuis un autre dossier pour vérifier que les chemins relatifs fonctionnent.',
    },
    {
      title: 'Tester sur une machine propre',
      level: 'Intermédiaire',
      prompt:
        'Envoie l’archive à une personne (ou utilise une machine virtuelle sans .NET), fais-la lancer le jeu et note les problèmes. Corrige au moins un point.',
      hint: 'Les problèmes classiques : archive incomplète, Content manquant, antivirus, dépendance native.',
      solution:
        'Il n’y a pas de solution universelle : le résultat dépend de ce que tu observes. Documente le système, le message d’erreur et l’étape. Vérifie d’abord la présence de Content/ et du runtime, puis les dépendances natives (OpenAL, SDL) et la signature du binaire. Corrige l’archive ou les instructions, puis reteste.',
    },
    {
      title: 'Préparer la page itch.io',
      level: 'Défi',
      prompt:
        'Rédige la fiche de ton jeu : titre, pitch en une phrase, contrôles, configuration, crédits, trois captures. Publie-la en privé et relis-la comme un joueur.',
      hint: 'Un bon pitch dit ce que fait le joueur, pas la technologie utilisée.',
      solution:
        'Exemple de pitch : « Guidez une chaîne de slimes dans un donjon, collectez les chauves-souris et évitez de vous mordre la queue. » Indique les contrôles (flèches/WASD, Échap, manette), la configuration (Windows 10+, 200 Mo), et crédite les assets. Les captures doivent montrer le jeu, pas l’éditeur. Relis la page sur mobile : c’est là que beaucoup de joueurs la découvrent.',
    },
  ],
  sources: [
    {
      label: 'Chapitre 25 officiel — Packaging Your Game',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/25_packaging_game/index.html',
    },
    {
      label: 'Chapitre 26 officiel — Publishing to itch.io',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/26_publish_to_itch/index.html',
    },
    {
      label: 'Chapitre 27 officiel — Conclusion',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/27_conclusion/index.html',
    },
    {
      label: 'Créer un projet itch.io',
      url: 'https://itch.io/game/new',
    },
  ],
};

export default lesson;
