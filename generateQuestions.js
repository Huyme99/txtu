import fs from 'fs';

const topics = [
  'programming', 'web development', 'mobile apps', 'AI', 'machine learning', 
  'blockchain', 'crypto', 'NFTs', 'DeFi', 'smart contracts', 'Web3',
  'career advice', 'productivity', 'learning', 'motivation', 'work-life balance',
  'startups', 'entrepreneurship', 'business', 'marketing', 'finance', 'investing',
  'health', 'fitness', 'mental health', 'relationships', 'communication',
  'travel', 'food', 'cooking', 'music', 'movies', 'books', 'gaming',
  'science', 'physics', 'chemistry', 'biology', 'astronomy', 'history',
  'philosophy', 'psychology', 'sociology', 'economics', 'politics',
  'art', 'design', 'photography', 'writing', 'creativity',
  'data science', 'cybersecurity', 'cloud computing', 'DevOps', 'databases',
  'JavaScript', 'Python', 'React', 'Node.js', 'TypeScript',
  'meditation', 'yoga', 'sleep', 'nutrition', 'weight loss',
  'real estate', 'stocks', 'retirement', 'budgeting', 'taxes',
  'leadership', 'management', 'teamwork', 'negotiation', 'public speaking',
  'dating', 'marriage', 'parenting', 'friendship', 'family',
  'climate change', 'sustainability', 'renewable energy', 'electric vehicles',
  'space exploration', 'quantum computing', 'robotics', 'automation',
  'podcasts', 'YouTube', 'streaming', 'social media', 'content creation',
  'fashion', 'interior design', 'architecture', 'gardening', 'DIY projects',
  'languages', 'culture', 'traditions', 'religion', 'spirituality',
  'sports', 'basketball', 'football', 'soccer', 'tennis', 'golf',
  'pets', 'dogs', 'cats', 'wildlife', 'nature',
  'coffee', 'wine', 'beer', 'cocktails', 'tea',
  'minimalism', 'organization', 'decluttering', 'time management',
  'freelancing', 'remote work', 'side hustles', 'passive income',
  'networking', 'personal branding', 'LinkedIn', 'resumes', 'interviews'
];

const templates = [
  "Hey, I've been curious about {topic} lately. Can you explain the basics to me like I'm just getting started?",
  "So my friend keeps talking about {topic} and I feel left out. What's the deal with it?",
  "I'm thinking about getting into {topic} but not sure if it's worth my time. What do you think?",
  "Can you break down {topic} for someone who knows absolutely nothing about it?",
  "What's your honest opinion on {topic}? Is it overhyped or actually useful?",
  "I need to explain {topic} to my parents. How would you put it in simple terms?",
  "Been seeing a lot about {topic} on social media. Is it actually as important as people say?",
  "I'm writing a blog post about {topic}. What are the key points I should cover?",
  "What are some common misconceptions about {topic} that people usually get wrong?",
  "If I wanted to become an expert in {topic}, where should I start?",
  "How has {topic} changed in the last few years? What's different now?",
  "What's the future of {topic} looking like? Any predictions?",
  "I had a debate with someone about {topic}. Can you give me some good arguments?",
  "What are the pros and cons of {topic} that most people don't talk about?",
  "How does {topic} actually work behind the scenes?",
  "I'm confused about {topic}. Everyone seems to have different opinions. What's the truth?",
  "Can you recommend some resources for learning more about {topic}?",
  "What mistakes do beginners usually make when getting into {topic}?",
  "How is {topic} different from what most people think it is?",
  "I've been procrastinating on learning {topic}. Can you motivate me to start?",
  "What's something surprising about {topic} that most people don't know?",
  "How would you explain {topic} to a 10-year-old?",
  "I'm skeptical about {topic}. Change my mind?",
  "What are the ethical considerations around {topic}?",
  "How does {topic} impact everyday life for regular people?",
  "What's the biggest challenge facing {topic} right now?",
  "Can you compare {topic} to something I might already understand?",
  "What would happen if {topic} didn't exist?",
  "How do professionals in {topic} actually spend their day?",
  "What's the most exciting development in {topic} recently?",
  "I want to switch careers to something related to {topic}. Is it realistic?",
  "What skills do I need to be good at {topic}?",
  "How long does it typically take to get good at {topic}?",
  "What's the community around {topic} like? Is it welcoming to newcomers?",
  "I tried learning {topic} before but gave up. Any tips for staying motivated?",
  "What tools or software do people use for {topic}?",
  "How much money can you actually make with {topic}?",
  "Is {topic} something that will still be relevant in 10 years?",
  "What's the relationship between {topic} and other related fields?",
  "Can you give me a real-world example of how {topic} is used?",
  "What's the hardest part about {topic} that nobody warns you about?",
  "How do I know if {topic} is right for me?",
  "What's the minimum I need to know about {topic} to not sound clueless?",
  "Are there any free ways to learn {topic} or do I need to pay for courses?",
  "What's the difference between being okay at {topic} and being really good?",
  "How has your understanding of {topic} changed over time?",
  "What would you tell your younger self about {topic}?",
  "Is there anything about {topic} that's actually overrated?",
  "What's the best way to practice {topic} on my own?",
  "How do I find other people interested in {topic} to learn with?"
];

const personalQuestions = [
  "I've been feeling really stressed lately. What are some ways to actually relax that work?",
  "How do you stay productive when you're just not feeling it?",
  "I keep starting projects but never finishing them. How do I fix this?",
  "What's the best way to learn something new when you have a full-time job?",
  "I'm an introvert but need to network for my career. Any tips?",
  "How do you deal with imposter syndrome? It's really getting to me",
  "I want to read more books but always end up scrolling my phone instead",
  "What's a good morning routine that doesn't require waking up at 5am?",
  "How do you make friends as an adult? It seems so much harder than when I was younger",
  "I'm terrible at managing my money. Where do I even start?",
  "How do you know when it's time to quit your job?",
  "I want to be more creative but feel like I'm not a creative person",
  "What's the best way to handle criticism without getting defensive?",
  "How do you stay motivated when progress is really slow?",
  "I have too many interests and can't focus on just one thing",
  "How do you make big life decisions without overthinking everything?",
  "I'm always tired even when I sleep enough. What could be wrong?",
  "How do you deal with people who are negative all the time?",
  "I want to start exercising but hate going to the gym",
  "What's the best way to learn from failure instead of just feeling bad about it?",
  "How do you balance being ambitious with being content with what you have?",
  "I'm scared of public speaking but need to do it for work",
  "How do you stop comparing yourself to others on social media?",
  "I want to travel more but feel guilty about spending money on it",
  "How do you maintain long-distance friendships?",
  "I'm always late to everything. How do I fix this?",
  "What's the best way to give feedback without hurting someone's feelings?",
  "How do you deal with uncertainty about the future?",
  "I want to be more confident but don't know where to start",
  "How do you know if you're in the right career?",
  "I'm terrible at small talk. Any tips for being better at conversations?",
  "How do you stop procrastinating on important things?",
  "I want to be healthier but don't have time to cook",
  "How do you deal with feeling stuck in life?",
  "What's the best way to set boundaries with family?",
  "I'm always anxious about things that haven't happened yet",
  "How do you stay focused in a world full of distractions?",
  "I want to learn a new language but keep giving up",
  "How do you deal with regret about past decisions?",
  "What's the best way to build good habits that actually stick?"
];

const questions = [];

// Generate topic-based questions
for (const topic of topics) {
  for (const template of templates) {
    questions.push(template.replace(/{topic}/g, topic));
  }
}

// Add personal questions
questions.push(...personalQuestions);

// Add more varied questions
const moreQuestions = [
  "What's something you wish more people understood?",
  "If you could master any skill instantly, what would it be and why?",
  "What's the most useful piece of advice you've ever received?",
  "How do you think technology will change in the next decade?",
  "What's a popular opinion that you disagree with?",
  "If you had to explain the internet to someone from 100 years ago, how would you do it?",
  "What's something that seems simple but is actually really complex?",
  "How do you think education should change to prepare people for the future?",
  "What's the most interesting thing you've learned recently?",
  "If you could solve one global problem, what would it be?",
  "What makes something go viral on the internet?",
  "How do you think remote work will evolve?",
  "What's the difference between being smart and being wise?",
  "How do you evaluate whether information online is trustworthy?",
  "What's something that's changed your perspective on life?",
  "How do you think AI will affect creative industries?",
  "What's the best way to learn from people who disagree with you?",
  "How do you balance being open-minded with having strong opinions?",
  "What's something that's harder than it looks?",
  "How do you think social media has changed society?",
  "What's the most underrated skill in today's world?",
  "How do you stay curious as you get older?",
  "What's something that everyone should learn but few people do?",
  "How do you think the concept of work will change in the future?",
  "What's the best way to have difficult conversations?",
  "How do you know when you're making progress on something?",
  "What's something that's easier than it looks?",
  "How do you think privacy will evolve in the digital age?",
  "What's the best way to learn from mistakes?",
  "How do you balance short-term and long-term thinking?",
];

questions.push(...moreQuestions);

// Shuffle questions
for (let i = questions.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [questions[i], questions[j]] = [questions[j], questions[i]];
}

// Write to file
fs.writeFileSync('question.txt', questions.join('\n'));
console.log(`Generated ${questions.length} questions`);
