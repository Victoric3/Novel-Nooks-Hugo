/**
 * Seed script to populate 50+ novels for showcasing the platform.
 *
 * Usage:
 *   npx tsx scripts/seed-stories.ts
 *
 * Requires MONGODB_URI in .env.local
 */

import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });

const MONGODB_URI = process.env.MONGODB_URI!;
if (!MONGODB_URI) {
  console.error("MONGODB_URI not found in .env.local");
  process.exit(1);
}

// Inline Story schema to avoid Next.js module issues
const StorySchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    slug: String,
    title: { type: String, required: true, unique: true },
    content: { type: [String], required: true },
    contentTitles: { type: [String], default: [] },
    contentCount: { type: Number, default: 0 },
    tags: { type: [String], default: ["system"] },
    labels: { type: [String], default: ["system"] },
    summary: { type: String, required: true },
    image: { type: String, default: "default.jpg" },
    readTime: { type: [Number], default: [0] },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    likeCount: { type: Number, default: 0 },
    comments: [{ type: mongoose.Schema.Types.ObjectId, ref: "Comment" }],
    commentCount: { type: Number, default: 0 },
    ratings: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, rating: { type: Number, min: 1, max: 5 } }],
    averageRating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    free: { type: Boolean, default: false },
    prizePerChapter: { type: Number, default: 5 },
    completed: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

StorySchema.pre("save", function () {
  if (this.isModified("title")) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[*+~.()'"!:@/?]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  }
});

const Story = mongoose.models.Story || mongoose.model("Story", StorySchema);

// Cover images from free sources (placeholder covers)
const coverImages = [
  "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1478098711619-5ab0b478d6e6?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=400&h=600&fit=crop",
];

function genChapter(title: string, chapterNum: number): string {
  const paragraphs = [
    `The morning light filtered through the curtains as ${title.split(" ")[0]} began a new day. There was something different about the air — a crispness that hinted at change.`,
    `"I never expected things to turn out this way," she whispered, her fingers tracing the edge of the old manuscript. The words had been written centuries ago, yet they felt as fresh as yesterday's rain.`,
    `He walked through the marketplace, the sounds of merchants calling out their wares filling his ears. The scent of spices mixed with the tang of salt from the nearby sea. Every corner held a memory.`,
    `The forest grew darker as they ventured deeper. Ancient trees formed a canopy so thick that only slivers of moonlight pierced through. Somewhere in the distance, a wolf howled.`,
    `"You don't understand," Marcus said, his voice barely above a whisper. "The prophecy wasn't about saving the world. It was about choosing which world to save."`,
    `She opened the letter with trembling hands. The ink was faded but the message was clear: everything she thought she knew about her family was a lie.`,
    `The city gleamed under neon lights, a maze of towering buildings and narrow alleyways where secrets were traded like currency. In this world, information was power.`,
    `Thunder rumbled across the valley as the two armies faced each other. Thousands of soldiers, each carrying the weight of their kingdom's hopes and fears.`,
    `The laboratory hummed with energy as Dr. Chen reviewed the results for the third time. The data was undeniable — they had succeeded where everyone said it was impossible.`,
    `Love, she realized, wasn't the grand gestures. It was the quiet moments: a shared cup of coffee, a knowing glance, the warmth of a hand reaching for yours in the dark.`,
    `The ship creaked as it cut through the waves. Captain Elara stood at the helm, her eyes fixed on the horizon where storm clouds gathered like an angry mob.`,
    `In the underground chamber, the artifact began to glow. Its light revealed inscriptions on the walls that hadn't been seen for a thousand years.`,
  ];

  const count = 8 + Math.floor(Math.random() * 6);
  const selected: string[] = [];
  for (let i = 0; i < count; i++) {
    selected.push(paragraphs[Math.floor(Math.random() * paragraphs.length)]);
  }
  return `Chapter ${chapterNum} begins here.\n\n${selected.join("\n\n")}\n\nThe chapter drew to a close, but the story was far from over.`;
}

const novels = [
  // Romance (8)
  { title: "The Last Love Letter", tags: ["Romance"], summary: "When Emma discovers a hidden love letter in her grandmother's attic, she embarks on a journey to find the man who wrote it — only to discover that some love stories transcend time itself.", free: true, isFeatured: true },
  { title: "Whispers in the Rain", tags: ["Romance"], summary: "Two strangers meet under a shared umbrella during a downpour in Paris. What begins as a chance encounter becomes a passionate romance that challenges everything they thought they wanted.", free: false },
  { title: "Between Two Hearts", tags: ["Romance", "Urban"], summary: "A successful CEO and a street artist from opposite worlds find their lives intertwining in unexpected ways when they become neighbors in a quirky Brooklyn apartment building.", free: true },
  { title: "The Promise We Kept", tags: ["Romance"], summary: "After ten years apart, childhood sweethearts reunite at a mutual friend's wedding. Old feelings resurface, but both carry secrets that could destroy their second chance at love.", free: false },
  { title: "Starlit Confessions", tags: ["Romance", "YA/TEEN"], summary: "On a remote island astronomy camp, two rival students must work together on a project that could win them both a scholarship. But the real discovery isn't in the stars — it's in each other.", free: true },
  { title: "Dancing with Shadows", tags: ["Romance", "Paranormal"], summary: "A ballet dancer discovers she can communicate with ghosts through her performances. When a handsome spirit from the 1920s appears, she must choose between the living and the dead.", free: false },
  { title: "Love in Binary", tags: ["Romance", "Sci-Fi"], summary: "In a world where AI matchmaking is mandatory, two people who were matched with others keep running into each other. Is it coincidence, or is the algorithm hiding something?", free: false, isFeatured: true },
  { title: "The Florist Next Door", tags: ["Romance", "Urban"], summary: "Maya runs a struggling flower shop next to a thriving tattoo parlor. When the tattoo artist starts ordering flowers daily, she suspects he might be trying to put her out of business — or win her heart.", free: true },

  // Fantasy (8)
  { title: "Throne of Embers", tags: ["Fantasy"], summary: "When the fire kingdom's heir discovers she has ice powers, she must hide her true nature or face execution. But a brewing war between the elemental kingdoms forces her to make an impossible choice.", free: false, isFeatured: true },
  { title: "The Mapmaker's Apprentice", tags: ["Fantasy"], summary: "In a world where maps literally shape reality, young cartographer Liam discovers his drawings come to life. When someone starts erasing cities from the Master Map, he must find them before the world unravels.", free: true },
  { title: "Song of the Forgotten", tags: ["Fantasy", "Eastern"], summary: "A deaf musician discovers she can hear the songs of ancient spirits trapped between worlds. Each melody she learns brings her closer to the truth about her family's cursed bloodline.", free: false },
  { title: "The Iron Covenant", tags: ["Fantasy", "War"], summary: "Seven kingdoms bound by an ancient treaty must unite when an eighth kingdom rises from the sea. But old grudges run deep, and the real enemy might already be sitting at the council table.", free: false },
  { title: "Weavers of Starlight", tags: ["Fantasy"], summary: "In a city where magic is woven from starlight, a young seamstress discovers she can weave spells into fabric. Her creations attract dangerous attention from both the crown and the underground.", free: true, isFeatured: true },
  { title: "The Last Dragonheart", tags: ["Fantasy"], summary: "After centuries of dormancy, the last dragon egg hatches — bonding with an orphan who knows nothing of magic. Together they must prevent an ancient evil from returning.", free: false },
  { title: "Mirrors of Elsewhere", tags: ["Fantasy", "Paranormal"], summary: "Every mirror in the kingdom has begun showing a different reality. Scholar Aria discovers these aren't reflections but windows to parallel worlds — and something is crossing over.", free: false },
  { title: "The Gilded Cage", tags: ["Fantasy", "Romance"], summary: "A princess trapped in an enchanted palace discovers that her captor, a cursed sorcerer, is as much a prisoner as she is. Together, they must break the spell before the palace consumes them both.", free: true },

  // Werewolf (6)
  { title: "Moonbound Rebel", tags: ["Werewolf", "Romance"], summary: "Rejected by her pack for being wolfless, Kira discovers her true power under the blood moon. Now every alpha in the territory wants her — but she answers to no one.", free: false, isFeatured: true },
  { title: "Alpha's Redemption", tags: ["Werewolf"], summary: "The most feared alpha in the Northern territories has 30 days to find his mate or lose his pack. The catch? His fated mate is the daughter of his greatest enemy.", free: true },
  { title: "Pack of Shadows", tags: ["Werewolf", "Mystery/Thriller"], summary: "When pack members start disappearing during the full moon, a young wolf must uncover the truth. The investigation leads her to a terrifying secret buried in the pack's founding.", free: false },
  { title: "The Rogue's Mate", tags: ["Werewolf", "Romance"], summary: "A rogue wolf with a bounty on his head finds refuge in a human town. When he discovers his mate is the town's sheriff, keeping his secret becomes impossible.", free: false },
  { title: "Bloodline Prophecy", tags: ["Werewolf", "Fantasy"], summary: "Born of two rival bloodlines, a half-breed wolf is prophesied to either unite the packs or destroy them all. As war looms, she must choose which part of her heritage to embrace.", free: true },
  { title: "Howl of the Forgotten", tags: ["Werewolf"], summary: "An ancient wolf awakens after a thousand-year slumber to find the world completely changed. Werewolves hide in plain sight, and a new threat is hunting them to extinction.", free: false },

  // Mafia (5)
  { title: "Empire of Lies", tags: ["Mafia", "Romance"], summary: "The daughter of a rival family is offered as a peace treaty bride to the most ruthless don in the city. But she's not the obedient wife he expected — she has plans of her own.", free: false, isFeatured: true },
  { title: "Crimson Loyalty", tags: ["Mafia"], summary: "When the underboss discovers his boss ordered the hit on his family, he must navigate a web of loyalty, revenge, and survival in the most dangerous organization in the world.", free: false },
  { title: "The Don's Daughter", tags: ["Mafia", "Romance"], summary: "She was raised to be a weapon. He was hired to protect her. When their worlds collide, the rules of the underworld don't seem to apply anymore.", free: true },
  { title: "Shattered Oaths", tags: ["Mafia", "Mystery/Thriller"], summary: "A detective goes undercover in one of the most powerful crime families. But the deeper she goes, the more she realizes the line between justice and corruption is thinner than she thought.", free: false },
  { title: "Blood and Honor", tags: ["Mafia", "War"], summary: "Three brothers inherit their father's criminal empire and immediately disagree on its future. As external enemies close in, their internal war threatens to destroy everything.", free: false },

  // System/LitRPG (5)
  { title: "System Override", tags: ["System", "Sci-Fi"], summary: "When the world suddenly gains a game-like system, most people celebrate their new powers. But programmer Jake notices glitches that suggest the system isn't a gift — it's a cage.", free: true, isFeatured: true },
  { title: "Dungeon Architect", tags: ["System", "Fantasy"], summary: "Instead of being a hero, Alex is assigned the role of Dungeon Creator. While others raid dungeons, he builds them — and discovers his role might be the most powerful of all.", free: false },
  { title: "Level Zero Hero", tags: ["System", "Fantasy"], summary: "Everyone in the world has a level. Everyone except Jin, who's permanently stuck at Level 0. But in a world obsessed with power, being overlooked is its own kind of advantage.", free: true },
  { title: "The Glitch Hunter", tags: ["System", "Sci-Fi"], summary: "In a fully gamified society, some people exploit system bugs. As a Glitch Hunter, Maya tracks them down. Her latest case leads to a glitch that could crash reality itself.", free: false },
  { title: "Respawn Point", tags: ["System", "Games"], summary: "After dying in a mysterious accident, Kai wakes up at his 'save point' — three months in the past. Now he must figure out why the system chose him and what catastrophe he needs to prevent.", free: false },

  // Mystery/Thriller (5)
  { title: "The Silent Witness", tags: ["Mystery/Thriller"], summary: "A mute woman witnesses a murder in her apartment building. Unable to call for help and knowing the killer lives among them, she must find a way to expose the truth before she becomes the next victim.", free: false, isFeatured: true },
  { title: "Gone by Midnight", tags: ["Mystery/Thriller"], summary: "Every year on the same date, someone disappears from the small town of Millbrook. Detective Sarah Chen has three days to break the pattern before the next person vanishes forever.", free: true },
  { title: "The Inheritance Game", tags: ["Mystery/Thriller"], summary: "A billionaire's will reveals a deadly puzzle: five heirs, five locked rooms, and a fortune that goes to the last one standing. But the real game is figuring out why they were chosen.", free: false },
  { title: "Echoes of the Dead", tags: ["Mystery/Thriller", "Paranormal"], summary: "A forensic psychologist discovers she can hear the last thoughts of murder victims. Her gift helps solve cold cases — until she hears a victim's voice that sounds exactly like her own.", free: false },
  { title: "Paper Trail", tags: ["Mystery/Thriller", "Urban"], summary: "An investigative journalist follows a trail of forged documents that leads from a small-town bank to the highest levels of government. The closer she gets, the more dangerous the truth becomes.", free: true },

  // Sci-Fi (4)
  { title: "The Last Terraform", tags: ["Sci-Fi"], summary: "Mars Colony Seven is humanity's last hope. When the terraforming system begins to fail, engineer Zara discovers the planet isn't dead — it's been waiting.", free: false },
  { title: "Neural Link", tags: ["Sci-Fi", "Romance"], summary: "In 2089, people share memories through neural implants. When a technician accidentally receives the memories of a stranger, she becomes entangled in a conspiracy that threatens to rewrite everyone's past.", free: true, isFeatured: true },
  { title: "Void Runners", tags: ["Sci-Fi", "Fantasy"], summary: "A crew of space smugglers discovers an ancient alien artifact that lets them jump between dimensions. But each jump changes one of them in ways they can't reverse.", free: false },
  { title: "The Extinction Protocol", tags: ["Sci-Fi", "War"], summary: "When AI predictions show humanity will go extinct in 50 years, world leaders activate a desperate plan. But the AI's solution involves sacrifices no one is prepared to make.", free: false },

  // Eastern (3)
  { title: "Jade Immortal", tags: ["Eastern", "Fantasy"], summary: "A failed cultivator accidentally absorbs a divine jade fragment, granting him power beyond imagination. But the heavenly realm wants it back, and they're sending their strongest warriors.", free: true },
  { title: "Path of the Sword Saint", tags: ["Eastern", "War"], summary: "After her clan is destroyed, a young swordswoman embarks on a journey to master the nine forbidden sword arts. Each technique demands a sacrifice — and the final art requires everything.", free: false, isFeatured: true },
  { title: "The Celestial Alchemist", tags: ["Eastern", "System"], summary: "In a world where cultivation determines everything, a talentless alchemist discovers she can brew pills that break the natural order. Her creations attract the attention of both sects and demons.", free: false },

  // Paranormal (3)
  { title: "Haunted Hearts Hotel", tags: ["Paranormal", "Romance"], summary: "Inheriting a haunted hotel wasn't in the plan. Neither was falling for the ghost who's been haunting room 307 for a century. But some connections defy the boundaries of life and death.", free: true },
  { title: "The Medium's Burden", tags: ["Paranormal", "Mystery/Thriller"], summary: "A skeptic-turned-medium discovers that the spirits asking for help aren't just lost souls — they're murder victims, and their killer is still alive and hunting for new prey.", free: false },
  { title: "Veil Between Worlds", tags: ["Paranormal", "Fantasy"], summary: "On her 18th birthday, Iris begins seeing creatures that exist in the gap between the living and the dead. Her new sight reveals an ancient war that's about to spill into the human world.", free: false },

  // Urban/Contemporary (3)
  { title: "Concrete Jungle Kings", tags: ["Urban"], summary: "Three friends from the Bronx navigate the cutthroat world of the music industry. When fame comes knocking, they discover success can be more dangerous than the streets they came from.", free: true },
  { title: "The Art of Falling", tags: ["Urban", "Romance"], summary: "A competitive rock climber with a fear of failure meets a free-spirited parkour artist who teaches her that sometimes the most beautiful moves come from letting go.", free: false },
  { title: "Neon Nights", tags: ["Urban", "Mystery/Thriller"], summary: "In Tokyo's neon-lit underground, a street racer gets caught up in a yakuza power struggle. The only way out is to win an impossible race through the city's most dangerous roads.", free: false, isFeatured: true },

  // History (2)
  { title: "The Cartographer's Secret", tags: ["History", "Mystery/Thriller"], summary: "1492. A cartographer discovers that the maps guiding Columbus's voyage contain hidden messages. Following them leads to a conspiracy that could change the course of exploration forever.", free: false },
  { title: "Letters from the Trenches", tags: ["History", "War", "Romance"], summary: "Based on discovered letters, this is the story of a WWI soldier and the nurse who saved his life. Their love blooms amid the horror of war, defying the odds of survival.", free: true },

  // MM Romance (2)
  { title: "The Barista and the Boxer", tags: ["MM Romance", "Urban"], summary: "A quiet barista with a passion for latte art catches the eye of a retired boxer who's just moved to town. Their slow-burn romance unfolds over shared coffee and gentle conversations.", free: true },
  { title: "Rivals to Lovers", tags: ["MM Romance", "Fantasy"], summary: "Two competing mages at the Royal Academy despise each other — until a joint assignment forces them together. Somewhere between spell practice and heated arguments, something unexpected blooms.", free: false },

  // Games (2)
  { title: "Game Master's Gambit", tags: ["Games", "System"], summary: "The world's top VR game developer gets trapped inside his own creation. To escape, he must beat the game — but the NPCs have evolved beyond their programming, and they don't want him to leave.", free: false, isFeatured: true },
  { title: "Critical Hit", tags: ["Games", "Romance"], summary: "Two rival esports players are forced onto the same team for the world championship. They can barely stand each other online, but in person, the chemistry is undeniable.", free: true },
];

async function seed() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(MONGODB_URI);
  console.log("Connected.");

  // Find or create an author user
  const User = mongoose.models.User || mongoose.model("User", new mongoose.Schema({
    username: String,
    email: String,
    password: String,
    role: String,
    photo: String,
    emailStatus: String,
    vouchers: Number,
    coins: Number,
  }));

  // Try to find an admin user to attribute stories to
  let author = await User.findOne({ role: "admin" });
  if (!author) {
    author = await User.findOne({});
  }

  if (!author) {
    console.error("No users found in the database. Please create a user first.");
    process.exit(1);
  }

  console.log(`Using author: ${author.username} (${author._id})`);

  // Check existing stories to avoid duplicates
  const existingTitles = new Set(
    (await Story.find({}, { title: 1 })).map((s: { title: string }) => s.title)
  );

  let created = 0;
  let skipped = 0;

  for (let i = 0; i < novels.length; i++) {
    const novel = novels[i];

    if (existingTitles.has(novel.title)) {
      console.log(`  Skipping (exists): ${novel.title}`);
      skipped++;
      continue;
    }

    const chapterCount = 5 + Math.floor(Math.random() * 16); // 5-20 chapters
    const content: string[] = [];
    const contentTitles: string[] = [];
    const readTime: number[] = [];

    for (let c = 1; c <= chapterCount; c++) {
      const chapterContent = genChapter(novel.title, c);
      content.push(chapterContent);
      contentTitles.push(`Chapter ${c}: ${getChapterTitle(c)}`);
      readTime.push(Math.ceil(chapterContent.split(/\s+/).length / 200));
    }

    const avgRating = 2.5 + Math.random() * 2.5; // 2.5 - 5.0
    const ratingCount = Math.floor(Math.random() * 200);
    const views = Math.floor(Math.random() * 50000);
    const likeCount = Math.floor(Math.random() * 500);
    const commentCount = Math.floor(Math.random() * 100);

    try {
      await Story.create({
        author: author._id,
        title: novel.title,
        content,
        contentTitles,
        contentCount: chapterCount,
        tags: novel.tags,
        labels: novel.tags,
        summary: novel.summary,
        image: coverImages[i % coverImages.length],
        readTime,
        averageRating: Math.round(avgRating * 10) / 10,
        ratingCount,
        views,
        likeCount,
        commentCount,
        free: novel.free,
        prizePerChapter: novel.free ? 0 : (3 + Math.floor(Math.random() * 8)),
        completed: Math.random() > 0.3, // 70% completed
        isFeatured: novel.isFeatured || false,
      });
      created++;
      console.log(`  Created: ${novel.title} (${chapterCount} chapters)`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`  Failed: ${novel.title} — ${msg}`);
    }
  }

  console.log(`\nDone! Created: ${created}, Skipped: ${skipped}`);
  await mongoose.disconnect();
}

function getChapterTitle(num: number): string {
  const titles = [
    "The Beginning", "An Unexpected Meeting", "Secrets Revealed",
    "Into the Unknown", "Crossing the Line", "The First Trial",
    "Shadows Deepen", "A Dangerous Alliance", "The Turning Point",
    "Beneath the Surface", "The Price of Truth", "Broken Bonds",
    "Rising Storm", "The Hidden Path", "Confrontation",
    "Revelations", "Against All Odds", "The Last Stand",
    "Dawn of Change", "A New Chapter",
  ];
  return titles[(num - 1) % titles.length];
}

seed().catch(console.error);
