import type { Lesson } from '../../types';
import { MONOGAME_VERSION } from '../../version';

const lesson: Lesson = {
  slug: 'plateformes',
  chapter: 24,
  module: 'bonus',
  bonus: true,
  title: 'Nouveaux backends et publication multiplateforme',
  navTitle: 'Backends et multiplateforme',
  description:
    'DesktopGL4, Vulkan, DirectX 12, WebGL2 (preview) : comprends les backends de MonoGame 3.8.6.x et publie un jeu avec le modèle monogame multi-plateformes.',
  duration: 40,
  objectives: [
    'Distinguer les backends DesktopGL, DesktopGL4, DesktopVK et WindowsDX12',
    'Créer une solution multi-plateformes avec le modèle monogame',
    'Publier une version par plateforme et vérifier le contenu embarqué',
    'Connaître les limites : consoles, web et shaders',
  ],
  blocks: [
    {
      t: 'p',
      html: `Jusqu’ici, tu as construit Dungeon Slime avec le modèle classique <code>mgdesktopgl</code> : un seul projet, OpenGL, compatible Windows, macOS et Linux. Depuis MonoGame 3.8.6.x, de nouveaux backends sont arrivés — DesktopVK et WindowsDX12 en 3.8.5, DesktopGL4 en 3.8.6 — ainsi que le modèle <code>monogame</code> (${MONOGAME_VERSION}), qui regroupe plusieurs plateformes dans une seule solution. Voici comment t’y retrouver.`,
    },
    { t: 'h2', text: 'Les backends de MonoGame 3.8.6.x' },
    {
      t: 'table',
      head: ['Backend', 'Systèmes', 'À retenir'],
      rows: [
        [
          '<strong>DesktopGL</strong> (<code>mgdesktopgl</code>)',
          'Windows, macOS, Linux',
          'Historique, SDL + OpenGL + OpenAL. Utilisé par ce parcours. Pas de <code>StorageContainer</code> ni de <code>VideoPlayer</code>.',
        ],
        [
          '<strong>DesktopGL4</strong>',
          'Windows, macOS, Linux',
          `Nouveau backend OpenGL natif (OpenGL 4.1, repli 3.1). Disponible via les paquets natifs ${MONOGAME_VERSION}, mais pas encore proposé par le modèle <code>monogame</code> ${MONOGAME_VERSION} : son modèle arrive avec la preview 3.8.7.`,
        ],
        [
          '<strong>DesktopVK</strong>',
          'Windows, macOS, Linux',
          'Backend Vulkan natif, recommandé par le guide officiel Getting Started.',
        ],
        [
          '<strong>WindowsDX12</strong>',
          'Windows uniquement',
          'DirectX 12 natif. Ne fonctionne pas sur macOS ni Linux.',
        ],
        ['<strong>WindowsDX</strong>', 'Windows uniquement', 'DirectX 11 historique, avec XAudio.'],
        [
          '<strong>WebGL2</strong>',
          'Navigateur',
          'Prévu pour MonoGame 3.8.7 (preview disponible depuis décembre 2026).',
        ],
      ],
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Backends classiques ou natifs ?',
      html: 'Les backends historiques (DesktopGL, WindowsDX, Android, iOS) reposent sur des bibliothèques plus anciennes. Les nouveaux backends natifs (DesktopGL4, DesktopVK, WindowsDX12, WebGL) partagent une couche native moderne : c’est là que <code>StorageContainer</code> et les dernières fonctions arrivent en premier.',
    },
    { t: 'h2', text: 'Créer une solution multi-plateformes' },
    {
      t: 'p',
      html: `Le modèle <code>monogame</code> (alias <code>mg-emptygame</code>) crée une solution avec un dossier <code>Source/</code> partagé, un projet de contenu <code>Content/</code> basé sur le Content Builder, et un projet par plateforme dans <code>Platforms/</code>. Les valeurs de <code>--Platforms</code> se séparent par des espaces. Sans option, le modèle crée uniquement DesktopGL (<code>gl</code>). Avec les modèles ${MONOGAME_VERSION}, les choix acceptés sont <code>android</code>, <code>dx</code>, <code>dx12</code>, <code>gl</code>, <code>ios</code> et <code>vk</code> : <code>gl4</code> est refusé (le README GitHub des modèles le cite, mais il n’est accepté qu’à partir de la preview 3.8.7).`,
    },
    {
      t: 'code',
      lang: 'bash',
      title: 'Terminal',
      code: `dotnet new install MonoGame.Templates.CSharp
dotnet new monogame -n DungeonSlime --Platforms gl vk dx12
cd DungeonSlime
dotnet build
dotnet run --project Platforms/DesktopGL`,
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Compile toute la solution d’abord',
      html: 'Le Content Builder est un projet séparé que les plateformes appellent sans le référencer. Un <code>dotnet build</code> à la racine restaure et compile tout ; ensuite seulement, <code>dotnet run --project Platforms/DesktopGL</code> fonctionne. Sans cette première compilation, un projet de plateforme seul peut échouer.',
    },
    {
      t: 'p',
      html: 'Chaque dossier de <code>Platforms/</code> ne contient que le point d’entrée et la configuration propre à la plateforme. Tout le code du jeu vit une seule fois dans <code>Source/</code>, et les assets dans <code>Content/Assets/</code> (déclarés dans <code>Content/Builder/Builder.cs</code>). Le nom du jeu et l’identifiant d’application se règlent dans <code>Resources/Identity.props</code> ; les icônes sont les fichiers de <code>Resources/</code> (<code>Icon.ico</code>, <code>Icon.bmp</code>, <code>Icon.png</code>, dossiers par plateforme) : remplace-les sur place.',
    },
    {
      t: 'list',
      items: [
        '<code>gl</code> : OpenGL desktop (Windows, macOS, Linux)',
        '<code>vk</code> : Vulkan desktop (Windows, macOS, Linux)',
        '<code>dx</code> : DirectX 11 (Windows)',
        '<code>dx12</code> : DirectX 12 (Windows)',
        '<code>android</code> et <code>ios</code> : mobile',
      ],
    },
    {
      t: 'p',
      html: `DesktopGL4 n’apparaît pas dans cette liste : en ${MONOGAME_VERSION}, le backend existe dans les paquets natifs, mais le modèle stable ne sait pas le générer. Il faudra attendre les modèles de la preview 3.8.7 pour créer un projet <code>gl4</code> en une commande.`,
    },
    { t: 'h2', text: 'Publier une version par plateforme' },
    {
      t: 'p',
      html: 'Pour distribuer le jeu, publie en mode <code>Release</code> avec un identifiant de runtime (<code>win-x64</code>, <code>linux-x64</code>, <code>osx-arm64</code>…). L’option <code>--self-contained</code> embarque le runtime .NET : le joueur n’a pas besoin d’installer le runtime .NET.',
    },
    {
      t: 'code',
      lang: 'bash',
      title: 'Publier depuis la racine de la solution',
      code: `dotnet publish Platforms/DesktopGL -c Release -r win-x64 --self-contained
dotnet publish Platforms/DesktopGL -c Release -r linux-x64 --self-contained
dotnet publish Platforms/DesktopGL -c Release -r osx-arm64 --self-contained`,
    },
    {
      t: 'p',
      html: 'Avec le modèle classique du parcours, la commande équivalente est <code>dotnet publish DungeonSlime.csproj -c Release -r win-x64 --self-contained</code> (voir le chapitre 20). Dans les deux cas, vérifie que le dossier <code>publish</code> contient l’exécutable, les bibliothèques natives et le dossier <code>Content</code> : c’est tout le dossier qu’il faut zipper.',
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Shaders : compiler sur chaque système',
      html: 'Le pipeline de contenu compile les effets HLSL avec <code>mgfxc</code>. Sur Windows, il utilise DirectX ; sur macOS et Linux, il faut <strong>WINE</strong> pour compiler les shaders. Publie depuis chaque système cible, ou teste au minimum le build final sur une machine propre.',
    },
    { t: 'h2', text: 'Consoles et web' },
    {
      t: 'p',
      html: 'MonoGame 3.8.6 prend en charge la Xbox, la PlayStation 4 et 5, la Switch et la Switch 2, mais ces plateformes sont réservées aux développeurs enregistrés et leur documentation n’est pas publique. Côté web, WebGL2 est prévu pour MonoGame 3.8.7 : une preview <code>3.8.7-preview.1</code> est disponible depuis le 5 décembre 2026. Pour un premier jeu, vise le desktop : c’est déjà trois systèmes avec un seul code.',
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'À retenir',
      html: 'Un seul code source, plusieurs projets de plateforme. Commence par DesktopGL (ou DesktopVK), ajoute Vulkan ou DirectX 12 quand tout fonctionne, et publie une archive par système cible.',
    },
    {
      t: 'p',
      html: 'Ton jeu peut maintenant tourner sur plusieurs plateformes. Dernier chapitre bonus : le rendre jouable par le plus grand nombre grâce aux options d’accessibilité.',
    },
  ],
  quiz: [
    {
      question: 'Quel backend est le nouveau backend OpenGL natif de MonoGame 3.8.6 ?',
      options: ['DesktopGL', 'DesktopGL4', 'WindowsDX12', 'WebGL2'],
      correct: 1,
      explanation:
        'DesktopGL4 est le nouveau backend OpenGL natif (OpenGL 4.1 avec repli 3.1). DesktopGL est le backend historique basé sur SDL.',
    },
    {
      question: 'Quelle commande crée une solution avec les plateformes OpenGL, Vulkan et DirectX 12 ?',
      options: [
        'dotnet new monogame -n DungeonSlime --Platforms gl vk dx12',
        'dotnet new mgdesktopgl -n DungeonSlime --Platforms gl vk dx12',
        'dotnet new monogame -n DungeonSlime --Platforms gl,vk,dx12',
        'dotnet new monogame -n DungeonSlime --AllPlatforms',
      ],
      correct: 0,
      explanation: `Le modèle monogame accepte --Platforms avec des valeurs séparées par des espaces : gl, vk, dx, dx12, android, ios. Dans les modèles ${MONOGAME_VERSION}, gl4 n’est pas accepté.`,
    },
    {
      question: 'Quel backend ne fonctionne pas sur macOS ?',
      options: ['DesktopGL', 'DesktopGL4', 'DesktopVK', 'WindowsDX12'],
      correct: 3,
      explanation:
        'WindowsDX12 est réservé à Windows. DesktopGL, DesktopGL4 et DesktopVK fonctionnent sur Windows, macOS et Linux.',
    },
    {
      question: 'Que faut-il pour compiler les shaders HLSL sur macOS et Linux ?',
      options: ['WINE', 'DirectX 12', 'Le SDK Android', 'Un compte développeur console'],
      correct: 0,
      explanation: 'Le compilateur d’effets mgfxc s’appuie sur DirectX sous Windows et sur WINE sous macOS et Linux.',
    },
  ],
  exercises: [
    {
      title: 'Créer un projet multi-plateformes',
      level: 'Facile',
      prompt:
        'Crée un projet <code>DungeonSlimeMulti</code> avec les plateformes <code>gl</code> et <code>vk</code>, compile la solution, puis lance la version DesktopGL. Repère les dossiers <code>Source</code>, <code>Content</code> et <code>Platforms</code>.',
      hint: 'N’oublie pas <code>dotnet build</code> à la racine avant <code>dotnet run --project Platforms/DesktopGL</code>.',
      solution: `dotnet new install MonoGame.Templates.CSharp
dotnet new monogame -n DungeonSlimeMulti --Platforms gl vk
cd DungeonSlimeMulti
dotnet build
dotnet run --project Platforms/DesktopGL`,
      solutionLang: 'bash',
    },
    {
      title: 'Publier pour Linux depuis Windows',
      level: 'Intermédiaire',
      prompt:
        'Publie la version DesktopGL pour <code>linux-x64</code> en mode autonome, puis vérifie le contenu du dossier <code>publish</code>. Pourquoi le jeu doit-il être testé sur une vraie machine Linux avant diffusion ?',
      hint: 'Regarde les bibliothèques natives et le dossier Content dans la sortie de publication.',
      solution: `dotnet publish Platforms/DesktopGL -c Release -r linux-x64 --self-contained

# Vérifie la présence de :
# - l’exécutable du jeu
# - les bibliothèques natives (SDL, OpenAL, etc.)
# - le dossier Content compilé

# Un test sur une vraie machine Linux reste nécessaire :
# le cross-build ne garantit pas le bon fonctionnement des pilotes
# graphiques, audio et des dépendances système de la distribution cible.`,
      solutionLang: 'bash',
    },
    {
      title: 'Choisir un backend',
      level: 'Défi',
      prompt:
        'Pour chacun de ces besoins, choisis un backend et justifie en une phrase : (1) jeu pixel art à publier sur Windows, macOS et Linux sans dépendance récente ; (2) jeu Windows uniquement qui veut DirectX 12 ; (3) prototype jouable dans un navigateur.',
      hint: 'Relis le tableau des backends et le statut de WebGL2.',
      solution: `1. DesktopGL : c’est le backend historique le plus compatible, avec OpenGL 2.0/3.0 minimum.
   DesktopGL4 convient aussi techniquement (OpenGL 4.1, repli 3.1), mais il n’est
   pas sélectionnable dans le modèle ${MONOGAME_VERSION}.

2. WindowsDX12 : DirectX 12 natif, disponible uniquement sur Windows.

3. WebGL2 : prévu pour MonoGame 3.8.7 ; en attendant, la preview 3.8.7-preview.1
   permet de tester. Ce n’est pas encore un backend stable pour la production.`,
    },
  ],
  sources: [
    {
      label: 'MonoGame — Getting Started (modèle monogame et Content Builder)',
      url: 'https://docs.monogame.net/articles/tutorials/getting_started/index.html',
    },
    {
      label: 'MonoGame.EmptyGame.CSharp — README du modèle',
      url: 'https://github.com/MonoGame/MonoGame.EmptyGame.CSharp',
    },
    {
      label: 'MonoGame 3.8.6 — notes de version',
      url: 'https://monogame.net/blog/2026-10-26-3.8.6-release-2026/',
    },
    {
      label: 'MonoGame — Plateformes supportées',
      url: 'https://docs.monogame.net/articles/getting_started/platforms.html',
    },
  ],
};

export default lesson;
