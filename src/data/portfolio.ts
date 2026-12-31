// Portfolio content, extracted from App.tsx so the app shell and the
// lazy-loaded sections can both import it.
export const PORTFOLIO = {
  name: "Devasish Chaudhary",
  initials: "DC",
  role: "Full-Stack Developer",
  tagline: "I build scalable web apps, from pixel to server.",
  location: "Nepal, Kathmandu",
  resumeUrl: "/files/Devasish_Chaudhary_CV.pdf",

  about: `I'm a passionate Full-Stack Developer specialising in modern, scalable web applications. With a strong foundation in the MERN stack, I craft solutions that are both performant and delightful to use. I'm constantly evolving with new technologies to push the limits of what's possible on the web.`,

  stats: [
    { value: "3+", label: "Projects Shipped" },
    { value: "20+", label: "Technologies" },
    { value: "1+", label: "Years Building" },
  ],

  contact: {
    email: "devasishchaudhary7000000@gmail.com",
    phone: "9866816187",
    github: "https://github.com/DevasishChaudhary",
    linkedin: "https://www.linkedin.com/in/devasish-chaudhary-5029b439b/",
  },

  skills: [
    {
      category: "Frontend",
      icon: "Code2",
      items: [
        "React",
        "Next.js",
        "TypeScript",
        "Tailwind CSS",
        "Zustand",
        "Redux",
        "Framer Motion",
        "Axios",
        "Tanstack Query",
        "Tanstack Table",
        "Tanstack Form",
        "RHF",
        "shadcn",
        "Zod",
      ],
      level: 95,
    },
    {
      category: "Backend & APIs",
      icon: "Server",
      items: [
        "Node.js",
        "Express",
        "REST APIs",
      ],
      level: 90,
    },
    {
      category: "ORM & Database Tools",
      icon: "Layers",
      items: ["Prisma ORM"],
      level: 88,
    },
    {
      category: "Databases & Vector DBs",
      icon: "Database",
      items: ["MongoDB",  "MySQL",],
      level: 85,
    },
    // {
    //   category: "AI Integrations",
    //   icon: "Brain",
    //   items: ["LangChain", "LangGraph"],
    //   level: 75,
    // },
    {
      category: "DevOps & Tools",
      icon: "Wrench",
      items: ["Docker", "Git", "Vercel", "Cloudinary", "Multer",],
      level: 82,
    },
    {
      category: "Soft Skills",
      icon: "Cpu",
      items: [
        "Communication",
        "Teamwork",
        "Problem-solving",
        "Adaptability",
        "Time Management",
      ],
      level: 95,
    },
  ],

  projects: [
    {
      title: "Todo List",
      description:
        "Full-stack todo app built with React, Express, MongoDB and TypeScript. Users can create, edit, complete and delete tasks, filter them by status and track their progress. Includes JWT authentication, bcrypt password hashing and private data for each user.",
      tech: [
        "React",
        "Node.js",
        "Express",
        "MongoDB",
        "TypeScript",
        "REST APIs",
        "Tailwind CSS",
        "JWT Authentication"
      
      ],
      liveUrl: "",
      githubUrl: "https://github.com/DevasishChaudhary/TodoList-MERN", // Add your GitHub repository URL
      year: "2026",
      isLive: false,
      featured: true,
    },

    {
      title: "Image Gallery",
      description:
        "Full-stack image gallery built with React, Express and MongoDB. Users can upload images with drag and drop, search by title, filter by category, and like, comment on, save and download images. A profile page shows their uploads and saved images. Includes a REST API and JWT authentication with access and refresh tokens.",
      tech: [
        "React 19",
        "TypeScript",
        "Node.js",
        "Express 5",
        "MongoDB",
        "Tailwind CSS",
        "JWT Authentication",
      ],
      liveUrl: "",
      githubUrl: "https://github.com/DevasishChaudhary/ImageGallery_MERN_TS",
      year: "2026",
      isLive: false,
      featured: true,
    },
  ],
};

export const PHOTO_URL = "/img/me.jpeg";
