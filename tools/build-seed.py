"""Builds cms/seed/content.json (EN + AR) from the content extracted from the live site,
and copies the referenced media into cms/seed/assets. Media is referenced as {"$media": "path"}."""
import json, re, shutil, os

ROOT = '/home/claude/fx'
SRC = f'{ROOT}/src'
OUT = f'{ROOT}/cms/seed'
BOOKING = 'https://calendly.com/foxcode-labs/30min'
DECK = 'https://drive.google.com/file/d/1D5Ba1RbgceschCG88sWR1cHMyXSWASTr/view'
used = set()


def M(p):
    p = p.lstrip('./')
    used.add(p)
    return {'$media': p}


def fmt(s):
    """Convert the site's inline markup to the editor convention (*hl*, **bold**, newlines)."""
    if s is None:
        return None
    s = re.sub(r'<highlight>(.*?)</highlight>', r'*\1*', s, flags=re.S)
    s = re.sub(r'<text>(.*?)</text>', r'*\1*', s, flags=re.S)
    s = re.sub(r'<b>(.*?)</b>', r'**\1**', s, flags=re.S)
    s = re.sub(r'\s*</?br\s*/?>\s*', '\n', s)
    s = re.sub(r'<link>(.*?)</link>', r'\1', s)
    s = s.replace('$$', '$')
    s = re.sub(r'\*\*\s+', '**', s) if s.startswith('** ') else s
    s = re.sub(r'(?<!\*)\*(?!\*)\s*([^*]+?)\s*\*(?!\*)', r'*\1*', s)
    return re.sub(r'[ \t]+', ' ', s).strip()


def strip_tags(s):
    return re.sub(r'<[^>]+>', '', s or '').strip()


def lines(xs):
    return '\n'.join(x.strip() for x in xs)


def build(lang):
    m = json.load(open(f'{ROOT}/tools/messages-{lang}.json'))
    x = json.load(open(f'{ROOT}/tools/extra-{lang}.json'))
    h, f, cp = m['home'], m['footer'], m['ContactPage']
    contact_path = f'/{lang}/contact'

    sections = []
    # 1 Hero
    sections.append({
        '__component': 'sections.hero',
        'title': fmt(h['hero']['title']),
        'paragraph': h['hero']['paragraph'],
        'cta': {'label': h['hero']['cta'].replace('  ', ' '), 'url': BOOKING, 'openInNewTab': True, 'variant': 'primary'},
        'ctaHoverText': strip_tags(h['hero']['hoverText'].replace('<br/>', ' ')),
        'artwork': M('assets/images/home/hero.jpeg'),
        'stats': [{'value': i['count'].replace('$$', '$'), 'label': i['text']} for i in h['hero']['info']],
        'logos': [M('assets/images/companies/bank-muskat.svg'), M('assets/images/companies/ministry-of-finance.png'),
                  M('assets/images/companies/world-health.svg')],
    })
    # 2 About / impact
    a = h['about']
    sections.append({
        '__component': 'sections.about',
        'intro': fmt(a['paragraph']), 'title': fmt(a['experience']['title']), 'paragraph': a['experience']['paragraph'],
        'avatars': [M(f'assets/images/home/stats/img-circle-{i:02d}.png') for i in range(1, 17)],
        'backgroundVideo': M('assets/videos/stats2.webm'),
        'stats': [{'value': c['count'], 'label': c['text']} for c in a['cards']],
    })
    # 3 Portfolio
    p = h['portfolio']
    proj = [('oman-oil', 'companies/oman-oil.svg', 'mockups/oman-oil/oil.webp', 'brand'),
            ('al-yusr', 'companies/alyusr.svg', 'mockups/alyusr/al-yusr.webp', 'dark'),
            ('ifit', 'companies/bank-muskat-colored.svg', 'mockups/ifit/ifit.webp', 'light'),
            ('tamluk', 'companies/tamluk.svg', 'mockups/tamluk/tamluk.webp', 'light')]
    sections.append({
        '__component': 'sections.portfolio', 'title': fmt(p['subtitle']), 'paragraph': p['title'],
        'projects': [{'title': p[k]['title'], 'description': p[k]['description'], 'tags': lines(p[k]['tags']),
                      'clientLogo': M(f'assets/images/{logo}'), 'image': M(f'assets/images/home/{img}'), 'theme': theme}
                     for k, logo, img, theme in proj],
    })
    # 4 Expertise (display order as on the live page)
    pg = h['playgrounds']
    icons = ['folder', 'ruler', 'pc', 'db']  # messages order: research, experience, software, scale
    items = [{'title': s['title'].strip(), 'text': s['text'], 'bullets': lines(s['items']),
              'icon': M(f'assets/images/home/{icons[i]}.png')} for i, s in enumerate(pg['services'])]
    sections.append({'__component': 'sections.expertise', 'title': pg['subtitle'], 'paragraph': pg['title'], 'items': items})
    # 5 Key services
    sv = h['services']
    imgs = ['ux-background.png', 'develop-background.png', 'mvp-background.png', None]
    sections.append({
        '__component': 'sections.key-services', 'title': fmt(sv['title']),
        'items': [{'text': fmt(c), **({'image': M(f'assets/images/home/{imgs[i]}')} if imgs[i] else {})}
                  for i, c in enumerate(sv['cards'])],
        'video': M('assets/videos/support-video.mp4'),
    })
    # 6 Solutions (dark)
    fp = h['featuredProjects']
    sections.append({
        '__component': 'sections.solutions', 'title': fmt(fp['subtitle']), 'paragraph': fp['title'],
        'items': [{'title': c['title'].strip(), 'text': c['text']} for c in fp['projects']],
        'cta': {'label': fp['cta'].replace('  ', ' '), 'url': BOOKING, 'openInNewTab': True, 'variant': 'primary'},
        'backgroundVideo': M('assets/videos/featured-2.webm'),
    })
    # 7 Process
    ap = h['agileProcess']
    sections.append({
        '__component': 'sections.process', 'title': fmt(ap['subtitle']), 'paragraph': ap['title'],
        'phases': [{'title': ph['title'], 'steps': lines(ph['steps'])} for ph in ap['process']],
        'metrics': [{'value': int(i['count']), 'symbol': i['symbol'], 'label': i['text']} for i in h['faq']['info']],
    })
    # 8/9 Feature splits
    c1, c2 = ap['cards']
    sections.append({
        '__component': 'sections.feature-split', 'variant': 'phone', 'title': fmt(c1['title']),
        'content': fmt(c1['content'].replace('<br />  <br />', '\n\n')),
        'cta': {'label': c1['cta'].replace('  ', ' '), 'url': BOOKING, 'openInNewTab': True, 'variant': 'primary'},
        'tags': lines([c1['user-centric'], c1['intuitive'], c1['accessible']]),
        'image': M('assets/images/home/iphone.png'), 'video': M('assets/videos/iphone-video.webm'),
    })
    sections.append({
        '__component': 'sections.feature-split', 'variant': 'globe', 'title': fmt(c2['title']),
        'content': fmt(c2['content'].replace('<br />  <br />', '\n\n')),
        'logos': [M(l) for l in c2['logos']], 'video': M('assets/videos/earth_low.mp4'),
    })
    # 10 Industries
    ind = h['industries']
    sections.append({
        '__component': 'sections.industries', 'title': fmt(ind['subtitle']), 'paragraph': ind['title'],
        'items': [{'title': i['title'], 'description': i['description'], 'image': M(i['image'])} for i in ind['industries']],
        'note': fmt(ind['question']),
        'cta': {'label': ind['cta'], 'url': contact_path, 'openInNewTab': False, 'variant': 'secondary'},
    })
    # 11 Clients
    cards = [c for row in x['clientRows'] for c in row]
    sections.append({
        '__component': 'sections.clients', 'title': fmt(h['clients']['title']),
        'cards': [{'name': os.path.splitext(os.path.basename(c['logo']))[0], 'logo': M(c['logo']),
                   'description': c['description'], 'badges': lines(c['badges'])} for c in cards],
    })
    # 12 FAQ
    sections.append({'__component': 'sections.faq', 'title': fmt(h['faq']['title']),
                     'items': [{'question': q['question'], 'answer': q['answer']} for q in x['faq']]})
    # 13 Contact
    ct, form = h['contact'], cp['form']
    deck_title = h['contact']['card']['title']
    dm = re.match(r'(.*?)<text>(.*?)</text>', deck_title)
    book = re.match(r'(.*?)<link>(.*?)</link>', ct['bookACall'])
    sections.append({
        '__component': 'sections.contact', 'title': ct['title'], 'subtitle': ct['subtitle'],
        'deckTitle': dm.group(1).strip(), 'deckHighlight': dm.group(2).strip(), 'deckLabel': ct['card']['action'], 'deckUrl': DECK,
        'nameLabel': form['name'], 'companyLabel': form['company'], 'emailLabel': form['email'], 'phoneLabel': form['phone'],
        'descriptionLabel': form['description'], 'budgetLabel': form['budget'],
        'budgetOptions': lines(v.replace('$$', '$') for v in cp['budgetOptions'].values()),
        'submitLabel': form['submitButton'], 'successMessage': cp['success'],
        'bookCallText': book.group(1).strip(), 'bookCallLinkLabel': book.group(2).strip(), 'bookCallUrl': BOOKING,
        'avatars': [M('assets/images/home/avatar1.png'), M('assets/images/home/avatar2.png'), M('assets/images/home/avatar3.png')],
    })

    # SEO from the live page <head>
    html = open(f'{SRC}/{"en.html" if lang == "en" else "index.html"}').read()
    meta = lambda n: (re.search(rf'<meta name="{n}" content="([^"]*)"', html) or [None, ''])[1]
    title = re.search(r'<title>(.*?)</title>', html).group(1)
    seo = {'metaTitle': title[:70], 'metaDescription': meta('description')[:180], 'keywords': meta('keywords'),
           'ogImage': M('assets/images/og.webp'), 'noIndex': False}

    hd = m['header']
    glob = {
        'siteName': 'Foxcode' if lang == 'en' else 'فوكس كود',
        'logo': M('assets/icons/logo/logo.svg'), 'logoWhite': M('assets/icons/logo/logo-white.svg'), 'favicon': M('icon.svg'),
        'contactLabel': {'en': 'Contact us', 'ar': 'الاتصال بنا'}[lang], 'bookingUrl': BOOKING,
        'languageLabel': hd['arabic'] if lang == 'en' else hd['english'],
        'footerCtaTitle': f['cta']['title'],
        'footerCtaText': strip_tags(re.sub(r'<text>.*?</text>', '', f['cta']['paragraph'])),
        'footerCtaNote': strip_tags((re.search(r'<text>(.*?)</text>', f['cta']['paragraph']) or [None, ''])[1]),
        'footerContactLabel': f['cta']['contactUs'], 'footerQuoteLabel': f['cta']['freeQuotation'],
        'footerQuoteUrl': 'https://tally.so/r/nWQ0zP', 'footerVideo': M('assets/videos/footer2.webm'),
        'footerAbout': f['paragraph'], 'careerTitle': f['career']['title'], 'careerText': f['career']['paragraph'],
        'careerEmail': 'jobs@foxcod.com', 'workTitle': f['work']['title'], 'workText': f['work']['paragraph'],
        'workEmail': 'info@foxcod.com', 'phone': '+968 92896717', 'countries': lines(f['countries']),
        'copyright': f['rights'].strip().replace('2025', '2026'), 'privacyLabel': f['privacyPolicy'],
        'privacyUrl': f'/{lang}/privacy-policy', 'deckLabel': f['companyDeck'], 'deckMeta': f['companyDeckPDF'], 'deckUrl': DECK,
        'socialLinks': [{'label': 'LinkedIn', 'url': 'https://www.linkedin.com/company/foxcode', 'openInNewTab': True, 'variant': 'ghost'},
                        {'label': 'X', 'url': 'https://twitter.com', 'openInNewTab': True, 'variant': 'ghost'}],
        'defaultSeo': seo,
    }
    return {'home': {'seo': seo, 'sections': sections}, 'global': glob}


content = {'en': build('en'), 'ar': build('ar')}
os.makedirs(OUT, exist_ok=True)
json.dump(content, open(f'{OUT}/content.json', 'w'), ensure_ascii=False, indent=1)
for p in sorted(used):
    dst = f'{OUT}/assets/{p}'
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copy(f'{SRC}/{p}', dst)
print('sections', len(content['en']['home']['sections']), 'media files', len(used))
