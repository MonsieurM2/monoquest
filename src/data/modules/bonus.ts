import type { Lesson } from '../types';

export const bonusLessons: Lesson[] = [
  {
    slug: 'sauvegarde',
    chapter: 21,
    module: 'bonus',
    bonus: true,
    title: 'Sauvegarder la progression du joueur',
    navTitle: 'Sauvegarder la progression',
    description:
      'Écris et relis un fichier de sauvegarde fiable : JSON versionné sur desktop, StorageContainer sur les backends natifs, et gestion propre des erreurs.',
    duration: 35,
    objectives: [
      'Choisir ce qu’il faut sauvegarder, et ce qu’il ne faut pas',
      'Écrire et relire un fichier JSON dans le dossier de données du joueur',
      'Connaître StorageContainer, l’API de stockage réintroduite dans MonoGame 3.8.6',
      'Versionner le format et gérer un fichier absent ou corrompu',
    ],
    blocks: [
      {
        t: 'p',
        html: "Un jeu sans sauvegarde oblige à tout recommencer à chaque lancement. Pour un petit jeu desktop, un simple fichier JSON suffit. Pour un jeu publié sur plusieurs plateformes, MonoGame 3.8.6 propose aussi <code>StorageContainer</code>, une API de stockage unifiée encore en preview. Ce chapitre montre les deux approches, avec la même règle : une sauvegarde ne doit jamais faire planter le jeu.",
      },
      { t: 'h2', text: 'Que faut-il sauvegarder ?' },
      {
        t: 'p',
        html: "Une sauvegarde contient des <strong>données</strong>, pas des objets du moteur. Stocke uniquement ce qui ne peut pas être recalculé :",
      },
      {
        t: 'list',
        items: [
          "Le meilleur score, le niveau courant, la progression dans le donjon.",
          "Les options du joueur : volumes, remappage des touches, accessibilité.",
          "Les statistiques utiles : parties jouées, temps de jeu, succès débloqués.",
        ],
      },
      {
        t: 'callout',
        tone: 'warn',
        title: 'Ne sérialise jamais un objet MonoGame',
        html: "Une <code>Texture2D</code>, un <code>SoundEffect</code> ou un <code>SpriteBatch</code> vivent dans la mémoire du GPU ou du moteur : ils ne se transforment pas en JSON. Sauvegarde un identifiant (par exemple <code>\"level_03\"</code>) et recharge l’asset avec <code>Content.Load</code> au démarrage. N’écris jamais de chemin absolu : il change d’une machine à l’autre.",
      },
      { t: 'h2', text: 'Où écrire le fichier sur desktop ?' },
      {
        t: 'p',
        html: "N’écris pas à côté de l’exécutable : le dossier d’installation peut être en lecture seule, et une mise à jour l’écraserait. Utilise un sous-dossier de <code>Environment.SpecialFolder.LocalApplicationData</code>, que .NET traduit sur chaque système (Windows, Linux, macOS).",
      },
      {
        t: 'code',
        lang: 'csharp',
        title: 'DungeonSlime/SaveSystem.cs',
        code: `using System;
using System.IO;
using System.Text.Json;

public sealed class SaveData
{
    public int Version { get; set; } = 2;
    public int HighScore { get; set; }
    public float MusicVolume { get; set; } = 0.5f;
    public float SoundVolume { get; set; } = 0.8f;
    public bool Subtitles { get; set; } = true;
}

public static class SaveSystem
{
    private static readonly string Folder = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "DungeonSlime");

    private static readonly string FilePath = Path.Combine(Folder, "save.json");

    private static readonly JsonSerializerOptions Options = new()
    {
        WriteIndented = true,
    };

    public static SaveData Load()
    {
        try
        {
            if (!File.Exists(FilePath))
            {
                return new SaveData();
            }

            string json = File.ReadAllText(FilePath);
            SaveData data = JsonSerializer.Deserialize<SaveData>(json, Options) ?? new SaveData();
            return Upgrade(data);
        }
        catch (Exception)
        {
            // Fichier illisible ou corrompu : on repart des valeurs par défaut.
            return new SaveData();
        }
    }

    public static void Save(SaveData data)
    {
        try
        {
            Directory.CreateDirectory(Folder);
            string temp = FilePath + ".tmp";
            File.WriteAllText(temp, JsonSerializer.Serialize(data, Options));
            File.Move(temp, FilePath, overwrite: true);
        }
        catch (Exception)
        {
            // Disque plein ou droits insuffisants : le jeu continue sans planter.
        }
    }
}`,
      },
      {
        t: 'callout',
        tone: 'tip',
        title: 'Écriture atomique',
        html: "Le fichier est d’abord écrit dans <code>save.json.tmp</code>, puis renommé avec <code>File.Move(..., overwrite: true)</code>. Si le jeu s’arrête pendant l’écriture, l’ancienne sauvegarde reste intacte au lieu d’être à moitié écrasée.",
      },
      { t: 'h2', text: 'Utiliser la sauvegarde dans le jeu' },
      {
        t: 'code',
        lang: 'csharp',
        title: 'GameScene.cs — extrait',
        code: `private SaveData _save;

public override void LoadContent()
{
    _save = SaveSystem.Load();
    Core.Audio.SongVolume = _save.MusicVolume;
    Core.Audio.SoundEffectVolume = _save.SoundVolume;
}

private void GameOver()
{
    if (_score > _save.HighScore)
    {
        _save.HighScore = _score;
        SaveSystem.Save(_save);
    }
}`,
      },
      {
        t: 'p',
        html: "Charge une seule fois au démarrage, puis sauvegarde aux <strong>moments clés</strong> : fin de partie, changement d’option, retour au menu. Jamais à chaque frame : une écriture disque dans <code>Update</code> fait chuter les images par seconde et use le disque pour rien.",
      },
      { t: 'h2', text: 'StorageContainer : le stockage unifié de MonoGame 3.8.6' },
      {
        t: 'p',
        html: "MonoGame 3.8.6 a réintroduit l’API XNA <code>StorageContainer</code> dans l’espace de noms <code>Microsoft.Xna.Framework.Storage</code>. Elle regroupe les fichiers d’une sauvegarde dans un conteneur et valide l’écriture avec <code>Commit()</code>, ce qui protège les données en cas de crash ou de coupure de courant. Elle est encore en <strong>preview</strong> : l’API peut changer.",
      },
      {
        t: 'callout',
        tone: 'warn',
        title: 'Plateformes disponibles',
        html: "En 3.8.6, <code>StorageDevice</code> et <code>StorageContainer</code> ne sont disponibles que sur les backends <strong>natifs</strong> : DesktopGL4, DesktopVK, WindowsDX12 et WebGL. Ils ne compilent pas sur DesktopGL ni WindowsDX, les backends classiques utilisés par ce parcours. Garde donc le fichier JSON pour le projet du cours, et utilise <code>StorageContainer</code> dans un projet créé avec le modèle <code>monogame</code> (chapitre 24).",
      },
      {
        t: 'code',
        lang: 'csharp',
        title: 'StorageContainer — d’après le guide officiel « Saving Game Data »',
        code: `using System.IO;
using Microsoft.Xna.Framework.Storage;

private StorageDevice _storage;

private StorageContainer OpenSaveContainer()
{
    _storage ??= new StorageDevice("DungeonSlime");

    // Réserve au moins 1 Mo ; renvoie null si l’ouverture échoue.
    return _storage.OpenContainer("SaveData", 1024 * 1024);
}

private void SaveHighScore(int highScore)
{
    using (StorageContainer container = OpenSaveContainer())
    {
        if (container == null) return;

        using (Stream stream = container.OpenFile("progress", FileMode.Create))
        using (BinaryWriter writer = new BinaryWriter(stream))
        {
            writer.Write(highScore);
        }

        container.Commit(); // écriture atomique de tout le conteneur
    }
}

protected override void UnloadContent()
{
    _storage?.Dispose();
    _storage = null;
    base.UnloadContent();
}`,
      },
      {
        t: 'p',
        html: "Sur desktop, le conteneur est rangé dans <code>Documents/SavedGames/&lt;titre&gt;/&lt;conteneur&gt;/</code> sous Windows, et dans <code>$XDG_DATA_HOME/SavedGames/</code> (ou <code>~/.local/share/SavedGames/</code>) sous macOS et Linux. Un seul <code>StorageDevice</code> par jeu ; un conteneur ne peut être ouvert qu’une fois à la fois, et il faut le libérer avec <code>using</code> avant d’en rouvrir un.",
      },
      { t: 'h2', text: 'Versionner le format de sauvegarde' },
      {
        t: 'p',
        html: "Le champ <code>Version</code> permet de faire évoluer le format sans casser les anciennes sauvegardes. Quand tu ajoutes un champ, les sauvegardes existantes reçoivent la valeur par défaut. Quand tu changes le sens d’une donnée, écris une migration et appelle-la dans <code>Load</code> juste après la désérialisation :",
      },
      {
        t: 'code',
        lang: 'csharp',
        title: 'SaveSystem.cs — migration',
        code: `public static SaveData Upgrade(SaveData data)
{
    if (data.Version < 2)
    {
        // Version 1 : pas de sous-titres, volumes non bornés.
        // Version 2 : on ajoute les sous-titres et on borne les volumes.
        data.Subtitles = true;
        data.MusicVolume = Math.Clamp(data.MusicVolume, 0f, 1f);
        data.SoundVolume = Math.Clamp(data.SoundVolume, 0f, 1f);
        data.Version = 2;
    }

    return data;
}`,
      },
      {
        t: 'callout',
        tone: 'key',
        title: 'À retenir',
        html: "Une sauvegarde est une entrée utilisateur comme une autre : ne lui fais jamais confiance. Borne les valeurs (volume entre 0 et 1, score positif), prévois le cas du fichier absent ou corrompu, et ne bloque jamais le jeu si l’écriture échoue.",
      },
      {
        t: 'p',
        html: "Tu sais maintenant conserver la progression du joueur. Le chapitre suivant montre comment mesurer et accélérer ton jeu quand il devient plus gourmand.",
      },
    ],
    quiz: [
      {
        question: 'Pourquoi ne faut-il pas sauvegarder directement une Texture2D dans un fichier ?',
        options: [
          'Parce qu’une texture vit dans la mémoire du GPU et n’est pas sérialisable',
          'Parce que les fichiers JSON n’acceptent pas les images',
          'Parce que MonoGame interdit les sauvegardes',
          'Parce qu’une texture est trop petite',
        ],
        correct: 0,
        explanation:
          'Une texture est une ressource du moteur graphique. On sauvegarde son identifiant (par exemple "images/slime") et on la recharge avec Content.Load au démarrage.',
      },
      {
        question: 'Où écrire le fichier de sauvegarde d’un jeu desktop ?',
        options: [
          'À côté de l’exécutable, dans le dossier d’installation',
          'Dans le dossier Content du projet',
          'Dans un sous-dossier de LocalApplicationData',
          'Dans le dossier système Windows',
        ],
        correct: 2,
        explanation:
          'LocalApplicationData est un dossier inscriptible propre à l’utilisateur, traduit sur chaque système. Le dossier d’installation peut être en lecture seule et serait écrasé par une mise à jour.',
      },
      {
        question: 'Pourquoi écrire dans un fichier temporaire puis renommer ?',
        options: [
          'Pour chiffrer la sauvegarde',
          'Pour éviter une sauvegarde à moitié écrite si le jeu s’arrête pendant l’enregistrement',
          'Pour compresser le fichier',
          'Pour contourner les droits administrateur',
        ],
        correct: 1,
        explanation:
          'Le renommage remplace le fichier d’un seul coup. Si le jeu s’arrête pendant l’écriture du fichier temporaire, l’ancienne sauvegarde reste intacte.',
      },
      {
        question: 'Sur quels backends StorageContainer est-il disponible dans MonoGame 3.8.6 ?',
        options: [
          'Sur tous les backends, y compris DesktopGL',
          'Uniquement sur Android et iOS',
          'Sur les backends natifs : DesktopGL4, DesktopVK, WindowsDX12 et WebGL',
          'Uniquement sur WindowsDX',
        ],
        correct: 2,
        explanation:
          'StorageContainer est en preview et réservé aux plateformes natives. Il ne compile pas sur DesktopGL ni WindowsDX.',
      },
    ],
    exercises: [
      {
        title: 'Sauvegarder le meilleur score',
        level: 'Facile',
        prompt:
          "Ajoute un champ <code>HighScore</code> à <code>SaveData</code>, mets-le à jour dans <code>GameOver()</code> quand le score courant le dépasse, puis sauvegarde. Vérifie qu’un deuxième lancement affiche bien l’ancien record.",
        hint: 'Charge la sauvegarde dans <code>LoadContent</code> et garde-la dans un champ de <code>GameScene</code>.',
        solution: `// Dans SaveData
public int HighScore { get; set; }

// Dans GameScene
private SaveData _save;

public override void LoadContent()
{
    _save = SaveSystem.Load();
}

private void GameOver()
{
    if (_score > _save.HighScore)
    {
        _save.HighScore = _score;
        SaveSystem.Save(_save);
    }
}`,
        solutionLang: 'csharp',
      },
      {
        title: 'Sauvegarder les options audio',
        level: 'Intermédiaire',
        prompt:
          "Dans le menu d’options Gum, relie les sliders de musique et d’effets à <code>SaveData</code>. Applique les volumes au démarrage et sauvegarde à chaque changement.",
        hint: 'Utilise l’événement <code>ValueChangeCompleted</code> des sliders pour éviter d’écrire à chaque pixel de déplacement.',
        solution: `// Au démarrage (Game1 ou GameScene)
SaveData save = SaveSystem.Load();
Core.Audio.SongVolume = save.MusicVolume;
Core.Audio.SoundEffectVolume = save.SoundVolume;

// À la création des sliders
musicSlider.Value = save.MusicVolume;
soundSlider.Value = save.SoundVolume;

musicSlider.ValueChangeCompleted += (_, _) =>
{
    save.MusicVolume = (float)musicSlider.Value;
    Core.Audio.SongVolume = save.MusicVolume;
    SaveSystem.Save(save);
};

soundSlider.ValueChangeCompleted += (_, _) =>
{
    save.SoundVolume = (float)soundSlider.Value;
    Core.Audio.SoundEffectVolume = save.SoundVolume;
    SaveSystem.Save(save);
};`,
        solutionLang: 'csharp',
      },
      {
        title: 'Migrer une sauvegarde ancienne',
        level: 'Défi',
        prompt:
          "Une version précédente enregistrait <code>BestScore</code> au lieu de <code>HighScore</code>. Écris une migration qui lit l’ancien champ quand <code>Version</code> vaut 1, le recopie dans <code>HighScore</code>, puis passe la version à 2.",
        hint: 'Garde l’ancien champ comme propriété nullable, recopie-le dans <code>HighScore</code> quand il est présent, puis vide-le.',
        solution: `public sealed class SaveData
{
    public int Version { get; set; } = 1;
    public int HighScore { get; set; }
    public int? BestScore { get; set; } // ancien champ, version 1
}

public static SaveData Upgrade(SaveData data)
{
    if (data.Version < 2)
    {
        if (data.BestScore.HasValue && data.HighScore == 0)
        {
            data.HighScore = data.BestScore.Value;
        }

        data.BestScore = null;
        data.Version = 2;
    }

    return data;
}`,
        solutionLang: 'csharp',
      },
    ],
    sources: [
      {
        label: 'MonoGame — Saving Game Data (StorageDevice et StorageContainer)',
        url: 'https://docs.monogame.net/articles/getting_started/saving_game_data.html',
      },
      {
        label: 'MonoGame 3.8.6 — notes de version',
        url: 'https://monogame.net/blog/2026-10-26-3.8.6-release-2026/',
      },
      {
        label: 'Microsoft Learn — System.Text.Json',
        url: 'https://learn.microsoft.com/fr-fr/dotnet/standard/serialization/system-text-json/overview',
      },
    ],
  },
  {
    slug: 'debogage',
    chapter: 22,
    module: 'bonus',
    bonus: true,
    title: 'Déboguer, profiler et optimiser',
    navTitle: 'Déboguer et optimiser',
    description:
      'Lis une exception sans paniquer, pose des points d’arrêt, mesure les performances et traque les allocations cachées dans Update et Draw.',
    duration: 35,
    objectives: [
      'Lire une trace d’exception et trouver la ligne fautive',
      'Utiliser les points d’arrêt, les espions et Debug.Assert',
      'Mesurer les images par seconde et le temps passé',
      'Repérer et réduire les allocations dans la boucle de jeu',
    ],
    blocks: [
      {
        t: 'p',
        html: "Un jeu qui rame n’est pas forcément un jeu qui dessine trop. Souvent, il alloue des objets à chaque image, recharge un asset dans <code>Update</code> ou attend une exception. Bonne nouvelle : on ne devine pas, on <strong>mesure</strong>. Ce chapitre t’apprend à lire une erreur, à poser un point d’arrêt et à trouver le vrai coupable.",
      },
      { t: 'h2', text: 'Lire une exception' },
      {
        t: 'p',
        html: "Quand le jeu plante, le terminal affiche une <strong>trace d’appel</strong> (stack trace). Lis-la de haut en bas : le message donne la cause, puis chaque ligne indique une méthode traversée. La première ligne qui pointe vers <strong>ton</strong> code est presque toujours l’endroit à regarder.",
      },
      {
        t: 'code',
        lang: 'text',
        title: 'Exemple de trace d’appel',
        code: `Unhandled exception. System.IO.FileNotFoundException:
Could not find file '.../Content/images/slime.png'.
   at Microsoft.Xna.Framework.Content.ContentManager.Load[T](String assetName)
   at DungeonSlime.GameScene.LoadContent() in GameScene.cs:line 42
   at DungeonSlime.Core.TransitionScene() in Core.cs:line 118`,
      },
      {
        t: 'p',
        html: "Ici, la cause est un asset introuvable et la ligne fautive est <code>GameScene.cs:42</code>. Vérifie le chemin passé à <code>Content.Load</code> : il s’écrit sans extension et sans le dossier <code>Content</code> (par exemple <code>\"images/slime\"</code>).",
      },
      {
        t: 'callout',
        tone: 'tip',
        title: 'Lis aussi l’exception interne',
        html: "Certaines erreurs en cachent une autre : <code>InnerException</code> contient la cause réelle. Dans Visual Studio Code, la fenêtre « Variables » et la pile d’appels l’affichent pendant le débogage.",
      },
      { t: 'h2', text: 'Points d’arrêt et espions' },
      {
        t: 'p',
        html: "Avec C# Dev Kit dans Visual Studio Code, appuie sur <kbd>F5</kbd> pour lancer le jeu en mode débogage. Un clic dans la marge pose un <strong>point d’arrêt</strong> : l’exécution se met en pause à cette ligne. Tu peux alors survoler les variables, avancer pas à pas (<kbd>F10</kbd>) ou entrer dans une méthode (<kbd>F11</kbd>).",
      },
      {
        t: 'list',
        items: [
          "Un <strong>point d’arrêt conditionnel</strong> ne s’arrête que si une expression est vraie, par exemple <code>_score &gt; 100</code>.",
          "Un <strong>espion</strong> (watch) affiche la valeur d’une expression à chaque pause.",
          "<code>Debug.Assert(_slime != null, \"Le slime doit être créé avant Draw\");</code> signale une hypothèse fausse pendant le développement.",
          "<code>Debug.WriteLine</code> écrit dans la console de débogage sans casser l’exécution.",
        ],
      },
      { t: 'h2', text: 'Mesurer avant d’optimiser' },
      {
        t: 'p',
        html: "À 60 images par seconde, chaque image dispose d’un budget de <strong>16,67 ms</strong> pour <code>Update</code>, <code>Draw</code> et le reste. Pour savoir où passe ce temps, affiche des compteurs simples :",
      },
      {
        t: 'code',
        lang: 'csharp',
        title: 'Game1.cs — compteurs de développement',
        code: `using System.Diagnostics;

private int _frames;
private double _elapsed;

protected override void Update(GameTime gameTime)
{
    _frames++;
    _elapsed += gameTime.ElapsedGameTime.TotalSeconds;

    if (_elapsed >= 1.0)
    {
        double fps = _frames / _elapsed;
        Debug.WriteLine($"FPS : {fps:0.0} | GC gen0 : {GC.CollectionCount(0)}");
        _frames = 0;
        _elapsed = 0;
    }

    base.Update(gameTime);
}`,
      },
      {
        t: 'callout',
        tone: 'key',
        title: 'La méthode en trois temps',
        html: "1. Mesure. 2. Change <strong>une seule chose</strong>. 3. Mesure à nouveau. Si tu modifies trois choses à la fois, tu ne sauras jamais laquelle a aidé — ni laquelle a tout cassé.",
      },
      { t: 'h2', text: 'Traquer les allocations cachées' },
      {
        t: 'p',
        html: "En C#, chaque <code>new</code> sur un type référence, chaque concaténation de chaîne et chaque requête LINQ crée un objet sur le tas. Le ramasse-miettes (GC) finit par les nettoyer, mais s’il travaille à chaque image, le jeu marque des pauses. Les coupables habituels dans <code>Update</code> et <code>Draw</code> :",
      },
      {
        t: 'list',
        items: [
          "Concaténer ou interpoler une chaîne à chaque image pour afficher le score.",
          "Créer une <code>List</code>, un tableau ou un itérateur LINQ dans la boucle de jeu.",
          "Appeler <code>Content.Load</code> dans <code>Update</code> au lieu de <code>LoadContent</code>.",
          "Recréer une texture, une police ou un <code>SpriteBatch</code> à chaque frame.",
          "Boxer une valeur (par exemple <code>object o = _score;</code>) sans raison.",
        ],
      },
      {
        t: 'code',
        lang: 'csharp',
        title: 'GameScene.cs — reconstruire le texte seulement quand il change',
        code: `// Mauvais : une nouvelle chaîne allouée à chaque image.
Core.SpriteBatch.DrawString(_font, "Score : " + _score, _scorePosition, Color.White);

// Mieux : le texte n’est reconstruit que lorsque le score change.
if (_score != _displayedScore)
{
    _displayedScore = _score;
    _scoreText = $"Score : {_score}";
}

Core.SpriteBatch.DrawString(_font, _scoreText, _scorePosition, Color.White);`,
      },
      {
        t: 'callout',
        tone: 'warn',
        title: 'GC.Collect() n’est pas une solution',
        html: "Le <code>GC.Collect()</code> présent dans <code>Core.TransitionScene()</code> est un choix pédagogique pour libérer la mémoire entre deux scènes. En jeu, un appel explicite à chaque image coûte cher. Réduis d’abord les allocations, puis laisse le ramasse-miettes faire son travail.",
      },
      { t: 'h2', text: 'Dessiner moins cher' },
      {
        t: 'list',
        items: [
          "Regroupe les dessins dans un seul <code>SpriteBatch.Begin/End</code> quand c’est possible.",
          "Utilise un atlas de textures pour limiter les changements de texture.",
          "Ne dessine pas ce qui est hors de l’écran : teste la position avant <code>Draw</code>.",
          "Pour un décor fixe, dessine-le une fois dans un <code>RenderTarget2D</code> puis réutilise cette texture.",
          "Utilise <code>SamplerState.PointClamp</code> pour un rendu pixel art net, sans flou.",
        ],
      },
      {
        t: 'p',
        html: "Pour aller plus loin, les outils de diagnostic .NET (<code>dotnet-counters</code>, <code>dotnet-trace</code>) affichent en temps réel la mémoire, le GC et le temps processeur de ton jeu, sans modifier le code.",
      },
      {
        t: 'p',
        html: "Un jeu fluide est un jeu mesuré. Le chapitre suivant montre comment éviter les régressions : écrire des tests pour ta logique.",
      },
    ],
    quiz: [
      {
        question: 'Dans une trace d’appel, quelle ligne est la plus utile pour corriger ton bug ?',
        options: [
          'La dernière ligne de la trace',
          'La première ligne qui pointe vers ton propre code',
          'Le nom de la machine',
          'La version de .NET',
        ],
        correct: 1,
        explanation:
          'Les lignes du moteur ou du framework expliquent le chemin, mais la première ligne de ton code indique l’appel à corriger.',
      },
      {
        question: 'Pourquoi faut-il mesurer avant d’optimiser ?',
        options: [
          'Pour savoir où passe réellement le temps et éviter des optimisations inutiles',
          'Parce que le compilateur l’exige',
          'Pour augmenter la résolution',
          'Parce que MonoGame interdit les optimisations sans mesure',
        ],
        correct: 0,
        explanation:
          'L’intuition se trompe souvent. Mesurer permet de cibler le vrai goulot d’étranglement et de vérifier que le changement a aidé.',
      },
      {
        question: 'Quelle pratique réduit les allocations dans Draw ?',
        options: [
          'Recréer le texte du score à chaque image',
          'Appeler Content.Load à chaque image',
          'Ne reconstruire le texte que lorsque sa valeur change',
          'Créer une nouvelle List à chaque image',
        ],
        correct: 2,
        explanation:
          'Mettre le texte en cache et ne le reconstruire que lorsqu’il change évite une allocation de chaîne à chaque image.',
      },
      {
        question: 'À 60 images par seconde, quel est le budget approximatif d’une image ?',
        options: ['1,67 ms', '16,67 ms', '60 ms', '166 ms'],
        correct: 1,
        explanation:
          '1 seconde divisée par 60 donne environ 16,67 ms pour Update, Draw et le reste du travail d’une image.',
      },
    ],
    exercises: [
      {
        title: 'Afficher les FPS à l’écran',
        level: 'Facile',
        prompt:
          "Reprends le compteur <code>Stopwatch</code> du chapitre et affiche les FPS dans le coin de l’écran avec <code>SpriteBatch.DrawString</code>, uniquement quand le jeu tourne en Debug.",
        hint: 'Utilise <code>#if DEBUG</code> pour ne pas embarquer le compteur dans la version publiée.',
        solution: `private SpriteFont _font; // chargée dans LoadContent : Content.Load<SpriteFont>("fonts/04B_30")

#if DEBUG
private int _frames;
private double _elapsed;
private string _fpsText = "";
#endif

protected override void Update(GameTime gameTime)
{
#if DEBUG
    _frames++;
    _elapsed += gameTime.ElapsedGameTime.TotalSeconds;
    if (_elapsed >= 1.0)
    {
        _fpsText = $"FPS : {_frames / _elapsed:0}";
        _frames = 0;
        _elapsed = 0;
    }
#endif
    base.Update(gameTime);
}

protected override void Draw(GameTime gameTime)
{
    GraphicsDevice.Clear(Color.CornflowerBlue);
#if DEBUG
    Core.SpriteBatch.Begin();
    Core.SpriteBatch.DrawString(_font, _fpsText, new Vector2(10, 10), Color.White);
    Core.SpriteBatch.End();
#endif
    base.Draw(gameTime);
}`,
        solutionLang: 'csharp',
      },
      {
        title: 'Repérer l’allocation',
        level: 'Intermédiaire',
        prompt:
          "Ce code s’exécute à chaque image. Trouve ce qui alloue et propose une version qui n’alloue rien pendant la partie.",
        hint: 'Regarde la liste et la chaîne créées dans <code>Update</code>.',
        solution: `// Avant : deux allocations par image.
private void UpdateBats()
{
    var alive = new List<Bat>();
    foreach (Bat bat in _bats)
    {
        if (bat.IsAlive) alive.Add(bat);
    }
    _aliveText = "Chauves-souris : " + alive.Count;
}

// Après : on réutilise une liste et on ne reconstruit le texte
// que lorsque le nombre change.
private readonly List<Bat> _alive = new();
private int _displayedCount = -1;

private void UpdateBats()
{
    _alive.Clear();
    foreach (Bat bat in _bats)
    {
        if (bat.IsAlive) _alive.Add(bat);
    }

    if (_alive.Count != _displayedCount)
    {
        _displayedCount = _alive.Count;
        _aliveText = $"Chauves-souris : {_displayedCount}";
    }
}`,
        solutionLang: 'csharp',
      },
      {
        title: 'Mesurer Update et Draw séparément',
        level: 'Défi',
        prompt:
          "Écris un petit banc de mesure qui chronomètre séparément <code>Update</code> et <code>Draw</code> sur 300 images, puis affiche la moyenne en millisecondes. Explique comment tu interprètes les résultats.",
        hint: 'Deux <code>Stopwatch</code> ou un seul avec <code>Restart()</code> et des accumulateurs.',
        solution: `private readonly Stopwatch _sw = new();
private double _updateMs;
private double _drawMs;
private int _samples;

protected override void Update(GameTime gameTime)
{
    _sw.Restart();
    base.Update(gameTime);
    _updateMs += _sw.Elapsed.TotalMilliseconds;
    _samples++;
}

protected override void Draw(GameTime gameTime)
{
    _sw.Restart();
    base.Draw(gameTime);
    _drawMs += _sw.Elapsed.TotalMilliseconds;

    if (_samples >= 300)
    {
        Debug.WriteLine($"Update : {_updateMs / _samples:0.00} ms | Draw : {_drawMs / _samples:0.00} ms");
        _updateMs = 0;
        _drawMs = 0;
        _samples = 0;
    }
}

// Si Draw domine, réduis les dessins, les changements de texture ou les effets.
// Si Update domine, cherche les allocations, les boucles inutiles ou les accès disque.`,
        solutionLang: 'csharp',
      },
    ],
    sources: [
      {
        label: 'Microsoft Learn — Diagnostics .NET',
        url: 'https://learn.microsoft.com/fr-fr/dotnet/core/diagnostics/',
      },
      {
        label: 'Microsoft Learn — Stopwatch',
        url: 'https://learn.microsoft.com/fr-fr/dotnet/api/system.diagnostics.stopwatch',
      },
      {
        label: 'MonoGame — Documentation',
        url: 'https://docs.monogame.net/',
      },
    ],
  },
  {
    slug: 'tests',
    chapter: 23,
    module: 'bonus',
    bonus: true,
    title: 'Tester son jeu',
    navTitle: 'Tester son jeu',
    description:
      'Sépare la logique du rendu, écris des tests unitaires avec xUnit et protège les règles de Dungeon Slime contre les régressions.',
    duration: 35,
    objectives: [
      'Séparer la logique pure du rendu pour la rendre testable',
      'Créer un projet de tests xUnit et lancer dotnet test',
      'Écrire des tests sur le score, les collisions et les déplacements',
      'Savoir ce qui se teste difficilement dans un jeu',
    ],
    blocks: [
      {
        t: 'p',
        html: "Quand tu ajoutes une fonctionnalité, tu peux casser une règle qui marchait la veille. Un <strong>test unitaire</strong> appelle une méthode avec des entrées connues et vérifie le résultat. Si tu modifies le code et qu’un test échoue, tu sais immédiatement ce qui a cassé — avant même de lancer le jeu.",
      },
      { t: 'h2', text: 'Séparer la logique du rendu' },
      {
        t: 'p',
        html: "Tester une méthode qui a besoin d’une fenêtre, d’un GPU et d’un <code>SpriteBatch</code> est compliqué. La solution : extraire les <strong>règles du jeu</strong> dans des classes qui ne dépendent ni de <code>GraphicsDevice</code> ni de <code>ContentManager</code>. Par exemple, le calcul du score n’a besoin de rien d’autre que d’un entier.",
      },
      {
        t: 'code',
        lang: 'csharp',
        title: 'MonoGameLibrary/ScoreKeeper.cs',
        code: `public sealed class ScoreKeeper
{
    public int Score { get; private set; }
    public int HighScore { get; private set; }

    public void AddBat()
    {
        Score += 10;
        if (Score > HighScore)
        {
            HighScore = Score;
        }
    }

    public void Reset()
    {
        Score = 0;
    }
}`,
      },
      {
        t: 'p',
        html: "Cette classe se teste sans MonoGame, sans fenêtre et en quelques millisecondes. <code>GameScene</code> se contente ensuite de l’appeler quand le serpent mange une chauve-souris.",
      },
      { t: 'h2', text: 'Créer un projet de tests xUnit' },
      {
        t: 'code',
        lang: 'bash',
        title: 'Terminal, depuis le dossier du projet DungeonSlime',
        code: `dotnet new xunit -n DungeonSlime.Tests
dotnet add DungeonSlime.Tests/DungeonSlime.Tests.csproj reference DungeonSlime.csproj
dotnet test DungeonSlime.Tests`,
      },
      {
        t: 'p',
        html: "Ces commandes se lancent depuis le dossier du projet <code>DungeonSlime</code>, celui qui contient <code>DungeonSlime.csproj</code>. Avec le SDK .NET 10, le modèle <code>xunit</code> crée un projet qui cible <code>net10.0</code>, qui peut référencer ton projet <code>net9.0</code> sans problème. Si tu préfères tester uniquement <code>MonoGameLibrary</code>, référence <code>../MonoGameLibrary/MonoGameLibrary.csproj</code> à la place : les tests seront encore plus rapides.",
      },
      {
        t: 'code',
        lang: 'csharp',
        title: 'DungeonSlime.Tests/ScoreKeeperTests.cs',
        code: `using Xunit;

public class ScoreKeeperTests
{
    [Fact]
    public void AddBat_IncrementsScoreAndHighScore()
    {
        var keeper = new ScoreKeeper();

        keeper.AddBat();

        Assert.Equal(10, keeper.Score);
        Assert.Equal(10, keeper.HighScore);
    }

    [Fact]
    public void Reset_KeepsHighScore()
    {
        var keeper = new ScoreKeeper();
        keeper.AddBat();

        keeper.Reset();

        Assert.Equal(0, keeper.Score);
        Assert.Equal(10, keeper.HighScore);
    }
}`,
      },
      {
        t: 'callout',
        tone: 'tip',
        title: 'Un test, trois parties',
        html: "Prépare les données (<em>Arrange</em>), exécute l’action (<em>Act</em>), vérifie le résultat avec <code>Assert</code> (<em>Assert</em>). Un bon test ne vérifie qu’une seule règle et porte un nom qui décrit le comportement attendu.",
      },
      { t: 'h2', text: 'Quoi tester en priorité ?' },
      {
        t: 'list',
        items: [
          "Les règles de score et de progression (bonus, combo, record).",
          "Les collisions : cercle/cercle, rectangle/rectangle, bords de la carte.",
          "Les déplacements et la vitesse, avec un <code>deltaTime</code> injecté en paramètre.",
          "Le changement d’état d’une partie : menu, jeu, pause, game over.",
          "La sauvegarde : aller-retour d’écriture/lecture et fichier corrompu.",
        ],
      },
      {
        t: 'code',
        lang: 'csharp',
        title: 'MonoGameLibrary/Movement.cs',
        code: `using System.Numerics;

public static class Movement
{
    public static Vector2 Advance(Vector2 position, Vector2 direction, float speed, float deltaTime)
        => position + direction * speed * deltaTime;
}`,
      },
      {
        t: 'code',
        lang: 'csharp',
        title: 'DungeonSlime.Tests/MovementTests.cs',
        code: `using System.Numerics;
using Xunit;

public class MovementTests
{
    [Theory]
    [InlineData(0f, 0f)]
    [InlineData(1f, 120f)]
    [InlineData(0.5f, 60f)]
    public void Advance_DependsOnDeltaTime(float deltaTime, float expectedX)
    {
        Vector2 start = new Vector2(0, 0);
        Vector2 direction = new Vector2(1, 0);

        Vector2 result = Movement.Advance(start, direction, speed: 120f, deltaTime);

        Assert.Equal(expectedX, result.X, precision: 3);
    }
}`,
      },
      {
        t: 'p',
        html: "Le <code>[Theory]</code> exécute le même test avec plusieurs jeux de données. C’est parfait pour vérifier qu’un déplacement ne dépend pas de la fréquence d’images : à 30, 60 ou 144 FPS, la distance parcourue en une seconde doit être la même. Pour une logique 100 % indépendante de MonoGame, on peut utiliser <code>System.Numerics.Vector2</code> ; <code>Microsoft.Xna.Framework.Vector2</code> convient aussi si le projet de test référence MonoGame.",
      },
      { t: 'h2', text: 'Ce qui se teste difficilement' },
      {
        t: 'p',
        html: "Le rendu GPU, les entrées réelles et le son ne se testent pas facilement en test unitaire : ils dépendent d’une fenêtre, d’un pilote et d’un matériel. Pour ces parties, garde le code le plus fin possible et vérifie à la main sur chaque plateforme cible. Tu peux aussi tester les entrées en injectant un état clavier simulé dans ton <code>InputManager</code>.",
      },
      {
        t: 'callout',
        tone: 'warn',
        title: 'Ne teste pas MonoGame à la place de MonoGame',
        html: "Inutile de vérifier que <code>SpriteBatch.Draw</code> dessine bien un pixel : c’est le travail du moteur. Teste <strong>tes</strong> règles, celles qui changeront quand tu modifieras ton jeu.",
      },
      {
        t: 'callout',
        tone: 'key',
        title: 'À retenir',
        html: "Un bon test est rapide, isolé et déterministe. Pas de <code>Random</code> sans graine, pas d’attente réelle, pas de dépendance au dossier de l’utilisateur : injecte le temps, le hasard et les chemins en paramètres.",
      },
      {
        t: 'p',
        html: "Avec des tests, tu peux modifier les règles de Dungeon Slime sans peur. Le chapitre suivant élargit le projet à plusieurs plateformes et aux nouveaux backends de MonoGame 3.8.6.",
      },
    ],
    quiz: [
      {
        question: 'Pourquoi extraire la logique du rendu dans des classes séparées ?',
        options: [
          'Pour pouvoir la tester sans fenêtre ni GPU, et la réutiliser',
          'Pour rendre le jeu plus beau',
          'Parce que MonoGame interdit les classes avec Draw',
          'Pour supprimer le besoin de compiler',
        ],
        correct: 0,
        explanation:
          'Une classe pure comme ScoreKeeper se teste en quelques millisecondes, sans GraphicsDevice ni ContentManager.',
      },
      {
        question: 'Quelle commande lance les tests d’un projet xUnit ?',
        options: ['dotnet run', 'dotnet build', 'dotnet test', 'dotnet publish'],
        correct: 2,
        explanation:
          'dotnet test compile le projet de tests, découvre les méthodes [Fact] et [Theory] et affiche les résultats.',
      },
      {
        question: 'Quelle partie d’un jeu est la plus difficile à tester en test unitaire ?',
        options: [
          'Le calcul du score',
          'Une collision entre deux cercles',
          'Le rendu GPU et l’affichage à l’écran',
          'Un déplacement avec deltaTime',
        ],
        correct: 2,
        explanation:
          'Le rendu dépend d’une fenêtre, d’un pilote graphique et d’un matériel. On le vérifie plutôt à la main ou avec des tests d’intégration dédiés.',
      },
      {
        question: 'Qu’est-ce qui caractérise un bon test unitaire ?',
        options: [
          'Il est rapide, isolé et déterministe',
          'Il dépend de l’heure réelle',
          'Il utilise un nombre aléatoire sans graine',
          'Il modifie les fichiers de l’utilisateur',
        ],
        correct: 0,
        explanation:
          'Un test fiable donne toujours le même résultat, ne dépend pas d’un état extérieur et s’exécute vite.',
      },
    ],
    exercises: [
      {
        title: 'Tester le score',
        level: 'Facile',
        prompt:
          "Ajoute un test qui vérifie que deux chauves-souris mangées donnent un score de 20, et que <code>Reset()</code> remet le score à zéro sans effacer le record.",
        hint: 'Appelle <code>AddBat()</code> deux fois, puis <code>Reset()</code>.',
        solution: `[Fact]
public void TwoBats_ThenReset_KeepsHighScore()
{
    var keeper = new ScoreKeeper();

    keeper.AddBat();
    keeper.AddBat();
    Assert.Equal(20, keeper.Score);

    keeper.Reset();
    Assert.Equal(0, keeper.Score);
    Assert.Equal(20, keeper.HighScore);
}`,
        solutionLang: 'csharp',
      },
      {
        title: 'Tester une collision',
        level: 'Intermédiaire',
        prompt:
          "Écris une méthode pure <code>Circle.Intersects(Vector2 a, float radiusA, Vector2 b, float radiusB)</code> et deux tests : deux cercles qui se touchent, deux cercles éloignés.",
        hint: 'Deux cercles se touchent quand la distance entre leurs centres est inférieure ou égale à la somme des rayons. Compare les carrés des distances pour éviter une racine carrée.',
        solution: `public static class Circle
{
    public static bool Intersects(Vector2 a, float radiusA, Vector2 b, float radiusB)
    {
        float dx = a.X - b.X;
        float dy = a.Y - b.Y;
        float radiusSum = radiusA + radiusB;
        return dx * dx + dy * dy <= radiusSum * radiusSum;
    }
}

[Fact]
public void Intersects_WhenCirclesTouch_ReturnsTrue()
{
    Assert.True(Circle.Intersects(new Vector2(0, 0), 10f, new Vector2(15, 0), 10f));
}

[Fact]
public void Intersects_WhenCirclesAreFarApart_ReturnsFalse()
{
    Assert.False(Circle.Intersects(new Vector2(0, 0), 10f, new Vector2(100, 0), 10f));
}`,
        solutionLang: 'csharp',
      },
      {
        title: 'Tester la sauvegarde',
        level: 'Défi',
        prompt:
          "Rends le dossier de sauvegarde injectable dans <code>SaveSystem</code>, puis écris deux tests : un aller-retour sauvegarde/lecture, et un fichier corrompu qui renvoie les valeurs par défaut.",
        hint: 'Passe le dossier en paramètre ou via une propriété statique modifiable dans le projet de tests, et utilise un dossier temporaire supprimé à la fin.',
        solution: `public static class SaveSystem
{
    public static string Folder { get; set; } = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "DungeonSlime");

    private static string FilePath => Path.Combine(Folder, "save.json");

    // Load() et Save() utilisent FilePath, comme au chapitre 21.
}

public class SaveSystemTests : IDisposable
{
    private readonly string _temp = Path.Combine(Path.GetTempPath(), "monoquest-tests-" + Guid.NewGuid());

    public SaveSystemTests() => SaveSystem.Folder = _temp;

    [Fact]
    public void Save_ThenLoad_ReturnsSameValues()
    {
        var data = new SaveData { HighScore = 120, MusicVolume = 0.3f };
        SaveSystem.Save(data);

        SaveData loaded = SaveSystem.Load();

        Assert.Equal(120, loaded.HighScore);
        Assert.Equal(0.3f, loaded.MusicVolume, 3);
    }

    [Fact]
    public void Load_WhenFileIsCorrupted_ReturnsDefaults()
    {
        Directory.CreateDirectory(_temp);
        File.WriteAllText(Path.Combine(_temp, "save.json"), "{ pas du json");

        SaveData loaded = SaveSystem.Load();

        Assert.Equal(0, loaded.HighScore);
    }

    public void Dispose()
    {
        if (Directory.Exists(_temp)) Directory.Delete(_temp, recursive: true);
    }
}`,
        solutionLang: 'csharp',
      },
    ],
    sources: [
      {
        label: 'xUnit — Getting Started (ligne de commande)',
        url: 'https://xunit.net/docs/getting-started/netcore/cmdline',
      },
      {
        label: 'Microsoft Learn — Tests unitaires .NET',
        url: 'https://learn.microsoft.com/fr-fr/dotnet/core/testing/',
      },
      {
        label: 'MonoGame — Documentation',
        url: 'https://docs.monogame.net/',
      },
    ],
  },
  {
    slug: 'plateformes',
    chapter: 24,
    module: 'bonus',
    bonus: true,
    title: 'Nouveaux backends et publication multiplateforme',
    navTitle: 'Backends et multiplateforme',
    description:
      'DesktopGL4, Vulkan, DirectX 12, WebGL2 : comprends les backends de MonoGame 3.8.6 et publie un jeu avec le modèle monogame multi-plateformes.',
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
        html: "Jusqu’ici, tu as construit Dungeon Slime avec le modèle classique <code>mgdesktopgl</code> : un seul projet, OpenGL, compatible Windows, macOS et Linux. MonoGame 3.8.6 ajoute de nouveaux backends et un modèle <code>monogame</code> qui regroupe plusieurs plateformes dans une seule solution. Voici comment t’y retrouver.",
      },
      { t: 'h2', text: 'Les backends de MonoGame 3.8.6' },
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
            'Nouveau backend OpenGL natif (OpenGL 4.1, repli 3.1). Inclus dans le modèle <code>monogame</code>.',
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
          [
            '<strong>WindowsDX</strong>',
            'Windows uniquement',
            'DirectX 11 historique, avec XAudio.',
          ],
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
        html: "Les backends historiques (DesktopGL, WindowsDX, Android, iOS) reposent sur des bibliothèques plus anciennes. Les nouveaux backends natifs (DesktopGL4, DesktopVK, WindowsDX12, WebGL) partagent une couche native moderne : c’est là que <code>StorageContainer</code> et les dernières fonctions arrivent en premier.",
      },
      { t: 'h2', text: 'Créer une solution multi-plateformes' },
      {
        t: 'p',
        html: "Le modèle <code>monogame</code> (alias <code>mg-emptygame</code>) crée une solution avec un dossier <code>Source/</code> partagé, un projet de contenu <code>Content/</code> basé sur le Content Builder, et un projet par plateforme dans <code>Platforms/</code>. Les valeurs de <code>--Platforms</code> se séparent par des espaces. Indique-les toujours explicitement : sans option, le modèle ne crée qu’un seul backend, et le README du modèle (<code>gl4</code>) et le guide Getting Started (<code>DesktopGL</code>) ne disent pas encore la même chose.",
      },
      {
        t: 'code',
        lang: 'bash',
        title: 'Terminal',
        code: `dotnet new install MonoGame.Templates.CSharp
dotnet new monogame -n DungeonSlime --Platforms gl gl4 vk dx12
cd DungeonSlime
dotnet build
dotnet run --project Platforms/DesktopGL`,
      },
      {
        t: 'callout',
        tone: 'warn',
        title: 'Compile toute la solution d’abord',
        html: "Le Content Builder est un projet séparé que les plateformes appellent sans le référencer. Un <code>dotnet build</code> à la racine restaure et compile tout ; ensuite seulement, <code>dotnet run --project Platforms/DesktopGL</code> fonctionne. Sans cette première compilation, un projet de plateforme seul peut échouer.",
      },
      {
        t: 'p',
        html: "Chaque dossier de <code>Platforms/</code> ne contient que le point d’entrée et la configuration propre à la plateforme. Tout le code du jeu vit une seule fois dans <code>Source/</code>, et les assets dans <code>Content/Assets/</code> (déclarés dans <code>Content/Builder/Builder.cs</code>). Le nom du jeu, l’icône et l’identifiant d’application se règlent dans <code>Resources/Identity.props</code>.",
      },
      {
        t: 'list',
        items: [
          "<code>gl</code> : OpenGL desktop (Windows, macOS, Linux)",
          "<code>gl4</code> : OpenGL 4 desktop (Windows, macOS, Linux)",
          "<code>vk</code> : Vulkan desktop (Windows, macOS, Linux)",
          "<code>dx</code> : DirectX 11 (Windows)",
          "<code>dx12</code> : DirectX 12 (Windows)",
          "<code>android</code> et <code>ios</code> : mobile",
        ],
      },
      { t: 'h2', text: 'Publier une version par plateforme' },
      {
        t: 'p',
        html: "Pour distribuer le jeu, publie en mode <code>Release</code> avec un identifiant de runtime (<code>win-x64</code>, <code>linux-x64</code>, <code>osx-arm64</code>…). L’option <code>--self-contained</code> embarque le runtime .NET : le joueur n’a pas besoin d’installer le SDK.",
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
        html: "Avec le modèle classique du parcours, la commande équivalente est <code>dotnet publish DungeonSlime.csproj -c Release -r win-x64 --self-contained</code> (voir le chapitre 20). Dans les deux cas, vérifie que le dossier <code>publish</code> contient l’exécutable, les bibliothèques natives et le dossier <code>Content</code> : c’est tout le dossier qu’il faut zipper.",
      },
      {
        t: 'callout',
        tone: 'warn',
        title: 'Shaders : compiler sur chaque système',
        html: "Le pipeline de contenu compile les effets HLSL avec <code>mgfxc</code>. Sur Windows, il utilise DirectX ; sur macOS et Linux, il faut <strong>WINE</strong> pour compiler les shaders. Publie depuis chaque système cible, ou teste au minimum le build final sur une machine propre.",
      },
      { t: 'h2', text: 'Consoles et web' },
      {
        t: 'p',
        html: "MonoGame 3.8.6 prend en charge la Xbox, la PlayStation 4 et 5, la Switch et la Switch 2, mais ces plateformes sont réservées aux développeurs enregistrés et leur documentation n’est pas publique. Côté web, WebGL2 est prévu pour MonoGame 3.8.7 : une preview <code>3.8.7-preview.1</code> est disponible depuis le 5 décembre 2026. Pour un premier jeu, vise le desktop : c’est déjà trois systèmes avec un seul code.",
      },
      {
        t: 'callout',
        tone: 'key',
        title: 'À retenir',
        html: "Un seul code source, plusieurs projets de plateforme. Commence par DesktopGL ou DesktopGL4, ajoute Vulkan ou DirectX 12 quand tout fonctionne, et publie une archive par système cible.",
      },
      {
        t: 'p',
        html: "Ton jeu peut maintenant tourner sur plusieurs plateformes. Dernier chapitre bonus : le rendre jouable par le plus grand nombre grâce aux options d’accessibilité.",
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
        explanation:
          'Le modèle monogame accepte --Platforms avec des valeurs séparées par des espaces : gl, gl4, vk, dx, dx12, android, ios.',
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
        explanation:
          'Le compilateur d’effets mgfxc s’appuie sur DirectX sous Windows et sur WINE sous macOS et Linux.',
      },
    ],
    exercises: [
      {
        title: 'Créer un projet multi-plateformes',
        level: 'Facile',
        prompt:
          "Crée un projet <code>DungeonSlimeMulti</code> avec les plateformes <code>gl</code>, <code>gl4</code> et <code>vk</code>, compile la solution, puis lance la version DesktopGL. Repère les dossiers <code>Source</code>, <code>Content</code> et <code>Platforms</code>.",
        hint: 'N’oublie pas <code>dotnet build</code> à la racine avant <code>dotnet run --project Platforms/DesktopGL</code>.',
        solution: `dotnet new install MonoGame.Templates.CSharp
dotnet new monogame -n DungeonSlimeMulti --Platforms gl gl4 vk
cd DungeonSlimeMulti
dotnet build
dotnet run --project Platforms/DesktopGL`,
        solutionLang: 'bash',
      },
      {
        title: 'Publier pour Linux depuis Windows',
        level: 'Intermédiaire',
        prompt:
          "Publie la version DesktopGL pour <code>linux-x64</code> en mode autonome, puis vérifie le contenu du dossier <code>publish</code>. Pourquoi le jeu doit-il être testé sur une vraie machine Linux avant diffusion ?",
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
          "Pour chacun de ces besoins, choisis un backend et justifie en une phrase : (1) jeu pixel art à publier sur Windows, macOS et Linux sans dépendance récente ; (2) jeu Windows uniquement qui veut DirectX 12 ; (3) prototype jouable dans un navigateur.",
        hint: 'Relis le tableau des backends et le statut de WebGL2.',
        solution: `1. DesktopGL : c’est le backend historique le plus compatible, avec OpenGL 2.0/3.0 minimum.
   DesktopGL4 convient aussi si tu acceptes OpenGL 4.1 (repli 3.1).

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
  },
  {
    slug: 'accessibilite',
    chapter: 25,
    module: 'bonus',
    bonus: true,
    title: 'Accessibilité et options',
    navTitle: 'Accessibilité et options',
    description:
      'Rends ton jeu jouable par le plus grand nombre : contrôles remappables, réduction des effets, interface lisible, sous-titres et options sauvegardées.',
    duration: 30,
    objectives: [
      'Proposer plusieurs moyens de jouer et remapper les contrôles',
      'Réduire les effets visuels et respecter le confort du joueur',
      'Concevoir une interface lisible et compréhensible',
      'Appliquer et sauvegarder les options du joueur',
    ],
    blocks: [
      {
        t: 'p',
        html: "L’accessibilité n’est pas un mode réservé à quelques joueurs : c’est un ensemble de bons choix par défaut qui rendent ton jeu plus agréable pour tout le monde. Un joueur sur un clavier AZERTY, un joueur manette, un joueur sensible aux flashs ou un joueur malvoyant doivent pouvoir profiter de Dungeon Slime.",
      },
      { t: 'h2', text: 'Des contrôles souples' },
      {
        t: 'list',
        items: [
          "Supporte le clavier, la souris et la manette quand c’est possible.",
          "Permets de <strong>remapper</strong> les actions : les claviers AZERTY, QWERTY et les habitudes varient.",
          "Affiche les contrôles dans un écran dédié, accessible depuis le menu pause.",
          "Évite les actions qui demandent de marteler une touche ou de réagir en moins d’une seconde.",
          "Mets le jeu en pause quand la fenêtre perd le focus.",
        ],
      },
      {
        t: 'code',
        lang: 'csharp',
        title: 'GameSettings.cs — actions remappables',
        code: `using System.Collections.Generic;
using Microsoft.Xna.Framework.Input;

public sealed class GameSettings
{
    public Dictionary<string, Keys> Bindings { get; set; } = new()
    {
        ["MoveUp"] = Keys.Up,
        ["MoveDown"] = Keys.Down,
        ["MoveLeft"] = Keys.Left,
        ["MoveRight"] = Keys.Right,
        ["Pause"] = Keys.Escape,
    };

    public bool ReduceMotion { get; set; }
    public bool ScreenShake { get; set; } = true;
    public bool Subtitles { get; set; } = true;
}`,
      },
      {
        t: 'p',
        html: "Dans <code>InputManager</code>, lis les touches depuis <code>Bindings</code> au lieu de coder <code>Keys.Up</code> en dur. Pour le remappage, capture la prochaine touche pressée dans l’écran d’options, remplace l’entrée du dictionnaire, puis sauvegarde.",
      },
      { t: 'h2', text: 'Effets et mouvement' },
      {
        t: 'p',
        html: "Les secousses d’écran, les flashs, le défilement rapide et les particules peuvent gêner, voire provoquer un malaise. Propose une option <strong>« réduire les effets »</strong> qui coupe ou atténue ces éléments, et une option distincte pour les secousses d’écran.",
      },
      {
        t: 'code',
        lang: 'csharp',
        title: 'GameScene.cs — secousse conditionnelle',
        code: `private void ShakeScreen(float strength)
{
    if (!_settings.ScreenShake || _settings.ReduceMotion)
    {
        return;
    }

    _shakeStrength = strength;
}`,
      },
      {
        t: 'callout',
        tone: 'key',
        title: 'Jamais une seule couleur',
        html: "Ne transmets jamais une information importante par la couleur seule : un dégât, un bonus ou un danger doit aussi avoir une forme, une icône, un texte ou un son. Pense aux joueurs daltoniens et aux écrans de mauvaise qualité.",
      },
      { t: 'h2', text: 'Une interface lisible' },
      {
        t: 'list',
        items: [
          "Contraste suffisant entre le texte et le fond ; évite le gris clair sur fond clair.",
          "Taille de texte réglable ou généreuse par défaut, police simple à lire.",
          "Focus visible au clavier et à la manette : on doit toujours savoir quel bouton est sélectionné.",
          "Ordre de tabulation logique et libellés explicites (« Reprendre la partie », pas « OK »).",
          "Pas de texte clignotant, pas de délai imposé pour lire un message.",
        ],
      },
      { t: 'h2', text: 'Sous-titres et retours' },
      {
        t: 'p',
        html: "Si un son porte une information (une chauve-souris qui approche, un piège qui s’arme), double-le par un retour visuel ou un sous-titre. Sépare les volumes musique et effets, et propose une option pour couper les deux. Un bon retour est à la fois visuel et sonore.",
      },
      { t: 'h2', text: 'Appliquer et sauvegarder les options' },
      {
        t: 'p',
        html: "Les options doivent être chargées au démarrage et appliquées immédiatement quand le joueur les change. Réutilise <code>SaveSystem</code> du chapitre 21 en ajoutant les champs d’options à <code>SaveData</code> :",
      },
      {
        t: 'code',
        lang: 'csharp',
        title: 'Options — application et sauvegarde',
        code: `// Dans SaveData (chapitre 21), ajoute les options :
public bool ReduceMotion { get; set; }
public bool Subtitles { get; set; } = true;
public Dictionary<string, Keys> Bindings { get; set; } = new();

// Au démarrage : charger les options avec la sauvegarde.
SaveData save = SaveSystem.Load();
Core.Audio.SongVolume = save.MusicVolume;
Core.Audio.SoundEffectVolume = save.SoundVolume;
_settings.ReduceMotion = save.ReduceMotion;
if (save.Bindings.Count > 0)
{
    _settings.Bindings = save.Bindings;
}

// Quand un slider change (ValueChangeCompleted) :
save.MusicVolume = (float)musicSlider.Value;
Core.Audio.SongVolume = save.MusicVolume;
SaveSystem.Save(save);`,
      },
      {
        t: 'callout',
        tone: 'tip',
        title: 'Teste tes options',
        html: "Joue une partie complète avec chaque option activée : réduction des effets, sous-titres, remappage, volume à zéro. C’est le meilleur moyen de repérer un effet oublié ou un texte illisible.",
      },
      {
        t: 'p',
        html: "Tu as maintenant toutes les briques pour transformer Dungeon Slime en jeu terminé, testé, publiable et accessible. La suite t’appartient : reprends la fiche de révision pour consolider, puis lance-toi sur ton propre jeu.",
      },
    ],
    quiz: [
      {
        question: 'Pourquoi ne faut-il pas transmettre une information uniquement par la couleur ?',
        options: [
          'Parce que les écrans ne savent pas afficher toutes les couleurs',
          'Parce que certains joueurs ne distinguent pas certaines couleurs',
          'Parce que MonoGame limite le nombre de couleurs',
          'Parce que cela ralentit le jeu',
        ],
        correct: 1,
        explanation:
          'Environ un homme sur douze distingue mal certaines couleurs. Ajoute toujours une forme, une icône, un texte ou un son.',
      },
      {
        question: 'À quoi sert l’option « réduire les effets » ?',
        options: [
          'À baisser la résolution de la fenêtre',
          'À couper ou atténuer secousses, flashs et mouvements pour le confort du joueur',
          'À désactiver le son',
          'À supprimer les quiz',
        ],
        correct: 1,
        explanation:
          'Cette option limite les effets visuels qui peuvent gêner ou provoquer un malaise, sans changer les règles du jeu.',
      },
      {
        question: 'Pourquoi proposer le remappage des touches ?',
        options: [
          'Pour compliquer le menu d’options',
          'Pour s’adapter aux claviers, aux habitudes et aux besoins moteurs de chaque joueur',
          'Parce que MonoGame l’impose',
          'Pour supprimer la manette',
        ],
        correct: 1,
        explanation:
          'Les claviers varient (AZERTY, QWERTY) et tous les joueurs n’ont pas les mêmes mains ni les mêmes habitudes.',
      },
      {
        question: 'Quand faut-il sauvegarder les options du joueur ?',
        options: [
          'À chaque image',
          'Uniquement à la fermeture du jeu',
          'Quand elles changent, puis les recharger au démarrage',
          'Jamais : les options restent en mémoire',
        ],
        correct: 2,
        explanation:
          'On applique et on sauvegarde au changement (par exemple ValueChangeCompleted), puis on recharge au démarrage pour que le choix soit conservé.',
      },
    ],
    exercises: [
      {
        title: 'Réduire les animations',
        level: 'Facile',
        prompt:
          "Ajoute une option <code>ReduceMotion</code> qui désactive le défilement du fond et les particules. Applique-la dans <code>Draw</code> et dans la mise à jour des particules.",
        hint: 'Teste le booléen avant de dessiner les particules et avant d’ajouter le décalage de défilement.',
        solution: `// Dans Draw
if (!_settings.ReduceMotion)
{
    _particles.Draw(Core.SpriteBatch);
}

// Dans Update
float scrollSpeed = _settings.ReduceMotion ? 0f : 20f;
_backgroundOffset += scrollSpeed * (float)gameTime.ElapsedGameTime.TotalSeconds;`,
        solutionLang: 'csharp',
      },
      {
        title: 'Remapper une action',
        level: 'Intermédiaire',
        prompt:
          "Dans l’écran d’options, ajoute un bouton « Modifier » pour l’action <code>Pause</code>. Quand on clique, capture la prochaine touche pressée, mets à jour <code>Bindings[\"Pause\"]</code>, puis sauvegarde.",
        hint: 'Utilise un booléen <code>_waitingForKey</code> et <code>Keyboard.GetState().GetPressedKeys()</code> dans Update.',
        solution: `private bool _waitingForKey;

private void OnRebindPauseClicked(object sender, EventArgs e)
{
    _waitingForKey = true;
}

protected override void Update(GameTime gameTime)
{
    if (_waitingForKey)
    {
        Keys[] pressed = Keyboard.GetState().GetPressedKeys();
        if (pressed.Length > 0)
        {
            _settings.Bindings["Pause"] = pressed[0];
            _save.Bindings = _settings.Bindings;
            _waitingForKey = false;
            SaveSystem.Save(_save);
        }
    }

    base.Update(gameTime);
}`,
        solutionLang: 'csharp',
      },
      {
        title: 'Audit d’accessibilité',
        level: 'Défi',
        prompt:
          "Passe Dungeon Slime en revue et liste cinq améliorations concrètes : une pour les contrôles, une pour le mouvement, une pour la lisibilité, une pour le son et une pour la sauvegarde des options.",
        hint: 'Appuie-toi sur les listes du chapitre et sur les recommandations des Game Accessibility Guidelines.',
        solution: `1. Contrôles : écran de remappage clavier + affichage des contrôles dans le menu pause.
2. Mouvement : option « réduire les effets » qui coupe secousses et particules.
3. Lisibilité : taille de texte réglable et contraste renforcé sur les panneaux Gum.
4. Son : sous-titres pour les sons importants + volumes musique/effets séparés.
5. Options : sauvegarde immédiate au changement et rechargement au démarrage.`,
      },
    ],
    sources: [
      {
        label: 'Game Accessibility Guidelines',
        url: 'https://gameaccessibilityguidelines.com/',
      },
      {
        label: 'Gum UI — Documentation',
        url: 'https://docs.flatredball.com/gum/code/about',
      },
      {
        label: 'MonoGame — Documentation',
        url: 'https://docs.monogame.net/',
      },
    ],
  },
];
