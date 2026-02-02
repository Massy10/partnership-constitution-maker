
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

    // Create Supabase Client with User Context
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    // Get User User
    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser()

    if (userError || !user) {
      throw new Error('Invalid User Token')
    }

    // Get Couple ID
    const { data: userData, error: profileError } = await supabaseClient
      .from('users')
      .select('couple_id')
      .eq('id', user.id)
      .single()

    if (profileError || !userData?.couple_id) {
      throw new Error('User is not part of a couple')
    }
    const coupleId = userData.couple_id

    // 2. Process Image Input
    // Expecting JSON with base64 image
    const { image } = await req.json()
    if (!image) {
      throw new Error('No image data provided')
    }
    const base64Image = image

    const apiKey = Deno.env.get('GEMINI_API_KEY')
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not set')
    }

    const prompt = `
      Analyze this image for a couple's shared memory scrapbook.
      Return a JSON object with the following fields:
      - overall_summary: A short, warm sentence describing the moment (e.g. "A cozy coffee date on a rainy afternoon").
      - tags: An array of strings (max 5 tags, e.g. "Coffee", "Date", "Rain").
      - location_type: The type of location (e.g. "Cafe", "Park", "Home", "Restaurant").
      - vibe: The emotional atmosphere (e.g. "Romantic", "Chill", "Exciting").
      
      Do not include markdown code blocks. Just return the JSON.
    `

    // Use REST API directly for better compatibility
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: 'image/jpeg', data: base64Image } }
            ]
          }]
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

    // Clean up response if it contains markdown
    const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim()
    let analysis
    try {
      analysis = JSON.parse(cleanedText)
    } catch (e) {
      console.error('Failed to parse Gemini response:', responseText)
      // Fallback
      analysis = {
        overall_summary: "A beautiful moment caught in time.",
        tags: ["Memory"],
        location_type: "Unknown",
        vibe: "Happy"
      }
    }

    // 4. Save to Database (Analyze & Discard Policy: We do NOT save the image)
    const { error: dbError } = await supabaseClient
      .from('shared_memories')
      .insert({
        couple_id: coupleId,
        analysis_text: analysis.overall_summary,
        tags: analysis.tags,
        location_type: analysis.location_type,
        vibe: analysis.vibe,
      })

    if (dbError) {
      throw new Error('Failed to save memory: ' + dbError.message)
    }

    // 5. Return Success
    return new Response(
      JSON.stringify({ success: true, analysis }),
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
