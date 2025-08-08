# Ceph S3 Manager

一个基于Tauri和Rust开发的macOS应用，用于可视化操作Ceph集群的RADOSGW对象存储。

## 功能特性

- 双栏展示：左侧为本地文件系统，右侧为远程对象存储
- 拖拽上传：将本地文件拖拽到远程存储桶中即可上传
- 文件操作：上传、下载、移动、重命名文件
- 属性修改：修改存储桶和文件的属性

## 技术栈

- 前端：HTML, CSS, JavaScript
- 后端：Rust, Tauri
- 对象存储：Ceph RADOSGW (兼容AWS S3协议)

## 开发环境

- macOS
- Rust和Cargo
- Tauri CLI

## 安装和运行

```bash
cargo tauri dev
```

## 构建

```bash
cargo tauri build
```

## 许可证

MIT