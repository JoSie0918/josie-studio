# Josie 放映室

中英文个人作品网站，包括 3D 展厅、短片、纪录片、设计作品与个人介绍。

## 发布到 GitHub Pages

仓库使用手动发布。首次上传后，在仓库的 Settings → Pages → Build and deployment 中将 Source 选为 GitHub Actions。

打开 Actions → Publish Josie Studio，点击 Run workflow，选中默认分支，再点击 Run workflow。任务成功后，可从 deploy 的结果页打开网站。以后更新网站时，推送改动后再执行一次相同的发布操作。

## 文件和视频

- `web/` 包含网页、房间资源和小文件。
- `video-parts/` 存放分段视频和每部影片的 SHA-256 校验值。发布时脚本会把分段拼回原始 MP4 文件，保留分辨率、音轨和画质。
- `build.py` 使用 Python 标准库生成 `dist/`。只有这个目录的内容会作为网站发布。公开仓库中的其他文件也可由任何人读取。

要在本地预览，请在仓库目录执行下面两条命令。如果已有 `dist` 目录，请先将它移至其他位置。

```powershell
python build.py
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

访问 [本机预览](http://127.0.0.1:8000/)。在线访客只需浏览器。
