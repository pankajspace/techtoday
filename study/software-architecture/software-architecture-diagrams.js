/* ==========================================================================
   TechToday - Software Architecture course diagrams
   Draws every <figure data-arch="..."> from a short text description.

   n: "id:Label@column,row/kind" with an optional "=note" below the label.
      kinds: c client, s service (default), d database, m memory / cache,
             q queue or log, x outside system. A trailing ! marks the part to look at first.
   e: "a>b:label" or "a<>b:label"; "~" before the ">" means asynchronous (dashed).
   Underscores become spaces.
   ========================================================================== */

(() => {
    const ARCH = {
        hexagonal: {
            n: "w:Web_page@0,0/c t:Test@0,2/c a:HTTP_adapter@1.6,0 r:Business_rules@3.2,1!=own_the_ports s:SQL_adapter@4.9,0 m:Mail_adapter@4.9,2 d:Database@6.4,0/d x:Mail_provider@6.4,2/x",
            e: "w>a a>r:calls t>r:calls_directly s>r:implements_a_port m>r:implements_a_port s>d m>x",
        },
        layered: {
            n: "u:Browser@0,0/c p:Presentation@1.4,0=pages b:Business_logic@3,0=rules s:Persistence@4.6,0=queries d:Database@6.1,0/d f:New_feature:_discount@3,1.3/x!=touches_all_three",
            e: "u>p p>b b>s s>d f>p f>b f>s",
        },
        "modular-monolith": {
            n: "u:Browser@0,1.1/c o:Orders@1.8,1.1!=api_+_private_part b:Billing@1.8,0=api_+_private_part c:Catalog@1.8,2.2=api_+_private_part x:orders.*@3.8,1.1/d=own_schema y:billing.*@3.8,0/d=own_schema z:catalog.*@3.8,2.2/d=own_schema",
            e: "u>o o>b:billing.api o>c:catalog.api o>x b>y c>z",
        },
        "service-based": {
            n: "u:Browser@0,1/c w:Web_app@1.3,1 a:Ordering@3,0=released_alone b:Warehouse@3,1=released_alone c:Accounting@3,2=released_alone d:One_database@4.9,1/d!=joins_still_work",
            e: "u>w w>a w>b w>c a>d b>d c>d",
        },
        "event-driven": {
            n: "u:Shopper@0,1/c o:Orders@1.3,1=does_not_wait t:OrderPlaced@2.9,1/q!=a_fact b:Billing@4.8,0 s:Stock@4.8,0.8 e:Email@4.8,1.6 n:Loyalty_points@4.8,2.4=added_later",
            e: "u>o o~>t:publishes t~>b t~>s t~>e t~>n",
        },
        pipeline: {
            n: "f:File@0,0/x r:Read@1.1,0=producer p:Parse@2.2,0=transformer v:Valid?@3.4,0!=tester c:Convert@4.6,0=transformer s:Save@5.8,0=consumer d:Sales@6.9,0/d x:Rejected_rows@3.4,1.2/q=with_a_reason",
            e: "f>r r>p p>v v>c c>s s>d v>x:count_them",
        },
        microkernel: {
            n: "u:Claim@0,1/c k:Core@1.6,1!=steps_+_contract g:Registry@1.6,2.2/m=which_plug-in? de:Germany@3.6,0=plug-in fr:France@3.6,1=plug-in in:India@3.6,2=plug-in d:Claims@1.6,0/d",
            e: "u>k k>g k>d k>de k>fr k>in",
        },
        microservices: {
            n: "u:Phone@0,1/c g:Gateway@1.3,1=no_business_rules o:Orders@2.9,0=one_team c:Catalog@2.9,1=one_team p:Payments@2.9,2=one_team od:Orders_DB@4.5,0/d!=private cd:Catalog_DB@4.5,1/d!=private pd:Payments_DB@4.5,2/d!=private b:Broker@6,1/q=facts",
            e: "u>g g>o g>c g>p o>od c>cd p>pd od~>b cd~>b pd~>b",
        },
        "space-based": {
            n: "u:Buyers@0,1/c a:Unit_1@1.6,0!=logic_+_data b:Unit_2@1.6,1!=logic_+_data c:Unit_3@1.6,2!=logic_+_data q:Changes@3.3,1/q w:Writer@4.6,1 d:Database@5.9,1/d=a_little_behind",
            e: "u>a u>b u>c a<>b:copy b<>c:copy a~>q b~>q c~>q q>w w>d",
        },
        esb: {
            n: "s:Sales@0,0/c p:Support@0,1/c b:Billing@0,2/c e:Service_bus@1.9,1!=routes,_rules,_formats c:Customer@3.7,0=one_for_everybody r:Risk@3.7,1 m:Mainframe@3.7,2/x",
            e: "s>e p>e b>e e>c e>r e>m",
        },
        serverless: {
            n: "u:Phone@0,0/c b:Photo_bucket@1.5,0/d=storage f:Resize@3,0!=function,_no_state o:Small_photos@4.6,0/d=storage t:Photo_table@4.6,1/d q:Upload_events@1.5,1/q h:API_function@3,2=reads_only v:Viewer@0,2/c",
            e: "u>b:signed_upload b~>q q~>f f>o f>t v>h h>t",
        },
        bff: {
            n: "p:Phone@0,0/c d:Desktop@0,2/c m:Mobile_BFF@1.7,0!=5_fields w:Web_BFF@1.7,2=50_fields a:Orders@3.6,0 b:Stock@3.6,1 c:Reviews@3.6,2",
            e: "p>m:1_request d>w:1_request m>a m>b w>a w>b w>c",
        },
        cqrs: {
            n: "u:Clerk@0,0/c c:Commands@1.4,0=check_the_rules w:Orders@2.9,0/d=normalised e:OrderChanged@4.4,0/q p:Projection@4.4,1.4!=builds_the_page r:Overview@2.9,1.4/d=1_row_per_order q:Queries@1.4,1.4 v:Reader@0,1.4/c",
            e: "u>c:5/s c>w w~>e e~>p p>r q>r v>q:800/s",
        },
        "data-products": {
            n: "o:Orders_domain@0,0 c:Customer_domain@0,2 v:orders.daily_v1@2,0/d!=owner_+_promise w:customers_v2@2,2/d=owner_+_promise p:Platform@2,1=checks_the_rules a:Monthly_report@4,0/c b:Forecast@4,1/c d:Dashboard@4,2/c",
            e: "o>v:publishes c>w:publishes p>v p>w v>a v>b w>b w>d",
        },
        strangler: {
            n: "u:Users@0,1/c f:Facade@1.4,1!=routing_table o:Old_system@3.2,0=55%_and_shrinking n:New_system@3.2,2=login,_offers t:Translator@5,1=anti-corruption_layer",
            e: "u>f f>o:/claims f>n:/offers o~>t t~>n",
        },
        "ai-in-system": {
            n: "u:User@0,1/c a:App@1.2,1 s:Search@2.7,0=only_allowed_passages g:Model_gateway@2.7,1=budget,_log m:Model@4.4,1/x=suggests r:Rules@2.7,2!=rights,_limits d:Orders@4.4,2/d h:Human@1.2,2/c",
            e: "u>a a>s a>g g>m a>r:suggestion r>d:allowed r~>h:over_50_euro",
        },
        "case-commerce": {
            n: "u:Shoppers@0,1/c m:Monolith@1.5,1!=4_modules d:Database@1.5,2.2/d c:Page_cache@1.5,0/m s:Search@3.2,0=changes_most p:Payments_zone@3.2,1=card_audit q:Events@3.2,2.2/q k:Marketplace@4.9,1.7=own_rules w:Workers@4.9,2.7=email,_reports x:Card_provider@4.9,1/x",
            e: "u>m u>c m>d m>s m>p p>x m~>q q~>k q~>w",
        },
        "case-insurance": {
            n: "u:Clerks_+_customers@0,1/c f:Facade@1.8,1=all_entrances n:New_monolith@3.6,0=owns_the_address o:Old_system@3.6,2=owns_the_price k:Bike,_pet,_...@5.3,0=product_plug-ins c:Price_comparison@5.3,1!=4_weeks_without_a_difference b:Night_jobs@5.3,2=found_in_month_14",
            e: "u>f f>n f>o n>k n<>o:one_writer_per_field n~>c o~>c b>o",
        },
        "case-saas": {
            n: "s:4,000_small_tenants@0,0/c g:Router@2,0.6!=tenant_from_the_login b:BigCorp@0,1.3/c a:Cell_1@3.8,0=500_tenants c:Cell_2@3.8,1=500_tenants z:Silo_cell@3.8,2=1_tenant p:One_pipeline@5.5,1=cell_by_cell",
            e: "s>g b>g g>a g>c g>z p~>a p~>c p~>z",
        },
        "case-consolidation": {
            n: "u:Parcel_shops@0,1/c g:API_gateway@1.4,1=public m:Monolith@3,1!=12_modules d:One_server@4.6,1/d=12_schemas t:Tracking@3,0=100x_the_load l:Labels@4.6,0=other_language p:Card_zone@3,2=audit",
            e: "u>g g>m g>t m>d m>l m>p",
        },
        "case-hospital": {
            n: "s:11_old_systems@0,1/x=stay_the_owners a:Adapters@1.6,1=one_common_format c:Readable_copy@3.2,1/d=marked_with_its_age v:Patient_screen@4.9,0/c w:Ward_computer@4.9,1!=emergency_copy l:Access_log@4.9,2/q=append_only o:Protection_officer@6.6,2/c",
            e: "s~>a a~>c c>v c~>w:every_10_min c>l:each_access l~>o:next_day",
        },
        "case-iot-fleet": {
            n: "s:Sensors@0,0=every_10_s t:Truck_computer@1.4,0!=warns_within_1_s d:Driver@1.4,1.3/c b:14_days_of_data@3.1,0/d=in_the_truck q:Log@4.8,0/q=667/s m:Alarms@6.3,0 r:Reports@6.3,1 k:Customer_portal@4.8,1.3/c",
            e: "s>t t>d:lamp_+_sound t>b b~>q:if_online q>m q>r r>k",
        },
        "case-merger": {
            n: "u:Customers@0,1/c t:Thin_layer@1.4,1!=one_login,_one_basket a:Alder_ordering@3.2,0=stays b:Birch_search@3.2,1=stays c:Birch_ordering@3.2,2=off_in_week_30 w:Two_warehouses@5,0=one_interface n:New_accounting@5,1/x=bought",
            e: "u>t t>a t>b t~>c a>w a~>n",
        },
        "case-ai-assistant": {
            n: "c:Customer@0,1/c a:Assistant@1.3,1!=three_stages s:Search@3,0=this_tenant_only g:Model_gateway@3,1=budget_per_tenant t:Tools@3,2=rights_as_for_users m:Models@4.7,1/x=replaceable h:Help_pages@4.7,0/d o:Tickets,_orders@4.7,2/d l:Conversation_log@1.3,2.2/q p:Person@0,2.2/c",
            e: "c>a a>s a>g a>t s>h g>m t>o a>l a~>p:unsure",
        },
    };

    const CW = 148; // column width
    const RH = 92; // row height
    const KINDS = { c: "client", s: "service", d: "database", m: "memory", q: "queue / log", x: "outside" };
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const text = (s = "") => s.replace(/_/g, " ");

    const parseNode = (token) => {
        const [, id, label, col, row, kind = "s", hard, note] =
            token.match(/^(\w+):(.+?)@([\d.]+),([\d.]+)(?:\/([csdmqx]))?(!)?(?:=(.+))?$/);
        const lines = [text(label), text(note)];
        const w = Math.max(92, lines[0].length * 7.9 + 24, lines[1].length * 6.3 + 20);
        const h = note ? 50 : 40;
        return { id, label: lines[0], note: lines[1], kind, hard: Boolean(hard), w, h, cx: 70 + col * CW, cy: 34 + row * RH };
    };

    const parseEdge = (token) => {
        const [, a, op, b, label] = token.match(/^(\w+?)(<>|~>|>)(\w+)(?::(.+))?$/);
        return { a, b, label: text(label), both: op === "<>", dashed: op === "~>" };
    };

    const boxHTML = (n) => {
        const x = n.cx - n.w / 2;
        const y = n.cy - n.h / 2;
        const cls = `arch-box is-${KINDS[n.kind].split(" ")[0]}${n.hard ? " is-hard" : ""}`;
        const shape =
            n.kind === "d"
                ? `<path class="${cls}" d="M${x} ${y + 5}a${n.w / 2} 6 0 0 1 ${n.w} 0v${n.h - 10}a${n.w / 2} 6 0 0 1 ${-n.w} 0z"/>` +
                  `<path class="${cls} is-rim" d="M${x} ${y + 5}a${n.w / 2} 6 0 0 0 ${n.w} 0"/>`
                : `<rect class="${cls}" x="${x}" y="${y}" width="${n.w}" height="${n.h}" rx="${n.kind === "c" ? n.h / 2 : 7}"/>` +
                  (n.kind === "q" ? `<path class="${cls} is-rim" d="M${x + 6} ${y}v${n.h}M${x + n.w - 6} ${y}v${n.h}"/>` : "");
        const down = n.kind === "d" ? 4 : 0;
        return (
            shape +
            `<text class="arch-name" x="${n.cx}" y="${n.cy + down - (n.note ? 7 : 0)}">${esc(n.label)}</text>` +
            (n.note ? `<text class="arch-note" x="${n.cx}" y="${n.cy + down + 10}">${esc(n.note)}</text>` : "")
        );
    };

    /* The point where the line from box a to box b leaves box a */
    const edgePoint = (a, b, gap) => {
        const dx = b.cx - a.cx;
        const dy = b.cy - a.cy;
        const k = Math.min((a.w / 2 + gap) / Math.abs(dx || 1e-9), (a.h / 2 + gap) / Math.abs(dy || 1e-9));
        return [a.cx + dx * k, a.cy + dy * k];
    };

    const edgeHTML = (nodes, e) => {
        const [x1, y1] = edgePoint(nodes[e.a], nodes[e.b], e.both ? 4 : 1);
        const [x2, y2] = edgePoint(nodes[e.b], nodes[e.a], 4);
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const head = (x, y, a) =>
            `<path class="arch-head" d="M${x} ${y}L${x - 9 * Math.cos(a - 0.42)} ${y - 9 * Math.sin(a - 0.42)}L${x - 9 * Math.cos(a + 0.42)} ${y - 9 * Math.sin(a + 0.42)}z"/>`;
        const flat = Math.abs(Math.cos(angle)) > 0.94;
        const upright = Math.abs(Math.cos(angle)) < 0.2;
        const mx = (x1 + x2) / 2 + (upright ? 7 : 0);
        const my = (y1 + y2) / 2 - (flat ? 9 : 0);
        return (
            `<line class="arch-line${e.dashed ? " is-dashed" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>` +
            head(x2, y2, angle) +
            (e.both ? head(x1, y1, angle + Math.PI) : "") +
            (e.label ? `<text class="arch-label" x="${mx}" y="${my}"${upright ? ' style="text-anchor:start"' : ""}>${esc(e.label)}</text>` : "")
        );
    };

    document.querySelectorAll("figure[data-arch]").forEach((figure) => {
        const spec = ARCH[figure.dataset.arch];
        if (!spec) return;
        const list = spec.n.split(" ").map(parseNode);
        const left = Math.min(...list.map((n) => n.cx - n.w / 2)) - 10;
        list.forEach((n) => (n.cx -= left));
        const nodes = Object.fromEntries(list.map((n) => [n.id, n]));
        const edges = spec.e.split(" ").map(parseEdge);
        const width = Math.ceil(Math.max(...list.map((n) => n.cx + n.w / 2)) + 10);
        const height = Math.ceil(Math.max(...list.map((n) => n.cy + n.h / 2)) + 10);
        const names = edges.map((e) => `${nodes[e.a].label} to ${nodes[e.b].label}${e.label ? ` (${e.label})` : ""}`).join("; ");
        const wrap = document.createElement("div");
        wrap.className = "arch-scroll";
        wrap.tabIndex = 0;
        wrap.innerHTML =
            `<svg viewBox="0 0 ${width} ${height}" width="${width}" style="max-width:${Math.min(1080, Math.round(width * 1.25))}px" role="img" aria-label="Architecture diagram. ${esc(names).replace(/"/g, "&quot;")}">` +
            edges.map((e) => edgeHTML(nodes, e)).join("") +
            list.map(boxHTML).join("") +
            "</svg>";
        const kinds = [...new Set(list.map((n) => n.kind))];
        const legend = document.createElement("p");
        legend.className = "arch-legend";
        legend.innerHTML =
            kinds.map((k) => `<span class="is-${KINDS[k].split(" ")[0]}">${KINDS[k]}</span>`).join("") +
            '<span class="is-hard">look here first</span>' +
            (edges.some((e) => e.dashed) ? '<span class="is-async">later, in the background</span>' : "");
        figure.prepend(wrap, legend);
    });
})();
