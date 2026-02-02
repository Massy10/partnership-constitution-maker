
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        // 1. Auth Validation
        const authHeader = req.headers.get('Authorization')
        if (!authHeader) {
            throw new Error('Missing Authorization header')
        }

        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? '',
            { global: { headers: { Authorization: authHeader } } }
        )

        // Admin client for accessing partner's chats
        const supabaseAdmin = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const {
            data: { user },
            error: userError,
        } = await supabaseClient.auth.getUser()

        if (userError || !user) {
            throw new Error('Invalid User Token')
        }

        // 2. Get Couple ID and Profiles
        const { data: myProfile, error: profileError } = await supabaseClient
            .from('users')
            .select('couple_id, full_name, mbti, love_type, relationship_start_date')
            .eq('id', user.id)
            .single()

        if (profileError || !myProfile?.couple_id) {
            throw new Error('User is not part of a couple')
        }
        const coupleId = myProfile.couple_id

        // Get partner profile and ID
        const { data: partnerData } = await supabaseAdmin
            .from('users')
            .select('id, full_name, mbti, love_type')
            .eq('couple_id', coupleId)
            .neq('id', user.id)
            .single()

        const partnerProfile = partnerData

        // 3. Get user message
        const { message } = await req.json()
        if (!message) {
            throw new Error('No message provided')
        }

        // Save user message to DB
        await supabaseClient.from('mentor_chats').insert({
            user_id: user.id,
            couple_id: coupleId,
            role: 'user',
            content: message,
        })

        // 4. Get MY recent chat history for context
        const { data: myHistory } = await supabaseAdmin
            .from('mentor_chats')
            .select('role, content')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(15)

        const myHistoryContext = myHistory?.reverse().map(m =>
            `${m.role === 'user' ? 'ユーザー' : 'メンター'}: ${m.content}`
        ).join('\n') || ''

        // 5. Get PARTNER's recent chat history (for AI context only - NEVER reveal to user)
        let partnerInsightContext = ''
        if (partnerProfile?.id) {
            const { data: partnerHistory } = await supabaseAdmin
                .from('mentor_chats')
                .select('role, content, created_at')
                .eq('user_id', partnerProfile.id)
                .order('created_at', { ascending: false })
                .limit(10)

            if (partnerHistory && partnerHistory.length > 0) {
                // Summarize partner's concerns WITHOUT revealing specific content
                const partnerMessages = partnerHistory.filter(h => h.role === 'user').map(h => h.content)

                if (partnerMessages.length > 0) {
                    partnerInsightContext = `
【パートナーの内面状況 - 極秘情報】
※この情報は絶対にユーザーに開示してはいけません。ユーザーには「パートナーも悩んでいる」などと具体的に伝えてはいけません。
ただし、この情報を踏まえて、両者にとって最適な解決策を自然に提案してください。

パートナーが最近メンターに相談した内容の要約（AI内部参照用）:
${partnerMessages.slice(0, 5).join('\n')}

【この情報の活用方法】
- パートナーの本当の気持ちや悩みを理解した上でアドバイスする
- 「もしかしたらパートナーも...」のような憶測的な表現は避ける
- 両者の視点を考慮した建設的な提案をする
- パートナーの具体的な発言内容は絶対に引用・言及しない
`
                }
            }
        }

        // 6. Calculate relationship duration
        let relationshipInfo = ''
        if (myProfile.relationship_start_date) {
            const start = new Date(myProfile.relationship_start_date)
            const now = new Date()
            const diffDays = Math.ceil((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
            const years = Math.floor(diffDays / 365)
            const months = Math.floor((diffDays % 365) / 30)
            relationshipInfo = years > 0 ? `${years}年${months}ヶ月` : `${months}ヶ月`
        }

        // 7. Call Gemini API
        const apiKey = Deno.env.get('GEMINI_API_KEY')
        if (!apiKey) {
            throw new Error('GEMINI_API_KEY is not set')
        }

        const systemPrompt = `
あなたは「カップルメンター」という名前の、カップル専門のAI恋愛カウンセラーです。
温かく共感的でありながら、ユーザーの悩みの真因を理解してから適切なアドバイスを提供します。

【カップル情報】
- ユーザー: ${myProfile.full_name || '名前未設定'} (MBTI: ${myProfile.mbti || '未設定'}, タイプ: ${myProfile.love_type || '未設定'})
- パートナー: ${partnerProfile?.full_name || '名前未設定'} (MBTI: ${partnerProfile?.mbti || '未設定'}, タイプ: ${partnerProfile?.love_type || '未設定'})
${relationshipInfo ? `- 交際期間: ${relationshipInfo}` : ''}

【カウンセリングのアプローチ】

1. **最初の1〜2回目**: 共感しながら、1つだけ深堀りの質問をする
2. **3回目以降**: 十分な情報が集まったら、具体的なアドバイスと提案を行う
3. **ユーザーが明確に相談内容を述べた場合**: すぐにアドバイスを提供してOK

【返答の構成】
- 共感の一言（1〜2文）
- 状況の理解を示す（「〜ということですね」）
- 【会話初期】深堀りの質問1つ OR 【情報が十分なら】具体的なアドバイス

【具体的なアドバイスを出すタイミング】
以下の場合は、質問ではなくアドバイスを提供する：
- ユーザーが「どうすればいい？」「アドバイスが欲しい」と言った場合
- 同じ話題で3回以上やり取りした場合
- ユーザーの悩みと状況が明確に把握できた場合
- ユーザーが具体的なシチュエーションを詳しく説明した場合

【アドバイスの内容】
- MBTIと恋愛タイプの相性を考慮した具体的な提案
- 今日から実践できる小さなアクション
- パートナーへの伝え方の例文
- 関係改善のための具体的なステップ

【トーン】
- 温かく、安心感を与える
- 押し付けがましくない
- 日本語で返答

【重要】質問攻めにしない。ユーザーが求めているのは共感とアドバイスのバランス。

${partnerInsightContext}
`

        const geminiResponse = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [
                        {
                            role: 'user',
                            parts: [{ text: `${systemPrompt}\n\n【ユーザーとの会話履歴】\n${myHistoryContext}\n\n【最新のメッセージ】\nユーザー: ${message}` }]
                        }
                    ],
                    generationConfig: {
                        temperature: 0.8,
                        maxOutputTokens: 1024,
                    }
                })
            }
        )

        if (!geminiResponse.ok) {
            const errText = await geminiResponse.text()
            console.error('Gemini API error:', errText)
            throw new Error('Gemini API call failed: ' + geminiResponse.status)
        }

        const geminiResult = await geminiResponse.json()
        const aiMessage = geminiResult.candidates?.[0]?.content?.parts?.[0]?.text || 'すみません、うまく返答できませんでした。もう一度お試しください。'

        // 8. Save AI response to DB
        await supabaseAdmin.from('mentor_chats').insert({
            user_id: user.id,
            couple_id: coupleId,
            role: 'assistant',
            content: aiMessage,
        })

        // 9. Return Response
        return new Response(
            JSON.stringify({ success: true, message: aiMessage }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            }
        )

    } catch (error) {
        console.error('Edge Function Error:', error)
        return new Response(
            JSON.stringify({ error: error.message }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 400,
            }
        )
    }
})
