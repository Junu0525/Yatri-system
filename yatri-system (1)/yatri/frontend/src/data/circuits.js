
const CONTACTS = { control: "+977-1-4471036", police: "1144 (Toll Free)" };
const INCLUDES = "Includes Temple Entry Fees and all accommodation.";

export const circuitDetails = {
  muktinath: {
    id: "muktinath", siteId: "muktinath", name: "Muktinath Temple Tour Package", image: "/images/muktinath.jpg",
    price: "NPR 48,000 / $980 USD", groupSize: "1-16", altitude: "3,810 m", altitudeNote: "Muktinath Temple region",
    difficulty: "Easy-Moderate", difficultyNote: "Suitable for pilgrims", days: 6, nights: 5, transport: "Flight",
    heading: "Discover the sacred Land of Muktinath",
    intro: [
      "Muktinath Temple, located in the beautiful Mustang region of Nepal, is one of the most sacred pilgrimage destinations for both Hindus and Buddhists. Situated at an altitude of approximately 3,800 meters, this holy site is surrounded by breathtaking Himalayan landscapes and holds deep spiritual significance.",
      "The Muktinath Tour Package offers a memorable 6-day journey through some of Nepal's most beautiful destinations, including Kathmandu, Pokhara, Jomsom, and Muktinath. Visitors can experience the spiritual atmosphere of the temple, take a holy bath under the 108 water spouts, and visit the eternal flame at Jwala Mai Temple.",
      "Along the way, travelers can enjoy scenic flights, traditional Himalayan villages, mountain views, and the unique cultural heritage of the Mustang region. This journey combines spirituality, nature, culture, and adventure into one unforgettable experience.",
    ],
    highlights: [
      { t: "108 Holy Water Spouts", d: "Experience the sacred ritual of bathing beneath the 108 water spouts." },
      { t: "Jwala Mai Temple", d: "Witness the sacred eternal flame, an important spiritual attraction." },
      { t: "Scenic Himalayan Journey", d: "Enjoy beautiful mountains and landscapes through Jomsom." },
    ],
    gallery: [{ src: "/images/muktinath-spouts.jpg", caption: "108 Holy Water Spouts" }, { src: "/images/muktinath-gompa.jpg", caption: "Mharme-Lhakhang-Gompa" }],
    places: ["Muktinath Temple", "Pashupatinath Temple", "Pokhara", "Jomsom"],
    stops: ["Kathmandu", "Pokhara", "Jomsom", "Muktinath"],
    itinerary: [
      { title: "Arrival in Kathmandu and evening visit to Pashupatinath Temple", desc: "Arrive in Kathmandu, meet your tour guide and visit the sacred Pashupatinath Temple for daily aarti." },
      { title: "Flight to Pokhara & Sightseeing", desc: "Travel to Pokhara and enjoy the beautiful city surrounded by the Annapurna mountain range. Explore the lakeside area and enjoy the peaceful atmosphere." },
      { title: "Flight to Jomsom & Visit to Muktinath Temple", desc: "Take a scenic flight to Jomsom, followed by a journey to the sacred Muktinath Temple. Then, explore the 108 water spouts and Jwala Mai Temple." },
      { title: "Return to Pokhara", desc: "Travel back to Pokhara and enjoy the scenic landscapes of the Mustang region. Spend the rest of the day relaxing and exploring the city." },
      { title: "Return to Kathmandu & Sightseeing", desc: "Travel back to Kathmandu and enjoy sightseeing or free time to explore the cultural attractions of the capital." },
      { title: "Departure", desc: "Enjoy breakfast at the hotel before transferring to the airport for your departure." },
    ],
    bestTime: "Mar - May, Sep - Nov", startPoint: "Kathmandu", tourType: "Pilgrimage & Culture",
  },

  lumbini: {
    id: "lumbini", siteId: "maya-devi", name: "Lumbini Tour Package", image: "/images/lumbini.jpg",
    price: "NPR 48,000 / $980 USD", groupSize: "1-16", altitude: "74 m", altitudeNote: "Lumbini, Rupandehi",
    difficulty: "Easy", difficultyNote: "Suitable for all ages", days: 5, nights: 4, transport: "Flight",
    heading: "Walk the birthplace of the Buddha",
    intro: [
      "Lumbini, in the Rupandehi district of Nepal, is the birthplace of Lord Gautama Buddha and a UNESCO World Heritage Site. Pilgrims from every Buddhist tradition come to walk the same ground where the Buddha was born.",
      "This 5-day package begins with heritage sightseeing in Kathmandu, then flies to Lumbini for the Maya Devi Temple, the Ashoka Pillar and the international monastic zone, with time for quiet meditation in the sacred garden.",
    ],
    highlights: [
      { t: "Maya Devi Temple", d: "Stand at the marker stone that honours the Buddha's birth." },
      { t: "Ashoka Pillar", d: "See the pillar raised by Emperor Ashoka that records the birthplace." },
      { t: "Monastic Zone", d: "Visit monasteries built by Buddhist communities from around the world." },
    ],
    gallery: [{ src: "/images/lumbini.jpg", caption: "Maya Devi Temple, Lumbini" }],
    places: ["Maya Devi Temple", "Ashoka Pillar", "Monastic Zone", "Kathmandu"],
    stops: ["Kathmandu", "Lumbini"],
    itinerary: [
      { title: "Kathmandu arrival & heritage sightseeing", desc: "Arrive in Kathmandu, meet your guide and explore the old city's temples and stupas." },
      { title: "Fly to Lumbini, Maya Devi Temple & Sacred Garden", desc: "Fly to Bhairahawa and drive to Lumbini. Visit the Maya Devi Temple, the marker stone and the Puskarini pond." },
      { title: "Ashoka Pillar & Monastic Zone", desc: "Visit the Ashoka Pillar, then spend the day among the monasteries of the international monastic zone." },
      { title: "Meditation & nearby heritage sites", desc: "Join a morning meditation session, then visit nearby heritage sites linked to the Buddha's early life." },
      { title: "Departure via Tribhuvan Airport", desc: "Return to Kathmandu after breakfast and transfer to the airport for your onward journey." },
    ],
    bestTime: "Oct - Mar", startPoint: "Kathmandu", tourType: "Buddhist Pilgrimage",
  },

  janakpur: {
    id: "janakpur", siteId: "janakpur", name: "Janakpur Tour Package", image: "/images/janaki.jpg",
    price: "NPR 48,000 / $980 USD", groupSize: "1-12", altitude: "74 m", altitudeNote: "Janakpur, Madhesh",
    difficulty: "Easy", difficultyNote: "Suitable for all ages", days: 3, nights: 2, transport: "Flight",
    heading: "Visit the ancient capital of Mithila",
    intro: [
      "Janakpur, the ancient capital of Mithila, is where devotees honour Goddess Sita and Lord Ram. The white-marble Janaki Mandir is the heart of the city.",
      "This 3-day tour covers the Janaki Mandir and its evening aarti, the Vivah Mandap where the divine wedding is believed to have taken place, the holy ponds and Mithila art.",
    ],
    highlights: [
      { t: "Janaki Mandir", d: "Darshan at the white-marble temple dedicated to Goddess Sita." },
      { t: "Vivah Mandap", d: "The site believed to be where Sita and Ram were married." },
      { t: "Holy Ponds & Mithila Art", d: "Visit Dhanush Sagar and Ganga Sagar and see Mithila paintings." },
    ],
    gallery: [{ src: "/images/janaki.jpg", caption: "Janaki Mandir" }],
    places: ["Janaki Mandir", "Vivah Mandap", "Dhanush Sagar", "Ram Mandir"],
    stops: ["Kathmandu", "Janakpur"],
    itinerary: [
      { title: "Kathmandu arrival, fly to Janakpur & Janaki Mandir darshan", desc: "Fly to Janakpur and visit the Janaki Mandir for darshan and the evening aarti." },
      { title: "Vivah Mandap, holy ponds & museum", desc: "Visit the Vivah Mandap, Dhanush Sagar and Ganga Sagar, the museum, and attend the evening aarti." },
      { title: "Ram Mandir visit & flight to Kathmandu", desc: "Morning visit to the Ram Mandir, then fly back to Kathmandu for your departure." },
    ],
    bestTime: "Oct - Mar", startPoint: "Kathmandu", tourType: "Hindu Pilgrimage",
  },

  "kathmandu-valley": {
    id: "kathmandu-valley", siteId: "pashupatinath", name: "Kathmandu Tour Package", image: "/images/boudhanath.jpg",
    price: "NPR 34,000 / $200 USD", groupSize: "1-12", altitude: "1,550 m", altitudeNote: "Kathmandu Valley",
    difficulty: "Easy", difficultyNote: "Suitable for all ages", days: 3, nights: 2, transport: "Private vehicle",
    heading: "Where Hindu and Buddhist traditions share the same streets",
    intro: [
      "Kathmandu Valley is where Hindu and Buddhist traditions share the same streets. Begin with the evening aarti at Pashupatinath, then visit the great stupas of Boudhanath and Swayambhunath and the reclining Vishnu at Budhanilkantha.",
      "End among the old Newar temples of Patan, Bhaktapur and Changu Narayan. All routes are short drives, so it is an easy trip for families and senior pilgrims.",
    ],
    highlights: [
      { t: "Pashupatinath Aarti", d: "Attend the evening aarti on the banks of the Bagmati." },
      { t: "Boudhanath & Swayambhunath", d: "Walk the kora around two of the world's great stupas." },
      { t: "Newar Heritage Towns", d: "Explore the temples and squares of Patan and Bhaktapur." },
    ],
    gallery: [{ src: "/images/pashupatinath.jpg", caption: "Pashupatinath Temple" }, { src: "/images/boudhanath.jpg", caption: "Boudhanath Stupa" }],
    places: ["Pashupatinath Temple", "Boudhanath Stupa", "Swayambhunath", "Patan & Bhaktapur"],
    stops: ["Pashupatinath", "Boudhanath", "Swayambhunath", "Patan", "Bhaktapur"],
    itinerary: [
      { title: "Arrival, Pashupatinath darshan & evening aarti", desc: "Arrive in Kathmandu, meet your guide and visit Pashupatinath for darshan and the evening aarti." },
      { title: "Boudhanath, Swayambhunath & Budhanilkantha", desc: "Walk the kora at Boudhanath, climb to Swayambhunath and visit the reclining Vishnu at Budhanilkantha." },
      { title: "Patan, Bhaktapur & Changu Narayan, then departure", desc: "Explore the Newar temples of Patan, Bhaktapur and Changu Narayan before your transfer to the airport." },
    ],
    bestTime: "Mar - May, Sep - Nov", startPoint: "Kathmandu", tourType: "Pilgrimage & Culture",
  },

  "manakamana-pokhara": {
    id: "manakamana-pokhara", siteId: "manakamana", name: "Manakamana-Pokhara Tour Package", image: "/images/manakamana.jpg",
    price: "NPR 34,000 / $200 USD", groupSize: "1-12", altitude: "1,600 m", altitudeNote: "Manakamana region",
    difficulty: "Easy", difficultyNote: "Suitable for all ages", days: 3, nights: 2, transport: "Private vehicle",
    heading: "Wishes, lakes and Himalayan sunrises",
    intro: [
      "Begin with a cable car ride up to Manakamana, the temple where devotees come to make wishes to the goddess. Continue to Pokhara for the lakeside temples, the sacred Gupteshwor Mahadev Cave and a Himalayan sunrise from Sarangkot.",
      "It is an easy trip that mixes devotion with mountain scenery, with short travel times and gentle walking.",
    ],
    highlights: [
      { t: "Manakamana Cable Car", d: "Ride up to the hilltop temple and make an offering." },
      { t: "Sarangkot Sunrise", d: "Watch the sun rise over the Annapurna range." },
      { t: "Gupteshwor Mahadev Cave", d: "Visit the sacred cave shrine of Lord Shiva." },
    ],
    gallery: [{ src: "/images/manakamana.jpg", caption: "Manakamana Temple" }],
    places: ["Manakamana Temple", "Bindhyabasini Temple", "Gupteshwor Mahadev Cave", "Phewa Lake"],
    stops: ["Manakamana", "Pokhara", "Sarangkot"],
    itinerary: [
      { title: "Drive to Manakamana, cable car & temple darshan", desc: "Drive to the cable car station, ride up to Manakamana for darshan, then continue to Pokhara." },
      { title: "Sarangkot sunrise, Bindhyabasini & Barahi Temple, Phewa Lake", desc: "Start early for sunrise at Sarangkot, then visit Bindhyabasini and the Barahi Temple on Phewa Lake." },
      { title: "Gupteshwor Mahadev Cave, Peace Pagoda & departure", desc: "Visit the Gupteshwor Mahadev Cave and the World Peace Pagoda before your return journey." },
    ],
    bestTime: "Mar - May, Sep - Nov", startPoint: "Kathmandu", tourType: "Pilgrimage & Scenery",
  },

  "char-dham": {
    id: "char-dham", siteId: "pashupatinath", name: "Char Dham Nepal Package", image: "/images/pashupatinath.jpg",
    price: "NPR 85,000 / $650 USD", groupSize: "1-16", altitude: "3,810 m", altitudeNote: "Highest point: Muktinath",
    difficulty: "Moderate", difficultyNote: "Check altitude with a doctor", days: 7, nights: 6, transport: "Flight",
    heading: "A sacred journey across Nepal",
    intro: [
      "This 7-day package links four major pilgrimage hubs across Nepal: Pashupatinath, Manakamana, Muktinath and Janakpur. It suits pilgrims who want to cover the country's most important Hindu shrines in a single journey.",
      "The route mixes flights and short drives, with rest time in Pokhara before and after the high-altitude visit to Muktinath.",
    ],
    highlights: [
      { t: "Pashupatinath", d: "Darshan and evening aarti on the Bagmati." },
      { t: "Muktinath", d: "Bathe at the 108 water spouts and visit Jwala Mai." },
      { t: "Janaki Mandir", d: "Honour Goddess Sita at the white-marble temple." },
    ],
    gallery: [{ src: "/images/pashupatinath.jpg", caption: "Pashupatinath" }, { src: "/images/muktinath.jpg", caption: "Muktinath" }, { src: "/images/manakamana.jpg", caption: "Manakamana" }, { src: "/images/janaki.jpg", caption: "Janaki Mandir" }],
    places: ["Pashupatinath Temple", "Manakamana Temple", "Muktinath Temple", "Janaki Mandir"],
    stops: ["Kathmandu", "Manakamana", "Pokhara", "Muktinath", "Janakpur"],
    itinerary: [
      { title: "Arrival in Kathmandu & Pashupatinath", desc: "Arrive, meet your guide and attend the evening aarti at Pashupatinath." },
      { title: "Manakamana cable car & drive to Pokhara", desc: "Ride the cable car to Manakamana for darshan, then continue to Pokhara." },
      { title: "Flight to Jomsom & Muktinath darshan", desc: "Fly to Jomsom and visit Muktinath, the 108 water spouts and Jwala Mai Temple." },
      { title: "Return to Pokhara and on to Kathmandu", desc: "Fly back to Pokhara, then continue to Kathmandu for an overnight rest." },
      { title: "Fly to Janakpur & Janaki Mandir", desc: "Fly to Janakpur and visit the Janaki Mandir for darshan." },
      { title: "Vivah Mandap, holy ponds & evening aarti", desc: "Visit the Vivah Mandap, Dhanush Sagar and Ram Mandir, and attend the evening aarti." },
      { title: "Return to Kathmandu & departure", desc: "Fly back to Kathmandu and transfer to the airport for your departure." },
    ],
    bestTime: "Mar - May, Sep - Nov", startPoint: "Kathmandu", tourType: "Pilgrimage & Culture",
  },
};

export const circuitContacts = CONTACTS;
export const circuitIncludes = INCLUDES;
