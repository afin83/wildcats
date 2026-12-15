import { newPlayerPages } from './site-pages'
import { teamGroups } from './team-groups'
import huddle from './assets/new-players/intro-team.jpg'
import tipoff from './assets/home/game-desktop-hero.webp'
import drive from './assets/home/voucher-game-hero.webp'
import shot from './assets/home/team-under-18-hero.webp'

export const photos = {
  huddle: { src: huddle, alt: 'Junior basketball players in a team huddle on court' },
  tipoff: { src: tipoff, alt: 'Two players jumping for the ball at tip-off', position: '50% 36%' },
  drive: { src: drive, alt: 'A player dribbling past a defender', position: '50% 34%' },
  shot: { src: shot, alt: 'A player shooting close to the basket' },
}

type Guide = {
  heading: string
  intro: string
  sections: { title: string; paragraphs: string[] }[]
  hero: keyof typeof photos
  video?: { src: string; captions: string }
}

const guides: Record<number, Guide> = {
  10: {
    hero: 'huddle',
    heading: 'Their first game',
    intro: 'For many kids, Under 10s is their first experience playing a team sport. It’s a great opportunity to make friends, build confidence and discover a love of basketball. No previous experience is needed.',
    sections: [
      {
        title: 'What to expect',
        paragraphs: [
          'Under 10s is our youngest age group, with a focus on learning the fundamentals in a fun, supportive environment.',
          'At training, kids learn to dribble, pass, shoot and defend, while developing their coordination and learning to play as a team.',
          'Games are played on a full-sized court over four 10-minute quarters. A smaller basketball, lower rims and a closer free-throw line make the game more accessible for younger players.',
          'While games are competitive, there’s a strong emphasis on learning. You’ll often see referees take a moment to explain a mistake and help players understand what to do next time.',
        ],
      },
      {
        title: 'Boys and girls',
        paragraphs: [
          'Depending on registration numbers, teams may be mixed. Where we have enough players, we’ll form separate girls’ and boys’ teams.',
        ],
      },
      {
        title: 'What if my child is nervous?',
        paragraphs: [
          'It’s completely normal, especially if they’ve never played before or don’t know anyone on the team.',
          'Come along a little early, introduce your child to their coach and stay to watch training. Sometimes all it takes is a friendly face and a few passes to feel comfortable.',
          'Those first few weeks are as much about making friends and finding their feet as they are about learning basketball.',
        ],
      },
    ],
  },
  12: {
    hero: 'tipoff',
    heading: 'Finding their feet',
    intro: 'Whether your child is moving up from Under 10s or picking up a basketball for the first time, Under 12s is a great age to make friends and discover how much fun it is to play as a team.',
    sections: [
      {
        title: 'What to expect',
        paragraphs: [
          'Under 12s is still very much an introduction to basketball. While some kids will have a season or two under their belt, just as many will be picking up a basketball for the first time.',
          'Coaches will continue to focus on the basics while introducing more of the game, helping kids understand how to move around the court, work together and make decisions with the ball.',
          'The pace picks up a little from Under 10s, but there’s still plenty of time to learn, make mistakes and have fun along the way.',
          'Games are played on Saturdays over four 10-minute quarters. Players move up to a full-height 10-foot rim but continue to use a size 5 basketball and a closer free-throw line.',
        ],
      },
      {
        title: 'Boys and girls',
        paragraphs: [
          'We have separate girls’ and boys’ teams in Under 12s. For kids coming from a mixed team, it’s a chance to get to know a new group of teammates.',
        ],
      },
      {
        title: 'What if my child has never played before?',
        paragraphs: [
          'It’s a common worry that everyone else will be a few seasons ahead, but plenty of kids start playing basketball in Under 12s. Through tryouts and team placements, our coaches will already have a good idea of your child’s experience and how to help them settle in.',
          'Having you there at training and games, especially in those first few weeks, can make a big difference. Sometimes a familiar face on the sidelines is all they need while they get to know their teammates and find their feet.',
        ],
      },
    ],
  },
  14: {
    hero: 'drive',
    heading: 'Growing into the game',
    intro: 'Under 14s is where many players start to develop their own style of play and a deeper understanding of basketball. It’s also a great age to get started, make new friends and enjoy being part of a team.',
    sections: [
      {
        title: 'What to expect',
        paragraphs: [
          'The pace and competitiveness of the game pick up in Under 14s. Players are getting stronger, more confident and starting to put their individual skills together as a team.',
          'Coaches will continue to develop the fundamentals while introducing more advanced skills, team plays and defensive strategies. Players will start to understand when to pass, when to shoot and how to create opportunities for their teammates.',
          'For players moving up from Under 12s, the biggest equipment change is moving to a size 6 basketball. Games continue to be played on Saturdays over four 10-minute quarters.',
        ],
      },
      {
        title: 'Boys and girls',
        paragraphs: [
          'We have separate girls’ and boys’ teams in Under 14s, with different divisions catering to a range of abilities and experience levels.',
        ],
      },
      {
        title: 'Is it too late to start playing?',
        paragraphs: [
          'Absolutely not. While some players will have a few years of basketball behind them, we regularly welcome new players in Under 14s. You might be surprised how quickly kids pick up the game, particularly if they’ve played other sports.',
          'Through tryouts and team placements, we’ll get a good understanding of your child’s ability and look to place them in a team that suits them. You’ll be amazed at how much they grow over the course of a season, both in their basketball skills and their confidence on the court.',
        ],
      },
    ],
  },
  16: {
    hero: 'tipoff',
    heading: 'Friday nights on court',
    intro: 'Whether you’re moving up from Under 14s or joining your first team, Under 16s is a chance to finish the school week on court with friends and get to know teammates from other schools.',
    sections: [
      {
        title: 'What to expect',
        paragraphs: [
          'The game gets quicker and more physical in Under 16s. At training, you’ll work on keeping control of the ball under pressure and making decisions when there’s less time and space.',
          'You’ll also start to see how much you can do for your teammates without the ball. A well-timed run can draw a defender away and give a teammate a clear path to the basket.',
          'If you’re moving up from Under 14s, games shift from Saturdays to Friday nights. You’ll still play four 10-minute quarters.',
        ],
      },
      {
        title: 'Boys and girls',
        paragraphs: [
          'We have separate girls’ and boys’ teams in Under 16s. Girls continue to play with a size 6 basketball, while boys move up to a size 7.',
        ],
      },
      {
        title: 'Is it too late to start playing?',
        paragraphs: [
          'No. It can feel like everyone else has been playing for years, but there’s plenty you can bring to a team from your first game.',
          'Tryouts give our coaches a chance to see what you’re comfortable with and help find a team that suits you. You might be surprised how quickly you go from wondering where to stand to calling for the ball.',
        ],
      },
    ],
  },
  18: {
    hero: 'drive',
    heading: 'Taking the lead',
    intro: 'With school getting busier, a night on court with friends can be a welcome break from study.',
    sections: [
      {
        title: 'What to expect',
        paragraphs: [
          'Moving up from Under 16s? Games shift from Friday to Tuesday nights. You’ll take more of a lead on court, whether that’s organising the defence or calling the next play.',
        ],
      },
      {
        title: 'Fitting basketball around school',
        paragraphs: [
          'Between exams and part-time jobs, basketball can sometimes take a back seat. That can mean fewer boys’ and girls’ teams in Under 18s. If you’re keen to play, get in touch early so we can talk through your options.',
        ],
      },
    ],
  },
  21: {
    hero: 'tipoff',
    heading: 'Your next season',
    intro: 'Once you’ve finished school, it can be harder to catch up with friends. Under 21s gives you a regular night to get together and play.',
    sections: [
      {
        title: 'What to expect',
        paragraphs: [
          'Games stay on Tuesday nights, just like Under 18s. If you work shifts or have evening classes, check the training time with us to see how it fits into your week.',
        ],
      },
      {
        title: 'Coming back after a break?',
        paragraphs: [
          'If you’ve taken time off for work, uni or an apprenticeship, you’re in good company. With more players juggling those commitments, we may have fewer teams for young women and men. Talk to us about what’s available this season.',
        ],
      },
    ],
  },
}

const base = newPlayerPages.ageGroups.path
export const calculatorPage = { path: `${base}/calculator`, label: 'Age group calculator', title: 'Age finder' }

export const ageGroupPages = teamGroups.map(({ age, gameDay }) => ({
  age, gameDay, guide: guides[age],
  path: `${base}/under-${age}s`,
  label: `Under ${age}s`,
  title: `Under ${age}s`,
}))
