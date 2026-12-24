export const LINKS = {
  github: 'https://github.com/Kruthica',
  linkedin: 'https://www.linkedin.com/in/kruthica-d-1a334b400',
  email: 'ponmathikeerthi7316@gmail.com',
  resume: '/kruthica-resume.pdf',
}

export const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
] as const

export const SKILLS = ['React', 'Vite', 'Tailwind CSS', 'Axios', 'Node.js', 'Express', 'MongoDB', 'Git', 'HTML', 'CSS']

export const SKILL_GROUPS = {
  Frontend: ['React', 'Vite', 'Tailwind CSS', 'JavaScript', 'HTML/CSS', 'Axios'],
  'Backend/APIs': ['Node.js', 'Express', 'MongoDB', 'REST APIs'],
  Tools: ['Git', 'GitHub', 'Figma', 'VS Code', 'Vercel', 'Render'],
}

export const ABOUT = "I'm a B.Tech Electronics and Computer Engineering student at VIT Chennai (CGPA 9.04). I build responsive React applications, integrate REST APIs, and turn designs into clean, reusable components. I've completed two internships and built and deployed two full-stack projects."
export const HERO_SUBTITLE = 'Frontend developer building responsive, interactive React interfaces connected to real REST APIs.'
export const EXPERIENCE = [
  {
    title: 'Frontend & UI Lead Intern',
    company: 'MIRAI Innovations Pvt Ltd',
    dates: 'Aug 2026 – Oct 2026',
    text: 'Owned frontend integration in React from design files provided by the team lead. Implemented screen flows, state handling and error/recovery states against product requirements. Verified the frontend against acceptance criteria and documented setup and build steps.',
  },
  {
    title: 'Web Development Intern',
    company: 'Inspireleap',
    dates: 'May 2026 – Jun 2026',
    text: 'Built and deployed a full-stack Library Management System (React, Express, MongoDB), with the frontend on Vercel and the backend on Render.',
  },
]

export type Project = {
  id: string
  file: string
  title: string
  meta: string
  role: string
  chips: string[]
  stack: string[]
  points: string[]
  summary: string
  repo: string
  live: string | null
  screenshot: string | null
}

export const PROJECTS: Project[] = [
  {
    id: 'library',
    file: 'library-management.app',
    title: 'Library Management System',
    meta: 'Full-stack · Solo build',
    role: 'Full-stack developer, solo',
    chips: ['React', 'React Router', 'Axios', 'Node.js', 'Express', 'MongoDB', 'Mongoose'],
    stack: ['React', 'React Router', 'Axios', 'Node.js', 'Express', 'MongoDB', 'Mongoose'],
    points: [
      'Built a full-stack library app with a React frontend integrated end to end with a self-built Express/MongoDB REST API.',
      'Developed 5 core interfaces (Dashboard, Books, Students, Borrow, History) and a shared component library (Sidebar, Header, Modal, Table, Search).',
      'Owned the API integration layer for the book, student and borrow-record endpoints.',
    ],
    summary: 'React app with 5 views (Dashboard, Books, Students, Borrow, History) and reusable Sidebar, Header, Modal, Table and Search components, on my own Express/MongoDB REST API.',
    repo: 'https://github.com/Kruthica/Library_management',
    live: null,
    screenshot: null,
  },
  {
    id: 'langrag',
    file: 'lang-rag.chat',
    title: 'Lang-RAG: AI Document Chat',
    meta: 'Full-stack · Solo build',
    role: 'Full-stack developer, solo',
    chips: ['React', 'Vite', 'Tailwind CSS', 'Axios', 'FastAPI'],
    stack: ['React', 'Vite', 'Tailwind CSS', 'Axios', 'FastAPI'],
    points: [
      'Built the frontend for a PDF-based conversational AI tool, integrated with a FastAPI backend via REST.',
      'Implemented drag-and-drop upload, real-time streaming chat responses and a responsive chat interface.',
    ],
    summary: 'Chat with your PDFs: drag-and-drop upload, streaming responses and a responsive chat UI, connected to a FastAPI backend.',
    repo: 'https://github.com/Kruthica/lang-rag',
    live: null,
    screenshot: null,
  },
]

export const PROCESS = [
  ['Idea', 'Start with a question worth asking'],
  ['Explore', 'Sketch, prototype and read the docs'],
  ['Build', 'Ship the smallest working version'],
  ['Test', 'Break it before anyone else does'],
  ['Refine', 'Simplify, polish, repeat'],
]

export const BEYOND = ['Curiosity', 'Design', 'Electronics', 'Learning', 'Experimentation']
