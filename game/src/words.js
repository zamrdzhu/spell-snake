// Spell Snake: the word list, grouped by length. Common English words only, so any
// player can spell them; the twist is steering, not vocabulary.
export const WORDS_BY_LENGTH = {
  3: [
    'CAT', 'DOG', 'SUN', 'FOX', 'EGG', 'BEE', 'ANT', 'OWL', 'PIG', 'COW',
    'BUS', 'HAT', 'CUP', 'PEN', 'JAM', 'ZIP', 'ICE', 'SKY', 'SEA', 'PIE',
    'ART', 'RUN', 'TOP', 'MAP', 'KEY', 'BOX', 'BAT', 'HEN', 'RAT', 'WEB',
  ],
  4: [
    'FROG', 'LION', 'BEAR', 'WOLF', 'STAR', 'MOON', 'FISH', 'BIRD', 'CAKE',
    'BOOK', 'GAME', 'PLAY', 'WORD', 'FIRE', 'WIND', 'RAIN', 'SNOW', 'KING',
    'JUMP', 'SING', 'SHIP', 'TREE', 'ROCK', 'SAND', 'GOLD', 'FAST', 'SLOW',
    'FROG', 'LION', 'BEAR', 'WOLF', 'STAR', 'MOON', 'FISH', 'BIRD', 'CAKE',
  ],
  5: [
    'APPLE', 'TIGER', 'EAGLE', 'GRAPE', 'LEMON', 'PIANO', 'OCEAN', 'RIVER',
    'CLOUD', 'STORM', 'MAGIC', 'DANCE', 'SNAKE', 'SUGAR', 'HONEY', 'LIGHT',
    'BRAVE', 'SMART', 'QUICK', 'LAUGH', 'DREAM', 'FLAME', 'GHOST', 'PIZZA',
    'CANDY',
  ],
  6: [
    'BANANA', 'ORANGE', 'PURPLE', 'GOLDEN', 'SILVER', 'ROCKET', 'PLANET',
    'JUNGLE', 'DESERT', 'CASTLE', 'DRAGON', 'WIZARD', 'GUITAR', 'PUZZLE',
    'SUNSET', 'COOKIE', 'MONKEY', 'TURTLE', 'FLOWER', 'BRIDGE',
    'MEADOW', 'HARBOR', 'GALAXY', 'CHEESE',
  ],
  7: [
    'RAINBOW', 'POPCORN', 'PENGUIN', 'DOLPHIN', 'SPARKLE', 'MYSTERY',
    'JOURNEY', 'LANTERN', 'CRYSTAL', 'BALLOON', 'VOLCANO',
    'OCTOPUS', 'TORNADO', 'FREEDOM', 'PICTURE',
  ],
  8: [
    'ELEPHANT', 'SUNSHINE', 'STARDUST', 'CHAMPION',
    'TREASURE', 'BACKPACK', 'FIREWORK', 'SNOWFALL', 'CROSSING',
    'RAINBOWS', 'STARSHIP', 'MOONBEAM', 'SEASHORE', 'WILDFIRE', 'KEYBOARD',
    'FOOTBALL', 'BASEBALL', 'BIRTHDAY', 'STARGAZE', 'SEAHORSE',
  ],
};

/** All words of a length, in list order (the game's shuffle picks from these). */
export function wordsOfLength(length) {
  return WORDS_BY_LENGTH[Math.max(3, Math.min(8, length))] ?? WORDS_BY_LENGTH[5];
}
