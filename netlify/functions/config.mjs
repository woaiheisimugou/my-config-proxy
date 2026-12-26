export default async (req, context) => {
  const url = new URL(req.url);
  const key = url.searchParams.get("key");
  const secret = process.env.SECRET;

  // 访问密码校验，未设置 SECRET 则跳过
  if (secret && key !== secret) {
    return new Response("Not Found", { status: 404 });
  }

  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER || "woaiheisimugou";
  const repo = process.env.GITHUB_REPO || "my-config";
  const file = process.env.GITHUB_FILE || "config.yaml";

  if (!token) {
    return new Response("Missing GITHUB_TOKEN", { status: 500 });
  }

  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${file}`;

  const res = await fetch(apiUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.raw",
      "User-Agent": "netlify-function",
    },
  });

  if (!res.ok) {
    return new Response(`Fetch failed: ${res.status}`, { status: res.status });
  }

  const body = await res.text();

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
};
