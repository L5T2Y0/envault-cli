# 🔐 Envault

一个安全、简单的 CLI 工具，用于管理多个项目和环境的环境变量。

## 为什么选择 Envault？

在不同项目和环境（开发、测试、生产）之间管理环境变量可能既繁琐又容易出错。Envault 通过以下方式简化这一过程：

- 🔒 **安全存储**：加密敏感配置数据
- 🚀 **快速切换**：一条命令即可切换环境
- 📦 **项目隔离**：每个项目的配置独立管理
- 🤝 **团队协作**：安全共享配置，支持模板系统
- 💻 **跨平台**：支持 Windows、macOS、Linux
- ✅ **配置验证**：确保环境配置完整正确
- 🧙 **交互式向导**：友好的用户体验

## 安装

```bash
npm install -g envault
```

## 快速开始

### 使用交互式向导（推荐）

```bash
# 启动向导，一步步引导你完成配置
envault wizard
```

### 命令行方式

```bash
# 在项目中初始化 envault
envault init

# 方式1: 手动添加环境配置
envault add development

# 方式2: 从现有 .env 文件导入
envault import production .env.prod

# 方式3: 使用模板创建环境
envault template apply staging

# 切换到指定环境
envault use development

# 对比两个环境的差异
envault diff development production

# 查看历史记录
envault history
```

## 核心功能

### 🧙 交互式体验
- `envault wizard` - 交互式配置向导（推荐新手使用）
- `envault diff <env1> <env2>` - 对比环境配置差异
- `envault history [name]` - 查看环境历史
- `envault bulk <name>` - 批量添加变量

### 基础管理
- `envault init` - 初始化项目
- `envault add <name>` - 添加环境配置
- `envault import <name> [file]` - 从 .env 文件导入
- `envault edit <name>` - 编辑环境配置
- `envault use <name>` - 切换环境
- `envault list` - 列出所有环境
- `envault search <keyword>` - 搜索环境变量
- `envault remove <name>` - 删除环境

### 团队协作
- `envault share export <name>` - 导出加密配置供团队共享
- `envault share import <file>` - 导入团队共享的配置
- `envault template create <name>` - 创建配置模板
- `envault template apply <name>` - 使用模板创建环境
- `envault validate <name>` - 验证配置完整性

### 备份与恢复
- `envault backup` - 创建配置备份
- `envault restore` - 从备份恢复
- `envault export [name]` - 导出配置模板

## 命令详解

### 🧙 交互式向导

最简单的使用方式，适合新手：

```bash
envault wizard
```

向导会引导你完成：
- 创建新环境
- 从 .env 文件导入
- 使用模板
- 编辑现有环境
- 切换环境

### 📊 对比环境差异

```bash
# 对比两个环境的配置
envault diff development production
```

输出示例：
```
📊 Comparing: development → production

✚ Added variables:
  + REDIS_URL = red***

✖ Removed variables:
  - DEBUG_MODE = tru***

⚡ Modified variables:
  ~ DATABASE_URL
    - pos***
    + pos***

Summary:
  Added: 1
  Removed: 1
  Modified: 1
  Unchanged: 5
```

### 📜 查看历史记录

```bash
# 查看所有环境的历史
envault history

# 查看特定环境的详细历史
envault history production
```

### 📝 批量添加变量

```bash
# 批量添加变量到现有环境
envault bulk development
```

会打开你的默认编辑器，可以粘贴多行 KEY=VALUE 格式的变量。

### 团队协作工作流

#### 1. 创建配置模板
```bash
# 从现有环境创建模板
envault template create production

# 生成 .envault.template 文件（可安全提交到 git）
```

模板文件示例：
```json
{
  "version": "1.0",
  "name": "production",
  "description": "Production environment template",
  "required": ["DATABASE_URL", "API_KEY"],
  "variables": {
    "DATABASE_URL": {
      "description": "PostgreSQL connection string",
      "example": "postgresql://localhost:5432/mydb",
      "required": true
    },
    "API_KEY": {
      "description": "Third-party API key",
      "example": "",
      "required": true
    }
  }
}
```

#### 2. 团队成员使用模板
```bash
# 根据模板创建环境（交互式填写）
envault template apply production

# 验证配置是否完整
envault validate production
```

#### 3. 安全共享配置
```bash
# 导出加密的配置文件
envault share export staging staging.envault
# 输入密码加密

# 团队成员导入
envault share import staging.envault
# 输入相同密码解密
```

## 配置说明

Envault 将配置存储在 `~/.envault/` 目录中。每个项目通过其路径标识，所有配置都经过加密处理以确保安全。

## 使用场景

- **多环境开发**：轻松在开发、测试和生产环境配置之间切换
- **团队入职**：新成员使用模板快速配置开发环境
- **配置审查**：使用 diff 命令审查环境差异
- **安全共享**：加密传输敏感配置给团队成员
- **API 密钥管理**：安全存储和管理 API 密钥
- **微服务架构**：在一个地方管理多个服务的配置
- **配置追踪**：查看环境配置的历史变更

## 安全性

- 所有敏感数据使用 AES-256 加密
- 配置文件存储在项目目录之外
- 共享配置使用密码保护
- 模板文件不包含敏感值，可安全提交到 git
- 永远不要将 `.env` 文件提交到版本控制系统

## 最佳实践

1. **使用向导模式**：新手使用 `envault wizard` 快速上手
2. **使用模板系统**：为每个环境创建模板，确保配置一致性
3. **定期备份**：使用 `envault backup` 定期备份配置
4. **验证配置**：部署前使用 `envault validate` 检查配置
5. **对比差异**：使用 `envault diff` 审查环境间的差异
6. **安全共享**：使用 `envault share` 而不是直接传输 .env 文件
7. **提交模板**：将 `.envault.template` 提交到 git，但不要提交 `.env` 文件
8. **批量操作**：使用 `envault bulk` 快速添加多个变量

## 贡献

欢迎贡献！请随时提交 Pull Request。

## 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 支持与反馈

如果 Envault 对你有帮助，欢迎在 GitHub 点亮 Star ⭐️ 支持！
有问题可提交 Issue，我们会及时回复。
