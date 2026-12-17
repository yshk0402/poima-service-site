# ポイマ公式サービスページ

GitHub Pages で https://poima.app/ を配信しています。スマートフォン用の既存URL /mobile.html も同じページを表示します。一般向けの利用規約は /terms/、プライバシーポリシーは /privacy/ です。招待テスト用の案内は /beta/ 配下にあります。

## 流入元とストアボタンの確認

GA4 の「ポイマ 公式サイト」で「トラフィック獲得」を開き、「セッションの参照元 / メディア」または「セッションのキャンペーン」を選びます。SNSプロフィールや広告の配布URLには媒体・掲載枠ごとにUTMを付けます。Xの掲載場所別のリンクは次のとおりです。

- プロフィール　https://poima.app/?utm_source=x&utm_medium=social&utm_campaign=launch&utm_content=profile
- 投稿　https://poima.app/?utm_source=x&utm_medium=social&utm_campaign=launch&utm_content=post

GA4の探索で「セッションの手動広告コンテンツ」を行、「セッション」を値に選ぶと、profileとpostの流入を比較できます。UTMには個人や会員を識別する値を入れないでください。

イベント store_interest_ios と store_interest_android は同意した訪問者によるストアリンクのクリック回数です。クリックすると各ストアページ（App Store / Google Play）が開きます。アプリのインストール数はこの計測の対象外です。
