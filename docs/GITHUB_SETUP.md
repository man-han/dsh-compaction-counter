# GitHub 仓库准备与上传说明

这份说明给仓库创建者使用。目标：把本目录 `dsh-compaction-counter/` 原样上传成一个新的 GitHub 仓库，之后由助手完成本地 git 初始化和 push。

## 1. 建议的仓库信息

| 字段 | 建议值 |
|---|---|
| Repository name | `dsh-compaction-counter` |
| Description | `Show cumulative compaction count in the DeepSeek Harness composer dock.` |
| Visibility | Public（若暂时不想公开可先 Private，之后可改） |
| License | 建议 MIT；也可稍后决定，不阻塞创建 |
| Topics | `deepseek-harness`, `dsh-plugin`, `compaction`, `context-management` |
| Initialize | **不勾选** Add a README / .gitignore / license（避免与本地文件冲突；LICENSE 可之后补） |

## 2. 在网页上创建

1. 打开 https://github.com/new 。
2. Repository name 填 `dsh-compaction-counter`。
3. Description 填上面的英文描述。
4. 选择 Public 或 Private。
5. **不要**勾选 "Add a README file"、"Add .gitignore"、"Choose a license"。
6. 点击 **Create repository**。
7. 创建成功后，复制仓库地址，形如：

```text
https://github.com/<你的账号>/dsh-compaction-counter.git
```

把这个地址发给助手。

## 3. 创建后助手会做什么

助手将在 `/home/hanman/project/dsh-optimize/dsh-compaction-counter/` 里执行：

```bash
git init -b main
git add .
git commit -m "feat: scaffold compaction counter plugin"
git remote add origin <仓库地址>
git push -u origin main
```

上传前会核对：

- 不包含 `.env`、token、DSH profile 配置、个人记忆库；
- `package.json` 的名称、`engines.dsh`、`dsh.bundle.patch` 和 `dsh.client` 字段完整；
- 目录里只有插件源码、文档、测试和图标。

## 4. 推送前的本机要求

- 当前目录已安装 git；
- GitHub 认证可用（HTTPS 凭据管理器、token，或 SSH key）；
- 如果需要 SSH，把仓库地址换成：

```text
git@github.com:<你的账号>/dsh-compaction-counter.git
```

## 5. 上传后建议做的设置

1. 在仓库首页确认 Description 与 Topics；
2. 如需开源许可证，添加 `LICENSE`（MIT），并在 `package.json` 增加 `"license": "MIT"`；
3. 发布第一个 Tag（例如 `v0.1.0`），后续可让 DSH 通过固定版本安装：
   ```bash
   git tag v0.1.0
   git push origin v0.1.0
   ```

## 6. 安全提醒

不要上传：

- `~/.dsh/` 下的配置或凭据；
- `~/.dsh/profiles/web/cordis.patch.yml`（可能含 QQ bot secret、provider key 等）；
- 公司内部 skill、PHA/Gerrit 凭据；
- 个人 Obsidian Vault 内容。

本仓库只包含浏览器 dock 控件、Host projection 和说明文档。
