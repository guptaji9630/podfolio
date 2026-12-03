import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('SEO Meta Tags', () => {
  const indexHtmlPath = path.resolve(__dirname, '../index.html');
  const indexHtml = fs.readFileSync(indexHtmlPath, 'utf-8');

  it('index.html contains Open Graph tags', () => {
    expect(indexHtml).toContain('property="og:type"');
    expect(indexHtml).toContain('content="profile"');
    expect(indexHtml).toContain('property="og:title"');
    expect(indexHtml).toContain('property="og:description"');
    expect(indexHtml).toContain('property="og:image"');
    expect(indexHtml).toContain('property="og:url"');
  });

  it('index.html contains Twitter Card tags', () => {
    expect(indexHtml).toContain('name="twitter:card"');
    expect(indexHtml).toContain('content="summary_large_image"');
    expect(indexHtml).toContain('name="twitter:title"');
    expect(indexHtml).toContain('name="twitter:description"');
  });

  it('index.html contains JSON-LD Person schema', () => {
    expect(indexHtml).toContain('"@context": "https://schema.org"');
    expect(indexHtml).toContain('"@type": "Person"');
    expect(indexHtml).toContain('"name": "Abhishek Gupta"');
    expect(indexHtml).toContain('"jobTitle": "QA Automation Engineer"');
    expect(indexHtml).toContain('"knowsAbout"');
    expect(indexHtml).toContain('"worksFor"');
  });
});