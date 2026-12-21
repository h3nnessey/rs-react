import type { ArticleDetails } from '../../src/api';

export const PAGE_SIZE = 10;

type ArticleSeed = Pick<ArticleDetails, 'title' | 'summary' | 'news_site'>;

const articleSeeds: readonly ArticleSeed[] = [
  {
    title: 'Artemis II crew completes lunar mission rehearsal',
    summary:
      'The four astronauts practiced every phase of their flight around the Moon during a full mission simulation in Houston.',
    news_site: 'Orbital Press',
  },
  {
    title: 'Orbital station resupply mission lifts off',
    summary:
      'A cargo freighter carrying experiments and provisions is on its way to the International Space Station.',
    news_site: 'Lunar Ledger',
  },
  {
    title: 'Lunar Gateway propulsion module passes design review',
    summary:
      'Engineers cleared the power and propulsion element for the next stage of hardware integration.',
    news_site: 'Deep Space Daily',
  },
  {
    title: 'Mars helicopter prepares for next autonomous flight',
    summary:
      'The small rotorcraft will scout a new valley and collect close-up images of layered rocks.',
    news_site: 'Red Planet Review',
  },
  {
    title: 'New space telescope begins calibration campaign',
    summary:
      'Mission controllers are focusing the observatory on bright reference stars before science observations start.',
    news_site: 'Orbital Press',
  },
  {
    title: 'Commercial crew capsule docks with station',
    summary:
      'The four-person crew will spend six months conducting microgravity research aboard the orbiting laboratory.',
    news_site: 'Lunar Ledger',
  },
  {
    title: 'Europa Clipper team tunes flyby software',
    summary:
      'New navigation code will help the spacecraft thread its path between Jupiter and its icy moon.',
    news_site: 'Deep Space Daily',
  },
  {
    title: 'Rocket engine completes long-duration hot fire',
    summary:
      "The test campaign validated the engine's throttle range and restart capability ahead of a future flight.",
    news_site: 'Red Planet Review',
  },
  {
    title: 'Weather satellite launches aboard reusable booster',
    summary:
      'The spacecraft will track storms and wildfires across the Pacific region from geostationary orbit.',
    news_site: 'Orbital Press',
  },
  {
    title: 'Deep-space antenna network expands coverage',
    summary:
      'A new dish in the southern hemisphere closes a communications gap during critical mission events.',
    news_site: 'Lunar Ledger',
  },
  {
    title: 'Artemis II launch team rehearses countdown',
    summary:
      'Flight controllers ran the final launch-day timeline with the crew inside the spacecraft.',
    news_site: 'Deep Space Daily',
  },
  {
    title: 'Private lunar lander targets ocean of storms',
    summary:
      "The lander carries six payloads designed to study the Moon's volcanic history and radiation environment.",
    news_site: 'Red Planet Review',
  },
  {
    title: 'Spacewalk upgrades station power system',
    summary:
      'Two astronauts installed a new solar array mounting bracket during a six-hour excursion outside the station.',
    news_site: 'Orbital Press',
  },
  {
    title: 'Mars sample tubes sealed for return',
    summary:
      'The Perseverance rover has cached a final rock core in its depot for a future retrieval campaign.',
    news_site: 'Lunar Ledger',
  },
  {
    title: 'Exoplanet observatory spots atmospheric water',
    summary:
      'The telescope detected the signature of water vapor in the spectrum of a warm gas giant.',
    news_site: 'Deep Space Daily',
  },
  {
    title: 'Cargo spacecraft departs station after resupply',
    summary:
      'The freighter will re-enter the atmosphere over the Pacific carrying discarded equipment.',
    news_site: 'Red Planet Review',
  },
  {
    title: 'Lunar rover prototype tests autonomous navigation',
    summary:
      'The four-wheeled vehicle steered around boulders and mapped a simulated crater in the Arizona desert.',
    news_site: 'Orbital Press',
  },
  {
    title: 'Reusable booster lands after satellite mission',
    summary:
      'The first-stage rocket returned to its coastal landing pad minutes after sending a radar satellite on its way.',
    news_site: 'Lunar Ledger',
  },
  {
    title: 'Solar sail demonstrator deploys in orbit',
    summary:
      'The reflective sail unfurled to the size of a tennis court to test propellant-free maneuvering.',
    news_site: 'Deep Space Daily',
  },
  {
    title: 'Astronaut science experiments return to Earth',
    summary:
      'Researchers will analyze protein crystals and plant samples that grew aboard the station.',
    news_site: 'Red Planet Review',
  },
  {
    title: 'Artemis II rocket stacked for launch campaign',
    summary:
      'The core stage and twin solid boosters are assembled inside the Vehicle Assembly Building.',
    news_site: 'Orbital Press',
  },
  {
    title: 'Lunar south pole mission selects landing site',
    summary:
      'The robotic probe will touch down near a shadowed crater to search for accessible ice deposits.',
    news_site: 'Lunar Ledger',
  },
  {
    title: 'Mars relay orbiter enters science orbit',
    summary:
      'The spacecraft fired its main engine to settle into a circular path above the red planet.',
    news_site: 'Deep Space Daily',
  },
  {
    title: 'Telescope captures birth of distant stars',
    summary:
      'Infrared images reveal columns of gas and dust where new stars are forming in a nearby galaxy.',
    news_site: 'Red Planet Review',
  },
  {
    title: 'Orbital debris tracker begins operations',
    summary: 'The radar network can detect and characterize small objects in low Earth orbit.',
    news_site: 'Orbital Press',
  },
];

const firstPublishedAt = Date.UTC(2026, 11, 20, 12, 0);
const hourInMilliseconds = 60 * 60 * 1000;

export const articles: readonly ArticleDetails[] = articleSeeds.map((seed, index) => {
  const id = 101 + index;

  return {
    id,
    title: seed.title,
    summary: seed.summary,
    news_site: seed.news_site,
    url: `https://news.example.test/stories/${id}`,
    image_url: `https://images.example.test/articles/${id}.svg`,
    published_at: new Date(firstPublishedAt - index * hourInMilliseconds).toISOString(),
  };
});

export const TOTAL_PAGES = Math.ceil(articles.length / PAGE_SIZE);

export const articlesForPage = (pageNumber: number) => {
  const start = (pageNumber - 1) * PAGE_SIZE;

  return articles.slice(start, start + PAGE_SIZE);
};

export const articlesMatching = (query: string) => {
  const needle = query.trim().toLocaleLowerCase('en-US');

  return articles.filter(
    (article) =>
      article.title.toLocaleLowerCase('en-US').includes(needle) ||
      article.summary.toLocaleLowerCase('en-US').includes(needle),
  );
};

export const getArticleByTitle = (title: string) => {
  const article = articles.find((candidate) => candidate.title === title);

  if (!article) {
    throw new Error(`No fixture article has the title "${title}".`);
  }

  return article;
};
