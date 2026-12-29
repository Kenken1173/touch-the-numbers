# Touch the Numbers（数字の順押し）

ランダムに配置された数字を `1` から順番にタップしてクリアタイムを競う Web ゲームです。  
静的フロントエンド（React + TypeScript + Vite）＋ Cloudflare Workers Static Assets で動作します。

## 主な機能
- `3×3` / `4×4` / `5×5` の盤面サイズ切替
- `performance.now()` + `requestAnimationFrame` によるミリ秒計測（`tabular-nums`）
- 盤面先見せ防止（スタート押下 → 3-2-1 カウントダウン → 盤面表示と同時に計測開始）
- 正解タイルの消去、誤タップ時のシェイク＋赤フラッシュ＋`+0.50秒` ペナルティ
- サイズ別自己ベストの `localStorage` 保存
- 初回訪問時の「あそびかた」ポップアップ（ヘッダーからいつでも再表示可能）

## 開発コマンド

```sh
npm install
npm run dev       # ローカル開発サーバー起動
npm run test      # ユニットテスト実行
npm run build     # 型チェック + 本番ビルド (dist/)
```

## Cloudflare Workers デプロイ

```sh
npm run cf:dev     # Wrangler ローカルプレビュー
npm run cf:deploy  # Cloudflare Workers Static Assets へデプロイ
```
