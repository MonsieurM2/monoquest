import type { Lesson } from '../../types';
import { code } from './shared';

const lesson: Lesson = {
  slug: 'interface',
  chapter: 17,
  module: 'pro',
  title: 'Une interface utilisateur avec Gum',
  navTitle: 'L’interface avec Gum',
  description:
    'Ancrage, docking, focus et accessibilité : construis des menus jouables au clavier, à la souris et à la manette avec Gum.',
  duration: 50,
  objectives: [
    'Comprendre les principes de disposition d’une UI de jeu',
    'Installer et initialiser Gum dans MonoGame',
    'Créer des panneaux, boutons et sliders',
    'Gérer le focus clavier et manette',
    'Personnaliser les contrôles Gum avec l’atlas du jeu',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Une interface de jeu n’est pas une page web. Elle doit rester lisible à distance, se naviguer à la manette, réagir au survol et ne jamais voler le focus au jeu. Construire tout cela à la main est long ; <strong>Gum</strong> fournit la disposition, les contrôles et la navigation.',
    },
    { t: 'h2', text: 'Les principes : hiérarchie, ancrage, docking' },
    {
      t: 'list',
      items: [
        '<strong>Hiérarchie</strong> : un panneau contient des boutons, qui contiennent du texte. Les transformations du parent s’appliquent aux enfants.',
        '<strong>Ancrage</strong> : un bouton ancré en bas à gauche reste en bas à gauche quand la fenêtre change de taille.',
        '<strong>Docking</strong> : un panneau en <code>Fill</code> occupe tout l’espace disponible ; un panneau en <code>Top</code> prend toute la largeur et la hauteur dont il a besoin.',
        '<strong>Focus</strong> : un seul élément reçoit les entrées clavier/manette à la fois. Gum gère le cycle Tab et les flèches.',
      ],
    },
    {
      t: 'image',
      src: '/images/title-unstyled.png',
      alt: 'Écran-titre de Dungeon Slime avec les contrôles Gum non stylés',
      caption: 'Les contrôles Gum par défaut, avant personnalisation. Image : tutoriel officiel.',
      wide: true,
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Pourquoi Gum plutôt qu’une UI maison ?',
      html: 'Gum résout la disposition responsive, la navigation clavier/manette, les états visuels (survol, appui, désactivé) et la hiérarchie. C’est un moteur d’interface complet, utilisé aussi hors de MonoGame.',
    },
    { t: 'h2', text: 'Installer Gum' },
    {
      t: 'code',
      lang: 'bash',
      title: 'Terminal, à la racine de la solution',
      code: `dotnet add DungeonSlime/DungeonSlime.csproj package Gum.MonoGame --version 2026.11.2.1`,
    },
    {
      t: 'p',
      html: 'Le tutoriel officiel épingle <strong>Gum.MonoGame 2026.11.2.1</strong> pour garantir la compatibilité du code de ce chapitre. La dernière stable sur NuGet est <code>2026.12.2.1</code> (décembre 2026). La migration « Migrating to 2026 May » a unifié l’ancien espace de noms <code>MonoGameGum</code> dans <code>Gum</code> : les services s’appellent désormais <code>Gum.GumService</code>, les visuels <code>Gum.GueDeriving</code>, et les touches de <code>Gum.Forms.Input.Keys</code> pour la navigation. Tout le code ci-dessous est écrit pour <code>2026.11.2.1</code> ; consulte la documentation Gum avant de passer à une version plus récente.',
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Vérifier l’installation',
      html: 'Ouvre <code>DungeonSlime.csproj</code> : la ligne <code>&lt;PackageReference Include="Gum.MonoGame" Version="2026.11.2.1" /&gt;</code> doit apparaître. Gum est ajouté au projet de jeu, pas à la bibliothèque <code>MonoGameLibrary</code>.',
    },
    { t: 'h2', text: 'Ajouter le son de l’interface' },
    {
      t: 'p',
      html: 'Les boutons et les sliders jouent un petit son à chaque interaction. Télécharge <a href="https://raw.githubusercontent.com/MonoGame/MonoGame.Samples/72b2024e752f9a8f19bb46f06a833c5c6cd9e218/Tutorials/learn-monogame-2d/src/23-Completing-The-Game/DungeonSlime/Content/audio/ui.wav" target="_blank" rel="noreferrer"><code>ui.wav</code></a>, enregistre-le sous <code>Content/audio/ui.wav</code>, puis ajoute-le au projet de contenu avec l’éditeur MGCB : clic droit sur le dossier <code>audio</code>, <em>Add &gt; Existing Item…</em>, sélectionne le fichier et vérifie que le <em>Processor</em> est <em>Sound Effect</em>. Enregistre.',
    },
    {
      t: 'code',
      lang: 'text',
      title: 'Content/Content.mgcb — entrée attendue',
      code: `#begin audio/ui.wav
/importer:WavImporter
/processor:SoundEffectProcessor
/processorParam:Quality=Best
/build:audio/ui.wav`,
    },
    { t: 'h2', text: 'Initialiser Gum dans Game1' },
    {
      t: 'p',
      html: 'Gum est un service global : on l’initialise une seule fois, dans <code>Game1</code>, après <code>base.Initialize()</code> et avant de changer de scène. Ajoute les directives <code>using Gum.Forms;</code> et <code>using Gum.Forms.Controls;</code> en haut de <code>Game1.cs</code>, puis la méthode suivante :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Game1.cs — InitializeGum',
      code: `using Gum.Forms;
using Gum.Forms.Controls;

private void InitializeGum()
{
    // Initialise le service Gum avec les visuels par défaut V3.
    Gum.GumService.Default.Initialize(this, DefaultVisualsVersion.V3);

    // Indique à Gum quel ContentManager utiliser : celui de Core.
    Gum.GumService.Default.ContentLoader.XnaContentManager = Core.Content;

    // Enregistre le clavier et les manettes pour la navigation dans l'interface.
    FrameworkElement.KeyboardsForUiControl.Add(Gum.GumService.Default.Keyboard);
    FrameworkElement.GamePadsForUiControl.AddRange(Gum.GumService.Default.Gamepads);

    // Les flèches haut et bas naviguent aussi dans l'interface.
    FrameworkElement.TabReverseKeyCombos.Add(
        new KeyCombo() { PushedKey = Gum.Forms.Input.Keys.Up });
    FrameworkElement.TabKeyCombos.Add(
        new KeyCombo() { PushedKey = Gum.Forms.Input.Keys.Down });

    // Les visuels UI sont dessinés à un quart de la résolution : le canvas fait
    // un quart de la fenêtre, puis Gum zoome d'un facteur 4.
    Gum.GumService.Default.CanvasWidth =
        GraphicsDevice.PresentationParameters.BackBufferWidth / 4.0f;
    Gum.GumService.Default.CanvasHeight =
        GraphicsDevice.PresentationParameters.BackBufferHeight / 4.0f;
    Gum.GumService.Default.Renderer.Camera.Zoom = 4.0f;
}`,
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Game1.cs — appeler InitializeGum dans Initialize',
      code: `protected override void Initialize()
{
    base.Initialize();

    // ... musique, etc.

    // Initialise Gum avant de créer la première scène.
    InitializeGum();

    // Démarre le jeu avec la scène du titre.
    ChangeScene(new TitleScene());
}`,
    },
    {
      t: 'p',
      html: 'Le canvas est volontairement à un quart de la résolution : les assets UI restent petits, puis Gum zoome d’un facteur 4.',
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Un seul service Gum',
      html: 'Gum est un service global. Initialise-le une seule fois dans Game1, pas dans chaque scène. Les scènes créent et détruisent leurs éléments, mais ne réinitialisent pas le service.',
    },
    { t: 'h2', text: 'Intégrer Gum à la boucle de jeu' },
    {
      t: 'p',
      html: 'Une scène qui affiche une interface Gum doit appeler Gum à trois endroits : nettoyer la racine quand elle crée son interface, mettre à jour Gum dans <code>Update</code>, et dessiner Gum dans <code>Draw</code> après le dernier <code>SpriteBatch.End()</code>. Sans ces appels, l’interface ne s’affiche pas ou ne réagit pas.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'TitleScene.cs — les trois points d’intégration',
      code: `// Dans Initialize(), après base.Initialize() :
InitializeUI();

// Dans InitializeUI() : efface l'interface de la scène précédente.
Gum.GumService.Default.Root.Children.Clear();
CreateTitlePanel();
CreateOptionsPanel();

// Dans Update(GameTime gameTime) :
Gum.GumService.Default.Update(gameTime);

// Dans Draw(GameTime gameTime), après le dernier Core.SpriteBatch.End() :
Gum.GumService.Default.Draw();`,
    },
    {
      t: 'p',
      html: 'Dans <code>GameScene</code>, <code>GameSceneUI</code> délègue ces mêmes appels à Gum (chapitre 18). Ici, tu les ajoutes dans <code>TitleScene</code> pour que l’écran-titre affiche ses boutons et ses sliders.',
    },
    { t: 'h2', text: 'Construire l’écran-titre' },
    {
      t: 'p',
      html: 'Remplace le contenu de <code>DungeonSlime/Scenes/TitleScene.cs</code> par la version complète ci-dessous. Elle conserve le titre et le fond défilant du chapitre 16, puis ajoute l’interface Gum par défaut : un panneau principal avec les boutons <em>Start</em> et <em>Options</em>, et un panneau d’options avec le texte « OPTIONS », les deux sliders de volume et le bouton <em>Back</em>.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Scenes/TitleScene.cs — contrôles Gum par défaut',
      code: code.titleScene20,
    },
    {
      t: 'p',
      html: 'Un <code>Panel</code> est un conteneur invisible qui remplit l’écran. Les boutons sont ancrés en bas, à gauche et à droite. <code>AddToRoot()</code> attache le panneau à la racine Gum ; <code>AddChild</code> construit la hiérarchie. Le focus initial est donné au bouton Start pour que la manette fonctionne immédiatement.',
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'ValueChanged vs ValueChangeCompleted',
      html: '<code>ValueChanged</code> se déclenche à chaque cran pendant le glissement ; <code>ValueChangeCompleted</code> au relâchement. Utilise le premier pour appliquer le volume en direct, le second pour sauvegarder la préférence ou jouer un son.',
    },
    { t: 'h2', text: 'Personnaliser l’interface' },
    {
      t: 'p',
      html: 'Gum fournit des visuels par défaut fonctionnels, mais génériques. Comme dans le chapitre 21 du tutoriel officiel, on remplace les contrôles par des éléments dessinés dans l’atlas du jeu : boutons animés, sliders sur mesure et police bitmap. Gum est conçu pour cela :',
    },
    {
      t: 'list',
      items: [
        '<strong>Hiérarchie de conteneurs</strong> : chaque contrôle est un visuel composé d’enfants (fond, texte, curseur) dont on règle la taille et les unités (<code>WidthUnits</code>, <code>RelativeToChildren</code>…).',
        '<strong>Visuels et états</strong> : un bouton expose des états <code>Enabled</code>, <code>Focused</code>, <code>Highlighted</code>, <code>HighlightedFocused</code> ; on associe à chacun un rendu.',
        '<strong>Chaînes d’animation</strong> : un <code>NineSliceRuntime</code> peut jouer une <code>AnimationChain</code> image par image quand le bouton a le focus.',
        '<strong>Entrées et focus</strong> : les événements <code>KeyDown</code> et <code>RollOn</code> ajoutent la navigation aux flèches et le focus au survol de la souris.',
      ],
    },
    { t: 'h3', text: 'Mettre à jour les ressources' },
    {
      t: 'p',
      html: 'Le nouvel atlas UI fait 512 × 512 pixels. Il contient les glyphes de la police bitmap et les sprites des boutons, des sliders et des panneaux ; le slime, la chauve-souris et les tuiles ont été déplacés. Télécharge <a href="https://raw.githubusercontent.com/MonoGame/MonoGame.Samples/72b2024e752f9a8f19bb46f06a833c5c6cd9e218/Tutorials/learn-monogame-2d/src/23-Completing-The-Game/DungeonSlime/Content/images/atlas.png" target="_blank" rel="noreferrer"><code>atlas.png</code></a> (le même fichier que <a href="/images/gum-atlas.png" target="_blank" rel="noreferrer"><code>/images/gum-atlas.png</code></a>) et enregistre-le dans <code>Content/images/atlas.png</code> en remplaçant l’ancien.',
    },
    {
      t: 'p',
      html: 'Remplace ensuite le contenu de <code>Content/images/atlas-definition.xml</code> par le suivant. Les régions du slime et de la chauve-souris sont repositionnées, les régions de l’interface sont ajoutées, et l’animation <code>focused-button-animation</code> fait pulser le bouton qui a le focus.',
    },
    {
      t: 'code',
      lang: 'xml',
      title: 'Content/images/atlas-definition.xml',
      code: `<?xml version="1.0" encoding="utf-8"?>
<TextureAtlas>
    <Texture>images/atlas</Texture>
    <Regions>
        <Region name="slime-1" x="340" y="0" width="20" height="20" />
        <Region name="slime-2" x="340" y="20" width="20" height="20" />
        <Region name="bat-1" x="340" y="40" width="20" height="20" />
        <Region name="bat-2" x="340" y="60" width="20" height="20" />
        <Region name="bat-3" x="360" y="0" width="20" height="20" />
        <Region name="unfocused-button" x="259" y="80" width="65" height="14" />
        <Region name="focused-button-1" x="259" y="94" width="65" height="14" />
        <Region name="focused-button-2" x="259" y="109" width="65" height="14" />
        <Region name="panel-background" x="324" y="97" width="15" height="15" />
        <Region name="slider-off-background" x="341" y="96" width="11" height="10" />
        <Region name="slider-middle-background" x="345" y="81" width="3" height="3" />
        <Region name="slider-max-background" x="354" y="96" width="11" height="10" />
    </Regions>
    <Animations>
        <Animation name="slime-animation" delay="200">
            <Frame region="slime-1" />
            <Frame region="slime-2" />
        </Animation>
        <Animation name="bat-animation" delay="200">
            <Frame region="bat-1" />
            <Frame region="bat-2" />
            <Frame region="bat-1" />
            <Frame region="bat-3" />
        </Animation>
        <Animation name="focused-button-animation" delay="300">
            <Frame region="focused-button-1" />
            <Frame region="focused-button-2" />
        </Animation>
    </Animations>
</TextureAtlas>`,
    },
    {
      t: 'p',
      html: 'Les tuiles sont aussi déplacées dans le nouvel atlas. Remplace le contenu de <code>Content/images/tilemap-definition.xml</code> par celui-ci (seule la région du tileset change) :',
    },
    {
      t: 'code',
      lang: 'xml',
      title: 'Content/images/tilemap-definition.xml',
      code: `<?xml version="1.0" encoding="utf-8"?>
<Tilemap>
    <Tileset region="260 0 80 80" tileWidth="20" tileHeight="20">images/atlas</Tileset>
    <Tiles>
        00 01 02 01 02 01 02 01 02 01 02 01 02 01 02 03
        04 05 05 06 05 05 06 05 05 06 05 05 06 05 05 07
        08 09 09 09 09 09 09 09 09 09 09 09 09 09 09 11
        04 09 09 09 09 09 09 09 10 09 09 09 09 10 09 07
        08 09 10 09 09 09 09 09 09 09 09 09 09 09 09 11
        04 09 09 09 09 09 09 09 09 09 09 09 09 09 09 07
        08 10 09 09 09 09 09 09 09 09 10 09 09 09 09 11
        04 09 09 09 09 09 10 09 09 09 09 09 09 09 09 07
        12 13 14 13 14 13 14 13 14 13 14 13 14 13 14 15
    </Tiles>
</Tilemap>`,
    },
    {
      t: 'p',
      html: 'MonoGame ne dessine pas les polices <code>.fnt</code> : Gum les lit directement. Télécharge <a href="https://raw.githubusercontent.com/MonoGame/MonoGame.Samples/72b2024e752f9a8f19bb46f06a833c5c6cd9e218/Tutorials/learn-monogame-2d/src/23-Completing-The-Game/DungeonSlime/Content/fonts/04b_30.fnt" target="_blank" rel="noreferrer"><code>04b_30.fnt</code></a> et enregistre-le dans <code>Content/fonts/04b_30.fnt</code>. Dans l’éditeur MGCB, ajoute-le au dossier <code>fonts</code> (<em>Add &gt; Existing Item…</em>) et règle sa <em>Build Action</em> sur <strong>Copy</strong> : le Content Pipeline ne compile pas ce format, il le recopie tel quel.',
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Comment fonctionne la police bitmap',
      html: 'Le fichier <code>04b_30.fnt</code> est un descripteur de police AngelCode BMFont. Chaque glyphe est un rectangle de l’atlas <code>atlas.png</code> ; le <code>.fnt</code> donne ses coordonnées. Gum charge ce fichier avec <code>UseCustomFont = true</code> et <code>CustomFontFile = "fonts/04b_30.fnt"</code>. C’est pour cela que les glyphes ont été ajoutés en haut à gauche du nouvel atlas.',
    },
    {
      t: 'code',
      lang: 'text',
      title: 'Content/Content.mgcb — entrée attendue pour la police Gum',
      code: `#begin fonts/04b_30.fnt
/copy:fonts/04b_30.fnt`,
    },
    {
      t: 'p',
      html: 'Gum anime ses contrôles avec des coordonnées de texture normalisées, entre 0 et 1. Ajoute ces quatre propriétés à <code>TextureRegion.cs</code>, dans <code>MonoGameLibrary/Graphics</code> (voici le fichier complet à jour) :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Graphics/TextureRegion.cs',
      code: code.textureRegion23,
    },
    {
      t: 'p',
      html: 'Les coordonnées sont calculées en divisant les bords du rectangle source par la taille de la texture. <code>AnimatedButton</code> et <code>OptionsSlider</code> s’en servent pour construire leurs images et leurs animations à partir des régions de l’atlas.',
    },
    { t: 'h3', text: 'Créer le bouton animé AnimatedButton' },
    {
      t: 'p',
      html: 'Crée le dossier <code>UI</code> dans <code>DungeonSlime</code>, puis le fichier <code>DungeonSlime/UI/AnimatedButton.cs</code> avec le code ci-dessous. La classe dérive de <code>Button</code> : elle remplace le visuel par défaut par un <code>NineSliceRuntime</code> qui affiche l’image du bouton et joue l’animation <code>focused-button-animation</code> quand le bouton a le focus.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/UI/AnimatedButton.cs',
      code: code.animatedButton,
    },
    {
      t: 'p',
      html: 'Trois points à retenir : le fond est un <em>nine-slice</em> (les coins ne se déforment pas quand le bouton s’étire) ; les états <code>Enabled</code>, <code>Focused</code>, <code>Highlighted</code> et <code>HighlightedFocused</code> choisissent la chaîne d’animation ; <code>KeyDown</code> ajoute la navigation aux flèches gauche/droite et <code>RollOn</code> donne le focus au survol de la souris.',
    },
    { t: 'h3', text: 'Créer le slider personnalisé OptionsSlider' },
    {
      t: 'p',
      html: 'Crée <code>DungeonSlime/UI/OptionsSlider.cs</code>. Cette classe dérive de <code>Slider</code> et reconstruit entièrement son visuel : un fond, un libellé, la piste, le curseur et le remplissage, tous dessinés avec les régions de l’atlas. Elle ajoute une propriété <code>Text</code> pour afficher « MUSIC » ou « SFX » à gauche du slider.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/UI/OptionsSlider.cs',
      code: code.optionsSlider,
    },
    { t: 'h3', text: 'Utiliser les contrôles personnalisés dans TitleScene' },
    {
      t: 'p',
      html: 'Remplace enfin <code>TitleScene.cs</code> par la version qui charge l’atlas et utilise <code>AnimatedButton</code> et <code>OptionsSlider</code> :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Scenes/TitleScene.cs — version personnalisée',
      code: code.titleScene21,
    },
    {
      t: 'list',
      items: [
        'Le <code>using DungeonSlime.UI;</code> donne accès à <code>AnimatedButton</code> et <code>OptionsSlider</code>.',
        '<code>LoadContent</code> charge l’atlas avec <code>TextureAtlas.FromFile(Core.Content, "images/atlas-definition.xml")</code> et le stocke dans <code>_atlas</code>.',
        'Les boutons deviennent des <code>AnimatedButton(_atlas)</code> et les sliders des <code>OptionsSlider(_atlas)</code> avec un <code>Name</code> et un <code>Text</code>.',
        'Le texte « OPTIONS » utilise la police bitmap : <code>UseCustomFont = true</code>, <code>CustomFontFile = "fonts/04b_30.fnt"</code> et <code>FontScale = 0.5f</code>.',
      ],
    },
    {
      t: 'p',
      html: 'Dans le tutoriel officiel, le chapitre 21 restyle aussi le panneau de pause de <code>GameScene</code>. Dans ce parcours, toute l’interface de la scène de jeu (score, pause, game over) est rassemblée dans <code>GameSceneUI</code> au chapitre 18 : ton <code>GameScene</code> actuel continue de compiler avec ce nouveau <code>TitleScene</code>.',
    },
    {
      t: 'p',
      html: 'Lance le jeu avec <code>dotnet run --project DungeonSlime</code> depuis la racine de la solution. Vérifie que les boutons ont le visuel du donjon, que le bouton qui a le focus pulse, que <em>Options</em> ouvre les deux sliders et que <em>Back</em> revient à l’écran-titre.',
    },
    { t: 'h2', text: 'Accessibilité : les réflexes' },
    {
      t: 'list',
      items: [
        'Un contraste suffisant entre le texte et le fond ; ne compte pas sur la couleur seule pour transmettre une information.',
        'Un focus visible et un ordre de navigation logique (Tab, flèches).',
        'Des contrôles remappables, ou au moins plusieurs périphériques supportés.',
        'Des tailles de texte lisibles à distance, pas seulement sur ton écran de développeur.',
        'Une option pour réduire les effets de mouvement, les flashs et le shake.',
      ],
    },
    {
      t: 'p',
      html: 'L’interface est en place. Dans le prochain chapitre, tu assembles le serpent, les collectibles, le score et les états de jeu pour obtenir une boucle complète.',
    },
  ],
  quiz: [
    {
      question: 'Que fait Dock(Fill) sur un panneau ?',
      options: [
        'Il le place en haut de l’écran',
        'Il l’étire pour occuper tout l’espace disponible du parent',
        'Il le centre horizontalement',
        'Il le rend invisible',
      ],
      correct: 1,
      explanation:
        'Fill occupe tout l’espace du parent. Les autres modes (Top, Bottom, Left, Right) prennent une bande.',
    },
    {
      question: 'Pourquoi donner IsFocused = true à un bouton ?',
      options: [
        'Pour changer sa couleur',
        'Pour que les entrées clavier et manette agissent sur lui dès l’ouverture',
        'Pour le rendre cliquable à la souris',
        'Pour le charger en mémoire',
      ],
      correct: 1,
      explanation:
        'Le focus détermine quel contrôle reçoit les entrées de navigation et de validation. Sans focus initial, la manette ne fait rien.',
    },
    {
      question: 'Quel événement de Slider se déclenche au relâchement ?',
      options: ['ValueChanged', 'ValueChangeCompleted', 'Click', 'FocusChanged'],
      correct: 1,
      explanation: 'ValueChangeCompleted signale la fin du glissement, idéal pour sauvegarder ou valider la valeur.',
    },
    {
      question: 'Pourquoi le canvas Gum est-il à un quart de la résolution ?',
      options: [
        'Pour économiser la mémoire des assets UI et zoomer le rendu',
        'Parce que Gum ne supporte pas 1280 × 720',
        'Pour accélérer les collisions',
        'Pour éviter le Content Pipeline',
      ],
      correct: 0,
      explanation:
        'Les assets UI sont créés en petite résolution puis zoomés ×4. Cela réduit la taille de l’atlas et garde un rendu net.',
    },
  ],
  exercises: [
    {
      title: 'Ajouter un bouton Quitter',
      level: 'Facile',
      prompt:
        'Ajoute un bouton « Quit » à droite du bouton Options, qui appelle <code>Core.Instance.Exit()</code>. Fais-le d’abord avec un <code>Button</code> Gum par défaut, puis avec un <code>AnimatedButton(_atlas)</code> dans la version personnalisée de <code>TitleScene</code>.',
      hint: 'Ancre-le en BottomRight et décale son X pour ne pas chevaucher Options. Un AnimatedButton prend l’atlas en paramètre et règle sa largeur tout seul.',
      solution: `// Version Gum par défaut (TitleScene-20) :
var quitButton = new Button();
quitButton.Anchor(Gum.Wireframe.Anchor.BottomRight);
quitButton.X = -130;
quitButton.Y = -12;
quitButton.Width = 70;
quitButton.Text = "Quit";
quitButton.Click += (_, _) => Core.Instance.Exit();
_titleScreenButtonsPanel.AddChild(quitButton);

// Version personnalisée (TitleScene-21) : remplace new Button() par
// new AnimatedButton(_atlas) et retire la ligne quitButton.Width = 70;
// Sa largeur s'adapte au texte.`,
      solutionLang: 'csharp',
    },
    {
      title: 'Slider de volume des effets',
      level: 'Intermédiaire',
      prompt:
        'Ajoute un second slider pour le volume des effets sonores, initialisé avec <code>Core.Audio.SoundEffectVolume</code>, et branche-le sur le contrôleur audio.',
      hint: 'Le slider va de 0 à 1. ValueChanged donne la nouvelle valeur en float. Dans la version personnalisée, utilise <code>new OptionsSlider(_atlas)</code> avec <code>Name = "SfxSlider"</code> et <code>Text = "SFX"</code>.',
      solution: `var sfxSlider = new Slider();
sfxSlider.Anchor(Gum.Wireframe.Anchor.Top);
sfxSlider.Y = 60f;
sfxSlider.Minimum = 0;
sfxSlider.Maximum = 1;
sfxSlider.Value = Core.Audio.SoundEffectVolume;
sfxSlider.ValueChanged += (_, _) =>
{
    Core.Audio.SoundEffectVolume = (float)sfxSlider.Value;
};
_optionsPanel.AddChild(sfxSlider);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Navigation accessible',
      level: 'Défi',
      prompt: 'Décris trois améliorations d’accessibilité pour ton écran-titre, au-delà du contraste et du focus.',
      hint: 'Pense aux contrôles, aux animations, aux sous-titres et à la lisibilité.',
      solution:
        '1) Proposer un remappage des touches et afficher les contrôles actuels dans le menu. 2) Ajouter une option « réduire les animations » qui coupe le défilement du fond, les flashs et les secousses d’écran. 3) Sous-titrer ou accompagner d’une icône les sons importants, et ne jamais dépendre uniquement d’un signal sonore pour une information de jeu.',
    },
  ],
  sources: [
    {
      label: 'Chapitre 19 officiel — User Interface Fundamentals',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/19_user_interface_fundamentals/index.html',
    },
    {
      label: 'Chapitre 20 officiel — Implementing UI with Gum',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/20_implementing_ui_with_gum/index.html',
    },
    {
      label: 'Chapitre 21 officiel — Customizing Gum UI',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/21_customizing_gum_ui/index.html',
    },
    {
      label: 'Documentation Gum',
      url: 'https://docs.flatredball.com/gum/code/about',
    },
    {
      label: 'Gum — Guide de mise à jour',
      url: 'https://docs.flatredball.com/gum/gum-tool/upgrading',
    },
  ],
};

export default lesson;
