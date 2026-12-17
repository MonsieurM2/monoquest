import { DOTNET_VERSION, MONOGAME_VERSION } from './version';

export interface GlossaryTerm {
  term: string;
  definition: string;
  slug?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CommonError {
  symptom: string;
  cause: string;
  fix: string;
  slug?: string;
}

export const glossaryTerms: GlossaryTerm[] = [
  {
    term: 'Asset',
    definition:
      'Ressource externe utilisée par le jeu : image, son, police, effet. Elle est compilée par le pipeline de contenu avant d’être chargée.',
    slug: 'content-pipeline',
  },
  {
    term: 'Atlas de textures',
    definition:
      'Une seule grande image qui regroupe plusieurs sprites. Il réduit les changements de texture et améliore les performances.',
    slug: 'atlas',
  },
  {
    term: 'Backend',
    definition:
      'Implémentation concrète du rendu et du son pour une plateforme : DesktopGL, DesktopGL4, DesktopVK, WindowsDX12, etc.',
    slug: 'plateformes',
  },
  {
    term: 'Boucle de jeu',
    definition:
      'Cycle répété qui met à jour la logique (Update) puis dessine l’écran (Draw), généralement 60 fois par seconde.',
    slug: 'game1',
  },
  {
    term: 'Content Builder',
    definition:
      'Nouvelle approche code-first du pipeline de contenu, recommandée depuis MonoGame 3.8.6. Les assets sont déclarés dans Content/Builder/Builder.cs.',
    slug: 'content-pipeline',
  },
  {
    term: 'Content Pipeline',
    definition:
      'Chaîne d’outils qui transforme les fichiers bruts (PNG, WAV, OGG, FX…) en fichiers compilés .xnb optimisés pour le jeu.',
    slug: 'content-pipeline',
  },
  {
    term: 'ContentManager',
    definition:
      'Objet accessible via Content dans Game1, qui charge les assets compilés avec Content.Load<T>("chemin/sans/extension").',
    slug: 'content-pipeline',
  },
  {
    term: 'DeltaTime',
    definition:
      'Temps écoulé depuis l’image précédente, lu dans gameTime.ElapsedGameTime. Il rend les déplacements indépendants de la fréquence d’images.',
    slug: 'game1',
  },
  {
    term: 'Draw',
    definition:
      'Méthode de Game appelée à chaque image pour effacer l’écran et dessiner la scène. Elle ne doit pas modifier la logique du jeu.',
    slug: 'game1',
  },
  {
    term: 'Game1',
    definition:
      'Classe principale du projet, qui hérite de Game. Elle contient Initialize, LoadContent, Update et Draw.',
    slug: 'game1',
  },
  {
    term: 'GameTime',
    definition:
      'Objet passé à Update et Draw qui contient le temps total écoulé et le temps écoulé depuis l’image précédente.',
    slug: 'game1',
  },
  {
    term: 'GraphicsDevice',
    definition:
      'Représentation du GPU et de la cible de rendu. GraphicsDevice.Clear(Color.CornflowerBlue) efface l’écran.',
    slug: 'game1',
  },
  {
    term: 'Gum',
    definition:
      'Bibliothèque d’interface pour MonoGame : panneaux, boutons, sliders, disposition et navigation clavier/manette.',
    slug: 'interface',
  },
  {
    term: 'InputManager',
    definition:
      'Classe du cours qui centralise l’état du clavier, de la souris et de la manette (IsKeyDown, WasKeyJustPressed, LeftThumbStick…). GameController transforme ces entrées en actions de jeu.',
    slug: 'input-manager',
  },
  {
    term: 'MGCB',
    definition:
      'MonoGame Content Builder : l’outil et l’éditeur historique du pipeline de contenu, piloté par le fichier Content.mgcb.',
    slug: 'content-pipeline',
  },
  {
    term: 'MonoGame',
    definition:
      'Framework open source en C# pour créer des jeux 2D et 3D sur Windows, macOS, Linux, mobile et consoles.',
    slug: 'monogame',
  },
  {
    term: 'NuGet',
    definition:
      'Gestionnaire de paquets .NET. Les bibliothèques comme MonoGame.Framework.DesktopGL ou Gum.MonoGame s’installent avec dotnet add package.',
    slug: 'installation',
  },
  {
    term: 'Pixel shader',
    definition:
      'Programme exécuté pour chaque fragment d’image, qui calcule la couleur finale. Écrit en HLSL dans un fichier .fx.',
    slug: 'shaders',
  },
  {
    term: 'RenderTarget2D',
    definition:
      'Texture dans laquelle on peut dessiner hors écran, puis réutiliser comme image (décor fixe, effet, mini-carte).',
    slug: 'debogage',
  },
  {
    term: 'Scene',
    definition:
      'Écran ou état du jeu (titre, jeu, pause, game over) avec son propre chargement, sa mise à jour et son rendu.',
    slug: 'scenes',
  },
  {
    term: 'SpriteBatch',
    definition: 'Objet de MonoGame qui regroupe les dessins 2D entre Begin() et End() pour les envoyer au GPU.',
    slug: 'textures',
  },
  {
    term: 'SpriteFont',
    definition:
      'Police compilée par le pipeline de contenu, utilisée avec SpriteBatch.DrawString pour afficher du texte.',
    slug: 'texte',
  },
  {
    term: 'StorageContainer',
    definition:
      'API de sauvegarde réintroduite dans MonoGame 3.8.6 (preview), disponible sur les backends natifs. Elle regroupe les fichiers et valide l’écriture avec Commit().',
    slug: 'sauvegarde',
  },
  {
    term: 'Texture2D',
    definition:
      'Image chargée en mémoire GPU, dessinée avec SpriteBatch.Draw. On la charge via Content.Load<Texture2D>.',
    slug: 'textures',
  },
  {
    term: 'Tilemap',
    definition:
      'Carte composée de tuiles disposées sur une grille, souvent construite à partir d’un atlas et d’un éditeur comme Tiled.',
    slug: 'tilemaps',
  },
  {
    term: 'Update',
    definition:
      'Méthode de Game appelée à chaque image pour lire les entrées, déplacer les objets et résoudre les collisions.',
    slug: 'game1',
  },
  {
    term: 'XNB',
    definition:
      'Format de fichier compilé produit par le pipeline de contenu. Le jeu charge ces fichiers, pas les images ou sons d’origine.',
    slug: 'content-pipeline',
  },
  {
    term: '.NET',
    definition:
      'Plateforme d’exécution et SDK utilisés par MonoGame. Le parcours recommande .NET 10 (LTS), supporté jusqu’en novembre 2028.',
    slug: 'installation',
  },
];

export const faqItems: FaqItem[] = [
  {
    question: 'MonoGame est-il gratuit ?',
    answer:
      'Oui. MonoGame est un framework open source sous licence MIT. Tu peux créer et publier des jeux gratuitement ou commercialement, sans royalties.',
  },
  {
    question: 'Faut-il déjà savoir programmer en C# ?',
    answer:
      'Les bases suffisent : variables, conditions, boucles, classes et méthodes. Le guide « Les bases de C# » couvre exactement le vocabulaire utilisé dans le parcours.',
  },
  {
    question: 'Quelle version de .NET et de MonoGame faut-il installer ?',
    answer: `MonoGame ${MONOGAME_VERSION} et le SDK .NET ${DOTNET_VERSION}. .NET 9 et .NET 8 ne sont plus supportés depuis le 10 novembre 2026. Le projet classique du parcours cible net9.0 mais se compile avec le SDK .NET ${DOTNET_VERSION}.`,
  },
  {
    question: 'Quelle différence entre mgdesktopgl et monogame ?',
    answer:
      'mgdesktopgl crée un seul projet desktop (net9.0) avec l’éditeur MGCB : c’est le modèle classique utilisé par le parcours. monogame (alias mg-emptygame) crée une solution net10.0 multi-plateformes avec le Content Builder : c’est la voie recommandée pour un nouveau projet.',
  },
  {
    question: 'MGCB ou Content Builder : lequel choisir ?',
    answer:
      'Pour suivre ce parcours ou reprendre un projet existant, garde MGCB. Pour un nouveau projet, utilise le Content Builder, recommandé par la documentation officielle depuis MonoGame 3.8.6. Un guide de migration existe.',
  },
  {
    question: 'Pourquoi la fenêtre est-elle bleu bleuet au départ ?',
    answer:
      'Color.CornflowerBlue est la couleur d’effacement par défaut du modèle MonoGame. Si tu vois cette fenêtre, ton installation fonctionne.',
  },
  {
    question: 'Quelle version de Gum utiliser ?',
    answer:
      'Le tutoriel officiel utilise Gum.MonoGame 2026.5.8.1, et le code du chapitre 17 fonctionne tel quel avec cette version. La dernière stable est 2026.10.1.1 ; depuis juin 2026, l’espace de noms MonoGameGum est remplacé par Gum.',
  },
  {
    question: 'Où est enregistrée ma progression ?',
    answer:
      'Dans le stockage local de ton navigateur (localStorage), sans compte ni cookie. Effacer les données du site ou utiliser la réinitialisation du parcours efface chapitres terminés, scores et notes personnelles.',
  },
  {
    question: 'Ce site est-il le tutoriel officiel MonoGame ?',
    answer:
      'Non. MonoQuest est une adaptation française non officielle du tutoriel « Building 2D Games with MonoGame » de Christopher Whitley, publié par la MonoGame Foundation.',
  },
  {
    question: 'Que faire après le parcours ?',
    answer:
      'Termine les cinq chapitres bonus, refais le quiz final, puis crée ton propre jeu : change les assets, ajoute un niveau, publie une version sur itch.io et demande des retours.',
  },
];

export const commonErrors: CommonError[] = [
  {
    symptom: 'ContentLoadException ou FileNotFoundException au lancement',
    cause:
      'Le chemin passé à Content.Load est faux, contient l’extension, ou l’asset n’a pas été ajouté au projet de contenu.',
    fix: 'Écris le chemin sans Content ni extension (ex. "images/slime"), ajoute le fichier dans Content.mgcb (ou Builder.cs), puis reconstruis.',
    slug: 'content-pipeline',
  },
  {
    symptom: 'Erreur NETSDK1045 : le SDK ne prend pas en charge la cible',
    cause: 'Le SDK .NET installé est plus ancien que la version ciblée par le projet ou le modèle.',
    fix: 'Installe le SDK .NET 10, ferme puis rouvre le terminal, et vérifie avec dotnet --version.',
    slug: 'installation',
  },
  {
    symptom: 'MGCB introuvable ou dotnet tool échoue au premier build',
    cause: 'Les outils locaux déclarés dans .config/dotnet-tools.json ne sont pas restaurés.',
    fix: 'Exécute dotnet tool restore à la racine du projet, puis relance dotnet run.',
    slug: 'installation',
  },
  {
    symptom: 'Le type ou l’espace de noms MonoGameGum est introuvable',
    cause: 'Une version récente de Gum (2026.10.x) utilise using Gum; au lieu de using MonoGameGum;.',
    fix: 'Reste sur Gum.MonoGame 2026.5.8.1 pour le code du parcours, ou remplace using MonoGameGum; par using Gum; et adapte les types concernés.',
    slug: 'interface',
  },
  {
    symptom: 'Le jeu publié ne trouve pas son contenu',
    cause:
      'Le dossier Content compilé n’a pas été copié dans l’archive ou l’exécutable est lancé depuis un autre dossier.',
    fix: 'Copie tout le dossier publish (exécutable, DLL, Content) et lance l’exécutable depuis son propre dossier.',
    slug: 'publication',
  },
  {
    symptom: 'Écran noir ou rien ne s’affiche',
    cause: 'Draw n’appelle pas SpriteBatch.Begin/End, ou les sprites sont dessinés hors de l’écran.',
    fix: 'Vérifie l’ordre Begin, Draw, End et affiche les positions à l’écran avec Debug.WriteLine.',
    slug: 'textures',
  },
  {
    symptom: 'Le déplacement dépend de la fréquence d’images',
    cause: 'La vitesse est ajoutée en pixels par image au lieu de pixels par seconde.',
    fix: 'Multiplie la vitesse par (float)gameTime.ElapsedGameTime.TotalSeconds.',
    slug: 'game1',
  },
  {
    symptom: 'Erreur de compilation d’un shader sur macOS ou Linux',
    cause: 'mgfxc a besoin de WINE pour compiler les effets HLSL hors Windows.',
    fix: 'Installe WINE, ou publie depuis Windows. Teste toujours le build final sur chaque système cible.',
    slug: 'plateformes',
  },
];
