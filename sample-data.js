// Sample / fallback content used when Firestore is empty or unreachable.
export const sampleData = {
  personalInfo: {
    name: 'Prince Bazad',
    role: 'Full Stack Developer',
    tagline: 'Building scalable web applications with modern technologies',
    bio: 'Passionate full stack developer crafting delightful digital experiences.',
    location: 'India',
    email: 'prince@example.com',
    phone: '+91 00000 00000',
    avatar: 'https://picsum.photos/seed/prince-avatar/400/400',
    availability: 'Available for freelance & full-time',
    stats: {
      projects: '50+',
      years: '5+',
      clients: '30+',
      satisfaction: '100%',
    },
    highlights: [
      { icon: '🚀', title: 'Fast Delivery', text: 'Pixel-perfect, production-ready in days.' },
      { icon: '🎯', title: 'Clean Code', text: 'Maintainable, tested, documented.' },
      { icon: '📱', title: 'Responsive', text: 'Looks great on every device.' },
      { icon: '⚡', title: 'Performance', text: 'Optimized for speed and SEO.' },
    ],
    values: [
      'Clean, maintainable code',
      'User-first design decisions',
      'Continuous learning',
      'Clear communication',
    ],
    stack: ['React', 'Node.js', 'TypeScript', 'Firebase', 'Tailwind', 'MongoDB'],
    social: [
      { name: 'GitHub', url: 'https://github.com/PrinceBazad', icon: '🐙' },
      { name: 'LinkedIn', url: 'https://linkedin.com', icon: '💼' },
      { name: 'Twitter', url: 'https://twitter.com', icon: '🐦' },
    ],
  },

  skills: [
    {
      category: 'Frontend',
      icon: '🎨',
      items: [
        { name: 'React', level: 95 },
        { name: 'TypeScript', level: 90 },
        { name: 'CSS / Tailwind', level: 92 },
        { name: 'Next.js', level: 85 },
      ],
    },
    {
      category: 'Backend',
      icon: '⚙️',
      items: [
        { name: 'Node.js', level: 90 },
        { name: 'Express', level: 88 },
        { name: 'Firebase', level: 85 },
        { name: 'MongoDB', level: 80 },
      ],
    },
    {
      category: 'DevOps',
      icon: '🚀',
      items: [
        { name: 'Git', level: 90 },
        { name: 'Vercel', level: 85 },
        { name: 'Docker', level: 70 },
        { name: 'CI/CD', level: 75 },
      ],
    },
    {
      category: 'Design',
      icon: '🖌️',
      items: [
        { name: 'Figma', level: 85 },
        { name: 'UI/UX', level: 80 },
      ],
    },
  ],

  projects: [
    {
      title: 'E-Commerce Platform',
      description:
        'A full-featured online store with cart, payments, and admin dashboard.',
      image: 'https://picsum.photos/seed/ecommerce/800/500',
      images: [
        'https://picsum.photos/seed/ecommerce/800/500',
        'https://picsum.photos/seed/ecommerce-2/800/500',
        'https://picsum.photos/seed/ecommerce-3/800/500',
      ],
      tags: ['React', 'Node.js', 'Stripe'],
      liveUrl: '#',
      repoUrl: 'https://github.com/PrinceBazad',
    },
    {
      title: 'Task Manager App',
      description: 'Real-time collaborative task management with drag-and-drop boards.',
      image: 'https://picsum.photos/seed/tasks/800/500',
      tags: ['React', 'Firebase', 'Tailwind'],
      liveUrl: '#',
      repoUrl: 'https://github.com/PrinceBazad',
    },
    {
      title: 'Portfolio Website',
      description: 'This very site — a fast, accessible personal portfolio.',
      image: 'https://picsum.photos/seed/portfolio/800/500',
      tags: ['Vanilla JS', 'Firebase', 'CSS'],
      liveUrl: '#',
      repoUrl: 'https://github.com/PrinceBazad/newportfolio',
    },
  ],

  experience: [
    {
      type: 'experience',
      title: 'Senior Full Stack Developer',
      company: 'Tech Company',
      period: '2022 - Present',
      description: 'Leading development of scalable web applications and mentoring juniors.',
      tech: ['React', 'Node.js', 'AWS'],
    },
    {
      type: 'experience',
      title: 'Frontend Developer',
      company: 'Startup Inc',
      period: '2020 - 2022',
      description: 'Built responsive interfaces and improved performance by 40%.',
      tech: ['React', 'TypeScript', 'CSS'],
    },
  ],

  education: [
    {
      type: 'education',
      title: 'B.Tech in Computer Science',
      company: 'University Name',
      period: '2016 - 2020',
      description: 'Graduated with honors. Focus on software engineering.',
      tech: [],
    },
  ],

  testimonials: [
    {
      name: 'Alex Client',
      role: 'CEO, Startup Inc',
      company: 'Startup Inc',
      avatar: 'https://picsum.photos/seed/alex/100/100',
      rating: 5,
      text: 'Prince delivered an outstanding product ahead of schedule. Highly recommended!',
    },
    {
      name: 'Sam Manager',
      role: 'Product Manager',
      company: 'Tech Company',
      avatar: 'https://picsum.photos/seed/sam/100/100',
      rating: 5,
      text: 'One of the best developers I have worked with. Clean code and great communication.',
    },
  ],
};