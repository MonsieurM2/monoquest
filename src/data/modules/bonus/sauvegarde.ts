import type { Lesson } from '../../types';

const lesson: Lesson = {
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
      html: 'Un jeu sans sauvegarde oblige à tout recommencer à chaque lancement. Pour un petit jeu desktop, un simple fichier JSON suffit. Pour un jeu publié sur plusieurs plateformes, MonoGame 3.8.6 propose aussi <code>StorageContainer</code>, une API de stockage unifiée encore en preview. Ce chapitre montre les deux approches, avec la même règle : une sauvegarde ne doit jamais faire planter le jeu.',
    },
    { t: 'h2', text: 'Que faut-il sauvegarder ?' },
    {
      t: 'p',
      html: 'Une sauvegarde contient des <strong>données</strong>, pas des objets du moteur. Stocke uniquement ce qui ne peut pas être recalculé :',
    },
    {
      t: 'list',
      items: [
        'Le meilleur score, le niveau courant, la progression dans le donjon.',
        'Les options du joueur : volumes, remappage des touches, accessibilité.',
        'Les statistiques utiles : parties jouées, temps de jeu, succès débloqués.',
      ],
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Ne sérialise jamais un objet MonoGame',
      html: 'Une <code>Texture2D</code>, un <code>SoundEffect</code> ou un <code>SpriteBatch</code> vivent dans la mémoire du GPU ou du moteur : ils ne se transforment pas en JSON. Sauvegarde un identifiant (par exemple <code>"level_03"</code>) et recharge l’asset avec <code>Content.Load</code> au démarrage. N’écris jamais de chemin absolu : il change d’une machine à l’autre.',
    },
    { t: 'h2', text: 'Où écrire le fichier sur desktop ?' },
    {
      t: 'p',
      html: 'N’écris pas à côté de l’exécutable : le dossier d’installation peut être en lecture seule, et une mise à jour l’écraserait. Utilise un sous-dossier de <code>Environment.SpecialFolder.LocalApplicationData</code>, que .NET traduit sur chaque système (Windows, Linux, macOS).',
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
    public int Version { get; set; } = 1;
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

            // Même une sauvegarde à jour peut contenir des valeurs aberrantes
            // (fichier modifié à la main) : on borne toujours à la lecture.
            data.HighScore = Math.Max(0, data.HighScore);
            data.MusicVolume = Math.Clamp(data.MusicVolume, 0f, 1f);
            data.SoundVolume = Math.Clamp(data.SoundVolume, 0f, 1f);
            return data;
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
      html: 'Le fichier est d’abord écrit dans <code>save.json.tmp</code>, puis renommé avec <code>File.Move(..., overwrite: true)</code>. Si le jeu s’arrête pendant l’écriture, l’ancienne sauvegarde reste intacte au lieu d’être à moitié écrasée.',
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
      html: 'Charge une seule fois au démarrage, puis sauvegarde aux <strong>moments clés</strong> : fin de partie, changement d’option, retour au menu. Jamais à chaque frame : une écriture disque dans <code>Update</code> fait chuter les images par seconde et use le disque pour rien.',
    },
    { t: 'h2', text: 'StorageContainer : le stockage unifié de MonoGame 3.8.6' },
    {
      t: 'p',
      html: 'MonoGame 3.8.6 a réintroduit l’API XNA <code>StorageContainer</code> dans l’espace de noms <code>Microsoft.Xna.Framework.Storage</code>. Elle regroupe les fichiers d’une sauvegarde dans un conteneur et valide l’écriture avec <code>Commit()</code>, ce qui protège les données en cas de crash ou de coupure de courant. Elle est encore en <strong>preview</strong> : l’API peut changer.',
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Plateformes disponibles',
      html: 'En 3.8.6, <code>StorageDevice</code> et <code>StorageContainer</code> ne sont disponibles que sur les backends <strong>natifs</strong> : DesktopGL4, DesktopVK, WindowsDX12 et WebGL. Ils ne compilent pas sur DesktopGL ni WindowsDX, les backends classiques utilisés par ce parcours. Garde donc le fichier JSON pour le projet du cours. Pour essayer <code>StorageContainer</code>, crée un projet avec un backend natif : <code>dotnet new monogame -n DungeonSlimeNative --Platforms vk</code> (ou <code>--Platforms dx12</code> sous Windows). Le modèle <code>monogame</code> par défaut (<code>gl</code>) utilise DesktopGL et n’expose pas cette API.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'StorageContainer — d’après le guide officiel « Saving Game Data »',
      code: `using System;
using System.Diagnostics;
using System.IO;
using Microsoft.Xna.Framework.Storage;

// Dans Game1.cs : c’est lui qui possède le GraphicsDevice, donc le StorageDevice.
private StorageDevice _storage;

private StorageContainer? OpenSaveContainer()
{
    _storage ??= new StorageDevice("DungeonSlime");

    // Réserve au moins 1 Mo ; renvoie null si l’ouverture échoue.
    return _storage.OpenContainer("SaveData", 1024 * 1024);
}

private void SaveHighScore(int highScore)
{
    try
    {
        using (StorageContainer? container = OpenSaveContainer())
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
    catch (Exception ex)
    {
        // Disque plein, conteneur déjà ouvert… : le jeu continue sans planter.
        Debug.WriteLine($"Sauvegarde impossible : {ex.Message}");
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
      html: 'Sur desktop, le conteneur est rangé dans <code>Documents/SavedGames/&lt;titre&gt;/&lt;conteneur&gt;/</code> sous Windows, et dans <code>$XDG_DATA_HOME/SavedGames/</code> (ou <code>~/.local/share/SavedGames/</code>) sous macOS et Linux. Un seul <code>StorageDevice</code> par jeu ; un conteneur ne peut être ouvert qu’une fois à la fois, et il faut le libérer avec <code>using</code> avant d’en rouvrir un.',
    },
    { t: 'h2', text: 'Versionner le format de sauvegarde' },
    {
      t: 'p',
      html: 'Le champ <code>Version</code> permet de faire évoluer le format sans casser les anciennes sauvegardes. Il vaut <code>1</code> par défaut : un ancien fichier qui ne contient pas de champ <code>Version</code> est donc bien reconnu comme version 1. Quand tu ajoutes un champ, les sauvegardes existantes reçoivent la valeur par défaut. Quand tu changes le sens d’une donnée, écris une migration et appelle-la dans <code>Load</code> juste après la désérialisation :',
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
      t: 'p',
      html: 'Ajoute cette méthode dans <code>SaveSystem</code>, puis appelle-la dans <code>Load</code> après la désérialisation (<code>data = Upgrade(data);</code>) et pour un fichier absent ou illisible (<code>return Upgrade(new SaveData());</code>). Le premier bloc de <code>SaveSystem</code> compile sans elle ; c’est cette section qui branche la migration.',
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'À retenir',
      html: 'Une sauvegarde est une entrée utilisateur comme une autre : ne lui fais jamais confiance. Borne les valeurs (volume entre 0 et 1, score positif), prévois le cas du fichier absent ou corrompu, et ne bloque jamais le jeu si l’écriture échoue.',
    },
    {
      t: 'p',
      html: 'Tu sais maintenant conserver la progression du joueur. Le chapitre suivant montre comment mesurer et accélérer ton jeu quand il devient plus gourmand.',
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
        'Le champ <code>HighScore</code> existe déjà dans <code>SaveData</code>. Mets-le à jour dans <code>GameOver()</code> quand le score courant le dépasse, puis sauvegarde. Vérifie qu’un deuxième lancement affiche bien l’ancien record.',
      hint: 'Charge la sauvegarde dans <code>LoadContent</code> et garde-la dans un champ de <code>GameScene</code>.',
      solution: `// Dans GameScene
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
        'Dans le menu d’options Gum, relie les sliders de musique et d’effets à <code>SaveData</code>. Applique les volumes au démarrage et sauvegarde à chaque changement.',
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
        'Une version précédente enregistrait <code>BestScore</code> au lieu de <code>HighScore</code>. Écris une migration qui lit l’ancien champ quand <code>Version</code> vaut 1, le recopie dans <code>HighScore</code>, puis passe la version à 2.',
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
};

export default lesson;
