// 防止自动引入标准库
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{Manager, Window};

// 主函数
fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            get_local_root_dir,
            list_buckets,
            upload_file,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

// 获取本地文件系统根目录
#[tauri::command]
fn get_local_root_dir() -> Result<FileSystemNode, String> {
    // 在macOS上获取用户主目录
    let home_dir = std::env::var("HOME").map_err(|_| "Failed to get home directory")?;
    
    // 构建根目录节点
    let root_node = FileSystemNode {
        name: "Macintosh HD".to_string(),
        path: "/".to_string(),
        node_type: "directory".to_string(),
        children: vec![],
    };
    
    Ok(root_node)
}

// 列出存储桶
#[tauri::command]
fn list_buckets() -> Result<Vec<Bucket>, String> {
    // 这里应该实现与Ceph RADOSGW的交互
    // 暂时返回示例数据
    let buckets = vec![
        Bucket {
            name: "bucket1".to_string(),
        },
        Bucket {
            name: "bucket2".to_string(),
        },
    ];
    
    Ok(buckets)
}

// 上传文件
#[tauri::command]
fn upload_file(file_path: &str, bucket_name: &str) -> Result<(), String> {
    // 这里应该实现文件上传到Ceph RADOSGW的逻辑
    println!("Uploading {} to bucket {}", file_path, bucket_name);
    
    // 暂时只打印日志
    Ok(())
}

// 文件系统节点结构
#[derive(serde::Serialize)]
struct FileSystemNode {
    name: String,
    path: String,
    #[serde(rename = "type")]
    node_type: String,
    children: Vec<FileSystemNode>,
}

// 存储桶结构
#[derive(serde::Serialize)]
struct Bucket {
    name: String,
}
