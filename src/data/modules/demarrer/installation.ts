import type { Lesson } from '../../types';
import { DOTNET_VERSION, MONOGAME_RELEASE_DATE, MONOGAME_VERSION, VERIFIED_DATE } from '../../version';

const lesson: Lesson = {
  slug: 'installation',
  chapter: 2,
  module: 'demarrer',
  title: 'Installer son environnement et créer le projet',
  navTitle: 'Installer son environnement',
  description: `Le SDK .NET ${DOTNET_VERSION}, VS Code, les modèles MonoGame ${MONOGAME_VERSION} : installe un environnement propre et fais tourner ta première fenêtre de jeu.`,
  duration: 25,
  objectives: [
    `Installer le SDK .NET ${DOTNET_VERSION} et VS Code`,
    `Installer les modèles de projet MonoGame ${MONOGAME_VERSION}`,
    'Choisir entre le nouveau modèle monogame et le modèle classique mgdesktopgl',
    'Créer et lancer le projet DungeonSlime',
    'Comprendre le rôle des fichiers générés',
  ],
  blocks: [
    {
      t: 'p',
      html: 'MonoGame n’est pas un logiciel autonome : c’est une bibliothèque .NET. Pour l’utiliser, il te faut donc le <strong>SDK .NET</strong>, un éditeur de code et les modèles de projet MonoGame. Compte vingt minutes la première fois, cinq ensuite.',
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Version vérifiée',
      html: `Ce parcours est à jour pour <strong>MonoGame ${MONOGAME_VERSION}</strong> (publiée le ${MONOGAME_RELEASE_DATE}, annoncée le 6 novembre). Le SDK recommandé est <strong>.NET ${DOTNET_VERSION}</strong> (LTS, supporté jusqu’en novembre 2028). .NET 9 et .NET 8 sont hors support depuis le 10 novembre 2026 : ne les utilise plus pour un nouveau projet. Le code de ce cours fonctionne tel quel avec ${MONOGAME_VERSION}.`,
    },
    { t: 'h2', text: '1. Installer le SDK .NET' },
    {
      t: 'p',
      html: 'Télécharge le SDK depuis <a href="https://dotnet.microsoft.com/download" target="_blank" rel="noreferrer">dotnet.microsoft.com/download</a>. Prends la version <strong>x64</strong> pour Windows, ou <strong>Arm64</strong> sur une machine Windows ARM. Sur macOS Apple Silicon, prends le SDK <strong>Arm64</strong> ; sur Mac Intel, le SDK x64. N’installe qu’une seule architecture sur macOS. Sur Linux, passe par le paquet de ta distribution ou le script officiel.',
    },
    {
      t: 'code',
      lang: 'bash',
      title: 'Vérifier l’installation',
      code: `dotnet --version
# 10.0.x (ou plus récent)

dotnet --list-sdks`,
    },
    {
      t: 'callout',
      tone: 'tip',
      title: `Pourquoi .NET ${DOTNET_VERSION} ?`,
      html: `Le tutoriel officiel 2D a été rédigé avec des projets <code>net8.0</code>, mais MonoGame 3.8.6 recommande désormais le <strong>SDK .NET ${DOTNET_VERSION} ou plus récent</strong>. .NET 9 et .NET 8 ne reçoivent plus de mises à jour depuis le 10 novembre 2026. Le modèle classique <code>mgdesktopgl</code> cible encore <code>net9.0</code> avec <code>RollForward</code> : il se compile et s’exécute avec le SDK .NET ${DOTNET_VERSION}. Le nouveau modèle <code>monogame</code> cible directement <code>net10.0</code>.`,
    },
    { t: 'h2', text: '2. Installer VS Code et les extensions' },
    {
      t: 'p',
      html: 'Visual Studio Code est gratuit, léger et multiplateforme. Installe-le depuis <a href="https://code.visualstudio.com/" target="_blank" rel="noreferrer">code.visualstudio.com</a>, puis ajoute deux extensions :',
    },
    {
      t: 'list',
      ordered: true,
      items: [
        '<strong>C# Dev Kit</strong> (Microsoft) — compilation, débogage, navigation, gestion des projets. L’extension C# de base sera installée automatiquement.',
        '<strong>MonoGame for VSCode</strong> (r88) — ouvre l’éditeur de contenu MGCB depuis VS Code et facilite le lancement des projets MonoGame.',
        '<em>Optionnel :</em> <strong>.NET MAUI</strong> si tu veux cibler Android ou iOS plus tard. Inutile pour ce parcours desktop.',
      ],
    },
    { t: 'h2', text: '3. Installer les modèles MonoGame' },
    {
      t: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `dotnet new install MonoGame.Templates.CSharp`,
    },
    {
      t: 'p',
      html: `Cette commande installe les modèles de projet dans leur version la plus récente, soit <strong>${MONOGAME_VERSION}</strong> au moment de la rédaction. Elle inclut le nouveau modèle <code>monogame</code> (MonoGame Empty Game) et les modèles classiques comme <code>mgdesktopgl</code>. Pour vérifier ce qui est installé :`,
    },
    {
      t: 'code',
      lang: 'bash',
      code: `dotnet new list monogame`,
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Deux familles de modèles',
      html: `Depuis ${MONOGAME_VERSION}, <code>dotnet new monogame -n MonJeu --Platforms gl</code> (nom court <code>mg-emptygame</code>) crée une solution <code>net10.0</code> avec un projet par plateforme choisi (ici DesktopGL), le code dans <code>Source/</code> et un projet <strong>Content Builder</strong> (<code>Content/Builder/Builder.cs</code>). Le guide officiel « Getting Started » l’utilise. Le modèle classique <code>mgdesktopgl</code> crée un projet <code>net9.0</code> avec l’éditeur MGCB et <code>Content.mgcb</code>. Ce parcours garde le modèle classique, comme le tutoriel officiel 2D, pour rester aligné sur son code et ses chapitres ; le Content Builder est présenté au chapitre 5.`,
    },
    { t: 'h2', text: '4. Créer le projet DungeonSlime' },
    {
      t: 'p',
      html: 'Ouvre un terminal dans le dossier où tu ranges tes projets, puis crée le jeu avec le modèle classique <strong>MonoGame Cross-Platform OpenGL Desktop Application</strong> :',
    },
    {
      t: 'code',
      lang: 'bash',
      title: 'Créer le projet',
      code: `dotnet new mgdesktopgl -o DungeonSlime
cd DungeonSlime
dotnet run`,
    },
    {
      t: 'p',
      html: 'Le projet est créé dans le dossier <code>DungeonSlime/</code>. La commande ne génère pas de fichier solution : on s’en occupe au chapitre 4. Une fenêtre bleu bleuet (<code>CornflowerBlue</code>) de 800 × 480 pixels doit apparaître. C’est la couleur d’effacement par défaut de MonoGame. Appuie sur <kbd>Échap</kbd> pour quitter. Si tu vois cette fenêtre, ton environnement est correct : le reste n’est plus qu’une question de code.',
    },
    {
      t: 'image',
      src: '/images/monogame-lifecycle.svg',
      alt: 'Schéma du cycle de vie d’un jeu MonoGame',
      caption: 'La boucle de jeu que tu viens de lancer : Update puis Draw, encore et encore.',
      wide: true,
      light: true,
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Depuis VS Code',
      html: 'Tu peux aussi utiliser la palette de commandes (<kbd>Ctrl</kbd>+<kbd>Maj</kbd>+<kbd>P</kbd>), taper <code>.NET New Project</code>, chercher <em>MonoGame Cross-Platform OpenGL Desktop Application</em> et nommer le projet <code>DungeonSlime</code>. Le projet obtenu est identique ; VS Code crée en plus un fichier solution, que tu utiliseras au chapitre 4. Le modèle <em>MonoGame Empty Game</em> correspond au nouveau modèle <code>monogame</code>.',
    },
    { t: 'h2', text: 'Ce que contient le projet' },
    {
      t: 'p',
      html: 'Le modèle classique utilisé par ce parcours génère les fichiers suivants :',
    },
    {
      t: 'table',
      head: ['Fichier / dossier', 'Rôle'],
      rows: [
        ['<code>Program.cs</code>', 'Point d’entrée : crée et lance la classe Game1'],
        ['<code>Game1.cs</code>', 'La classe principale du jeu, dérivée de Game'],
        ['<code>Content/Content.mgcb</code>', 'Le projet de contenu : textures, sons, polices'],
        ['<code>.config/dotnet-tools.json</code>', 'Les outils MGCB (éditeur et compilateur de contenu)'],
        ['<code>DungeonSlime.csproj</code>', 'La configuration .NET et les paquets MonoGame'],
        ['<code>Icon.ico</code>, <code>app.manifest</code>', 'Icône et manifeste Windows'],
      ],
    },
    {
      t: 'code',
      lang: 'xml',
      title: `DungeonSlime.csproj (extrait du modèle mgdesktopgl ${MONOGAME_VERSION})`,
      code: `<PropertyGroup>
  <OutputType>WinExe</OutputType>
  <TargetFramework>net9.0</TargetFramework>
  <RollForward>Major</RollForward>
  <PublishReadyToRun>false</PublishReadyToRun>
  <TieredCompilation>false</TieredCompilation>
</PropertyGroup>

<ItemGroup>
  <PackageReference Include="MonoGame.Framework.DesktopGL" Version="${MONOGAME_VERSION}" />
  <PackageReference Include="MonoGame.Content.Builder.Task" Version="${MONOGAME_VERSION}" />
</ItemGroup>`,
    },
    {
      t: 'p',
      html: 'Le nouveau modèle <code>monogame</code> cible <code>net10.0</code> et importe <code>Content/BuildContent.targets</code> au lieu de <code>MonoGame.Content.Builder.Task</code>.',
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Erreur « MGCB » ou « dotnet tool » au premier build',
      html: 'Le projet embarque un manifeste d’outils locaux. S’il n’a pas été restauré, exécute <code>dotnet tool restore</code> à la racine du projet, puis relance <code>dotnet run</code>. Si tu mets à jour MonoGame, relance cette commande : le manifeste pointe vers une version précise.',
    },
    { t: 'h2', text: 'Et le nouveau Content Builder ?' },
    {
      t: 'p',
      html: 'Depuis MonoGame 3.8.6, le <strong>Content Builder</strong> (approche code-first) est la méthode recommandée par la documentation officielle pour compiler les assets. L’éditeur MGCB et le fichier <code>Content.mgcb</code> sont désormais documentés comme <em>legacy</em>, mais restent pris en charge pour les projets existants. Ce parcours garde MGCB, comme le tutoriel officiel 2D, car il est plus simple pour débuter et que tout le code du tutoriel s’appuie dessus. Le chapitre 5 montre le Content Builder et comment migrer un projet.',
    },
    { t: 'h2', text: 'En cas de blocage' },
    {
      t: 'list',
      items: [
        '« <em>No templates found</em> » : relance <code>dotnet new install MonoGame.Templates.CSharp</code>.',
        '« <em>The current .NET SDK does not support targeting .NET 9.0</em> » : installe le SDK .NET 10 (le projet classique cible net9.0 mais se compile avec le SDK 10).',
        'L’éditeur MGCB ne s’ouvre pas : exécute <code>dotnet tool restore</code>, puis <code>dotnet mgcb-editor ./Content/Content.mgcb</code>.',
        'Le jeu ne se lance pas depuis VS Code : sélectionne le projet <code>DungeonSlime</code> comme projet de démarrage, pas la bibliothèque.',
      ],
    },
  ],
  quiz: [
    {
      question: 'Quel est le rôle du SDK .NET ?',
      options: [
        'Compilateur et outils pour construire et exécuter du code C#',
        'Un éditeur graphique pour dessiner les sprites',
        'Le moteur de rendu de MonoGame',
        'Un serveur web pour publier le jeu',
      ],
      correct: 0,
      explanation:
        'Le SDK .NET contient le compilateur, le runtime et les outils CLI (dotnet new, dotnet run, dotnet publish) nécessaires pour créer et exécuter un projet C#.',
    },
    {
      question: 'Quel modèle ce parcours utilise-t-il pour créer le projet DungeonSlime ?',
      options: [
        'mgdesktopgl (modèle classique, net9.0, MGCB)',
        'monogame (nouveau modèle, net10.0, Content Builder)',
        'mglib (bibliothèque de classes)',
        'mgcb (projet de contenu)',
      ],
      correct: 0,
      explanation: `Ce parcours suit le tutoriel officiel 2D et utilise mgdesktopgl : dotnet new mgdesktopgl -o DungeonSlime. Le modèle recommandé pour un nouveau projet en ${MONOGAME_VERSION} est dotnet new monogame -n DungeonSlime --Platforms gl (net10.0, Content Builder).`,
    },
    {
      question: 'À quoi sert le fichier Content.mgcb ?',
      options: [
        'À configurer la résolution de la fenêtre',
        'À lister les assets à compiler avec le Content Pipeline',
        'À stocker la sauvegarde du joueur',
        'À définir les contrôles clavier',
      ],
      correct: 1,
      explanation:
        'Content.mgcb est le projet de contenu du modèle classique : il décrit les textures, sons et polices à traiter, ainsi que leurs options de compilation. Le Content Builder remplace ce fichier par du code C# dans Builder.cs.',
    },
    {
      question: 'Que signifie l’erreur « MGCB editor not found » au premier lancement ?',
      options: [
        'Le jeu est mal codé',
        'Les outils locaux n’ont pas été restaurés',
        'MonoGame n’est pas installé',
        'Le fichier Program.cs est manquant',
      ],
      correct: 1,
      explanation:
        'Les outils MGCB sont déclarés dans .config/dotnet-tools.json. Il faut exécuter dotnet tool restore pour les installer localement.',
    },
  ],
  exercises: [
    {
      title: 'Vérifier sa toolchain',
      level: 'Facile',
      prompt:
        'Exécute <code>dotnet --info</code>, <code>dotnet new list monogame</code>, <code>dotnet new uninstall</code> et <code>dotnet tool list</code> à la racine du projet. Note la version du SDK, le nom des modèles MonoGame installés et la version du paquet de modèles, puis celle de l’outil MGCB.',
      hint: 'dotnet new list affiche les noms et noms courts des modèles ; dotnet new uninstall liste les paquets de modèles installés avec leur version ; dotnet tool list affiche celle des outils locaux.',
      solution: `Exemple de sortie attendue en ${VERIFIED_DATE} : SDK ${DOTNET_VERSION}.0.x ; paquet MonoGame.Templates.CSharp ${MONOGAME_VERSION} (visible avec dotnet new uninstall). dotnet new list monogame affiche notamment MonoGame Cross-Platform OpenGL Desktop Application (mgdesktopgl) et MonoGame Empty Game (monogame, mg-emptygame). dotnet tool list affiche dotnet-mgcb ${MONOGAME_VERSION}. Si le paquet de modèles affiche une version antérieure, exécute dotnet new install MonoGame.Templates.CSharp pour le mettre à jour.`,
    },
    {
      title: 'Personnaliser la fenêtre',
      level: 'Intermédiaire',
      prompt:
        'Dans <code>Game1</code>, change la couleur d’effacement en <code>Color.MonoGameOrange</code>. Lance le jeu. Change ensuite la résolution en 1280 × 720 et le titre de la fenêtre en « Dungeon Slime ».',
      hint: 'La largeur et la hauteur se règlent via GraphicsDeviceManager, dans le constructeur, avant ApplyChanges().',
      solution: `protected override void Draw(GameTime gameTime)
{
    GraphicsDevice.Clear(Color.MonoGameOrange);
    base.Draw(gameTime);
}

// Dans le constructeur, avant base.Initialize() / ApplyChanges :
_graphics.PreferredBackBufferWidth = 1280;
_graphics.PreferredBackBufferHeight = 720;
_graphics.ApplyChanges();
Window.Title = "Dungeon Slime";`,
    },
  ],
  sources: [
    {
      label: 'Chapitre 02 officiel — Getting Started',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/02_getting_started/index.html',
    },
    {
      label: `Guide officiel — Getting Started (${MONOGAME_VERSION})`,
      url: 'https://docs.monogame.net/articles/tutorials/getting_started/index.html',
    },
    {
      label: `Notes de version MonoGame ${MONOGAME_VERSION}`,
      url: 'https://monogame.net/blog/2026-08-14-3.8.6.1-release-2026',
    },
    {
      label: 'Notes de version MonoGame 3.8.6',
      url: 'https://monogame.net/blog/2026-10-26-3.8.6-release-2026/',
    },
    { label: 'Télécharger .NET', url: 'https://dotnet.microsoft.com/download' },
  ],
};

export default lesson;
