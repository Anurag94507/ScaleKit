/**
 * Central team configuration.
 *
 * Update names, roles, biographies, photographs and verified social links here.
 * Photographs live in /public/images/team. Use a real supplied photo only;
 * leave `photo` null to show the neutral placeholder container.
 */
export type TeamMember = {
  slug: string;
  name: string;
  role: string;
  featured?: boolean;
  photo: string | null;
  photoWidth?: number;
  photoHeight?: number;
  photoAlt: string;
  bio: string;
  responsibilities: string[];
  socials: { label: string; href: string }[];
};

export const team: TeamMember[] = [
  {
    slug: 'anurag-mishra',
    name: 'Anurag Mishra',
    role: 'Team Leader & Meta Ads Specialist',
    featured: true,
    photo: '/images/team/anurag-mishra-studio.webp',
    photoWidth: 960,
    photoHeight: 1200,
    photoAlt: 'Anurag Mishra, Team Leader and Meta Ads Specialist at ScaleKit',
    bio: 'Anurag leads ScaleKit and runs performance marketing for the studio. He turns a business goal into a campaign plan, a clear offer and a website that supports it. He is the main contact for new projects.',
    responsibilities: [
      'Team leadership',
      'Meta Ads strategy',
      'Performance marketing',
      'Digital growth',
      'Client communication',
      'Project coordination'
    ],
    socials: []
  },
  {
    slug: 'kartikey-vishwakarma',
    name: 'Kartikey Vishwakarma',
    role: 'Website Developer',
    photo: '/images/team/kartikey-vishwakarma-studio.webp',
    photoWidth: 960,
    photoHeight: 1200,
    photoAlt: 'Portrait of Kartikey Vishwakarma, Website Developer',
    bio: 'Kartikey builds the websites and web applications behind ScaleKit projects.',
    responsibilities: ['Website development', 'Front-end build', 'Performance and accessibility'],
    socials: []
  },
  {
    slug: 'akshay-singh',
    name: 'Akshay Singh',
    role: 'Supporting Member',
    photo: '/images/team/akshay-singh-studio.webp',
    photoWidth: 960,
    photoHeight: 1200,
    photoAlt: 'Portrait of Akshay Singh, Supporting Member',
    bio: 'Akshay supports project delivery across design, content and launch tasks.',
    responsibilities: ['Project support', 'Content preparation'],
    socials: []
  },
  {
    slug: 'awnish-kumar-jaiswal',
    name: 'Awnish Kumar Jaiswal',
    role: 'Supporting Member',
    photo: '/images/team/awnish-kumar-jaiswal-studio.webp',
    photoWidth: 960,
    photoHeight: 1200,
    photoAlt: 'Portrait of Awnish Kumar Jaiswal, Supporting Member',
    bio: 'Awnish supports delivery across build and quality checks.',
    responsibilities: ['Build support', 'Quality checks'],
    socials: []
  },
  {
    slug: 'shivanshu-mishra',
    name: 'Shivanshu Mishra',
    role: 'Supporting Member',
    photo: '/images/team/shivanshu-mishra-studio.webp',
    photoWidth: 960,
    photoHeight: 1200,
    photoAlt: 'Portrait of Shivanshu Mishra, Supporting Member',
    bio: 'Shivanshu supports campaigns and project coordination.',
    responsibilities: ['Campaign support', 'Coordination'],
    socials: []
  }
];

export const featuredMember = team.find((member) => member.featured) ?? team[0];
export const supportingTeam = team.filter((member) => !member.featured);

/** Service options for the consultation form. */
export const consultationServices = [
  'Website Development',
  'Meta Ads & Marketing',
  'Medical Store Solutions',
  'College Website & ERP',
  'E-commerce',
  'Business Automation',
  'Other'
] as const;

export function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}
