import trainer1 from "@/assets/trainer-1.jpg";
import trainer2 from "@/assets/trainer-2.jpg";
import trainer3 from "@/assets/trainer-3.jpg";
import trainer4 from "@/assets/trainer-4.jpg";
import trainer5 from "@/assets/trainer-5.jpg";
import trainer6 from "@/assets/trainer-6.jpg";

export interface TimeSlot {
  id: string;
  date: string;
  time: string;
  available: boolean;
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Trainer {
  id: string;
  name: string;
  photo: string;
  expertise: string[];
  yearsExperience: number;
  certifications: string[];
  rating: number;
  reviewsCount: number;
  shortDescription: string;
  bio: string;
  experienceTimeline: { year: string; event: string }[];
  reviews: Review[];
  availableSlots: TimeSlot[];
}

const generateSlots = (trainerId: string): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const today = new Date();
  for (let d = 0; d < 7; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() + d);
    const dateStr = date.toISOString().split("T")[0];
    const times = ["09:00", "10:30", "13:00", "15:00", "17:30"];
    times.forEach((time, i) => {
      slots.push({
        id: `${trainerId}-${dateStr}-${i}`,
        date: dateStr,
        time,
        available: Math.random() > 0.3,
      });
    });
  }
  return slots;
};

export const trainers: Trainer[] = [
  {
    id: "1",
    name: "Marcus Rivera",
    photo: trainer1,
    expertise: ["Weightlifting", "Strength Training", "Bodybuilding"],
    yearsExperience: 8,
    certifications: ["NASM-CPT", "CSCS", "USA Weightlifting Level 2"],
    rating: 4.9,
    reviewsCount: 142,
    shortDescription: "Elite strength coach specializing in powerlifting and hypertrophy programs. Helped 200+ clients achieve their strength goals.",
    bio: "With over 8 years of experience in strength training, I've dedicated my career to helping athletes and fitness enthusiasts unlock their full potential. My approach combines scientific programming with personalized coaching to deliver results that last. Whether you're preparing for competition or building your foundation, I'll create a program tailored to your unique goals.",
    experienceTimeline: [
      { year: "2016", event: "Started personal training career" },
      { year: "2018", event: "Earned CSCS certification" },
      { year: "2020", event: "Opened private coaching studio" },
      { year: "2023", event: "200+ clients milestone" },
    ],
    reviews: [
      { id: "r1", userName: "Jake M.", rating: 5, comment: "Marcus completely transformed my deadlift form. Added 50lbs to my max in 3 months!", date: "2025-02-15" },
      { id: "r2", userName: "Sarah K.", rating: 5, comment: "Best strength coach I've ever worked with. Very knowledgeable and patient.", date: "2025-01-20" },
      { id: "r3", userName: "Tom B.", rating: 4, comment: "Great programming and always available for questions between sessions.", date: "2024-12-10" },
    ],
    availableSlots: generateSlots("1"),
  },
  {
    id: "2",
    name: "Elena Fischer",
    photo: trainer2,
    expertise: ["Cycling", "Triathlon", "Endurance"],
    yearsExperience: 6,
    certifications: ["ACE-CPT", "USA Cycling Level 2", "Precision Nutrition L1"],
    rating: 4.8,
    reviewsCount: 98,
    shortDescription: "Former professional cyclist turned coach. Specializing in endurance training and race preparation for all levels.",
    bio: "After competing professionally for 5 years, I transitioned to coaching to share my passion for cycling and endurance sports. I believe in building sustainable fitness through smart training periodization. My clients range from beginners to competitive triathletes, and I take pride in meeting each person where they are.",
    experienceTimeline: [
      { year: "2015", event: "Professional cycling career begins" },
      { year: "2019", event: "Transitioned to coaching" },
      { year: "2021", event: "Earned USA Cycling L2 certification" },
      { year: "2024", event: "Coached 15 athletes to podium finishes" },
    ],
    reviews: [
      { id: "r4", userName: "Lisa P.", rating: 5, comment: "Elena helped me complete my first Ironman. Incredible coach!", date: "2025-03-01" },
      { id: "r5", userName: "David R.", rating: 5, comment: "Her training plans are perfectly structured. Huge FTP gains.", date: "2025-02-10" },
    ],
    availableSlots: generateSlots("2"),
  },
  {
    id: "3",
    name: "James Okonkwo",
    photo: trainer3,
    expertise: ["CrossFit", "Functional Training", "Olympic Lifting"],
    yearsExperience: 10,
    certifications: ["CrossFit Level 3", "USAW Sport Performance", "FMS Certified"],
    rating: 4.7,
    reviewsCount: 215,
    shortDescription: "CrossFit Games athlete and coach. Building well-rounded athletes through functional movement and progressive programming.",
    bio: "I've spent a decade in functional fitness, competing at the highest levels and coaching hundreds of athletes. My philosophy is simple: master the fundamentals, then push boundaries. I specialize in helping people move better, get stronger, and build the confidence to tackle any physical challenge.",
    experienceTimeline: [
      { year: "2014", event: "First CrossFit competition" },
      { year: "2016", event: "CrossFit Games qualifier" },
      { year: "2018", event: "Opened affiliate gym" },
      { year: "2022", event: "500+ athletes coached" },
    ],
    reviews: [
      { id: "r6", userName: "Alex W.", rating: 5, comment: "James is the real deal. His programming is next level.", date: "2025-02-28" },
      { id: "r7", userName: "Mia C.", rating: 4, comment: "Great at scaling workouts for all fitness levels.", date: "2025-01-15" },
      { id: "r8", userName: "Chris L.", rating: 5, comment: "Improved my clean & jerk by 30kg under his guidance.", date: "2024-11-20" },
    ],
    availableSlots: generateSlots("3"),
  },
  {
    id: "4",
    name: "Priya Sharma",
    photo: trainer4,
    expertise: ["Yoga", "Pilates", "Flexibility"],
    yearsExperience: 12,
    certifications: ["RYT-500", "PMA Certified Pilates", "Yoga Therapy Certificate"],
    rating: 4.9,
    reviewsCount: 178,
    shortDescription: "Internationally certified yoga therapist combining traditional practices with modern sports science for holistic wellness.",
    bio: "My 12-year journey in yoga and movement therapy has taken me across the world, studying with master teachers in India, Bali, and the US. I integrate traditional yoga philosophy with evidence-based approaches to help clients find balance, reduce injury risk, and enhance performance. Every session is a personalized experience.",
    experienceTimeline: [
      { year: "2012", event: "Completed 200hr teacher training in Rishikesh" },
      { year: "2015", event: "Earned RYT-500 designation" },
      { year: "2018", event: "Yoga Therapy certification" },
      { year: "2023", event: "Featured in Yoga Journal" },
    ],
    reviews: [
      { id: "r9", userName: "Emma S.", rating: 5, comment: "Priya's sessions are transformative. My flexibility and stress levels have improved dramatically.", date: "2025-03-05" },
      { id: "r10", userName: "Nathan K.", rating: 5, comment: "As a runner, her mobility work has been a game-changer for my recovery.", date: "2025-02-20" },
    ],
    availableSlots: generateSlots("4"),
  },
  {
    id: "5",
    name: "Daniel Brooks",
    photo: trainer5,
    expertise: ["Running", "Marathon Training", "Speed Work"],
    yearsExperience: 7,
    certifications: ["RRCA Certified Coach", "USATF Level 2", "ACE Health Coach"],
    rating: 4.6,
    reviewsCount: 89,
    shortDescription: "Distance running specialist who has coached runners from couch-to-5K through ultra-marathon preparation.",
    bio: "Running changed my life, and now I'm on a mission to help others experience the same transformation. With 7 years of coaching and a sub-3-hour marathon personal best, I understand what it takes at every level. My training methodology focuses on building aerobic base, preventing injury, and racing smart.",
    experienceTimeline: [
      { year: "2017", event: "First marathon (3:15)" },
      { year: "2018", event: "RRCA coaching certification" },
      { year: "2020", event: "Sub-3-hour marathon PR" },
      { year: "2024", event: "Coached 50+ marathon finishers" },
    ],
    reviews: [
      { id: "r11", userName: "Rachel F.", rating: 5, comment: "Went from not being able to run a mile to completing a half marathon!", date: "2025-01-30" },
      { id: "r12", userName: "Mike T.", rating: 4, comment: "Solid training plans. Good at adjusting when life gets in the way.", date: "2024-12-15" },
    ],
    availableSlots: generateSlots("5"),
  },
  {
    id: "6",
    name: "Sofia Martinez",
    photo: trainer6,
    expertise: ["Boxing", "HIIT", "Self-Defense"],
    yearsExperience: 5,
    certifications: ["NASM-CPT", "USA Boxing Coach", "First Aid/CPR"],
    rating: 4.8,
    reviewsCount: 124,
    shortDescription: "Former amateur boxer bringing high-energy training sessions that build confidence, strength, and endurance.",
    bio: "Boxing taught me discipline, resilience, and the power of showing up every day. As a coach, I channel that energy into sessions that are challenging, fun, and empowering. Whether you want to learn proper boxing technique, get in the best shape of your life, or learn self-defense, I'll push you to discover what you're truly capable of.",
    experienceTimeline: [
      { year: "2018", event: "Amateur boxing career" },
      { year: "2020", event: "Transitioned to coaching" },
      { year: "2021", event: "NASM certification" },
      { year: "2024", event: "Launched online coaching program" },
    ],
    reviews: [
      { id: "r13", userName: "Jessica H.", rating: 5, comment: "Sofia's classes are addictive! I've never felt stronger or more confident.", date: "2025-03-10" },
      { id: "r14", userName: "Brian P.", rating: 5, comment: "Amazing energy and great at teaching technique. Not just cardio boxing.", date: "2025-02-25" },
      { id: "r15", userName: "Amy L.", rating: 4, comment: "Fun workouts that fly by. Lost 15 lbs in 2 months.", date: "2025-01-05" },
    ],
    availableSlots: generateSlots("6"),
  },
];

export const sportTypes = ["All", "Weightlifting", "Cycling", "CrossFit", "Yoga", "Running", "Boxing", "HIIT", "Pilates", "Triathlon"];
export const experienceLevels = ["All", "1-3 years", "4-7 years", "8+ years"];
export const ratingOptions = ["All", "4.5+", "4.7+", "4.9+"];
