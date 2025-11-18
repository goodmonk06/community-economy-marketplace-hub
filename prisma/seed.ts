import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  const communityId = 'demo-community';

  // Create categories
  const categories = await Promise.all([
    prisma.listingCategory.upsert({
      where: { communityId_slug: { communityId, slug: 'coaching' } },
      update: {},
      create: {
        communityId,
        name: 'Coaching & Mentoring',
        slug: 'coaching',
      },
    }),
    prisma.listingCategory.upsert({
      where: { communityId_slug: { communityId, slug: 'readings' } },
      update: {},
      create: {
        communityId,
        name: 'Readings & Divination',
        slug: 'readings',
      },
    }),
    prisma.listingCategory.upsert({
      where: { communityId_slug: { communityId, slug: 'design' } },
      update: {},
      create: {
        communityId,
        name: 'Design & Creative',
        slug: 'design',
      },
    }),
    prisma.listingCategory.upsert({
      where: { communityId_slug: { communityId, slug: 'wellness' } },
      update: {},
      create: {
        communityId,
        name: 'Wellness & Healing',
        slug: 'wellness',
      },
    }),
    prisma.listingCategory.upsert({
      where: { communityId_slug: { communityId, slug: 'education' } },
      update: {},
      create: {
        communityId,
        name: 'Education & Learning',
        slug: 'education',
      },
    }),
  ]);

  console.log(`Created ${categories.length} categories`);

  // Create sample listings
  const listings = [
    {
      title: 'Life Coaching Session (60 min)',
      descriptionMarkdown: `A personalized one-on-one life coaching session to help you:
- Clarify your goals and vision
- Overcome obstacles and limiting beliefs
- Create actionable plans for success
- Build confidence and accountability

Perfect for anyone looking to make positive changes in their life!`,
      priceAmount: 75.0,
      priceCurrencyCode: 'HOURS',
      isInternalCurrency: true,
      categoryIds: [categories[0].id], // Coaching
      sellerMemberId: 'member-alice',
    },
    {
      title: 'Tarot Card Reading',
      descriptionMarkdown: `Gain insight into your past, present, and future with a comprehensive tarot reading.

What's included:
- 30-minute session
- Celtic Cross spread or custom layout
- Detailed interpretation
- Photo of your spread
- Follow-up notes via email

I've been reading tarot for 10+ years and provide compassionate, insightful guidance.`,
      priceAmount: 45.0,
      priceCurrencyCode: 'HOURS',
      isInternalCurrency: true,
      categoryIds: [categories[1].id], // Readings
      sellerMemberId: 'member-bob',
    },
    {
      title: 'Custom Logo Design',
      descriptionMarkdown: `Professional logo design for your business or project.

Package includes:
- 3 initial concept designs
- 2 rounds of revisions
- Final files in multiple formats (PNG, SVG, PDF)
- Source files
- Brand color palette

I specialize in minimalist, modern designs that make an impact.`,
      priceAmount: 150.0,
      priceCurrencyCode: 'USD',
      isInternalCurrency: false,
      categoryIds: [categories[2].id], // Design
      sellerMemberId: 'member-carol',
    },
    {
      title: 'Reiki Healing Session',
      descriptionMarkdown: `Remote or in-person Reiki healing session for relaxation, stress relief, and energy balancing.

Session details:
- 60 minutes of healing energy work
- Chakra balancing
- Intuitive guidance
- Post-session consultation

No experience with Reiki necessary. Just come with an open mind and heart.`,
      priceAmount: 60.0,
      priceCurrencyCode: 'HOURS',
      isInternalCurrency: true,
      categoryIds: [categories[3].id], // Wellness
      sellerMemberId: 'member-david',
    },
    {
      title: 'Spanish Language Tutoring',
      descriptionMarkdown: `Learn Spanish with a native speaker! I offer personalized lessons for all levels.

What you'll get:
- Customized lesson plans based on your goals
- Conversational practice
- Grammar and vocabulary building
- Cultural insights
- Homework assignments (optional)

I'm a certified language teacher with 5 years of experience.`,
      priceAmount: 40.0,
      priceCurrencyCode: 'HOURS',
      isInternalCurrency: true,
      categoryIds: [categories[4].id], // Education
      sellerMemberId: 'member-elena',
    },
    {
      title: 'Website Design & Development',
      descriptionMarkdown: `Full-stack web development services for small businesses and personal projects.

Services include:
- Custom website design
- Responsive mobile-friendly layouts
- SEO optimization
- Content management system
- Hosting setup assistance

Built with modern technologies: React, Next.js, Tailwind CSS.`,
      priceAmount: 500.0,
      priceCurrencyCode: 'USD',
      isInternalCurrency: false,
      categoryIds: [categories[2].id], // Design
      sellerMemberId: 'member-frank',
    },
    {
      title: 'Meditation & Mindfulness Workshop',
      descriptionMarkdown: `Group workshop (max 8 people) introducing meditation and mindfulness practices.

Workshop includes:
- Introduction to meditation techniques
- Guided meditation sessions
- Breathwork exercises
- Q&A and discussion
- Take-home practice guide

No prior experience required. Bring an open mind and comfortable clothing.`,
      priceAmount: 25.0,
      priceCurrencyCode: 'HOURS',
      isInternalCurrency: true,
      categoryIds: [categories[3].id, categories[4].id], // Wellness & Education
      sellerMemberId: 'member-grace',
    },
    {
      title: 'Business Strategy Consultation',
      descriptionMarkdown: `Expert business strategy consultation for entrepreneurs and small business owners.

What we'll cover:
- Business model analysis
- Market positioning
- Growth strategies
- Financial planning basics
- Action plan development

I have 15 years of experience in business consulting and have helped dozens of startups succeed.`,
      priceAmount: 120.0,
      priceCurrencyCode: 'HOURS',
      isInternalCurrency: true,
      categoryIds: [categories[0].id], // Coaching
      sellerMemberId: 'member-henry',
    },
  ];

  for (const listing of listings) {
    const { categoryIds, ...listingData } = listing;

    await prisma.listing.upsert({
      where: {
        // Using a composite unique constraint would be ideal, but we'll use title as a simple check
        id: `seed-${listingData.title.toLowerCase().replace(/\s+/g, '-')}`,
      },
      update: {},
      create: {
        id: `seed-${listingData.title.toLowerCase().replace(/\s+/g, '-')}`,
        communityId,
        ...listingData,
        categories: {
          create: categoryIds.map((categoryId) => ({
            categoryId,
          })),
        },
      },
    });
  }

  console.log(`Created ${listings.length} sample listings`);

  // Create a sample order and review
  const sampleListing = await prisma.listing.findFirst({
    where: { title: 'Life Coaching Session (60 min)' },
  });

  if (sampleListing) {
    const order = await prisma.order.upsert({
      where: { id: 'seed-order-001' },
      update: {},
      create: {
        id: 'seed-order-001',
        listingId: sampleListing.id,
        buyerMemberId: 'member-buyer-demo',
        quantity: 1,
        totalAmount: sampleListing.priceAmount,
        currencyCode: sampleListing.priceCurrencyCode,
        status: 'fulfilled',
      },
    });

    await prisma.orderReview.upsert({
      where: { orderId: order.id },
      update: {},
      create: {
        orderId: order.id,
        rating: 5,
        commentMarkdown:
          'Amazing session! Alice really helped me clarify my goals and create a concrete action plan. Highly recommend!',
      },
    });

    console.log('Created sample order and review');
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
