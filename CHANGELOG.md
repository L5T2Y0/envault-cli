# 更新日志

所有重要的项目变更都会记录在这个文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [未发布]

### 计划中
- Web UI 界面
- VS Code 插件
- 云端同步

## [0.5.0] - 2025-03-17

### 新增
- `envault inherit <name> <base>` - 环境变量继承机制
- `envault sync <source> <target>` - 环境配置同步
- `envault global set/get/list/remove` - 全局变量管理（跨项目共享）
- 支持变量引用 `${VAR_NAME}` 语法
- 环境继承关系追踪

### 改进
- 变量引用自动解析
- 支持循环引用检测
- 全局变量加密存储
- 同步功能支持选择性更新

## [0.4.0] - 2025-03-17

### 新增
- `envault wizard` - 交互式配置向导，引导用户完成所有操作
- `envault diff <env1> <env2>` - 对比两个环境配置的差异
- `envault history [name]` - 查看环境历史和时间戳
- `envault bulk <name>` - 批量添加环境变量（支持编辑器）
- 环境配置支持描述字段
- 环境修改时间追踪

### 改进
- 更丰富的彩色输出和图标
- 向导模式支持多种创建方式
- diff 命令提供详细的变更摘要
- 历史记录按时间排序
- 批量添加支持预览和确认

## [0.3.0] - 2025-03-17

### 新增
- `envault share export <name>` - 导出加密的环境配置供团队共享
- `envault share import <file>` - 导入团队共享的环境配置
- `envault template create <name>` - 从现有环境创建模板
- `envault template apply <name>` - 使用模板创建新环境
- `envault validate <name>` - 验证环境配置是否符合模板要求
- 支持 .envault.template 文件（可安全提交到 git）
- 必填变量检查
- 密码保护的配置共享

### 改进
- 团队协作工作流优化
- 模板系统支持变量描述和示例
- 配置验证提供详细的错误和警告信息

## [0.2.0] - 2025-03-17

### 新增
- `envault import <name> [file]` - 从 .env 文件导入环境变量
- `envault edit <name>` - 交互式编辑环境配置（添加/更新/删除变量）
- `envault search <keyword>` - 搜索环境变量
- `envault backup` - 创建配置备份
- `envault restore` - 从备份恢复配置

### 改进
- 更友好的错误提示信息
- 支持覆盖已存在的环境配置
- 导入时自动处理注释和空行
- 导入时自动去除引号

### 修复
- 改进文件路径处理
- 优化配置文件读写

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
