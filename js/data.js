// Sumit Sharma Portfolio Default Data & Persistence Store

const DEFAULT_PORTFOLIO_DATA = {
  hero: {
    name: "Sumit Sharma",
    title: "Computer Science Engineering",
    subtitle: "Full-Stack Developer | AI Enthusiast | Problem Solver",
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600",
    bio: "Computer Science Engineering student passionate about crafting sleek, high-performance web applications, zero-gravity interactive UIs, and robust backend microservices. Active competitive programmer with strong fundamentals in Data Structures, Algorithms, and System Design.",
    openToWork: true,
    statusText: "Open to Full-Time & Internship Roles",
    location: "Delhi NCR, India"
  },
  skills: [
    { id: "s1", name: "C++ / DSA", category: "Languages & CS", level: 90, icon: "Code" },
    { id: "s2", name: "Python", category: "Languages & CS", level: 85, icon: "Terminal" },
    { id: "s3", name: "JavaScript / ES6+", category: "Languages & CS", level: 92, icon: "FileCode" },
    { id: "s4", name: "React.js", category: "Frontend", level: 90, icon: "Atom" },
    { id: "s5", name: "Tailwind CSS", category: "Frontend", level: 95, icon: "Palette" },
    { id: "s6", name: "Node.js & Express", category: "Backend & DB", level: 82, icon: "Server" },
    { id: "s7", name: "SQL & PostgreSQL", category: "Backend & DB", level: 80, icon: "Database" },
    { id: "s8", name: "MongoDB", category: "Backend & DB", level: 78, icon: "Layers" },
    { id: "s9", name: "Git & GitHub", category: "Tools & DevOps", level: 88, icon: "GitBranch" },
    { id: "s10", name: "Docker & Linux", category: "Tools & DevOps", level: 75, icon: "Container" }
  ],
  projects: [
    {
      id: "p1",
      title: "AntiGravity Task & Code Studio",
      description: "A futuristic 3D task management dashboard built with React, real-time WebSockets, and zero-gravity floating task physics. Features AI code analysis and theme customization.",
      tags: ["React", "Tailwind CSS", "WebSockets", "Node.js"],
      liveUrl: "https://example.com/antigravity-studio",
      githubUrl: "https://github.com/sumitsharma-dev/antigravity-studio",
      imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: "p2",
      title: "Interactive 3D Algorithm Visualizer",
      description: "An educational web application that renders sorting, pathfinding (Dijkstra, A*), and graph algorithms in interactive 3D space with step-by-step playback.",
      tags: ["JavaScript", "HTML5 Canvas", "Algorithms", "CSS3"],
      liveUrl: "https://example.com/algo-visualizer",
      githubUrl: "https://github.com/sumitsharma-dev/3d-algo-visualizer",
      imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: "p3",
      title: "DevConnect - Developer Network",
      description: "Full-stack MERN social platform for CSE students to showcase projects, collaborate on open-source repos, and conduct peer code reviews with real-time markdown chat.",
      tags: ["React", "Express", "MongoDB", "JWT Auth"],
      liveUrl: "https://example.com/devconnect",
      githubUrl: "https://github.com/sumitsharma-dev/devconnect-mern",
      imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: "p4",
      title: "Smart OpenCV Attendance System",
      description: "Automated real-time facial recognition attendance marker using OpenCV, Flask backend, and SQLite database for engineering college departments.",
      tags: ["Python", "OpenCV", "Flask", "SQLite"],
      liveUrl: "https://example.com/smart-attendance",
      githubUrl: "https://github.com/sumitsharma-dev/smart-attendance-opencv",
      imageUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=800"
    }
  ],
  certificates: [
    {
      id: "c1",
      title: "AWS Certified Solutions Architect",
      issuer: "Amazon Web Services (AWS)",
      year: "2025",
      credentialId: "AWS-SA-8839201",
      fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
      imageUrl: "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?auto=format&fit=crop&q=80&w=600"
    },
    {
      id: "c2",
      title: "Meta Front-End Developer Professional Certificate",
      issuer: "Coursera / Meta",
      year: "2024",
      credentialId: "META-FE-994012",
      fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
      imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=600"
    },
    {
      id: "c3",
      title: "Data Structures & Algorithms Gold Badge",
      issuer: "HackerRank & LeetCode 500+",
      year: "2024",
      credentialId: "HR-DSA-GOLD",
      fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
      imageUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=600"
    }
  ],
  contact: {
    email: "sumit.sharma.cse@gmail.com",
    linkedin: "https://linkedin.com/in/sumit-sharma-cse",
    github: "https://github.com/sumitsharma-dev",
    twitter: "https://twitter.com/sumit_code",
    leetcode: "https://leetcode.com/sumit_cse",
    resumeUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
  }
};

const STORAGE_KEY = "sumit_portfolio_data_v1";

function loadPortfolioData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error("Failed to load portfolio data from localStorage", e);
  }
  return DEFAULT_PORTFOLIO_DATA;
}

function savePortfolioData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save portfolio data to localStorage", e);
  }
}
