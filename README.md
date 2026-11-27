# 三国志武将クイズ

184年の黄巾の乱から280年の西晋による三国統一までに活躍した100名を、人物の概要から当てる4択クイズです。1セットは10問で、同じページで続けて遊ぶと全100名を一巡するまで出題が重複しません。回答後に人物名の読みと解説を確認できます。

## GitHub Pages で公開する

1. このフォルダーの中身をリポジトリの `main` ブランチに入れます。`index.html` と `assets` がリポジトリ直下に来るようにします。
2. リポジトリの **Settings** で **Pages** を開きます。
3. **Source** を **Deploy from a branch** にして、ブランチに `main`、フォルダーに `/(root)` を指定して **Save** を押します。
4. 公開完了後、**Visit site** でゲームを開きます。

[GitHub Pages の公開元を設定する公式手順](https://docs.github.com/ja/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 手元で遊ぶ

Python 3 がある場合は、このフォルダーで次のコマンドを実行し、ブラウザーで [localhost:8000](http://localhost:8000/) を開きます。

```sh
python3 -m http.server 8000
```

人物伝の参考資料は、ゲーム内の「出典・参考資料」から確認できます。
