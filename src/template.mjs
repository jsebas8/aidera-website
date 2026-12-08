const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const icon = name => `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${{
 chat:'<path d="M27 15a11 11 0 0 1-16 10L5 27l1-6a11 11 0 1 1 21-6Z"/>',
 house:'<path d="m3 15 13-11 13 11M7 12v16h7v-9h5v9h6V12M21 8V5h4v7"/>',
 people:'<circle cx="11" cy="10" r="4"/><circle cx="24" cy="10" r="4"/><path d="M2 28v-3a9 9 0 0 1 18 0v3M23 18a8 8 0 0 1 8 8v2"/>'
}[name]}</svg>`;
export function page(lang,brand,t){
 const p=lang==='es'?'../':'./',meta=brand.metadata[lang],url=new URL(lang==='es'?'es/':'',brand.previewUrl).href;
 const mark=`<span class="wordmark-accent">${escape(brand.wordmark.accent)}</span>${escape(brand.wordmark.rest)}`;
 const nav=`<a href="#product">${t.product}</a><a href="#features">${t.features}</a><a href="#how-it-works">${t.how}</a>`;
 const portrait=brand.portrait.src?`<img src="${p}${escape(brand.portrait.src)}" width="${brand.portrait.width}" height="${brand.portrait.height}" alt="${escape(brand.portrait.alt[lang])}" fetchpriority="high" decoding="async">`:`<div class="portrait-placeholder" role="img" aria-label="${escape(t.portraitPending)}"><span>${t.portraitPending}</span></div>`;
 return `<!doctype html>
<html lang="${lang}">
<head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${escape(meta.title)}</title><meta name="description" content="${escape(meta.description)}">
 <meta name="robots" content="noindex"><meta name="theme-color" content="${brand.palette.night}">
 <meta name="referrer" content="no-referrer"><meta property="og:type" content="website">
 <meta property="og:site_name" content="${escape(brand.name)}"><meta property="og:locale" content="${meta.locale}">
 <meta property="og:title" content="${escape(meta.title)}"><meta property="og:description" content="${escape(meta.description)}">
 <meta property="og:url" content="${escape(url)}"><meta property="og:image" content="${escape(new URL(brand.socialImage,brand.previewUrl).href)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
 <link rel="alternate" hreflang="en" href="${p}index.html"><link rel="alternate" hreflang="es" href="${p}es/index.html"><link rel="alternate" hreflang="x-default" href="${p}index.html">
 <link rel="icon" type="image/svg+xml" href="${p}${brand.favicon}"><link rel="stylesheet" href="${p}brand.css"><link rel="stylesheet" href="${p}styles.css"><script src="${p}app.js" defer></script>
</head>
<body>
<a class="skip-link" href="#main">${t.skip}</a>
<header class="site-header wrap">
 <div class="header-row"><a class="wordmark" href="${lang==='es'?'./':'./'}index.html" aria-label="${escape(t.home)}">${mark}</a>
 <nav class="desktop-nav" aria-label="${t.navLabel}">${nav}</nav>
 <nav class="language-nav" aria-label="${t.language}"><a href="${p}index.html" lang="en" hreflang="en" data-language-link${lang==='en'?' aria-current="page"':''}>EN</a><span aria-hidden="true">/</span><a href="${p}es/index.html" lang="es" hreflang="es" data-language-link${lang==='es'?' aria-current="page"':''}>ES</a></nav>
 <details class="mobile-menu"><summary aria-label="${t.menu}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18"/></svg></summary><nav aria-label="${t.navLabel}">${nav}</nav></details></div>
 <p class="preview-note">${t.preview}</p>
</header>
<main id="main">
 <section id="product" class="hero wrap" aria-labelledby="hero-title">
  <div class="hero-copy"><p class="eyebrow">${t.eyebrow}</p><h1 id="hero-title">${t.headline.map(x=>`<span>${escape(x)}</span>`).join(' ')}</h1><p class="lead">${t.lead}</p><a class="button hero-cta" href="#demo">${t.cta}</a></div>
  <div class="portrait${brand.portrait.src?'':' is-pending'}">${portrait}</div>
 </section>
 <section id="features" class="benefits" aria-labelledby="benefits-title"><div class="wrap"><h2 id="benefits-title">${t.benefitsTitle}</h2><div class="benefit-grid">${t.benefits.map((x,i)=>`<article class="benefit">${icon(['chat','house','people'][i])}<h3>${x}</h3></article>`).join('')}</div></div></section>
 <section class="sector" aria-labelledby="sector-title"><div class="wrap"><h2 id="sector-title">${t.sectorTitle}</h2><p>${t.sectorBody}</p></div></section>
 <section id="how-it-works" class="steps wrap" aria-labelledby="steps-title"><h2 id="steps-title">${t.stepsTitle}</h2><div class="step-grid">${t.steps.map(([title,body],i)=>`<article class="step"><span class="step-number" aria-hidden="true">0${i+1}</span><div><h3>${title}</h3><p>${body}</p></div></article>`).join('')}</div></section>
 <section id="demo" class="demo" aria-labelledby="demo-title"><div class="wrap"><h2 id="demo-title">${t.demoTitle} <span class="demo-fiction">· ${t.fiction}</span></h2>
  <figure class="demo-panel"><div class="demo-panel-heading"><span class="demo-avatar" aria-hidden="true">Ai</span><strong>${brand.name}</strong><span class="fiction-badge">${t.fiction}</span></div>
   <div class="demo-messages"><div class="message buyer-message"><p class="speaker">${t.buyer}</p><p>${t.buyerMessage}</p></div><div class="message assistant-message"><p class="speaker">${brand.name}</p><p>${t.assistantMessage}</p></div>
   <div class="example-property">${icon('house')}<p>${t.property}</p><span>${t.fiction}</span></div></div>
   <figcaption>${t.demoTitle} · ${t.fiction}</figcaption>
  </figure>
 </div></section>
 <div class="final-cta wrap"><a class="button" href="#demo">${t.finalCta}</a></div>
</main>
<footer class="site-footer wrap"><p>${brand.name} · ${t.preview}</p></footer>
</body></html>\n`;
}
