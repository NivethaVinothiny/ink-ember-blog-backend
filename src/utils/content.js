const sanitizeHtml = require('sanitize-html');

const RICH = {
  allowedTags: [
    'h2', 'h3', 'h4', 'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's',
    'blockquote', 'ul', 'ol', 'li', 'a', 'img', 'pre', 'code', 'figure', 'figcaption',
  ],
  allowedAttributes: { a: ['href', 'target', 'rel'], img: ['src', 'alt'] },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesByTag: { img: ['http', 'https'] },
  allowProtocolRelative: false,
  transformTags: {
    a: (tag, attribs) => ({
      tagName: 'a',
      attribs: { ...attribs, target: '_blank', rel: 'noopener noreferrer nofollow' },
    }),
    div: 'p',
    h1: 'h2',
    h5: 'h4',
    h6: 'h4',
  },
};

/** Sanitise editor HTML so it is safe to render with dangerouslySetInnerHTML. */
const cleanHtml = (html) => sanitizeHtml(String(html || ''), RICH).trim();

/** Strip all tags and return readable text. */
function toText(html) {
  return sanitizeHtml(String(html || ''), { allowedTags: [], allowedAttributes: {} })
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const makeExcerpt = (html, max = 180) => {
  const text = toText(html);
  return text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, '')}…`;
};

const readingTime = (html) => Math.max(1, Math.round(toText(html).split(' ').filter(Boolean).length / 220));

/** Plain text only (names, titles, tags…) – removes any markup. */
const cleanText = (s) => toText(String(s || ''));

module.exports = { cleanHtml, toText, makeExcerpt, readingTime, cleanText };
