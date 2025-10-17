export interface Question {
  id: number;
  text: string;
  answers: string[];
  category: string;
  required?: boolean; // make optional if not always present
  maxSelections: number;
}

const questions: Question[] = [
  {
    id: 1,
    text: "What age are they?",
    answers: [
      "Teen (13–19)", "20s", "30s", "40s", "50s", "60s", "70s", "80s", "90+"
    ],
    category: "Age",
    required: true,
    maxSelections: 1
  },
  {
    id: 2,
    text: "What is their gender?",
    answers: ["Male", "Female", "Non-binary", "Prefer not to say"],
    category: "Gender",
    required: true,
    maxSelections: 1
  },
  {
    id: 3,
    text: "What is your relationship to them?",
    answers: [ "Child", "Colleague", "Family", "Friend", "Grandchild", "Grandparent", "Parent", "Partner", "Sibling", "Other" ],
    category: "Relationship",
    required: true,
    maxSelections: 1
  },
  {
    id: 4,
    text: "What's the occasion?",
    answers: ["Anniversary", "Birthday", "Christmas", "Fathers Day", "Graduation", "Just Because", "Mothers Day", "Thank You", "Wedding", "Other"],
    category: "Occasion",
    maxSelections: 1
  },
  {
    id: 5,
    text: "Which personality types suit them?",
    answers: ["Adventurous", "Ambitious", "Creative", "Funny", "Homebody", "Organised", "Outdoorsy", "Outgoing", "Practical", "Relaxed", "Sentimental", "Stylish"],
    category: "Personality",
    maxSelections: 2
  },
  {
    id: 6,
    text: "Would they like any of these fashion items?",
    answers: ["Clothing", "Footwear", "Handbags", "Hats", "Jewellery", "Purses", "Scarves", "Sunglasses", "Wallets"],
    category: "Fashion",
    maxSelections: 3
  },
  {
    id: 7,
    text: "Do they enjoy any outdoor activites?",
    answers: ["Camping", "Cycling", "Fishing", "Gardening", "Golf", "Hiking", "Running", "Stargazing", "Surfing", "Swimming", "Tennis", "Walking"],
    category: "Outdoor",
    maxSelections: 3
  },
  {
    id: 8,
    text: "Do they have any creative interests?",
    answers: ["Baking", "Calligraphy", "Candle Making", "Cooking", "DIY", "Drawing", "Knitting", "Lego", "Painting", "Photography", "Sewing"], // add music?
    category: "Creative",
    maxSelections: 3
  },
  {
    id: 9,
    text: "Are they a fan of these movies or directors?",
    answers: ["Alice in Wonderland", "American Psycho", "Bridget Jones", "Bridesmaids", "Christopher Nolan", 
              "Die Hard", "Erin Brockovich", "Forrest Gump", "Frozen", "Gladiator", "Goodfellas", "Greta Gerwig", 
              "Harry Potter", "Indiana Jones", "Jaws", "Jurassic Park", "Legally Blonde", "Lord of the Rings", "Love Actually", 
              "Mamma Mia", "Marvel", "Mean Girls", "Notting Hill", "Pulp Fiction", "Pretty Woman", 
              "Quentin Tarantino", "Star Wars", "The Godfather", "The Hunger Games", "The Lion King", "The Matrix", 
              "The Notebook", "The Titanic", "The Wizard of Oz", "Twilight", "Wes Anderson"],
    category: "Movies",
    maxSelections: 3
  },
  {
    id: 10,
    text: "Are they a fan of these TV shows?",
    answers: ["Black Mirror", "Breaking Bad", "Bridgerton", "Brooklyn 99", "Buffy", 
              "Charmed", "Dark", "Derry Girls", "Desperate Housewives", "Dexter", 
              "Family Guy", "Fargo", "Father Ted", "Fleabag", "Friends", "Game of Thrones", "Gilmore Girls", "Grey's Anatomy", 
              "It's Always Sunny", "Loki", "Mad Men", "New Girl", "Parks & Rec", "Peaky Blinders", 
              "Rick & Morty", "Severance", "Sex & The City", "South Park", "Stranger Things", "Supernatural", 
              "The Bear", "The Boys", "The Inbetweeners", "The Mandalorian", "The Office (US)", "The Simpsons", 
              "The Sopranos", "The Vampire Diaries", "The Wire", "True Detective", "Vikings"],
    category: "TV Shows",
    maxSelections: 3
  },
  {
    id: 11,
    text: "Are they a fan of these musicians or bands?",
    answers: ["ABBA", "AC/DC", "Aretha Franklin", "Arctic Monkeys", 
              "BB King", "Beyonce", "Billie Eilish", "Billy Joel", "Bob Dylan", "Bruce Springsteen", 
              "Chappell Roan", "Coldplay", "Daft Punk", "David Bowie", "Diana Ross", "Dire Straits", "Dolly Parton", "Dua Lipa", 
              "Ed Sheeran", "Eminem", "Elvis", "Fontaines D.C.", "Foo Fighters", "Frank Sinatra", 
              "Hozier", "Jimi Hendrix", "Johnny Cash", "Kanye West", "Kneecap", "Lady Gaga", "Led Zeppelin", 
              "Madonna", "Nina Simone", "New Order", "Nirvana", "Oasis", "Paul Simon", "Pink Floyd", "Post Malone", "Prince", 
              "RHCP", "Rihanna", "Sabrina Carpenter", "Shania Twain", "Taylor Swift", "Tame Impala", 
              "The Beatles", "The Dubliners", "The Rolling Stones", "The Spice Girls", "The Weeknd", 
              "Whitney Houston", "Zach Bryan"],
    category: "Music artists",
    maxSelections: 3
  },
  {
    id: 12,
    text: "Do they play any of these video games?",
    answers: ["Call of Duty", "Fallout", "Grand Theft Auto", "Harry Potter", 
              "League of Legends", "Lord of the Rings", "Marvel", "Minecraft", 
              "Pokemon", "Skyrim", "Star Wars", "Super Mario"],
    category: "Games",
    maxSelections: 3
  },
  {
    id: 13,
    text: "Do they enjoy self-care routines?",
    answers: ["Fragrance", "Grooming/Beard Care", "Haircare", "Long baths", "Makeup", "Skincare"],
    category: "Self-care",
    maxSelections: 3
  },
  {
    id: 14,
    text: "Would they like tech or gaming gifts?",
    answers: ["Audio Tech", "Console Gaming", "Laptops", "PC Gaming", "Projectors", 
              "Retro Arcade Games", "Smart Home Gadgets", "Smartphones", "Streaming Devices", 
              "Tablets & eReaders", "Tech Accessories", "e-bike/e-scooter"],
    category: "Tech/Gaming",
    maxSelections: 3
  },
  {
    id: 15,
    text: "What entertains them?",
    answers: ["Board Games", "Card games", "Lego", "Music", "Puzzles", "Reading", "Tarot/Astrology", "TV & Movies"],
    category: "Entertainment",
    maxSelections: 3
  },
  {
    id: 16,
    text: "Would they like any home comforts?",
    answers: ["Art Prints", "Candles", "Cushions", "Lights", "Plants", "Pottery", "Rugs", "Scents", "Throws"],
    category: "Comfort",
    maxSelections: 3
  },
  {
    id: 17,
    text: "Are they passionate about health & fitness?",
    answers: ["Cold Therapy", "Gym", "Heat Therapy", "Home Workouts", "Martial Arts", "Meal Prep", "Pilates", "Weightlifting", "Yoga"],
    category: "Fitness",
    maxSelections: 3
  },
  {
    id: 18,
    text: "Do they like any of these beverages?",
    answers: ["Beer", "Coffee", "Gin", "Tea", "Tea & Coffee", "Whiskey", "Wine"],
    category: "Beverage",
    maxSelections: 3
  },
  {
    id: 19,
    text: "Do they struggle with these problems?",
    answers: ["Difficulty relaxing", "Feeling stressed", "Feeling too cold", "Feeling too hot", 
              "Low energy", "Rain", "Screen time", "Staying focused", "Staying organised", "Trouble sleeping"],
    category: "Problems",
    maxSelections: 3
  },
  {
    id: 20,
    text: "Do they have pets?",
    answers: ["Yes — cat(s)", "Yes — dog(s)", "Yes — other pets", "No"],
    category: "Pets",
    maxSelections: 1
  },
  {
    id: 21,
    text: "What do they care most about?",
    answers: ["Adventure", "Animal Welfare", "Comfort & Relaxation", "Creativity", 
              "Fun & Playfulness", "Health & well-being", "Style & Aesthetics", "Sustainability"],
    category: "Passion",
    maxSelections: 1
  },
];

export default questions;
