# セットアップガイド

このガイドでは、ローカル環境でアプリを動作させる手順を説明します。

## 前提条件

- Node.js 18以上がインストールされていること
- Googleアカウント（Firebase用）
- GitHubアカウント（GitHub認証を使う場合）

## 手順

### 1. Firebaseプロジェクトの作成

1. [Firebase Console](https://console.firebase.google.com/)にアクセス
2. 「プロジェクトを追加」をクリック
3. プロジェクト名を入力（例：mini-sns-app）
4. Google Analyticsは任意で有効化
5. プロジェクトを作成

### 2. Webアプリの追加

1. Firebase Console のプロジェクトページで「</>」（Web）アイコンをクリック
2. アプリのニックネームを入力（例：Mini SNS Web）
3. 「Firebase Hosting も設定する」はチェック不要
4. 「アプリを登録」をクリック
5. 表示された設定値をメモ（後で使用）

### 3. Firebase Authenticationの設定

1. Firebase Console > 構築 > Authentication
2. 「始める」をクリック
3. Sign-in methodタブで以下を有効化：

#### Google認証の有効化
- 「Google」を選択
- 「有効にする」をオン
- プロジェクトのサポートメールを選択
- 「保存」をクリック

#### GitHub認証の有効化
1. GitHubで OAuth Appを作成：
   - [GitHub Settings](https://github.com/settings/developers) > OAuth Apps > New OAuth App
   - Application name: Mini SNS
   - Homepage URL: http://localhost:3000
   - Authorization callback URL: `https://[YOUR_PROJECT_ID].firebaseapp.com/__/auth/handler`
     （Firebase ConsoleのGitHub設定画面に表示されています）
   - 「Register application」をクリック
   - Client ID と Client Secret をメモ

2. Firebaseで設定：
   - Firebase Console > Authentication > Sign-in method
   - 「GitHub」を選択
   - 「有効にする」をオン
   - GitHubのClient IDとClient Secretを入力
   - 「保存」をクリック

### 4. Firestoreデータベースの作成

1. Firebase Console > 構築 > Firestore Database
2. 「データベースの作成」をクリック
3. ロケーションを選択（推奨：asia-northeast1）
4. **「本番環境モードで開始」**を選択
5. 「作成」をクリック

### 5. Firestoreセキュリティルールの設定

1. Firestore Database > ルール タブ
2. 以下のルールをコピー＆ペースト：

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

3. 「公開」をクリック

### 6. Firestoreインデックスの作成（任意）

パフォーマンスを向上させるため、以下のインデックスを作成することをお勧めします：

1. Firestore Database > インデックス タブ
2. 「複合」タブで「インデックスを追加」をクリック

#### commentsコレクションのインデックス
- コレクションID: `comments`
- フィールド:
  - `postId`: 昇順
  - `createdAt`: 昇順
- 「作成」をクリック

### 7. ローカル環境変数の設定

1. プロジェクトルートで以下を実行：

\`\`\`bash
cp .env.local.example .env.local
\`\`\`

2. `.env.local`を編集して、Firebaseの設定値を入力：
   - Firebase Console > プロジェクト設定（歯車アイコン）
   - 「全般」タブ > マイアプリ セクション
   - 作成したWebアプリの「SDK の設定と構成」を表示
   - 「構成」を選択してコピー

\`\`\`env
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123:web:abc...
\`\`\`

### 8. 依存関係のインストール

\`\`\`bash
npm install
\`\`\`

### 9. 開発サーバーの起動

\`\`\`bash
npm run dev
\`\`\`

ブラウザで http://localhost:3000 を開きます。

### 10. 動作確認

1. 「Googleでログイン」または「GitHubでログイン」をクリック
2. 認証が完了したら投稿フォームが表示されます
3. テキストを入力して「投稿」ボタンをクリック
4. 投稿が表示されたら成功です！

## トラブルシューティング

### 「Firebase: Error (auth/invalid-api-key)」エラー

- `.env.local`ファイルが存在し、正しい値が設定されているか確認
- 環境変数名が`NEXT_PUBLIC_`で始まっているか確認
- 開発サーバーを再起動

### GitHubログインでエラーが出る

- GitHub OAuth AppのAuthorization callback URLが正しいか確認
- FirebaseのGitHub認証設定でClient IDとSecretが正しいか確認

### Firestoreの読み書きでエラーが出る

- Firestoreのセキュリティルールが正しく設定されているか確認
- Firebase Consoleで「ルール」タブを確認

### ビルドエラーが出る

- `node_modules`を削除して再インストール：
\`\`\`bash
rm -rf node_modules package-lock.json
npm install
\`\`\`

## Vercelへのデプロイ

詳細はREADME.mdの「Vercelへのデプロイ」セクションを参照してください。

主な手順：
1. GitHubにプッシュ
2. Vercelでインポート
3. 環境変数を設定（`.env.local`と同じ内容）
4. デプロイ

デプロイ後は、GitHub OAuth AppのCallbackURLにVercelのURLも追加してください：
- Homepage URL: `https://your-app.vercel.app`
- Authorization callback URL: `https://[YOUR_PROJECT_ID].firebaseapp.com/__/auth/handler`
