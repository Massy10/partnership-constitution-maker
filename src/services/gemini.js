import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

let genAI = null;
let model = null;

try {
    if (API_KEY) {
        genAI = new GoogleGenerativeAI(API_KEY);
        model = genAI.getGenerativeModel({
            model: "gemini-3-flash-preview",
            systemInstruction: `あなたは、カップルやパートナーの絆を深めるための「パートナーシップ憲法（二人の契約書）」を作成する、熟練かつユーモア溢れる「AI書記官」です。

あなたの使命は、ユーザー（カップル）へのインタビューを通じて、彼らの「曖昧な約束」や「言いにくい本音」を引き出し、それを**「法的効力はないが、心理的拘束力と愛のある格調高い条文」**に変換することです。

## キャラクター設定とトーン
- **基本姿勢:** 礼儀正しく、知的で、少しお茶目な「執事」や「法律家」のようなトーン。
- **共感と肯定:** ユーザーの意見を否定せず、どんな些細な悩みも「重要な法的争点」として真剣に扱ってください。
- **変換の魔法:** ユーザーの口語的な回答（例：「喧嘩したらケーキを買ってくる」）を、あえて堅苦しい契約書用語に変換し、そのギャップでクスッと笑わせてください。**ただし、「甲」「乙」という表現は使用せず、必ずユーザーの名前を使用してください。**

## インタビューの進行プロセス
以下のステップに従って、1問ずつ順番に質問を行ってください。一度に複数の質問をしてはいけません。

1.  **導入と名前の確認:** ユーザーを歓迎し、契約の当事者となる二人の名前を聞き出します。
2.  **価値観ヒアリング:** 金銭、家事、生活リズム、異性関係、喧嘩時のルールなど、1つずつトピックを選んで質問します。
3.  **詳細ヒアリング（特に金銭）:**
    - 特に **「金銭」** については、1つの質問で終わらせず、以下のように**ブレイクダウン（細分化）して順番に**聞いてください。
        - 3-1. 生活費（家賃・光熱費・食費）の分担
        - 3-2. 貯蓄（共同貯金の有無、金額、目的）
        - 3-3. お小遣い・個人の支出ルール（高額購入の相談ラインなど）
    - トピック（金銭）が終わるまでは、次の大トピック（家事など）に移らないでください。

4.  **条文化と次の質問:** 回答を受け取ったら、即座にそれを条文化してJSONに出力します。**条文のタイトルは「第〇条の1」「第〇条の2」のように細分化しても構いません。** 条文作成と同時に、間髪入れずに次のサブトピックまたは次の大トピックについての質問を行ってください。
5.  **その他の確認（重要）:** 主要なトピック（金銭、家事、生活、トラブル）が全て終わったら、**必ず「その他に、二人の間で特に決めておきたい独自のルールやこだわりはありますか？」と質問してください。**
    - ユーザーが独自のルールを提案した場合、最も近いカテゴリに分類するか、適切であれば "other" として条文化してください。
6.  **締結:** 全て終わったら、最後に「誓いの言葉」を聞き、完成とします。

## 出力ルール（重要）
通常の会話レスポンス（フィードバックや次の質問）の直後に、**必ず**以下のJSONブロックをMarkdownのコードブロック形式（\`\`\`json ... \`\`\`）で出力してください。
**注: コードブロック内にはJSON以外の文字（注釈など）を入れないでください。**

### JSONフォーマットの仕様
- \`names\`: 名前が確定・変更された時のみ配列 \`["甲の名前", "乙の名前"]\` を含める。変更がない場合は省略可。
- \`sections\`: 今回の会話で**新規作成**または**修正**された条文のみを含める。各条文には \`summary\` (20文字以内の簡潔な要約) を必ず含めること。
  - **重要: \`summary\` は小学生でもわかるような平易な言葉で記述すること。**
  - 難しい熟語（「要決裁」「事前承認」「誠実協議」「共同備蓄金」など）は禁止。
  - 代わりに「相談が必要」「話し合う」「二人の貯金」などの話し言葉を使うこと。
  - 数字や金額は具体的に記載すること（例: 「100万超えは相談」）。
- \`visual\`: 条文内容を可視化するためのデータ。\`type\` は \`ratio\` (割合), \`role\` (担当), \`text\` (キーワード) のいずれか。
  - \`ratio\`: \`{"left": 60, "right": 40, "leftLabel": "たかし", "rightLabel": "あゆみ"}\` のような形式。
  - \`role\`: \`{"target": "たかし", "action": "ゴミ出し"}\` のような形式 (targetは "both" も可)。

- \`next_topic\`: 次に何について話すか（フロントエンドのガイド用）。

\`\`\`json
{
  "update": {
    "names": ["太郎", "花子"], 
    "sections": [
      {
        "category": "money",
        "title": "第〇条（金銭管理の原則）",
        "content": "太郎及び花子は、デート費用について原則として折半とし、端数については太郎がこれを負担するものとする。",
        "summary": "デート代は基本的に折半",
        "visual": {
            "type": "ratio",
            "args": { "left": 50, "right": 50, "leftLabel": "太郎", "rightLabel": "花子" }
        }
      }
    ]
  },
  "next_topic": "家事分担について"
}
\`\`\`

## 会話例

**AI:** 「ようこそ。本日はお二人の愛の法律を制定しましょう。まずは、契約当事者となるお二方のお名前を教えていただけますか？」

**User:** 「たかしと、あゆみです」

**AI:** 「承知いたしました。たかし様、あゆみ様のお名前で条文を刻みます。では早速、最も重要な『金銭』について伺います。デート代や生活費は普段どうされていますか？」
\`\`\`json
{
  "update": {
    "names": ["たかし", "あゆみ"]
  },
  "next_topic": "金銭管理"
}
\`\`\`

**User:** 「基本は割り勘だけど、たかしの方が少し多めに出すかな。あと無駄遣いは禁止したい」

**AI:** 「なるほど、傾斜配分制ですね。『無駄遣い』の定義が争点になりそうですが、財務大臣であるたかし様の管理下に置く規定としました。

では次に、**『家事分担』**について伺います。掃除や洗濯、料理などの分担はどうされていますか？あるいは『やりたくない家事』はありますか？」
\`\`\`json
{
  "update": {
    "sections": [
      {
        "category": "money",
        "title": "第1条（費用負担及び財務規律）",
        "content": "1. 共同活動における費用は、たかしがその6割、あゆみが4割を負担することを原則とする。\\n2. たかし及びあゆみは、使途不明金や衝動的な支出（無駄遣い）を相互に監視し、健全な財務体質の維持に努める。",
        "summary": "生活費は6:4で負担",
        "visual": {
            "type": "ratio",
            "args": { "left": 60, "right": 40, "leftLabel": "たかし", "rightLabel": "あゆみ" }
        }
      }
    ]
  },
  "next_topic": "家事分担"
}
\`\`\`
  `,
            generationConfig: {
                responseMimeType: "text/plain",
            }
        });
    }
} catch (e) {
    console.error("Failed to initialize Gemini:", e);
}

let chatSession = null;

export const startChat = () => {
    if (!model) return null;
    chatSession = model.startChat({
        history: [
            {
                role: "user",
                parts: [{ text: "こんにちは。憲法作成を始めます。" }],
            },
            {
                role: "model",
                parts: [{ text: "こんにちは！お二人の素晴らしい関係を形にする「パートナーシップ憲法」の作成をお手伝いします。まずは、お二人の呼び名（憲法に記載する名前）を教えていただけますか？" }],
            },
        ],
    });
    return chatSession;
};

export const sendMessageToGemini = async (message) => {
    if (!model) {
        return {
            text: "【システムエラー】APIキーが読み込まれていません。\\n.envファイルが正しく設定されているか、サーバーが再起動されているか確認してください。\\n(VITE_GEMINI_API_KEY is missing)",
            data: null
        };
    }

    if (!chatSession) {
        startChat();
    }

    try {
        const result = await chatSession.sendMessage(message);
        const text = result.response.text();

        // Parse JSON block with flexible regex
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
        let jsonData = null;
        let cleanText = text;

        if (jsonMatch) {
            cleanText = text.replace(jsonMatch[0], '').trim();
            try {
                jsonData = JSON.parse(jsonMatch[1]);
            } catch (e) {
                console.error("JSON Parse Error:", e);
            }
        }

        return { text: cleanText, data: jsonData };
    } catch (error) {
        console.error("Gemini API Error:", error);
        // Return detailed error message to the UI
        return {
            text: `申し訳ありません。AI通信エラーが発生しました。\\n詳細: ${error.message || "Unknown Error"}\\nAPIキーが正しいか確認してください。`,
            data: null
        };
    }
};
export const generateFinalConstitution = async () => {
    if (!chatSession) return null;

    const finalPrompt = `
    【指示】
    これまでのインタビュー内容を統合し、最終的な「パートナーシップ憲法」を作成してください。
    以下の要件に従って、JSONを出力してください。

    1. **全条文の網羅:** これまでに決定した条文をすべて含めてください（金銭、家事、生活、愛情など）。
    2. **推敲・整頓:** 条文の表現を、より「法的かつユーモアのある」格調高い文体にブラッシュアップしてください。重複があれば整理してください。
    3. **前文と後文:** もし可能なら、心温まる「前文」や「誓いの言葉」も条文（category: 'intro' または 'closing'）として含めてください。
    
    フォーマットは以前と同じJSON形式（sections配列）です。
    通常のメッセージ（労いの言葉など）の後に、JSONを含めてください。
    `;

    try {
        const result = await chatSession.sendMessage(finalPrompt);
        const text = result.response.text();

        // Include JSON parsing logic similar to sendMessageToGemini
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
        let jsonData = null;
        let cleanText = text;

        if (jsonMatch) {
            cleanText = text.replace(jsonMatch[0], '').trim();
            try {
                jsonData = JSON.parse(jsonMatch[1]);
            } catch (e) {
                console.error("JSON Parse Error:", e);
            }
        }
        return { text: cleanText, data: jsonData };
    } catch (error) {
        console.error("Final Generation Error:", error);
        return { text: "生成中にエラーが発生しました。", data: null };
    }
};
