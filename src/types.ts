export type KnowledgeIndex = 0 | 1 | 2 | 3 | 4 | 5;

export type WordEntry = {
  id: string;
  word: string;
  rank: number;
  translationFr: string;
  example: string;
};

export type WordProgress = {
  knowledgeIndex: KnowledgeIndex;
  lastReviewedAt: string | null;
};

export type ProgressMap = Record<string, WordProgress>;

export type StudiableWord = WordEntry & WordProgress;

export type WeatherKind = 'clear' | 'clouds' | 'rain' | 'snow' | 'fog' | 'storm';

export type DayPart = 'dawn' | 'day' | 'dusk' | 'night';

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

export type Atmosphere = {
  dayPart: DayPart;
  season: Season;
  weather: WeatherKind;
  colors: [string, string, string];
  statusStyle: 'light' | 'dark';
};
