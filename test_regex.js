
const text = `あい様、そしてしょう様。左様でございますか。
今後、本憲法においては「あい様を甲」、「しょう様を乙」と定義し、お二人の愛の共同体を守護する厳格かつ慈愛に満ちた条文を刻んでまいります。

さて、国家運営においても家庭運営においても、最も重要な礎となるのは「財務」でございます。まずは金銭に関する第一歩として、**家賃、光熱費、食費といった「日々の生活費の分担」**について、現在の運用や理想のルールを教えていただけますでしょうか？

(例：完全に折半、収入に応じた傾斜配分、項目ごとに担当を決める、など)

\`\`\`json
{
"update": {
"names": ["あい", "しょう"]
},
"next_topic": "金銭管理（生活費の分担）"
}
\`\`\`
`;

const regexOriginal = /```json\s*([\s\S]*?)\s*```/;
const matchOriginal = text.match(regexOriginal);
console.log("Original Match:", matchOriginal ? "YES" : "NO");

const regexNew = /```(?:json)?\s*([\s\S]*?)\s*```/i;
const matchNew = text.match(regexNew);
console.log("New Match:", matchNew ? "YES" : "NO");

if (matchNew) {
    console.log("Captured Group 1:", matchNew[1]);
    try {
        JSON.parse(matchNew[1]);
        console.log("JSON Parse: SUCCESS");
    } catch (e) {
        console.log("JSON Parse: FAILED", e.message);
    }
}
