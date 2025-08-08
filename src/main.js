// 初始化Tauri API
const { invoke } = window.__TAURI__.tauri;

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', () => {
    // 初始化本地文件树
    initializeLocalTree();
    
    // 初始化远程文件树
    initializeRemoteTree();
});

// 初始化本地文件树
async function initializeLocalTree() {
    try {
        // 获取本地文件系统根目录
        const rootDir = await invoke('get_local_root_dir');
        
        // 构建本地文件树
        const localTree = document.getElementById('local-tree');
        localTree.innerHTML = buildTreeHTML(rootDir, true);
        
        // 添加事件监听器
        addTreeEventListeners(localTree, true);
    } catch (error) {
        console.error('Failed to initialize local tree:', error);
    }
}

// 初始化远程文件树
async function initializeRemoteTree() {
    try {
        // 获取远程存储桶列表
        const buckets = await invoke('list_buckets');
        
        // 构建远程文件树
        const remoteTree = document.getElementById('remote-tree');
        remoteTree.innerHTML = buildBucketsTreeHTML(buckets);
        
        // 添加事件监听器
        addTreeEventListeners(remoteTree, false);
    } catch (error) {
        console.error('Failed to initialize remote tree:', error);
    }
}

// 构建文件树HTML
function buildTreeHTML(node, isLocal) {
    let html = '';
    
    if (node.type === 'directory') {
        html += `<directory-item data-path="${node.path}" class="directory-item">${node.name}</directory-item>`;
        html += '<tree-view style="margin-left: 20px;">';
        
        if (node.children) {
            for (const child of node.children) {
                html += buildTreeHTML(child, isLocal);
            }
        }
        
        html += '</tree-view>';
    } else {
        const draggableAttr = isLocal ? 'draggable="true"' : '';
        html += `<file-item data-path="${node.path}" ${draggableAttr} class="file-item">${node.name}</file-item>`;
    }
    
    return html;
}

// 构建存储桶树HTML
function buildBucketsTreeHTML(buckets) {
    let html = '';
    
    for (const bucket of buckets) {
        html += `<directory-item data-bucket="${bucket.name}" class="directory-item">${bucket.name}</directory-item>`;
        html += '<tree-view style="margin-left: 20px;">';
        
        // 这里可以添加存储桶内的对象列表
        
        html += '</tree-view>';
    }
    
    return html;
}

// 添加事件监听器
function addTreeEventListeners(container, isLocal) {
    // 展开/折叠目录
    container.addEventListener('click', (event) => {
        if (event.target.classList.contains('directory-item')) {
            const treeView = event.target.nextElementSibling;
            if (treeView) {
                treeView.style.display = treeView.style.display === 'none' ? 'block' : 'none';
            }
        }
    });
    
    // 拖拽事件
    if (isLocal) {
        container.addEventListener('dragstart', (event) => {
            if (event.target.classList.contains('file-item')) {
                event.dataTransfer.setData('text/plain', event.target.dataset.path);
            }
        });
    }
    
    // 拖拽放置事件
    if (!isLocal) {
        container.addEventListener('dragover', (event) => {
            event.preventDefault();
            
            if (event.target.classList.contains('file-item') || event.target.classList.contains('directory-item')) {
                event.target.classList.add('drag-over');
            }
        });
        
        container.addEventListener('dragleave', (event) => {
            if (event.target.classList.contains('file-item') || event.target.classList.contains('directory-item')) {
                event.target.classList.remove('drag-over');
            }
        });
        
        container.addEventListener('drop', async (event) => {
            event.preventDefault();
            
            // 移除拖拽样式
            const dragOverElements = container.querySelectorAll('.drag-over');
            dragOverElements.forEach(el => el.classList.remove('drag-over'));
            
            // 获取拖拽的文件路径
            const filePath = event.dataTransfer.getData('text/plain');
            
            // 获取目标存储桶
            let targetElement = event.target;
            while (targetElement && !targetElement.dataset.bucket) {
                targetElement = targetElement.parentElement;
            }
            
            if (targetElement && targetElement.dataset.bucket) {
                const bucketName = targetElement.dataset.bucket;
                
                try {
                    // 上传文件
                    await invoke('upload_file', { filePath, bucketName });
                    
                    // 刷新远程文件树
                    await initializeRemoteTree();
                    
                    console.log(`File ${filePath} uploaded to bucket ${bucketName}`);
                } catch (error) {
                    console.error('Failed to upload file:', error);
                }
            }
        });
    }
}