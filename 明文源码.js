import { connect } from 'cloudflare:sockets';

export default {
    fetch(request, env, ctx) {
        return createRequestWorker().fetch(request, env, ctx);
    }
};

const cmad = decodeURIComponent(atob('dGVsZWdyYW0lMjAlRTQlQkElQTQlRTYlQjUlODElRTclQkUlQTQlMjAlRTYlOEElODAlRTYlOUMlQUYlRTUlQTQlQTclRTQlQkQlQUMlN0UlRTUlOUMlQTglRTclQkElQkYlRTUlOEYlOTElRTclODklOEMhJTNDYnIlM0UKJTNDYSUyMGhyZWYlM0QlMjdodHRwcyUzQSUyRiUyRnQubWUlMkZDTUxpdXNzc3MlMjclM0VodHRwcyUzQSUyRiUyRnQubWUlMkZDTUxpdXNzc3MlM0MlMkZhJTNFJTNDYnIlM0UKLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tJTNDYnIlM0UKZ2l0aHViJTIwJUU5JUExJUI5JUU3JTlCJUFFJUU1JTlDJUIwJUU1JTlEJTgwJTIwU3RhciFTdGFyIVN0YXIhISElM0NiciUzRQolM0NhJTIwaHJlZiUzRCUyN2h0dHBzJTNBJTJGJTJGZ2l0aHViLmNvbSUyRmNtbGl1JTJGZWRnZXR1bm5lbCUyNyUzRWh0dHBzJTNBJTJGJTJGZ2l0aHViLmNvbSUyRmNtbGl1JTJGZWRnZXR1bm5lbCUzQyUyRmElM0UlM0NiciUzRQotLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0lM0NiciUzRQolMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjMlMjM='));
const 啥啥啥_写的这是啥啊 = atob('ZG14bGMzTT0=');
const httpPorts = ["8080", "8880", "2052", "2082", "2086", "2095"];
const subParams = ['sub', 'base64', 'b64', 'clash', 'singbox', 'sb'];
// 本地修改订阅转换器已返回的配置，不向客户端注入脚本，也不额外请求网络。
function lowRequestMode(env) {
    return !['0','off','false','no'].includes(String(env.LOW_REQUESTS ?? '1').trim().toLowerCase());
}

function updateInterval(env) {
    const h = Number(env.PROFILE_UPDATE_HOURS);
    return Number.isInteger(h) && h >= 1 && h <= 168 ? String(h) : (lowRequestMode(env) ? '24' : '6');
}

function subscriptionTarget(ua, url) {
    const q = url.searchParams;
    if (ua.includes('cf-workers-sub') || ua.includes('subconverter') || q.has('b64') || q.has('base64')) return '';
    if (q.has('clash')) return 'clash';
    if (q.has('singbox') || q.has('sb')) return 'singbox';
    if (q.has('loon')) return 'loon';
    if ((ua.includes('clash') || ua.includes('mihomo')) && !ua.includes('nekobox')) return 'clash';
    if (ua.includes('sing-box') || ua.includes('singbox')) return 'singbox';
    if (ua.includes('loon')) return 'loon';
    return '';
}

const activeGroups = new Set(['url-test','fallback','load-balance']);
const probeFields = ['url','interval','lazy','tolerance','timeout','max-failed-times','expected-status','strategy','health-check','test-url'];
const groupKeys = ['proxy-groups', 'Proxy Group'];
const providerKeys = ['proxy-providers', 'Proxy Provider'];

// 默认模板的三个自动组成员与主选择器重复。只在所有引用均可确定时收拢，
// 保持主选择器原来的首选线路顺序，不能因为去掉自动组让 DIRECT 变成第一项。
function simplifyDefaultGroups(groups, externalText) {
    const main = groups.find(g => g && g.type === 'select' && /节点选择$/.test(g.name) && Array.isArray(g.proxies));
    if (!main) return groups;
    const options = new Set(main.proxies);
    const same = new Map();
    for (const g of groups) {
        if (!g || !activeGroups.has(g.type) || !/(自动选择|故障转移|负载均衡)$/.test(g.name)) continue;
        if (!options.has(g.name) || externalText.includes(g.name) || g.use || g.filter || g['include-all']) continue;
        if (!Array.isArray(g.proxies) || !g.proxies.length || !g.proxies.every(n => typeof n === 'string' && options.has(n))) continue;
        if (groups.some(other => other && (other['default-selected'] === g.name || other['empty-fallback'] === g.name))) continue;
        same.set(g.name, g.proxies);
    }
    if (!same.size) return groups;
    for (const list of same.values()) if (list.some(v => same.has(v))) return groups;
    const kept = groups.filter(g => !g || !same.has(g.name));
    for (const g of kept) {
        if (!g || !Array.isArray(g.proxies) || !g.proxies.some(n => same.has(n))) continue;
        const result = new Set();
        for (const ref of g.proxies) {
            if (!same.has(ref)) result.add(ref);
            else if (g === main || !g.proxies.includes(main.name)) for (const n of same.get(ref)) result.add(n);
        }
        g.proxies = Array.from(result);
    }
    return kept;
}

function quietClash(raw, defaultTemplate) {
    // 常见的转换器输出中规则很多，只处理顶层策略组和订阅提供方，避免重写规则及节点。
    const source = raw.replace(/^\uFEFF/, '');
    const pattern = /^(?:[\w.-]+|"[^"\r\n]+"|'[^'\r\n]+')[ \t]*:(?=[ \t\r\n]|$)/gm;
    const entries = Array.from(source.matchAll(pattern), m => ({
        key: m[0].slice(0,-1).trim().replace(/^['"]|['"]$/g, ''), pos: m.index
    }));
    const sections = [], names = new Set([...groupKeys,...providerKeys]);
    for (let i = 0; i < entries.length; i++) {
        if (names.has(entries[i].key)) sections.push([entries[i].pos, entries[i+1]?.pos ?? source.length]);
    }
    const schema = workerYaml.CORE_SCHEMA.extend({ implicit: [workerYaml.types.merge] });
    const opts = {schema, maxDepth: 60, maxTotalMergeKeys: 10000};
    const dump = obj => workerYaml.dump(obj, {schema, lineWidth: -1, noRefs: false, sortKeys: false});
    function transform(obj, outside, simple) {
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
        let changed = false;
        for (const key of groupKeys) {
            let groups = obj[key];
            if (!Array.isArray(groups)) continue;
            if (simple && defaultTemplate) {
                const next = simplifyDefaultGroups(groups, outside);
                if (next !== groups) {
                    obj[key] = groups = next;
                    changed = true;
                }
            }
            for (const g of groups) {
                if (!g || typeof g !== 'object') continue;
                if (activeGroups.has(g.type)) {
                    g.type = 'select';
                    changed = true;
                }
                if (g.type !== 'select') continue;
                for (const field of probeFields) if (Object.prototype.hasOwnProperty.call(g,field)) {
                    delete g[field];
                    changed = true;
                }
            }
        }
        for (const key of providerKeys) {
            for (const p of Object.values(obj[key] || {})) {
                if (p && typeof p === 'object' && p['health-check']) {
                    p['health-check'] = {enable:false};
                    changed = true;
                }
            }
        }
        return changed;
    }
    // 有锚点、跨段引用、JSON 或其他复杂格式时，以整个文档为边界解析。
    const complex = /(?:^|[\s,:\[{])[&*][^\s,\]}]+/m.test(source) || /^\s*\{/.test(source) || /^(?:---|\.\.\.)\s*$/m.test(source);
    if (sections.length && !complex) {
        let output = source;
        for (const [a,b] of sections.reverse()) {
            const obj = workerYaml.load(source.slice(a,b), opts);
            if (!obj || !Object.keys(obj).every(k => names.has(k))) throw new Error('unexpected section');
            if (transform(obj, source.slice(0,a) + source.slice(b), true)) {
                output = output.slice(0,a) + dump(obj) + output.slice(b);
            }
        }
        return output;
    }
    const obj = workerYaml.load(source, opts);
    return transform(obj, '', false) ? dump(obj) : raw;
}

function quietSingBox(raw) {
    const doc = JSON.parse(raw.replace(/^\uFEFF/,''));
    if (!Array.isArray(doc?.outbounds)) return raw;
    let changed = false;
    doc.outbounds = doc.outbounds.map(o => {
        if (!o || o.type !== 'urltest' || !Array.isArray(o.outbounds) || !o.outbounds.length) return o;
        const item = {type:'selector', tag:o.tag, outbounds:o.outbounds, default:o.outbounds[0]};
        if (typeof o.interrupt_exist_connections === 'boolean') item.interrupt_exist_connections = o.interrupt_exist_connections;
        changed = true;
        return item;
    });
    return changed ? JSON.stringify(doc,null,2) : raw;
}

// 只改变 [Proxy Group]，不改远程订阅、规则更新间隔或节点中的 URL。
function quietLoon(raw) {
    let inGroup = false;
    const omit = /^(?:url|interval|tolerance|max-timeout|timeout|algorithm|strategy|lazy|test-url)\s*=/i;
    return raw.split(/\r?\n/).map(line => {
        const header = /^\s*\[([^\]]+)\]/.exec(line);
        if (header) {
            inGroup = header[1].trim().toLowerCase() === 'proxy group';
            return line;
        }
        if (!inGroup || /^\s*[#;]/.test(line)) return line;
        const hit = /^(\s*[^=]+?\s*=\s*)(url-test|fallback|load-balance|select)\s*,(.*)$/i.exec(line);
        if (!hit) return line;
        const parts = [];
        let quote = '', start = 0;
        for (let i=0; i<hit[3].length; ++i) {
            const c = hit[3][i];
            if (c === '\\') { i++; continue; }
            if (quote) { if (c === quote) quote = ''; continue; }
            if (c === '"' || (c === "'" && !hit[3].slice(start,i).trim())) { quote = c; continue; }
            if (c === ',') { parts.push(hit[3].slice(start,i).trim()); start = i+1; }
        }
        if (quote) return line;
        parts.push(hit[3].slice(start).trim());
        const nodes = parts.filter(v => v && !omit.test(v));
        return nodes.length ? hit[1] + 'select, ' + nodes.join(', ') : line;
    }).join(raw.includes('\r\n') ? '\r\n' : '\n');
}

function withoutPeriodicTests(raw, target, env, defaultTemplate) {
    if (!target || !lowRequestMode(env) || typeof raw !== 'string' || !raw) return raw;
    try {
        if (target === 'clash') return quietClash(raw, defaultTemplate);
        if (target === 'singbox') return quietSingBox(raw);
        if (target === 'loon') return quietLoon(raw);
    } catch {
        // 兼容自定义转换器返回的其他格式；不记录原文或密钥。
        console.warn('LOW_REQUESTS: 无法识别 ' + target + ' 配置，保留原有内容，请检查客户端定时检测。');
    }
    return raw;
}

// 模块内只复用静态常量、无流式状态的解码器和按绑定对象隔离的已完成结果。
const wsDomainDecoder = new TextDecoder();
const DEFAULT_subConverter = atob('U3ViQXBpLkNtbGlVc3NzUy5OZXQ=');
const DEFAULT_subConfig = atob('aHR0cHM6Ly9yYXcuZ2l0aHVidXNlcmNvbnRlbnQuY29tL0FDTDRTU1IvQUNMNFNTUi9tYXN0ZXIvQ2xhc2gvY29uZmlnL0FDTDRTU1JfT25saW5lX01pbmlfTXVsdGlNb2RlLmluaQ==');
const defaultBan = Object.freeze([atob('c3BlZWQuY2xvdWRmbGFyZS5jb20=')]);
const rotationCache = new WeakMap();
function bytesView(data) {
    return data instanceof Uint8Array ? data : ArrayBuffer.isView(data)
        ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : new Uint8Array(data);
}
function matchesUser(bytes, id) {
    if (!id || id.length !== 36) return false;
    let diff = 0;
    for (let i=1,j=0; i<=16; ++i,j+=2) {
        if (j===8 || j===13 || j===18 || j===23) ++j;
        const a = id.charCodeAt(j), b = id.charCodeAt(j+1);
        const high = a<=57 ? a-48 : (a|32)-87;
        const low = b<=57 ? b-48 : (b|32)-87;
        diff |= bytes[i] ^ ((high<<4) | low);
    }
    return diff === 0;
}
// 每个 HTTP 请求和每次 WebSocket 握手拥有独立上下文，供后续异步回调继续使用。
// 保持所有旧的变量名，避免修改原有部署脚本和绑定。
function createRequestWorker() {

let userID = 'kka';
let proxyIP = 'cf.junkatz.com';
//let sub = '';
let subConverter = DEFAULT_subConverter;
let subConfig = DEFAULT_subConfig;
let subProtocol = 'https';
let subEmoji = 'true';
let socks5Address = '';
let enableSocks = false;
let enableHttp = false;
let noTLS = 'false';
let expire = 4102329600; // 默认值 2099-12-31，后面会根据 EXPIRY_DATE 覆盖
let proxyIPs;
let socks5s;
let go2Socks5s = [
    '*tapecontent.net',
    '*cloudatacdn.com',
    '*.loadshare.org',
];
let addresses = [];
let addressesapi = ["https://raw.githubusercontent.com/hzj495/junka/refs/heads/main/hk.txt?proxyip=true"];
let addressesnotls = [];
let addressesnotlsapi = [];
let addressescsv = [];
let DLS = 8;
let remarkIndex = 1;//CSV备注所在列偏移量
let FileName = 'kka';
let BotToken;
let ChatID;
let proxyhosts = [];
let proxyhostsURL;
let 请求CF反代IP = 'false';
let httpsPorts = ["2053", "2083", "2087", "2096", "8443"];
let 有效时间 = 30;
let 更新时间 = 3;
let userIDLow;
let userIDTime = "";
let proxyIPPool = [];
let path = '/?ed=2560';
let 动态UUID = userID;
let link = [];
let banHosts = defaultBan;
let SCV = 'false';
let allowInsecure = '&allowInsecure=1';

// 到期时间控制
let expiryDate = '';  // 格式：YYYY-MM-DD

let code2SubscriptionURL = '';

const worker = {
    async fetch(request, env, ctx) {
        try {
            const upgradeHeader = (request.headers.get('Upgrade') || '').trim().toLowerCase();
            const isWS = upgradeHeader === 'websocket';
            userID = env.UUID || env.uuid || env.PASSWORD || env.pswd || userID;
            if (env.KEY || env.TOKEN || (userID && !isValidUUID(userID))) {
                动态UUID = env.KEY || env.TOKEN || userID;
                有效时间 = Number(env.TIME) || 有效时间;
                更新时间 = Number(env.UPTIME) || 更新时间;
                const userIDs = await 生成动态UUID(动态UUID, env);
                userID = userIDs[0];
                userIDLow = userIDs[1];
            } else 动态UUID = userID;

            if (!userID) {
                return new Response('请设置你的UUID变量，或尝试重试部署，检查变量是否生效？', {
                    status: 404,
                    headers: {
                        "Content-Type": "text/plain;charset=utf-8",
                    }
                });
            }
            
            // 读取到期时间配置
            expiryDate = env.EXPIRY_DATE || expiryDate;

            // 每次请求按北京时间次日零点判断，使用同一次解析得到的截止时间。
            const timeCheck = checkExpiry(expiryDate ? 'fixed' : 'none', expiryDate, 0, 24, '', env, isWS);
            if (!timeCheck.valid) {
                return new Response(timeCheck.message, {
                    status: 403,
                    headers: { 
                        "Content-Type": "text/plain;charset=utf-8",
                        "Cache-Control": "no-store"
                    }
                });
            }
            
            const url = new URL(request.url);
            const lowerPath = isWS ? url.pathname.toLowerCase() : '';
            if (env.BAN) banHosts = 整理(env.BAN);
            if (isWS) {
                let selected = url.searchParams.get('proxyip');
                if (selected === null) {
                    if (lowerPath.includes('/proxyip=')) selected = lowerPath.split('/proxyip=')[1];
                    else if (lowerPath.includes('/proxyip.')) selected = 'proxyip.' + lowerPath.split('/proxyip.')[1];
                    else if (lowerPath.includes('/pyip=')) selected = lowerPath.split('/pyip=')[1];
                    else if (lowerPath.includes('/ip=')) selected = lowerPath.split('/ip=')[1];
                }
                if (selected !== null) {
                    proxyIP = selected;
                    enableSocks = false;
                    return handleWebSocket(request, env.WS_DIAG);
                }
            }
            proxyIP = env.PROXYIP || env.proxyip || proxyIP;
            proxyIPs = 整理(proxyIP);
            proxyIP = proxyIPs[Math.floor(Math.random() * proxyIPs.length)];
            proxyIP = proxyIP ? proxyIP.toLowerCase() : request.cf.colo + '.PrOXYip.CMLiussss.NeT';
            socks5Address = env.HTTP || env.SOCKS5 || socks5Address;
            socks5s = 整理(socks5Address);
            socks5Address = socks5s[Math.floor(Math.random() * socks5s.length)];
            enableHttp = env.HTTP ? true : socks5Address.toLowerCase().includes('http://');
            socks5Address = socks5Address.split('//')[1] || socks5Address;
            if (env.GO2SOCKS5) go2Socks5s = 整理(env.GO2SOCKS5);
            if (!isWS) {
                const UA = request.headers.get('User-Agent') || 'null';
                const userAgent = UA.toLowerCase();
                if (env.CFPORTS) httpsPorts = 整理(env.CFPORTS);
                if (socks5Address) {
                    try {
                        socks5AddressParser(socks5Address);
                        请求CF反代IP = env.RPROXYIP || 'false';
                        enableSocks = true;
                    } catch {
                        请求CF反代IP = env.RPROXYIP || !proxyIP ? 'true' : 'false';
                        enableSocks = false;
                    }
                } else {
                    请求CF反代IP = env.RPROXYIP || !proxyIP ? 'true' : 'false';
                }
                const currentDate = new Date();
                currentDate.setHours(0, 0, 0, 0);
                const timestamp = Math.ceil(currentDate.getTime() / 1000);
                const fakeUserIDMD5 = await 双重哈希(`${userID}${timestamp}`);
                const fakeUserID = [
                    fakeUserIDMD5.slice(0, 8),
                    fakeUserIDMD5.slice(8, 12),
                    fakeUserIDMD5.slice(12, 16),
                    fakeUserIDMD5.slice(16, 20),
                    fakeUserIDMD5.slice(20)
                ].join('-');

                const fakeHostName = `${fakeUserIDMD5.slice(6, 9)}.${fakeUserIDMD5.slice(13, 19)}`;

                if (env.ADD) addresses = 整理(env.ADD);
                if (env.ADDAPI) addressesapi = 整理(env.ADDAPI);
                if (env.ADDNOTLS) addressesnotls = 整理(env.ADDNOTLS);
                if (env.ADDNOTLSAPI) addressesnotlsapi = 整理(env.ADDNOTLSAPI);
                if (env.ADDCSV) addressescsv = 整理(env.ADDCSV);
                DLS = Number(env.DLS) || DLS;
                remarkIndex = Number(env.CSVREMARK) || remarkIndex;
                BotToken = env.TGTOKEN || BotToken;
                ChatID = env.TGID || ChatID;
                FileName = env.SUBNAME || FileName;
                subEmoji = env.SUBEMOJI || env.EMOJI || subEmoji;
                if (subEmoji == '0') subEmoji = 'false';
                if (env.LINK) link = 整理(env.LINK);
                let sub = env.SUB || '';
                subConverter = env.SUBAPI || subConverter;
                if (subConverter.includes("http://")) {
                    subConverter = subConverter.split("//")[1];
                    subProtocol = 'http';
                } else {
                    subConverter = subConverter.split("//")[1] || subConverter;
                }
                subConfig = env.SUBCONFIG || subConfig;
                if (url.searchParams.has('sub') && url.searchParams.get('sub') !== '') sub = url.searchParams.get('sub').toLowerCase();
                if (url.searchParams.has('notls')) noTLS = 'true';

                if (url.searchParams.has('proxyip')) {
                    path = `/proxyip=${url.searchParams.get('proxyip')}`;
                    请求CF反代IP = 'false';
                } else if (url.searchParams.has('socks5')) {
                    path = url.searchParams.has('globalproxy') ? `/?socks5=${url.searchParams.get('socks5')}&globalproxy` : `/?socks5=${url.searchParams.get('socks5')}`;
                    请求CF反代IP = 'false';
                } else if (url.searchParams.has('socks')) {
                    path = url.searchParams.has('globalproxy') ? `/?socks5=${url.searchParams.get('socks')}&globalproxy` : `/?socks5=${url.searchParams.get('socks')}`;
                    请求CF反代IP = 'false';
                } else if (url.searchParams.has('http')) {
                    path = url.searchParams.has('globalproxy') ? `/?http=${url.searchParams.get('http')}&globalproxy` : `/?http=${url.searchParams.get('http')}`;
                    请求CF反代IP = 'false';
                }

                SCV = env.SCV || SCV;
                if (!SCV || SCV == '0' || SCV == 'false') allowInsecure = '';
                else SCV = 'true';
                const 路径 = url.pathname.toLowerCase();
                if (路径 == '/') {
                    if (env.URL302) return Response.redirect(env.URL302, 302);
                    else if (env.URL) return await 代理URL(env.URL, url);
                    else return new Response(await nginx(), {
                        status: 200,
                        headers: {
                            'Content-Type': 'text/html; charset=UTF-8',
                        },
                    });
                } else if (路径 == `/${fakeUserID}/merge-code2` || 路径 == `/${fakeUserID}/merge-code2/`) {
                    // 仅供代码1原订阅转换后端读取：返回“代码1 + 代码2”的 Base64 原始订阅。
                    // code2isp 来自最终用户请求，避免这里被订阅转换后端/Cloudflare ASN 干扰。
                    const 内部运营商 = 规范化代码2运营商(url.searchParams.get('code2isp'));
                    const sourceUrl = new URL(request.url);
                    sourceUrl.pathname = `/${fakeUserID}`;
                    ['clash', 'singbox', 'sb', 'loon', 'b64', 'base64'].forEach(key => sourceUrl.searchParams.delete(key));
                    const mergedSource = await 生成配置信息(
                        userID,
                        request.headers.get('Host'),
                        sub,
                        'CF-Workers-SUB',
                        请求CF反代IP,
                        sourceUrl,
                        fakeUserID,
                        fakeHostName,
                        env,
                        timeCheck,
                        request,
                        内部运营商
                    );
                    return new Response(`${mergedSource}`, {
                        status: 200,
                        headers: {
                            'Content-Type': 'text/plain;charset=utf-8',
                            'Cache-Control': 'no-store'
                        }
                    });
                } else if (路径 == `/${fakeUserID}`) {
                    const fakeConfig = await 生成配置信息(userID, request.headers.get('Host'), sub, 'CF-Workers-SUB', 请求CF反代IP, url, fakeUserID, fakeHostName, env, timeCheck, request);
                    return new Response(`${fakeConfig}`, { status: 200 });
                } else if ((url.pathname == `/${动态UUID}/config.json` || 路径 == `/${userID}/config.json`) && url.searchParams.get('token') === await 双重哈希(fakeUserID + UA)) {
                    return await config_Json(userID, request.headers.get('Host'), sub, UA, 请求CF反代IP, url, fakeUserID, fakeHostName, env);
                } else if (url.pathname == `/${动态UUID}/edit` || 路径 == `/${userID}/edit`) {
                    return await KV(request, env);
                } else if (url.pathname == `/${动态UUID}/bestip` || 路径 == `/${userID}/bestip`) {
                    return await bestIP(request, env);
                } else if (url.pathname == `/${动态UUID}` || 路径 == `/${userID}`) {
                    await sendMessage(`#获取订阅 ${FileName}`, request.headers.get('CF-Connecting-IP'), `UA: ${UA}</tg-spoiler>\n域名: ${url.hostname}\n<tg-spoiler>入口: ${url.pathname + url.search}</tg-spoiler>`);
                    const 维列斯Config = await 生成配置信息(userID, request.headers.get('Host'), sub, UA, 请求CF反代IP, url, fakeUserID, fakeHostName, env, timeCheck, request);
                    
                    // ===== 修改开始：将流量统计改为无限 =====
                    // 原代码中会计算 pagesSum 和 workersSum，现在直接设为 0 表示无限
                    let pagesSum = 0;
                    let workersSum = 0;
                    let total = 0;   // 总流量无限
                    // 注释掉原有的流量获取逻辑，不再使用
                    // if ((env.CF_EMAIL && env.CF_APIKEY) || (env.CF_ID && env.CF_APITOKEN)) {
                    //     const usage = await getUsage(env.CF_ID, env.CF_EMAIL, env.CF_APIKEY, env.CF_APITOKEN, env.CF_ALL);
                    //     pagesSum = usage[1];
                    //     workersSum = usage[2];
                    //     total = env.CF_ALL ? Number(env.CF_ALL) : (1024 * 100); // 100K
                    // }
                    // ===== 修改结束 =====

                    if (userAgent && userAgent.includes('mozilla')) {
                        return new Response(维列斯Config, {
                            status: 200,
                            headers: {
                                "Content-Type": "text/html;charset=utf-8",
                                "Profile-Update-Interval": updateInterval(env),
                                "Subscription-Userinfo": `upload=${pagesSum}; download=${workersSum}; total=${total}; expire=${expire}`,
                                "Cache-Control": "no-store",
                            }
                        });
                    } else {
                        return new Response(维列斯Config, {
                            status: 200,
                            headers: {
                                "Content-Disposition": `attachment; filename=${FileName}; filename*=utf-8''${encodeURIComponent(FileName)}`,
                                //"Content-Type": "text/plain;charset=utf-8",
                                "Profile-Update-Interval": updateInterval(env),
                                "Profile-web-page-url": request.url.includes('?') ? request.url.split('?')[0] : request.url,
                                "Subscription-Userinfo": `upload=${pagesSum}; download=${workersSum}; total=${total}; expire=${expire}`,
                            }
                        });
                    }
                } else {
                    if (env.URL302) return Response.redirect(env.URL302, 302);
                    else if (env.URL) return await 代理URL(env.URL, url);
                    else return new Response('不用怀疑！你的地址输入错误！！！', { status: 404 });
                }
            } else {
                socks5Address = url.searchParams.get('socks5') || url.searchParams.get('http') || socks5Address;
                enableHttp = url.searchParams.get('http') ? true : enableHttp;
                go2Socks5s = url.searchParams.has('globalproxy') ? ['all in'] : go2Socks5s;

                if (lowerPath.includes('/socks5=')) socks5Address = url.pathname.split('5=')[1];
                else if (lowerPath.includes('/socks://') || lowerPath.includes('/socks5://') || lowerPath.includes('/http://')) {
                    enableHttp = url.pathname.includes('http://');
                    socks5Address = url.pathname.split('://')[1].split('#')[0];
                    if (socks5Address.includes('@')) {
                        const lastAtIndex = socks5Address.lastIndexOf('@');
                        let userPassword = socks5Address.substring(0, lastAtIndex).replaceAll('%3D', '=');
                        const base64Regex = /^(?:[A-Z0-9+/]{4})*(?:[A-Z0-9+/]{2}==|[A-Z0-9+/]{3}=)?$/i;
                        if (base64Regex.test(userPassword) && !userPassword.includes(':')) userPassword = atob(userPassword);
                        socks5Address = `${userPassword}@${socks5Address.substring(lastAtIndex + 1)}`;
                    }
                    go2Socks5s = ['all in'];//开启全局SOCKS5
                }

                if (socks5Address) {
                    try {
                        socks5AddressParser(socks5Address);
                        enableSocks = true;
                    } catch (err) {
                        let e = err;
                        console.log(e.toString());
                        enableSocks = false;
                    }
                } else {
                    enableSocks = false;
                }

                return handleWebSocket(request, env.WS_DIAG);
            }
        } catch (err) {
            let e = err;
            return new Response(e.toString());
        }
    },
};

/**
 * 检查订阅是否在有效期内
 * @param {string} mode 模式
 * @param {string} value 配置值
 * @param {number} dailyStart 每日开始时间
 * @param {number} dailyEnd 每日结束时间
 * @param {string} firstUse 首次使用时间
 * @param {object} env 环境变量
 * @returns {object} {valid: boolean, message: string}
 */
function checkExpiry(mode, value, dailyStart, dailyEnd, firstUse, env, isWS) {
    const now = new Date();
    
    // 无限制模式
    if (mode === 'none' || !mode) {
        return { valid: true, message: '' };
    }
    
    // 固定日期模式
    if (mode === 'fixed') {
        // 将日期字符串解析为北京时间当天的 00:00:00
        const beijingDateStr = value + "T00:00:00+08:00";
        const beijingDate = new Date(beijingDateStr);
        if (isNaN(beijingDate.getTime())) {
            console.error('无效的固定日期格式，应为 YYYY-MM-DD');
            return { valid: true, message: '' };
        }
        // 过期时刻 = 次日 00:00:00 北京时间
        const expiryTime = beijingDate.getTime() + 24 * 60 * 60 * 1000;
        
        expire = Math.floor(expiryTime / 1000);
        if (now.getTime() >= expiryTime) {
            const expiryStr = beijingDate.toLocaleDateString('zh-CN');
            return {
                valid: false,
                message: `❌ 订阅已过期！\n有效期至：${expiryStr}\n请联系管理员。`
            };
        }
        
        if (isWS) return { valid: true };
        const daysLeft = Math.ceil((expiryTime - now.getTime()) / (1000 * 60 * 60 * 24));
        return {
            valid: true,
            message: `✅ 订阅有效，剩余：${daysLeft}天`
        };
    }
    
    // 相对有效期模式（从首次使用开始计算）
    if (mode === 'relative') {
        if (!firstUse) {
            // 首次使用，记录时间在外部处理
            return { valid: true, message: '首次使用，开始计时' };
        }
        
        const days = parseInt(value) || 30;
        const firstUseDate = new Date(firstUse);
        const expiryDate = new Date(firstUseDate);
        expiryDate.setDate(expiryDate.getDate() + days);
        
        if (now > expiryDate) {
            return {
                valid: false,
                message: `❌ 订阅已过期！\n使用期限：${days}天\n请联系管理员。`
            };
        }
        
        const daysUsed = Math.ceil((now - firstUseDate) / (1000 * 60 * 60 * 24));
        const daysLeft = days - daysUsed;
        return {
            valid: true,
            message: `✅ 订阅有效\n已用：${daysUsed}天\n剩余：${daysLeft}天`
        };
    }
    
    // 每日时间段模式
    if (mode === 'daily') {
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        const currentTime = currentHour + currentMinute / 60;
        
        if (currentTime < dailyStart || currentTime >= dailyEnd) {
            const formatTime = (hour) => {
                const h = Math.floor(hour);
                const m = Math.floor((hour - h) * 60);
                return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
            };
            
            return {
                valid: false,
                message: `❌ 当前时段不可用\n可用时间：${formatTime(dailyStart)} - ${formatTime(dailyEnd)}`
            };
        }
        
        return {
            valid: true,
            message: `✅ 当前时段可用`
        };
    }
    
    return { valid: true, message: '' };
}


function isValidUUID(uuid) {
    // 定义一个正则表达式来匹配 UUID 格式
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[4][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    // 使用正则表达式测试 UUID 字符串
    return uuidRegex.test(uuid);
}


function socks5AddressParser(address) {
    // 使用 "@" 分割地址，分为认证部分和服务器地址部分
    const lastAtIndex = address.lastIndexOf("@");
    let [latter, former] = lastAtIndex === -1 ? [address, undefined] : [address.substring(lastAtIndex + 1), address.substring(0, lastAtIndex)];
    let username, password, hostname, port;

    // 如果存在 former 部分，说明提供了认证信息
    if (former) {
        const formers = former.split(":");
        if (formers.length !== 2) {
            throw new Error('无效的 SOCKS 地址格式：认证部分必须是 "username:password" 的形式');
        }
        [username, password] = formers;
    }

    // 解析服务器地址部分
    const latters = latter.split(":");
    // 检查是否是IPv6地址带端口格式 [xxx]:port
    if (latters.length > 2 && latter.includes("]:")) {
        // IPv6地址带端口格式：[2001:db8::1]:8080
        port = Number(latter.split("]:")[1].replace(/[^\d]/g, ''));
        hostname = latter.split("]:")[0] + "]"; // 正确提取hostname部分
    } else if (latters.length === 2) {
        // IPv4地址带端口或域名带端口
        port = Number(latters.pop().replace(/[^\d]/g, ''));
        hostname = latters.join(":");
    } else {
        port = 80;
        hostname = latter;
    }

    if (isNaN(port)) {
        throw new Error('无效的 SOCKS 地址格式：端口号必须是数字');
    }

    // 处理 IPv6 地址的特殊情况
    // IPv6 地址包含多个冒号，所以必须用方括号括起来，如 [2001:db8::1]
    const regex = /^\[.*\]$/;
    if (hostname.includes(":") && !regex.test(hostname)) {
        throw new Error('无效的 SOCKS 地址格式：IPv6 地址必须用方括号括起来，如 [2001:db8::1]');
    }

    //if (/^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?).){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(hostname)) hostname = `${atob('d3d3Lg==')}${hostname}${atob('LmlwLjA5MDIyNy54eXo=')}`;
    // 返回解析后的结果
    return {
        username,  // 用户名，如果没有则为 undefined
        password,  // 密码，如果没有则为 undefined
        hostname,  // 主机名，可以是域名、IPv4 或 IPv6 地址
        port,	 // 端口号，已转换为数字类型
    }
}


/**
 * 恢复被伪装的信息
 * 这个函数用于将内容中的假用户ID和假主机名替换回真实的值
 * 
 * @param {string} content 需要处理的内容
 * @param {string} userID 真实的用户ID
 * @param {string} hostName 真实的主机名
 * @param {boolean} isBase64 内容是否是Base64编码的
 * @returns {string} 恢复真实信息后的内容
 */
function 恢复伪装信息(content, userID, hostName, fakeUserID, fakeHostName, isBase64) {
    if (isBase64) content = atob(content);  // 如果内容是Base64编码的，先解码

    // 使用正则表达式全局替换（'g'标志）
    // 将所有出现的假用户ID和假主机名替换为真实的值
    content = content.split(fakeUserID).join(userID)
        .split(fakeHostName).join(hostName);

    if (isBase64) content = btoa(content);  // 如果原内容是Base64编码的，处理完后再次编码

    return content;
}



/**
 * 双重MD5哈希函数
 * 这个函数对输入文本进行两次MD5哈希，增强安全性
 * 第二次哈希使用第一次哈希结果的一部分作为输入
 * 
 * @param {string} 文本 要哈希的文本
 * @returns {Promise<string>} 双重哈希后的小写十六进制字符串
 */
async function 双重哈希(文本) {
    const 编码器 = new TextEncoder();

    const 第一次哈希 = await crypto.subtle.digest('MD5', 编码器.encode(文本));
    const 第一次哈希数组 = Array.from(new Uint8Array(第一次哈希));
    const 第一次十六进制 = 第一次哈希数组.map(字节 => 字节.toString(16).padStart(2, '0')).join('');

    const 第二次哈希 = await crypto.subtle.digest('MD5', 编码器.encode(第一次十六进制.slice(7, 27)));
    const 第二次哈希数组 = Array.from(new Uint8Array(第二次哈希));
    const 第二次十六进制 = 第二次哈希数组.map(字节 => 字节.toString(16).padStart(2, '0')).join('');

    return 第二次十六进制.toLowerCase();
}


async function 代理URL(代理网址, 目标网址) {
    const 网址列表 = 整理(代理网址);
    const 完整网址 = 网址列表[Math.floor(Math.random() * 网址列表.length)];

    // 解析目标 URL
    let 解析后的网址 = new URL(完整网址);
    // 提取并可能修改 URL 组件
    let 协议 = 解析后的网址.protocol.slice(0, -1) || 'https';
    let 主机名 = 解析后的网址.hostname;
    let 路径名 = 解析后的网址.pathname;
    let 查询参数 = 解析后的网址.search;

    // 处理路径名
    if (路径名.charAt(路径名.length - 1) == '/') {
        路径名 = 路径名.slice(0, -1);
    }
    路径名 += 目标网址.pathname;

    // 构建新的 URL
    let 新网址 = `${协议}://${主机名}${路径名}${查询参数}`;

    // 反向代理请求
    let 响应 = await fetch(新网址);

    // 创建新的响应
    let 新响应 = new Response(响应.body, {
        status: 响应.status,
        statusText: 响应.statusText,
        headers: 响应.headers
    });

    // 添加自定义头部，包含 URL 信息
    //新响应.headers.set('X-Proxied-By', 'Cloudflare Worker');
    //新响应.headers.set('X-Original-URL', 完整网址);
    新响应.headers.set('X-New-URL', 新网址);

    return 新响应;
}





async function 整理优选列表(api) {
    if (!api || api.length === 0) return [];

    let newapi = "";

    // 创建一个AbortController对象，用于控制fetch请求的取消
    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort(); // 取消所有请求
    }, 2000); // 2秒后触发

    try {
        // 使用Promise.allSettled等待所有API请求完成，无论成功或失败
        // 对api数组进行遍历，对每个API地址发起fetch请求
        const responses = await Promise.allSettled(api.map(apiUrl => fetch(apiUrl, {
            method: 'get',
            headers: {
                'Accept': 'text/html,application/xhtml+xml,application/xml;',
                'User-Agent': atob('Q0YtV29ya2Vycy1lZGdldHVubmVsL2NtbGl1')
            },
            signal: controller.signal // 将AbortController的信号量添加到fetch请求中，以便于需要时可以取消请求
        }).then(response => response.ok ? response.text() : Promise.reject())));

        // 遍历所有响应
        for (const [index, response] of responses.entries()) {
            // 检查响应状态是否为'fulfilled'，即请求成功完成
            if (response.status === 'fulfilled') {
                // 获取响应的内容
                const content = await response.value;

                const lines = content.split(/\r?\n/);
                let 节点备注 = '';
                let 测速端口 = '443';

                if (lines[0].split(',').length > 3) {
                    const idMatch = api[index].match(/id=([^&]*)/);
                    if (idMatch) 节点备注 = idMatch[1];

                    const portMatch = api[index].match(/port=([^&]*)/);
                    if (portMatch) 测速端口 = portMatch[1];

                    for (let i = 1; i < lines.length; i++) {
                        const columns = lines[i].split(',')[0];
                        if (columns) {
                            newapi += `${columns}:${测速端口}${节点备注 ? `#${节点备注}` : ''}\n`;
                            if (api[index].includes('proxyip=true')) proxyIPPool.push(`${columns}:${测速端口}`);
                        }
                    }
                } else {
                    // 验证当前apiUrl是否带有'proxyip=true'
                    if (api[index].includes('proxyip=true')) {
                        // 如果URL带有'proxyip=true'，则将内容添加到proxyIPPool
                        proxyIPPool = proxyIPPool.concat((整理(content)).map(item => {
                            const baseItem = item.split('#')[0] || item;
                            if (baseItem.includes(':')) {
                                const port = baseItem.split(':')[1];
                                if (!httpsPorts.includes(port)) {
                                    return baseItem;
                                }
                            } else {
                                return `${baseItem}:443`;
                            }
                            return null; // 不符合条件时返回 null
                        }).filter(Boolean)); // 过滤掉 null 值
                    }
                    // 将内容添加到newapi中
                    newapi += content + '\n';
                }
            }
        }
    } catch (error) {
        console.error(error);
    } finally {
        // 无论成功或失败，最后都清除设置的超时定时器
        clearTimeout(timeout);
    }

    const newAddressesapi = 整理(newapi);

    // 返回处理后的结果
    return newAddressesapi;
}


async function 整理测速结果(tls) {
    if (!addressescsv || addressescsv.length === 0) {
        return [];
    }

    let newAddressescsv = [];

    for (const csvUrl of addressescsv) {
        try {
            const response = await fetch(csvUrl);

            if (!response.ok) {
                console.error('获取CSV地址时出错:', response.status, response.statusText);
                continue;
            }

            const text = await response.text();// 使用正确的字符编码解析文本内容
            let lines;
            if (text.includes('\r\n')) {
                lines = text.split('\r\n');
            } else {
                lines = text.split('\n');
            }

            // 检查CSV头部是否包含必需字段
            const header = lines[0].split(',');
            const tlsIndex = header.indexOf('TLS');

            const ipAddressIndex = 0;// IP地址在 CSV 头部的位置
            const portIndex = 1;// 端口在 CSV 头部的位置
            const dataCenterIndex = tlsIndex + remarkIndex; // 数据中心是 TLS 的后一个字段

            if (tlsIndex === -1) {
                console.error('CSV文件缺少必需的字段');
                continue;
            }

            // 从第二行开始遍历CSV行
            for (let i = 1; i < lines.length; i++) {
                const columns = lines[i].split(',');
                const speedIndex = columns.length - 1; // 最后一个字段
                // 检查TLS是否为"TRUE"且速度大于DLS
                if (columns[tlsIndex].toUpperCase() === tls && parseFloat(columns[speedIndex]) > DLS) {
                    const ipAddress = columns[ipAddressIndex];
                    const port = columns[portIndex];
                    const dataCenter = columns[dataCenterIndex];

                    const formattedAddress = `${ipAddress}:${port}#${dataCenter}`;
                    newAddressescsv.push(formattedAddress);
                    if (csvUrl.includes('proxyip=true') && columns[tlsIndex].toUpperCase() == 'true' && !httpsPorts.includes(port)) {
                        // 如果URL带有'proxyip=true'，则将内容添加到proxyIPPool
                        proxyIPPool.push(`${ipAddress}:${port}`);
                    }
                }
            }
        } catch (error) {
            console.error('获取CSV地址时出错:', error);
            continue;
        }
    }

    return newAddressescsv;
}





function 生成本地订阅(host, UUID, noTLS, newAddressesapi, newAddressescsv, newAddressesnotlsapi, newAddressesnotlscsv) {
    const regex = /^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}|\[.*\]):?(\d+)?#?(.*)?$/;
    addresses = addresses.concat(newAddressesapi);
    addresses = addresses.concat(newAddressescsv);
    let notlsresponseBody;
    if (noTLS == 'true') {
        addressesnotls = addressesnotls.concat(newAddressesnotlsapi);
        addressesnotls = addressesnotls.concat(newAddressesnotlscsv);
        const uniqueAddressesnotls = [...new Set(addressesnotls)];

        notlsresponseBody = uniqueAddressesnotls.map(address => {
            let port = "-1";
            let addressid = address;

            const match = addressid.match(regex);
            if (!match) {
                if (address.includes(':') && address.includes('#')) {
                    const parts = address.split(':');
                    address = parts[0];
                    const subParts = parts[1].split('#');
                    port = subParts[0];
                    addressid = subParts[1];
                } else if (address.includes(':')) {
                    const parts = address.split(':');
                    address = parts[0];
                    port = parts[1];
                } else if (address.includes('#')) {
                    const parts = address.split('#');
                    address = parts[0];
                    addressid = parts[1];
                }

                if (addressid.includes(':')) {
                    addressid = addressid.split(':')[0];
                }
            } else {
                address = match[1];
                port = match[2] || port;
                addressid = match[3] || address;
            }

            if (!isValidIPv4(address) && port == "-1") {
                for (let httpPort of httpPorts) {
                    if (address.includes(httpPort)) {
                        port = httpPort;
                        break;
                    }
                }
            }
            if (port == "-1") port = "80";

            let 伪装域名 = host;
            let 最终路径 = path;
            let 节点备注 = '';
            const 协议类型 = atob(啥啥啥_写的这是啥啊);

            const ctx = `${协议类型}://${UUID}@${address}:${port + atob('P2VuY3J5cHRpb249bm9uZSZzZWN1cml0eT0mdHlwZT13cyZob3N0PQ==') + 伪装域名}&path=${encodeURIComponent(最终路径)}#${encodeURIComponent(addressid + 节点备注)}`;

            return ctx;

        }).join('\n');
    }

    // 使用Set对象去重
    const uniqueAddresses = [...new Set(addresses)];

    const responseBody = uniqueAddresses.map(address => {
        let port = "-1";
        let addressid = address;

        const match = addressid.match(regex);
        if (!match) {
            if (address.includes(':') && address.includes('#')) {
                const parts = address.split(':');
                address = parts[0];
                const subParts = parts[1].split('#');
                port = subParts[0];
                addressid = subParts[1];
            } else if (address.includes(':')) {
                const parts = address.split(':');
                address = parts[0];
                port = parts[1];
            } else if (address.includes('#')) {
                const parts = address.split('#');
                address = parts[0];
                addressid = parts[1];
            }

            if (addressid.includes(':')) {
                addressid = addressid.split(':')[0];
            }
        } else {
            address = match[1];
            port = match[2] || port;
            addressid = match[3] || address;
        }

        if (!isValidIPv4(address) && port == "-1") {
            for (let httpsPort of httpsPorts) {
                if (address.includes(httpsPort)) {
                    port = httpsPort;
                    break;
                }
            }
        }
        if (port == "-1") port = "443";

        let 伪装域名 = host;
        let 最终路径 = path;
        let 节点备注 = '';
        const matchingProxyIP = proxyIPPool.find(proxyIP => proxyIP.includes(address));
        if (matchingProxyIP) 最终路径 = `/proxyip=${matchingProxyIP}`;
        /*
        if (proxyhosts.length > 0 && (伪装域名.includes('.workers.dev'))) {
            最终路径 = `/${伪装域名}${最终路径}`;
            伪装域名 = proxyhosts[Math.floor(Math.random() * proxyhosts.length)];
            节点备注 = ` 已启用临时域名中转服务，请尽快绑定自定义域！`;
        }
        */
        const 协议类型 = atob(啥啥啥_写的这是啥啊);
        const ctx = `${协议类型}://${UUID}@${address}:${port + atob('P2VuY3J5cHRpb249bm9uZSZzZWN1cml0eT10bHMmc25pPQ==') + 伪装域名}&fp=random&type=ws&host=${伪装域名}&path=${encodeURIComponent(最终路径) + allowInsecure}&fragment=${encodeURIComponent('1,40-60,30-50,tlshello')}#${encodeURIComponent(addressid + 节点备注)}`;

        return ctx;
    }).join('\n');

    let base64Response = responseBody;
    if (noTLS == 'true') base64Response += `\n${notlsresponseBody}`;
    if (link.length > 0) base64Response += '\n' + link.join('\n');

    // 添加订阅名称注释（支持中文）
    let textWithName = `#NAME=${FileName}\n${base64Response}`;
    // 正确处理中文的 Base64 编码
    return 编码代码2合并Base64(textWithName);
}







function 整理(内容) {
    // 将制表符、双引号、单引号和换行符都替换为逗号
    // 然后将连续的多个逗号替换为单个逗号
    var 替换后的内容 = 内容.replace(/[	"'\r\n]+/g, ',').replace(/,+/g, ',');

    // 删除开头和结尾的逗号（如果有的话）
    if (替换后的内容.charAt(0) == ',') 替换后的内容 = 替换后的内容.slice(1);
    if (替换后的内容.charAt(替换后的内容.length - 1) == ',') 替换后的内容 = 替换后的内容.slice(0, 替换后的内容.length - 1);

    // 使用逗号分割字符串，得到地址数组
    const 地址数组 = 替换后的内容.split(',');

    return 地址数组;
}


async function sendMessage(type, ip, add_data = "") {
    if (!BotToken || !ChatID) return;

    try {
        let msg = "";
        const response = await fetch(`http://ip-api.com/json/${ip}?lang=zh-CN`);
        if (response.ok) {
            const ipInfo = await response.json();
            msg = `${type}\nIP: ${ip}\n国家: ${ipInfo.country}\n<tg-spoiler>城市: ${ipInfo.city}\n组织: ${ipInfo.org}\nASN: ${ipInfo.as}\n${add_data}`;
        } else {
            msg = `${type}\nIP: ${ip}\n<tg-spoiler>${add_data}`;
        }

        const url = `https://api.telegram.org/bot${BotToken}/sendMessage?chat_id=${ChatID}&parse_mode=HTML&text=${encodeURIComponent(msg)}`;
        return fetch(url, {
            method: 'GET',
            headers: {
                'Accept': 'text/html,application/xhtml+xml,application/xml;',
                'Accept-Encoding': 'gzip, deflate, br',
                'User-Agent': 'Mozilla/5.0 Chrome/90.0.4430.72'
            }
        });
    } catch (error) {
        console.error('Error sending message:', error);
    }
}


function isValidIPv4(address) {
    const ipv4Regex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    return ipv4Regex.test(address);
}


async function 生成动态UUID(密钥, env) {
    const 时区偏移 = 8; // 北京时间相对于UTC的时区偏移+8小时
    const 起始日期 = new Date(2007, 6, 7, 更新时间, 0, 0); // 固定起始日期为2007年7月7日的凌晨3点
    const 一周的毫秒数 = 1000 * 60 * 60 * 24 * 有效时间;

    function 获取当前周数() {
        const 现在 = new Date();
        const 调整后的现在 = new Date(现在.getTime() + 时区偏移 * 60 * 60 * 1000);
        const 时间差 = Number(调整后的现在) - Number(起始日期);
        return Math.ceil(时间差 / 一周的毫秒数);
    }

    function 生成UUID(基础字符串) {
        const 哈希缓冲区 = new TextEncoder().encode(基础字符串);
        return crypto.subtle.digest('SHA-256', 哈希缓冲区).then((哈希) => {
            const 哈希数组 = Array.from(new Uint8Array(哈希));
            const 十六进制哈希 = 哈希数组.map(b => b.toString(16).padStart(2, '0')).join('');
            return `${十六进制哈希.substr(0, 8)}-${十六进制哈希.substr(8, 4)}-4${十六进制哈希.substr(13, 3)}-${(parseInt(十六进制哈希.substr(16, 2), 16) & 0x3f | 0x80).toString(16)}${十六进制哈希.substr(18, 2)}-${十六进制哈希.substr(20, 12)}`;
        });
    }

    const 当前周数 = 获取当前周数(); // 获取当前周数
    // 周期边界和密钥每次重新比较。只保留该绑定中已完成的本期/上期 ID，不共享 Promise。
    const entry = rotationCache.get(env);
    if (entry && entry.period === 当前周数 && entry.key === 密钥 &&
        entry.days === 有效时间 && entry.hour === 更新时间) return entry.ids;
    const ids = await Promise.all([生成UUID(密钥 + 当前周数), 生成UUID(密钥 + (当前周数 - 1))]);
    rotationCache.set(env, {period: 当前周数, key: 密钥, days: 有效时间, hour: 更新时间, ids});
    return ids;
}


async function 迁移地址列表(env, txt = 'ADD.txt') {
    const 旧数据 = await env.KV.get(`/${txt}`);
    const 新数据 = await env.KV.get(txt);

    if (旧数据 && !新数据) {
        // 写入新位置
        await env.KV.put(txt, 旧数据);
        // 删除旧数据
        await env.KV.delete(`/${txt}`);
        return true;
    }
    return false;
}


async function KV(request, env, txt = 'ADD.txt') {
    try {
        // POST请求处理
        if (request.method === "POST") {
            if (!env.KV) return new Response("未绑定KV空间", { status: 400 });
            try {
                const content = await request.text();
                await env.KV.put(txt, content);
                return new Response("保存成功");
            } catch (error) {
                console.error('保存KV时发生错误:', error);
                return new Response("保存失败: " + error.message, { status: 500 });
            }
        }

        // GET请求部分
        let content = '';
        let hasKV = !!env.KV;

        if (hasKV) {
            try {
                content = await env.KV.get(txt) || '';
            } catch (error) {
                console.error('读取KV时发生错误:', error);
                content = '读取数据时发生错误: ' + error.message;
            }
        }

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>优选订阅列表</title>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <style>
                    body {
                        margin: 0;
                        padding: 15px; /* 调整padding */
                        box-sizing: border-box;
                        font-size: 13px; /* 设置全局字体大小 */
                    }
                    .editor-container {
                        width: 100%;
                        max-width: 100%;
                        margin: 0 auto;
                    }
                    .editor {
                        width: 100%;
                        height: 520px; /* 调整高度 */
                        margin: 15px 0; /* 调整margin */
                        padding: 10px; /* 调整padding */
                        box-sizing: border-box;
                        border: 1px solid #ccc;
                        border-radius: 4px;
                        font-size: 13px;
                        line-height: 1.5;
                        overflow-y: auto;
                        resize: none;
                    }
                    .save-container {
                        margin-top: 8px; /* 调整margin */
                        display: flex;
                        align-items: center;
                        gap: 10px; /* 调整gap */
                    }
                    .save-btn, .back-btn {
                        padding: 6px 15px; /* 调整padding */
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                    }
                    .save-btn {
                        background: #4CAF50;
                    }
                    .save-btn:hover {
                        background: #45a049;
                    }
                    .back-btn {
                        background: #666;
                    }
                    .back-btn:hover {
                        background: #555;
                    }
                    .bestip-btn {
                        background: #2196F3;
                        padding: 6px 15px;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                    }
                    .bestip-btn:hover {
                        background: #1976D2;
                    }
                    .save-status {
                        color: #666;
                    }
                    .notice-content {
                        display: none;
                        margin-top: 10px;
                        font-size: 13px;
                        color: #333;
                    }
                </style>
            </head>
            <body>
                ################################################################<br>
                ${FileName} 优选订阅列表:<br>
                ---------------------------------------------------------------<br>
                &nbsp;&nbsp;<strong><a href="javascript:void(0);" id="noticeToggle" onclick="toggleNotice()">注意事项∨</a></strong><br>
                <div id="noticeContent" class="notice-content">
                    ${decodeURIComponent(atob(atob('SlRBNUpUQTVKVEE1SlRBNUpUQTVKVE5EYzNSeWIyNW5KVE5GTVM0bE0wTWxNa1p6ZEhKdmJtY2xNMFVsTWpCQlJFUkJVRWtsTWpBbFJUVWxRVFlsT0RJbFJUWWxPVVVsT1VNbFJUWWxPVGdsUVVZbFJUVWxPRVlsT0VRbFJUUWxRa0lsUVROSlVDVkZSaVZDUXlVNFF5VkZOU1U0UmlWQlJpVkZOQ1ZDUkNVNVF5VkZOQ1ZDT0NWQ1FWQlNUMWhaU1ZBbFJUY2xPVUVsT0RRbFJUZ2xRVVlsT1VRbFJVWWxRa01sT0VNbFJUVWxPRVlsUVVZbFJUVWxRakFsT0RZbE1qSWxNMFp3Y205NGVXbHdKVE5FZEhKMVpTVXlNaVZGTlNVNFJpVTRNaVZGTmlVNU5TVkNNQ1ZGTmlWQ055VkNRaVZGTlNVNFFTVkJNQ1ZGTlNVNE9DVkNNQ1ZGT1NVNU15VkNSU1ZGTmlVNFJTVkJOU1ZGTmlVNVF5VkJRaVZGTlNWQ01DVkNSU1ZGUmlWQ1F5VTRReVZGTkNWQ1JTVTRRaVZGTlNWQk5pVTRNaVZGUmlWQ1F5VTVRU1V6UTJKeUpUTkZDaVV3T1NVd09TVXdPU1V3T1NVd09TVXlObTVpYzNBbE0wSWxNalp1WW5Od0pUTkNhSFIwY0hNbE0wRWxNa1lsTWtaeVlYY3VaMmwwYUhWaWRYTmxjbU52Ym5SbGJuUXVZMjl0SlRKR1kyMXNhWFVsTWtaWGIzSnJaWEpXYkdWemN6SnpkV0lsTWtadFlXbHVKVEpHWVdSa2NtVnpjMlZ6WVhCcExuUjRkQ1V6UTNOMGNtOXVaeVV6UlNVelJuQnliM2g1YVhBbE0wUjBjblZsSlROREpUSkdjM1J5YjI1bkpUTkZKVE5EWW5JbE0wVWxNME5pY2lVelJRb2xNRGtsTURrbE1Ea2xNRGtsTURrbE0wTnpkSEp2Ym1jbE0wVXlMaVV6UXlVeVJuTjBjbTl1WnlVelJTVXlNRUZFUkVGUVNTVXlNQ1ZGTlNWQk5pVTRNaVZGTmlVNVJTVTVReVZGTmlVNU9DVkJSaVV5TUNVelEyRWxNakJvY21WbUpUTkVKVEkzYUhSMGNITWxNMEVsTWtZbE1rWm5hWFJvZFdJdVkyOXRKVEpHV0VsVk1pVXlSa05zYjNWa1pteGhjbVZUY0dWbFpGUmxjM1FsTWpjbE0wVkRiRzkxWkdac1lYSmxVM0JsWldSVVpYTjBKVE5ESlRKR1lTVXpSU1V5TUNWRk55VTVRU1U0TkNVeU1HTnpkaVV5TUNWRk55VkNRaVU1TXlWRk5pVTVSU1U1UXlWRk5pVTVOaVU0TnlWRk5DVkNRaVZDTmlWRlJpVkNReVU0UXlWRk5DVkNSU1U0UWlWRk5TVkJOaVU0TWlWRlJpVkNReVU1UVNVelEySnlKVE5GQ2lVd09TVXdPU1V3T1NVd09TVXdPU1V5Tm01aWMzQWxNMElsTWpadVluTndKVE5DYUhSMGNITWxNMEVsTWtZbE1rWnlZWGN1WjJsMGFIVmlkWE5sY21OdmJuUmxiblF1WTI5dEpUSkdZMjFzYVhVbE1rWlhiM0pyWlhKV2JHVnpjekp6ZFdJbE1rWnRZV2x1SlRKR1EyeHZkV1JtYkdGeVpWTndaV1ZrVkdWemRDNWpjM1lsTTBOemRISnZibWNsTTBVbE0wWnBaQ1V6UkVOR0pVVTBKVUpESlRrNEpVVTVKVGd3SlRnNUpUTkRKVEpHYzNSeWIyNW5KVE5GSlRORFluSWxNMFVsTTBOaWNpVXpSUW9sTURrbE1Ea2xNRGtsTURrbE1Ea2xNalp1WW5Od0pUTkNKVEkyYm1KemNDVXpRaTBsTWpBbFJUVWxRVFlsT0RJbFJUa2xPVU1sT0RBbFJUWWxPRU1sT0RjbFJUVWxRVVVsT1VFbFJUVWxRVFFsT1VFbFJUUWxRamdsUVVFbFJUVWxPRVlsT0RJbFJUWWxPVFVsUWpBbFJUVWxPRGdsT1RrbFJUa2xPVU1sT0RBbFJUZ2xRVFlsT0RFbFJUUWxRa1FsUWtZbFJUY2xPVFFsUVRnbE1qY2xNallsTWpjbFJUVWxPREVsT1VFbFJUa2xPVGNsUWpRbFJUa2xPVUVsT1RRbFJVWWxRa01sT0VNbFJUUWxRa1VsT0VJbFJUVWxRVFlsT0RJbFJVWWxRa01sT1VFbE0wTmljaVV6UlFvbE1Ea2xNRGtsTURrbE1Ea2xNRGtsTWpadVluTndKVE5DSlRJMmJtSnpjQ1V6UW1oMGRIQnpKVE5CSlRKR0pUSkdjbUYzTG1kcGRHaDFZblZ6WlhKamIyNTBaVzUwTG1OdmJTVXlSbU50YkdsMUpUSkdWMjl5YTJWeVZteGxjM015YzNWaUpUSkdiV0ZwYmlVeVJrTnNiM1ZrWm14aGNtVlRjR1ZsWkZSbGMzUXVZM04ySlROR2FXUWxNMFJEUmlWRk5DVkNReVU1T0NWRk9TVTRNQ1U0T1NVelEzTjBjbTl1WnlVelJTVXlOaVV6UXlVeVJuTjBjbTl1WnlVelJYQnZjblFsTTBReU1EVXpKVE5EWW5JbE0wVT0=')))}} 
                </div>
                <div class="editor-container">
                    ${hasKV ? `
                    <textarea class="editor" 
                        placeholder="${decodeURIComponent(atob('QUREJUU3JUE0JUJBJUU0JUJFJThCJUVGJUJDJTlBCnZpc2EuY24lMjMlRTQlQkMlOTglRTklODAlODklRTUlOUYlOUYlRTUlOTAlOEQKMTI3LjAuMC4xJTNBMTIzNCUyM0NGbmF0CiU1QjI2MDYlM0E0NzAwJTNBJTBBJTVEJTNBMjA1MyUyM0lQdjYKCiVFNiVCMyVBOCVFNiU4NCU4RiVFRiVCQyU5QQolRTYlQUYlOEYlRTglQTElOEMlRTQlQjglODAlRTQlQjglQUElRTUlOUMlQjAlRTUlOUQlODAlRUYlQkMlOEMlRTYlQTAlQkMlRTUlQkMlOEYlRTQlQjglQkElMjAlRTUlOUMlQjAlRTUlOUQlODAlM0ElRTclQUIlQUYlRTUlOEYlQTMlMjMlRTUlQTQlODclRTYlQjMlQTgKSVB2NiVFNSU5QyVCMCVFNSU5RCU4MCVFOSU5QyU4MCVFOCVBNiU4MSVFNyU5NCVBOCVFNCVCOCVBRCVFNiU4QiVBQyVFNSU4RiVCNyVFNiU4QiVBQyVFOCVCNSVCNyVFNiU5RCVBNSVFRiVCQyU4QyVFNSU5RiU5QyVFRiVCQyU5QSU1QjI2MDYlM0E0NzAwJTNBJTBBJTVEJTNBMjA1MwolRTclQUIlQUYlRTUlOEYlQTMlRTQlQjglOEQlRTUlODYlOTklRUYlQkMlOEMlRTklQkIlOTglRTglQUUlQTQlRTQlQjglQkElMjA0NDMlMjAlRTclQUIlQUYlRTUlOEYlQTMlRUYlQkMlOEMlRTUlQTYlODIlRUYlQkMlOUF2aXNhLmNuJTIzJUU0JUJDJTk4JUU5JTgwJTg5JUU1JTlGJTlGJUU1JTkwJThECgoKQUREQVBJJUU3JUE0JUJBJUU0JUJFJThCJUVGJUJDJTlBCmh0dHBzJTNBJTJGJTJGcmF3LmdpdGh1YnVzZXJjb250ZW50LmNvbSUyRmNtbGl1JTJGV29ya2VyVmxlc3Myc3ViJTJGcmVmcyUyRmhlYWRzJTJGbWFpbiUyRmFkZHJlc3Nlc2FwaS50eHQKCiVFNiVCMyVBOCVFNiU4NCU4RiVFRiVCQyU5QUFEREFQSSVFNyU5QiVCNCVFNiU4RSVBNSVFNiVCNyVCQiVFNSU4QSVBMCVFNyU5QiVCNCVFOSU5MyVCRSVFNSU4RCVCMyVFNSU4RiVBRg=='))}"
                        id="content">${content}</textarea>
                    <div class="save-container">
                        <button class="back-btn" onclick="goBack()">返回配置页</button>
                        <button class="bestip-btn" onclick="goBestIP()">在线优选IP</button>
                        <button class="save-btn" onclick="saveContent(this)">保存</button>
                        <span class="save-status" id="saveStatus"></span>
                    </div>
                    <br>
                    ################################################################<br>
                    ${cmad}
                    ` : '<p>未绑定KV空间</p>'}
                </div>
        
                <script>
                if (document.querySelector('.editor')) {
                    let timer;
                    const textarea = document.getElementById('content');
                    const originalContent = textarea.value;
        
                    function goBack() {
                        const currentUrl = window.location.href;
                        const parentUrl = currentUrl.substring(0, currentUrl.lastIndexOf('/'));
                        window.location.href = parentUrl;
                    }
        
                    function goBestIP() {
                        const currentUrl = window.location.href;
                        const parentUrl = currentUrl.substring(0, currentUrl.lastIndexOf('/'));
                        window.location.href = parentUrl + '/bestip';
                    }
        
                    function replaceFullwidthColon() {
                        const text = textarea.value;
                        textarea.value = text.replace(/：/g, ':');
                    }
                    
                    function saveContent(button) {
                        try {
                            const updateButtonText = (step) => {
                                button.textContent = \`保存中: \${step}\`;
                            };
                            // 检测是否为iOS设备
                            const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
                            
                            // 仅在非iOS设备上执行replaceFullwidthColon
                            if (!isIOS) {
                                replaceFullwidthColon();
                            }
                            updateButtonText('开始保存');
                            button.disabled = true;
                            // 获取textarea内容和原始内容
                            const textarea = document.getElementById('content');
                            if (!textarea) {
                                throw new Error('找不到文本编辑区域');
                            }
                            updateButtonText('获取内容');
                            let newContent;
                            let originalContent;
                            try {
                                newContent = textarea.value || '';
                                originalContent = textarea.defaultValue || '';
                            } catch (e) {
                                console.error('获取内容错误:', e);
                                throw new Error('无法获取编辑内容');
                            }
                            updateButtonText('准备状态更新函数');
                            const updateStatus = (message, isError = false) => {
                                const statusElem = document.getElementById('saveStatus');
                                if (statusElem) {
                                    statusElem.textContent = message;
                                    statusElem.style.color = isError ? 'red' : '#666';
                                }
                            };
                            updateButtonText('准备按钮重置函数');
                            const resetButton = () => {
                                button.textContent = '保存';
                                button.disabled = false;
                            };
                            if (newContent !== originalContent) {
                                updateButtonText('发送保存请求');
                                fetch(window.location.href, {
                                    method: 'POST',
                                    body: newContent,
                                    headers: {
                                        'Content-Type': 'text/plain;charset=UTF-8'
                                    },
                                    cache: 'no-cache'
                                })
                                .then(response => {
                                    updateButtonText('检查响应状态');
                                    if (!response.ok) {
                                        throw new Error(\`HTTP error! status: \${response.status}\`);
                                    }
                                    updateButtonText('更新保存状态');
                                    const now = new Date().toLocaleString();
                                    document.title = \`编辑已保存 \${now}\`;
                                    updateStatus(\`已保存 \${now}\`);
                                })
                                .catch(error => {
                                    updateButtonText('处理错误');
                                    console.error('Save error:', error);
                                    updateStatus(\`保存失败: \${error.message}\`, true);
                                })
                                .finally(() => {
                                    resetButton();
                                });
                            } else {
                                updateButtonText('检查内容变化');
                                updateStatus('内容未变化');
                                resetButton();
                            }
                        } catch (error) {
                            console.error('保存过程出错:', error);
                            button.textContent = '保存';
                            button.disabled = false;
                            const statusElem = document.getElementById('saveStatus');
                            if (statusElem) {
                                statusElem.textContent = \`错误: \${error.message}\`;
                                statusElem.style.color = 'red';
                            }
                        }
                    }
        
                    textarea.addEventListener('blur', saveContent);
                    textarea.addEventListener('input', () => {
                        clearTimeout(timer);
                        timer = setTimeout(saveContent, 5000);
                    });
                }
        
                function toggleNotice() {
                    const noticeContent = document.getElementById('noticeContent');
                    const noticeToggle = document.getElementById('noticeToggle');
                    if (noticeContent.style.display === 'none' || noticeContent.style.display === '') {
                        noticeContent.style.display = 'block';
                        noticeToggle.textContent = '注意事项∧';
                    } else {
                        noticeContent.style.display = 'none';
                        noticeToggle.textContent = '注意事项∨';
                    }
                }
        
                // 初始化 noticeContent 的 display 属性
                document.addEventListener('DOMContentLoaded', () => {
                    document.getElementById('noticeContent').style.display = 'none';
                });
                </script>
            </body>
            </html>
        `;

        return new Response(html, {
            headers: { "Content-Type": "text/html;charset=utf-8" }
        });
    } catch (error) {
        console.error('处理请求时发生错误:', error);
        return new Response("服务器错误: " + error.message, {
            status: 500,
            headers: { "Content-Type": "text/plain;charset=utf-8" }
        });
    }
}


async function bestIP(request, env, txt = 'ADD.txt') {
    const country = request.cf?.country || 'CN';
    const url = new URL(request.url);
    async function getNipDomain() {
        try {
            const response = await fetch(atob('aHR0cHM6Ly9jbG91ZGZsYXJlLWRucy5jb20vZG5zLXF1ZXJ5P25hbWU9bmlwLjA5MDIyNy54eXomdHlwZT1UWFQ='), {
                headers: {
                    'Accept': 'application/dns-json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                if (data.Status === 0 && data.Answer && data.Answer.length > 0) {
                    // TXT记录的值通常包含在引号中，需要去除引号
                    const txtRecord = data.Answer[0].data;
                    // 去除首尾的引号
                    const domain = txtRecord.replace(/^"(.*)"$/, '$1');
                    console.log('通过DoH解析获取到域名: ' + domain);
                    return domain;
                }
            }
            console.warn('DoH解析失败，使用默认域名');
            return atob('bmlwLmxmcmVlLm9yZw==');
        } catch (error) {
            console.error('DoH解析出错:', error);
            return atob('aXAuMDkwMjI3Lnh5eg==');
        }
    }
    const nipDomain = await getNipDomain();
    async function GetCFIPs(ipSource = 'official', targetPort = '443') {
        try {
            let response;
            if (ipSource === 'as13335') {
                // AS13335列表
                response = await fetch('https://raw.githubusercontent.com/ipverse/asn-ip/master/as/13335/ipv4-aggregated.txt');
            } else if (ipSource === 'as209242') {
                // AS209242列表
                response = await fetch('https://raw.githubusercontent.com/ipverse/asn-ip/master/as/209242/ipv4-aggregated.txt');
            } else if (ipSource === 'as24429') {
                // AS24429列表
                response = await fetch('https://raw.githubusercontent.com/ipverse/asn-ip/master/as/24429/ipv4-aggregated.txt');
            } else if (ipSource === 'as35916') {
                // AS35916列表
                response = await fetch('https://raw.githubusercontent.com/ipverse/asn-ip/master/as/35916/ipv4-aggregated.txt');
            } else if (ipSource === 'as199524') {
                // AS199524列表
                response = await fetch('https://raw.githubusercontent.com/ipverse/asn-ip/master/as/199524/ipv4-aggregated.txt');
            } else if (ipSource === 'cm') {
                // CM整理列表
                response = await fetch('https://raw.githubusercontent.com/cmliu/cmliu/main/CF-CIDR.txt');
            } else if (ipSource === 'proxyip') {
                // 反代IP列表 (直接IP，非CIDR)
                response = await fetch('https://raw.githubusercontent.com/cmliu/ACL4SSR/main/baipiao.txt');
                const text = response.ok ? await response.text() : '';

                // 解析并过滤符合端口的IP
                const allLines = text.split('\n')
                    .map(line => line.trim())
                    .filter(line => line && !line.startsWith('#'));

                const validIps = [];

                for (const line of allLines) {
                    const parsedIP = parseProxyIPLine(line, targetPort);
                    if (parsedIP) {
                        validIps.push(parsedIP);
                    }
                }

                console.log(`反代IP列表解析完成，端口${targetPort}匹配到${validIps.length}个有效IP`);

                // 如果超过512个IP，随机选择512个
                if (validIps.length > 512) {
                    const shuffled = [...validIps].sort(() => 0.5 - Math.random());
                    const selectedIps = shuffled.slice(0, 512);
                    console.log(`IP数量超过512个，随机选择了${selectedIps.length}个IP`);
                    return selectedIps;
                } else {
                    return validIps;
                }
            } else {
                // CF官方列表 (默认)
                response = await fetch('https://www.cloudflare.com/ips-v4/');
            }

            const text = response.ok ? await response.text() : `173.245.48.0/20
103.21.244.0/22
103.22.200.0/22
103.31.4.0/22
141.101.64.0/18
108.162.192.0/18
190.93.240.0/20
188.114.96.0/20
197.234.240.0/22
198.41.128.0/17
162.158.0.0/15
104.16.0.0/13
104.24.0.0/14
172.64.0.0/13
131.0.72.0/22`;
            const cidrs = text.split('\n').filter(line => line.trim() && !line.startsWith('#'));

            const ips = new Set(); // 使用Set去重
            const targetCount = 512;
            let round = 1;

            // 不断轮次生成IP直到达到目标数量
            while (ips.size < targetCount) {
                console.log(`第${round}轮生成IP，当前已有${ips.size}个`);

                // 每轮为每个CIDR生成指定数量的IP
                for (const cidr of cidrs) {
                    if (ips.size >= targetCount) break;

                    const cidrIPs = generateIPsFromCIDR(cidr.trim(), round);
                    cidrIPs.forEach(ip => ips.add(ip));

                    console.log(`CIDR ${cidr} 第${round}轮生成${cidrIPs.length}个IP，总计${ips.size}个`);
                }

                round++;

                // 防止无限循环
                if (round > 100) {
                    console.warn('达到最大轮次限制，停止生成');
                    break;
                }
            }

            console.log(`最终生成${ips.size}个不重复IP`);
            return Array.from(ips).slice(0, targetCount);
        } catch (error) {
            console.error('获取CF IPs失败:', error);
            return [];
        }
    }

    // 新增：解析反代IP行的函数
    function parseProxyIPLine(line, targetPort) {
        try {
            // 移除首尾空格
            line = line.trim();
            if (!line) return null;

            let ip = '';
            let port = '';
            let comment = '';

            // 处理注释部分
            if (line.includes('#')) {
                const parts = line.split('#');
                const mainPart = parts[0].trim();
                comment = parts[1].trim();

                // 检查主要部分是否包含端口
                if (mainPart.includes(':')) {
                    const ipPortParts = mainPart.split(':');
                    if (ipPortParts.length === 2) {
                        ip = ipPortParts[0].trim();
                        port = ipPortParts[1].trim();
                    } else {
                        // 格式不正确，如":844347.254.171.15:8443"
                        console.warn(`无效的IP:端口格式: ${line}`);
                        return null;
                    }
                } else {
                    // 没有端口，默认443
                    ip = mainPart;
                    port = '443';
                }
            } else {
                // 没有注释
                if (line.includes(':')) {
                    const ipPortParts = line.split(':');
                    if (ipPortParts.length === 2) {
                        ip = ipPortParts[0].trim();
                        port = ipPortParts[1].trim();
                    } else {
                        // 格式不正确
                        console.warn(`无效的IP:端口格式: ${line}`);
                        return null;
                    }
                } else {
                    // 只有IP，默认443端口
                    ip = line;
                    port = '443';
                }
            }

            // 验证IP格式
            if (!isValidIP(ip)) {
                console.warn(`无效的IP地址: ${ip} (来源行: ${line})`);
                return null;
            }

            // 验证端口格式
            const portNum = parseInt(port);
            if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
                console.warn(`无效的端口号: ${port} (来源行: ${line})`);
                return null;
            }

            // 检查端口是否匹配
            if (port !== targetPort) {
                return null; // 端口不匹配，过滤掉
            }

            // 构建返回格式
            if (comment) {
                return ip + ':' + port + '#' + comment;
            } else {
                return ip + ':' + port;
            }

        } catch (error) {
            console.error(`解析IP行失败: ${line}`, error);
            return null;
        }
    }

    // 新增：验证IP地址格式的函数
    function isValidIP(ip) {
        const ipRegex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
        const match = ip.match(ipRegex);

        if (!match) return false;

        // 检查每个数字是否在0-255范围内
        for (let i = 1; i <= 4; i++) {
            const num = parseInt(match[i]);
            if (num < 0 || num > 255) {
                return false;
            }
        }

        return true;
    }

    function generateIPsFromCIDR(cidr, count = 1) {
        const [network, prefixLength] = cidr.split('/');
        const prefix = parseInt(prefixLength);

        // 将IP地址转换为32位整数
        const ipToInt = (ip) => {
            return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet), 0) >>> 0;
        };

        // 将32位整数转换为IP地址
        const intToIP = (int) => {
            return [
                (int >>> 24) & 255,
                (int >>> 16) & 255,
                (int >>> 8) & 255,
                int & 255
            ].join('.');
        };

        const networkInt = ipToInt(network);
        const hostBits = 32 - prefix;
        const numHosts = Math.pow(2, hostBits);

        // 限制生成数量不超过该CIDR的可用主机数
        const maxHosts = numHosts - 2; // -2 排除网络地址和广播地址
        const actualCount = Math.min(count, maxHosts);
        const ips = new Set();

        // 如果可用主机数太少，直接返回空数组
        if (maxHosts <= 0) {
            return [];
        }

        // 生成指定数量的随机IP
        let attempts = 0;
        const maxAttempts = actualCount * 10; // 防止无限循环

        while (ips.size < actualCount && attempts < maxAttempts) {
            const randomOffset = Math.floor(Math.random() * maxHosts) + 1; // +1 避免网络地址
            const randomIP = intToIP(networkInt + randomOffset);
            ips.add(randomIP);
            attempts++;
        }

        return Array.from(ips);
    }

    // POST请求处理
    if (request.method === "POST") {
        if (!env.KV) return new Response("未绑定KV空间", { status: 400 });

        try {
            const contentType = request.headers.get('Content-Type');

            // 处理JSON格式的保存/追加请求
            if (contentType && contentType.includes('application/json')) {
                const data = await request.json();
                const action = url.searchParams.get('action') || 'save';

                if (!data.ips || !Array.isArray(data.ips)) {
                    return new Response(JSON.stringify({ error: 'Invalid IP list' }), {
                        status: 400,
                        headers: { 'Content-Type': 'application/json' }
                    });
                }

                if (action === 'append') {
                    // 追加模式
                    const existingContent = await env.KV.get(txt) || '';
                    const newContent = data.ips.join('\n');

                    // 合并内容并去重
                    const existingLines = existingContent ?
                        existingContent.split('\n').map(line => line.trim()).filter(line => line) :
                        [];
                    const newLines = newContent.split('\n').map(line => line.trim()).filter(line => line);

                    // 使用Set进行去重
                    const allLines = [...existingLines, ...newLines];
                    const uniqueLines = [...new Set(allLines)];
                    const combinedContent = uniqueLines.join('\n');

                    // 检查合并后的内容大小
                    if (combinedContent.length > 24 * 1024 * 1024) {
                        return new Response(JSON.stringify({
                            error: `追加失败：合并后内容过大（${(combinedContent.length / 1024 / 1024).toFixed(2)}MB），超过KV存储限制（24MB）`
                        }), {
                            status: 400,
                            headers: { 'Content-Type': 'application/json' }
                        });
                    }

                    await env.KV.put(txt, combinedContent);

                    const addedCount = uniqueLines.length - existingLines.length;
                    const duplicateCount = newLines.length - addedCount;

                    let message = `成功追加 ${addedCount} 个新的优选IP（原有 ${existingLines.length} 个，现共 ${uniqueLines.length} 个）`;
                    if (duplicateCount > 0) {
                        message += `，已去重 ${duplicateCount} 个重复项`;
                    }

                    return new Response(JSON.stringify({
                        success: true,
                        message: message
                    }), {
                        headers: { 'Content-Type': 'application/json' }
                    });
                } else {
                    // 保存模式（覆盖）
                    const content = data.ips.join('\n');

                    // 检查内容大小
                    if (content.length > 24 * 1024 * 1024) {
                        return new Response(JSON.stringify({
                            error: '内容过大，超过KV存储限制（24MB）'
                        }), {
                            status: 400,
                            headers: { 'Content-Type': 'application/json' }
                        });
                    }

                    await env.KV.put(txt, content);

                    return new Response(JSON.stringify({
                        success: true,
                        message: `成功保存 ${data.ips.length} 个优选IP`
                    }), {
                        headers: { 'Content-Type': 'application/json' }
                    });
                }
            } else {
                // 处理普通文本格式的保存请求（兼容原有功能）
                const content = await request.text();
                await env.KV.put(txt, content);
                return new Response("保存成功");
            }

        } catch (error) {
            console.error('处理POST请求时发生错误:', error);
            return new Response(JSON.stringify({
                error: '操作失败: ' + error.message
            }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }
    }

    // GET请求部分
    let content = '';
    let hasKV = !!env.KV;

    if (hasKV) {
        try {
            content = await env.KV.get(txt) || '';
        } catch (error) {
            console.error('读取KV时发生错误:', error);
            content = '读取数据时发生错误: ' + error.message;
        }
    }

    // 移除初始IP加载，改为在前端动态加载
    const cfIPs = []; // 初始为空数组

    // 判断是否为中国用户
    const isChina = country === 'CN';
    const countryDisplayClass = isChina ? '' : 'proxy-warning';
    const countryDisplayText = isChina ? `${country}` : `${country} ⚠️`;

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
    <title>Cloudflare IP优选</title>
    <style>
        body {
            width: 80%;
            margin: 0 auto;
            font-family: Tahoma, Verdana, Arial, sans-serif;
            padding: 20px;
        }
        .ip-list {
            background-color: #f5f5f5;
            padding: 10px;
            border-radius: 5px;
            max-height: 400px;
            overflow-y: auto;
        }
        .ip-item {
            margin: 2px 0;
            font-family: monospace;
        }
        .stats {
            background-color: #e3f2fd;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
        }
        .test-info {
            margin-top: 15px;
            padding: 12px;
            background-color: #f3e5f5;
            border: 1px solid #ce93d8;
            border-radius: 6px;
            color: #4a148c;
        }
        .test-info p {
            margin: 0;
            font-size: 14px;
            line-height: 1.5;
        }
        .proxy-warning {
            color: #d32f2f !important;
            font-weight: bold !important;
            font-size: 1.1em;
        }
        .warning-notice {
            background-color: #ffebee;
            border: 2px solid #f44336;
            border-radius: 8px;
            padding: 15px;
            margin: 15px 0;
            color: #c62828;
        }
        .warning-notice h3 {
            margin: 0 0 10px 0;
            color: #d32f2f;
            font-size: 1.2em;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .warning-notice p {
            margin: 8px 0;
            line-height: 1.5;
        }
        .warning-notice ul {
            margin: 10px 0 10px 20px;
            line-height: 1.6;
        }
        .test-controls {
            margin: 20px 0;
            padding: 15px;
            background-color: #f9f9f9;
            border-radius: 5px;
        }
        .port-selector {
            margin: 10px 0;
        }
        .port-selector label {
            font-weight: bold;
            margin-right: 10px;
        }
        .port-selector select {
            padding: 5px 10px;
            font-size: 14px;
            border: 1px solid #ccc;
            border-radius: 3px;
        }
        .button-group {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            margin-top: 15px;
        }
        .test-button {
            background-color: #4CAF50;
            color: white;
            padding: 15px 32px;
            text-align: center;
            text-decoration: none;
            display: inline-block;
            font-size: 16px;
            cursor: pointer;
            border: none;
            border-radius: 4px;
            transition: background-color 0.3s;
        }
        .test-button:disabled {
            background-color: #cccccc;
            cursor: not-allowed;
        }
        .save-button {
            background-color: #2196F3;
            color: white;
            padding: 15px 32px;
            text-align: center;
            text-decoration: none;
            display: inline-block;
            font-size: 16px;
            cursor: pointer;
            border: none;
            border-radius: 4px;
            transition: background-color 0.3s;
        }
        .save-button:disabled {
            background-color: #cccccc;
            cursor: not-allowed;
        }
        .save-button:not(:disabled):hover {
            background-color: #1976D2;
        }
        .append-button {
            background-color: #FF9800;
            color: white;
            padding: 15px 32px;
            text-align: center;
            text-decoration: none;
            display: inline-block;
            font-size: 16px;
            cursor: pointer;
            border: none;
            border-radius: 4px;
            transition: background-color 0.3s;
        }
        .append-button:disabled {
            background-color: #cccccc;
            cursor: not-allowed;
        }
        .append-button:not(:disabled):hover {
            background-color: #F57C00;
        }
        .edit-button {
            background-color: #9C27B0;
            color: white;
            padding: 15px 32px;
            text-align: center;
            text-decoration: none;
            display: inline-block;
            font-size: 16px;
            cursor: pointer;
            border: none;
            border-radius: 4px;
            transition: background-color 0.3s;
        }
        .edit-button:hover {
            background-color: #7B1FA2;
        }
        .back-button {
            background-color: #607D8B;
            color: white;
            padding: 15px 32px;
            text-align: center;
            text-decoration: none;
            display: inline-block;
            font-size: 16px;
            cursor: pointer;
            border: none;
            border-radius: 4px;
            transition: background-color 0.3s;
        }
        .back-button:hover {
            background-color: #455A64;
        }
        .save-warning {
            margin-top: 10px;
            background-color: #fff3e0;
            border: 2px solid #ff9800;
            border-radius: 6px;
            padding: 12px;
            color: #e65100;
            font-weight: bold;
        }
        .save-warning small {
            font-size: 14px;
            line-height: 1.5;
            display: block;
        }
        .message {
            padding: 10px;
            margin: 10px 0;
            border-radius: 4px;
            display: none;
        }
        .message.success {
            background-color: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        .message.error {
            background-color: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
        .progress {
            width: 100%;
            background-color: #f0f0f0;
            border-radius: 5px;
            margin: 10px 0;
        }
        .progress-bar {
            width: 0%;
            height: 20px;
            background-color: #4CAF50;
            border-radius: 5px;
            transition: width 0.3s;
        }
        .good-latency { color: #4CAF50; font-weight: bold; }
        .medium-latency { color: #FF9800; font-weight: bold; }
        .bad-latency { color: #f44336; font-weight: bold; }
        .show-more-section {
            text-align: center;
            margin: 10px 0;
            padding: 10px;
            background-color: #f0f0f0;
            border-radius: 5px;
        }
        .show-more-btn {
            background-color: #607D8B;
            color: white;
            padding: 8px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            transition: background-color 0.3s;
        }
        .show-more-btn:hover {
            background-color: #455A64;
        }
        .ip-display-info {
            font-size: 12px;
            color: #666;
            margin-bottom: 5px;
        }
        .save-tip {
            margin-top: 15px;
            padding: 12px;
            background-color: #e8f5e8;
            border: 1px solid #4CAF50;
            border-radius: 6px;
            color: #2e7d32;
            font-size: 14px;
            line-height: 1.5;
        }
        .save-tip strong {
            color: #1b5e20;
        }
        .warm-tips {
            margin: 20px 0;
            padding: 15px;
            background-color: #fff3e0;
            border: 2px solid #ff9800;
            border-radius: 8px;
            color: #e65100;
        }
        .warm-tips h3 {
            margin: 0 0 10px 0;
            color: #f57c00;
            font-size: 1.1em;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .warm-tips p {
            margin: 8px 0;
            line-height: 1.6;
            font-size: 14px;
        }
        .warm-tips ul {
            margin: 10px 0 10px 20px;
            line-height: 1.6;
        }
        .warm-tips li {
            margin: 5px 0;
            font-size: 14px;
        }
        .warm-tips strong {
            color: #e65100;
            font-weight: bold;
        }
        .region-buttons {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-top: 10px;
        }
        .region-btn {
            padding: 6px 12px;
            background-color: #e0e0e0;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.3s;
        }
        .region-btn:hover {
            background-color: #d5d5d5;
        }
        .region-btn.active {
            background-color: #2196F3;
            color: white;
        }
    </style>
    </head>
    <body>
    <h1>在线优选IP</h1>
    
    ${!isChina ? `
    <div class="warning-notice">
        <h3>🚨 代理检测警告</h3>
        <p><strong>检测到您当前很可能处于代理/VPN环境中！</strong></p>
        <p>在代理状态下进行的IP优选测试结果将不准确，可能导致：</p>
        <ul>
            <li>延迟数据失真，无法反映真实网络状况</li>
            <li>优选出的IP在直连环境下表现不佳</li>
            <li>测试结果对实际使用场景参考价值有限</li>
        </ul>
        <p><strong>建议操作：</strong>请关闭所有代理软件（VPN、科学上网工具等），确保处于直连网络环境后重新访问本页面。</p>
    </div>
    ` : ''}

    <div class="stats">
        <h2>统计信息</h2>
        <p><strong>您的国家：</strong><span class="${countryDisplayClass}">${countryDisplayText}</span></p>
        <p><strong>获取到的IP总数：</strong><span id="ip-count">点击开始测试后加载</span></p>
        <p><strong>测试进度：</strong><span id="progress-text">未开始</span></p>
        <div class="progress">
            <div class="progress-bar" id="progress-bar"></div>
        </div>
        <div class="test-info">
            <p><strong>📊 测试说明：</strong>当前优选方式仅进行网络延迟测试，主要评估连接响应速度，并未包含带宽速度测试。延迟测试可快速筛选出响应最快的IP节点，适合日常使用场景的初步优选。</p>
        </div>
    </div>
    
    <div class="warm-tips" id="warm-tips">
        <h3>💡 温馨提示</h3>
        <p><strong>优选完成但测试"真连接延迟"为 -1？</strong>这很有可能是您的网络运营商对你的请求进行了阻断。</p>
        <p><strong>建议尝试以下解决方案：</strong></p>
        <ul>
            <li><strong>更换端口：</strong>尝试使用其他端口（如 2053、2083、2087、2096、8443）</li>
            <li><strong>更换IP库：</strong>切换到不同的IP来源（CM整理列表、AS13335、AS209242列表等，但如果你不明白AS24429和AS199524意味着什么，那就不要选。）</li>
            <li><strong>更换自定义域名：</strong>如果您使用的还是免费域名，那么您更应该尝试一下更换自定义域</li>
        </ul>
        <p>💡 <strong>小贴士：</strong>不同地区和网络环境对各端口的支持情况可能不同，多尝试几个端口组合通常能找到适合的IP。</p>
    </div>

    <div class="test-controls">
        <div class="port-selector">
            <label for="ip-source-select">IP库：</label>
            <select id="ip-source-select">
                <option value="official">CF官方列表</option>
                <option value="cm">CM整理列表</option>
                <option value="as13335">AS13335列表</option>
                <option value="as209242">AS209242列表</option>
                <option value="as24429">AS24429列表(Alibaba)</option>
                <option value="as199524">AS199524列表(G-Core)</option>
                <option value="proxyip">反代IP列表</option>
            </select>

            <label for="port-select" style="margin-left: 20px;">端口：</label>
            <select id="port-select">
                <option value="443">443</option>
                <option value="2053">2053</option>
                <option value="2083">2083</option>
                <option value="2087">2087</option>
                <option value="2096">2096</option>
                <option value="8443">8443</option>
            </select>
        </div>
        <div class="button-group">
            <button class="test-button" id="test-btn" onclick="startTest()">开始延迟测试</button>
            <button class="save-button" id="save-btn" onclick="saveIPs()" disabled>覆盖保存优选IP</button>
            <button class="append-button" id="append-btn" onclick="appendIPs()" disabled>追加保存优选IP</button>
            <button class="edit-button" id="edit-btn" onclick="goEdit()">编辑优选列表</button>
            <button class="back-button" id="back-btn" onclick="goBack()">返回配置页</button>
        </div>
        <div class="save-warning">
            <small>⚠️ 重要提醒："覆盖保存优选IP"会完全覆盖当前 addresses/ADD 优选内容，请慎重考虑！建议优先使用"追加保存优选IP"功能。</small>
        </div>
        <div class="save-tip">
            <strong>💡 保存提示：</strong>[<strong>覆盖保存优选IP</strong>] 和 [<strong>追加保存优选IP</strong>] 功能仅会保存延迟最低的<strong>前16个优选IP</strong>。如需添加更多IP或进行自定义编辑，请使用 [<strong>编辑优选列表</strong>] 功能。
        </div>
        <div id="message" class="message"></div>
    </div>
    
    <h2>IP列表 <span id="result-count"></span></h2>
    <div class="ip-display-info" id="ip-display-info"></div>
    <div id="region-filter" style="margin: 15px 0; display: none;"></div>
    <div class="ip-list" id="ip-list">
        <div class="ip-item">请选择端口和IP库，然后点击"开始延迟测试"加载IP列表</div>
    </div>
    <div class="show-more-section" id="show-more-section" style="display: none;">
        <button class="show-more-btn" id="show-more-btn" onclick="toggleShowMore()">显示更多</button>
    </div>
    
    <script>
        let originalIPs = []; // 改为动态加载
        let testResults = [];
        let displayedResults = []; // 新增：存储当前显示的结果
        let showingAll = false; // 新增：标记是否显示全部内容
        let currentDisplayType = 'loading'; // 新增：当前显示类型 'loading' | 'results'
        let cloudflareLocations = {}; // 新增：存储Cloudflare位置信息
        
        // 新增：本地存储管理
        const StorageKeys = {
            PORT: 'cf-ip-test-port',
            IP_SOURCE: 'cf-ip-test-source'
        };
        
        // 新增：加载Cloudflare位置信息
        async function loadCloudflareLocations() {
            try {
                const response = await fetch('https://speed.cloudflare.com/locations');
                if (response.ok) {
                    const locations = await response.json();
                    // 转换为以iata为key的对象，便于快速查找
                    cloudflareLocations = {};
                    locations.forEach(location => {
                        cloudflareLocations[location.iata] = location;
                    });
                    console.log('Cloudflare位置信息加载成功:', Object.keys(cloudflareLocations).length, '个位置');
                } else {
                    console.warn('无法加载Cloudflare位置信息，将使用原始colo值');
                }
            } catch (error) {
                console.error('加载Cloudflare位置信息失败:', error);
                console.warn('将使用原始colo值');
            }
        }
        
        // 初始化页面设置
        function initializeSettings() {
            const portSelect = document.getElementById('port-select');
            const ipSourceSelect = document.getElementById('ip-source-select');
            
            // 从本地存储读取上次的选择
            const savedPort = localStorage.getItem(StorageKeys.PORT);
            const savedIPSource = localStorage.getItem(StorageKeys.IP_SOURCE);
            
            // 恢复端口选择
            if (savedPort && portSelect.querySelector(\`option[value="\${savedPort}"]\`)) {
                portSelect.value = savedPort;
            } else {
                portSelect.value = '8443'; // 默认值
            }
            
            // 恢复IP库选择
            if (savedIPSource && ipSourceSelect.querySelector(\`option[value="\${savedIPSource}"]\`)) {
                ipSourceSelect.value = savedIPSource;
            } else {
                ipSourceSelect.value = 'official'; // 默认值改为CF官方列表
            }
            
            // 添加事件监听器保存选择
            portSelect.addEventListener('change', function() {
                localStorage.setItem(StorageKeys.PORT, this.value);
            });
            
            ipSourceSelect.addEventListener('change', function() {
                localStorage.setItem(StorageKeys.IP_SOURCE, this.value);
            });
        }
        
        // 页面加载完成后初始化设置
        document.addEventListener('DOMContentLoaded', async function() {
            // 先加载Cloudflare位置信息
            await loadCloudflareLocations();
            // 然后初始化页面设置
            initializeSettings();
        });
        
        // 新增：切换显示更多/更少
        function toggleShowMore() {
            // 在测试过程中不允许切换显示
            if (currentDisplayType === 'testing') {
                return;
            }
            
            showingAll = !showingAll;
            
            if (currentDisplayType === 'loading') {
                displayLoadedIPs();
            } else if (currentDisplayType === 'results') {
                displayResults();
            }
        }
        
        // 新增：显示加载的IP列表
        function displayLoadedIPs() {
            const ipList = document.getElementById('ip-list');
            const showMoreSection = document.getElementById('show-more-section');
            const showMoreBtn = document.getElementById('show-more-btn');
            const ipDisplayInfo = document.getElementById('ip-display-info');
            
            if (originalIPs.length === 0) {
                ipList.innerHTML = '<div class="ip-item">加载IP列表失败，请重试</div>';
                showMoreSection.style.display = 'none';
                ipDisplayInfo.textContent = '';
                return;
            }
            
            const displayCount = showingAll ? originalIPs.length : Math.min(originalIPs.length, 16);
            const displayIPs = originalIPs.slice(0, displayCount);
            
            // 更新显示信息
            if (originalIPs.length <= 16) {
                ipDisplayInfo.textContent = \`显示全部 \${originalIPs.length} 个IP\`;
                showMoreSection.style.display = 'none';
            } else {
                ipDisplayInfo.textContent = \`显示前 \${displayCount} 个IP，共加载 \${originalIPs.length} 个IP\`;
                // 只在非测试状态下显示"显示更多"按钮
                if (currentDisplayType !== 'testing') {
                    showMoreSection.style.display = 'block';
                    showMoreBtn.textContent = showingAll ? '显示更少' : '显示更多';
                    showMoreBtn.disabled = false;
                } else {
                    showMoreSection.style.display = 'none';
                }
            }
            
            // 显示IP列表
            ipList.innerHTML = displayIPs.map(ip => \`<div class="ip-item">\${ip}</div>\`).join('');
        }
        
        function showMessage(text, type = 'success') {
            const messageDiv = document.getElementById('message');
            messageDiv.textContent = text;
            messageDiv.className = \`message \${type}\`;
            messageDiv.style.display = 'block';
            
            // 3秒后自动隐藏消息
            setTimeout(() => {
                messageDiv.style.display = 'none';
            }, 3000);
        }
        
        function updateButtonStates() {
            const saveBtn = document.getElementById('save-btn');
            const appendBtn = document.getElementById('append-btn');
            const hasResults = displayedResults.length > 0;
            
            saveBtn.disabled = !hasResults;
            appendBtn.disabled = !hasResults;
        }
        
        function disableAllButtons() {
            const testBtn = document.getElementById('test-btn');
            const saveBtn = document.getElementById('save-btn');
            const appendBtn = document.getElementById('append-btn');
            const editBtn = document.getElementById('edit-btn');
            const backBtn = document.getElementById('back-btn');
            const portSelect = document.getElementById('port-select');
            const ipSourceSelect = document.getElementById('ip-source-select');
            
            testBtn.disabled = true;
            saveBtn.disabled = true;
            appendBtn.disabled = true;
            editBtn.disabled = true;
            backBtn.disabled = true;
            portSelect.disabled = true;
            ipSourceSelect.disabled = true;
        }
        
        function enableButtons() {
            const testBtn = document.getElementById('test-btn');
            const editBtn = document.getElementById('edit-btn');
            const backBtn = document.getElementById('back-btn');
            const portSelect = document.getElementById('port-select');
            const ipSourceSelect = document.getElementById('ip-source-select');
            
            testBtn.disabled = false;
            editBtn.disabled = false;
            backBtn.disabled = false;
            portSelect.disabled = false;
            ipSourceSelect.disabled = false;
            updateButtonStates();
        }
        
        async function saveIPs() {
            // 使用当前显示的结果而不是全部结果
            let ipsToSave = [];
            if (document.getElementById('region-filter') && document.getElementById('region-filter').style.display !== 'none') {
                // 如果地区筛选器可见，使用筛选后的结果
                ipsToSave = displayedResults;
            } else {
                // 否则使用全部测试结果
                ipsToSave = testResults;
            }
            
            if (ipsToSave.length === 0) {
                showMessage('没有可保存的IP结果', 'error');
                return;
            }
            
            const saveBtn = document.getElementById('save-btn');
            const originalText = saveBtn.textContent;
            
            // 禁用所有按钮
            disableAllButtons();
            saveBtn.textContent = '保存中...';
            
            try {
                // 只保存前16个最优IP
                const saveCount = Math.min(ipsToSave.length, 16);
                const ips = ipsToSave.slice(0, saveCount).map(result => result.display);
                
                const response = await fetch('?action=save', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ ips })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    showMessage(data.message + '（已保存前' + saveCount + '个最优IP）', 'success');
                } else {
                    showMessage(data.error || '保存失败', 'error');
                }
                
            } catch (error) {
                showMessage('保存失败: ' + error.message, 'error');
            } finally {
                saveBtn.textContent = originalText;
                enableButtons();
            }
        }
        
        async function appendIPs() {
            // 使用当前显示的结果而不是全部结果
            let ipsToAppend = [];
            if (document.getElementById('region-filter') && document.getElementById('region-filter').style.display !== 'none') {
                // 如果地区筛选器可见，使用筛选后的结果
                ipsToAppend = displayedResults;
            } else {
                // 否则使用全部测试结果
                ipsToAppend = testResults;
            }
            
            if (ipsToAppend.length === 0) {
                showMessage('没有可追加的IP结果', 'error');
                return;
            }
            
            const appendBtn = document.getElementById('append-btn');
            const originalText = appendBtn.textContent;
            
            // 禁用所有按钮
            disableAllButtons();
            appendBtn.textContent = '追加中...';
            
            try {
                // 只追加前16个最优IP
                const saveCount = Math.min(ipsToAppend.length, 16);
                const ips = ipsToAppend.slice(0, saveCount).map(result => result.display);
                
                const response = await fetch('?action=append', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ ips })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    showMessage(data.message + '（已追加前' + saveCount + '个最优IP）', 'success');
                } else {
                    showMessage(data.error || '追加失败', 'error');
                }
                
            } catch (error) {
                showMessage('追加失败: ' + error.message, 'error');
            } finally {
                appendBtn.textContent = originalText;
                enableButtons();
            }
        }
        
        function goEdit() {
            const currentUrl = window.location.href;
            const parentUrl = currentUrl.substring(0, currentUrl.lastIndexOf('/'));
            window.location.href = parentUrl + '/edit';
        }
        
        function goBack() {
            const currentUrl = window.location.href;
            const parentUrl = currentUrl.substring(0, currentUrl.lastIndexOf('/'));
            window.location.href = parentUrl;
        }
        
        async function testIP(ip, port) {
            const timeout = 5000; // 增加超时时间到5秒
            
            // 解析IP格式
            const parsedIP = parseIPFormat(ip, port);
            if (!parsedIP) {
                return null;
            }
            
            // 进行测试，最多重试3次
            let lastError = null;
            for (let attempt = 1; attempt <= 3; attempt++) {
                const result = await singleTest(parsedIP.host, parsedIP.port, timeout);
                if (result) {
                    console.log(\`IP \${parsedIP.host}:\${parsedIP.port} 第\${attempt}次测试成功: \${result.latency}ms, colo: \${result.colo}, 类型: \${result.type}\`);
                    
                    // 根据colo字段获取国家代码
                    const locationCode = cloudflareLocations[result.colo] ? cloudflareLocations[result.colo].cca2 : result.colo;
                    
                    // 生成显示格式
                    const typeText = result.type === 'official' ? '官方优选' : '反代优选';
                    const display = \`\${parsedIP.host}:\${parsedIP.port}#\${locationCode} \${typeText} \${result.latency}ms\`;
                    
                    return {
                        ip: parsedIP.host,
                        port: parsedIP.port,
                        latency: result.latency,
                        colo: result.colo,
                        type: result.type,
                        locationCode: locationCode,
                        comment: \`\${locationCode} \${typeText}\`,
                        display: display
                    };
                } else {
                    console.log(\`IP \${parsedIP.host}:\${parsedIP.port} 第\${attempt}次测试失败\`);
                    if (attempt < 3) {
                        // 短暂延迟后重试
                        await new Promise(resolve => setTimeout(resolve, 200));
                    }
                }
            }
            
            return null; // 所有尝试都失败
        }
        
        // 新增：解析IP格式的函数
        function parseIPFormat(ipString, defaultPort) {
            try {
                let host, port, comment;
                
                // 先处理注释部分（#之后的内容）
                let mainPart = ipString;
                if (ipString.includes('#')) {
                    const parts = ipString.split('#');
                    mainPart = parts[0];
                    comment = parts[1];
                }
                
                // 处理端口部分
                if (mainPart.includes(':')) {
                    const parts = mainPart.split(':');
                    host = parts[0];
                    port = parseInt(parts[1]);
                } else {
                    host = mainPart;
                    port = parseInt(defaultPort);
                }
                
                // 验证IP格式
                if (!host || !port || isNaN(port)) {
                    return null;
                }
                
                return {
                    host: host.trim(),
                    port: port,
                    comment: comment ? comment.trim() : null
                };
            } catch (error) {
                console.error('解析IP格式失败:', ipString, error);
                return null;
            }
        }
        
        async function singleTest(ip, port, timeout) {
            // 先进行预请求以缓存DNS解析结果
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), timeout);
                const parts = ip.split('.').map(part => {
                    const hex = parseInt(part, 10).toString(16);
                    return hex.length === 1 ? '0' + hex : hex; // 补零
                });
                const nip = parts.join('');
                
                // 预请求，不计入延迟时间
                await fetch('https://' + nip + '.${nipDomain}:' + port + '/cdn-cgi/trace', {
                    signal: controller.signal,
                    mode: 'cors'
                });
                
                clearTimeout(timeoutId);
            } catch (preRequestError) {
                // 预请求失败可以忽略，继续进行正式测试
                console.log('预请求失败 (' + ip + ':' + port + '):', preRequestError.message);
            }
            
            // 正式延迟测试
            const startTime = Date.now();
            
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), timeout);
                const parts = ip.split('.').map(part => {
                    const hex = parseInt(part, 10).toString(16);
                    return hex.length === 1 ? '0' + hex : hex; // 补零
                });
                const nip = parts.join('');
                const response = await fetch('https://' + nip + '.${nipDomain}:' + port + '/cdn-cgi/trace', {
                    signal: controller.signal,
                    mode: 'cors'
                });
                
                clearTimeout(timeoutId);
                
                // 检查响应状态
                if (response.status === 200) {
                    const latency = Date.now() - startTime;
                    const responseText = await response.text();
                    
                    // 解析trace响应
                    const traceData = parseTraceResponse(responseText);
                    
                    if (traceData && traceData.ip && traceData.colo) {
                        // 判断IP类型
                        const responseIP = traceData.ip;
                        let ipType = 'official'; // 默认官方IP
                        
                        // 检查是否是IPv6（包含冒号）或者IP相等
                        if (responseIP.includes(':') || responseIP === ip) {
                            ipType = 'proxy'; // 反代IP
                        }
                        // 如果responseIP与ip不相等且不是IPv6，则是官方IP
                        
                        return {
                            ip: ip,
                            port: port,
                            latency: latency,
                            colo: traceData.colo,
                            type: ipType,
                            responseIP: responseIP
                        };
                    }
                }
                
                return null;
                
            } catch (error) {
                const latency = Date.now() - startTime;
                
                // 检查是否是真正的超时（接近设定的timeout时间）
                if (latency >= timeout - 100) {
                    return null;
                }
                
                return null;
            }
        }
        
        // 新增：解析trace响应的函数
        function parseTraceResponse(responseText) {
            try {
                const lines = responseText.split('\\n');
                const data = {};
                
                for (const line of lines) {
                    const trimmedLine = line.trim();
                    if (trimmedLine && trimmedLine.includes('=')) {
                        const [key, value] = trimmedLine.split('=', 2);
                        data[key] = value;
                    }
                }
                
                return data;
            } catch (error) {
                console.error('解析trace响应失败:', error);
                return null;
            }
        }
        
        async function testIPsWithConcurrency(ips, port, maxConcurrency = 32) {
            const results = [];
            const totalIPs = ips.length;
            let completedTests = 0;
            
            const progressBar = document.getElementById('progress-bar');
            const progressText = document.getElementById('progress-text');
            
            // 创建工作队列
            let index = 0;
            
            async function worker() {
                while (index < ips.length) {
                    const currentIndex = index++;
                    const ip = ips[currentIndex];
                    
                    const result = await testIP(ip, port);
                    if (result) {
                        results.push(result);
                    }
                    
                    completedTests++;
                    
                    // 更新进度
                    const progress = (completedTests / totalIPs) * 100;
                    progressBar.style.width = progress + '%';
                    progressText.textContent = \`\${completedTests}/\${totalIPs} (\${progress.toFixed(1)}%) - 有效IP: \${results.length}\`;
                }
            }
            
            // 创建工作线程
            const workers = Array(Math.min(maxConcurrency, ips.length))
                .fill()
                .map(() => worker());
            
            await Promise.all(workers);
            
            return results;
        }
        
        async function startTest() {
            const testBtn = document.getElementById('test-btn');
            const portSelect = document.getElementById('port-select');
            const ipSourceSelect = document.getElementById('ip-source-select');
            const progressBar = document.getElementById('progress-bar');
            const progressText = document.getElementById('progress-text');
            const ipList = document.getElementById('ip-list');
            const resultCount = document.getElementById('result-count');
            const ipCount = document.getElementById('ip-count');
            const ipDisplayInfo = document.getElementById('ip-display-info');
            const showMoreSection = document.getElementById('show-more-section');
            
            const selectedPort = portSelect.value;
            const selectedIPSource = ipSourceSelect.value;
            
            // 保存当前选择到本地存储
            localStorage.setItem(StorageKeys.PORT, selectedPort);
            localStorage.setItem(StorageKeys.IP_SOURCE, selectedIPSource);
            
            testBtn.disabled = true;
            testBtn.textContent = '加载IP列表...';
            portSelect.disabled = true;
            ipSourceSelect.disabled = true;
            testResults = [];
            displayedResults = []; // 重置显示结果
            showingAll = false; // 重置显示状态
            currentDisplayType = 'loading'; // 设置当前显示类型
            ipList.innerHTML = '<div class="ip-item">正在加载IP列表，请稍候...</div>';
            ipDisplayInfo.textContent = '';
            showMoreSection.style.display = 'none';
            updateButtonStates(); // 更新按钮状态
            
            // 重置进度条
            progressBar.style.width = '0%';
            
            // 根据IP库类型显示对应的加载信息
            let ipSourceName = '';
            switch(selectedIPSource) {
                case 'official':
                    ipSourceName = 'CF官方';
                    break;
                case 'cm':
                    ipSourceName = 'CM整理';
                    break;
                case 'as13335':
                    ipSourceName = 'CF全段';
                    break;
                case 'as209242':
                    ipSourceName = 'CF非官方';
                    break;
                case 'as24429':
                    ipSourceName = 'Alibaba';
                    break;
                case 'as199524':
                    ipSourceName = 'G-Core';
                    break;
                case 'proxyip':
                    ipSourceName = '反代IP';
                    break;
                default:
                    ipSourceName = '未知';
            }
            
            progressText.textContent = '正在加载 ' + ipSourceName + ' IP列表...';
            
            // 加载IP列表
            originalIPs = await loadIPs(selectedIPSource, selectedPort);

            if (originalIPs.length === 0) {
                ipList.innerHTML = '<div class="ip-item">加载IP列表失败，请重试</div>';
                ipCount.textContent = '0 个';
                testBtn.disabled = false;
                testBtn.textContent = '开始延迟测试';
                portSelect.disabled = false;
                ipSourceSelect.disabled = false;
                progressText.textContent = '加载失败';
                return;
            }
            
            // 更新IP数量显示
            ipCount.textContent = originalIPs.length + ' 个';
            
            // 显示加载的IP列表（默认显示前16个）
            displayLoadedIPs();
            
            // 开始测试
            testBtn.textContent = '测试中...';
            progressText.textContent = '开始测试端口 ' + selectedPort + '...';
            currentDisplayType = 'testing'; // 切换到测试状态
            
            // 在测试开始时隐藏显示更多按钮
            showMoreSection.style.display = 'none';
            
            // 使用更高的并发数（从16增加到32）来加快测试速度
            const results = await testIPsWithConcurrency(originalIPs, selectedPort, 32);
            
            // 按延迟排序
            testResults = results.sort((a, b) => a.latency - b.latency);
            
            // 显示结果
            currentDisplayType = 'results'; // 切换到结果显示状态
            showingAll = false; // 重置显示状态
            displayResults();
            
            // 创建地区筛选器
            createRegionFilter();
            
            testBtn.disabled = false;
            testBtn.textContent = '重新测试';
            portSelect.disabled = false;
            ipSourceSelect.disabled = false;
            progressText.textContent = '完成 - 有效IP: ' + testResults.length + '/' + originalIPs.length + ' (端口: ' + selectedPort + ', IP库: ' + ipSourceName + ')';
        }
        
        // 新增：加载IP列表的函数
        async function loadIPs(ipSource, port) {
            try {
                const response = await fetch(\`?loadIPs=\${ipSource}&port=\${port}\`, {
                    method: 'GET'
                });
                
                if (!response.ok) {
                    throw new Error('Failed to load IPs');
                }
                
                const data = await response.json();
                return data.ips || [];
            } catch (error) {
                console.error('加载IP列表失败:', error);
                return [];
            }
        }
        
        function displayResults() {
            const ipList = document.getElementById('ip-list');
            const resultCount = document.getElementById('result-count');
            const showMoreSection = document.getElementById('show-more-section');
            const showMoreBtn = document.getElementById('show-more-btn');
            const ipDisplayInfo = document.getElementById('ip-display-info');
            
            if (testResults.length === 0) {
                ipList.innerHTML = '<div class="ip-item">未找到有效的IP</div>';
                resultCount.textContent = '';
                ipDisplayInfo.textContent = '';
                showMoreSection.style.display = 'none';
                displayedResults = [];
                updateButtonStates();
                return;
            }
            
            // 确定显示数量
            const maxDisplayCount = showingAll ? testResults.length : Math.min(testResults.length, 16);
            displayedResults = testResults.slice(0, maxDisplayCount);
            
            // 更新结果计数显示
            if (testResults.length <= 16) {
                resultCount.textContent = '(共测试出 ' + testResults.length + ' 个有效IP)';
                ipDisplayInfo.textContent = '显示全部 ' + testResults.length + ' 个测试结果';
                showMoreSection.style.display = 'none';
            } else {
                resultCount.textContent = '(共测试出 ' + testResults.length + ' 个有效IP)';
                ipDisplayInfo.textContent = '显示前 ' + maxDisplayCount + ' 个测试结果，共 ' + testResults.length + ' 个有效IP';
                showMoreSection.style.display = 'block';
                showMoreBtn.textContent = showingAll ? '显示更少' : '显示更多';
                showMoreBtn.disabled = false; // 确保在结果显示时启用按钮
            }
            
            const resultsHTML = displayedResults.map(result => {
                let className = 'good-latency';
                if (result.latency > 200) className = 'bad-latency';
                else if (result.latency > 100) className = 'medium-latency';
                
                return '<div class="ip-item ' + className + '">' + result.display + '</div>';
            }).join('');
            
            ipList.innerHTML = resultsHTML;
            updateButtonStates();
        }
        
        // 新增：创建地区筛选器
        function createRegionFilter() {
            // 获取所有唯一的地区代码（使用cca2代码）
            const uniqueRegions = [...new Set(testResults.map(result => result.locationCode))];
            uniqueRegions.sort(); // 按字母顺序排序
            
            const filterContainer = document.getElementById('region-filter');
            if (!filterContainer) return;
            
            if (uniqueRegions.length === 0) {
                filterContainer.style.display = 'none';
                return;
            }
            
            // 创建筛选按钮
            let filterHTML = '<h3>地区筛选：</h3><div class="region-buttons">';
            filterHTML += '<button class="region-btn active" data-region="all">全部 (' + testResults.length + ')</button>';
            
            uniqueRegions.forEach(region => {
                const count = testResults.filter(r => r.locationCode === region).length;
                filterHTML += '<button class="region-btn" data-region="' + region + '">' + region + ' (' + count + ')</button>';
            });
            
            filterHTML += '</div>';
            filterContainer.innerHTML = filterHTML;
            filterContainer.style.display = 'block';
            
            // 添加点击事件
            document.querySelectorAll('.region-btn').forEach(button => {
                button.addEventListener('click', function() {
                    // 更新活动按钮
                    document.querySelectorAll('.region-btn').forEach(btn => {
                        btn.classList.remove('active');
                    });
                    this.classList.add('active');
                    
                    // 筛选结果
                    const selectedRegion = this.getAttribute('data-region');
                    if (selectedRegion === 'all') {
                        displayedResults = [...testResults];
                    } else {
                        displayedResults = testResults.filter(result => result.locationCode === selectedRegion);
                    }
                    
                    // 重置显示状态
                    showingAll = false;
                    displayFilteredResults();
                });
            });
        }
        
        // 新增：显示筛选后的结果
        function displayFilteredResults() {
            const ipList = document.getElementById('ip-list');
            const resultCount = document.getElementById('result-count');
            const showMoreSection = document.getElementById('show-more-section');
            const showMoreBtn = document.getElementById('show-more-btn');
            const ipDisplayInfo = document.getElementById('ip-display-info');
            
            if (displayedResults.length === 0) {
                ipList.innerHTML = '<div class="ip-item">未找到有效的IP</div>';
                resultCount.textContent = '';
                ipDisplayInfo.textContent = '';
                showMoreSection.style.display = 'none';
                updateButtonStates();
                return;
            }
            
            // 确定显示数量
            const maxDisplayCount = showingAll ? displayedResults.length : Math.min(displayedResults.length, 16);
            const currentResults = displayedResults.slice(0, maxDisplayCount);
            
            // 更新结果计数显示
            const totalCount = testResults.length;
            const filteredCount = displayedResults.length;
            
            if (filteredCount <= 16) {
                resultCount.textContent = '(共测试出 ' + totalCount + ' 个有效IP，筛选出 ' + filteredCount + ' 个)';
                ipDisplayInfo.textContent = '显示全部 ' + filteredCount + ' 个筛选结果';
                showMoreSection.style.display = 'none';
            } else {
                resultCount.textContent = '(共测试出 ' + totalCount + ' 个有效IP，筛选出 ' + filteredCount + ' 个)';
                ipDisplayInfo.textContent = '显示前 ' + maxDisplayCount + ' 个筛选结果，共 ' + filteredCount + ' 个';
                showMoreSection.style.display = 'block';
                showMoreBtn.textContent = showingAll ? '显示更少' : '显示更多';
                showMoreBtn.disabled = false;
            }
            
            const resultsHTML = currentResults.map(result => {
                let className = 'good-latency';
                if (result.latency > 200) className = 'bad-latency';
                else if (result.latency > 100) className = 'medium-latency';
                
                return '<div class="ip-item ' + className + '">' + result.display + '</div>';
            }).join('');
            
            ipList.innerHTML = resultsHTML;
            updateButtonStates();
        }
    </script>
    
    </body>
    </html>
    `;

    // 处理加载IP的请求
    if (url.searchParams.get('loadIPs')) {
        const ipSource = url.searchParams.get('loadIPs');
        const port = url.searchParams.get('port') || '443';
        const ips = await GetCFIPs(ipSource, port);

        return new Response(JSON.stringify({ ips }), {
            headers: {
                'Content-Type': 'application/json',
            },
        });
    }

    return new Response(html, {
        headers: {
            'Content-Type': 'text/html; charset=UTF-8',
        },
    });
}


async function getUsage(accountId, email, apikey, apitoken, all = 100000) {
    async function getAccountId(email, apikey) {
        console.log('正在获取账户信息...');

        const response = await fetch("https://api.cloudflare.com/client/v4/accounts", {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "X-AUTH-EMAIL": email,
                "X-AUTH-KEY": apikey,
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`获取账户信息失败: ${response.status} ${response.statusText}`, errorText);
            throw new Error(`Cloudflare API 请求失败: ${response.status} ${response.statusText} - ${errorText}`);
        }

        const res = await response.json();
        //console.log(res);

        let accountIndex = 0; // 默认取第一个账户
        let foundMatch = false; // 标记是否找到匹配的账户

        // 如果有多个账户，智能匹配包含邮箱前缀的账户
        if (res?.result && res.result.length > 1) {
            console.log(`发现 ${res.result.length} 个账户，正在智能匹配...`);

            // 提取邮箱前缀并转为小写
            const emailPrefix = email.toLowerCase();
            console.log(`邮箱: ${emailPrefix}`);

            // 遍历所有账户，寻找名称开头包含邮箱前缀的账户
            for (let i = 0; i < res.result.length; i++) {
                const accountName = res.result[i]?.name?.toLowerCase() || '';
                console.log(`检查账户 ${i}: ${res.result[i]?.name}`);

                // 检查账户名称开头是否包含邮箱前缀
                if (accountName.startsWith(emailPrefix)) {
                    accountIndex = i;
                    foundMatch = true;
                    console.log(`✅ 找到匹配账户，使用第 ${i} 个账户`);
                    break;
                }
            }

            // 如果遍历完还没找到匹配的，使用默认值0
            if (!foundMatch) {
                console.log('❌ 未找到匹配的账户，使用默认第 0 个账户');
            }
        } else if (res?.result && res.result.length === 1) {
            console.log('只有一个账户，使用第 0 个账户');
            foundMatch = true;
        }

        const name = res?.result?.[accountIndex]?.name;
        const id = res?.result?.[accountIndex]?.id;

        console.log(`最终选择账户 ${accountIndex} - 名称: ${name}, ID: ${id}`);

        if (!id) {
            throw new Error("找不到有效的账户ID，请检查API权限");
        }

        return id;
    }

    try {
        // 如果没有提供账户ID，就自动获取
        if (!accountId) {
            console.log('未提供账户ID，正在自动获取...');
            accountId = await getAccountId(email, apikey);
        }

        // 设置查询时间范围：今天0点到现在
        const now = new Date();
        const endDate = now.toISOString(); // 结束时间：现在

        // 设置开始时间为今天凌晨0点
        now.setUTCHours(0, 0, 0, 0);
        const startDate = now.toISOString(); // 开始时间：今天0点

        console.log(`查询时间范围: ${startDate} 到 ${endDate}`);
        // 准备请求头
        let headers = {
            "Content-Type": "application/json"
        };
        if (apikey) {
            headers = {
                "Content-Type": "application/json",
                "X-AUTH-EMAIL": email,
                "X-AUTH-KEY": apikey,
            };
        }
        if (apitoken) {
            headers = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apitoken}`,
            };
        }

        // 向 Cloudflare GraphQL API 发送请求，获取今日使用量
        const response = await fetch("https://api.cloudflare.com/client/v4/graphql", {
            method: "POST",
            headers: headers,
            body: JSON.stringify({
                // GraphQL 查询语句：获取 Pages 和 Workers 的请求数统计
                query: `query getBillingMetrics($accountId: String!, $filter: AccountWorkersInvocationsAdaptiveFilter_InputObject) {
                    viewer {
                        accounts(filter: {accountTag: $accountId}) {
                            pagesFunctionsInvocationsAdaptiveGroups(limit: 1000, filter: $filter) {
                                sum {
                                    requests
                                }
                            }
                            workersInvocationsAdaptive(limit: 10000, filter: $filter) {
                                sum {
                                    requests
                                }
                            }
                        }
                    }
                }`,
                variables: {
                    accountId: accountId,
                    filter: {
                        datetime_geq: startDate, // 大于等于开始时间
                        datetime_leq: endDate    // 小于等于结束时间
                    },
                },
            }),
        });

        // 检查API请求是否成功
        if (!response.ok) {
            const errorText = await response.text();
            console.error(`GraphQL查询失败: ${response.status} ${response.statusText}`, errorText);
            console.log('返回默认值：全部为0');
            return [all, 0, 0, 0];
        }

        const res = await response.json();

        // 检查GraphQL响应是否有错误
        if (res.errors && res.errors.length > 0) {
            console.error('GraphQL查询错误:', res.errors[0].message);
            console.log('返回默认值：全部为0');
            return [all, 0, 0, 0];
        }

        // 从响应中提取账户数据
        const accounts = res?.data?.viewer?.accounts?.[0];

        if (!accounts) {
            console.warn('未找到账户数据');
            return [all, 0, 0, 0];
        }

        // 计算 Pages 请求数（Cloudflare Pages 的请求统计）
        const pagesArray = accounts?.pagesFunctionsInvocationsAdaptiveGroups || [];
        const pages = pagesArray.reduce((total, item) => {
            return total + (item?.sum?.requests || 0);
        }, 0);

        // 计算 Workers 请求数（Cloudflare Workers 的请求统计）
        const workersArray = accounts?.workersInvocationsAdaptive || [];
        const workers = workersArray.reduce((total, item) => {
            return total + (item?.sum?.requests || 0);
        }, 0);

        // 计算总请求数
        const total = pages + workers;

        console.log(`统计结果 - Pages: ${pages}, Workers: ${workers}, 总计: ${total}`);

        // 返回格式：[总限额, Pages请求数, Workers请求数, 总请求数]
        return [all, pages || 0, workers || 0, total || 0];

    } catch (error) {
        console.error('获取使用量时发生错误:', error.message);
        // 发生错误时返回默认值
        return [all, 0, 0, 0];
    }
}


async function nginx() {
    const text = `
	<!DOCTYPE html>
	<html>
	<head>
	<title>Welcome to nginx!</title>
	<style>
		body {
			width: 35em;
			margin: 0 auto;
			font-family: Tahoma, Verdana, Arial, sans-serif;
		}
	</style>
	</head>
	<body>
	<h1>Welcome to nginx!</h1>
	<p>If you see this page, the nginx web server is successfully installed and
	working. Further configuration is required.</p>
	
	<p>For online documentation and support please refer to
	<a href="http://nginx.org/">nginx.org</a>.<br/>
	Commercial support is available at
	<a href="http://nginx.com/">nginx.com</a>.</p>
	
	<p><em>Thank you for using nginx.</em></p>
	</body>
	</html>
	`
    return text;
}


async function config_Json(userID, hostName, sub, UA, 请求CF反代IP, _url, fakeUserID, fakeHostName, env) {
    const uuid = (_url.pathname.startsWith(`/${动态UUID}/`)) ? 动态UUID : userID;
    const newSocks5s = socks5s.map(socks5Address => {
        if (socks5Address.includes('@')) return socks5Address.split('@')[1];
        else if (socks5Address.includes('//')) return socks5Address.split('//')[1];
        else return socks5Address;
    }).filter(address => address !== '');

    let CF访问方法 = "auto";
    if (enableSocks) CF访问方法 = enableHttp ? "http" : "socks5";
    else if (proxyIP && proxyIP != '') CF访问方法 = "proxyip";
    else if (请求CF反代IP == 'true') CF访问方法 = "auto";
    
    let 域名地址 = hostName;
    let 端口 = 443;
    let 传输层安全 = ['tls', true];
    if (hostName.includes('.workers.dev')) {
        域名地址 = fakeUserID + '.' + hostName + '.cf.090227.xyz';
        端口 = 80;
        传输层安全 = ['', false];
    }

    const config = {
        timestamp: new Date().toISOString(),
        config: {
            HOST: hostName,
            KEY: (uuid != userID) ? {
                DynamicUUID: true,
                TOKEN: uuid || null,
                UUID: userID.toLowerCase() || null,
                UUIDLow: userIDLow || null,
                TIME: 有效时间 || null,
                UPTIME: 更新时间 || null,
                fakeUserID: fakeUserID || null,
            } : {
                DynamicUUID: false,
                UUID: userID.toLowerCase() || null,
                fakeUserID: fakeUserID || null,
            },
            SCV: SCV
        },
        proxyip: {
            RequestProxyIP: 请求CF反代IP,
            GO2CF: CF访问方法,
            List: {
                PROXY_IP: proxyIPs.filter(ip => ip !== ''),
                SOCKS5: enableHttp ? [] : newSocks5s,
                HTTP: enableHttp ? newSocks5s : []
            },
            GO2SOCKS5: (go2Socks5s.includes('all in') || go2Socks5s.includes('*')) ? ["all in"] : go2Socks5s
        },
        sub: {
            SUBNAME: FileName,
            SUB: (sub && sub != "local") ? sub : "local",
            ADD: addresses,
            ADDNOTLS: addressesnotls,
            ADDAPI: addressesapi,
            ADDNOTLSAPI: addressesnotlsapi,
            ADDCSV: addressescsv,
            DLS: DLS,
            CSVREMARK: remarkIndex,
            SUBAPI: `${subProtocol}://${subConverter}`,
            SUBCONFIG: subConfig
        },
        link: {
            v2: `${atob(啥啥啥_写的这是啥啊)}://${userID.toLowerCase()}@${域名地址}:${端口}\u003f\u0065\u006e\u0063\u0072\u0079` + 'p' + `${atob('dGlvbj0=')}none\u0026\u0073\u0065\u0063\u0075\u0072\u0069\u0074\u0079\u003d${传输层安全[0]}&sni=${域名地址}&fp=randomized&type=ws&host=${hostName}&path=${encodeURIComponent(path) + allowInsecure}&fragment=${encodeURIComponent('1,40-60,30-50,tlshello')}#${encodeURIComponent(FileName)}`,
            clash: `- {name: ${FileName}, server: ${域名地址}, port: ${端口}, type: ${atob(啥啥啥_写的这是啥啊)}, uuid: ${userID.toLowerCase()}, tls: ${传输层安全[1]}, alpn: [h3], udp: false, sni: ${域名地址}, tfo: false, skip-cert-verify: ${SCV}, servername: ${hostName}, client-fingerprint: randomized, network: ws, ws-opts: {path: '${path}', headers: {Host: ${hostName}}}}`,
        },
        KV: env.KV ? true : false,
        UA: UA || null
    };
    return new Response(JSON.stringify(config, null, 2), {
        headers: {
            'access-control-allow-origin': '*',
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        },
    });
}


// ===== 代码2订阅合并：START =====
// 作用：代码1保留自己的所有节点和订阅转换逻辑；代码2只作为公共线路池。
// 代码2节点只提取 server/port/name/TLS，随后用当前代码1项目自己的 UUID/Host/Path 重新签发。
// 因此某个代码1 Worker 项目被删除后，该项目曾获取的代码2线路节点也无法再独立连接。
// 对 Clash / SingBox / Loon：仍先提供内部 Base64 源，再交给原订阅转换后端处理。

function 获取代码2订阅地址(env) {
    if (!env) return String(code2SubscriptionURL || '').trim();
    return String(
        env.CODE2_SUB || env.CODE2SUB || env.CODE2_URL || env.code2_sub || code2SubscriptionURL || ''
    ).trim();
}

function 规范化代码2运营商(值) {
    const 文本 = String(值 || '').trim().toLowerCase();
    if (!文本 || 文本 === 'auto') return '';
    if (['mobile', 'cmcc', 'cmnet', 'china-mobile', '中国移动', '移动'].includes(文本)) return 'mobile';
    if (['unicom', 'cucc', 'china-unicom', 'china169', '中国联通', '联通'].includes(文本)) return 'unicom';
    if (['telecom', 'ctcc', 'chinanet', 'cn2', 'china-telecom', '中国电信', '电信'].includes(文本)) return 'telecom';
    return '';
}

function 根据代码2运营商信息识别(asn, 组织名称) {
    const 组织 = String(组织名称 || '').trim().toLowerCase();
    const 自治系统号 = Number(asn || 0);

    if (/(china\s*mobile|cmcc|cmnet|中国移动|china mobile international)/i.test(组织)) return 'mobile';
    if (/(china\s*unicom|china169|unicom|cucc|中国联通)/i.test(组织)) return 'unicom';
    if (/(china\s*telecom|chinanet|ctcc|cn2|中国电信)/i.test(组织)) return 'telecom';

    const 移动ASN = new Set([9808, 24400, 56040, 56041, 56046, 56048]);
    const 联通ASN = new Set([4837, 9929, 10099, 17621, 4808]);
    const 电信ASN = new Set([4134, 4809, 4812, 23724, 58563]);
    if (移动ASN.has(自治系统号)) return 'mobile';
    if (联通ASN.has(自治系统号)) return 'unicom';
    if (电信ASN.has(自治系统号)) return 'telecom';
    return '';
}

function 识别代码2订阅运营商(request, currentUrl = null) {
    try {
        const url = currentUrl instanceof URL ? currentUrl : (currentUrl ? new URL(currentUrl) : null);
        const 手动 = 规范化代码2运营商(
            url?.searchParams?.get('code2isp') || url?.searchParams?.get('isp')
        );
        if (手动) return 手动;
    } catch (e) {}

    const cf = request && request.cf ? request.cf : {};
    return 根据代码2运营商信息识别(cf.asn, cf.asOrganization || cf.organization || '');
}

function 构建代码2Base64地址(原地址, 运营商 = '') {
    const 地址 = String(原地址 || '').trim();
    if (!地址) return '';

    const url = new URL(地址);
    let pathname = url.pathname || '/';
    pathname = pathname.replace(/\/+$/, '');
    if (!pathname.toLowerCase().endsWith('/sub')) pathname += '/sub';
    if (!pathname) pathname = '/sub';
    url.pathname = pathname;
    url.searchParams.set('target', 'base64');

    const 规范运营商 = 规范化代码2运营商(运营商);
    if (规范运营商) url.searchParams.set('isp', 规范运营商);

    return url.toString();
}

function 解码代码2合并Base64(内容) {
    let 文本 = String(内容 || '').trim().replace(/-/g, '+').replace(/_/g, '/');
    if (!文本) return '';
    while (文本.length % 4) 文本 += '=';
    const 二进制 = atob(文本);
    const 字节 = new Uint8Array(二进制.length);
    for (let i = 0; i < 二进制.length; i++) 字节[i] = 二进制.charCodeAt(i);
    return new TextDecoder().decode(字节);
}

function 编码代码2合并Base64(内容) {
    const 字节 = new TextEncoder().encode(String(内容 || ''));
    let 二进制 = '';
    const 块大小 = 0x8000;
    for (let i = 0; i < 字节.length; i += 块大小) {
        二进制 += String.fromCharCode(...字节.subarray(i, i + 块大小));
    }
    return btoa(二进制);
}

function 提取有效代码2节点(原始内容) {
    return String(原始内容 || '')
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(Boolean)
        .filter(line => /^[a-z][a-z0-9+.-]*:\/\//i.test(line))
        .filter(line => !line.includes('00000000-0000-0000-0000-000000000000@127.0.0.1:80'));
}

// 代码2在这里仅作为“线路池”：只读取 server / port / 节点名称 / TLS 信息。
// 绝不继承代码2自己的 UUID、密码、Host、SNI、Path，这样客户端不能绕过代码1直接使用代码2。
function 解析代码2线路节点(节点链接) {
    try {
        const 原文 = String(节点链接 || '').trim();
        if (!原文) return null;

        const u = new URL(原文);
        const 协议 = String(u.protocol || '').replace(':', '').toLowerCase();
        if (!['vless', 'trojan'].includes(协议)) return null;

        let server = String(u.hostname || '').trim();
        if (server.startsWith('[') && server.endsWith(']')) server = server.slice(1, -1);
        if (!server) return null;

        const 参数 = u.searchParams;
        const 安全值 = String(参数.get('security') || '').toLowerCase();
        const tls参数 = String(参数.get('tls') || '').toLowerCase();
        let port = Number(u.port || 0);
        if (!port) port = (协议 === 'trojan' || 安全值 === 'tls' || 安全值 === 'reality' || tls参数 === 'true') ? 443 : 80;
        if (!Number.isInteger(port) || port < 1 || port > 65535) return null;

        const TLS端口 = new Set(['443', '2053', '2083', '2087', '2096', '8443']);
        const tls = 协议 === 'trojan' || 安全值 === 'tls' || 安全值 === 'reality' || tls参数 === 'true' || TLS端口.has(String(port));

        let name = '';
        try {
            name = decodeURIComponent(String(u.hash || '').replace(/^#/, ''));
        } catch (e) {
            name = String(u.hash || '').replace(/^#/, '');
        }
        if (!name) name = `${server}:${port}`;

        return { server, port, name, tls };
    } catch (error) {
        return null;
    }
}

function 格式化代码2线路服务器(server) {
    const 文本 = String(server || '').trim().replace(/^\[([^\]]+)\]$/, '$1');
    if (!文本) return '';
    return 文本.includes(':') ? `[${文本}]` : 文本;
}

// 把代码2提供的“线路”重新签发为代码1项目自己的 VLESS WS 节点。
// 关键：认证 UUID、Host、SNI、Path 全部来自代码1项目。
function 重签代码2线路为代码1节点(线路, 签发配置 = {}) {
    if (!线路 || !线路.server || !线路.port) return '';

    const uuid = String(签发配置.uuid || '').trim();
    const host = String(签发配置.host || '').trim();
    const 最终路径 = String(签发配置.path || '/?ed=2560');
    const 不安全参数 = String(签发配置.allowInsecure || '');
    if (!uuid || !host) return '';

    const server = 格式化代码2线路服务器(线路.server);
    if (!server) return '';

    const port = Number(线路.port);
    const 备注 = encodeURIComponent(String(线路.name || `${线路.server}:${port}`));
    const 协议类型 = atob(啥啥啥_写的这是啥啊);

    if (线路.tls) {
        return `${协议类型}://${uuid}@${server}:${port}?encryption=none&security=tls&sni=${encodeURIComponent(host)}&fp=random&type=ws&host=${encodeURIComponent(host)}&path=${encodeURIComponent(最终路径) + 不安全参数}&fragment=${encodeURIComponent('1,40-60,30-50,tlshello')}#${备注}`;
    }

    return `${协议类型}://${uuid}@${server}:${port}?encryption=none&security=&type=ws&host=${encodeURIComponent(host)}&path=${encodeURIComponent(最终路径)}#${备注}`;
}

function 合并代码2线路到Base64(代码1Base64, 代码2Base64, 签发配置 = {}) {
    const 代码1文本 = 解码代码2合并Base64(代码1Base64);
    const 代码2文本 = 解码代码2合并Base64(代码2Base64);

    const 结果 = [];
    const 已有完整节点 = new Set();

    // 代码1原有内容（包括 #NAME）原样保留。
    for (const line of 代码1文本.split(/\r?\n/).map(v => v.trim()).filter(Boolean)) {
        if (!已有完整节点.has(line)) {
            已有完整节点.add(line);
            结果.push(line);
        }
    }

    // 同一 server + port + TLS 视为同一条线路，避免代码2不同协议重复产生相同代码1节点。
    const 已有线路 = new Set();
    for (const 原节点 of 提取有效代码2节点(代码2文本)) {
        const 线路 = 解析代码2线路节点(原节点);
        if (!线路) continue;

        const 线路键 = `${String(线路.server).toLowerCase()}|${线路.port}|${线路.tls ? 1 : 0}`;
        if (已有线路.has(线路键)) continue;
        已有线路.add(线路键);

        const 重签节点 = 重签代码2线路为代码1节点(线路, 签发配置);
        if (!重签节点 || 已有完整节点.has(重签节点)) continue;
        已有完整节点.add(重签节点);
        结果.push(重签节点);
    }

    return 编码代码2合并Base64(结果.join('\n'));
}

async function 获取代码2Base64(env, request, currentUrl = null, 强制运营商 = '') {
    const 配置地址 = 获取代码2订阅地址(env);
    if (!配置地址) return '';

    const 运营商 = 规范化代码2运营商(强制运营商) || 识别代码2订阅运营商(request, currentUrl);
    let 请求地址 = '';
    try {
        请求地址 = 构建代码2Base64地址(配置地址, 运营商);
    } catch (error) {
        console.error('代码2订阅地址格式错误:', error);
        return '';
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
        const response = await fetch(请求地址, {
            method: 'GET',
            headers: {
                'User-Agent': 'CF-Workers-SUB/Code1-Code2-RoutePool',
                'Accept': 'text/plain,*/*'
            },
            redirect: 'follow',
            signal: controller.signal
        });
        if (!response.ok) {
            console.error(`拉取代码2线路池失败: HTTP ${response.status}`);
            return '';
        }

        const 内容 = (await response.text()).trim();
        if (!内容) return '';

        try {
            const 解码后 = 解码代码2合并Base64(内容);
            const 节点 = 提取有效代码2节点(解码后);
            if (!节点.length) {
                console.error('代码2已返回订阅，但没有识别到可作为线路池的 VLESS/Trojan 节点');
                return '';
            }
            return 编码代码2合并Base64(节点.join('\n'));
        } catch (error) {
            console.error('代码2返回内容不是有效 Base64 节点订阅:', error);
            return '';
        }
    } catch (error) {
        console.error('拉取代码2线路池异常，继续保留代码1原订阅:', error);
        return '';
    } finally {
        clearTimeout(timeout);
    }
}

async function 合并代码2到Base64(代码1Base64, env, request, currentUrl = null, 强制运营商 = '', 签发配置 = {}) {
    if (!获取代码2订阅地址(env)) return 代码1Base64;
    const 代码2Base64 = await 获取代码2Base64(env, request, currentUrl, 强制运营商);
    if (!代码2Base64) return 代码1Base64;
    try {
        return 合并代码2线路到Base64(代码1Base64, 代码2Base64, 签发配置);
    } catch (error) {
        console.error('代码2线路重签/合并失败，继续保留代码1原订阅:', error);
        return 代码1Base64;
    }
}

function 构建代码1内部合并源URL(hostName, fakeUserID, originalUrl, 运营商 = '') {
    const internal = new URL(`https://${hostName}/${fakeUserID}/merge-code2`);

    if (originalUrl) {
        const src = originalUrl instanceof URL ? originalUrl : new URL(originalUrl);
        for (const [key, value] of src.searchParams.entries()) {
            if (['clash', 'singbox', 'sb', 'loon', 'b64', 'base64', 'code2isp'].includes(key.toLowerCase())) continue;
            internal.searchParams.append(key, value);
        }
    }

    const 规范运营商 = 规范化代码2运营商(运营商);
    if (规范运营商) internal.searchParams.set('code2isp', 规范运营商);
    return internal.toString();
}
// ===== 代码2订阅合并：END =====


async function 生成配置信息(userID, hostName, sub, UA, 请求CF反代IP, _url, fakeUserID, fakeHostName, env, timeInfo = { valid: true, message: '' }, requestContext = null, 强制代码2运营商 = '') {
    const 代码2已启用 = !!获取代码2订阅地址(env);
    const 代码2运营商 = 代码2已启用 ? (规范化代码2运营商(强制代码2运营商) || 识别代码2订阅运营商(requestContext, _url)) : '';

    if (sub) {
        const match = sub.match(/^(?:https?:\/\/)?([^\/]+)/);
        if (match) {
            sub = match[1];
        }
        const subs = 整理(sub);
        if (subs.length > 1) sub = subs[0];
    } else {
        if (env.KV) {
            await 迁移地址列表(env);
            const 优选地址列表 = await env.KV.get('ADD.txt');
            if (优选地址列表) {
                const 优选地址数组 = 整理(优选地址列表);
                const 分类地址 = {
                    接口地址: new Set(),
                    链接地址: new Set(),
                    优选地址: new Set()
                };

                for (const 元素 of 优选地址数组) {
                    if (元素.startsWith('https://')) {
                        分类地址.接口地址.add(元素);
                    } else if (元素.includes('://')) {
                        分类地址.链接地址.add(元素);
                    } else {
                        分类地址.优选地址.add(元素);
                    }
                }

                addressesapi = [...分类地址.接口地址];
                link = [...分类地址.链接地址];
                addresses = [...分类地址.优选地址];
            }
        }

        if ((addresses.length + addressesapi.length + addressesnotls.length + addressesnotlsapi.length + addressescsv.length) == 0) {
            // 定义 Cloudflare IP 范围的 CIDR 列表
            let cfips = ['104.16.0.0/13'];
            // 请求 Cloudflare CIDR 列表
            try {
                const response = await fetch('https://raw.githubusercontent.com/cmliu/cmliu/main/CF-CIDR.txt');
                if (response.ok) {
                    const data = await response.text();
                    cfips = 整理(data);
                }
            } catch (error) {
                console.log('获取 CF-CIDR 失败，使用默认值:', error);
            }

            // 生成符合给定 CIDR 范围的随机 IP 地址
            function generateRandomIPFromCIDR(cidr) {
                const [base, mask] = cidr.split('/');
                const baseIP = base.split('.').map(Number);
                const subnetMask = 32 - parseInt(mask, 10);
                const maxHosts = Math.pow(2, subnetMask) - 1;
                const randomHost = Math.floor(Math.random() * maxHosts);

                const randomIP = baseIP.map((octet, index) => {
                    if (index < 2) return octet;
                    if (index === 2) return (octet & (255 << (subnetMask - 8))) + ((randomHost >> 8) & 255);
                    return (octet & (255 << subnetMask)) + (randomHost & 255);
                });

                return randomIP.join('.');
            }
            addresses = addresses.concat('127.0.0.1:1234#CFnat');
            let counter = 1;
            if (hostName.includes("worker") || hostName.includes("notls")) {
                const randomPorts = httpPorts.concat('80');
                addressesnotls = addressesnotls.concat(
                    cfips.map(cidr => generateRandomIPFromCIDR(cidr) + ':' + randomPorts[Math.floor(Math.random() * randomPorts.length)] + '#CF随机节点' + String(counter++).padStart(2, '0'))
                );
            } else {
                const randomPorts = httpsPorts.concat('443');
                addresses = addresses.concat(
                    cfips.map(cidr => generateRandomIPFromCIDR(cidr) + ':' + randomPorts[Math.floor(Math.random() * randomPorts.length)] + '#CF随机节点' + String(counter++).padStart(2, '0'))
                );
            }
        }
    }

    const userAgent = UA.toLowerCase();
    let proxyhost = "";
    if (hostName.includes(".workers.dev")) {
        if (proxyhostsURL && (!proxyhosts || proxyhosts.length == 0)) {
            try {
                const response = await fetch(proxyhostsURL);

                if (!response.ok) {
                    console.error('获取地址时出错:', response.status, response.statusText);
                    return; // 如果有错误，直接返回
                }

                const text = await response.text();
                const lines = text.split('\n');
                // 过滤掉空行或只包含空白字符的行
                const nonEmptyLines = lines.filter(line => line.trim() !== '');

                proxyhosts = proxyhosts.concat(nonEmptyLines);
            } catch (error) {
                //console.error('获取地址时出错:', error);
            }
        }
        if (proxyhosts.length != 0) proxyhost = proxyhosts[Math.floor(Math.random() * proxyhosts.length)] + "/";
    }

    if (userAgent.includes('mozilla') && !subParams.some(_searchParams => _url.searchParams.has(_searchParams))) {
        const token = await 双重哈希(fakeUserID + UA);
        return config_Html(token, proxyhost, timeInfo);
    } else {
        if (typeof fetch != 'function') {
            return 'Error: fetch is not available in this environment.';
        }

        let newAddressesapi = [];
        let newAddressescsv = [];
        let newAddressesnotlsapi = [];
        let newAddressesnotlscsv = [];
        let includeNoTlsSources = false;

        // 如果是使用默认域名，则改成一个workers的域名，订阅器会加上代理
        if (hostName.includes(".workers.dev")) {
            noTLS = 'true';
            fakeHostName = `${fakeHostName}.workers.dev`;
            includeNoTlsSources = true;
        } else if (hostName.includes(".pages.dev")) {
            fakeHostName = `${fakeHostName}.pages.dev`;
        } else if (hostName.includes("worker") || hostName.includes("notls") || noTLS == 'true') {
            noTLS = 'true';
            fakeHostName = `notls${fakeHostName}.net`;
            includeNoTlsSources = true;
        } else {
            fakeHostName = `${fakeHostName}.xyz`
        }
        let url = `${subProtocol}://${sub}/sub?host=${fakeHostName}&uuid=${fakeUserID}&proxyip=${请求CF反代IP}&path=${encodeURIComponent(path)}&${atob('ZWRnZXR1bm5lbD1jbWxpdQ==')}`;
        const target = subscriptionTarget(userAgent, _url);
        const isBase64 = !target;

        if (!sub || sub == "") {
            if (hostName.includes('workers.dev')) {
                if (proxyhostsURL && (!proxyhosts || proxyhosts.length == 0)) {
                    try {
                        const response = await fetch(proxyhostsURL);

                        if (!response.ok) {
                            console.error('获取地址时出错:', response.status, response.statusText);
                            return; // 如果有错误，直接返回
                        }

                        const text = await response.text();
                        const lines = text.split('\n');
                        // 过滤掉空行或只包含空白字符的行
                        const nonEmptyLines = lines.filter(line => line.trim() !== '');

                        proxyhosts = proxyhosts.concat(nonEmptyLines);
                    } catch (error) {
                        console.error('获取地址时出错:', error);
                    }
                }
                // 使用Set对象去重
                proxyhosts = [...new Set(proxyhosts)];
            }

            url = `https://${hostName}/${fakeUserID + _url.search}`;
            if (hostName.includes("worker") || hostName.includes("notls") || noTLS == 'true') {
                if (_url.search) url += '&notls';
                else url += '?notls';
            }
        }

        if (target) {
            if (代码2已启用) url = 构建代码1内部合并源URL(hostName, fakeUserID, _url, 代码2运营商);
            url = `${subProtocol}://${subConverter}/sub?target=${target}&url=${encodeURIComponent(url)}&insert=false&config=${encodeURIComponent(subConfig)}&emoji=${subEmoji}&list=false&tfo=false&scv=${SCV}&fdn=false&sort=false&new_name=true`;
        }

        try {
            let content;
            if ((!sub || sub == "") && isBase64 == true) {
                // 仅在实际生成源节点列表时加载地址，转换器回读源时不再重复预取。
                if (includeNoTlsSources) {
                    newAddressesnotlsapi = await 整理优选列表(addressesnotlsapi);
                    newAddressesnotlscsv = await 整理测速结果('FALSE');
                }
                newAddressesapi = await 整理优选列表(addressesapi);
                newAddressescsv = await 整理测速结果('TRUE');
                content = await 生成本地订阅(fakeHostName, fakeUserID, noTLS, newAddressesapi, newAddressescsv, newAddressesnotlsapi, newAddressesnotlscsv);
            } else {
                const response = await fetch(url, {
                    headers: {
                        'User-Agent': atob('djJyYXlOL2VkZ2V0dW5uZWwgKGh0dHBzOi8vZ2l0aHViLmNvbS9jbWxpdS9lZGdldHVubmVsKQ==')
                    }
                });
                content = await response.text();
            }

            if (isBase64 && 代码2已启用) {
                content = await 合并代码2到Base64(content, env, requestContext, _url, 代码2运营商, {
                    uuid: fakeUserID,
                    host: fakeHostName,
                    path,
                    allowInsecure
                });
            }

            if (_url.pathname == `/${fakeUserID}`) return content;

            const tuned = withoutPeriodicTests(content, target, env, !env.SUBCONFIG);
            return 恢复伪装信息(tuned, userID, hostName, fakeUserID, fakeHostName, isBase64);

        } catch (error) {
            console.error('Error fetching content:', error);
            return `Error fetching content: ${error.message}`;
        }
    }
}

function config_Html(token = "test", proxyhost = "", timeInfo = { valid: true, message: '' }) {
    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title id="pageTitle">配置页面</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-color: #f4f7f9;
            --header-bg: #ffffff;
            --card-bg: #ffffff;
            --primary-color: #4a90e2;
            --primary-hover: #357abd;
            --secondary-color: #50e3c2;
            --text-color: #333333;
            --text-light: #666666;
            --border-color: #e0e6ed;
            --shadow-color: rgba(0, 0, 0, 0.08);
            --font-family: 'Noto Sans SC', sans-serif;
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: var(--font-family);
            background-color: var(--bg-color);
            color: var(--text-color);
            line-height: 1.7;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 24px;
        }

        .header {
            position: relative;
            text-align: center;
            margin-bottom: 32px;
            padding: 32px;
            background-color: var(--header-bg);
            border-radius: 16px;
            box-shadow: 0 4px 12px var(--shadow-color);
        }

        .header h1 {
            font-size: 2.5rem;
            font-weight: 700;
            color: var(--primary-color);
            margin-bottom: 8px;
        }

        .social-links {
            position: absolute;
            top: 50%;
            right: 32px;
            transform: translateY(-50%);
            display: flex;
            gap: 16px;
            align-items: center;
        }

        .social-link {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background-color: #f8f9fa;
            border: 1px solid var(--border-color);
            transition: all 0.3s ease;
            text-decoration: none;
            color: var(--text-color);
        }

        .social-link:hover {
            background-color: var(--primary-color);
            border-color: var(--primary-color);
            color: white;
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(74, 144, 226, 0.3);
        }

        .social-link svg {
            width: 22px;
            height: 22px;
            transition: all 0.3s ease;
        }

        .header p {
            font-size: 1.1rem;
            color: var(--text-light);
        }

        .client-links-panel {
            margin: 18px auto 0;
            max-width: 820px;
            padding: 16px;
            background: linear-gradient(135deg, #f8fbff, #ffffff);
            border: 1px solid var(--border-color);
            border-radius: 16px;
            box-shadow: 0 4px 12px rgba(74, 144, 226, 0.08);
        }

        .client-links-title {
            font-size: 0.95rem;
            font-weight: 700;
            color: var(--text-light);
            margin-bottom: 12px;
            text-align: center;
        }

        .client-links-grid {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 10px;
        }

        .client-link-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 44px;
            padding: 10px 12px;
            border-radius: 12px;
            background: var(--primary-color);
            color: #fff;
            text-decoration: none;
            font-weight: 700;
            font-size: 0.92rem;
            line-height: 1.25;
            box-shadow: 0 4px 12px rgba(74, 144, 226, 0.18);
            transition: all 0.2s ease;
            text-align: center;
        }

        .client-link-btn:hover {
            background: var(--primary-hover);
            transform: translateY(-2px);
            box-shadow: 0 6px 16px rgba(74, 144, 226, 0.25);
        }

        .client-link-btn.download {
            background: #f6821f;
            box-shadow: 0 4px 12px rgba(246, 130, 31, 0.18);
        }

        .client-link-btn.download:hover {
            background: #e66f10;
            box-shadow: 0 6px 16px rgba(246, 130, 31, 0.25);
        }

        .client-links-loading,
        .client-links-empty {
            grid-column: 1 / -1;
            color: var(--text-light);
            font-size: 0.92rem;
            text-align: center;
            padding: 8px 0;
        }

        .loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 60vh;
            color: var(--text-light);
        }

        .spinner {
            width: 40px;
            height: 40px;
            border: 4px solid rgba(0, 0, 0, 0.1);
            border-top-color: var(--primary-color);
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 16px;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        .content {
            display: none;
            grid-template-columns: 1fr;
            gap: 32px;
        }

        .section {
            background: var(--card-bg);
            border-radius: 16px;
            box-shadow: 0 4px 12px var(--shadow-color);
            overflow: hidden;
        }

        .section-header {
            padding: 20px 24px;
            font-size: 1.25rem;
            font-weight: 700;
            border-bottom: 1px solid var(--border-color);
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .section-title {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .advanced-settings-btn {
            background: var(--primary-color);
            color: white;
            border: none;
            border-radius: 8px;
            padding: 8px 16px;
            font-size: 0.9rem;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.3s ease;
            white-space: nowrap;
        }

        .advanced-settings-btn:hover {
            background: var(--primary-hover);
            transform: translateY(-2px);
        }

        .section-content {
            padding: 24px;
        }

        .subscription-grid {
            display: flex;
            flex-direction: column;
            gap: 16px;
        }

        .subscription-card {
            background: #fcfdff;
            border: 1px solid var(--border-color);
            border-radius: 12px;
            padding: 20px;
            transition: all 0.3s ease;
        }

        .subscription-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 16px var(--shadow-color);
        }

        .subscription-card h4 {
            color: var(--primary-color);
            margin-bottom: 12px;
            font-size: 1.1rem;
            font-weight: 700;
        }

        .subscription-link {
            background: #f4f7f9;
            border: 1px solid #e0e6ed;
            border-radius: 8px;
            padding: 12px;
            font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
            font-size: 0.9rem;
            margin-bottom: 16px;
            word-break: break-all;
            cursor: pointer;
            color: #333;
        }

        .button-group {
            display: flex;
            gap: 12px;
        }

        .show-more-btn {
            margin-top: 16px;
            padding: 12px 24px;
            background: var(--primary-color);
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-size: 1rem;
            font-weight: 500;
            transition: all 0.3s ease;
        }

        .show-more-btn:hover {
            background: var(--primary-hover);
            transform: translateY(-2px);
        }

        .additional-subscriptions {
            display: none;
            margin-top: 16px;
        }

        .additional-subscriptions.show {
            display: block;
        }

        .qr-modal {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            z-index: 10000;
            justify-content: center;
            align-items: center;
        }

        .qr-modal.show {
            display: flex;
        }

        .qr-modal-content {
            background: white;
            border-radius: 16px;
            padding: 32px;
            text-align: center;
            position: relative;
            max-width: 90%;
            max-height: 90%;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }

        .qr-close-btn {
            position: absolute;
            top: 16px;
            right: 16px;
            background: #f0f0f0;
            border: none;
            border-radius: 50%;
            width: 32px;
            height: 32px;
            cursor: pointer;
            font-size: 18px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
        }

        .qr-close-btn:hover {
            background: #e0e0e0;
            transform: scale(1.1);
        }

        .modal {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            z-index: 10001;
            justify-content: center;
            align-items: center;
        }

        .modal.show {
            display: flex;
        }

        .modal-content {
            background: white;
            border-radius: 16px;
            width: 90%;
            max-width: 600px;
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }

        .modal-header {
            padding: 24px 24px 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid var(--border-color);
            margin-bottom: 24px;
        }

        .modal-header h3 {
            margin: 0;
            color: var(--primary-color);
            font-size: 1.4rem;
            font-weight: 700;
        }

        .modal-close-btn {
            background: #f0f0f0;
            border: none;
            border-radius: 50%;
            width: 32px;
            height: 32px;
            cursor: pointer;
            font-size: 18px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
        }

        .modal-close-btn:hover {
            background: #e0e0e0;
            transform: scale(1.1);
        }

        .modal-body {
            padding: 0 24px 24px;
        }

        .setting-item {
            margin-bottom: 20px;
        }

        .setting-label {
            display: flex;
            align-items: center;
            cursor: pointer;
            font-weight: 500;
            color: var(--text-color);
            margin-bottom: 8px;
            position: relative;
            padding-left: 32px;
        }

        .setting-label input[type="checkbox"] {
            position: absolute;
            opacity: 0;
            cursor: pointer;
            left: 0;
        }

        .checkmark {
            position: absolute;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            height: 20px;
            width: 20px;
            background-color: #f0f0f0;
            border: 2px solid var(--border-color);
            border-radius: 4px;
            transition: all 0.3s ease;
        }

        .setting-label input:checked ~ .checkmark {
            background-color: var(--primary-color);
            border-color: var(--primary-color);
        }

        .setting-label input:checked ~ .checkmark:after {
            content: "";
            position: absolute;
            display: block;
            left: 6px;
            top: 2px;
            width: 6px;
            height: 10px;
            border: solid white;
            border-width: 0 2px 2px 0;
            transform: rotate(45deg);
        }

        .setting-input {
            width: 100%;
            padding: 12px 16px;
            border: 2px solid var(--border-color);
            border-radius: 8px;
            font-size: 1rem;
            transition: all 0.3s ease;
            font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
        }

        .setting-input:focus {
            outline: none;
            border-color: var(--primary-color);
            box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.1);
        }

        .setting-input:disabled {
            background-color: #f8f9fa;
            color: #6c757d;
            cursor: not-allowed;
        }

        .global-proxy-option {
            margin-top: 8px;
            margin-left: 32px;
        }

        .global-label {
            font-size: 0.9rem;
            color: var(--text-light);
            margin-bottom: 0;
        }

        .setting-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 8px;
        }

        .inline-global {
            font-size: 0.8rem;
            padding-left: 24px;
            color: var(--text-light);
            margin-bottom: 0;
            margin-left: auto;
        }

        .inline-global .checkmark {
            height: 16px;
            width: 16px;
        }

        .inline-global input:checked ~ .checkmark:after {
            left: 5px;
            top: 1px;
            width: 4px;
            height: 8px;
        }

        .modal-footer {
            padding: 24px;
            border-top: 1px solid var(--border-color);
            display: flex;
            justify-content: flex-end;
            gap: 12px;
        }

        .modal-btn {
            padding: 12px 24px;
            border: none;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.3s ease;
            min-width: 100px;
        }

        .modal-btn-primary {
            background: var(--primary-color);
            color: white;
        }

        .modal-btn-primary:hover {
            background: var(--primary-hover);
            transform: translateY(-2px);
        }

        .modal-btn-secondary {
            background: #f8f9fa;
            color: var(--text-color);
            border: 1px solid var(--border-color);
        }

        .modal-btn-secondary:hover {
            background: #e9ecef;
            transform: translateY(-2px);
        }

        .qr-title {
            margin-bottom: 16px;
            font-size: 1.2rem;
            font-weight: 700;
            color: var(--primary-color);
        }

        .config-grid {
            display: flex;
            flex-direction: column;
            gap: 16px;
        }

        .footer {
            text-align: center;
            padding: 20px;
            margin-top: 32px;
            color: var(--text-light);
            font-size: 0.85rem;
            border-top: 1px solid var(--border-color);
        }

        .btn {
            padding: 10px 16px;
            border: none;
            border-radius: 8px;
            font-size: 0.9rem;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.3s ease;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .btn-primary {
            background-color: var(--primary-color);
            color: white;
        }

        .btn-primary:hover {
            background-color: var(--primary-hover);
            transform: translateY(-2px);
        }

        .btn-secondary {
            background-color: var(--secondary-color);
            color: white;
        }
        
        .btn-secondary:hover {
            background-color: #38cba9;
            transform: translateY(-2px);
        }

        /* 新增：小火煎按钮样式 */
        .btn-shadowrocket {
            background-color: #ff9800;
            color: white;
        }
        .btn-shadowrocket:hover {
            background-color: #f57c00;
            transform: translateY(-2px);
        }

        .details-section details {
            border-bottom: 1px solid var(--border-color);
        }
        .details-section details:last-child {
            border-bottom: none;
        }

        .details-section summary {
            padding: 20px 24px;
            font-size: 1.1rem;
            font-weight: 500;
            cursor: pointer;
            list-style: none;
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: relative;
        }
        
        .summary-content {
            display: flex;
            flex-direction: column;
            gap: 4px;
            flex: 1;
        }
        
        .summary-title {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .summary-subtitle {
            font-size: 0.75rem;
            font-weight: 400;
            color: var(--text-light);
        }
        
        .summary-actions {
            display: flex;
            gap: 8px;
            align-items: center;
            margin-right: 20px;
        }
        
        .summary-btn {
            padding: 6px 12px;
            border: none;
            border-radius: 6px;
            font-size: 0.8rem;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.3s ease;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 4px;
        }
        
        .summary-btn.enabled {
            background-color: var(--primary-color);
            color: white;
        }
        
        .summary-btn.enabled:hover {
            background-color: var(--primary-hover);
            transform: translateY(-1px);
        }
        
        .summary-btn.disabled {
            background: #e0e0e0;
            color: #9e9e9e;
            cursor: not-allowed;
        }
        
        .details-section summary::-webkit-details-marker {
            display: none;
        }
        .details-section summary::after {
            content: '▼';
            font-size: 0.8em;
            transition: transform 0.2s;
            position: absolute;
            right: 24px;
        }
        .details-section details[open] summary::after {
            transform: rotate(180deg);
        }

        .details-content {
            padding: 0 24px 24px;
            background-color: #fcfdff;
        }

        .config-card {
            background: #f8f9fa;
            border-radius: 8px;
            padding: 16px;
            border-left: 4px solid var(--primary-color);
        }

        .config-label {
            font-weight: 500;
            color: var(--text-light);
            margin-bottom: 4px;
            font-size: 0.85rem;
        }

        .config-value {
            font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
            word-break: break-all;
            font-size: 0.9rem;
            font-weight: 600;
            color: var(--text-color);
        }

        .action-buttons {
            display: flex;
            gap: 16px;
            justify-content: center;
            margin-top: 24px;
        }

        .action-btn {
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 700;
        }

        .action-btn.enabled {
            background-color: var(--primary-color);
            color: white;
        }
        .action-btn.enabled:hover {
            background-color: var(--primary-hover);
            transform: translateY(-2px);
        }

        .action-btn.disabled {
            background: #e0e0e0;
            color: #9e9e9e;
            cursor: not-allowed;
        }

        .link-card {
            background: #f8f9fa;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 16px;
            border-left: 4px solid var(--secondary-color);
        }
        .link-card:last-child {
            margin-bottom: 0;
        }

        .link-label {
            font-weight: 700;
            color: #2a8a73;
            margin-bottom: 8px;
            font-size: 1.1rem;
        }

        .link-content {
            font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
            font-size: 0.9rem;
            background: #f0f4f8;
            padding: 12px;
            border-radius: 8px;
            word-break: break-all;
            cursor: pointer;
        }

        @media (max-width: 768px) {
            .container {
                padding: 16px;
            }
            .header {
                padding: 24px 16px;
            }
            .header h1 {
                font-size: 2rem;
            }
            .social-links {
                top: 50%;
                right: 16px;
                transform: translateY(-50%);
                gap: 12px;
            }
            .social-link {
                width: 36px;
                height: 36px;
            }
            .social-link svg {
                width: 18px;
                height: 18px;
            }
        }
    
        @media (max-width: 768px) {
            .client-links-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
            .client-link-btn {
                font-size: 0.88rem;
                min-height: 42px;
            }
        }

        @media (max-width: 460px) {
            .client-links-grid {
                grid-template-columns: 1fr;
            }
        }
</style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="social-links">
               <!-- <a href="${atob("aHR0cHM6Ly9naXRodWIuY29tL2NtbGl1L2VkZ2V0dW5uZWw=")}" target="_blank" class="social-link" title="GitHub">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
                        <path fill="currentColor" fill-rule="evenodd" d="M7.976 0A7.977 7.977 0 0 0 0 7.976c0 3.522 2.3 6.507 5.431 7.584c.392.049.538-.196.538-.392v-1.37c-2.201.49-2.69-1.076-2.69-1.076c-.343-.93-.881-1.175-.881-1.175c-.734-.489.048-.489.048-.489c.783.049 1.224.832 1.224.832c.734 1.223 1.859.88 2.3.685c.048-.538.293-.88.489-1.076c-1.762-.196-3.621-.881-3.621-3.964c0-.88.293-1.566.832-2.153c-.05-.147-.343-.978.098-2.055c0 0 .685-.196 2.201.832c.636-.196 1.322-.245 2.007-.245s1.37.098 2.006.245c1.517-1.027 2.202-.832 2.202-.832c.44 1.077.146 1.908.097 2.104a3.16 3.16 0 0 1 .832 2.153c0 3.083-1.86 3.719-3.62 3.915c.293.244.538.733.538 1.467v2.202c0 .196.146.44.538.392A7.98 7.98 0 0 0 16 7.976C15.951 3.572 12.38 0 7.976 0" clip-rule="evenodd"/>
                    </svg>
                </a>
                <a href="${atob("aHR0cHM6Ly90Lm1lL0NNTGl1c3Nzcw==")}" target="_blank" class="social-link" title="Telegram">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
                        <defs>
                            <linearGradient id="telegramGradient" x1="50%" x2="50%" y1="0%" y2="100%">
                                <stop offset="0%" stop-color="#2AABEE"/>
                                <stop offset="100%" stop-color="#229ED9"/>
                            </linearGradient>
                        </defs>
                        <path fill="url(#telegramGradient)" d="M128 0C94.06 0 61.48 13.494 37.5 37.49A128.04 128.04 0 0 0 0 128c0 33.934 13.5 66.514 37.5 90.51C61.48 242.506 94.06 256 128 256s66.52-13.494 90.5-37.49c24-23.996 37.5-56.576 37.5-90.51s-13.5-66.514-37.5-90.51C194.52 13.494 161.94 0 128 0"/>
                        <path fill="#FFF" d="M57.94 126.648q55.98-24.384 74.64-32.152c35.56-14.786 42.94-17.354 47.76-17.441c1.06-.017 3.42.245 4.96 1.49c1.28 1.05 1.64 2.47 1.82 3.467c.16.996.38 3.266.2 5.038c-1.92 20.24-10.26 69.356-14.5 92.026c-1.78 9.592-5.32 12.808-8.74 13.122c-7.44.684-13.08-4.912-20.28-9.63c-11.26-7.386-17.62-11.982-28.56-19.188c-12.64-8.328-4.44-12.906 2.76-20.386c1.88-1.958 34.64-31.748 35.26-34.45c.08-.338.16-1.598-.6-2.262c-.74-.666-1.84-.438-2.64-.258c-1.14.256-19.12 12.152-54 35.686c-5.1 3.508-9.72 5.218-13.88 5.128c-4.56-.098-13.36-2.584-19.9-4.708c-8-2.606-14.38-3.984-13.82-8.41c.28-2.304 3.46-4.662 9.52-7.072"/>
                    </svg>
                </a>-->
            </div>
            <h1 id="pageHeader">🚀配置中心</h1>
            <div class="client-links-panel" id="clientLinksPanel">
                <div class="client-links-title">软件下载 / 使用教程</div>
                <div class="client-links-grid" id="clientLinksGrid">
                    <div class="client-links-loading">正在加载下载按钮...</div>
                </div>
            </div>
        </div>
        
        ${!timeInfo.valid ? `
        <div style="background-color: #ffebee; border: 2px solid #f44336; border-radius: 8px; padding: 15px; margin: 15px 0; color: #c62828; text-align: center; font-weight: bold;">
            ⚠️ ${timeInfo.message}
        </div>
        ` : timeInfo.message ? `
        <div style="background-color: #e8f5e8; border: 2px solid #4CAF50; border-radius: 8px; padding: 10px; margin: 10px 0; color: #2e7d32; text-align: center;">
            ℹ️ ${timeInfo.message}
        </div>
        ` : ''}

        <div id="loading" class="loading">
            <div class="spinner"></div>
            <p>正在加载配置信息...</p>
        </div>

        <div id="content" class="content">
            <!-- 订阅链接 -->
            <div class="section">
                <div class="section-header">
                    <div class="section-title">
                        <span>📋</span>
                        <span>订阅链接</span>
                    </div>
                    <!-- <button class="advanced-settings-btn" onclick="openAdvancedSettings()">⚙️ 自定义订阅设置</button>-->
                </div>
                <div class="section-content">
                    <div class="subscription-grid" id="subscriptionLinks"></div>
                </div>
            </div>

            <!-- 详细配置 -->
            <div class="section details-section">
              <!-- <details>
                    <summary>
                        <div class="summary-content">
                            <div class="summary-title">📡 优选订阅配置</div>
                            <div class="summary-subtitle" id="kvStatus"></div>
                        </div>
                        <div class="summary-actions">
                            <a id="bestipBtn" class="summary-btn disabled">⚡ 在线优选IP</a>
                            <a id="editBtn" class="summary-btn disabled">📝 编辑优选列表</a>
                        </div>
                    </summary>
                    <div class="details-content">
                        <div class="config-grid" id="subInfo"></div>
                    </div>
                </details>-->
                <!--<details>
                    <summary>🔄 订阅转换配置</summary>
                    <div class="details-content">
                        <div class="config-grid" id="converterInfo"></div>
                    </div>
                </details>-->
               <!-- <details>
                    <summary>🌐 ProxyIP配置</summary>
                    <div class="details-content">
                        <div class="config-grid" id="proxyInfo"></div>
                    </div>
                </details>-->
              <!-- <details>
                    <summary>⚙️ 详细配置信息</summary>
                    <div class="details-content">
                        <div class="config-grid" id="configInfo"></div>
                    </div>
                </details>-->
                <details>
                    <summary>🔗 节点链接</summary>
                    <div class="details-content" id="linkInfo"></div>
                </details>
            
                <details>
                    <summary>💡 实用技巧</summary>
                    <div class="details-content" id="tipsContent">
                        <p><strong>1. PassWall/PassWall2:</strong> 订阅编辑的 <strong>用户代理(User-Agent)</strong> 设置为 <strong>PassWall</strong> 即可。</p>
                        <p><strong>2. SSR+ 路由插件:</strong> 推荐使用 <strong>Base64订阅地址</strong> 进行订阅。</p>
                    </div>
                </details>
            </div>
        </div>
    </div>

    <!-- 页脚 -->
    <div class="footer">
        <p id="userAgent"></p>
    </div>

    <!-- QR码弹窗 -->
    <div id="qrModal" class="qr-modal">
        <div class="qr-modal-content">
            <button class="qr-close-btn" onclick="closeQRModal()">×</button>
            <div class="qr-title" id="qrTitle">二维码</div>
            <div id="qrCode"></div>
        </div>
    </div>

    <!-- 高级设置弹窗 -->
    <div id="advancedModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3>⚙️ 自定义订阅设置</h3>
                <button class="modal-close-btn" onclick="closeAdvancedSettings()">×</button>
            </div>
            <div class="modal-body">
                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="subEnabled" onchange="updateSettings()">
                        <span class="checkmark"></span>
                        🚀 优选订阅生成器
                    </label>
                    <input type="text" id="subInput" placeholder="sub.google.com" class="setting-input">
                </div>
                
                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="proxyipEnabled" onchange="updateProxySettings('proxyip')">
                        <span class="checkmark"></span>
                        🌐 PROXYIP
                    </label>
                    <input type="text" id="proxyipInput" placeholder="proxyip.cmliussss.net:443" class="setting-input">
                </div>
                
                <div class="setting-item">
                    <div class="setting-row">
                        <label class="setting-label">
                            <input type="checkbox" id="socks5Enabled" onchange="updateProxySettings('socks5')">
                            <span class="checkmark"></span>
                            🔒 SOCKS5
                        </label>
                        <label class="setting-label global-label inline-global">
                            <input type="checkbox" id="socks5GlobalEnabled" onchange="updateGlobalSettings('socks5')">
                            <span class="checkmark"></span>
                            全局代理
                        </label>
                    </div>
                    <input type="text" id="socks5Input" placeholder="user:password@127.0.0.1:1080" class="setting-input">
                </div>
                
                <div class="setting-item">
                    <div class="setting-row">
                        <label class="setting-label">
                            <input type="checkbox" id="httpEnabled" onchange="updateProxySettings('http')">
                            <span class="checkmark"></span>
                            🌍 HTTP
                        </label>
                        <label class="setting-label global-label inline-global">
                            <input type="checkbox" id="httpGlobalEnabled" onchange="updateGlobalSettings('http')">
                            <span class="checkmark"></span>
                            全局代理
                        </label>
                    </div>
                    <input type="text" id="httpInput" placeholder="34.87.109.175:9443" class="setting-input">
                </div>
            </div>
            <div class="modal-footer">
                <button class="modal-btn modal-btn-secondary" onclick="closeAdvancedSettings()">返回</button>
                <button class="modal-btn modal-btn-primary" onclick="saveAdvancedSettings()">保存</button>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/@keeex/qrcodejs-kx@1.0.2/qrcode.min.js"></script>
    <script>
        let configData = null;
        const CLIENT_LINKS_API = 'https://dh.junkamf.com/api/client-links';

        document.addEventListener('DOMContentLoaded', function() {
            loadClientLinks();
            loadConfig();
        });

        async function loadClientLinks() {
            const grid = document.getElementById('clientLinksGrid');
            if (!grid) return;

            try {
                const response = await fetch(CLIENT_LINKS_API + '?t=' + Date.now(), {
                    method: 'GET',
                    cache: 'no-store'
                });
                if (!response.ok) {
                    throw new Error('HTTP ' + response.status);
                }
                const data = await response.json();
                renderClientLinks((data && data.links) ? data.links : {});
            } catch (error) {
                console.error('加载下载按钮失败:', error);
                renderClientLinks({});
            }
        }

        function renderClientLinks(links) {
            const grid = document.getElementById('clientLinksGrid');
            if (!grid) return;

            const items = [
                { key: 'shadowrocketDownload', label: '🚀 小火箭下载', type: 'download' },
                { key: 'androidDownload', label: '🤖 安卓下载包', type: 'download' },
                { key: 'windowsDownload', label: '💻 WIN安装包', type: 'download' },
                { key: 'macDownload', label: '🖥️ Mac安装包', type: 'download' },
                 { key: 'appleTutorial', label: '🍎 小火煎使用教程', type: 'tutorial' },
                { key: 'androidTutorial', label: '📘 安卓使用教程', type: 'tutorial' },
                { key: 'windowsTutorial', label: '📘 电脑使用教程', type: 'tutorial' },
                { key: 'macTutorial', label: '📘 Mac使用教程', type: 'tutorial' }
            ];

            grid.innerHTML = '';
            let count = 0;

            items.forEach(function(item) {
                const href = String((links && links[item.key]) || '').trim();
                if (!href) return;

                const a = document.createElement('a');
                a.className = 'client-link-btn' + (item.type === 'download' ? ' download' : '');
                a.href = href;
                a.target = '_blank';
                a.rel = 'noopener';
                a.textContent = item.label;
                grid.appendChild(a);
                count++;
            });

            if (count === 0) {
                const empty = document.createElement('div');
                empty.className = 'client-links-empty';
                empty.textContent = '下载/教程按钮还没有配置，请联系管理员';
                grid.appendChild(empty);
            }
        }

        async function loadConfig() {
            try {
                const response = await fetch(window.location.pathname + '/config.json?token=${token}&t=' + Date.now());
                if (!response.ok) {
                    throw new Error('HTTP error! status: ' + response.status);
                }
                
                configData = await response.json();
                
                document.getElementById('loading').style.display = 'none';
                document.getElementById('content').style.display = 'grid';
                
                renderSubscriptionLinks();
                renderLinkInfo();
                renderConfigInfo();
                renderConverterInfo();
                renderProxyInfo();
                renderSubInfo();
                updateActionButtons();
                updatePageTitles();
                updateKVStatus();
                
                // 在页脚显示User-Agent
                document.getElementById('userAgent').textContent = 'User-Agent: ' + configData.UA;
                
            } catch (error) {
                console.error('加载配置失败:', error);
                document.getElementById('loading').innerHTML = '<p style="color: red;">❌ 加载配置失败，请刷新页面重试</p>';
            }
        }

        function renderSubscriptionLinks() {
    const container = document.getElementById('subscriptionLinks');
    const host = configData.config.HOST;
    const uuid = configData.config.KEY.DynamicUUID ? configData.config.KEY.TOKEN : configData.config.KEY.UUID;
    
    const subscriptions = [
        { name: '小火煎订阅', suffix: '?sub', primary: true },
        { name: 'Base64订阅', suffix: '?b64', primary: false },
        { name: 'Clash订阅', suffix: '?clash', primary: false },
        { name: 'SingBox订阅', suffix: '?sb', primary: false },
        { name: 'Loon订阅', suffix: '?loon', primary: false }
    ];

    container.innerHTML = '';
    
    // 创建主要订阅（自适应订阅）- 保留所有三个按钮
    const primarySub = subscriptions.find(sub => sub.primary);
    const primaryUrl = buildSubscriptionUrl(host, uuid, primarySub.suffix);
    const primaryCard = document.createElement('div');
    primaryCard.className = 'subscription-card';
    primaryCard.innerHTML = 
        '<h4>' + primarySub.name + '</h4>' +
        '<div class="subscription-link">' + primaryUrl + '</div>' +
        '<div class="button-group">' +
            '<button class="btn btn-primary">📋 复制</button>' +
            '<button class="btn btn-secondary">📱 二维码</button>' +
            '<button class="btn btn-shadowrocket">🚀 配置到小火煎</button>' +   // 主卡片保留
        '</div>';
    
    const primaryLinkDiv = primaryCard.querySelector('.subscription-link');
    primaryLinkDiv.addEventListener('click', () => copyText(primaryUrl));
    const primaryCopyBtn = primaryCard.querySelector('.btn-primary');
    primaryCopyBtn.addEventListener('click', () => copyText(primaryUrl));
    const primaryQrBtn = primaryCard.querySelector('.btn-secondary');
    primaryQrBtn.addEventListener('click', () => showQRModal(primaryUrl, primarySub.name));
    const primaryShadowBtn = primaryCard.querySelector('.btn-shadowrocket');
    primaryShadowBtn.addEventListener('click', () => openShadowrocket(primaryUrl));
    
    container.appendChild(primaryCard);
    
    // 创建"显示更多"按钮
    const showMoreBtn = document.createElement('button');
    showMoreBtn.className = 'show-more-btn';
    showMoreBtn.textContent = '📋 更多订阅格式';
    showMoreBtn.addEventListener('click', toggleAdditionalSubscriptions);
    container.appendChild(showMoreBtn);
    
    // 创建额外订阅容器
    const additionalContainer = document.createElement('div');
    additionalContainer.className = 'additional-subscriptions';
    additionalContainer.id = 'additionalSubscriptions';
    
    subscriptions.filter(sub => !sub.primary).forEach((sub, index) => {
        const url = buildSubscriptionUrl(host, uuid, sub.suffix);
        
        const card = document.createElement('div');
        card.className = 'subscription-card';
        // 额外卡片只保留复制和二维码两个按钮，移除小火煎按钮
        card.innerHTML = 
            '<h4>' + sub.name + '</h4>' +
            '<div class="subscription-link">' + url + '</div>' +
            '<div class="button-group">' +
                '<button class="btn btn-primary">📋 复制</button>' +
                '<button class="btn btn-secondary">📱 二维码</button>' +
            '</div>';
        
        const linkDiv = card.querySelector('.subscription-link');
        linkDiv.addEventListener('click', () => copyText(url));
        
        const copyBtn = card.querySelector('.btn-primary');
        copyBtn.addEventListener('click', () => copyText(url));
        
        const qrBtn = card.querySelector('.btn-secondary');
        qrBtn.addEventListener('click', () => showQRModal(url, sub.name));
        
        additionalContainer.appendChild(card);
    });
    
    container.appendChild(additionalContainer);
}
        function buildSubscriptionUrl(host, uuid, suffix) {
            let baseUrl = 'https://${proxyhost}' + host + '/' + uuid + suffix;
            
            // 获取保存的设置
            const settings = getAdvancedSettings();
            const params = [];
            
            // 处理订阅生成器参数
            if (settings.subEnabled && settings.subValue) {
                if (suffix === '?sub') {
                    // 对于 ?sub 后缀，直接替换为 ?sub=value
                    baseUrl = 'https://${proxyhost}' + host + '/' + uuid + '?sub=' + encodeURIComponent(settings.subValue);
                } else {
                    // 对于其他后缀，添加 sub 参数
                    params.push('sub=' + encodeURIComponent(settings.subValue));
                }
            }
            
            // 处理代理参数（互斥）
            if (settings.proxyipEnabled && settings.proxyipValue) {
                params.push('proxyip=' + encodeURIComponent(settings.proxyipValue));
            } else if (settings.socks5Enabled && settings.socks5Value) {
                params.push('socks5=' + encodeURIComponent(settings.socks5Value));
                // 添加全局代理参数
                if (settings.socks5GlobalEnabled) {
                    params.push('globalproxy');
                }
            } else if (settings.httpEnabled && settings.httpValue) {
                params.push('http=' + encodeURIComponent(settings.httpValue));
                // 添加全局代理参数
                if (settings.httpGlobalEnabled) {
                    params.push('globalproxy');
                }
            }
            
            if (params.length > 0) {
                const separator = baseUrl.includes('?') ? '&' : '?';
                return baseUrl + separator + params.join('&');
            }
            
            return baseUrl;
        }

        function toggleAdditionalSubscriptions() {
            const additionalContainer = document.getElementById('additionalSubscriptions');
            const showMoreBtn = document.querySelector('.show-more-btn');
            
            if (additionalContainer.classList.contains('show')) {
                additionalContainer.classList.remove('show');
                showMoreBtn.textContent = '📋 更多订阅格式';
            } else {
                additionalContainer.classList.add('show');
                showMoreBtn.textContent = '📋 收起订阅格式';
            }
        }

        function showQRModal(text, title) {
            const modal = document.getElementById('qrModal');
            const qrTitle = document.getElementById('qrTitle');
            const qrCode = document.getElementById('qrCode');
            
            qrTitle.textContent = title + ' - 二维码';
            qrCode.innerHTML = '';
            
            new QRCode(qrCode, {
                text: text,
                width: 200,
                height: 200,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.M
            });
            
            modal.classList.add('show');
        }

        function closeQRModal() {
            const modal = document.getElementById('qrModal');
            modal.classList.remove('show');
        }

        // 点击弹窗外部区域关闭弹窗
        document.addEventListener('click', function(event) {
            const modal = document.getElementById('qrModal');
            if (event.target === modal) {
                closeQRModal();
            }
        });

        function renderLinkInfo() {
            const container = document.getElementById('linkInfo');
            const v2Link = configData.link.v2;
            const clashLink = configData.link.clash;

            // 创建一个config-grid容器确保竖排版
            const gridContainer = document.createElement('div');
            gridContainer.className = 'config-grid';
            
            const v2Card = document.createElement('div');
            v2Card.className = 'link-card';
            v2Card.innerHTML = 
                '<div class="link-label">v2 链接</div>' +
                '<div class="link-content">' + v2Link + '</div>';
            
            const v2Content = v2Card.querySelector('.link-content');
            v2Content.addEventListener('click', () => copyText(v2Link));
            
            const clashCard = document.createElement('div');
            clashCard.className = 'link-card';
            clashCard.innerHTML = 
                '<div class="link-label">Clash 配置片段</div>' +
                '<div class="link-content">' + clashLink + '</div>';
            
            const clashContent = clashCard.querySelector('.link-content');
            clashContent.addEventListener('click', () => copyText(clashLink));
            
            gridContainer.appendChild(v2Card);
            gridContainer.appendChild(clashCard);
            
            container.innerHTML = '';
            container.appendChild(gridContainer);
        }

        function renderConfigInfo() {
            const container = document.getElementById('configInfo');
            const config = configData.config;
            
            let configItems = [];
            
            if (config.KEY.DynamicUUID) {
                // 动态UUID启用时显示所有配置
                configItems = [
                    { label: 'HOST', value: config.HOST },
                    { label: 'TOKEN', value: config.KEY.TOKEN || '未设置' },
                    { label: '动态UUID', value: '✅ 启用，有效时间：' + config.KEY.TIME + '天，更新时间：UTC+8 ' + config.KEY.UPTIME + '点更新' },
                    { label: 'UUID', value: config.KEY.UUID },
                    { label: 'FKID', value: config.KEY.fakeUserID },
                    { label: '跳过TLS验证', value: config.SCV === 'true' ? '✅ 启用' : '❌ 禁用' }
                ];
            } else {
                // 动态UUID未启用时只显示UUID和FKID
                configItems = [
                    { label: 'HOST', value: config.HOST },
                    { label: '动态UUID', value: '❌ 禁用' },
                    { label: 'UUID', value: config.KEY.UUID },
                    { label: 'FKID', value: config.KEY.fakeUserID },
                    { label: '跳过TLS验证', value: config.SCV === 'true' ? '✅ 启用' : '❌ 禁用' }
                ];
            }

            container.innerHTML = configItems.map(item => (
                '<div class="config-card">' +
                    '<div class="config-label">' + item.label + '</div>' +
                    '<div class="config-value">' + item.value + '</div>' +
                '</div>'
            )).join('');
        }

        function renderProxyInfo() {
            const container = document.getElementById('proxyInfo');
            const proxy = configData.proxyip;
            let items = [];

            if (proxy.RequestProxyIP === 'true') {
                items.push({ label: 'CloudflareCDN访问模式', value: '自动获取' });
            } else {
                const cf2cdn = proxy.GO2CF.toLowerCase();
                const go2socks5Array = proxy.GO2SOCKS5.map(item => item.toLowerCase());
                const isGlobal = go2socks5Array.includes('all in') || go2socks5Array.includes('*');

                if (cf2cdn === 'proxyip') {
                    items.push({ label: 'CloudflareCDN访问模式', value: 'ProxyIP' });
                    if (proxy.List.PROXY_IP && proxy.List.PROXY_IP.length > 0) {
                        items.push({ label: 'ProxyIP列表', value: proxy.List.PROXY_IP.join('<br>') });
                    }
                } else if (cf2cdn === 'socks5') {
                    if (isGlobal) {
                        items.push({ label: 'CloudflareCDN访问模式', value: '全局SOCKS5' });
                    } else {
                        items.push({ label: 'CloudflareCDN访问模式', value: 'SOCKS5' });
                        if (proxy.List.SOCKS5 && proxy.List.SOCKS5.length > 0) {
                            items.push({ label: 'SOCKS5列表', value: proxy.List.SOCKS5.join('<br>') });
                        }
                        if (proxy.GO2SOCKS5 && proxy.GO2SOCKS5.length > 0) {
                            items.push({ label: 'SOCKS5白名单', value: proxy.GO2SOCKS5.join('<br>') });
                        }
                    }
                } else if (cf2cdn === 'http') {
                    if (isGlobal) {
                        items.push({ label: 'CloudflareCDN访问模式', value: '全局HTTP' });
                    } else {
                        items.push({ label: 'CloudflareCDN访问模式', value: 'HTTP' });
                        if (proxy.List.HTTP && proxy.List.HTTP.length > 0) {
                            items.push({ label: 'HTTP列表', value: proxy.List.HTTP.join('<br>') });
                        }
                        if (proxy.GO2SOCKS5 && proxy.GO2SOCKS5.length > 0) {
                            items.push({ label: 'HTTP白名单', value: proxy.GO2SOCKS5.join('<br>') });
                        }
                    }
                } else {
                    // 其他情况，显示原始GO2CF值
                    items.push({ label: 'CloudflareCDN访问模式', value: proxy.GO2CF });
                }
            }

            let html = '';
            items.forEach(item => {
                if (item.value && item.value.toString().length > 0) {
                    html +=
                        '<div class="config-card">' +
                            '<div class="config-label">' + item.label + '</div>' +
                            '<div class="config-value">' + item.value + '</div>' +
                        '</div>';
                }
            });
            container.innerHTML = html;
        }

        function renderSubInfo() {
            const container = document.getElementById('subInfo');
            const sub = configData.sub;
            let html = '';
            
            let subItems = [
                { label: '订阅名称', value: sub.SUBNAME },
                { label: '优选订阅生成器', value: sub.SUB },
                { label: 'ADDCSV速度下限', value: sub.DLS }
            ];
            
            // 只有当SUB为"local"时才显示这些配置
            if (sub.SUB === 'local') {
                subItems.push(
                    { label: 'ADD (TLS优选)', value: sub.ADD.join('<br>') },
                    { label: 'ADDNOTLS (非TLS优选)', value: sub.ADDNOTLS.join('<br>') },
                    { label: 'ADDAPI (TLS API)', value: sub.ADDAPI.join('<br>') },
                    { label: 'ADDNOTLSAPI (非TLS API)', value: sub.ADDNOTLSAPI.join('<br>') },
                    { label: 'ADDCSV (CSV文件)', value: sub.ADDCSV.join('<br>') }
                );
            }

            subItems.forEach(item => {
                if (item.value && item.value.length > 0) {
                    html +=
                        '<div class="config-card">' +
                            '<div class="config-label">' + item.label + '</div>' +
                            '<div class="config-value">' + item.value + '</div>' +
                        '</div>';
                }
            });
            container.innerHTML = html;
        }

        async function renderConverterInfo() {
            const container = document.getElementById('converterInfo');
            const sub = configData.sub;
            
            let items = [];
            
            // 检测订阅转换后端状态
            const backendUrl = sub.SUBAPI;
            const backendStatus = await checkBackendStatus(backendUrl);
            
            items.push({ 
                label: '订阅转换后端', 
                value: backendStatus.display 
            });
            
            items.push({ 
                label: '订阅转换配置', 
                value: sub.SUBCONFIG 
            });

            let html = '';
            items.forEach(item => {
                if (item.value && item.value.length > 0) {
                    html +=
                        '<div class="config-card">' +
                            '<div class="config-label">' + item.label + '</div>' +
                            '<div class="config-value">' + item.value + '</div>' +
                        '</div>';
                }
            });
            container.innerHTML = html;
        }

        async function checkBackendStatus(backendUrl, maxRetries = 3) {
            for (let attempt = 1; attempt <= maxRetries; attempt++) {
                try {
                    const versionUrl = backendUrl + '/version';
                    const response = await fetch(versionUrl, {
                        method: 'GET',
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                        },
                        timeout: 5000 // 5秒超时
                    });
                    
                    if (response.ok && response.status === 200) {
                        const versionText = await response.text();
                        return {
                            status: 'success',
                            display: backendUrl + ' ✅ ' + versionText.trim()
                        };
                    }
                } catch (error) {
                    console.log('Backend check attempt ' + attempt + ' failed:', error);
                    if (attempt === maxRetries) {
                        break;
                    }
                    // 等待1秒后重试
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            }
            
            return {
                status: 'failed',
                display: backendUrl + ' ❌ 订阅转换后端不可用'
            };
        }

        function updateActionButtons() {
            const editBtn = document.getElementById('editBtn');
            const bestipBtn = document.getElementById('bestipBtn');
            
            // 只有当KV为true且SUB为"local"时才启用按钮
            if (configData.KV && configData.sub.SUB === 'local') {
                editBtn.className = 'summary-btn enabled';
                bestipBtn.className = 'summary-btn enabled';
                editBtn.href = window.location.pathname + '/edit';
                bestipBtn.href = window.location.pathname + '/bestip';
            } else {
                editBtn.className = 'summary-btn disabled';
                bestipBtn.className = 'summary-btn disabled';
                editBtn.removeAttribute('href');
                bestipBtn.removeAttribute('href');
            }
        }

        function updatePageTitles() {
            const subName = configData.sub.SUBNAME;
            if (subName) {
                document.getElementById('pageTitle').textContent = subName + ' 配置页面';
                document.getElementById('pageHeader').textContent = '🚀 ' + subName + ' 配置中心';
            }
        }

        function updateKVStatus() {
            const kvStatus = document.getElementById('kvStatus');
            if (configData.KV) {
                kvStatus.textContent = 'KV命名空间 🟢已绑定';
            } else {
                kvStatus.textContent = 'KV命名空间 🔴未绑定';
            }
        }

        function copyText(text) {
            navigator.clipboard.writeText(text).then(() => {
                showToast('✅ 已复制到剪贴板');
            }).catch(err => {
                console.error('复制失败:', err);
                showToast('❌ 复制失败');
            });
        }

        function showToast(message, duration = 3000) {
            const toast = document.createElement('div');
            
            // 检查是否是重要提示（包含特定关键词）
            const isImportant = message.includes('重新复制') || message.includes('自定义设置');
            
            if (isImportant) {
                // 重要提示样式 - 更醒目
                toast.style.cssText = 'position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); background: linear-gradient(135deg, #4a90e2, #357abd); color: white; padding: 16px 32px; border-radius: 12px; z-index: 10000; font-weight: 600; font-size: 1.1rem; box-shadow: 0 8px 24px rgba(74, 144, 226, 0.4); border: 2px solid rgba(255, 255, 255, 0.2); backdrop-filter: blur(10px); animation: importantToast ' + duration + 'ms ease; max-width: 90%; text-align: center; line-height: 1.4;';
            } else {
                // 普通提示样式
                toast.style.cssText = 'position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); background: rgba(0, 0, 0, 0.7); color: white; padding: 12px 24px; border-radius: 8px; z-index: 10000; font-weight: 500; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2); animation: fadeInOut ' + duration + 'ms ease;';
            }
            
            toast.textContent = message;
            document.body.appendChild(toast);
            
            setTimeout(() => {
                toast.remove();
            }, duration);
        }

        const style = document.createElement('style');
        style.textContent = '@keyframes fadeInOut { 0%, 100% { opacity: 0; transform: translate(-50%, 10px); } 10%, 90% { opacity: 1; transform: translate(-50%, 0); } } @keyframes importantToast { 0% { opacity: 0; transform: translate(-50%, 20px) scale(0.9); } 10% { opacity: 1; transform: translate(-50%, 0) scale(1.05); } 15% { transform: translate(-50%, 0) scale(1); } 85% { opacity: 1; transform: translate(-50%, 0) scale(1); } 100% { opacity: 0; transform: translate(-50%, -10px) scale(0.95); } }';
        document.head.appendChild(style);

        // 高级设置相关函数
        function openAdvancedSettings() {
            const modal = document.getElementById('advancedModal');
            loadAdvancedSettings();
            modal.classList.add('show');
        }

        function closeAdvancedSettings() {
            const modal = document.getElementById('advancedModal');
            modal.classList.remove('show');
        }

        function loadAdvancedSettings() {
            const settings = getAdvancedSettings();
            
            document.getElementById('subEnabled').checked = settings.subEnabled;
            document.getElementById('subInput').value = settings.subValue;
            document.getElementById('subInput').disabled = !settings.subEnabled;
            
            document.getElementById('proxyipEnabled').checked = settings.proxyipEnabled;
            document.getElementById('proxyipInput').value = settings.proxyipValue;
            document.getElementById('proxyipInput').disabled = !settings.proxyipEnabled;
            
            document.getElementById('socks5Enabled').checked = settings.socks5Enabled;
            document.getElementById('socks5Input').value = settings.socks5Value;
            document.getElementById('socks5Input').disabled = !settings.socks5Enabled;
            document.getElementById('socks5GlobalEnabled').checked = settings.socks5GlobalEnabled;
            document.getElementById('socks5GlobalEnabled').disabled = !settings.socks5Enabled;
            
            document.getElementById('httpEnabled').checked = settings.httpEnabled;
            document.getElementById('httpInput').value = settings.httpValue;
            document.getElementById('httpInput').disabled = !settings.httpEnabled;
            document.getElementById('httpGlobalEnabled').checked = settings.httpGlobalEnabled;
            document.getElementById('httpGlobalEnabled').disabled = !settings.httpEnabled;
        }

        function getAdvancedSettings() {
            const settings = localStorage.getItem('advancedSubscriptionSettings');
            if (settings) {
                return JSON.parse(settings);
            }
            return {
                subEnabled: false,
                subValue: '',
                proxyipEnabled: false,
                proxyipValue: '',
                socks5Enabled: false,
                socks5Value: '',
                socks5GlobalEnabled: false,
                httpEnabled: false,
                httpValue: '',
                httpGlobalEnabled: false
            };
        }

        // 格式化SOCKS5输入
        function formatSocks5Input(input) {
            if (!input) return input;
            
            // 移除协议前缀和结尾的斜杠
            let formatted = input.trim()
                .replace(/^socks5?:\\/\\//, '')  // 移除 socks5:// 或 socks://
                .replace(/\\/$/, '')            // 移除结尾的 /
                .replace(/#.*$/, '');           // 移除 # 及其后面的所有内容
            
            return formatted;
        }

        // 格式化HTTP输入
        function formatHttpInput(input) {
            if (!input) return input;
            
            // 移除协议前缀和结尾的斜杠
            let formatted = input.trim()
                .replace(/^https?:\\/\\//, '')   // 移除 http:// 或 https://
                .replace(/\\/$/, '')            // 移除结尾的 /
                .replace(/#.*$/, '');           // 移除 # 及其后面的所有内容
            
            return formatted;
        }

        function saveAdvancedSettings() {
            // 格式化输入值
            const socks5Value = formatSocks5Input(document.getElementById('socks5Input').value);
            const httpValue = formatHttpInput(document.getElementById('httpInput').value);
            
            // 更新输入框显示格式化后的值
            document.getElementById('socks5Input').value = socks5Value;
            document.getElementById('httpInput').value = httpValue;
            
            const settings = {
                subEnabled: document.getElementById('subEnabled').checked,
                subValue: document.getElementById('subInput').value,
                proxyipEnabled: document.getElementById('proxyipEnabled').checked,
                proxyipValue: document.getElementById('proxyipInput').value,
                socks5Enabled: document.getElementById('socks5Enabled').checked,
                socks5Value: socks5Value,
                socks5GlobalEnabled: document.getElementById('socks5GlobalEnabled').checked,
                httpEnabled: document.getElementById('httpEnabled').checked,
                httpValue: httpValue,
                httpGlobalEnabled: document.getElementById('httpGlobalEnabled').checked
            };
            
            localStorage.setItem('advancedSubscriptionSettings', JSON.stringify(settings));
            closeAdvancedSettings();
            
            // 重新渲染订阅链接
            renderSubscriptionLinks();
            showToast('🎉 设置已保存！请重新复制上方更新后的订阅链接，才能使自定义设置生效哦~', 5000);
        }

        function updateSettings() {
            const enabled = document.getElementById('subEnabled').checked;
            document.getElementById('subInput').disabled = !enabled;
        }

        function updateProxySettings(type) {
            const enabled = document.getElementById(type + 'Enabled').checked;
            
            if (enabled) {
                // 取消其他代理选项的勾选
                const proxyTypes = ['proxyip', 'socks5', 'http'];
                proxyTypes.forEach(proxyType => {
                    if (proxyType !== type) {
                        document.getElementById(proxyType + 'Enabled').checked = false;
                        document.getElementById(proxyType + 'Input').disabled = true;
                        // 禁用其他代理的全局选项
                        if (proxyType === 'socks5' || proxyType === 'http') {
                            const globalCheckbox = document.getElementById(proxyType + 'GlobalEnabled');
                            if (globalCheckbox) {
                                globalCheckbox.checked = false;
                                globalCheckbox.disabled = true;
                            }
                        }
                    }
                });
            }
            
            document.getElementById(type + 'Input').disabled = !enabled;
            
            // 控制全局代理选项的启用/禁用
            if (type === 'socks5' || type === 'http') {
                const globalCheckbox = document.getElementById(type + 'GlobalEnabled');
                if (globalCheckbox) {
                    globalCheckbox.disabled = !enabled;
                    if (!enabled) {
                        globalCheckbox.checked = false;
                    }
                }
            }
        }

        function updateGlobalSettings(type) {
            // 这个函数目前只是为了响应全局代理复选框的变化
            // 实际逻辑在保存时处理
        }
        // 新增：打开小火煎应用
function openShadowrocket(url) {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (!isIOS) {
        showToast('⚠️ 该功能仅支持 iOS 设备上的 Shadowrocket 应用', 3000);
        return;
    }
    const encodedUrl = encodeURIComponent(url);
    const scheme = 'shadowrocket://add?url=' + encodedUrl;   // ✅ 改用 add
    window.location.href = scheme;
    setTimeout(() => {
        showToast('如果应用未自动打开，请检查是否已安装 Shadowrocket', 4000);
    }, 500);
}

        // 点击弹窗外部区域关闭弹窗
        document.addEventListener('click', function(event) {
            const modal = document.getElementById('qrModal');
            if (event.target === modal) {
                closeQRModal();
            }
        });
    </script>
</body>
</html>`;

    return html;
}

////////////////////////////////////////////////socks5/http函数/////////////////////////////////////////////////////
async function socks5Connect(targetHost, targetPort, trackProxy) {
    const parsedSocks5Address = socks5AddressParser(socks5Address);
    const { username, password, hostname, port } = parsedSocks5Address;
    const sock = connect({
        hostname: hostname,
        port: port
    });
    trackProxy(sock);
    await sock.opened;
    const w = sock.writable.getWriter();
    const r = sock.readable.getReader();
    await w.write(new Uint8Array([5, 2, 0, 2]));
    const auth = (await r.read()).value;
    if (auth[1] === 2 && username) {
        const user = new TextEncoder().encode(username);
        const pass = new TextEncoder().encode(password);
        await w.write(new Uint8Array([1, user.length, ...user, pass.length, ...pass]));
        await r.read();
    }
    const domain = new TextEncoder().encode(targetHost);
    await w.write(new Uint8Array([5, 1, 0, 3, domain.length, ...domain,
        targetPort >> 8, targetPort & 0xff
    ]));
    await r.read();
    w.releaseLock();
    r.releaseLock();
    return sock;
}

async function httpConnect(addressRemote, portRemote, trackProxy) {
    const parsedSocks5Address = socks5AddressParser(socks5Address);
    const { username, password, hostname, port } = parsedSocks5Address;
    const sock = connect({
        hostname: hostname,
        port: port
    });

    trackProxy(sock);
    // 构建HTTP CONNECT请求
    let connectRequest = `CONNECT ${addressRemote}:${portRemote} HTTP/1.1\r\n`;
    connectRequest += `Host: ${addressRemote}:${portRemote}\r\n`;

    // 添加代理认证（如果需要）
    if (username && password) {
        const authString = `${username}:${password}`;
        const base64Auth = btoa(authString);
        connectRequest += `Proxy-Authorization: Basic ${base64Auth}\r\n`;
    }

    connectRequest += `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36\r\n`;
    connectRequest += `Proxy-Connection: Keep-Alive\r\n`;
    connectRequest += `Connection: Keep-Alive\r\n`; // 添加标准 Connection 头
    connectRequest += `\r\n`;

    try {
        // 发送连接请求
        const writer = sock.writable.getWriter();
        await writer.write(new TextEncoder().encode(connectRequest));
        writer.releaseLock();
    } catch (err) {
        console.error('发送HTTP CONNECT请求失败:', err);
        throw new Error(`发送HTTP CONNECT请求失败: ${err.message}`);
    }

    // 读取HTTP响应
    const reader = sock.readable.getReader();
    let respText = '';
    let connected = false;
    let responseBuffer = new Uint8Array(0);

    try {
        while (true) {
            const { value, done } = await reader.read();
            if (done) {
                console.error('HTTP代理连接中断');
                throw new Error('HTTP代理连接中断');
            }

            // 合并接收到的数据
            const newBuffer = new Uint8Array(responseBuffer.length + value.length);
            newBuffer.set(responseBuffer);
            newBuffer.set(value, responseBuffer.length);
            responseBuffer = newBuffer;

            // 将收到的数据转换为文本
            respText = new TextDecoder().decode(responseBuffer);

            // 检查是否收到完整的HTTP响应头
            if (respText.includes('\r\n\r\n')) {
                // 分离HTTP头和可能的数据部分
                const headersEndPos = respText.indexOf('\r\n\r\n') + 4;
                const headers = respText.substring(0, headersEndPos);

                // 检查响应状态
                if (headers.startsWith('HTTP/1.1 200') || headers.startsWith('HTTP/1.0 200')) {
                    connected = true;

                    // 如果响应头之后还有数据，我们需要保存这些数据以便后续处理
                    if (headersEndPos < responseBuffer.length) {
                        const remainingData = responseBuffer.slice(headersEndPos);
                        // 创建一个缓冲区来存储这些数据，以便稍后使用
                        const dataStream = new ReadableStream({
                            start(controller) {
                                controller.enqueue(remainingData);
                            }
                        });

                        // 创建一个新的TransformStream来处理额外数据
                        const { readable, writable } = new TransformStream();
                        dataStream.pipeTo(writable).catch(err => console.error('处理剩余数据错误:', err));

                        // 替换原始readable流
                        // @ts-ignore
                        sock.readable = readable;
                    }
                } else {
                    const errorMsg = `HTTP代理连接失败: ${headers.split('\r\n')[0]}`;
                    console.error(errorMsg);
                    throw new Error(errorMsg);
                }
                break;
            }
        }
    } catch (err) {
        reader.releaseLock();
        throw new Error(`处理HTTP代理响应失败: ${err.message}`);
    }

    reader.releaseLock();

    if (!connected) {
        throw new Error('HTTP代理连接失败: 未收到成功响应');
    }

    return sock;
}

//////////////////////////////////////////////////////////////////////ws处理函数/////////////////////////////////////////////////////
// 临时排查用。Worker 文本变量 WS_DIAG 是采样百分比（0–100），默认 0。
// 每个被采样的连接最多新增一条 WS_DIAG 日志，不额外发起网络请求。
// templateHost 仅表示与默认模板测试主机及端口相符，不能单独证明在测速。
// stage 表示结束或出错时的处理进度。已有回包不等于整个应用请求成功。
// 新增日志不写入 IP、域名、URL、UUID 或业务数据。平台本身的请求日志不受此开关影响。
// 一条 WebSocket 对应一个转发上下文，无全局套接字或跨连接的读写队列。
function handleWebSocket(request, samplePercent) {
    const pair = new WebSocketPair();
    const client = pair[0], ws = pair[1];
    ws.binaryType = 'arraybuffer';
    ws.accept();

    const rate = Number(samplePercent);
    const diag = rate > 0 && rate <= 100 && Math.random() * 100 < rate
        ? {start: Date.now(), stage: '未收到数据', templateHost: false} : null;
    let stopped = false, connecting = null, socket = null, writer = null;
    let dnsMode = false, dnsPartial = null, dnsAbort = null, sentReply = false;
    let version = 0, headerPart = null;
    let busy = false, head = 0, queuedBytes = 0;
    const pending = [];

    function disposeSocket(sock) {
        if (!sock) return;
        try { sock.close()?.catch(() => {}); } catch {}
    }
    function finish(reason) {
        if (stopped) return;
        stopped = true;
        if (diag) {
            console.log('WS_DIAG ' + JSON.stringify({
                stage: diag.stage, templateHost: diag.templateHost, reason,
                durationMs: Date.now() - diag.start
            }));
        }
        pending.length = 0;
        head = queuedBytes = 0;
        headerPart = dnsPartial = null;
        if (dnsAbort) dnsAbort.abort();
        if (writer) {
            try { writer.releaseLock(); } catch {}
            writer = null;
        }
        disposeSocket(socket);
        if (connecting !== socket) disposeSocket(connecting);
        connecting = socket = null;
        try { if (ws.readyState === 1 || ws.readyState === 2) ws.close(); } catch {}
    }

    // 仅在第一块前附加协议头，之后直接发送上游交付的二进制块。
    async function download(sock) {
        const reader = sock.readable.getReader();
        try {
            while (!stopped) {
                const {done, value} = await reader.read();
                if (stopped) return;
                if (done) { finish('上游关闭'); return; }
                if (ws.readyState !== 1) { finish('WS关闭'); return; }
                if (sentReply) {
                    ws.send(value);
                } else {
                    const first = new Uint8Array(value.byteLength + 2);
                    first[0] = version;
                    first.set(bytesView(value), 2);
                    ws.send(first);
                    sentReply = true;
                    if (diag) diag.stage = '上游已回包';
                }
            }
        } catch { finish('上游中断'); }
        finally { try { reader.releaseLock(); } catch {} }
    }

    // DNS 的两字节长度和正文都可能跨帧。只为残片分配缓冲，按序等待每个响应。
    async function relayDNS(bytes) {
        let pos = 0;
        while (pos < bytes.byteLength && !stopped) {
            let query;
            if (!dnsPartial && bytes.length - pos >= 2) {
                const size = (bytes[pos] << 8) | bytes[pos+1];
                if (!size) { finish('DNS长度错误'); return; }
                if (pos + size + 2 <= bytes.length) {
                    query = bytes.subarray(pos+2, pos+2+size);
                    pos += size + 2;
                }
            }
            if (!query) {
                if (!dnsPartial) dnsPartial = {hi: bytes[pos++], data: null, used: 0};
                const part = dnsPartial;
                if (!part.data) {
                    if (pos === bytes.length) return;
                    const size = (part.hi << 8) | bytes[pos++];
                    if (!size) { finish('DNS长度错误'); return; }
                    part.data = new Uint8Array(size);
                }
                const take = Math.min(part.data.length-part.used, bytes.length-pos);
                part.data.set(bytes.subarray(pos, pos+take), part.used);
                part.used += take;
                pos += take;
                if (part.used < part.data.length) return;
                query = part.data;
                dnsPartial = null;
            }
            let result;
            try {
                const response = await fetch('https://1.1.1.1/dns-query', {
                    method: 'POST', headers: {'content-type':'application/dns-message'},
                    body: query, signal: dnsAbort.signal
                });
                if (!response.ok) {
                    if (diag) diag.stage = 'DNS返回错误状态';
                    await response.body?.cancel();
                    continue;
                }
                result = new Uint8Array(await response.arrayBuffer());
            } catch {
                if (diag) diag.stage = 'DNS请求失败';
                continue;
            }
            if (stopped || ws.readyState !== 1) return;
            if (!result.length || result.length > 65535) continue;
            const prefix = sentReply ? 0 : 2;
            const reply = new Uint8Array(prefix + 2 + result.length);
            if (!sentReply) reply[0] = version;
            reply[prefix] = result.length >>> 8;
            reply[prefix+1] = result.length & 255;
            reply.set(result, prefix+2);
            ws.send(reply);
            sentReply = true;
            if (diag) diag.stage = 'DNS已回包';
        }
    }

    // 直连失败后只沿用已有的备用线路策略。客户端先断开时，取消等待且不再尝试备用线路。
    async function openSocket(addr, port) {
        const useProxy = enableSocks && go2Socks5s.some(pattern =>
            pattern === 'all in' || pattern === '*' ||
            new RegExp('^' + pattern.replace(/\*/g, '.*') + '$', 'i').test(addr));
        if (!useProxy) {
            let direct;
            try {
                direct = connecting = connect({hostname: addr, port});
                direct.closed?.catch(() => {});
                await direct.opened;
                return direct;
            } catch (err) {
                if (stopped) return null;
                disposeSocket(direct);
                connecting = null;
                if (!enableSocks) {
                    let sock;
                    let 反代IP地址 = proxyIP, 反代IP端口 = 443;
                    if (proxyIP.includes(']:')) {
                        反代IP端口 = parseInt(proxyIP.split(']:')[1]) || 反代IP端口;
                        反代IP地址 = proxyIP.split(']:')[0] + "]" || 反代IP地址;
                    } else if (proxyIP.split(':').length === 2) {
                        反代IP端口 = parseInt(proxyIP.split(':')[1]) || 反代IP端口;
                        反代IP地址 = proxyIP.split(':')[0] || 反代IP地址;
                    }
                    if (proxyIP.toLowerCase().includes('.tp')) 反代IP端口 = parseInt(proxyIP.toLowerCase().split('.tp')[1].split('.')[0]) || 反代IP端口;
                    try {
                        sock = connect({ hostname: 反代IP地址, port: 反代IP端口 });
                    } catch {
                        sock = connect({ hostname: atob('UFJPWFlJUC50cDEuMDkwMjI3Lnh5eg=='), port: 1 });
                    }
                    connecting = sock;
                    sock.closed?.catch(() => {});
                    await sock.opened;
                    return sock;
                }
            }
        }
        if (stopped) return null;
        return enableHttp ? httpConnect(addr, port, trackProxy) : socks5Connect(addr, port, trackProxy);
    }
    function trackProxy(sock) {
        sock.closed?.catch(() => {});
        if (stopped) { disposeSocket(sock); throw new Error('WS关闭'); }
        connecting = sock;
    }

    // 上限为 1 + 16 + 1 + 255 + 4 + 1 + 255 字节。除跨帧头外，尽可能沿用原缓冲区。
    function incomplete(bytes) {
        if (bytes.length > 533) { finish('首帧格式错误'); return; }
        headerPart = bytes.slice();
    }
    async function startStream(data) {
        if (diag) diag.stage = '正在解析首帧';
        let bytes = bytesView(data);
        if (headerPart) {
            const joined = new Uint8Array(headerPart.length + bytes.length);
            joined.set(headerPart);
            joined.set(bytes, headerPart.length);
            headerPart = null;
            bytes = joined;
        }
        if (bytes.length < 24) {
            if (diag) diag.stage = '数据不足24字节';
            incomplete(bytes);
            return;
        }
        if (!matchesUser(bytes, userID) && !(userIDLow && matchesUser(bytes, userIDLow))) {
            if (diag) diag.stage = 'UUID不匹配';
            finish('WS关闭');
            return;
        }
        if (diag) diag.stage = 'UUID匹配，正在解析请求头';
        version = bytes[0];
        const commandAt = 18 + bytes[17];
        if (commandAt + 4 > bytes.length) return incomplete(bytes);
        const cmd = bytes[commandAt];
        const port = (bytes[commandAt+1] << 8) | bytes[commandAt+2];
        const type = bytes[commandAt+3];
        if (cmd !== 1 && cmd !== 2) { finish('不支持该命令'); return; }
        let pos = commandAt + 4, addr;
        if (type === 1) {
            if (pos+4 > bytes.length) return incomplete(bytes);
            addr = bytes[pos]+'.'+bytes[pos+1]+'.'+bytes[pos+2]+'.'+bytes[pos+3];
            pos += 4;
        } else if (type === 2) {
            if (pos >= bytes.length) return incomplete(bytes);
            const length = bytes[pos++];
            if (pos+length > bytes.length) return incomplete(bytes);
            addr = wsDomainDecoder.decode(bytes.subarray(pos, pos+length));
            pos += length;
        } else if (type === 3) {
            if (pos+16 > bytes.length) return incomplete(bytes);
            const parts = [];
            for (let i=0; i<8; ++i, pos+=2) parts.push(((bytes[pos] << 8)|bytes[pos+1]).toString(16));
            addr = parts.join(':');
        } else { finish('地址格式错误'); return; }
        const banned = !addr || banHosts.includes(addr);
        if (diag) {
            diag.templateHost = cmd === 1 && addr.toLowerCase() === 'www.gstatic.com' && port === 80;
            diag.stage = banned ? '目标受限' : '正在处理目标';
        }
        if (banned) { finish('请求处理错误'); return; }
        const payload = bytes.subarray(pos);
        if (cmd === 2) {
            if (port !== 53) {
                if (diag) diag.stage = '不支持该UDP端口';
                finish('请求处理错误');
                return;
            }
            if (diag) diag.stage = 'DNS等待应答';
            dnsMode = true;
            dnsAbort = new AbortController();
            return relayDNS(payload);
        }
        if (diag) diag.stage = '正在连接上游';
        const sock = await openSocket(addr, port);
        if (stopped) {
            if (sock && connecting === sock) disposeSocket(sock);
            return;
        }
        if (!sock) { finish('请求处理错误'); return; }
        socket = sock;
        connecting = null;
        if (diag) diag.stage = '上游已连接，尚未回包';
        writer = sock.writable.getWriter();
        if (payload.byteLength) await writer.write(payload);
        if (!stopped) download(sock).catch(() => finish('上游流错误'));
    }

    // 只有一个写入协程，首包连接、Blob 解码、写入和 DNS 都串行，禁止并发抢锁或乱序。
    async function pump(data) {
        busy = true;
        try {
            for (;;) {
                if (data instanceof Blob) data = await data.arrayBuffer();
                if (stopped) return;
                if (writer) await writer.write(data);
                else if (dnsMode) await relayDNS(bytesView(data));
                else await startStream(data);
                if (stopped || head === pending.length) return;
                data = pending[head];
                pending[head++] = null;
                queuedBytes -= data.byteLength ?? data.size;
                if (head === pending.length) {
                    head = pending.length = 0;
                } else if (head > 256 && head*2 >= pending.length) {
                    pending.splice(0, head);
                    head = 0;
                }
            }
        } catch { finish('请求处理错误'); }
        finally { busy = false; }
    }
    function receive(data) {
        if (stopped) return;
        if (typeof data === 'string') {
            if (diag) diag.stage = '文本帧';
            finish('请求处理错误');
            return;
        }
        const n = data.byteLength ?? data.size;
        if (!n) return;
        if (!busy) { pump(data); return; }
        // 防止慢上游长期累积内存。仅统计仍在排队的帧，不限制连接累计流量。
        if (queuedBytes + n > 8*1024*1024 || pending.length - head >= 4096) {
            finish('上行待写数据过多');
            return;
        }
        pending.push(data);
        queuedBytes += n;
    }
    ws.addEventListener('message', e => receive(e.data));
    ws.addEventListener('close', () => finish('WS关闭'));
    ws.addEventListener('error', () => finish('WS错误'));
    const early = request.headers.get('sec-websocket-protocol');
    if (early) {
        try {
            const raw = atob(early.replace(/-/g, '+').replace(/_/g, '/'));
            const frame = new Uint8Array(raw.length);
            for (let i=0; i<raw.length; ++i) frame[i] = raw.charCodeAt(i);
            receive(frame.buffer);
        } catch {}
    }
    return new Response(null, {status: 101, webSocket: client});
}

return worker;
}

const workerYaml = (() => {
    const exports = {};
    const module = { exports };
    !function(e,t){"object"==typeof exports&&"undefined"!=typeof module?t(exports):"function"==typeof define&&define.amd?define(["exports"],t):t((e="undefined"!=typeof globalThis?globalThis:e||self).jsyaml={})}(this,function(e){"use strict";function t(e){return e&&e.__esModule&&Object.prototype.hasOwnProperty.call(e,"default")?e.default:e}var n,r,i,o,a,l,u,c,s,p,f,d,h,g,m,y,v,b,A,k,w,x,C,S,I,T,O,j,M,F,E,N,L,_,D,U,q,Y,K,R,H,B,P,W,$={},G={},Z={};function V(){if(n)return Z;function e(t){return(e="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(t)}function t(e){return null==e}return n=1,Z.isNothing=t,Z.isObject=function(t){return"object"===e(t)&&null!==t},Z.toArray=function(e){return Array.isArray(e)?e:t(e)?[]:[e]},Z.repeat=function(e,t){for(var n="",r=0;r<t;r+=1)n+=e;return n},Z.isNegativeZero=function(e){return 0===e&&Number.NEGATIVE_INFINITY===1/e},Z.extend=function(e,t){if(t)for(var n=Object.keys(t),r=0,i=n.length;r<i;r+=1){var o=n[r];e[o]=t[o]}return e},Z}function J(){if(i)return r;function e(e,t){var n="",r=e.reason||"(unknown reason)";return e.mark?(e.mark.name&&(n+='in "'+e.mark.name+'" '),n+="("+(e.mark.line+1)+":"+(e.mark.column+1)+")",!t&&e.mark.snippet&&(n+="\n\n"+e.mark.snippet),r+" "+n):r}function t(t,n){Error.call(this),this.name="YAMLException",this.reason=t,this.mark=n,this.message=e(this,!1),Error.captureStackTrace?Error.captureStackTrace(this,this.constructor):this.stack=(new Error).stack||""}return i=1,t.prototype=Object.create(Error.prototype),t.prototype.constructor=t,t.prototype.toString=function(t){return this.name+": "+e(this,t)},r=t}function z(){if(u)return l;u=1;var e=J(),t=["kind","multi","resolve","construct","instanceOf","predicate","represent","representName","defaultStyle","styleAliases"],n=["scalar","sequence","mapping"];return l=function(r,i){var o,a;if(i=i||{},Object.keys(i).forEach(function(n){if(-1===t.indexOf(n))throw new e('Unknown option "'+n+'" is met in definition of "'+r+'" YAML type.')}),this.options=i,this.tag=r,this.kind=i.kind||null,this.resolve=i.resolve||function(){return!0},this.construct=i.construct||function(e){return e},this.instanceOf=i.instanceOf||null,this.predicate=i.predicate||null,this.represent=i.represent||null,this.representName=i.representName||null,this.defaultStyle=i.defaultStyle||null,this.multi=i.multi||!1,this.styleAliases=(o=i.styleAliases||null,a={},null!==o&&Object.keys(o).forEach(function(e){o[e].forEach(function(t){a[String(t)]=e})}),a),-1===n.indexOf(this.kind))throw new e('Unknown kind "'+this.kind+'" is specified for "'+r+'" YAML type.')}}function Q(){if(s)return c;s=1;var e=J(),t=z();function n(e,t){var n=[];return e[t].forEach(function(e){var t=n.length;n.forEach(function(n,r){n.tag===e.tag&&n.kind===e.kind&&n.multi===e.multi&&(t=r)}),n[t]=e}),n}function r(e){return this.extend(e)}return r.prototype.extend=function(i){var o=[],a=[];if(i instanceof t)a.push(i);else if(Array.isArray(i))a=a.concat(i);else{if(!i||!Array.isArray(i.implicit)&&!Array.isArray(i.explicit))throw new e("Schema.extend argument should be a Type, [ Type ], or a schema definition ({ implicit: [...], explicit: [...] })");i.implicit&&(o=o.concat(i.implicit)),i.explicit&&(a=a.concat(i.explicit))}o.forEach(function(n){if(!(n instanceof t))throw new e("Specified list of YAML types (or a single Type object) contains a non-Type object.");if(n.loadKind&&"scalar"!==n.loadKind)throw new e("There is a non-scalar type in the implicit list of a schema. Implicit resolving of such types is not supported.");if(n.multi)throw new e("There is a multi type in the implicit list of a schema. Multi tags can only be listed as explicit.")}),a.forEach(function(n){if(!(n instanceof t))throw new e("Specified list of YAML types (or a single Type object) contains a non-Type object.")});var l=Object.create(r.prototype);return l.implicit=(this.implicit||[]).concat(o),l.explicit=(this.explicit||[]).concat(a),l.compiledImplicit=n(l,"implicit"),l.compiledExplicit=n(l,"explicit"),l.compiledTypeMap=function(){var e={scalar:{},sequence:{},mapping:{},fallback:{},multi:{scalar:[],sequence:[],mapping:[],fallback:[]}};function t(t){t.multi?(e.multi[t.kind].push(t),e.multi.fallback.push(t)):e[t.kind][t.tag]=e.fallback[t.tag]=t}for(var n=0,r=arguments.length;n<r;n+=1)arguments[n].forEach(t);return e}(l.compiledImplicit,l.compiledExplicit),l},c=r}function X(){if(f)return p;f=1;var e=z();return p=new e("tag:yaml.org,2002:str",{kind:"scalar",construct:function(e){return null!==e?e:""}})}function ee(){if(h)return d;h=1;var e=z();return d=new e("tag:yaml.org,2002:seq",{kind:"sequence",construct:function(e){return null!==e?e:[]}})}function te(){if(m)return g;m=1;var e=z();return g=new e("tag:yaml.org,2002:map",{kind:"mapping",construct:function(e){return null!==e?e:{}}})}function ne(){if(v)return y;v=1;var e=Q();return y=new e({explicit:[X(),ee(),te()]})}function re(){if(A)return b;A=1;var e=z();return b=new e("tag:yaml.org,2002:null",{kind:"scalar",resolve:function(e){if(null===e)return!0;var t=e.length;return 1===t&&"~"===e||4===t&&("null"===e||"Null"===e||"NULL"===e)},construct:function(){return null},predicate:function(e){return null===e},represent:{canonical:function(){return"~"},lowercase:function(){return"null"},uppercase:function(){return"NULL"},camelcase:function(){return"Null"},empty:function(){return""}},defaultStyle:"lowercase"})}function ie(){if(w)return k;w=1;var e=z();return k=new e("tag:yaml.org,2002:bool",{kind:"scalar",resolve:function(e){if(null===e)return!1;var t=e.length;return 4===t&&("true"===e||"True"===e||"TRUE"===e)||5===t&&("false"===e||"False"===e||"FALSE"===e)},construct:function(e){return"true"===e||"True"===e||"TRUE"===e},predicate:function(e){return"[object Boolean]"===Object.prototype.toString.call(e)},represent:{lowercase:function(e){return e?"true":"false"},uppercase:function(e){return e?"TRUE":"FALSE"},camelcase:function(e){return e?"True":"False"}},defaultStyle:"lowercase"})}function oe(){if(C)return x;C=1;var e=V(),t=z();function n(e){return e>=48&&e<=57||e>=65&&e<=70||e>=97&&e<=102}function r(e){return e>=48&&e<=55}function i(e){return e>=48&&e<=57}function o(e){var t=e,n=1,r=t[0];if("-"!==r&&"+"!==r||("-"===r&&(n=-1),r=(t=t.slice(1))[0]),"0"===t)return 0;if("0"===r){if("b"===t[1])return n*parseInt(t.slice(2),2);if("x"===t[1])return n*parseInt(t.slice(2),16);if("o"===t[1])return n*parseInt(t.slice(2),8)}return n*parseInt(t,10)}return x=new t("tag:yaml.org,2002:int",{kind:"scalar",resolve:function(e){if(null===e)return!1;var t=e.length,a=0,l=!1;if(!t)return!1;var u=e[a];if("-"!==u&&"+"!==u||(u=e[++a]),"0"===u){if(a+1===t)return!0;if("b"===(u=e[++a])){for(a++;a<t;a++){if("0"!==(u=e[a])&&"1"!==u)return!1;l=!0}return l&&isFinite(o(e))}if("x"===u){for(a++;a<t;a++){if(!n(e.charCodeAt(a)))return!1;l=!0}return l&&isFinite(o(e))}if("o"===u){for(a++;a<t;a++){if(!r(e.charCodeAt(a)))return!1;l=!0}return l&&isFinite(o(e))}}for(;a<t;a++){if(!i(e.charCodeAt(a)))return!1;l=!0}return!!l&&isFinite(o(e))},construct:function(e){return o(e)},predicate:function(t){return"[object Number]"===Object.prototype.toString.call(t)&&t%1==0&&!e.isNegativeZero(t)},represent:{binary:function(e){return e>=0?"0b"+e.toString(2):"-0b"+e.toString(2).slice(1)},octal:function(e){return e>=0?"0o"+e.toString(8):"-0o"+e.toString(8).slice(1)},decimal:function(e){return e.toString(10)},hexadecimal:function(e){return e>=0?"0x"+e.toString(16).toUpperCase():"-0x"+e.toString(16).toUpperCase().slice(1)}},defaultStyle:"decimal",styleAliases:{binary:[2,"bin"],octal:[8,"oct"],decimal:[10,"dec"],hexadecimal:[16,"hex"]}})}function ae(){if(I)return S;I=1;var e=V(),t=z(),n=new RegExp("^(?:[-+]?(?:[0-9]+)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"),r=new RegExp("^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");var i=/^[-+]?[0-9]+e/;return S=new t("tag:yaml.org,2002:float",{kind:"scalar",resolve:function(e){return null!==e&&(!!n.test(e)&&(!!isFinite(parseFloat(e,10))||r.test(e)))},construct:function(e){var t=e.toLowerCase(),n="-"===t[0]?-1:1;return"+-".indexOf(t[0])>=0&&(t=t.slice(1)),".inf"===t?1===n?Number.POSITIVE_INFINITY:Number.NEGATIVE_INFINITY:".nan"===t?NaN:n*parseFloat(t,10)},predicate:function(t){return"[object Number]"===Object.prototype.toString.call(t)&&(t%1!=0||e.isNegativeZero(t))},represent:function(t,n){if(isNaN(t))switch(n){case"lowercase":return".nan";case"uppercase":return".NAN";case"camelcase":return".NaN"}else if(Number.POSITIVE_INFINITY===t)switch(n){case"lowercase":return".inf";case"uppercase":return".INF";case"camelcase":return".Inf"}else if(Number.NEGATIVE_INFINITY===t)switch(n){case"lowercase":return"-.inf";case"uppercase":return"-.INF";case"camelcase":return"-.Inf"}else if(e.isNegativeZero(t))return"-0.0";var r=t.toString(10);return i.test(r)?r.replace("e",".e"):r},defaultStyle:"lowercase"})}function le(){return O?T:(O=1,T=ne().extend({implicit:[re(),ie(),oe(),ae()]}))}function ue(){return M?j:(M=1,j=le())}function ce(){if(E)return F;E=1;var e=z(),t=new RegExp("^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$"),n=new RegExp("^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$");return F=new e("tag:yaml.org,2002:timestamp",{kind:"scalar",resolve:function(e){return null!==e&&(null!==t.exec(e)||null!==n.exec(e))},construct:function(e){var r=0,i=null,o=t.exec(e);if(null===o&&(o=n.exec(e)),null===o)throw new Error("Date resolve error");var a=+o[1],l=+o[2]-1,u=+o[3];if(!o[4])return new Date(Date.UTC(a,l,u));var c=+o[4],s=+o[5],p=+o[6];if(o[7]){for(r=o[7].slice(0,3);r.length<3;)r+="0";r=+r}o[9]&&(i=6e4*(60*+o[10]+ +(o[11]||0)),"-"===o[9]&&(i=-i));var f=new Date(Date.UTC(a,l,u,c,s,p,r));return i&&f.setTime(f.getTime()-i),f},instanceOf:Date,represent:function(e){return e.toISOString()}})}function se(){if(L)return N;L=1;var e=z();return N=new e("tag:yaml.org,2002:merge",{kind:"scalar",resolve:function(e){return"<<"===e||null===e}})}function pe(){if(D)return _;D=1;var e=z(),t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=\n\r";return _=new e("tag:yaml.org,2002:binary",{kind:"scalar",resolve:function(e){if(null===e)return!1;for(var n=0,r=e.length,i=t,o=0;o<r;o++){var a=i.indexOf(e.charAt(o));if(!(a>64)){if(a<0)return!1;n+=6}}return n%8==0},construct:function(e){for(var n=e.replace(/[\r\n=]/g,""),r=n.length,i=t,o=0,a=[],l=0;l<r;l++)l%4==0&&l&&(a.push(o>>16&255),a.push(o>>8&255),a.push(255&o)),o=o<<6|i.indexOf(n.charAt(l));var u=r%4*6;return 0===u?(a.push(o>>16&255),a.push(o>>8&255),a.push(255&o)):18===u?(a.push(o>>10&255),a.push(o>>2&255)):12===u&&a.push(o>>4&255),new Uint8Array(a)},predicate:function(e){return"[object Uint8Array]"===Object.prototype.toString.call(e)},represent:function(e){for(var n="",r=0,i=e.length,o=t,a=0;a<i;a++)a%3==0&&a&&(n+=o[r>>18&63],n+=o[r>>12&63],n+=o[r>>6&63],n+=o[63&r]),r=(r<<8)+e[a];var l=i%3;return 0===l?(n+=o[r>>18&63],n+=o[r>>12&63],n+=o[r>>6&63],n+=o[63&r]):2===l?(n+=o[r>>10&63],n+=o[r>>4&63],n+=o[r<<2&63],n+=o[64]):1===l&&(n+=o[r>>2&63],n+=o[r<<4&63],n+=o[64],n+=o[64]),n}})}function fe(){if(q)return U;q=1;var e=z(),t=Object.prototype.hasOwnProperty,n=Object.prototype.toString;return U=new e("tag:yaml.org,2002:omap",{kind:"sequence",resolve:function(e){if(null===e)return!0;for(var r={},i=e,o=0,a=i.length;o<a;o+=1){var l=i[o],u=!1;if("[object Object]"!==n.call(l))return!1;var c=void 0;for(c in l)if(t.call(l,c)){if(u)return!1;u=!0}if(!u)return!1;if(t.call(r,c))return!1;Object.defineProperty(r,c,{value:!0})}return!0},construct:function(e){return null!==e?e:[]}})}function de(){if(K)return Y;K=1;var e=z(),t=Object.prototype.toString;return Y=new e("tag:yaml.org,2002:pairs",{kind:"sequence",resolve:function(e){if(null===e)return!0;for(var n=e,r=new Array(n.length),i=0,o=n.length;i<o;i+=1){var a=n[i];if("[object Object]"!==t.call(a))return!1;var l=Object.keys(a);if(1!==l.length)return!1;r[i]=[l[0],a[l[0]]]}return!0},construct:function(e){if(null===e)return[];for(var t=e,n=new Array(t.length),r=0,i=t.length;r<i;r+=1){var o=t[r],a=Object.keys(o);n[r]=[a[0],o[a[0]]]}return n}})}function he(){if(H)return R;H=1;var e=z(),t=Object.prototype.hasOwnProperty;return R=new e("tag:yaml.org,2002:set",{kind:"mapping",resolve:function(e){if(null===e)return!0;var n=e;for(var r in n)if(t.call(n,r)&&null!==n[r])return!1;return!0},construct:function(e){return null!==e?e:{}}})}function ge(){return P?B:(P=1,B=ue().extend({implicit:[ce(),se()],explicit:[pe(),fe(),de(),he()]}))}function me(){if(W)return G;function e(t){return(e="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(t)}W=1;var t=V(),n=J(),r=function(){if(a)return o;a=1;var e=V();function t(e,t,n,r,i){var o="",a="",l=Math.floor(i/2)-1;return r-t>l&&(t=r-l+(o=" ... ").length),n-r>l&&(n=r+l-(a=" ...").length),{str:o+e.slice(t,n).replace(/\t/g,"→")+a,pos:r-t+o.length}}function n(t,n){return e.repeat(" ",n-t.length)+t}return o=function(r,i){if(i=Object.create(i||null),!r.buffer)return null;i.maxLength||(i.maxLength=79),"number"!=typeof i.indent&&(i.indent=1),"number"!=typeof i.linesBefore&&(i.linesBefore=3),"number"!=typeof i.linesAfter&&(i.linesAfter=2);for(var o,a=/\r?\n|\r|\0/g,l=[0],u=[],c=-1;o=a.exec(r.buffer);)u.push(o.index),l.push(o.index+o[0].length),r.position<=o.index&&c<0&&(c=l.length-2);c<0&&(c=l.length-1);for(var s="",p=Math.min(r.line+i.linesAfter,u.length).toString().length,f=i.maxLength-(i.indent+p+3),d=1;d<=i.linesBefore&&!(c-d<0);d++){var h=t(r.buffer,l[c-d],u[c-d],r.position-(l[c]-l[c-d]),f);s=e.repeat(" ",i.indent)+n((r.line-d+1).toString(),p)+" | "+h.str+"\n"+s}var g=t(r.buffer,l[c],u[c],r.position,f);s+=e.repeat(" ",i.indent)+n((r.line+1).toString(),p)+" | "+g.str+"\n",s+=e.repeat("-",i.indent+p+3+g.pos)+"^\n";for(var m=1;m<=i.linesAfter&&!(c+m>=u.length);m++){var y=t(r.buffer,l[c+m],u[c+m],r.position-(l[c]-l[c+m]),f);s+=e.repeat(" ",i.indent)+n((r.line+m+1).toString(),p)+" | "+y.str+"\n"}return s.replace(/\n$/,"")}}(),i=ge(),l=Object.prototype.hasOwnProperty,u=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/,c=/[\x85\u2028\u2029]/,s=/[,\[\]{}]/,p=/^(?:!|!!|![0-9A-Za-z-]+!)$/,f=/^(?:!|[^,\[\]{}])(?:%[0-9a-f]{2}|[0-9a-z\-#;/?:@&=+$,_.!~*'()\[\]])*$/i;function d(e){return Object.prototype.toString.call(e)}function h(e){return 10===e||13===e}function g(e){return 9===e||32===e}function m(e){return 9===e||32===e||10===e||13===e}function y(e){return 44===e||91===e||93===e||123===e||125===e}function v(e){if(e>=48&&e<=57)return e-48;var t=32|e;return t>=97&&t<=102?t-97+10:-1}function b(e){return 120===e?2:117===e?4:85===e?8:0}function A(e){return e>=48&&e<=57?e-48:-1}function k(e){switch(e){case 48:return"\0";case 97:return" ";case 98:return"\b";case 116:case 9:return"\t";case 110:return"\n";case 118:return"\v";case 102:return"\f";case 114:return"\r";case 101:return"";case 32:return" ";case 34:return'"';case 47:return"/";case 92:return"\\";case 78:return"";case 95:return" ";case 76:return"\u2028";case 80:return"\u2029";default:return""}}function w(e){return e<=65535?String.fromCharCode(e):String.fromCharCode(55296+(e-65536>>10),56320+(e-65536&1023))}function x(e,t,n){"__proto__"===t?Object.defineProperty(e,t,{configurable:!0,enumerable:!0,writable:!0,value:n}):e[t]=n}for(var C=new Array(256),S=new Array(256),I=0;I<256;I++)C[I]=k(I)?1:0,S[I]=k(I);function T(e,t){this.input=e,this.filename=t.filename||null,this.schema=t.schema||i,this.onWarning=t.onWarning||null,this.legacy=t.legacy||!1,this.json=t.json||!1,this.listener=t.listener||null,this.maxDepth="number"==typeof t.maxDepth?t.maxDepth:100,this.maxTotalMergeKeys="number"==typeof t.maxTotalMergeKeys?t.maxTotalMergeKeys:1e4,this.implicitTypes=this.schema.compiledImplicit,this.typeMap=this.schema.compiledTypeMap,this.length=e.length,this.position=0,this.line=0,this.lineStart=0,this.lineIndent=0,this.depth=0,this.totalMergeKeys=0,this.firstTabInLine=-1,this.documents=[],this.anchorMapTransactions=[]}function O(e,t){var i={name:e.filename,buffer:e.input.slice(0,-1),position:e.position,line:e.line,column:e.position-e.lineStart};return i.snippet=r(i),new n(t,i)}function j(e,t){throw O(e,t)}function M(e,t){e.onWarning&&e.onWarning.call(null,O(e,t))}function F(e,t,n){var r=e.anchorMapTransactions;if(0!==r.length){var i=r[r.length-1];l.call(i,t)||(i[t]={existed:l.call(e.anchorMap,t),value:e.anchorMap[t]})}e.anchorMap[t]=n}function E(e){return{position:e.position,line:e.line,lineStart:e.lineStart,lineIndent:e.lineIndent,firstTabInLine:e.firstTabInLine,tag:e.tag,anchor:e.anchor,kind:e.kind,result:e.result}}function N(e,t){e.position=t.position,e.line=t.line,e.lineStart=t.lineStart,e.lineIndent=t.lineIndent,e.firstTabInLine=t.firstTabInLine,e.tag=t.tag,e.anchor=t.anchor,e.kind=t.kind,e.result=t.result}var L={YAML:function(e,t,n){null!==e.version&&j(e,"duplication of %YAML directive"),1!==n.length&&j(e,"YAML directive accepts exactly one argument");var r=/^([0-9]+)\.([0-9]+)$/.exec(n[0]);null===r&&j(e,"ill-formed argument of the YAML directive");var i=parseInt(r[1],10),o=parseInt(r[2],10);1!==i&&j(e,"unacceptable YAML version of the document"),e.version=n[0],e.checkLineBreaks=o<2,1!==o&&2!==o&&M(e,"unsupported YAML version of the document")},TAG:function(e,t,n){var r;2!==n.length&&j(e,"TAG directive accepts exactly two arguments");var i=n[0];r=n[1],p.test(i)||j(e,"ill-formed tag handle (first argument) of the TAG directive"),l.call(e.tagMap,i)&&j(e,'there is a previously declared suffix for "'+i+'" tag handle'),f.test(r)||j(e,"ill-formed tag prefix (second argument) of the TAG directive");try{r=decodeURIComponent(r)}catch(t){j(e,"tag prefix is malformed: "+r)}e.tagMap[i]=r}};function _(e,t,n,r){if(t<n){var i=e.input.slice(t,n);if(r)for(var o=0,a=i.length;o<a;o+=1){var l=i.charCodeAt(o);9===l||l>=32&&l<=1114111||j(e,"expected valid JSON character")}else u.test(i)&&j(e,"the stream contains non-printable characters");e.result+=i}}function D(e){e.totalMergeKeys++,-1!==e.maxTotalMergeKeys&&e.totalMergeKeys>e.maxTotalMergeKeys&&j(e,"merge keys exceeded maxTotalMergeKeys ("+e.maxTotalMergeKeys+")")}function U(e,n,r,i){t.isObject(r)||j(e,"cannot merge mappings; the provided source object is unacceptable"),D(e);for(var o=Object.keys(r),a=0,u=o.length;a<u;a+=1){var c=o[a];D(e),l.call(n,c)||(x(n,c,r[c]),i[c]=!0)}}function q(t,n,r,i,o,a,u,c,s){var p=function(t){if(Array.isArray(t)){for(var n="",r=0;r<t.length;r++){if(20===r||256===n.length)return n+"...";var i=t[r];if(Array.isArray(i))return null;r>0&&(n+=",");var o=256-n.length;if(null==i)i="";else if("object"===e(i)){var a=d(i);"[object Object]"===a?i="[object Object]":"[object Uint8Array]"===a&&(i="[Binary]")}var l=String(i);if(l.length>o)return n+l.slice(0,o)+"...";n+=l}return n}if("object"===e(t)&&null!==t){var u=d(t);if("[object Object]"===u)return"[object Object]";if("[object Uint8Array]"===u)return null}return String(t)}(o);if(null===p&&j(t,Array.isArray(o)?"nested arrays are not supported inside keys":"binary keys are not supported"),o=p,null===n&&(n={}),"tag:yaml.org,2002:merge"===i)if(Array.isArray(a)){a.length>100&&j(t,"abnormal merge sequence size");for(var f=0,h=a.length;f<h;f+=1)U(t,n,a[f],r)}else U(t,n,a,r);else t.json||l.call(r,o)||!l.call(n,o)||(t.line=u||t.line,t.lineStart=c||t.lineStart,t.position=s||t.position,j(t,"duplicated mapping key")),x(n,o,a),delete r[o];return n}function Y(e){var t=e.input.charCodeAt(e.position);10===t?e.position++:13===t?(e.position++,10===e.input.charCodeAt(e.position)&&e.position++):j(e,"a line break is expected"),e.line+=1,e.lineStart=e.position,e.firstTabInLine=-1}function K(e,t,n){for(var r=0,i=e.input.charCodeAt(e.position);0!==i;){for(;g(i);)9===i&&-1===e.firstTabInLine&&(e.firstTabInLine=e.position),i=e.input.charCodeAt(++e.position);if(t&&35===i)do{i=e.input.charCodeAt(++e.position)}while(10!==i&&13!==i&&0!==i);if(!h(i))break;for(Y(e),i=e.input.charCodeAt(e.position),r++,e.lineIndent=0;32===i;)e.lineIndent++,i=e.input.charCodeAt(++e.position)}return-1!==n&&0!==r&&e.lineIndent<n&&M(e,"deficient indentation"),r}function R(e){var t=e.position,n=e.input.charCodeAt(t);return!(45!==n&&46!==n||n!==e.input.charCodeAt(t+1)||n!==e.input.charCodeAt(t+2)||(t+=3,0!==(n=e.input.charCodeAt(t))&&!m(n)))}function H(e,n){1===n?e.result+=" ":n>1&&(e.result+=t.repeat("\n",n-1))}function B(e,t){var n=e.tag,r=e.anchor,i=[],o=!1;if(-1!==e.firstTabInLine)return!1;null!==e.anchor&&F(e,e.anchor,i);for(var a=e.input.charCodeAt(e.position);0!==a&&(-1!==e.firstTabInLine&&(e.position=e.firstTabInLine,j(e,"tab characters must not be used in indentation")),45===a);){if(!m(e.input.charCodeAt(e.position+1)))break;if(o=!0,e.position++,K(e,!0,-1)&&e.lineIndent<=t)i.push(null),a=e.input.charCodeAt(e.position);else{var l=e.line;if(Q(e,t,3,!1,!0),i.push(e.result),K(e,!0,-1),a=e.input.charCodeAt(e.position),(e.line===l||e.lineIndent>t)&&0!==a)j(e,"bad indentation of a sequence entry");else if(e.lineIndent<t)break}}return!!o&&(e.tag=n,e.anchor=r,e.kind="sequence",e.result=i,!0)}function P(e,t,n){var r,i,o,a,l=e.tag,u=e.anchor,c={},s=Object.create(null),p=null,f=null,d=null,h=!1,y=!1;if(-1!==e.firstTabInLine)return!1;null!==e.anchor&&F(e,e.anchor,c);for(var v=e.input.charCodeAt(e.position);0!==v;){h||-1===e.firstTabInLine||(e.position=e.firstTabInLine,j(e,"tab characters must not be used in indentation"));var b=e.input.charCodeAt(e.position+1),A=e.line;if(63!==v&&58!==v||!m(b)){if(i=e.line,o=e.lineStart,a=e.position,!Q(e,n,2,!1,!0))break;if(e.line===A){for(v=e.input.charCodeAt(e.position);g(v);)v=e.input.charCodeAt(++e.position);if(58===v)m(v=e.input.charCodeAt(++e.position))||j(e,"a whitespace character is expected after the key-value separator within a block mapping"),h&&(q(e,c,s,p,f,null,i,o,a),p=f=d=null),y=!0,h=!1,r=!1,p=e.tag,f=e.result;else{if(!y)return e.tag=l,e.anchor=u,!0;j(e,"can not read an implicit mapping pair; a colon is missed")}}else{if(!y)return e.tag=l,e.anchor=u,!0;j(e,"can not read a block mapping entry; a multiline key may not be an implicit key")}}else 63===v?(h&&(q(e,c,s,p,f,null,i,o,a),p=f=d=null),y=!0,h=!0,r=!0):h?(h=!1,r=!0):j(e,"incomplete explicit mapping pair; a key node is missed; or followed by a non-tabulated empty line"),e.position+=1,v=b;if((e.line===A||e.lineIndent>t)&&(h&&(i=e.line,o=e.lineStart,a=e.position),Q(e,t,4,!0,r)&&(h?f=e.result:d=e.result),h||(q(e,c,s,p,f,d,i,o,a),p=f=d=null),K(e,!0,-1),v=e.input.charCodeAt(e.position)),(e.line===A||e.lineIndent>t)&&0!==v)j(e,"bad indentation of a mapping entry");else if(e.lineIndent<t)break}return h&&q(e,c,s,p,f,null,i,o,a),y&&(e.tag=l,e.anchor=u,e.kind="mapping",e.result=c),y}function $(e){var t,n,r=!1,i=!1,o=e.input.charCodeAt(e.position);if(33!==o)return!1;null!==e.tag&&j(e,"duplication of a tag property"),60===(o=e.input.charCodeAt(++e.position))?(r=!0,o=e.input.charCodeAt(++e.position)):33===o?(i=!0,t="!!",o=e.input.charCodeAt(++e.position)):t="!";var a=e.position;if(r){do{o=e.input.charCodeAt(++e.position)}while(0!==o&&62!==o);e.position<e.length?(n=e.input.slice(a,e.position),o=e.input.charCodeAt(++e.position)):j(e,"unexpected end of the stream within a verbatim tag")}else{for(;0!==o&&!m(o);)33===o&&(i?j(e,"tag suffix cannot contain exclamation marks"):(t=e.input.slice(a-1,e.position+1),p.test(t)||j(e,"named tag handle cannot contain such characters"),i=!0,a=e.position+1)),o=e.input.charCodeAt(++e.position);n=e.input.slice(a,e.position),s.test(n)&&j(e,"tag suffix cannot contain flow indicator characters")}n&&!f.test(n)&&j(e,"tag name cannot contain such characters: "+n);try{n=decodeURIComponent(n)}catch(t){j(e,"tag name is malformed: "+n)}return r?e.tag=n:l.call(e.tagMap,t)?e.tag=e.tagMap[t]+n:"!"===t?e.tag="!"+n:"!!"===t?e.tag="tag:yaml.org,2002:"+n:j(e,'undeclared tag handle "'+t+'"'),!0}function Z(e){var t=e.input.charCodeAt(e.position);if(38!==t)return!1;null!==e.anchor&&j(e,"duplication of an anchor property"),t=e.input.charCodeAt(++e.position);for(var n=e.position;0!==t&&!m(t)&&!y(t);)t=e.input.charCodeAt(++e.position);return e.position===n&&j(e,"name of an anchor node must contain at least one character"),e.anchor=e.input.slice(n,e.position),!0}function z(e,t,n,r){var i=E(e);return function(e){e.anchorMapTransactions.push(Object.create(null))}(e),N(e,t),e.tag=null,e.anchor=null,e.kind=null,e.result=null,P(e,n,r)&&"mapping"===e.kind?(function(e){var t=e.anchorMapTransactions.pop(),n=e.anchorMapTransactions;if(0!==n.length)for(var r=n[n.length-1],i=Object.keys(t),o=0,a=i.length;o<a;o+=1){var u=i[o];l.call(r,u)||(r[u]=t[u])}}(e),!0):(function(e){for(var t=e.anchorMapTransactions.pop(),n=Object.keys(t),r=n.length-1;r>=0;r-=1){var i=t[n[r]];i.existed?e.anchorMap[n[r]]=i.value:delete e.anchorMap[n[r]]}}(e),N(e,i),!1)}function Q(e,n,r,i,o){var a,u,c,s,p,f=1,d=!1,k=!1,x=null;e.depth>=e.maxDepth&&j(e,"nesting exceeded maxDepth ("+e.maxDepth+")"),e.depth+=1,null!==e.listener&&e.listener("open",e),e.tag=null,e.anchor=null,e.kind=null,e.result=null;var I=a=u=4===r||3===r;if(i&&K(e,!0,-1)&&(d=!0,e.lineIndent>n?f=1:e.lineIndent===n?f=0:e.lineIndent<n&&(f=-1)),1===f)for(;;){var T=e.input.charCodeAt(e.position),O=E(e);if(d&&(33===T&&null!==e.tag||38===T&&null!==e.anchor))break;if(!$(e)&&!Z(e))break;null===x&&(x=O),K(e,!0,-1)?(d=!0,u=I,e.lineIndent>n?f=1:e.lineIndent===n?f=0:e.lineIndent<n&&(f=-1)):u=!1}if(u&&(u=d||o),1===f||4===r)if(s=1===r||2===r?n:n+1,p=e.position-e.lineStart,1===f)if(u&&(B(e,p)||P(e,p,s))||function(e,t){var n,r,i,o,a,l,u,c,s,p,f,d=!0,h=e.tag,g=e.anchor,y=Object.create(null),v=e.input.charCodeAt(e.position);if(91===v)a=93,c=!1,o=[];else{if(123!==v)return!1;a=125,c=!0,o={}}for(null!==e.anchor&&F(e,e.anchor,o),v=e.input.charCodeAt(++e.position);0!==v;){if(K(e,!0,t),(v=e.input.charCodeAt(e.position))===a)return e.position++,e.tag=h,e.anchor=g,e.kind=c?"mapping":"sequence",e.result=o,!0;d?44===v&&j(e,"expected the node content, but found ','"):j(e,"missed comma between flow collection entries"),f=null,l=u=!1,63===v&&m(e.input.charCodeAt(e.position+1))&&(l=u=!0,e.position++,K(e,!0,t)),n=e.line,r=e.lineStart,i=e.position,Q(e,t,1,!1,!0),p=e.tag,s=e.result,K(e,!0,t),v=e.input.charCodeAt(e.position),!u&&e.line!==n||58!==v||(l=!0,v=e.input.charCodeAt(++e.position),K(e,!0,t),Q(e,t,1,!1,!0),f=e.result),c?q(e,o,y,p,s,f,n,r,i):l?o.push(q(e,null,y,p,s,f,n,r,i)):o.push(s),K(e,!0,t),44===(v=e.input.charCodeAt(e.position))?(d=!0,v=e.input.charCodeAt(++e.position)):d=!1}j(e,"unexpected end of the stream within a flow collection")}(e,s))k=!0;else{var M=e.input.charCodeAt(e.position);null!==x&&I&&!u&&124!==M&&62!==M&&z(e,x,x.position-x.lineStart,s)||a&&function(e,n){var r,i,o=1,a=!1,l=!1,u=n,c=0,s=!1,p=e.input.charCodeAt(e.position);if(124===p)r=!1;else{if(62!==p)return!1;r=!0}for(e.kind="scalar",e.result="";0!==p;)if(43===(p=e.input.charCodeAt(++e.position))||45===p)1===o?o=43===p?3:2:j(e,"repeat of a chomping mode identifier");else{if(!((i=A(p))>=0))break;0===i?j(e,"bad explicit indentation width of a block scalar; it cannot be less than one"):l?j(e,"repeat of an indentation width identifier"):(u=n+i-1,l=!0)}if(g(p)){do{p=e.input.charCodeAt(++e.position)}while(g(p));if(35===p)do{p=e.input.charCodeAt(++e.position)}while(!h(p)&&0!==p)}for(;0!==p;){for(Y(e),e.lineIndent=0,p=e.input.charCodeAt(e.position);(!l||e.lineIndent<u)&&32===p;)e.lineIndent++,p=e.input.charCodeAt(++e.position);if(!l&&e.lineIndent>u&&(u=e.lineIndent),h(p))c++;else{if(l||0!==u||j(e,"missing indentation for block scalar"),e.lineIndent<u){3===o?e.result+=t.repeat("\n",a?1+c:c):1===o&&a&&(e.result+="\n");break}r?g(p)?(s=!0,e.result+=t.repeat("\n",a?1+c:c)):s?(s=!1,e.result+=t.repeat("\n",c+1)):0===c?a&&(e.result+=" "):e.result+=t.repeat("\n",c):e.result+=t.repeat("\n",a?1+c:c),a=!0,l=!0,c=0;for(var f=e.position;!h(p)&&0!==p;)p=e.input.charCodeAt(++e.position);_(e,f,e.position,!1)}}return!0}(e,s)||function(e,t){var n,r,i=e.input.charCodeAt(e.position);if(39!==i)return!1;for(e.kind="scalar",e.result="",e.position++,n=r=e.position;0!==(i=e.input.charCodeAt(e.position));)if(39===i){if(_(e,n,e.position,!0),39!==(i=e.input.charCodeAt(++e.position)))return!0;n=e.position,e.position++,r=e.position}else h(i)?(_(e,n,r,!0),H(e,K(e,!1,t)),n=r=e.position):e.position===e.lineStart&&R(e)?j(e,"unexpected end of the document within a single quoted scalar"):(e.position++,g(i)||(r=e.position));j(e,"unexpected end of the stream within a single quoted scalar")}(e,s)||function(e,t){var n,r,i,o=e.input.charCodeAt(e.position);if(34!==o)return!1;for(e.kind="scalar",e.result="",e.position++,n=r=e.position;0!==(o=e.input.charCodeAt(e.position));){if(34===o)return _(e,n,e.position,!0),e.position++,!0;if(92===o){if(_(e,n,e.position,!0),h(o=e.input.charCodeAt(++e.position)))K(e,!1,t);else if(o<256&&C[o])e.result+=S[o],e.position++;else if((i=b(o))>0){for(var a=i,l=0;a>0;a--)(i=v(o=e.input.charCodeAt(++e.position)))>=0?l=(l<<4)+i:j(e,"expected hexadecimal character");e.result+=w(l),e.position++}else j(e,"unknown escape sequence");n=r=e.position}else h(o)?(_(e,n,r,!0),H(e,K(e,!1,t)),n=r=e.position):e.position===e.lineStart&&R(e)?j(e,"unexpected end of the document within a double quoted scalar"):(e.position++,g(o)||(r=e.position))}j(e,"unexpected end of the stream within a double quoted scalar")}(e,s)?k=!0:!function(e){var t=e.input.charCodeAt(e.position);if(42!==t)return!1;t=e.input.charCodeAt(++e.position);for(var n=e.position;0!==t&&!m(t)&&!y(t);)t=e.input.charCodeAt(++e.position);e.position===n&&j(e,"name of an alias node must contain at least one character");var r=e.input.slice(n,e.position);return l.call(e.anchorMap,r)||j(e,'unidentified alias "'+r+'"'),e.result=e.anchorMap[r],K(e,!0,-1),!0}(e)?function(e,t,n){var r,i,o,a,l,u,c=e.kind,s=e.result,p=e.input.charCodeAt(e.position);if(m(p)||y(p)||35===p||38===p||42===p||33===p||124===p||62===p||39===p||34===p||37===p||64===p||96===p)return!1;if(63===p||45===p){var f=e.input.charCodeAt(e.position+1);if(m(f)||n&&y(f))return!1}for(e.kind="scalar",e.result="",r=i=e.position,o=!1;0!==p;){if(58===p){var d=e.input.charCodeAt(e.position+1);if(m(d)||n&&y(d))break}else if(35===p){if(m(e.input.charCodeAt(e.position-1)))break}else{if(e.position===e.lineStart&&R(e)||n&&y(p))break;if(h(p)){if(a=e.line,l=e.lineStart,u=e.lineIndent,K(e,!1,-1),e.lineIndent>=t){o=!0,p=e.input.charCodeAt(e.position);continue}e.position=i,e.line=a,e.lineStart=l,e.lineIndent=u;break}}o&&(_(e,r,i,!1),H(e,e.line-a),r=i=e.position,o=!1),g(p)||(i=e.position+1),p=e.input.charCodeAt(++e.position)}return _(e,r,i,!1),!!e.result||(e.kind=c,e.result=s,!1)}(e,s,1===r)&&(k=!0,null===e.tag&&(e.tag="?")):(k=!0,null===e.tag&&null===e.anchor||j(e,"alias node should not have any properties")),null!==e.anchor&&F(e,e.anchor,e.result)}else 0===f&&(k=u&&B(e,p));if(null===e.tag)null!==e.anchor&&F(e,e.anchor,e.result);else if("?"===e.tag){null!==e.result&&"scalar"!==e.kind&&j(e,'unacceptable node kind for !<?> tag; it should be "scalar", not "'+e.kind+'"');for(var N=0,L=e.implicitTypes.length;N<L;N+=1)if((c=e.implicitTypes[N]).resolve(e.result)){e.result=c.construct(e.result),e.tag=c.tag,null!==e.anchor&&F(e,e.anchor,e.result);break}}else if("!"!==e.tag){if(l.call(e.typeMap[e.kind||"fallback"],e.tag))c=e.typeMap[e.kind||"fallback"][e.tag];else{c=null;for(var D=e.typeMap.multi[e.kind||"fallback"],U=0,W=D.length;U<W;U+=1)if(e.tag.slice(0,D[U].tag.length)===D[U].tag){c=D[U];break}}c||j(e,"unknown tag !<"+e.tag+">"),null!==e.result&&c.kind!==e.kind&&j(e,"unacceptable node kind for !<"+e.tag+'> tag; it should be "'+c.kind+'", not "'+e.kind+'"'),c.resolve(e.result,e.tag)?(e.result=c.construct(e.result,e.tag),null!==e.anchor&&F(e,e.anchor,e.result)):j(e,"cannot resolve a node with !<"+e.tag+"> explicit tag")}return null!==e.listener&&e.listener("close",e),e.depth-=1,null!==e.tag||null!==e.anchor||k}function X(e){var t,n=e.position,r=!1;for(e.version=null,e.checkLineBreaks=e.legacy,e.tagMap=Object.create(null),e.anchorMap=Object.create(null);0!==(t=e.input.charCodeAt(e.position))&&(K(e,!0,-1),t=e.input.charCodeAt(e.position),!(e.lineIndent>0||37!==t));){r=!0,t=e.input.charCodeAt(++e.position);for(var i=e.position;0!==t&&!m(t);)t=e.input.charCodeAt(++e.position);var o=e.input.slice(i,e.position),a=[];for(o.length<1&&j(e,"directive name must not be less than one character in length");0!==t;){for(;g(t);)t=e.input.charCodeAt(++e.position);if(35===t){do{t=e.input.charCodeAt(++e.position)}while(0!==t&&!h(t));break}if(h(t))break;for(i=e.position;0!==t&&!m(t);)t=e.input.charCodeAt(++e.position);a.push(e.input.slice(i,e.position))}0!==t&&Y(e),l.call(L,o)?L[o](e,o,a):M(e,'unknown document directive "'+o+'"')}K(e,!0,-1),0===e.lineIndent&&45===e.input.charCodeAt(e.position)&&45===e.input.charCodeAt(e.position+1)&&45===e.input.charCodeAt(e.position+2)?(e.position+=3,K(e,!0,-1)):r&&j(e,"directives end mark is expected"),Q(e,e.lineIndent-1,4,!1,!0),K(e,!0,-1),e.checkLineBreaks&&c.test(e.input.slice(n,e.position))&&M(e,"non-ASCII line breaks are interpreted as content"),e.documents.push(e.result),e.position===e.lineStart&&R(e)?46===e.input.charCodeAt(e.position)&&(e.position+=3,K(e,!0,-1)):e.position<e.length-1&&j(e,"end of the stream or a document separator is expected")}function ee(e,t){t=t||{},0!==(e=String(e)).length&&(10!==e.charCodeAt(e.length-1)&&13!==e.charCodeAt(e.length-1)&&(e+="\n"),65279===e.charCodeAt(0)&&(e=e.slice(1)));var n=new T(e,t),r=e.indexOf("\0");for(-1!==r&&(n.position=r,j(n,"null byte is not allowed in input")),n.input+="\0";32===n.input.charCodeAt(n.position);)n.lineIndent+=1,n.position+=1;for(;n.position<n.length-1;)X(n);return n.documents}return G.loadAll=function(t,n,r){null!==n&&"object"===e(n)&&void 0===r&&(r=n,n=null);var i=ee(t,r);if("function"!=typeof n)return i;for(var o=0,a=i.length;o<a;o+=1)n(i[o])},G.load=function(e,t){var r=ee(e,t);if(0!==r.length){if(1===r.length)return r[0];throw new n("expected a single document in the stream, but found more")}},G}var ye,ve,be={};function Ae(){if(ye)return be;function e(t){return(e="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(t)}ye=1;var t=V(),n=J(),r=ge(),i=Object.prototype.toString,o=Object.prototype.hasOwnProperty,a=65279,l={0:"\\0",7:"\\a",8:"\\b",9:"\\t",10:"\\n",11:"\\v",12:"\\f",13:"\\r",27:"\\e",34:'\\"',92:"\\\\",133:"\\N",160:"\\_",8232:"\\L",8233:"\\P"},u=["y","Y","yes","Yes","YES","on","On","ON","n","N","no","No","NO","off","Off","OFF"],c=/^[-+]?[0-9_]+(?::[0-9_]+)+(?:\.[0-9_]*)?$/;function s(e){var r,i,o=e.toString(16).toUpperCase();if(e<=255)r="x",i=2;else if(e<=65535)r="u",i=4;else{if(!(e<=4294967295))throw new n("code point within a string may not be greater than 0xFFFFFFFF");r="U",i=8}return"\\"+r+t.repeat("0",i-o.length)+o}function p(e){this.schema=e.schema||r,this.indent=Math.max(1,e.indent||2),this.noArrayIndent=e.noArrayIndent||!1,this.skipInvalid=e.skipInvalid||!1,this.flowLevel=t.isNothing(e.flowLevel)?-1:e.flowLevel,this.styleMap=function(e,t){if(null===t)return{};for(var n={},r=Object.keys(t),i=0,a=r.length;i<a;i+=1){var l=r[i],u=String(t[l]);"!!"===l.slice(0,2)&&(l="tag:yaml.org,2002:"+l.slice(2));var c=e.compiledTypeMap.fallback[l];c&&o.call(c.styleAliases,u)&&(u=c.styleAliases[u]),n[l]=u}return n}(this.schema,e.styles||null),this.sortKeys=e.sortKeys||!1,this.lineWidth=e.lineWidth||80,this.noRefs=e.noRefs||!1,this.noCompatMode=e.noCompatMode||!1,this.condenseFlow=e.condenseFlow||!1,this.quotingType='"'===e.quotingType?2:1,this.forceQuotes=e.forceQuotes||!1,this.replacer="function"==typeof e.replacer?e.replacer:null,this.implicitTypes=this.schema.compiledImplicit,this.explicitTypes=this.schema.compiledExplicit,this.tag=null,this.result="",this.duplicates=[],this.usedDuplicates=null}function f(e,n){for(var r=t.repeat(" ",n),i=0,o="",a=e.length;i<a;){var l=void 0,u=e.indexOf("\n",i);-1===u?(l=e.slice(i),i=a):(l=e.slice(i,u+1),i=u+1),l.length&&"\n"!==l&&(o+=r),o+=l}return o}function d(e,n){return"\n"+t.repeat(" ",e.indent*n)}function h(e){return 32===e||9===e}function g(e){return e>=32&&e<=126||e>=161&&e<=55295&&8232!==e&&8233!==e||e>=57344&&e<=65533&&e!==a||e>=65536&&e<=1114111}function m(e){return g(e)&&e!==a&&13!==e&&10!==e}function y(e,t,n){var r=m(e),i=r&&!h(e);return(n?r:r&&44!==e&&91!==e&&93!==e&&123!==e&&125!==e)&&35!==e&&!(58===t&&!i)||m(t)&&!h(t)&&35===e||58===t&&i}function v(e,t){var n,r=e.charCodeAt(t);return r>=55296&&r<=56319&&t+1<e.length&&(n=e.charCodeAt(t+1))>=56320&&n<=57343?1024*(r-55296)+n-56320+65536:r}function b(e){return/^\n* /.test(e)}function A(e,t,n,r,i,o,l,u){var c,s,p=0,f=null,d=!1,m=!1,A=-1!==r,k=-1,w=g(s=v(e,0))&&s!==a&&!h(s)&&45!==s&&63!==s&&58!==s&&44!==s&&91!==s&&93!==s&&123!==s&&125!==s&&35!==s&&38!==s&&42!==s&&33!==s&&124!==s&&61!==s&&62!==s&&39!==s&&34!==s&&37!==s&&64!==s&&96!==s&&function(e){return!h(e)&&58!==e}(v(e,e.length-1));if(t||l)for(c=0;c<e.length;p>=65536?c+=2:c++){if(!g(p=v(e,c)))return 5;w=w&&y(p,f,u),f=p}else{for(c=0;c<e.length;p>=65536?c+=2:c++){if(10===(p=v(e,c)))d=!0,A&&(m=m||c-k-1>r&&" "!==e[k+1],k=c);else if(!g(p))return 5;w=w&&y(p,f,u),f=p}m=m||A&&c-k-1>r&&" "!==e[k+1]}return d||m?n>9&&b(e)?5:l?2===o?5:2:m?4:3:!w||l||i(e)?2===o?5:2:1}function k(e,t,r,i,o){e.dump=function(){if(0===t.length)return 2===e.quotingType?'""':"''";if(!e.noCompatMode&&(-1!==u.indexOf(t)||c.test(t)))return 2===e.quotingType?'"'+t+'"':"'"+t+"'";var a=e.indent*Math.max(1,r),p=-1===e.lineWidth?-1:Math.max(Math.min(e.lineWidth,40),e.lineWidth-a),d=i||e.flowLevel>-1&&r>=e.flowLevel;switch(A(t,d,e.indent,p,function(t){return function(e,t){for(var n=0,r=e.implicitTypes.length;n<r;n+=1)if(e.implicitTypes[n].resolve(t))return!0;return!1}(e,t)},e.quotingType,e.forceQuotes&&!i,o)){case 1:return t;case 2:return"'"+t.replace(/'/g,"''")+"'";case 3:return"|"+w(t,e.indent)+x(f(t,a));case 4:return">"+w(t,e.indent)+x(f(function(e,t){var n,r,i=/(\n+)([^\n]*)/g,o=(l=e.indexOf("\n"),l=-1!==l?l:e.length,i.lastIndex=l,C(e.slice(0,l),t)),a="\n"===e[0]||" "===e[0];var l;for(;r=i.exec(e);){var u=r[1],c=r[2];n=" "===c[0],o+=u+(a||n||""===c?"":"\n")+C(c,t),a=n}return o}(t,p),a));case 5:return'"'+function(e){for(var t="",n=0,r=0;r<e.length;n>=65536?r+=2:r++){n=v(e,r);var i=l[n];!i&&g(n)?(t+=e[r],n>=65536&&(t+=e[r+1])):t+=i||s(n)}return t}(t)+'"';default:throw new n("impossible error: invalid scalar style")}}()}function w(e,t){var n=b(e)?String(t):"",r="\n"===e[e.length-1];return n+(r&&("\n"===e[e.length-2]||"\n"===e)?"+":r?"":"-")+"\n"}function x(e){return"\n"===e[e.length-1]?e.slice(0,-1):e}function C(e,t){if(""===e||" "===e[0])return e;for(var n,r,i=/ [^ ]/g,o=0,a=0,l=0,u="";n=i.exec(e);)(l=n.index)-o>t&&(r=a>o?a:l,u+="\n"+e.slice(o,r),o=r+1),a=l;return u+="\n",e.length-o>t&&a>o?u+=e.slice(o,a)+"\n"+e.slice(a+1):u+=e.slice(o),u.slice(1)}function S(e,t,n,r){for(var i="",o=e.tag,a=0,l=n.length;a<l;a+=1){var u=n[a];e.replacer&&(u=e.replacer.call(n,String(a),u)),(T(e,t+1,u,!0,!0,!1,!0)||void 0===u&&T(e,t+1,null,!0,!0,!1,!0))&&(r&&""===i||(i+=d(e,t)),e.dump&&10===e.dump.charCodeAt(0)?i+="-":i+="- ",i+=e.dump)}e.tag=o,e.dump=i||"[]"}function I(t,r,a){for(var l=a?t.explicitTypes:t.implicitTypes,u=0,c=l.length;u<c;u+=1){var s=l[u];if((s.instanceOf||s.predicate)&&(!s.instanceOf||"object"===e(r)&&r instanceof s.instanceOf)&&(!s.predicate||s.predicate(r))){if(a?s.multi&&s.representName?t.tag=s.representName(r):t.tag=s.tag:t.tag="?",s.represent){var p=t.styleMap[s.tag]||s.defaultStyle,f=void 0;if("[object Function]"===i.call(s.represent))f=s.represent(r,p);else{if(!o.call(s.represent,p))throw new n("!<"+s.tag+'> tag resolver accepts not "'+p+'" style');f=s.represent[p](r,p)}t.dump=f}return!0}}return!1}function T(e,t,r,o,a,l,u){e.tag=null,e.dump=r,I(e,r,!1)||I(e,r,!0);var c=i.call(e.dump),s=o;o&&(o=e.flowLevel<0||e.flowLevel>t);var p,f,h="[object Object]"===c||"[object Array]"===c;if(h&&(f=-1!==(p=e.duplicates.indexOf(r))),(null!==e.tag&&"?"!==e.tag||f||2!==e.indent&&t>0)&&(a=!1),f&&e.usedDuplicates[p])e.dump="*ref_"+p;else{if(h&&f&&!e.usedDuplicates[p]&&(e.usedDuplicates[p]=!0),"[object Object]"===c)o&&0!==Object.keys(e.dump).length?(!function(e,t,r,i){var o="",a=e.tag,l=Object.keys(r);if(!0===e.sortKeys)l.sort();else if("function"==typeof e.sortKeys)l.sort(e.sortKeys);else if(e.sortKeys)throw new n("sortKeys must be a boolean or a function");for(var u=0,c=l.length;u<c;u+=1){var s="";i&&""===o||(s+=d(e,t));var p=l[u],f=r[p];if(e.replacer&&(f=e.replacer.call(r,p,f)),T(e,t+1,p,!0,!0,!0)){var h=null!==e.tag&&"?"!==e.tag||e.dump&&e.dump.length>1024;h&&(e.dump&&10===e.dump.charCodeAt(0)?s+="?":s+="? "),s+=e.dump,h&&(s+=d(e,t)),T(e,t+1,f,!0,h)&&(e.dump&&10===e.dump.charCodeAt(0)?s+=":":s+=": ",o+=s+=e.dump)}}e.tag=a,e.dump=o||"{}"}(e,t,e.dump,a),f&&(e.dump="&ref_"+p+e.dump)):(!function(e,t,n){for(var r="",i=e.tag,o=Object.keys(n),a=0,l=o.length;a<l;a+=1){var u="";""!==r&&(u+=", "),e.condenseFlow&&(u+='"');var c=o[a],s=n[c];e.replacer&&(s=e.replacer.call(n,c,s)),T(e,t,c,!1,!1)&&(e.dump.length>1024&&(u+="? "),u+=e.dump+(e.condenseFlow?'"':"")+":"+(e.condenseFlow?"":" "),T(e,t,s,!1,!1)&&(r+=u+=e.dump))}e.tag=i,e.dump="{"+r+"}"}(e,t,e.dump),f&&(e.dump="&ref_"+p+" "+e.dump));else if("[object Array]"===c)o&&0!==e.dump.length?(e.noArrayIndent&&!u&&t>0?S(e,t-1,e.dump,a):S(e,t,e.dump,a),f&&(e.dump="&ref_"+p+e.dump)):(!function(e,t,n){for(var r="",i=e.tag,o=0,a=n.length;o<a;o+=1){var l=n[o];e.replacer&&(l=e.replacer.call(n,String(o),l)),(T(e,t,l,!1,!1)||void 0===l&&T(e,t,null,!1,!1))&&(""!==r&&(r+=","+(e.condenseFlow?"":" ")),r+=e.dump)}e.tag=i,e.dump="["+r+"]"}(e,t,e.dump),f&&(e.dump="&ref_"+p+" "+e.dump));else{if("[object String]"!==c){if("[object Undefined]"===c)return!1;if(e.skipInvalid)return!1;throw new n("unacceptable kind of an object to dump "+c)}"?"!==e.tag&&k(e,e.dump,t,l,s)}if(null!==e.tag&&"?"!==e.tag){var g=encodeURI("!"===e.tag[0]?e.tag.slice(1):e.tag).replace(/!/g,"%21");g="!"===e.tag[0]?"!"+g:"tag:yaml.org,2002:"===g.slice(0,18)?"!!"+g.slice(18):"!<"+g+">",e.dump=g+" "+e.dump}}return!0}function O(e,t){var n=[],r=[];j(e,n,r);for(var i=r.length,o=0;o<i;o+=1)t.duplicates.push(n[r[o]]);t.usedDuplicates=new Array(i)}function j(t,n,r){if(null!==t&&"object"===e(t)){var i=n.indexOf(t);if(-1!==i)-1===r.indexOf(i)&&r.push(i);else if(n.push(t),Array.isArray(t))for(var o=0,a=t.length;o<a;o+=1)j(t[o],n,r);else for(var l=Object.keys(t),u=0,c=l.length;u<c;u+=1)j(t[l[u]],n,r)}}return be.dump=function(e,t){var n=new p(t=t||{});n.noRefs||O(e,n);var r=e;return n.replacer&&(r=n.replacer.call({"":r},"",r)),T(n,0,r,!0,!0)?n.dump+"\n":""},be}var ke=t(function(){if(ve)return $;ve=1;var e=me(),t=Ae();function n(e,t){return function(){throw new Error("Function yaml."+e+" is removed in js-yaml 4. Use yaml."+t+" instead, which is now safe by default.")}}return $.Type=z(),$.Schema=Q(),$.FAILSAFE_SCHEMA=ne(),$.JSON_SCHEMA=le(),$.CORE_SCHEMA=ue(),$.DEFAULT_SCHEMA=ge(),$.load=e.load,$.loadAll=e.loadAll,$.dump=t.dump,$.YAMLException=J(),$.types={binary:pe(),float:ae(),map:te(),null:re(),pairs:de(),set:he(),timestamp:ce(),bool:ie(),int:oe(),merge:se(),omap:fe(),seq:ee(),str:X()},$.safeLoad=n("safeLoad","load"),$.safeLoadAll=n("safeLoadAll","loadAll"),$.safeDump=n("safeDump","dump"),$}()),we=ke.Type,xe=ke.Schema,Ce=ke.FAILSAFE_SCHEMA,Se=ke.JSON_SCHEMA,Ie=ke.CORE_SCHEMA,Te=ke.DEFAULT_SCHEMA,Oe=ke.load,je=ke.loadAll,Me=ke.dump,Fe=ke.YAMLException,Ee=ke.types,Ne=ke.safeLoad,Le=ke.safeLoadAll,_e=ke.safeDump;e.CORE_SCHEMA=Ie,e.DEFAULT_SCHEMA=Te,e.FAILSAFE_SCHEMA=Ce,e.JSON_SCHEMA=Se,e.Schema=xe,e.Type=we,e.YAMLException=Fe,e.default=ke,e.dump=Me,e.load=Oe,e.loadAll=je,e.safeDump=_e,e.safeLoad=Ne,e.safeLoadAll=Le,e.types=Ee,Object.defineProperty(e,"__esModule",{value:!0})});
    return module.exports;
})();
