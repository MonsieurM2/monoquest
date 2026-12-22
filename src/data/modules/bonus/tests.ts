import type { Lesson } from '../../types';

const lesson: Lesson = {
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
      html: 'Quand tu ajoutes une fonctionnalité, tu peux casser une règle qui marchait la veille. Un <strong>test unitaire</strong> appelle une méthode avec des entrées connues et vérifie le résultat. Si tu modifies le code et qu’un test échoue, tu sais immédiatement ce qui a cassé — avant même de lancer le jeu.',
    },
    { t: 'h2', text: 'Séparer la logique du rendu' },
    {
      t: 'p',
      html: 'Tester une méthode qui a besoin d’une fenêtre, d’un GPU et d’un <code>SpriteBatch</code> est compliqué. La solution : extraire les <strong>règles du jeu</strong> dans des classes qui ne dépendent ni de <code>GraphicsDevice</code> ni de <code>ContentManager</code>. Par exemple, le calcul du score n’a besoin de rien d’autre que d’un entier.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/ScoreKeeper.cs',
      code: `namespace MonoGameLibrary;

public sealed class ScoreKeeper
{
    public int Score { get; private set; }
    public int HighScore { get; private set; }

    public void AddBat()
    {
        Score += 100;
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
      html: 'Cette classe se teste sans MonoGame, sans fenêtre et en quelques millisecondes. <code>GameScene</code> se contente ensuite de l’appeler quand le serpent mange une chauve-souris.',
    },
    { t: 'h2', text: 'Créer un projet de tests xUnit' },
    {
      t: 'code',
      lang: 'bash',
      title: 'Terminal, depuis la racine de la solution',
      code: `dotnet new xunit -n DungeonSlime.Tests
dotnet add DungeonSlime.Tests/DungeonSlime.Tests.csproj reference DungeonSlime/DungeonSlime.csproj
dotnet test DungeonSlime.Tests`,
    },
    {
      t: 'p',
      html: 'Ces commandes se lancent depuis la racine de la solution, le dossier qui contient <code>DungeonSlime/</code> et <code>MonoGameLibrary/</code>. Ne crée pas <code>DungeonSlime.Tests</code> dans le dossier <code>DungeonSlime/</code> : le SDK compilerait ses fichiers <code>.cs</code> dans le projet de jeu et le build échouerait. Avec le SDK .NET 10, le modèle <code>xunit</code> crée un projet qui cible <code>net10.0</code>, qui peut référencer ton projet <code>net9.0</code> sans problème. Si tu préfères tester uniquement <code>MonoGameLibrary</code>, référence <code>MonoGameLibrary/MonoGameLibrary.csproj</code> à la place : les tests seront encore plus rapides.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime.Tests/ScoreKeeperTests.cs',
      code: `using MonoGameLibrary;
using Xunit;

public class ScoreKeeperTests
{
    [Fact]
    public void AddBat_IncrementsScoreAndHighScore()
    {
        var keeper = new ScoreKeeper();

        keeper.AddBat();

        Assert.Equal(100, keeper.Score);
        Assert.Equal(100, keeper.HighScore);
    }

    [Fact]
    public void Reset_KeepsHighScore()
    {
        var keeper = new ScoreKeeper();
        keeper.AddBat();

        keeper.Reset();

        Assert.Equal(0, keeper.Score);
        Assert.Equal(100, keeper.HighScore);
    }
}`,
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Un test, trois parties',
      html: 'Prépare les données (<em>Arrange</em>), exécute l’action (<em>Act</em>), vérifie le résultat avec <code>Assert</code> (<em>Assert</em>). Un bon test ne vérifie qu’une seule règle et porte un nom qui décrit le comportement attendu.',
    },
    { t: 'h2', text: 'Quoi tester en priorité ?' },
    {
      t: 'list',
      items: [
        'Les règles de score et de progression (bonus, combo, record).',
        'Les collisions : cercle/cercle, rectangle/rectangle, bords de la carte.',
        'Les déplacements et la vitesse, avec un <code>deltaTime</code> injecté en paramètre.',
        'Le changement d’état d’une partie : menu, jeu, pause, game over.',
        'La sauvegarde : aller-retour d’écriture/lecture et fichier corrompu.',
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
      html: 'Le <code>[Theory]</code> exécute le même test avec plusieurs jeux de données. C’est parfait pour vérifier qu’un déplacement ne dépend pas de la fréquence d’images : à 30, 60 ou 144 FPS, la distance parcourue en une seconde doit être la même. Pour une logique 100 % indépendante de MonoGame, on peut utiliser <code>System.Numerics.Vector2</code> ; <code>Microsoft.Xna.Framework.Vector2</code> convient aussi si le projet de test référence MonoGame.',
    },
    { t: 'h2', text: 'Ce qui se teste difficilement' },
    {
      t: 'p',
      html: 'Le rendu GPU, les entrées réelles et le son ne se testent pas facilement en test unitaire : ils dépendent d’une fenêtre, d’un pilote et d’un matériel. Pour ces parties, garde le code le plus fin possible et vérifie à la main sur chaque plateforme cible. Tu peux aussi tester les entrées en injectant un état clavier simulé dans ton <code>InputManager</code>.',
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Ne teste pas MonoGame à la place de MonoGame',
      html: 'Inutile de vérifier que <code>SpriteBatch.Draw</code> dessine bien un pixel : c’est le travail du moteur. Teste <strong>tes</strong> règles, celles qui changeront quand tu modifieras ton jeu.',
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'À retenir',
      html: 'Un bon test est rapide, isolé et déterministe. Pas de <code>Random</code> sans graine, pas d’attente réelle, pas de dépendance au dossier de l’utilisateur : injecte le temps, le hasard et les chemins en paramètres.',
    },
    {
      t: 'p',
      html: 'Avec des tests, tu peux modifier les règles de Dungeon Slime sans peur. Le chapitre suivant élargit le projet à plusieurs plateformes et aux nouveaux backends de MonoGame 3.8.6.',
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
        'Ajoute un test qui vérifie que deux chauves-souris mangées donnent un score de 200, et que <code>Reset()</code> remet le score à zéro sans effacer le record.',
      hint: 'Appelle <code>AddBat()</code> deux fois, puis <code>Reset()</code>.',
      solution: `[Fact]
public void TwoBats_ThenReset_KeepsHighScore()
{
    var keeper = new ScoreKeeper();

    keeper.AddBat();
    keeper.AddBat();
    Assert.Equal(200, keeper.Score);

    keeper.Reset();
    Assert.Equal(0, keeper.Score);
    Assert.Equal(200, keeper.HighScore);
}`,
      solutionLang: 'csharp',
    },
    {
      title: 'Tester une collision',
      level: 'Intermédiaire',
      prompt:
        'Écris une méthode pure <code>CollisionMath.Intersects(Vector2 a, float radiusA, Vector2 b, float radiusB)</code> et deux tests : deux cercles qui se touchent, deux cercles éloignés.',
      hint: 'Deux cercles se touchent quand la distance entre leurs centres est inférieure ou égale à la somme des rayons. Compare les carrés des distances pour éviter une racine carrée. Utilise <code>System.Numerics.Vector2</code> (comme <code>Movement</code>) ou <code>Microsoft.Xna.Framework.Vector2</code> : ne crée pas une deuxième classe <code>Circle</code>, le cours en a déjà une dans <code>MonoGameLibrary</code>.',
      solution: `using System.Numerics;
using Xunit;

public static class CollisionMath
{
    public static bool Intersects(Vector2 a, float radiusA, Vector2 b, float radiusB)
    {
        float dx = a.X - b.X;
        float dy = a.Y - b.Y;
        float radiusSum = radiusA + radiusB;
        return dx * dx + dy * dy <= radiusSum * radiusSum;
    }
}

public class CollisionMathTests
{
    [Fact]
    public void Intersects_WhenCirclesTouch_ReturnsTrue()
    {
        Assert.True(CollisionMath.Intersects(new Vector2(0, 0), 10f, new Vector2(15, 0), 10f));
    }

    [Fact]
    public void Intersects_WhenCirclesAreFarApart_ReturnsFalse()
    {
        Assert.False(CollisionMath.Intersects(new Vector2(0, 0), 10f, new Vector2(100, 0), 10f));
    }
}`,
      solutionLang: 'csharp',
    },
    {
      title: 'Tester la sauvegarde',
      level: 'Défi',
      prompt:
        'Rends le dossier de sauvegarde injectable dans <code>SaveSystem</code>, puis écris deux tests : un aller-retour sauvegarde/lecture, et un fichier corrompu qui renvoie les valeurs par défaut.',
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
};

export default lesson;
