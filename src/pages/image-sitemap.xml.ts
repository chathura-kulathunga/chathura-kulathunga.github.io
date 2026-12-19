import type { APIRoute } from 'astro';
import { sanityClient } from 'sanity:client';
import { optimizedImg } from '../lib/sanity';

const SITE_URL = 'https://chathurakulathunga.com';

interface ImageEntry {
  loc: string;
  title: string;
}

interface PageEntry {
  url: string;
  images: ImageEntry[];
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async () => {
  const [
    projects,
    labs,
    robotics,
    milestones,
    music,
    psychology,
    credentials,
  ] = await Promise.all([
    sanityClient.fetch(
      `*[_type == "softwareProject" && defined(slug.current) && isVisible != false]{
        title,
        "slug": slug.current,
        mainImage,
        "bodyImages": body[_type == "image" && defined(asset)]
      }`
    ),
    sanityClient.fetch(
      `*[_type == "cyberLab" && defined(slug.current) && isVisible != false]{
        title,
        "slug": slug.current,
        coverImage,
        "bodyImages": body[_type == "image" && defined(asset)]
      }`
    ),
    sanityClient.fetch(
      `*[_type == "roboticsProject" && defined(slug.current) && isVisible != false]{
        title,
        "slug": slug.current,
        coverImage,
        "bodyImages": body[_type == "image" && defined(asset)]
      }`
    ),
    sanityClient.fetch(
      `*[_type == "dojoMilestone" && defined(slug.current) && isVisible != false]{
        title,
        "slug": slug.current,
        coverImage,
        gallery,
        "bodyImages": description[_type == "image" && defined(asset)]
      }`
    ),
    sanityClient.fetch(
      `*[_type == "musicProject" && defined(slug.current) && isVisible != false]{
        title,
        "slug": slug.current,
        coverImage,
        "bodyImages": body[_type == "image" && defined(asset)]
      }`
    ),
    sanityClient.fetch(
      `*[_type == "psychologyEntry" && defined(slug.current) && isVisible != false]{
        title,
        "slug": slug.current,
        coverImage,
        "bodyImages": body[_type == "image" && defined(asset)]
      }`
    ),
    sanityClient.fetch(
      `*[_type == "credential" && isVisible != false] | order(coalesce(displayOrder, 999) asc, sortDate desc, _createdAt desc){
        title,
        issuer,
        certificateImage,
        galleryImages
      }`
    ),
  ]);

  const pages: PageEntry[] = [
    {
      url: `${SITE_URL}/`,
      images: [
        {
          loc: `${SITE_URL}/Chathura-Kulathunga-2025.jpg`,
          title: 'Chathura Pramuditha Kulathunga — Software Engineer and Shotokan Karate Sensei',
        },
        {
          loc: `${SITE_URL}/chathura-kulathunga-ananda-college.jpg`,
          title: 'Chathura Pramuditha Kulathunga at Ananda College, Colombo, Sri Lanka',
        },
        {
          loc: `${SITE_URL}/chathura-kulathunga-software-engineering-workstation.jpg`,
          title: 'Chathura Kulathunga software engineering and systems development workstation',
        },
        {
          loc: `${SITE_URL}/chathura-pramuditha-kulathunga-sitc-convocation.jpg`,
          title: 'Chathura Pramuditha Kulathunga receiving Diploma in Psychology and Counselling at SITC Campus convocation with CEO Cader Rahmathulla and Academic Director Isuru Perera',
        },
        {
          loc: `${SITE_URL}/chathura-kulathunga-shotokan-karate-sensei.jpg`,
          title: 'Sensei Chathura Pramuditha Kulathunga in Shotokan Karate black belt uniform',
        },
        {
          loc: `${SITE_URL}/chathura-pramuditha-kulathunga-portrait.jpg`,
          title: 'Chathura Pramuditha Kulathunga formal portrait',
        },
      ],
    },
  ];

  const vaultCollections = [
    { items: projects, prefix: '/project', sector: 'Software Architecture', coverKey: 'mainImage' },
    { items: labs, prefix: '/labs', sector: 'Offensive Security', coverKey: 'coverImage' },
    { items: robotics, prefix: '/robotics', sector: 'Hardware & Robotics', coverKey: 'coverImage' },
    { items: milestones, prefix: '/dojo', sector: 'Shotokan Karate', coverKey: 'coverImage' },
    { items: music, prefix: '/music', sector: 'Music & Audio', coverKey: 'coverImage' },
    { items: psychology, prefix: '/psychology', sector: 'Behavioral Science', coverKey: 'coverImage' },
  ];

  for (const col of vaultCollections) {
    for (const item of col.items || []) {
      const imgs: ImageEntry[] = [];
      const cover = item[col.coverKey];
      if (cover) {
        imgs.push({
          loc: optimizedImg(cover, 1280),
          title: `${item.title} — ${col.sector} by Chathura Pramuditha Kulathunga`,
        });
      }
      if (Array.isArray(item.gallery)) {
        const galleryCount = item.gallery.length;
        item.gallery.forEach((photo: any, idx: number) => {
          const url = optimizedImg(photo, 900);
          if (url) {
            const label =
              galleryCount > 1 ? `visual record ${idx + 1}` : 'visual record';
            imgs.push({
              loc: url,
              title:
                photo?.alt?.trim() ||
                photo?.caption?.trim() ||
                `${item.title} — ${col.sector} ${label} by Chathura Pramuditha Kulathunga`,
            });
          }
        });
      }
      if (Array.isArray(item.bodyImages)) {
        const bodyImageCount = item.bodyImages.length;
        item.bodyImages.forEach((node: any, idx: number) => {
          const url = optimizedImg(node, 1200);
          if (url) {
            const label = bodyImageCount > 1 ? `image ${idx + 1}` : 'image';
            imgs.push({
              loc: url,
              title:
                node?.alt?.trim() ||
                node?.caption?.trim() ||
                `${item.title} — ${col.sector} ${label} by Chathura Pramuditha Kulathunga`,
            });
          }
        });
      }
      if (imgs.length > 0) {
        pages.push({
          url: `${SITE_URL}${col.prefix}/${item.slug}`,
          images: imgs,
        });
      }
    }
  }

  const credImages: ImageEntry[] = [];
  for (const cert of credentials || []) {
    const label = `${cert.title}${cert.issuer ? ` — ${cert.issuer}` : ''} | Chathura Pramuditha Kulathunga`;
    if (cert.certificateImage) {
      credImages.push({
        loc: optimizedImg(cert.certificateImage, 1400),
        title: label,
      });
    }
    if (Array.isArray(cert.galleryImages)) {
      cert.galleryImages.forEach((g: any, idx: number) => {
        const url = optimizedImg(g, 1400);
        if (url) {
          credImages.push({
            loc: url,
            title: `${label} (Proof ${idx + 2})`,
          });
        }
      });
    }
  }

  if (credImages.length > 0) {
    pages.push({
      url: `${SITE_URL}/credentials`,
      images: credImages,
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages
      .map(
        (page) => `  <url>
    <loc>${escapeXml(page.url)}</loc>
${page.images
            .map(
              (img) => `    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
    </image:image>`
            )
            .join('\n')}
  </url>`
      )
      .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};