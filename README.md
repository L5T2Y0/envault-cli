# 🔐 Envault

一个安全、简单的 CLI 工具，用于管理多个项目和环境的环境变量。

## 为什么选择 Envault？

在不同项目和环境（开发、测试、生产）之间管理环境变量可能既繁琐又容易出错。Envault 通过以下方式简化这一过程：

- 🔒 **安全存储**：加密敏感配置数据
- 🚀 **快速切换**：一条命令即可切换环境
- 📦 **项目隔离**：每个项目的配置独立管理
- 🤝 **团队协作**：导出配置模板供团队共享
- 💻 **跨平台**：支持 Windows / macOS / Linux

## 安装

```bash
npm install -g envault
```

## 快速开始

```bash
# 在项目中初始化 envault
envault init

# 方式1: 手动添加环境配置
envault add development

# 方式2: 从现有 .env 文件导入
envault import production .env.prod

# 切换到指定环境
envault use development

# 列出所有环境
envault list

# 搜索环境变量
envault search API_KEY

# 编辑环境配置
envault edit development

# 备份配置
envault backup
```

## 命令说明

### `envault init`
在当前项目目录中初始化 envault。

### `envault add <name>`
添加新的环境配置。系统会提示你输入键值对。

### `envault import <name> [file]`
从 .env 文件导入环境变量。如果不指定文件路径，默认从当前目录的 .env 文件导入。

```bash
# 从当前目录的 .env 导入
envault import production

# 从指定文件导入
envault import staging .env.staging
```

### `envault edit <name>`
交互式编辑环境配置。可以添加、更新、删除变量或查看所有变量。

### `envault use <name>`
切换到指定环境。这将在项目中创建或更新 `.env` 文件。

### `envault list`
列出当前项目的所有可用环境配置。

### `envault search <keyword>`
在所有环境中搜索包含关键词的环境变量。

### `envault remove <name>`
删除指定的环境配置。

### `envault export [name]`
导出环境配置模板（出于安全考虑，值会被隐藏）。

### `envault backup`
创建当前配置的备份。

### `envault restore`
从之前的备份恢复配置。

## 配置说明

Envault 将配置存储在 `~/.envault/` 目录中。每个项目通过其路径标识，所有配置都经过加密处理以确保安全。

## 使用场景

- **多环境开发**：轻松在开发、测试和生产环境配置之间切换
- **团队入职**：与新团队成员共享配置模板
- **API 密钥管理**：安全存储和管理 API 密钥和密钥
- **微服务架构**：在一个地方管理多个服务的配置

## 安全性

- 所有敏感数据使用 AES-256 加密
- 配置文件存储在项目目录之外
- 永远不要将 `.env` 文件提交到版本控制系统

## 贡献

欢迎贡献！请随时提交 Pull Request。

## 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 支持与反馈
如 Envault 对你有帮助，欢迎在 GitHub 点亮 Star ⭐️ 支持！
有问题可提交 Issue，我们会及时回复。
