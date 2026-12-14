export const FIRST_NAMES: string[] = [
  "Alex",
  "Priya",
  "Chen",
  "Maria",
  "Mohammed",
  "Yuki",
  "Emma",
  "Liam",
  "Sofia",
  "Noah",
  "Aisha",
  "Wei",
  "Olivia",
  "Ethan",
  "Fatima",
  "Lucas",
  "Isabella",
  "Mason",
  "Amara",
  "James",
  "Mei",
  "Benjamin",
  "Chloe",
  "Omar",
  "Charlotte",
  "Elijah",
  "Zara",
  "Daniel",
  "Nina",
  "Henry",
  "Sara",
  "Leo",
  "Grace",
  "Ibrahim",
  "Lily",
  "Jack",
  "Ava",
  "Samuel",
  "Mia",
  "David",
  "Ella",
  "Ryan",
  "Hannah",
  "Nathan",
  "Zoe",
  "Adam",
  "Ruby",
  "Thomas",
  "Layla",
  "Michael",
];

export const LAST_NAMES: string[] = [
  "Smith",
  "Patel",
  "Zhang",
  "García",
  "Okafor",
  "Johnson",
  "Müller",
  "Kim",
  "Brown",
  "Singh",
  "Wang",
  "Martinez",
  "Nguyen",
  "Anderson",
  "Tanaka",
  "Ali",
  "Thomas",
  "Rodriguez",
  "Lee",
  "Wilson",
  "Sharma",
  "Chen",
  "Moore",
  "Khan",
  "Taylor",
  "Jackson",
  "White",
  "Harris",
  "Martin",
  "Thompson",
  "Gupta",
  "Lopez",
  "Clark",
  "Lewis",
  "Walker",
  "Hall",
  "Allen",
  "Young",
  "King",
  "Wright",
  "Scott",
  "Green",
  "Baker",
  "Adams",
  "Nelson",
  "Hill",
  "Ramirez",
  "Campbell",
  "Mitchell",
  "Roberts",
];

export const CITIES: string[] = [
  "New York",
  "London",
  "Tokyo",
  "Paris",
  "Mumbai",
  "Sydney",
  "Berlin",
  "Toronto",
  "Singapore",
  "Dubai",
  "São Paulo",
  "Cairo",
  "Seoul",
  "Madrid",
  "Rome",
  "Amsterdam",
  "Istanbul",
  "Bangkok",
  "Mexico City",
  "Moscow",
  "Chicago",
  "Los Angeles",
  "San Francisco",
  "Toronto",
  "Vancouver",
  "Melbourne",
  "Auckland",
  "Hong Kong",
  "Shanghai",
  "Rio de Janeiro",
];

export const COUNTRIES: string[] = [
  "United States",
  "United Kingdom",
  "India",
  "Germany",
  "France",
  "Japan",
  "China",
  "Brazil",
  "Canada",
  "Australia",
  "Spain",
  "Italy",
  "Mexico",
  "Russia",
  "South Korea",
  "Netherlands",
  "Turkey",
  "Thailand",
  "Egypt",
  "South Africa",
  "Singapore",
  "United Arab Emirates",
  "Argentina",
  "Poland",
  "Sweden",
  "Norway",
  "Switzerland",
  "New Zealand",
  "Portugal",
  "Greece",
];

export const COMPANIES: string[] = [
  "Acme Corp",
  "Globex",
  "Initech",
  "Umbrella Inc",
  "Stark Industries",
  "Wayne Enterprises",
  "Soylent Corp",
  "Hooli",
  "Pied Piper",
  "Dunder Mifflin",
  "Smith & Co",
  "Patel Holdings",
  "Zhang Technologies",
  "Okafor Group",
  "Mueller GmbH",
  "Tanaka Systems",
  "Garcia & Sons",
  "Nguyen Digital",
  "Anderson Labs",
  "Khan Consulting",
];

export const JOB_TITLES: string[] = [
  "Software Engineer",
  "Product Manager",
  "Data Scientist",
  "UX Designer",
  "DevOps Engineer",
  "Frontend Developer",
  "Backend Developer",
  "QA Engineer",
  "Technical Writer",
  "Systems Administrator",
  "Database Administrator",
  "Security Analyst",
  "Mobile Developer",
  "Machine Learning Engineer",
  "Cloud Architect",
  "Site Reliability Engineer",
  "Engineering Manager",
  "Product Designer",
  "Business Analyst",
  "Scrum Master",
  "Full Stack Developer",
  "Data Engineer",
  "AI Researcher",
  "Solutions Architect",
  "Platform Engineer",
  "QA Lead",
  "Tech Lead",
  "CTO",
  "VP of Engineering",
  "Head of Product",
];

const EMAIL_DOMAINS = ["gmail.com", "example.com", "outlook.com", "yahoo.com", "protonmail.com"];

const PHONE_FORMATS = [
  () =>
    `+1-555-${String(Math.floor(Math.random() * 900) + 100)}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
  () =>
    `+44 20 ${String(Math.floor(Math.random() * 9000) + 1000)} ${String(Math.floor(Math.random() * 9000) + 1000)}`,
  () =>
    `+91 ${String(Math.floor(Math.random() * 90000) + 10000)} ${String(Math.floor(Math.random() * 90000) + 10000)}`,
];

const STREET_NAMES = [
  "Main Street",
  "Oak Avenue",
  "Maple Drive",
  "Cedar Lane",
  "Pine Road",
  "Elm Street",
  "Birch Boulevard",
  "Walnut Way",
  "Willow Court",
  "Spruce Circle",
];

export function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateFirstName(): string {
  return randomItem(FIRST_NAMES);
}

export function generateLastName(): string {
  return randomItem(LAST_NAMES);
}

export function generateFullName(): string {
  return `${generateFirstName()} ${generateLastName()}`;
}

export function generateEmail(): string {
  const first = generateFirstName().toLowerCase();
  const last = generateLastName().toLowerCase();
  const domain = randomItem(EMAIL_DOMAINS);
  return `${first}.${last}@${domain}`;
}

export function generatePhone(): string {
  return randomItem(PHONE_FORMATS)();
}

export function generateAddress(): string {
  const number = Math.floor(Math.random() * 9999) + 1;
  const street = randomItem(STREET_NAMES);
  const apt = Math.floor(Math.random() * 20) + 1;
  const hasApt = Math.random() > 0.5;
  return hasApt
    ? `${number} ${street}, Apt ${apt}${String.fromCharCode(65 + Math.floor(Math.random() * 4))}`
    : `${number} ${street}`;
}

export function generateCity(): string {
  return randomItem(CITIES);
}

export function generateCountry(): string {
  return randomItem(COUNTRIES);
}

export function generateCompany(): string {
  return randomItem(COMPANIES);
}

export function generateJobTitle(): string {
  return randomItem(JOB_TITLES);
}

export function generateUUID(): string {
  return crypto.randomUUID();
}

export function generateDate(): string {
  const now = new Date();
  const past = new Date(now.getTime() - Math.random() * 50 * 365.25 * 86400000);
  const y = past.getFullYear();
  const m = String(past.getMonth() + 1).padStart(2, "0");
  const d = String(past.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function generateNumber(min: number = 1, max: number = 1000000): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
