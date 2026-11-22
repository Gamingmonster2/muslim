import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * ضبط وسوم محركات البحث لكل صفحة على حدة.
 * التطبيق صفحة واحدة (SPA)، لذا تُحدَّث العناوين والوصف والروابط القانونية
 * والبيانات المنظمة ديناميكيًا عند كل تنقّل.
 */

const SITE_NAME = "الرقية الشرعية";

interface SeoEntry {
  title: string;
  description: string;
}

const SEO: Record<string, SeoEntry> = {
  "/": {
    title: "الرقية الشرعية — استماع وقراءة | شفاء ورحمة",
    description:
      "تطبيق الرقية الشرعية: استمع إلى رقية الشيخ سعود الفايز والشيخ عصام العويد، واقرأ نص الرقية الشرعية كاملًا مع آيات الشفاء وأدعية النبي ﷺ. مجاني ويعمل دون اتصال.",
  },
  "/text": {
    title: "نص الرقية الشرعية كاملًا — آيات الشفاء مرتّبة",
    description:
      "نص الرقية الشرعية كاملًا في ١٩ قسمًا مرتّبًا: الفاتحة، آية الكرسي، آيات السحر والحسد، المعوذات وغيرها، بنص قرآني عثماني موثّق مع تتبّع القراءة.",
  },
  "/duas": {
    title: "أدعية الشفاء والرقية ثابتة عن النبي ﷺ",
    description:
      "أدعية الشفاء والرقية الشرعية الثابتة عن النبي ﷺ مع ذكر المرجع لكل دعاء: اللهم رب الناس، بسم الله أرقيك، أعوذ بكلمات الله التامات، وغيرها.",
  },
  "/about": {
    title: "عن تطبيق الرقية الشرعية — المصادر والخصوصية",
    description:
      "تعرّف على تطبيق الرقية الشرعية: المصادر، الخصوصية، طريقة التثبيت على الجوال، والعمل دون اتصال. بلا حساب وبلا تتبّع وبلا إعلانات.",
  },
};

function upsertMeta(attribute: "name" | "property", key: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertLink(rel: string, href: string): void {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
}

export function useSeo(): void {
  const { pathname } = useLocation();

  useEffect(() => {
    const entry = SEO[pathname] ?? SEO["/"]!;
    const origin = window.location.origin;
    const url = `${origin}${pathname === "/" ? "/" : pathname}`;

    document.title = entry.title;
    upsertMeta("name", "description", entry.description);
    upsertMeta("name", "robots", "index, follow, max-image-preview:large");
    upsertMeta("property", "og:title", entry.title);
    upsertMeta("property", "og:description", entry.description);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:locale", "ar_AR");
    upsertLink("canonical", url);

    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          "@id": `${origin}/#website`,
          url: `${origin}/`,
          name: SITE_NAME,
          inLanguage: "ar",
          description: entry.description,
        },
        {
          "@type": "WebApplication",
          "@id": `${origin}/#app`,
          name: SITE_NAME,
          url,
          applicationCategory: "HealthApplication",
          operatingSystem: "Web, Android, iOS",
          inLanguage: "ar",
          description: entry.description,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${origin}/#breadcrumb`,
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "الرئيسية",
              item: `${origin}/`,
            },
            ...(pathname === "/"
              ? []
              : [{ "@type": "ListItem", position: 2, name: entry.title, item: url }]),
          ],
        },
      ],
    };

    let script = document.getElementById("seo-jsonld") as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "seo-jsonld";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd);
  }, [pathname]);
}
