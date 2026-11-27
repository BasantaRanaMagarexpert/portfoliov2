/**
 * Projects shown in the Projects window.
 *
 *  art   illustration key from src/components/ProjectArt.jsx ('chat' | 'cafe' | 'portfolio').
 *        Anything else falls back to a generic network-topology drawing.
 *  url   link opened by the button
 *  cta   button label
 */
export const PROJECTS = [
  {
    id: 'nexus-chat',
    title: 'Nexus Chat — Chatting System',
    description:
      'A web-based messaging app. Sign in or create an account, then host or join a chat with a friend using a shared room code. Includes avatars, profile colours, file attachments, message clearing and connection-lost handling.',
    tags: ['Web app', 'Chat rooms', 'File sharing'],
    url: 'https://basantaranamagarexpert.github.io/chatting-system/',
    cta: 'Open live demo',
    art: 'chat',
  },
  {
    id: 'brew-and-bites',
    title: 'Brew & Bites — Cafe Management System',
    description:
      'A beginner-friendly, terminal-based cafe ordering app. Browse the menu, manage a cart, add custom items and check out with automatic discounts on larger orders.',
    tags: ['Python 3', 'OOP', 'CLI'],
    url: 'https://github.com/BasantaRanaMagarexpert/cafe-management-system',
    cta: 'View on GitHub',
    art: 'cafe',
  },
  {
    id: 'portfolio',
    title: 'Personal Portfolio Website',
    description: 'My personal portfolio website, showcasing who I am and my work.',
    tags: ['Portfolio', 'Web'],
    url: 'https://basantaranamagar.com.np/',
    cta: 'Visit site',
    art: 'portfolio',
  },
];
