# SOZO Anime Studio - System Specification開発要件定義書

## 1. プロジェクト概要
アニメ制作会社（自社）が使用する「AI制作進行管理 & クライアントレビューシステム」。
プロジェクト立ち上げから納品までの7段階のフローを管理し、各フェーズでの「チェック（承認）」と「修正」を円滑に行う。

## 2. ユーザー役割 (Roles)

### A. Production Team (自社) - DB Role: `pm` / `creator`
- **Sales/PM:** プロジェクト立ち上げ、ヒアリング管理、シナリオ提示、進行管理、ユーザー管理。
- **Creator:** 字コンテ作成、ビデオコンテ制作、動画生成、修正対応。

### B. Client (外部) - DB Role: `client`
- **Reviewer:** 提案（シナリオ・コンテ・動画）の確認、フィードバック、承認（認証フラグ）。

## 3. 制作ワークフロー (Detailed Flow)

### Phase 1: Project Launch (プロジェクト立ち上げ)
- **Actor:** PM (Production Manager)
- **Action:** プロジェクトを新規作成。
- **Input:** プロジェクト概要、クライアントのメールアドレス。
- **System:** クライアントへ招待メールを送信（ログインURL含む）。
- **Status:** `preparing`

### Phase 2: Hearing (ヒアリング)
- **Actor:** Client
- **Trigger:** クライアントがメールからログイン。
- **UI:** ログイン直後、ヒアリングシート入力画面へ誘導。
- **Action:** ヒアリングシート（全項目）を入力し、「保存」を押下。
- **System:** 入力内容を保存し、自動的にシナリオ生成を開始。
- **Status:** `hearing_completed`

### Phase 3: Scenario (シナリオ選定)
- **Actor:** Client
- **System:** ヒアリング内容を元に、AIがシナリオ案を3つ生成して表示。
- **Action:** 3案の中から1つを選択し、要望やコメントを追記して「保存」を押下。
- **System:** 選択されたシナリオとコメントを確定し、字コンテ生成を開始。
- **Status:** `scenario_selected`

### Phase 4: Text Storyboard (字コンテ制作 & レビュー)
- **System:** 選択されたシナリオから字コンテ（秒数、ストーリー、シーン、セリフ）を自動生成。
- **Actor:** PM / Creator
    - **Action:** ワークスペースで生成された字コンテを確認・修正（微調整）。
    - **Action:** 修正完了後、「完了」ボタンを押下。
- **System:** クライアントへ確認依頼の通知を送信。
- **Actor:** Client
    - **Action:** 字コンテを確認し、レビューを行う。
    - **Branch A (修正あり):** コメントを入力して「差し戻し」 → PMが再度修正。
    - **Branch B (OK):** 「承認（OK）」ボタンを押下。
- **Status:** `text_storyboard_review` -> `text_storyboard_approved`

### Phase 5: Video Storyboard (ビデオコンテ)
- **Trigger:** 字コンテ承認後、フェーズ移行。
- **Action:** 字コンテを元にビデオイメージ（静止画＋動き or 簡易動画）を制作。
- **Flow:** Creator制作 → Client確認 → Comment/Fix。

### Phase 6: Rough Video (ラフビデオ / Frame.io)
- **Action:** 本番動画生成・編集（Frame.io連携）。
- **Review:** Frame.io上で詳細なレビューと修正指示。


## 4. 機能要件

### A. ダッシュボード
- プロジェクト一覧と現在のフェーズ（Step 1-7）の可視化。
- 「認証フラグ（承認済）」のステータス管理。

### B. 制作画面 (Workspace)
- **Scenario Editor:** 3案並列表示・選択機能。
- **Storyboard Table:** シーンごとのAction/Dialogue/Duration編集。
- **Review Interface:** 各フェーズごとの「承認ボタン」と「コメント欄」。

## 5. データモデル (Supabase Schema Draft)

- **profiles** (ユーザー情報):
  - `id`: UUID (Primary Key)
  - `email`: TEXT (Unique)
  - `role`: TEXT ('pm' | 'creator' | 'client')  
  - `full_name`: TEXT
  - `company_name`: TEXT
  - `created_at`: TIMESTAMP WITH TIME ZONE
  - `updated_at`: TIMESTAMP WITH TIME ZONE

- **projects** (プロジェクト基本情報):
  - `id`: UUID (Primary Key)
  - `description`: TEXT
  - `current_phase`: INTEGER (1-7)
  - `created_at`: TIMESTAMP WITH TIME ZONE
  - `updated_at`: TIMESTAMP WITH TIME ZONE

- **project_members** (プロジェクトメンバー - 複数ユーザー管理):
  - `id`: UUID (Primary Key)
  - `project_id`: UUID (Foreign Key -> projects.id)
  - `user_id`: UUID (Foreign Key -> profiles.id)
  - `created_at`: TIMESTAMP WITH TIME ZONE

- **project_phases** (フェーズ管理・期限):
  - `id`: UUID (Primary Key)
  - `project_id`: UUID (Foreign Key -> projects.id)
  - `phase_number`: INTEGER (1-7)
  - `deadline`: TIMESTAMP WITH TIME ZONE
  - `created_at`: TIMESTAMP WITH TIME ZONE
  - `updated_at`: TIMESTAMP WITH TIME ZONE

- **hearings** (ヒアリングシート):
  - `id`: UUID (Primary Key)
  - `project_id`: UUID (Foreign Key -> projects.id)
  - `responses`: JSONB
    > **Note:** Stores a flat JSON object where all values are currently `TEXT`.
    - `title` (タイトル), `purpose` (目的), `aspectRatio` (アスペクト比), `targetAge` (ターゲット年齢), `targetGender` (ターゲット性別), `viewingHabit` (視聴習慣), `device` (デバイス), `length` (尺)
    - `message` (メッセージ), `keywords` (キーワード), `hook` (フック), `emotionFlow` (感情推移), `finalEmotion` (読後感), `climaxMessage` (クライマックス), `conceptNotes` (備考)
    - `referenceUrls` (参考URL), `avoidExpressions` (NG表現), `differentiation` (差別化), `usp` (強み)
    - `animationStyle` (スタイル), `characterDesign` (キャラデザ), `brandColor` (ブランド色), `speed` (速度感), `narration` (ナレーション), `voiceTone` (声のトーン), `subtitles` (字幕), `bgm` (BGM), `sfx` (効果音), `forbiddenVisuals` (NGビジュアル)
    - `platform` (媒体), `postStrategy` (投稿戦略), `hashtagStrategy` (ハッシュタグ), `postTime` (投稿時間), `platformOptimization` (最適化)
    - `action` (アクション), `commentReaction` (コメント反応), `linkGuidance` (誘導), `cta` (CTA)
    - `logoUsage` (ロゴ使用), `characterUsage` (キャラ使用), `trademarkNotes` (商標), `secondaryUse` (二次利用)
    - `budget` (予算), `deadline` (納期), `revisionLimit` (修正回数), `checkTiming` (確認タイミング), `format` (納品形式), `assets` (追加素材)
    - `aiDisclosure` (AI開示), `dataConstraints` (データ制約), `ownership` (権利帰属), `compliance` (コンプライアンス)
    - `otherNotes` (その他備考), `expectations` (期待値)
  - `status`: TEXT ('draft' | 'completed')
  - `updated_at`: TIMESTAMP WITH TIME ZONE
  - `created_at`: TIMESTAMP WITH TIME ZONE

- **scenarios** (シナリオ案):
  - `id`: UUID (Primary Key)
  - `project_id`: UUID (Foreign Key -> projects.id)
  - `option_a`: TEXT
  - `option_b`: TEXT
  - `option_c`: TEXT
  - `selected_option`: TEXT ('A' | 'B' | 'C')
  - `created_at`: TIMESTAMP WITH TIME ZONE
  - `updated_at`: TIMESTAMP WITH TIME ZONE

- **scenes** (シーン詳細 - 字コンテ/ビデオコンテ):
  - `id`: UUID (Primary Key)
  - `project_id`: UUID (Foreign Key -> projects.id)
  - `scene_no`: INTEGER
  - `action`: TEXT
  - `dialogue`: TEXT
  - `duration`: INTEGER (seconds)
  - `created_at`: TIMESTAMP WITH TIME ZONE
  - `updated_at`: TIMESTAMP WITH TIME ZONE

- **approvals** (承認履歴):
  - `id`: UUID (Primary Key)
  - `project_id`: UUID (Foreign Key -> projects.id)
  - `phase_number`: INTEGER
  - `approved_at`: TIMESTAMP WITH TIME ZONE
  - `memo`: TEXT
  - `approved_by`: UUID (Foreign Key -> profiles.id)
  - `created_at`: TIMESTAMP WITH TIME ZONE

## 6. 外部システム連携
- **OpenAI API:** シナリオ・字コンテ生成。
- **Sora API:** ビデオコンテ・本番動画生成。
- **Frame.io:** 動画レビュー。

## 7. UI/UX Design Guidelines

### A. Design Concept
**"Universal Pro" (ユニバーサル・プロ)**
- **デフォルト: 「ライトモード（白背景）」**。ビジネスシーンでの信頼感と、紙の書類のような読みやすさを重視。
- **オプション: 「ダークモード」**。クリエイティブな作業に集中したいユーザー向けに、設定で切り替え可能にする。
- **最優先事項:** どちらのモードでも「分かりやすさ・迷わせないこと」を徹底する。

### B. Color Palette
#### Light Mode (Default)
- **Background:** `bg-white` or `bg-zinc-50` (Clean & Bright)
- **Surface:** `bg-white` (Cards/Panels) with `border-zinc-200`
- **Primary Text:** `text-zinc-900` (High Contrast Black)
- **Secondary Text:** `text-zinc-600` (Readable Gray)
- **Accent:** `indigo-600` (Action Buttons) - 白背景でも視認性の高い少し濃い目のインディゴ。

#### Dark Mode (Option)
- **Background:** `bg-zinc-950`
- **Surface:** `bg-zinc-900`
- **Primary Text:** `text-white`
- **Secondary Text:** `text-zinc-300`
- **Accent:** `indigo-500`

#### Status Colors (Common)
- **Success:** `emerald-600` (Light) / `emerald-500` (Dark)
- **Warning:** `amber-600` (Light) / `amber-500` (Dark)
- **Error:** `rose-600` (Light) / `rose-500` (Dark)

### C. Typography & Language
- **Language:** **「日本語ファースト」**。英語のラベル（Dashboard, Project等）は極力避け、「ホーム」「案件一覧」など直感的な日本語を使用する。
- **Font Family:** `Inter` (英数字), `Noto Sans JP` (日本語)
- **Base Size:** **16px** (通常より少し大きめ)。小さな文字は極力避ける。
- **Weight:** 細いフォントは避け、Regular (400) または Medium (500) を基本とする。

### D. Components (shadcn/ui)
- **Buttons:** 「押せること」がひと目で分かるデザイン。枠線や背景色をはっきりさせる。フラットすぎるデザインは避ける。
- **Cards:** 情報密度を下げ、余白 (`p-6`以上) を十分に取る。
- **Tables:** 詰め込みすぎない (`relaxed`)。行間を広げ、視線の移動を楽にする。
- **Inputs:** 入力欄の背景色を明確にし、ラベルと入力エリアの対応関係を分かりやすくする。

### E. Micro-Interactions
- **Feedback:** ホバーやクリック時の反応は分かりやすく（色が変わる、沈む等）。
- **Static Clarity:** ホバーしなくても「何ができるか」が分かる状態をデフォルトにする（ツールチップだけに頼らない）。

### F. Branding (Logo)
- **Geometric Play Frame:**
  - 「四角いフレーム（スタジオ）」と「再生ボタン（▶）」を組み合わせた幾何学的なシンボル。
  - 「スタック・フレーム」デザイン：奥に薄いフレーム、手前に濃いフレームを重ね、制作のレイヤー構造と完成形を表現。
  - カラー: `indigo-500` (サイドバー内は `white`)。

## 8. Screen List (画面一覧)

### A. 公開 / 認証
1.  **Login:** Email OTP認証（パスワードレス）。
    - 「メールアドレスを入力」→「届いた6桁のコードを入力」→ ログイン完了。
    - 6桁のコードはペースト入力に対応。
2.  **Legal Pages:**
    - **Terms of Service:** 利用規約。
    - **Privacy Policy:** プライバシーポリシー（AI学習除外の明記）。
    - **Company:** 運営会社情報。

### B. ダッシュボード
3.  **Production Dashboard:** 全プロジェクトのステータス管理、新規プロジェクト作成。
4.  **Client Dashboard:** 参加しているプロジェクトの一覧。

### C. プロジェクトワークスペース (タブレイアウト)
5.  **Overview Tab:**
    - **Progress:** 現在のフェーズと進捗状況（最上部に配置）。
    - **Details:** プロジェクト基本情報、ヒアリング回答概要。
6.  **Hearing Tab:**
    - 詳細なヒアリングシートの入力・閲覧。
7.  **Scenario Tab:**
    - **Production:** シナリオ3案の入力・編集。
    - **Client:** 3案の比較・選択・承認。
8.  **Workspace Tab (Unified Table):**
    - **TanStack Table** を使用したメイン作業画面。
    - フェーズ（字コンテ → ビデオコンテ → ラフビデオ）の進行に合わせて、カラム（Video列など）が動的に追加される。
    - **Production:** コンテ入力、動画生成、Frame.io連携。
    - **Client:** 各行（シーン）ごとの確認、コメント、承認。

### D. 管理
9.  **User Management:**
    - 社内スタッフとクライアントアカウントの管理（PMのみアクセス可）。
    - ユーザー一覧、ロール変更、新規作成。

## 9. Others (その他要件)

### A. Notifications
- **Email:** Resend を使用して、招待メールやレビュー依頼通知を送信する。

### B. Infrastructure
- **Frontend:** Vercel
- **Backend/DB:** Supabase
- **AI API:** OpenAI API (GPT-4o) / Gemini API (Option)
  - ※ 制御のしやすさ（Structured Outputs）と既存プロンプトの流用を考慮し、初期はOpenAI推奨。

### C. Supported Devices
- **PC Only:** Chrome / Edge / Safari (Latest versions)
- ※ モバイル対応はフェーズ2以降（現在はPC最適化）。

### D. Future Scope
- 決済・請求機能（Stripe）
- 一般公開（Public Sign-up）
- モバイルアプリ版