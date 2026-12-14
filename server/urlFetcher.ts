import dns from 'node:dns/promises';
import net from 'node:net';
import * as cheerio from 'cheerio';
import type { ExtractedArticleMeta } from '../src/shared/types.ts';

export interface FetchedUrlSuccess {
  accessible: true;
  meta: ExtractedArticleMeta;
  extractedText: string;
}

export interface FetchedUrlFailure {
  accessible: false;
  reason: string;
  suggestion: string;
  url: string;
}

export type FetchedUrlOutcome = FetchedUrlSuccess | FetchedUrlFailure;

const MAX_REDIRECTS = 3;
const FETCH_TIMEOUT_MS = 10000;
const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2 MB
const MIN_READABLE_CHARS = 160;

function isPrivateOrBlockedIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmark
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isPrivateOrBlockedIp(ip: string): boolean {
  const cleaned = ip.replace(/^\[|\]$/g, '').toLowerCase();
  if (net.isIPv4(cleaned)) {
    return isPrivateOrBlockedIpv4(cleaned);
  }
  if (net.isIPv6(cleaned)) {
    if (cleaned === '::1' || cleaned === '::') return true;
    if (cleaned.startsWith('::ffff:')) {
      const mappedV4 = cleaned.slice('::ffff:'.length);
      if (net.isIPv4(mappedV4)) return isPrivateOrBlockedIpv4(mappedV4);
    }
    if (cleaned.startsWith('fc') || cleaned.startsWith('fd')) return true; // ULA fc00::/7
    if (cleaned.startsWith('fe8') || cleaned.startsWith('fe9') || cleaned.startsWith('fea') || cleaned.startsWith('feb')) {
      return true; // Link-local fe80::/10
    }
    return false;
  }
  return true;
}

async function validatePublicHttpUrl(rawUrl: string): Promise<{ ok: true; parsed: URL } | { ok: false; reason: string }> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { ok: false, reason: 'The provided text is not a valid web URL. Include https:// or http://.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, reason: 'Only public http:// and https:// web URLs are supported.' };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, reason: 'URLs containing embedded credentials cannot be accessed.' };
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    return { ok: false, reason: 'Local or private network addresses cannot be fetched.' };
  }

  if (net.isIP(hostname)) {
    if (isPrivateOrBlockedIp(hostname)) {
      return { ok: false, reason: 'Private, loopback, or reserved IP addresses cannot be fetched.' };
    }
    return { ok: true, parsed };
  }

  try {
    const records = await dns.lookup(hostname, { all: true });
    if (!records || records.length === 0) {
      return { ok: false, reason: 'Could not resolve the website domain name.' };
    }
    for (const rec of records) {
      if (isPrivateOrBlockedIp(rec.address)) {
        return { ok: false, reason: 'The domain resolved to a restricted network address.' };
      }
    }
  } catch {
    return { ok: false, reason: 'Could not reach or resolve the domain name.' };
  }

  return { ok: true, parsed };
}

async function readLimitedText(response: Response, maxBytes: number): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) {
    return await response.text();
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error('PAGE_TOO_LARGE');
      }
      chunks.push(value);
    }
  }
  const decoder = new TextDecoder('utf-8', { fatal: false });
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return decoder.decode(merged);
}

export async function fetchReadableArticle(rawUrl: string): Promise<FetchedUrlOutcome> {
  let currentUrl = rawUrl.trim();
  if (!/^https?:\/\//i.test(currentUrl) && /^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(currentUrl)) {
    currentUrl = `https://${currentUrl}`;
  }

  for (let redirectCount = 0; redirectCount <= MAX_REDIRECTS; redirectCount++) {
    const validation = await validatePublicHttpUrl(currentUrl);
    if (!validation.ok) {
      return {
        accessible: false,
        reason: validation.reason,
        suggestion: 'Check the URL or paste the article headline and body into Text Analysis mode.',
        url: currentUrl,
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(validation.parsed.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; TruthLensVerifier/1.0; +https://truthlens.local)',
          Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      clearTimeout(timer);

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) {
          return {
            accessible: false,
            reason: 'The link redirected without a valid destination.',
            suggestion: 'Copy the article text directly and submit it in Text Analysis mode.',
            url: currentUrl,
          };
        }
        currentUrl = new URL(location, validation.parsed).toString();
        continue;
      }

      if (response.status === 401 || response.status === 403 || response.status === 429) {
        return {
          accessible: false,
          reason: `The publisher blocked automated access (HTTP ${response.status}) or requires a subscription/captcha.`,
          suggestion: 'Please copy the article text from your browser and paste it into Text Analysis mode.',
          url: currentUrl,
        };
      }

      if (!response.ok) {
        return {
          accessible: false,
          reason: `The website returned HTTP status ${response.status} and could not be read.`,
          suggestion: 'Verify the URL is active or paste the article text directly into Text Analysis mode.',
          url: currentUrl,
        };
      }

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('text/html') && !contentType.includes('application/xhtml') && !contentType.includes('text/plain')) {
        return {
          accessible: false,
          reason: 'This URL points to a non-article file type (such as a PDF, binary, or media stream) that cannot be parsed directly.',
          suggestion: 'Paste the text excerpt you want verified into Text Analysis mode.',
          url: currentUrl,
        };
      }

      const rawBody = await readLimitedText(response, MAX_BODY_BYTES);

      if (contentType.includes('text/plain')) {
        const cleanedPlain = rawBody.replace(/\s+/g, ' ').trim();
        if (cleanedPlain.length < MIN_READABLE_CHARS) {
          return {
            accessible: false,
            reason: 'The page contained too little readable text to analyze reliably.',
            suggestion: 'Paste the full article or claim into Text Analysis mode.',
            url: currentUrl,
          };
        }
        const trimmedText = cleanedPlain.slice(0, 14000);
        return {
          accessible: true,
          meta: {
            url: validation.parsed.toString(),
            title: validation.parsed.hostname,
            siteName: validation.parsed.hostname,
            publicationDate: '',
            excerpt: trimmedText.slice(0, 260),
            wordCount: trimmedText.split(/\s+/).length,
          },
          extractedText: trimmedText,
        };
      }

      const $ = cheerio.load(rawBody);
      $('script, style, noscript, svg, iframe, nav, footer, aside, form, [aria-hidden="true"]').remove();

      const title =
        $('meta[property="og:title"]').attr('content')?.trim() ||
        $('meta[name="twitter:title"]').attr('content')?.trim() ||
        $('h1').first().text().trim() ||
        $('title').first().text().trim() ||
        validation.parsed.hostname;

      const siteName =
        $('meta[property="og:site_name"]').attr('content')?.trim() ||
        validation.parsed.hostname.replace(/^www\./, '');

      const publicationDate =
        $('meta[property="article:published_time"]').attr('content')?.trim() ||
        $('meta[name="pubdate"]').attr('content')?.trim() ||
        $('meta[name="publish-date"]').attr('content')?.trim() ||
        $('meta[name="date"]').attr('content')?.trim() ||
        $('time[datetime]').first().attr('datetime')?.trim() ||
        $('time').first().text().trim() ||
        '';

      const description =
        $('meta[property="og:description"]').attr('content')?.trim() ||
        $('meta[name="description"]').attr('content')?.trim() ||
        '';

      // Extract article body paragraphs cleanly
      const primaryContainer = $('article').first().length
        ? $('article').first()
        : $('main').first().length
          ? $('main').first()
          : $('[role="main"]').first().length
            ? $('[role="main"]').first()
            : $('body');

      const paragraphs: string[] = [];
      primaryContainer.find('h1, h2, h3, p, li').each((_, el) => {
        const text = $(el).text().replace(/\s+/g, ' ').trim();
        if (text.length >= 25) {
          paragraphs.push(text);
        }
      });

      const joinedText = paragraphs.length > 0
        ? paragraphs.join('\n\n')
        : primaryContainer.text().replace(/\s+/g, ' ').trim();

      const combined = [title, description, joinedText]
        .filter(Boolean)
        .join('\n\n')
        .slice(0, 14000)
        .trim();

      if (joinedText.length < MIN_READABLE_CHARS) {
        return {
          accessible: false,
          reason: 'This page appears to require JavaScript rendering, login, or a paywall before displaying its article body.',
          suggestion: 'Please copy the article text directly and paste it into Text Analysis mode.',
          url: currentUrl,
        };
      }

      return {
        accessible: true,
        meta: {
          url: validation.parsed.toString(),
          title: title.slice(0, 220),
          siteName: siteName.slice(0, 100),
          publicationDate: publicationDate.slice(0, 64),
          excerpt: (description || joinedText).slice(0, 280),
          wordCount: combined.split(/\s+/).filter(Boolean).length,
        },
        extractedText: combined,
      };
    } catch (err) {
      clearTimeout(timer);
      const message = err instanceof Error ? err.message : '';
      if (message === 'PAGE_TOO_LARGE') {
        return {
          accessible: false,
          reason: 'The webpage exceeded the 2 MB extraction limit.',
          suggestion: 'Paste the relevant article paragraphs directly into Text Analysis mode.',
          url: currentUrl,
        };
      }
      if (err instanceof Error && err.name === 'AbortError') {
        return {
          accessible: false,
          reason: 'Timed out while waiting for the website to respond.',
          suggestion: 'Try again shortly or paste the article text into Text Analysis mode.',
          url: currentUrl,
        };
      }
      return {
        accessible: false,
        reason: 'Unable to retrieve readable article content from this website.',
        suggestion: 'Please paste the article text into Text Analysis mode for analysis.',
        url: currentUrl,
      };
    }
  }

  return {
    accessible: false,
    reason: 'Too many redirects occurred while attempting to reach the URL.',
    suggestion: 'Paste the final destination URL or copy the article text into Text Analysis mode.',
    url: currentUrl,
  };
}
