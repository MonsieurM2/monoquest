import type { Lesson } from '../../types';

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
      title: 'Terminal, à la racine du projet',
      code: `dotnet add DungeonSlime.csproj package Gum.MonoGame --version 2026.5.8.1`,
    },
    {
      t: 'p',
      html: 'La version utilisée par le tutoriel officiel est <code>2026.5.8.1</code>. La dernière stable de Gum est <code>2026.10.1.1</code> (1er octobre 2026). Depuis Gum 2026 June, l’espace de noms <code>MonoGameGum</code> est unifié dans <code>Gum</code> : avec une version récente, remplace <code>using MonoGameGum;</code> par <code>using Gum;</code>. L’ancien <code>GumService</code> compile encore avec un avertissement, mais certains types comme <code>WindowZoomMode</code> ou les entrées (<code>Gum.Input</code>) ont changé. En restant sur <code>2026.5.8.1</code>, le code ci-dessous fonctionne tel quel.',
    },
    { t: 'h2', text: 'Initialiser Gum dans Game1' },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Game1.cs — extrait',
      code: `using MonoGameGum;
using Gum.Forms;
using Gum.Forms.Controls;

private void InitializeGum()
{
    GumService.Default.Initialize(this, DefaultVisualsVersion.V3);
    GumService.Default.ContentLoader.XnaContentManager = Core.Content;

    FrameworkElement.KeyboardsForUiControl.Add(GumService.Default.Keyboard);
    FrameworkElement.GamePadsForUiControl.AddRange(GumService.Default.Gamepads);

    FrameworkElement.TabReverseKeyCombos.Add(
        new KeyCombo() { PushedKey = Microsoft.Xna.Framework.Input.Keys.Up });
    FrameworkElement.TabKeyCombos.Add(
        new KeyCombo() { PushedKey = Microsoft.Xna.Framework.Input.Keys.Down });

    GumService.Default.CanvasWidth =
        GraphicsDevice.PresentationParameters.BackBufferWidth / 4.0f;
    GumService.Default.CanvasHeight =
        GraphicsDevice.PresentationParameters.BackBufferHeight / 4.0f;
    GumService.Default.Renderer.Camera.Zoom = 4.0f;
}`,
    },
    {
      t: 'p',
      html: 'L’appel <code>InitializeGum()</code> se fait dans <code>Game1.Initialize</code>, après <code>base.Initialize()</code>, avant de changer de scène. Le canvas est volontairement à un quart de la résolution : les assets UI restent petits, puis Gum zoome d’un facteur 4.',
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Un seul service Gum',
      html: 'Gum est un service global. Initialise-le une seule fois dans Game1, pas dans chaque scène. Les scènes créent et détruisent leurs éléments, mais ne réinitialisent pas le service.',
    },
    { t: 'h2', text: 'Construire l’écran-titre' },
    {
      t: 'code',
      lang: 'csharp',
      title: 'TitleScene.cs — extrait',
      code: `private Panel _titleScreenButtonsPanel;
private Panel _optionsPanel;

private void InitializeUI()
{
    GumService.Default.Root.Children.Clear();

    CreateTitlePanel();
    CreateOptionsPanel();
}

private void CreateTitlePanel()
{
    _titleScreenButtonsPanel = new Panel();
    _titleScreenButtonsPanel.Dock(Gum.Wireframe.Dock.Fill);
    _titleScreenButtonsPanel.AddToRoot();

    var startButton = new Button();
    startButton.Anchor(Gum.Wireframe.Anchor.BottomLeft);
    startButton.X = 50;
    startButton.Y = -12;
    startButton.Width = 70;
    startButton.Text = "Start";
    startButton.Click += HandleStartClicked;
    _titleScreenButtonsPanel.AddChild(startButton);

    var optionsButton = new Button();
    optionsButton.Anchor(Gum.Wireframe.Anchor.BottomRight);
    optionsButton.X = -50;
    optionsButton.Y = -12;
    optionsButton.Width = 70;
    optionsButton.Text = "Options";
    optionsButton.Click += HandleOptionsClicked;
    _titleScreenButtonsPanel.AddChild(optionsButton);

    startButton.IsFocused = true;
}`,
    },
    {
      t: 'p',
      html: 'Un <code>Panel</code> est un conteneur invisible qui remplit l’écran. Les boutons sont ancrés en bas, à gauche et à droite. <code>AddToRoot()</code> attache le panneau à la racine Gum ; <code>AddChild</code> construit la hiérarchie. Le focus initial est donné au bouton Start pour que la manette fonctionne immédiatement.',
    },
    { t: 'h2', text: 'Options et sliders' },
    {
      t: 'code',
      lang: 'csharp',
      title: 'TitleScene.cs — extrait',
      code: `var musicSlider = new Slider();
musicSlider.Anchor(Gum.Wireframe.Anchor.Top);
musicSlider.Y = 30f;
musicSlider.Minimum = 0;
musicSlider.Maximum = 1;
musicSlider.Value = Core.Audio.SongVolume;
musicSlider.SmallChange = .1;
musicSlider.LargeChange = .2;
musicSlider.ValueChanged += HandleMusicSliderValueChanged;
musicSlider.ValueChangeCompleted += HandleMusicSliderValueChangeCompleted;
_optionsPanel.AddChild(musicSlider);`,
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'ValueChanged vs ValueChangeCompleted',
      html: '<code>ValueChanged</code> se déclenche à chaque cran pendant le glissement ; <code>ValueChangeCompleted</code> au relâchement. Utilise le premier pour un retour visuel immédiat, le second pour sauvegarder la préférence ou jouer un son.',
    },
    { t: 'h2', text: 'Personnaliser l’apparence' },
    {
      t: 'p',
      html: 'Gum fournit des visuels par défaut fonctionnels, mais génériques. Le chapitre 21 du tutoriel officiel les remplace par des contrôles dessinés dans l’atlas du jeu : boutons animés, sliders sur mesure, police bitmap. Le principe reste le même : on crée des classes qui dérivent des contrôles Gum et on surcharge leur rendu.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'AnimatedButton.cs — extrait',
      code: `public class AnimatedButton : Button
{
    private AnimatedSprite _sprite;

    public AnimatedButton(AnimatedSprite sprite)
    {
        _sprite = sprite;
        // Configure les états visuels (normal, survolé, appuyé).
    }
}`,
    },
    {
      t: 'p',
      html: 'Tu n’as pas besoin de créer un système d’UI complet. Commence par les contrôles standard, puis personnalise uniquement ce qui compte pour l’identité visuelle de ton jeu.',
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
        'Les assets UI sont créés en petite résolution puis zoomés ×4. Cela réduit la taille de l’atlas et garde un rendu net avec PointClamp.',
    },
  ],
  exercises: [
    {
      title: 'Ajouter un bouton Quitter',
      level: 'Facile',
      prompt: 'Ajoute un bouton « Quit » à droite du bouton Options, qui appelle <code>Core.Instance.Exit()</code>.',
      hint: 'Ancre-le en BottomRight et décale son X pour ne pas chevaucher Options.',
      solution: `var quitButton = new Button();
quitButton.Anchor(Gum.Wireframe.Anchor.BottomRight);
quitButton.X = -130;
quitButton.Y = -12;
quitButton.Width = 70;
quitButton.Text = "Quit";
quitButton.Click += (_, _) => Core.Instance.Exit();
_titleScreenButtonsPanel.AddChild(quitButton);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Slider de volume des effets',
      level: 'Intermédiaire',
      prompt:
        'Ajoute un second slider pour le volume des effets sonores, initialisé avec <code>Core.Audio.SoundEffectVolume</code>, et branche-le sur le contrôleur audio.',
      hint: 'Le slider va de 0 à 1. ValueChanged donne la nouvelle valeur en float.',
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
  ],
};

export default lesson;
