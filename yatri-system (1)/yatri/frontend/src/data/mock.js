export const siteList = [
  { id: "pashupatinath", name: "Pashupatinath Temple", location: "Kathmandu, Bagmati", image: "/images/pashupatinath.jpg" },
  { id: "boudhanath", name: "Boudhanath Mahastupa", location: "Kathmandu, Bagmati", image: "/images/boudhanath.jpg" },
  { id: "janakpur", name: "Janaki Mandir", location: "Dhanusha, Madhesh", image: "/images/janaki.jpg" },
  { id: "muktinath", name: "Muktinath Temple", location: "Mustang, Gandaki", image: "/images/muktinath.jpg" },
  { id: "maya-devi", name: "Maya Devi Temple", location: "Rupandehi, Lumbini", image: "/images/lumbini.jpg" },
  { id: "manakamana", name: "Manakamana Temple", location: "Gorkha, Gandaki", image: "/images/manakamana.jpg" },
  { id: "dakshinkali", name: "Dakshinkali Temple", location: "Pharping, Bagmati", image: "/images/Dakshinkali.jpg" },
  { id: "tengboche", name: "Tengboche Gompa", location: "Solukhumbu, Koshi", image: "/images/tengboche.jpg" },
];

export const serviceTypes = ["Puja / Ritual", "Darshan Token", "Guided Visit", "Prasad Seva", "Dharmashala Stay"];


export const GUIDE_FEE = 1500;
export const money = (n) => "NPR " + Number(n).toLocaleString("en-US");
export const siteName = (id) => siteList.find((s) => s.id === id)?.name || id;
