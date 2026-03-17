# 更新日志

所有重要的项目变更都会记录在这个文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [未发布]

### 计划中
- 从现有 .env 文件导入功能
- 环境变量编辑功能
- 配置搜索功能
- 配置备份和恢复

## [0.1.0] - 2025-03-17

### 新增
- 基础 CLI 框架
- `envault init` - 初始化项目
- `envault add <name>` - 添加环境配置
- `envault use <name>` - 切换环境
- `envault list` - 列出所有环境
- `envault remove <name>` - 删除环境
- `envault export [name]` - 导出配置模板
- AES-256 加密存储
- 跨平台支持（Windows、macOS、Linux）
- GitHub Actions CI/CD
- 完整的项目文档

### 安全
- 所有敏感数据使用 AES-256 加密
- 配置文件存储在用户目录外
- 自动生成加密密钥

---

## 版本说明

### 版本号规则
- **主版本号**：不兼容的 API 变更
- **次版本号**：向下兼容的功能新增
- **修订号**：向下兼容的问题修复

### 变更类型
- **新增**：新功能
- **变更**：现有功能的变更
- **弃用**：即将移除的功能
- **移除**：已移除的功能
- **修复**：Bug 修复
- **安全**：安全相关的修复
