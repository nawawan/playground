# nawawan trajectory (Android / iOS)

React Native 版の trajectory 画面。Web 版 (`frontend/src/trajectory`) の閲覧機能と、写真アップロードを移植したもの（travel 編集・写真の手動配置/削除は未対応）。

## 画面

- 一覧: 全アクティビティの地図 + 年ごとのリスト（travel はまとめて表示・展開可能）
- 詳細: 軌跡地図（単体アクティビティは LOD 3 を取得）、統計、標高グラフ（ドラッグで地図上のピンが移動）、写真

- 地図: ズームイン / アウト / 全体表示ボタン
- ログイン: Web 版と同じ Cloudflare Access を、アプリ用 BFF（`frontend/src/backend/pages/mobile/`）経由で使う。
  1. Custom Tabs で `/admin/mobile/auth/start` を開く（`/admin/*` は Access 保護済み）。本物のブラウザなので Google ログインが通る。
  2. BFF が Access の JWT を暗号化した使い捨てコードを付けて `nawawan://auth` に戻す。
  3. コード + PKCE verifier を `/api/mobile/auth/token` でセッショントークンに交換し、Android Keystore に保存。
  4. 以降 `Authorization: Bearer` で `/api/mobile/*` を呼ぶと、BFF が Access の JWT を `Cf-Access-Jwt-Assertion` としてバックエンドに転送する（バックエンドは無変更）。
  - セッションの有効期限は Access の JWT と同じ。切れたら再ログイン。
  - Worker に secret `MOBILE_SESSION_KEY`（`openssl rand -base64 32`）が必要。
- 写真アップロード: ログイン中、単体アクティビティの詳細画面から（`POST /api/mobile/activities/:id/photos`、1 枚 1 リクエスト）。admin 権限の判定はバックエンド。

データは `https://dev.nawawan.com/api/*` から取得する（`src/model/repository/config.ts`）。

## アーキテクチャ (MVVM)

```
src/
├── model/            # Model: UI に依存しない層
│   ├── domain/       #   型と純粋関数（Web 版 domain の移植）+ テスト
│   ├── repository/   #   API / 認証（Cloudflare Access）呼び出しとレスポンス → domain 変換
│   └── device/       #   端末機能（写真ピッカー）
├── viewmodel/        # ViewModel: 状態とコマンドを持つ hooks（View 用の値に整形して返す）
├── view/             # View: props だけで描画する presentational コンポーネント
│   ├── components/
│   ├── screens/
│   └── theme/
└── container/        # ViewModel と View を結びつける（Presentational-Container の Container）
```

依存方向は `container → viewmodel → model`、`container → view`。View は ViewModel の型（`*ViewState`）だけを参照する。

## 開発

```sh
npm install
npm start            # Metro
npm run android      # ビルドしてエミュレータ / 実機にインストール
npm run ios          # ビルドして iOS シミュレータで起動（先に下の pod install）
npm test             # domain のユニットテスト
npm run lint && npx tsc --noEmit
```

Android Studio で開く場合は `mobile/android` を開く（Metro は別途 `npm start`）。

### iOS

Xcode と CocoaPods（`brew install cocoapods`）が必要。

```sh
cd ios && pod install   # 初回・ネイティブ依存を変えたとき
```

Xcode で開く場合は `mobile/ios/NawawanTrajectory.xcworkspace`（`.xcodeproj` ではない）。

- `Podfile` の `post_install` で `$MLRN.post_install(installer)` を呼ぶ。MapLibre のネイティブ SDK は Swift Package として追加されるため、これがないと `MapLibre/MapLibre.h` が見つからない。
- 同じく `post_install` で、iOS 9.0 のまま残る Pod ターゲット（image-picker の privacy バンドル）の deployment target を RN の最小バージョンに揃えている。Xcode 27 ではエラーになるため。
