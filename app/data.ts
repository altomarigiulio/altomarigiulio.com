type Project = {
  name: string
  description: string
  link: string
  image: string
  id: string
}

type WorkExperience = {
  company: string
  title: string
  start: string
  end: string
  description: string
  logo: string
  link: string
  id: string
}

type Education = {
  university: string
  title: string
  start: string
  end: string
  description: string
  link: string
  id: string
}


type BlogPost = {
  title: string
  description: string
  link: string
  uid: string
}

type SocialLink = {
  label: string
  link: string
}

export const PROJECTS: Project[] = [
  {
    name: 'Gnosis',
    description: 'Open-source tool by KTH AI Society building a pipeline with a VLM + OCR using gRPC to extract structured data from images of graphs.',
    link: 'https://kthais.com/projects/gnosis',
    image:
      'gnosis.jpg',
    id: 'project1',
  },
  {
    name: 'IEEE 754 Multiplier',
    description:
      'Recreated a floating point multiplier, following the IEEE 754 logic.',
    link: 'https://github.com/altomarigiulio/IEEE-754-Multiplier-Project',
    image:
      'mac.png',
    id: 'project2',
  },
]

export const WORK_EXPERIENCE: WorkExperience[] = [
  {
    company: 'Solvigo',
    title: 'Software Engineer',
    logo: '/solvigo-logo.png',
    start: 'Aug 2025',
    end: 'Apr 2026',
    description: 'Designed, organized and developed AI-powered products leveraging LLMs. Built backends using Python, Flask, FastAPI with LangGraph, LangChain and Google ADK for orchestrating multi-agentic pipelines.',
    link: 'https://solvigo.se/',
    id: 'work1',
  },
  {
    company: 'KTH AI Society',
    title: 'Development Team',
    logo: '/aisociety-logo.png',
    start: 'Oct 2025',
    end: '',
    description: 'Working on an open-source tool building a pipeline with a VLM + OCR using gRPC protocol, fine-tuning the model to extract structured data from images of graphs for petroleum & gas companies.',
    link: 'https://kthais.com/',
    id: 'work2',
  },
  {
    company: 'Solvo',
    title: 'Founder & CTO',
    logo: '/solvo in bianco.png',
    start: 'Sep 2025',
    end: 'Dec 2025',
    description: 'Won the Nordic Tech Week Hackathon and raised $25,000 in AWS Bedrock credits to build Solvo, a platform that helps students maximize their student life with an AI assistant tailored to their goals and exams.',
    link: 'https://solvo-waitlist-hub.lovable.app',
    id: 'work3',
  },
  {
    company: 'Gravity Gardens',
    title: 'Embedded Software Engineer',
    logo: '/gravity-gardens-logo.png',
    start: 'Apr 2025',
    end: 'Dec 2025',
    description: 'Conducted a simulation using MATLAB/Simulink, working with a team of Mechanical and Electrical Engineers.',
    link: 'https://gravity-gardens.com/',
    id: 'work4',
  },
  {
    company: 'IIS Janello Torriani',
    title: 'High School Teacher',
    logo: '/miur.png',
    start: 'Nov 2023',
    end: 'Jun 2025',
    description: 'Taught Robotics and Electronics, covering C++, binary logic and combinational circuits such as flip-flops, latches, and the general structures of the CPU, ALU and register structures.',
    link: 'https://iistorriani.it',
    id: 'work5',
  },
]


export const EDUCATION: Education[] = [
  {
    university: 'KTH Royal Institute of Technology',
    title: 'Master\'s Degree in Computer Science Engineering (Software Engineering)',
    start: '2024',
    end: '2026',
    description: 'Sweden\'s largest technical university, known for its cutting-edge research and innovation in technology.',
    link: 'https://www.kth.se/en',
    id: 'edu1',
  },
  {
    university: 'Politecnico di Milano',
    title: 'Bachelor\'s Degree in Computer Science Engineering',
    start: '2021',
    end: '2024',
    description: 'Italy\'s leading engineering university, recognized for its excellence in engineering and architecture. Developed a strong foundation in computer science and engineering principles, while being a student-worker.',
    link: 'https://polimi.it',
    id: 'edu2',
  },
  {
    university: 'IIS Janello Torriani',
    title: 'High School Diploma in IT',
    start: '2016',
    end: '2021',
    description: 'IT high school with a focus on software and programming, where I developed a strong foundation in programming.',
    link: 'https://iistorriani.it',
    id: 'edu3',
  },
]


export const BLOG_POSTS: BlogPost[] = [
  {
    title: 'Exploring the Intersection of Design, AI, and Design Engineering',
    description: 'How AI is changing the way we design',
    link: '/blog/exploring-the-intersection-of-design-ai-and-design-engineering',
    uid: 'blog-1',
  },
  {
    title: 'Why I left my job to start my own company',
    description:
      'A deep dive into my decision to leave my job and start my own company',
    link: '/blog/exploring-the-intersection-of-design-ai-and-design-engineering',
    uid: 'blog-2',
  },
  {
    title: 'What I learned from my first year of freelancing',
    description:
      'A look back at my first year of freelancing and what I learned',
    link: '/blog/exploring-the-intersection-of-design-ai-and-design-engineering',
    uid: 'blog-3',
  },
  {
    title: 'How to Export Metadata from MDX for Next.js SEO',
    description: 'A guide on exporting metadata from MDX files to leverage Next.js SEO features.',
    link: '/blog/example-mdx-metadata',
    uid: 'blog-4',
  },
]



export const SOCIAL_LINKS: SocialLink[] = [
  {
    label: 'Github',
    link: 'https://github.com/altomarigiulio',
  },
  {
    label: 'LinkedIn',
    link: 'https://www.linkedin.com/in/giulio-altomari/',
  },
  {
    label: 'Instagram',
    link: 'https://www.instagram.com/giulioaltomari',
  },
]

export const EMAIL = 'altomari.giulio@gmail.com'
