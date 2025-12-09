# ミニSNS

Next.js、Firebase、Material-UIを使用したユーザー参加型のミニSNSアプリケーションです。

## 機能

- **認証機能**: Google / GitHub アカウントでログイン（Firebase Authentication）
- **投稿機能**: テキスト投稿の作成・削除
- **いいね機能**: 投稿に対するいいね/いいね解除
- **コメント機能**: 投稿へのコメント追加・削除
- **レスポンシブデザイン**: モバイルからデスクトップまで対応

## 使用技術

- **フロントエンド**: Next.js 16 (App Router), React 19, TypeScript
- **UIライブラリ**: Material-UI (MUI) v7
- **バックエンド/DB**: Firebase (Authentication, Firestore Database)
- **デプロイ**: Vercel

## MUI使用コンポーネント

以下のMUIコンポーネントを3種類以上使用しています：

1. AppBar / Toolbar（ヘッダー）
2. Card / CardHeader / CardContent / CardActions（投稿カード）
3. Button（各種ボタン）
4. TextField（入力フォーム）
5. Avatar（ユーザーアイコン）
6. IconButton（アイコンボタン）
7. Menu / MenuItem（ユーザーメニュー）
8. Container（レイアウト）
9. Typography（テキスト表示）
10. その他多数

## セットアップ手順

### 1. リポジトリのクローン

\`\`\`bash
git clone https://github.com/kippei2/web-sns-app.git
cd web-sns-app
\`\`\`

### 2. 依存関係のインストール

\`\`\`bash
npm install
\`\`\`

### 3. Firebaseプロジェクトの作成

1. [Firebase Console](https://console.firebase.google.com/)にアクセス
2. 新しいプロジェクトを作成
3. プロジェクト設定から「ウェブアプリを追加」を選択
4. アプリのニックネームを入力して登録

### 4. Firebase Authenticationの設定

1. Firebase Console > Authentication > Sign-in method
2. Google認証を有効化
3. GitHub認証を有効化（GitHubでOAuthアプリを作成する必要があります）

### 5. Firestoreデータベースの作成

1. Firebase Console > Firestore Database
2. 「データベースの作成」をクリック
3. 本番環境モードで開始（後でルールを設定）
4. ロケーションを選択（asia-northeast1推奨）

### 6. Firestoreセキュリティルールの設定

Firestore Database > ルール に以下を設定：

\`\`\`
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 投稿のルール
    match /posts/{postId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
      allow delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }

    // コメントのルール
    match /comments/{commentId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }
  }
}
\`\`\`

### 7. 環境変数の設定

\`.env.local.example\`を\`.env.local\`にコピーして、Firebaseの設定値を入力：

\`\`\`bash
cp .env.local.example .env.local
\`\`\`

Firebase Console > プロジェクト設定 > 全般 > マイアプリ から取得した値を設定：

\`\`\`
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
\`\`\`

### 8. 開発サーバーの起動

\`\`\`bash
npm run dev
\`\`\`

ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

## Vercelへのデプロイ

### 1. GitHubリポジトリにプッシュ

\`\`\`bash
git add .
git commit -m "Initial commit"
git push origin main
\`\`\`

### 2. Vercelでプロジェクトをインポート

1. [Vercel](https://vercel.com/)にアクセス
2. GitHubアカウントでログイン
3. 「New Project」をクリック
4. リポジトリを選択してインポート

### 3. 環境変数の設定

Vercelのプロジェクト設定で、\`.env.local\`と同じ環境変数を設定：

- Settings > Environment Variables
- すべての\`NEXT_PUBLIC_*\`変数を追加

### 4. デプロイ

「Deploy」をクリックすると自動的にビルド・デプロイされます。

## プロジェクト構造

\`\`\`
web-sns-app/
├── app/
│   ├── layout.tsx          # ルートレイアウト
│   ├── page.tsx            # メインページ
│   └── theme.ts            # MUIテーマ設定
├── components/
│   ├── Header.tsx          # ヘッダーコンポーネント
│   ├── CreatePostForm.tsx  # 投稿作成フォーム
│   └── PostCard.tsx        # 投稿カードコンポーネント
├── lib/
│   ├── firebase/
│   │   ├── config.ts       # Firebase設定
│   │   └── firestore.ts    # Firestore操作関数
│   ├── hooks/
│   │   └── useAuth.tsx     # 認証フック
│   └── types/
│       └── index.ts        # 型定義
├── .env.local              # 環境変数（gitignore対象）
├── .env.local.example      # 環境変数のテンプレート
└── .gitignore              # Git除外設定
\`\`\`

## データ構造

### Posts Collection

\`\`\`typescript
{
  id: string;
  userId: string;
  userName: string;
  userPhotoURL: string | null;
  content: string;
  createdAt: Timestamp;
  likes: string[];        // ユーザーIDの配列
  commentCount: number;
}
\`\`\`

### Comments Collection

\`\`\`typescript
{
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userPhotoURL: string | null;
  content: string;
  createdAt: Timestamp;
}
\`\`\`

## 課題要件の達成状況

### 必須条件
- ✅ MUIを3種類以上使用（10種類以上使用）
- ✅ GitHubでコード管理
- ✅ Vercelでサイトを公開
- ✅ Firebaseを連携（Auth + Firestore Database）
- ✅ ユーザーが参加できる機能（投稿、コメント、いいね）

### 加点条件
- ✅ レスポンシブデザイン対応（MUIのGrid/Containerを使用）
- ✅ データとコードの分離（型定義・設定ファイル・ユーティリティ関数を分離）
- ✅ APIキーの適切な管理（.env.local + .gitignore + Vercel環境変数）

## ライセンス

ISC
