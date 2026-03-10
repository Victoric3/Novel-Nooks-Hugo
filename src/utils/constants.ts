export const GENRES = [
  "Romance",
  "Werewolf",
  "Mafia",
  "System",
  "Fantasy",
  "Urban",
  "YA/TEEN",
  "Paranormal",
  "Mystery/Thriller",
  "Eastern",
  "Games",
  "History",
  "MM Romance",
  "Sci-Fi",
  "War",
  "Other",
] as const;

export const SECTIONS = {
  trending: "Trending",
  newReleases: "New Releases",
  topRated: "Top Rated",
  free: "Free",
  editorPicks: "Editor's Picks",
  topCommented: "Most Discussed",
} as const;

export const COIN_PACKS = [
  { id: "pack_500", coins: 500, price: 500, label: "500 Coins" },
  { id: "pack_1200", coins: 1200, price: 1000, label: "1,200 Coins" },
  { id: "pack_3000", coins: 3000, price: 2000, label: "3,000 Coins" },
  { id: "pack_7000", coins: 7000, price: 4000, label: "7,000 Coins" },
] as const;

export const FREE_CHAPTERS = 5;
export const DEFAULT_PRIZE_PER_CHAPTER = 5;
export const DAILY_VOUCHER_BONUS = 10;
export const SIGNUP_VOUCHER_BONUS = 500;
export const VOUCHERS_PER_COIN = 10;
export const DEFAULT_PHOTO =
  "https://cdn.pixabay.com/photo/2020/06/30/10/23/icon-5355896_150.png";
