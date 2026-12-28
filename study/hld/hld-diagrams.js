/* ==========================================================================
   TechToday - High Level Design architecture diagrams
   Draws every <figure data-arch="..."> from a short text description.

   n: "id:Label@column,row/kind" with an optional "=note" below the label.
      kinds: c client, s service (default), d database, m memory / cache,
             q queue or log, x outside system. A trailing ! marks the hard part.
   e: "a>b:label" or "a<>b:label"; "~" before the ">" means asynchronous (dashed).
   Underscores become spaces.
   ========================================================================== */

(() => {
    const ARCH = {
        shortener: {
            n: "u:Visitors@0,1/c e:CDN@1.4,1/x=60_s_cache l:Link_service@2.7,1=stateless r:Redis@4.1,0/m!=popular_links d:Links_DB@4.1,1/d=3_TB_in_5_years q:Click_events@4.1,2/q w:Counter@5.3,2=sums_per_10_s s:Statistics@6.8,2/d",
            e: "u>e:12k/s_peak e>l:misses l>r:lookup l>d:not_cached l~>q:click q>w w>s:few_writes",
        },
        "rate-limiter": {
            n: "c:Clients@0,1/c g:20_gateways@1.4,1!=hold_token_batches s:Services@3,0 r:Redis@3,1/m=10+_shards u:Rules_service@3,2 a:Rules_DB@4.4,2/d",
            e: "c>g:1M/s g>s:allowed g>r:1_call_per_batch u~>g:new_rules a>u",
        },
        "news-feed": {
            n: "a:Author@0,0/c p:Post_service@1.2,0 d:Posts_DB@2.5,0/d q:Fan-out_queue@3.8,0/q w:Workers@5.1,0!=skip_big_accounts f:Feed_lists@5.1,1.2/m=500_ids_per_user r:Reader@0,2.2/c s:Feed_service@2.5,2.2 g:Follows@3.8,1.2/d",
            e: "a>p:230/s p>d d~>q:new_post q>w g>w:followers w>f:46k/s r>s:70k/s s>f:my_list s>d:big_accounts",
        },
        chat: {
            n: "a:Ana@0,0/c b:Bob@0,2/c s3:Conn._server_3@1.4,0=100k_sockets s7:Conn._server_7@1.4,2=100k_sockets c:Chat_service@3,1!=gives_the_number m:Messages@4.9,0/d=by_conversation p:Sessions@4.9,1/m=user_->_server n:Push_service@4.9,2/x",
            e: "a<>s3:WebSocket b<>s7:WebSocket s3>c:send c>m:1._store c>p:2._where_is_Bob? c>s7:3._deliver c~>n:if_offline",
        },
        notifications: {
            n: "s:Services@0,1/c a:Notify_API@1.2,1=202_Accepted r:Rules@2.6,1!=dedupe,_settings,_caps k:Critical@4.1,0/q=login_codes o:Normal@4.1,1/q b:Bulk@4.1,2/q=campaigns w:Workers@5.3,1=own_pool_each p:Providers@6.9,1/x=A,_then_B",
            e: "s>a a>r r>k r>o r>b k>w o>w b>w w>p:retry,_breaker",
        },
        typeahead: {
            n: "u:User@0,0/c e:CDN@1.2,0/x=10_min_cache s:Suggest_servers@2.9,0!=top_10_per_prefix l:Search_log@0,2/q c:Hourly_counts@1.5,2/d b:Builder@2.9,2=new_version t:Trending@4.4,1/m=last_hour",
            e: "u>e:200k/s e>s:rare_prefixes u~>l:searches l>c c>b b~>s:swap_in l~>t t~>s:merge",
        },
        video: {
            n: "a:Creator@0,0/c o:Originals@1.3,0/d=object_storage q:Jobs@2.6,0/q t:1,000_workers@3.9,0=split,_transcode s:Segments@5.3,0/d=object_storage v:Viewer@0,1.6/c c:CDN_edges@2.6,1.6/x!=95%+_of_the_traffic h:Shield@3.9,1.6/x=one_per_region",
            e: "a>o:signed_upload o~>q q>t t>s:5_qualities v>c:625_Gbit/s c>h:misses h>s:few",
        },
        "file-sync": {
            n: "a:Laptop@0,0.2/c b:Phone@0,2/c m:Metadata_service@2,1!=checks_base_version d:Files_+_journal@3.7,1/d=small,_transactional o:Object_storage@2,0/d=chunks_by_hash n:Notifier@2,2",
            e: "a>o:1._only_new_chunks a>m:2._commit m>d m~>n n~>b:changed b>m:what?",
        },
        tickets: {
            n: "u:2M_people@0,1/c e:CDN@1.3,0/x=seat_map,_1_s w:Waiting_room@1.3,1!=28_people/s_let_in b:Booking@2.8,1 d:Seats@4.2,1/d=conditional_UPDATE p:Payment@4.2,2/x m:Map_builder@2.8,0",
            e: "u>e:400k/s u>w w>b b>d:hold_10_min b>p:pay d~>m:every_second m>e",
        },
        payments: {
            n: "c:Shop@0,1/c a:Payment_API@1.3,1=idempotency_key d:Payments@2.8,1/d!=states_+_ledger w:Worker@2.8,0=asks_again p:Provider@4.4,0/x=may_not_answer r:Reconciler@2.8,2=daily f:Daily_report@4.3,2/x q:Outbox@4.3,1/q",
            e: "c>a a>d:1._intent a>w:2._charge w<>d:3._result w>p:same_key_each_time r>d r>f:compare d~>q:events",
        },
        "ride-hailing": {
            n: "d:Drivers@0,0/c p:Passengers@0,2/c g:Location_service@1.6,0=sharded_by_region i:Cell_index@3.1,0/m=cell_->_drivers m:Matcher@3.1,1!=one_offer_per_driver r:Ride_service@1.6,2 t:Rides@3.1,2/d=state_machine",
            e: "d>g:250k/s g>i p>r:120/s r>m:find_a_driver m>i:9_cells r>t m~>d:offer,_15_s",
        },
        "collaborative-editor": {
            n: "a:Ana@0,0/c=edits_at_once b:Bob@0,2/c=edits_at_once s:Document_server@1.8,1!=owns_the_order l:Operations@3.5,0/q=append-only n:Snapshots@3.5,2/d=every_500_ops",
            e: "a<>s:operations b<>s:operations s>l s~>n",
        },
        crawler: {
            n: "s:Seeds@0,0/c f:Frontier@1.3,0/q!=one_queue_per_host w:Fetchers@2.8,0=1_request/s_per_host x:The_web@4.3,0/x c:Page_store@4.3,1/d=by_content_hash p:Parser@2.8,1=links k:Seen?@1.3,1/m=Bloom_filter",
            e: "s>f f>w w>x:400/s w>c w>p p>k:20k_links/s k>f:new_ones",
        },
        "ad-aggregation": {
            n: "u:Browsers@0,1/c g:Collector@1.2,1 l:Click_log@2.5,1/q=by_ad_id s:Stream_job@4,0!=1-minute_windows o:Counts@5.4,0/d=columnar r:Raw_events@4,2/d=object_storage n:Nightly_recount@5.4,2 b:Dashboard@6.7,0/c i:Invoices@6.7,2/c",
            e: "u>g:500k/s g>l l>s l>r s>o r>n n~>o:corrects o>b n>i",
        },
        "job-scheduler": {
            n: "c:Services@0,0/c a:Jobs_API@1.3,0 d:Jobs@2.7,0/d=index_on_next_run s:3_schedulers@2.7,1.4!=SKIP_LOCKED q:Due_runs@4.1,1.4/q w:Workers@5.4,1.4=lease_+_heartbeat r:Runs@5.4,0/d=attempt_number",
            e: "c>a a>d d>s:due_rows s>q:run_id q>w w>r:result",
        },
        "llm-serving": {
            n: "u:User@0,0/c g:Gateway@1.3,0=token_quota r:Retriever@2.7,0=top_5_passages v:Index@4.2,0/d=vectors_+_words s:Scheduler@2.7,1.4=admits_by_tokens m:GPU_servers@4.2,1.4!=continuous_batching k:Prefix_cache@5.7,1.4/m d:Documents@5.7,0/d",
            e: "u>g g>r r>v:user's_groups r>s:prompt s>m m<>k d~>v:changes s~>u:tokens,_one_by_one",
        },
        "key-value-store": {
            n: "k:Client@0,1/c o:Coordinator@1.4,1=any_node a:Node_A@3,0/d b:Node_B@3,1/d c:Node_C@4.7,0/d!=was_down d:Node_D@3,2/d=keeps_a_hint",
            e: "k>o:put,_get o>a:copy_1 o>b:copy_2 o>d:copy_3 d~>c:hand_over a<>c:hash_trees",
        },
        "message-log": {
            n: "p:Producers@0,1/c=batches b1:Broker_1@1.6,1/q!=leader_of_partition_7 b2:Broker_2@3.2,0/q=in_sync b3:Broker_3@3.2,2/q=in_sync g1:Billing@4.9,0.5=group_at_offset_5 g2:Analytics@4.9,1.5=group_at_offset_2 o:Old_segments@1.6,2.3/d=object_storage",
            e: "p>b1:1_GB/s b1>b2:copy b1>b3:copy b1>g1 b1>g2 b1~>o",
        },
        monitoring: {
            n: "s:10,000_servers@0,1/c c:Collectors@1.5,1=split_by_server t:Time_series@3,1/d!=5M_series,_1.5_B d:Dashboards@4.6,0/c r:Rule_engine@4.6,1=every_30_s a:Alert_manager@4.6,2=group,_silence p:Phone@3,2/c x:Outside_check@3,2.9/x=dead_man's_switch",
            e: "c>s:scrape c>t:500k/s t>d t>r r>a a>p a~>x:I_am_alive x~>p",
        },
        leaderboard: {
            n: "g:Game_servers@0,0/c m:Match_service@1.4,0=checks_the_result d:Scores@2.9,0/d=the_truth q:Events@2.9,1/q u:Updater@4.2,1=ignores_repeats z:Sorted_set@4.2,2/m!=one_per_month a:Board_API@1.4,2 p:Players@0,2/c",
            e: "g>m:3k/s m>d d~>q:outbox q>u u>z:ZINCRBY p>a:1.5k/s a>z:top,_rank,_around",
        },
        "code-judge": {
            n: "u:Users@0,1/c a:API@1.1,1 d:Submissions@1.1,0/d q1:Contest@2.5,0.5/q=first q2:Practice@2.5,1.6/q=may_wait w:Workers@3.9,1=no_secrets b:Sandbox@5.4,0.4!=used_once,_no_network t:Tests@5.4,1.6/d=local_copy",
            e: "u>a:200/s a>d a>q1 a>q2 q1>w q2>w w>b:run w>t:compare",
        },
        "stock-exchange": {
            n: "c:Clients@0,1/c r:Risk_check@1.2,1=reserves_money s:Sequencer@2.5,1=number_1042 l:Input_log@3.8,1/q=the_truth e:Engine@5.2,0.2!=1_thread_per_symbol y:Standby@5.2,1.8=same_input m:Market_data@6.7,0.2 g:Ledger@6.7,1.8/d",
            e: "c>r:215k/s r>s s>l l>e l>y e>m:events e~>g:trades",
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
            '<span class="is-hard">the hard part</span>' +
            (edges.some((e) => e.dashed) ? '<span class="is-async">later, in the background</span>' : "");
        figure.prepend(wrap, legend);
    });
})();
