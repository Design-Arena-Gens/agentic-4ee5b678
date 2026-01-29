import { NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';

export async function GET() {
  try {
    const url = 'https://ise2026.mapyourshow.com/8_0/explore/exhibitor-gallery.cfm?featured=false';

    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    const $ = cheerio.load(response.data);
    const emails = new Set<string>();

    // Extract emails from various patterns
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;

    // Search in text content
    $('body').find('*').each((_, element) => {
      const text = $(element).text();
      const matches = text.match(emailRegex);
      if (matches) {
        matches.forEach(email => emails.add(email.toLowerCase()));
      }
    });

    // Search in href attributes
    $('a[href^="mailto:"]').each((_, element) => {
      const href = $(element).attr('href');
      if (href) {
        const email = href.replace('mailto:', '').split('?')[0].toLowerCase();
        if (email.match(emailRegex)) {
          emails.add(email);
        }
      }
    });

    // Search in all text nodes and attributes
    const html = response.data;
    const htmlMatches = html.match(emailRegex);
    if (htmlMatches) {
      htmlMatches.forEach((email: string) => emails.add(email.toLowerCase()));
    }

    // Get exhibitor data
    const exhibitors: any[] = [];

    $('.exhibitor-item, .exhibitor, .company-item, [class*="exhibitor"]').each((_, element) => {
      const $el = $(element);
      const name = $el.find('.company-name, .exhibitor-name, h2, h3, [class*="name"]').first().text().trim();
      const email = $el.find('a[href^="mailto:"]').attr('href')?.replace('mailto:', '').split('?')[0];
      const website = $el.find('a[href^="http"]').attr('href');

      if (name || email) {
        exhibitors.push({
          name: name || 'N/A',
          email: email || null,
          website: website || null
        });
      }
    });

    return NextResponse.json({
      success: true,
      emails: Array.from(emails).sort(),
      exhibitors: exhibitors.length > 0 ? exhibitors : null,
      total: emails.size,
      message: emails.size === 0 ? 'No emails found. The page may require JavaScript or have dynamic content.' : undefined
    });

  } catch (error: any) {
    console.error('Scraping error:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      emails: [],
      total: 0
    }, { status: 500 });
  }
}
