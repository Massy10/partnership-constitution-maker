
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
            .select('couple_id, full_name, mbti')
            .eq('id', user.id)
            .single()

        if (profileError || !myProfile?.couple_id) {
            throw new Error('User is not part of a couple')
        }
        const coupleId = myProfile.couple_id

        // Get partner profile
        const { data: partnerProfile } = await supabaseClient
            .from('users')
            .select('full_name, mbti')
            .eq('couple_id', coupleId)
            .neq('id', user.id)
            .single()

        // 3. Get mentor chat history for context
        const { data: mentorChats } = await supabaseClient
            .from('mentor_chats')
            .select('message, sender_type')
            .eq('couple_id', coupleId)
            .order('created_at', { ascending: false })
            .limit(20)

        const chatContext = mentorChats?.map(m =>
            `${m.sender_type === 'user' ? 'User' : 'AI'}: ${m.message}`
        ).reverse().join('\n') || 'まだ会話履歴がありません'

        // 4. Get recent memories
        const { data: memories } = await supabaseClient
            .from('shared_memories')
            .select('analysis_text, vibe, tags')
            .eq('couple_id', coupleId)
            .order('created_at', { ascending: false })
            .limit(5)

        const memoriesContext = memories?.map(m =>
            `[${m.vibe}] ${m.analysis_text} (タグ: ${m.tags?.join(', ') || 'なし'})`
        ).join('\n') || 'まだ思い出がありません'

        // 5. Call Gemini to suggest mission
        const apiKey = Deno.env.get('GEMINI_API_KEY')
        if (!apiKey) {
            throw new Error('GEMINI_API_KEY is not set')
        }

        const prompt = `
あなたはカップル向けのミッション提案AIです。
以下の情報をもとに、カップルが楽しめる具体的なミッションを1つ提案してください。

【カップル情報】
- ユーザー: ${myProfile.full_name || '名前未設定'} (MBTI: ${myProfile.mbti || '未設定'})
- パートナー: ${partnerProfile?.full_name || '名前未設定'} (MBTI: ${partnerProfile?.mbti || '未設定'})

【AIメンターとの会話履歴】
${chatContext}

【最近の思い出】
${memoriesContext}

【ミッション提案のルール】
1. 会話履歴から課題や興味を読み取り、それに関連したミッションを提案
2. 二人のMBTIの相性を考慮（例: 内向型同士なら家でできるミッション）
3. 具体的で実行可能なミッション（15分〜2時間で完了できるもの）
4. 楽しくてポジティブな内容

JSON形式で返答してください:
{
  "title": "ミッションのタイトル（短く魅力的に）",
  "description": "ミッションの説明（50-100文字）",
  "estimated_time": "所要時間（例: 30分）",
  "category": "カテゴリ（デート/コミュニケーション/サプライズ/リラックス）"
}

JSONのみを返してください。マークダウンは不要です。
`

        const geminiResponse = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ role: 'user', parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.9,
                        maxOutputTokens: 512,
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
        const responseText = geminiResult.candidates?.[0]?.content?.parts?.[0]?.text || ''

        // Parse the JSON response
        const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim()
        let missionData
        try {
            missionData = JSON.parse(cleanedText)
        } catch (e) {
            console.error('Failed to parse mission response:', responseText)
            missionData = {
                title: "今日のサプライズ",
                description: "パートナーに小さなサプライズを用意してみましょう！",
                estimated_time: "30分",
                category: "サプライズ"
            }
        }

        // 6. Save mission to database
        const { data: newMission, error: dbError } = await supabaseClient
            .from('missions')
            .insert({
                couple_id: coupleId,
                title: missionData.title,
                description: `${missionData.description}\n\n⏱ ${missionData.estimated_time} | 📁 ${missionData.category}`,
                status: 'pending',
            })
            .select()
            .single()

        if (dbError) {
            throw new Error('Failed to save mission: ' + dbError.message)
        }

        // 7. Return Response
        return new Response(
            JSON.stringify({ success: true, mission: newMission }),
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
