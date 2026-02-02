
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
        const { targetUserId, title, body, data } = await req.json()

        if (!targetUserId || !title || !body) {
            throw new Error('Missing required fields: targetUserId, title, body')
        }

        // Create admin client to bypass RLS
        const supabaseAdmin = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        // Get user's push token
        const { data: userData, error: userError } = await supabaseAdmin
            .from('users')
            .select('push_token')
            .eq('id', targetUserId)
            .single()

        if (userError || !userData?.push_token) {
            console.log('No push token found for user:', targetUserId)
            return new Response(
                JSON.stringify({ success: false, reason: 'No push token' }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
            )
        }

        // Send push notification via Expo
        const message = {
            to: userData.push_token,
            sound: 'default',
            title,
            body,
            data: data || {},
        }

        const expoPushResponse = await fetch('https://exp.host/--/api/v2/push/send', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Accept-encoding': 'gzip, deflate',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(message),
        })

        const expoPushResult = await expoPushResponse.json()
        console.log('Push notification sent:', expoPushResult)

        return new Response(
            JSON.stringify({ success: true, result: expoPushResult }),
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
