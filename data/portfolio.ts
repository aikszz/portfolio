// Everything personal lives in this file. Replace the text and point the media
// slots at your own files in /public.
import type {
  Category,
  CollagePhoto,
  MediaSlots,
  NavItem,
  Profile,
  SocialLink,
  TimelineEntry,
} from "@/types";

export const profile: Profile = {
  name: "Jamaica Navarro",
  greeting: "Hello, I'm Jamaica Navarro.",
  headline: "Learning and growing as a student developer.",
  summary:
    "I'm a 4th-year Bachelor of Science in Information Systems student currently looking for an internship in the IT field. I'm eager to apply what I've learned in the classroom, take on real-world challenges, and grow alongside a great team..",
    heroTitle: ["Welcome to", "my portfolio"],
    heroKicker: "Student Developer · Quest for Growth · Lifelong Learner",
  cvUrl: "/resume.pdf",
};

export const media: MediaSlots = {
  brandLogo: "/placeholders/JDN Logo-rb.png", // [BRAND_LOGO]
  heroBackground: "/placeholders/background hero.mp4", // [HERO_BG_IMAGE]
  heroCutout: "/placeholders/me-hero.png", // [HERO_CUTOUT_PNG]
  portraitCutout: "/placeholders/me-cutout.png", // [PORTRAIT_CUTOUT_PNG]
};

export const navItems: NavItem[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "journey", label: "Journey" },
  { id: "portfolio", label: "Portfolio" },
  { id: "contact", label: "Contact" },
];

export const education: TimelineEntry[] = [
  {
    id: "edu-1",
    title: "Degree",
    organization: "Richwell Colleges Inc.",
    period: "2023 – 2027",
    description: "I am currently taking up Bachelor of Science in Information Systems and i am learning new skills that will help me to be a better developer.",
  },
  {
    id: "edu-2",
    title: "Senior High School",
    organization: "Triala National High School",
    period: "2021 – 2023",
    description: "The track (TVL) I took is were i learned my technical skills software/hardware and how it helped me to be a better developer.",
  },
  {
    id: "edu-3",
    title: "Computer Systems Servicing NC II",
    organization: "TESDA",
    period: "2023",
    description: "I took this course to learn more about computer systems and how to troubleshoot them.",
  },
];

export const experience: TimelineEntry[] = [
  {
    id: "exp-1",
    title: "Job Title",
    organization: "Company Name",
    period: "2025 – Present",
    description: "What you own, who it serves, and one result you are proud of.",
  },
  {
    id: "exp-2",
    title: "Intern or Junior Role",
    organization: "Organization Name",
    period: "2024",
    description: "The team you supported and what you shipped.",
  },
  {
    id: "exp-3",
    title: "Freelance or Volunteer",
    organization: "Client or Community",
    period: "2023",
    description: "A short description of the problem and your contribution.",
  },
];

const thumb = (n: number) => `/placeholders/thumb-${n}.svg`; // [THUMBNAIL_IMAGE]

export const categories: Category[] = [
  {
    id: "projects",
    label: "Projects",
    actionLabel: "Preview",
    items: [
      {
        id: "project-1",
        title: "POS System with Online Booking Appointment",
        description: "Web-based Point of Sale System with Online Booking Appointment for a Nail Salon in Plaridel, Bulacan. This project is a web application that allows customers to book appointments online and pay for their services through the system.",
        tags: ["Python", "Django", "Machine Learning", "Postgres",],
        thumbnail: "/projects/gnnbs.png",
        imageAlt: "Screenshot of Name of Project",
        externalUrl: "https://getnailed.vercel.app/",
      },
    ],
  },
  {
    id: "certificates",
    label: "Certificates",
    actionLabel: "View Certificate",
    items: [
      {
        id: "certificate-1",
        title: "Introduction to Cybersecurity",
        description: "Explore the exciting field of cybersecurity and why cybersecurity is a future-proof career.",
        tags: ["Issuer", "2025"],
        thumbnail: "/certificates/IC cert.png",
        imageAlt: "Certificate for Introduction to Cybersecurity",
      },
      {
        id: "certificate-2",
        title: "Networking Basics",
        description: "Start learning the basics of computer networking and discover how networks operate.",
        tags: ["Issuer", "2025"],
        thumbnail: "/certificates/NB cert.png",
        imageAlt: "Certificate for Networking Basics",
      },
      {
        id: "certificate-2",
        title: "Overview of AI",
        description: "Who issued it and what you learned.",
        tags: ["Issuer", "2026"],
        thumbnail: "/certificates/Overview of AI.png",
        imageAlt: "Certificate for Overview of AI",
      },
      {
        id: "certificate-2",
        title: "Search and AI",
        description: "Who issued it and what you learned.",
        tags: ["Issuer", "2026"],
        thumbnail: "/certificates/Search and AI.png",
        imageAlt: "Certificate for Search and AI",
      },
      {
        id: "certificate-2",
        title: "ISO/IEC 20000 IT Service Management",
        description: "See how service requests, incidents and changes fit into an IT service management system, so you can help your team make its service practices more consistent.",
        tags: ["Issuer", "2026"],
        thumbnail: "/certificates/ITsm cert.png",
        imageAlt: "Certificate for ISO/IEC 20000 IT Service Management",
      },
    ],
  },
  {
    id: "awards",
    label: "Awards",
    actionLabel: "View Award",
    items: [
      {
        id: "award-1",
        title: "Hackathon Competition",
        description: "This award was given to us as the 2nd placer in this hackathon competition and for our innovative solution to a real-world problem.",
        tags: ["School", "2026"],
        thumbnail: "/awards/award-1.jpg",
        imageAlt: "Certificate for Name of Award",
      },
    ],
  },
];

/** Set to an empty array to hide the collage strip. */
export const collage: CollagePhoto[] = [
  { id: "photo-1", src: "/gallery/pic1.jpg", alt: "Pinning Ceremony", tilt: -7 },
  { id: "photo-2", src: "/gallery/pic2.jpg", alt: "W Thesis Mates", tilt: 5 },
  { id: "photo-3", src: "/gallery/pic3.jpg", alt: "BSIS Pinning", tilt: -3 },
  { id: "photo-4", src: "/gallery/pic4.jpg", alt: "Girl Power", tilt: 8 },
  { id: "photo-5", src: "/gallery/pic5.jpg", alt: "Serve with Passion", tilt: -6 },
];

export const socials: SocialLink[] = [
  { label: "GitHub", href: "https://github.com/aikszz", icon: "github" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/jamaica-navarro/", icon: "linkedin" },
  { label: "Email", href: "jamaicanavarrodumangas@gmail.com", icon: "mail" },
  { label: "Facebook", href: "https://www.facebook.com/aicaaiks", icon: "website" },
  { label: "Instagram", href: "https://www.instagram.com/_aiksz_", icon: "website" },
  { label: "TikTok", href: "https://www.tiktok.com/jamaiksnvrro", icon: "website" },
  
];
