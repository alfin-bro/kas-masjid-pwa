export const SITE_ORIGIN = 'https://dkm-babul-jannah.netlify.app';
export const DEFAULT_SEO_TITLE = 'Masjid Babul Jannah - Transparansi Kas, Kajian & Portal Jamaah';
export const DEFAULT_SEO_DESC = 'Portal resmi Masjid Babul Jannah Mustika Park Place, Setu - Bekasi. Pantau transparansi kas operasional, pembangunan, Majelis Taklim, jadwal kajian, Jumat Berkah, dan Kabar Warga secara real-time.';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-logo-masjid.png`;

function toAbsoluteUrl(pathOrUrl) {
  if (!pathOrUrl) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(pathOrUrl) || /^data:/i.test(pathOrUrl)) return pathOrUrl;
  const clean = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_ORIGIN}${clean}`;
}

function upsertMeta(attrName, attrVal, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrVal}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function setDynamicJsonLd(id, payload) {
  const scriptId = `jsonld-${id}`;
  let el = document.getElementById(scriptId);
  if (!payload) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.id = scriptId;
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(payload);
}

export function updateSeoMeta({
  title = DEFAULT_SEO_TITLE,
  description = DEFAULT_SEO_DESC,
  path = '/',
  image = DEFAULT_OG_IMAGE,
  imageAlt = 'Logo Masjid Babul Jannah Mustika Park Place Setu Bekasi',
  type = 'website',
  robots = 'index, follow, max-image-preview:large'
} = {}) {
  const canonicalUrl = `${SITE_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
  const ogImg = /^data:/i.test(image) ? DEFAULT_OG_IMAGE : toAbsoluteUrl(image);

  document.title = title;
  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', robots);

  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:site_name', 'Masjid Babul Jannah');
  upsertMeta('property', 'og:locale', 'id_ID');
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', ogImg);
  upsertMeta('property', 'og:image:secure_url', ogImg);
  upsertMeta('property', 'og:image:alt', imageAlt);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', ogImg);
  upsertMeta('name', 'twitter:image:alt', imageAlt);
}

export function syncEventsJsonLd(events = []) {
  if (!Array.isArray(events) || !events.length) {
    setDynamicJsonLd('events', null);
    return;
  }
  const graph = events.slice(0, 10).map((e) => {
    const imgPath = e.poster || (e.group === 'ibu' ? '/assets/kajian-ibu.jpg' : (e.group === 'umum' ? '/assets/jumat-berkah.jpg' : '/assets/kajian-bapak.jpg'));
    const imgUrl = /^data:/i.test(imgPath) ? DEFAULT_OG_IMAGE : toAbsoluteUrl(imgPath);
    return {
      '@type': 'Event',
      name: e.title,
      description: e.desc || `${e.kind} bersama ${e.speaker} di Masjid Babul Jannah`,
      startDate: e.date,
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      eventStatus: 'https://schema.org/EventScheduled',
      image: [imgUrl, DEFAULT_OG_IMAGE],
      location: {
        '@type': 'Place',
        name: `${e.place || 'Masjid Babul Jannah'}, Masjid Babul Jannah`,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Mustika Park Place',
          addressLocality: 'Setu, Bekasi',
          addressRegion: 'Jawa Barat',
          addressCountry: 'ID'
        }
      },
      organizer: {
        '@type': 'Organization',
        name: 'DKM Masjid Babul Jannah',
        url: SITE_ORIGIN,
        logo: `${SITE_ORIGIN}/icon-512.png`
      },
      performer: {
        '@type': 'Person',
        name: e.speaker || 'Pengurus DKM Babul Jannah'
      }
    };
  });
  setDynamicJsonLd('events', {
    '@context': 'https://schema.org',
    '@graph': graph
  });
}
