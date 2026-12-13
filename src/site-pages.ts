export const sitePages = {
  newToBasketball: {
    path: '/new-players', label: 'New to basketball', title: 'New Players',
    intro: 'Wildcats welcomes boys and girls, whether they’re picking up a basketball for the first time or have played before. Find out how to join, what a season looks like and how we can help your child get started.',
  },
  costs: {
    path: '/what-it-costs', label: 'Costs', title: 'What it costs to play',
    intro: 'Planning a season with the Wildcats? See what club fees cover, when Basketball Queensland and RedCity Roar fees are due, and what to budget for a uniform.',
  },
  uniforms: {
    path: '/new-players/uniforms', label: 'Uniforms', title: 'Wildcats uniforms',
    intro: 'All players need a Wildcats playing singlet and shorts, while training singlets are optional. To help keep costs down, uniforms can be reused across seasons, and we offer second-hand uniforms and free size swaps for uniforms in good condition. See what’s available and how to order below.',
  },
  training: {
    path: '/new-players/training', label: 'Training', title: 'Wildcats training', searchKeywords: 'New players',
    intro: 'Wildcats teams generally train on weekday afternoons and evenings at Redlands PCYC. Check with your coach for your team’s day and time.',
  },
  locations: {
    path: '/new-players/locations', label: 'Locations', title: 'Where we train and play', searchKeywords: 'Training and game venues',
    intro: 'Find the venues used for Wildcats training and games, and check where to go before your first session.',
  },
  teams: {
    path: '/team-information', label: 'Our Teams', title: 'Our Teams', searchKeywords: 'Season resources',
    intro: 'Find the season information Wildcats players and families need to prepare for training and game day.',
  },
  hallOfFame: {
    path: '/hall-of-fame', label: 'Hall of Fame', title: 'Hall of Fame',
    intro: 'Celebrating Wildcats teams that earned medals in season finals.',
  },
  about: {
    path: '/about-us', label: 'About the Wildcats', title: 'About the Wildcats',
    intro: 'Capalaba Wildcats is a basketball club for young players in the Redlands.',
  },
  coaches: {
    path: '/about-us/coaches', label: 'Our Coaches', title: 'Our Coaches',
    intro: 'Our coaches help Wildcats players build their basketball skills and learn to play as a team.',
  },
  committee: {
    path: '/about-us/committee', label: 'Committee', title: 'Meet the Wildcats committee', searchKeywords: 'Club volunteers',
    intro: 'Get to know the volunteers who organise the club and support Wildcats players, coaches, and families.',
  },
  support: {
    path: '/about-us/support-us', label: 'Support us', title: 'Support us',
    intro: 'Support Wildcats basketball by volunteering your time or getting involved as a sponsor.',
  },
  contact: {
    path: '/contact', label: 'Contact us', title: 'Contact Capalaba Wildcats', searchKeywords: 'Club enquiries',
    intro: 'Get in touch if you have a question about joining, training, teams, or the club.',
  },
  signUp: {
    path: '/sign-up', label: 'Register your interest', title: 'Register your interest',
    intro: 'Tell us who’s interested in playing for the Wildcats.',
  },
} as const

export const newPlayerPages = {
  ageGroups: { path: '/new-players/age-groups', label: 'Age groups', title: 'Age Groups' },
  seasons: { path: '/new-players/basketball-seasons', label: 'Basketball seasons', title: 'Seasons' },
  tryOuts: { path: '/new-players/try-outs', label: 'Tryouts', title: 'Tryouts' },
  trainingAndGames: { path: '/new-players/training-and-game-days', label: 'Training & games', title: 'Court Time' },
  basketballConnect: { path: '/new-players/basketball-connect', label: 'Basketball Connect', title: 'Basketball Connect' },
} as const
