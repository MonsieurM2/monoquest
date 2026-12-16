import type { Lesson } from '../../types';

const lesson: Lesson = {
  slug: 'audio',
  chapter: 13,
  module: 'gameplay',
  title: 'Sons, musique et AudioController',
  navTitle: 'Le son et la musique',
  description:
    'Charge des effets sonores et une musique, gère les instances, le volume, le mute et la libération des ressources.',
  duration: 40,
  objectives: [
    'Choisir entre SoundEffect et Song',
    'Ajouter et charger des fichiers audio',
    'Jouer plusieurs effets simultanément',
    'Centraliser le volume et le mute dans un contrôleur',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Le son est ce qui donne du poids à une action. Un saut sans « pop », une collecte sans « ding » : le jeu semble vide. MonoGame propose deux objets complémentaires : <code>SoundEffect</code> pour les effets courts, <code>Song</code> pour la musique de fond.',
    },
    {
      t: 'table',
      head: ['Classe', 'Usage', 'Lecture'],
      rows: [
        [
          '<code>SoundEffect</code>',
          'Impacts, sauts, collectes, interface',
          '<code>CreateInstance().Play()</code> ou <code>SoundEffect.Play()</code>',
        ],
        ['<code>Song</code>', 'Musique de fond, longue durée', '<code>MediaPlayer.Play(song)</code>'],
      ],
    },
    { t: 'h2', text: 'Ajouter les fichiers au Content' },
    {
      t: 'steps',
      items: [
        {
          title: 'Créer un dossier audio',
          html: 'Dans le MGCB Editor, ajoute un dossier <code>audio</code> sous <code>Content</code>.',
        },
        {
          title: 'Ajouter les fichiers',
          html: 'Ajoute <code>bounce.wav</code>, <code>collect.wav</code>, <code>ui.wav</code> et <code>theme.ogg</code>. Le pipeline les convertit au format de la plateforme.',
        },
        {
          title: 'Vérifier les propriétés',
          html: 'Pour la musique, tu peux choisir le mode de chargement et le format de compression. Pour un effet court, garde les valeurs par défaut et teste le rendu.',
        },
      ],
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Charger et jouer un effet',
      code: `private SoundEffect _collectSound;

protected override void LoadContent()
{
    _collectSound = Content.Load<SoundEffect>("audio/collect");
}

private void OnCollect()
{
    _collectSound.Play();
}`,
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Formats supportés',
      html: 'Le pipeline gère notamment WAV, MP3 et OGG. Pour un effet court, privilégie le WAV non compressé : la latence est plus faible. Pour une musique longue, l’OGG ou le MP3 économise de la place.',
    },
    { t: 'h2', text: 'Musique et volume' },
    {
      t: 'code',
      lang: 'csharp',
      code: `private Song _theme;

protected override void LoadContent()
{
    _theme = Content.Load<Song>("audio/theme");
}

private void StartMusic()
{
    if (MediaPlayer.State == MediaState.Playing)
    {
        MediaPlayer.Stop();
    }

    MediaPlayer.Play(_theme);
    MediaPlayer.IsRepeating = true;
    MediaPlayer.Volume = 0.6f;
}`,
    },
    {
      t: 'p',
      html: 'Attention : <code>MediaPlayer</code> est global. Une seule musique à la fois. Si tu changes de scène, tu peux la laisser tourner ou la remplacer explicitement. Pour les effets, crée une <strong>instance</strong> par lecture : cela permet de superposer plusieurs sons et de suivre leur état.',
    },
    { t: 'h2', text: 'Le contrôleur audio' },
    {
      t: 'p',
      html: 'Un <code>AudioController</code> centralise les volumes, le mute, la pause et la libération des instances terminées. Sans lui, chaque scène répète la même logique et oublie de libérer les ressources.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Audio/AudioController.cs — API principale',
      code: `public class AudioController : IDisposable
{
    public bool IsMuted { get; private set; }
    public float SongVolume { get; set; }
    public float SoundEffectVolume { get; set; }

    public SoundEffectInstance PlaySoundEffect(SoundEffect soundEffect);
    public SoundEffectInstance PlaySoundEffect(
        SoundEffect soundEffect,
        float volume,
        float pitch,
        float pan,
        bool isLooped
    );

    public void PlaySong(Song song, bool isRepeating = true);
    public void PauseAudio();
    public void ResumeAudio();
    public void MuteAudio();
    public void UnmuteAudio();
    public void ToggleMute();
    public void Update();
    public void Dispose();
}`,
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Extrait : jouer une instance et nettoyer',
      code: `public SoundEffectInstance PlaySoundEffect(SoundEffect soundEffect)
{
    SoundEffectInstance instance = soundEffect.CreateInstance();
    instance.Volume = 1.0f;
    instance.Pitch = 1.0f;
    instance.Pan = 0.0f;
    instance.IsLooped = false;
    instance.Play();

    _activeSoundEffectInstances.Add(instance);
    return instance;
}

public void Update()
{
    for (int i = _activeSoundEffectInstances.Count - 1; i >= 0; i--)
    {
        SoundEffectInstance instance = _activeSoundEffectInstances[i];

        if (instance.State == SoundState.Stopped)
        {
            instance.Dispose();
            _activeSoundEffectInstances.RemoveAt(i);
        }
    }
}`,
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'Toujours libérer',
      html: 'Les instances audio consomment des ressources non managées. Si tu ne les libères pas quand elles sont arrêtées, la mémoire grimpe et certaines plateformes finissent par refuser de nouveaux sons. Le contrôleur s’en charge à chaque <code>Update</code>.',
    },
    { t: 'h2', text: 'Brancher dans Core' },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Extraits de Core.cs',
      code: `public static AudioController Audio { get; private set; }

protected override void Initialize()
{
    base.Initialize();
    Audio = new AudioController();
}

protected override void Update(GameTime gameTime)
{
    Audio.Update();
    base.Update(gameTime);
}

protected override void UnloadContent()
{
    Audio.Dispose();
    base.UnloadContent();
}`,
    },
    {
      t: 'p',
      html: 'Utilisation dans une scène : <code>Core.Audio.PlaySoundEffect(_collectSound);</code>, <code>Core.Audio.ToggleMute();</code>. Le reste du jeu n’a plus à connaître <code>MediaPlayer</code> ni les volumes.',
    },
  ],
  quiz: [
    {
      question: 'Quel objet privilégier pour un effet court et répétable ?',
      options: ['Song', 'SoundEffect', 'MediaPlayer', 'AudioListener'],
      correct: 1,
      explanation:
        'SoundEffect est conçu pour les effets courts et peut être joué plusieurs fois en parallèle via des instances.',
    },
    {
      question: 'Pourquoi créer une SoundEffectInstance plutôt que SoundEffect.Play() ?',
      options: [
        'Pour contrôler le volume, le pitch, le pan et suivre l’état de chaque lecture',
        'Parce que Play() est obsolète',
        'Pour accélérer le rendu',
        'Pour éviter le Content Pipeline',
      ],
      correct: 0,
      explanation:
        'Une instance permet de régler les paramètres et de gérer la durée de vie de chaque lecture indépendamment.',
    },
    {
      question: 'Que fait AudioController.Update() ?',
      options: [
        'Il change la musique',
        'Il libère les instances d’effets arrêtées',
        'Il augmente le volume',
        'Il recharge les sons',
      ],
      correct: 1,
      explanation: 'Il parcourt les instances actives, supprime celles qui sont arrêtées et libère leurs ressources.',
    },
    {
      question: 'Combien de musiques MediaPlayer peut-il lire simultanément ?',
      options: ['Une seule', 'Deux', 'Quatre', 'Illimité'],
      correct: 0,
      explanation:
        'MediaPlayer est global et ne lit qu’une chanson à la fois. Les effets sonores, eux, peuvent se superposer.',
    },
  ],
  exercises: [
    {
      title: 'Jouer un son à la collecte',
      level: 'Facile',
      prompt:
        'Charge <code>audio/collect</code> et joue-le quand le slime touche la chauve-souris, sans le rejouer à chaque frame.',
      hint: 'La collision est détectée une fois par contact ; place l’appel dans le bloc if (slimeBounds.Intersects(batBounds)).',
      solution: `_collectSound.Play();

// ou, avec le contrôleur :
Core.Audio.PlaySoundEffect(_collectSound);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Effet de rebond',
      level: 'Intermédiaire',
      prompt:
        'Ajoute un son de rebond quand la chauve-souris touche un bord, avec un pitch légèrement aléatoire pour éviter la répétition.',
      hint: 'SoundEffectInstance.Pitch est un float entre -1 et 1.',
      solution: `float pitch = (float)(Random.Shared.NextDouble() * 0.2 - 0.1);
Core.Audio.PlaySoundEffect(_bounceSound, 1.0f, pitch, 0.0f, false);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Mute propre',
      level: 'Défi',
      prompt:
        'Implémente <code>MuteAudio</code> et <code>UnmuteAudio</code> de façon à restaurer les volumes précédents, sans les écraser si l’utilisateur change le volume pendant le mute.',
      hint: 'Sauvegarde les volumes avant de les mettre à zéro, puis restaure-les. Ignore les setters de volume pendant le mute.',
      solution: `public void MuteAudio()
{
    _previousSongVolume = MediaPlayer.Volume;
    _previousSoundEffectVolume = SoundEffect.MasterVolume;
    MediaPlayer.Volume = 0.0f;
    SoundEffect.MasterVolume = 0.0f;
    IsMuted = true;
}

public void UnmuteAudio()
{
    MediaPlayer.Volume = _previousSongVolume;
    SoundEffect.MasterVolume = _previousSoundEffectVolume;
    IsMuted = false;
}`,
      solutionLang: 'csharp',
    },
  ],
  sources: [
    {
      label: 'Chapitre 14 officiel — Sound Effects and Music',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/14_soundeffects_and_music/index.html',
    },
    {
      label: 'Chapitre 15 officiel — Audio Controller',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/15_audio_controller/index.html',
    },
  ],
};

export default lesson;
