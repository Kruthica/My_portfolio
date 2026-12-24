const LINKS = {
  github: 'https://github.com/Kruthica',
  linkedin: 'https://www.linkedin.com/in/kruthica-d-1a334b400',
  email: 'ponmathikeerthi7316@gmail.com',
}

const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'github', label: 'GitHub' },
  { id: 'beyond', label: 'Beyond coding' },
  { id: 'contact', label: 'Contact' },
]

const SKILLS = ['React', 'Vite', 'Tailwind CSS', 'Axios', 'Node.js', 'Express', 'MongoDB', 'Git', 'HTML', 'CSS']

const SKILL_GROUPS = {
  Frontend: ['React', 'Vite', 'Tailwind CSS', 'JavaScript', 'HTML/CSS', 'Axios'],
  'Backend/APIs': ['Node.js', 'Express', 'MongoDB', 'REST APIs'],
  Tools: ['Git', 'GitHub', 'Figma', 'VS Code', 'Vercel', 'Render'],
}

const ABOUT = "I’m a second-year Electronics and Computer Engineering student at VIT Chennai. I like following a question from the interface down to the API. How does a borrowed book show up in a student’s history? How can a chat window show an answer as it arrives?"
const HERO_SUBTITLE = 'I build interactive React apps and explore how AI can help people work with information.'
const EXPERIENCE = [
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
    text: 'Built and deployed a Library Management System (React, Express, MongoDB), with the frontend on Vercel and the backend on Render.',
  },
]


const PROJECTS = [
  {
    id: 'keerthi',
    title: 'Keerthi Electronics',
    role: 'Latest project',
    summary: 'I built a website in Tamil and English for my dad’s TV repair shop in Tirukazhukundram. Customers can pick a picture that matches their TV problem and share it on WhatsApp.',
    stack: ['Three.js', 'JavaScript', 'CSS', 'Python'],
    points: [
      'Scrolling takes visitors from a TV screen down a 3D street to the shop entrance.',
      'Visitors can skip the animation to find directions, check opening hours or call the shop.',
      'The visual guide shows lines, a dim picture, unusual colours and a blank screen.'
    ],
    repo: 'https://github.com/Kruthica/keerthi-electronics',
    live: 'https://road-to-keerthi.woollyisle16384.chatgpt.site/',
    screenshot: 'keerthi-street.jpg'
  },
  {
    id: 'library',
    file: 'library-management.app',
    title: 'Library Management System',
    meta: 'Solo build',
    role: 'Solo project',
    chips: ['React', 'React Router', 'Axios', 'Node.js', 'Express', 'MongoDB', 'Mongoose'],
    stack: ['React', 'React Router', 'Axios', 'Node.js', 'Express', 'MongoDB', 'Mongoose'],
    points: [
      'Built a library app with a React frontend integrated end to end with a self-built Express/MongoDB REST API.',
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
    meta: 'Solo build',
    role: 'Solo project',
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

const PROCESS = [
  ['Idea', 'Start with a question worth asking'],
  ['Explore', 'Sketch, prototype and read the docs'],
  ['Build', 'Ship the smallest working version'],
  ['Test', 'Break it before anyone else does'],
  ['Refine', 'Simplify, polish, repeat'],
]

const BEYOND = ['Curiosity', 'Design', 'Electronics', 'Learning', 'Experimentation']
const site={name:'Kruthica D.',role:'Second-year student',nav:{work:'Projects',experience:'Experience',about:'About',contact:'Contact'},headings:['Selected work','Experience','About me','Let’s connect'],layers:['mountain-far','cloud0','cloud1','mountain-mid','mountain-near','trees0','trees1','trees2'],balloon:'fold-balloon.svg',questions:['What am I studying?','What tools do I use?','How do I approach a project?']}
const activity={
  "start": "2025-12-21",
  "end": "2026-12-20",
  "total": "166",
  "levels": "11000100000000000000000000000000000000000000000000000000000001000000000000000000000000000000000000000000000000001000000000000000000000000000000100001100000210101000001000010040100011001000000110434001000000001300000001000000000000000000200010000000000000000010000000011000000000000000132000000002000000110100000000003300000000000000000000000100000000000012010000001"
}
const extras={cv:'Kruthica-D-CV.pdf',skills:'Skill constellations',github:'GitHub peaks',contact:'Write to me'}
const profile={
 intro:'I’m a second-year student studying Electronics and Computer Engineering at VIT Chennai. I like figuring out how a screen should respond, from the first sketch in Figma to the moment data arrives from an API.',
 interest:'Lately, I’ve been exploring poster design and contributing UI components to Elite Coders Summer of Code.',
 place:'Chennai, India',
 process:[
 'I start with a question. How can a student find every book they’ve borrowed?',
 'I sketch the screens and trace what data each one needs.',
 'I connect a small, working React view to the API before building out the rest.',
 'I check what happens when a list is empty, a request fails or the screen gets smaller.',
 'I simplify the flow and turn repeated patterns into reusable components.'
 ]
}
