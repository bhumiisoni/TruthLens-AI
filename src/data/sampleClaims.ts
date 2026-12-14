import type { InputMode } from '../shared/types';

export interface SampleClaim {
  id: string;
  title: string;
  category: string;
  mode: InputMode;
  content: string;
  hint: string;
}

export const SAMPLE_CLAIMS: SampleClaim[] = [
  {
    id: 'sample-nasa-jwst',
    title: 'JWST Exoplanet Carbon Dioxide Discovery',
    category: 'Science & Space',
    mode: 'headline',
    content:
      'NASA James Webb Space Telescope detected carbon dioxide in the atmosphere of an exoplanet for the first time.',
    hint: 'Tests scientific headline verification against primary agency announcements.',
  },
  {
    id: 'sample-5g-oxygen',
    title: 'Viral Forwarded Health Claim',
    category: 'Public Health',
    mode: 'text',
    content:
      'URGENT FORWARD: New 5G millimeter-wave cellular towers operate at 60 GHz which blocks human hemoglobin from absorbing oxygen, causing instant hypoxia in cities where 5G is turned on. Share before this gets deleted!',
    hint: 'Tests detection of fear-driven viral misinformation and physics/biology claims.',
  },
  {
    id: 'sample-outdated-pluto',
    title: 'Outdated Planetary Status Claim',
    category: 'Outdated Fact',
    mode: 'text',
    content:
      'According to official International Astronomical Union classifications, our solar system has nine major planets, with Pluto recognized as the ninth planet.',
    hint: 'Tests date-aware classification for information that was once true but changed.',
  },
  {
    id: 'sample-misleading-stat',
    title: 'Missing Context Economic Headline',
    category: 'Economics & Framing',
    mode: 'text',
    content:
      'Global shark attacks rose 100% in a single coastal town last summer after ice cream sales doubled, proving warmer ice cream weather drives shark aggression, while 90% of electric vehicles built 10 years ago are now off the road.',
    hint: 'Tests decomposition of multi-claim text and identification of misleading framing.',
  },
  {
    id: 'sample-url-who',
    title: 'WHO Fact Sheet URL Verification',
    category: 'URL Analysis',
    mode: 'url',
    content: 'https://www.who.int/news-room/fact-sheets/detail/climate-change-and-health',
    hint: 'Tests live webpage extraction and cross-source evidence verification.',
  },
];
