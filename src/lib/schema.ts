/**
 * Constructores de datos estructurados schema.org (JSON-LD).
 * Validar con https://validator.schema.org y https://search.google.com/test/rich-results
 */
import type { BlogPosting, BreadcrumbList, CollectionPage, Person, WebSite, Blog, Graph, Thing } from 'schema-dts';
import { SITE, AUTHOR } from '../site.config';
import { absUrl } from './url';

type S = URL | string | undefined;

export function personNode(site: S): Person {
  return {
    '@type': 'Person',
    '@id': absUrl('/#autor', site),
    name: AUTHOR.name,
    url: absUrl(AUTHOR.url, site),
    ...(AUTHOR.jobTitle ? { jobTitle: AUTHOR.jobTitle } : {}),
    ...(AUTHOR.sameAs.length ? { sameAs: AUTHOR.sameAs } : {}),
  };
}

export function websiteNode(site: S): WebSite {
  return {
    '@type': 'WebSite',
    '@id': absUrl('/#web', site),
    url: absUrl('/', site),
    name: SITE.name,
    description: SITE.description,
    inLanguage: SITE.lang,
    publisher: { '@id': absUrl('/#autor', site) },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: absUrl('/buscar/', site) + '?q={search_term_string}' },
      // @ts-expect-error propiedad específica de Google
      'query-input': 'required name=search_term_string',
    },
  };
}

export function blogNode(site: S): Blog {
  return {
    '@type': 'Blog',
    '@id': absUrl('/blog/#blog', site),
    url: absUrl('/blog/', site),
    name: SITE.name,
    inLanguage: SITE.lang,
    author: { '@id': absUrl('/#autor', site) },
    isPartOf: { '@id': absUrl('/#web', site) },
    license: SITE.license.url,
  };
}

export function graph(nodes: Thing[]): Graph {
  return { '@context': 'https://schema.org', '@graph': nodes as any };
}

export interface PostLd {
  title: string;
  description: string;
  path: string;
  pubDate: Date;
  updatedDate?: Date;
  tags: string[];
  image: string;
  serie?: { id: string; titulo: string; orden: number };
}

export function blogPostingNode(p: PostLd, site: S): BlogPosting {
  const u = absUrl(p.path, site);
  return {
    '@type': 'BlogPosting',
    '@id': `${u}#post`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': u },
    url: u,
    headline: p.title,
    description: p.description,
    datePublished: p.pubDate.toISOString(),
    dateModified: (p.updatedDate ?? p.pubDate).toISOString(),
    inLanguage: SITE.lang,
    keywords: p.tags.join(', '),
    image: p.image,
    author: { '@id': absUrl('/#autor', site) },
    publisher: { '@id': absUrl('/#autor', site) },
    isPartOf: p.serie
      ? [{ '@id': absUrl('/blog/#blog', site) }, { '@type': 'CreativeWorkSeries', '@id': absUrl(`/series/${p.serie.id}/#serie`, site), name: p.serie.titulo, url: absUrl(`/series/${p.serie.id}/`, site) }]
      : { '@id': absUrl('/blog/#blog', site) },
    ...(p.serie ? { position: p.serie.orden } : {}),
    license: SITE.license.url,
  } as BlogPosting;
}

export function breadcrumbNode(items: { name: string; path: string }[], site: S): BreadcrumbList {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absUrl(it.path, site),
    })),
  };
}

export function collectionNode(o: { name: string; description: string; path: string; items: { name: string; path: string }[] }, site: S): CollectionPage {
  return {
    '@type': 'CollectionPage',
    '@id': absUrl(o.path, site),
    url: absUrl(o.path, site),
    name: o.name,
    description: o.description,
    inLanguage: SITE.lang,
    isPartOf: { '@id': absUrl('/#web', site) },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: o.items.length,
      itemListElement: o.items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: absUrl(it.path, site), name: it.name })),
    },
  };
}
