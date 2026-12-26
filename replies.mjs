// The browser can only speak one of these authored examples.
const samples = {
  intro: {
    text: 'Hey, I’m TJ. I design and build websites in Los Angeles. You can ask about my first app, my work or the site that got me hired.',
    next: ['How did you get hired?', 'Why Shopify?', 'How did you start coding?']
  },
  hired: {
    text: 'I made a portfolio that people could interview. Someone tried it, liked it and hired me as an AI engineering intern. So I guess my website got the first interview.',
    next: ['How did it work?', 'What did you study?', 'What else have you built?']
  },
  talk: {
    text: 'Talk to TJ started as a text chat. I gave it some background about me, then added a voice so you could hear the answers. You’re trying a smaller version with written samples.',
    next: ['How did you get hired?', 'How do I try voice?', 'What else have you built?']
  },
  voice: {
    text: 'Turn on the device voice to hear these examples read aloud. Try asking another question halfway through. The first reply should stop right away. You can always type here.',
    next: ['What do you design?', 'How did you get hired?', 'Do you surf?']
  },
  coding: {
    text: 'As a kid, I loved making little games in Scratch. At 16, I started learning Swift because I had an idea for an iPhone app.',
    next: ['What was the app?', 'What did you study?', 'Do you still build games?']
  },
  app: {
    text: 'I wanted to try on different clothes on my phone. That idea got me to sit down and learn the basics of Swift. Funny enough, I ended up building a website for a clothing designer in LA.',
    next: ['Tell me about the jackets', 'Why Shopify?', 'What did you study?']
  },
  school: {
    text: 'I studied computer science at Santa Barbara City College. Then I went to USC and got my bachelor’s in cognitive science.',
    next: ['How did you get hired?', 'What was your first app?', 'What do you design?']
  },
  jackets: {
    text: 'Giovanni hand-dyes jackets in LA. I built his storefront around a photograph of the whole rack. You get a feel for the colors before you even pick out a jacket.',
    next: ['Why Shopify?', 'What do you design?', 'How can we work together?']
  },
  shopify: {
    text: 'Giovanni already ran his store in Shopify. I could design the storefront around his hand-dyed jackets and still let him manage orders in a place he knew.',
    next: ['Tell me about the jackets', 'What else have you built?', 'How can we work together?']
  },
  work: {
    text: 'I built a shop for a clothing designer, a calendar that volunteers can update themselves and a game where players paint over each other’s graffiti. Which one should we get into?',
    next: ['Show me the shop', 'How does the calendar work?', 'Tell me about the game']
  },
  calendar: {
    text: 'For ValleyPAA, I kept thinking about someone tapping an old event link. If the date has passed in Los Angeles, the page hides the RSVP button and helps them find the next event.',
    next: ['What else have you built?', 'Why Shopify?', 'How can we work together?']
  },
  graffiti: {
    text: 'I built Graffiti Turf War. My favorite problem was undo. If you paint over a mark I just made, I should be able to undo my stroke without erasing yours.',
    next: ['How did you start coding?', 'Do you surf?', 'What else have you built?']
  },
  surf: {
    text: 'I surf when I’m away from my computer. I’m based in Los Angeles, so I get to have both the ocean and a lot of people making interesting things nearby.',
    next: ['How did you start coding?', 'What do you design?', 'What did you study?']
  },
  contact: {
    text: 'Tell me what you’re working on and who it’s for. The best way to reach me is through the project form on my portfolio.',
    next: ['What do you design?', 'How did you get hired?', 'Why Shopify?']
  },
  fallback: {
    text: 'I don’t have a sample for that one yet. Try asking how I started coding, what I built for a clothing designer or how this project got me hired.',
    next: ['How did you start coding?', 'Tell me about the jackets', 'How did you get hired?']
  }
}

const rules = [
  [/\b(contact|email|reach|price|budget|rate|hire you|work together|available|hire tj|work with)\b/, 'contact'],
  [/\b(hired|internship|job|interview|career)\b/, 'hired'],
  [/\b(voice|audio|microphone|speak|mic)\b/, 'voice'],
  [/\b(chat|chatbot|talk to tj|portfolio|ai|it work)\b/, 'talk'],
  [/\b(college|school|study|degree|usc|studied|education)\b/, 'school'],
  [/\b(app|fashion|clothes|iphone|try on)\b/, 'app'],
  [/\b(scratch|swift|start|started|coding|code|programming|learn)\b/, 'coding'],
  [/\b(shopify|ecommerce)\b/, 'shopify'],
  [/\b(jackets?|giovanni|shop|store|imp|perverse|clothing)\b/, 'jackets'],
  [/\b(calendar|volunteers?|events?|valleypaa)\b/, 'calendar'],
  [/\b(games?|graffiti|paint|undo)\b/, 'graffiti'],
  [/\b(surf|surfing|ocean|los angeles|hobbies|free time)\b/, 'surf'],
  [/\b(design|build|built|make|projects?|work|what do you do)\b/, 'work'],
  [/\b(hello|hey|hi|who|about you|introduce)\b/, 'intro']
]

export function match(question) {
  const key = question.toLowerCase().replace(/[^a-z0-9 ]/g, ' ')
  return rules.find(([pattern]) => pattern.test(key))?.[1] ?? 'fallback'
}

export function reply(id) {
  return Object.hasOwn(samples, id) ? samples[id] : samples.fallback
}
