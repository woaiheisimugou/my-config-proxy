# my-config-proxy

基于 Netlify Function 的私有配置中转服务。CMFA 通过带密钥的 URL 拉取 GitHub 私有仓库中的配置文件，Token 与访问密码均存放在 Netlify 环境变量中，不进入代码。

## 工作原理

```text
CMFA ──(?key=访问密码)──▶ Netlify Function ──(Bearer GITHUB_TOKEN)──▶ GitHub 私有仓库 config.yaml
```

- 公开仓库：存放中转函数代码（本仓库）
- 私有仓库：存放配置文件
- 鉴权：URL 中的 `?key=` 与 Netlify 环境变量 `SECRET` 比对
- 拉取：函数使用 `GITHUB_TOKEN` 调用 GitHub API 读取私有文件

## 目录结构

```text
.
├── netlify.toml              # 重定向规则、函数目录、esbuild 打包配置
├── public/
│   └── .gitkeep              # 保证发布目录存在
└── netlify/
    └── functions/
        └── config.mjs        # 核心函数：校验 key、拉取私有文件
```

## 部署

1. Fork 或克隆本仓库到自己的 GitHub 账号。
2. 在 Netlify 新建站点并关联该仓库。
3. 在 **Site settings → Environment variables** 中添加以下变量：

   - `GITHUB_TOKEN`：只读权限的 GitHub Token，用于拉取私有仓库（勾选 Contains secret values）
   - `SECRET`：CMFA 访问密码（勾选 Contains secret values）
   - `GITHUB_OWNER`：私有仓库所有者
   - `GITHUB_REPO`：私有仓库名
   - `GITHUB_FILE`：配置文件路径，如 `config.yaml`

4. 确认 **Site settings → Access & security → Visitor access** 为 **Public**，否则外部请求会被拦截成 HTML 登录页。
5. 触发部署。

## 使用

CMFA 中填写：

```text
https://<你的站点名>.netlify.app/.netlify/functions/config?key=<你的SECRET>
```

- 带正确 `?key=` → 返回 YAML 内容
- 不带或 `key` 错误 → 返回 `Not Found`
- `/config?key=...` 也可用，但完整函数地址少一次重定向，更直接

## 维护

- **更换访问密码**：修改环境变量 `SECRET` → 重新部署
- **更新 GitHub Token**：修改环境变量 `GITHUB_TOKEN` → 重新部署
- **修改配置内容**：直接改私有仓库中的 `config.yaml`，无需重新部署（函数实时拉取）
- **冷启动**：免费版首次拉取可能慢 1～3 秒，属正常现象

## 故障排查

- **部署报 `public does not exist`**：发布目录指向 `public` 但目录不存在 → 保留 `public/.gitkeep`
- **CMFA 报 `cannot unmarshal !!str <!DOCTY...>`**：站点为 Private，请求被拦成 HTML 登录页 → 将 Visitor access 改为 Public
- **无痕浏览器提示 `This site is private`**：同上 → 同上
- **带 `?key=` 返回 YAML、不带返回 Not Found**：鉴权生效的正常表现 → 无需处理
