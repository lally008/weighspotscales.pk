// Detail page upgrades. Add before </body>: <script src="/product-extras.js"></script>
(function () {
    const URL_BASE = 'https://dfmhtzngblbpcrinbtvm.supabase.co/rest/v1/products';
    const KEY = 'sb_publishable_89Q4Lue48wfo8JBYRR8JYQ_3fN8UyJl';

    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text) n.textContent = text;
        return n;
    };

    document.head.appendChild(el('style', '', `
        .px-stock{display:inline-flex;align-items:center;gap:7px;font-weight:700;color:#15803d;font-size:14px}
        .px-stock::before{content:'';width:9px;height:9px;border-radius:50%;background:currentColor}
        .px-note{width:100%;font-size:13px;color:#555}
        .px-specs{border:1px solid #e3e7ee;border-radius:10px;overflow:hidden;font-size:13px}
        .px-specs h2{font-size:13px;background:#044ca1;color:#fff;padding:8px 14px}
        .px-specs div{display:flex;gap:12px;padding:8px 14px;border-top:1px solid #eef0f4}
        .px-specs b{flex:0 0 110px;color:#033378}
        .px-specs span{min-width:0;overflow-wrap:anywhere}`));

    function apply(p) {
        const info = document.querySelector('.product-detail-info');
        const ask = p.stock_status === 'ask-price';

        const banner = info.querySelector('.price-ask-container');
        if (ask && banner) {
            banner.replaceChildren(
                el('span', 'px-stock', 'In Stock'),
                el('span', 'px-note', 'Price on request. Message us on WhatsApp for today\'s quote.'));
        }
        const buy = info.querySelector('.whatsapp-buy-btn');
        if (ask && buy) buy.replaceChildren(el('i', 'fab fa-whatsapp'), ' Ask Price on WhatsApp');

        const rows = [];
        if (p.capacity) rows.push(['Capacity', p.capacity]);
        (p.features || []).filter(Boolean).forEach(f => {
            const i = f.indexOf(':');
            rows.push(i > 0 ? [f.slice(0, i), f.slice(i + 1).trim()] : ['Feature', f]);
        });
        const desc = info.querySelector('.description');
        if (rows.length && desc) {
            const box = el('div', 'px-specs');
            box.appendChild(el('h2', '', 'Specifications'));
            rows.forEach(([k, v]) => {
                const row = el('div');
                row.append(el('b', '', k), el('span', '', v));
                box.appendChild(row);
            });
            desc.before(box);
        }

        // product-detail.html only: buttons up, video below the description
        if (document.getElementById('productDetail')) {
            const price = info.querySelector('.price, .price-ask-container');
            const actions = info.querySelector('.action-buttons');
            const video = info.querySelector('.product-video-wrapper');
            if (price && actions) price.after(actions);
            if (video) info.appendChild(video);
        }
    }

    async function load() {
        const id = new URLSearchParams(location.search).get('id');
        const slug = decodeURIComponent(location.pathname.split('/').filter(Boolean).pop() || '').replace(/\.html$/, '');
        const filter = id ? 'id=eq.' + encodeURIComponent(id) : 'slug=eq.' + encodeURIComponent(slug);
        try {
            const res = await fetch(`${URL_BASE}?select=*&${filter}`, { headers: { apikey: KEY } });
            const p = (await res.json())[0];
            if (!p) return;
            // product-detail.html builds its content late, so wait for it
            let tries = 0;
            (function wait() {
                if (document.querySelector('.product-detail-info')) apply(p);
                else if (tries++ < 50) setTimeout(wait, 200);
            })();
        } catch (e) {
            console.warn('Product extras not loaded:', e);
        }
    }
    load();
})();