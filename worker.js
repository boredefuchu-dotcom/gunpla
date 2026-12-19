// Cloudflare Workers 用の中継（任意）。
// ブラウザから Yahoo!ショッピングAPIを直接呼べない場合だけ使います。
// 設定: 環境変数 YAHOO_APPID に Client ID、ALLOW_ORIGIN に公開URLのオリジン（例 https://ユーザー名.github.io）を入れる。
export default {
  async fetch(req, env) {
    const origin = env.ALLOW_ORIGIN || '*';
    const cors = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const jan = new URL(req.url).searchParams.get('jan') || '';
    if (!/^\d{8,13}$/.test(jan)) {
      return new Response(JSON.stringify({ error: 'bad jan' }), { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } });
    }
    const api = 'https://shopping.yahooapis.jp/ShoppingWebService/V3/itemSearch?appid=' +
      encodeURIComponent(env.YAHOO_APPID) + '&jan_code=' + jan + '&results=10';
    const r = await fetch(api);
    return new Response(await r.text(), {
      status: r.status,
      headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=86400' }
    });
  }
};
