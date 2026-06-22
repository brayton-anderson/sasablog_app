// supabase/functions/word-count/index.ts
// Deploy: npx supabase functions deploy word-count

import "jsr:@supabase/functions-js/edge-runtime.d.ts"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders })
  }

  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders })
  }

  try {
    const { content } = await req.json() as { content?: string }

    if (!content || typeof content !== "string") {
      return Response.json({ error: "content string is required" }, { status: 400, headers: corsHeaders })
    }

    const trimmed = content.trim()

    // Word count: split on whitespace sequences
    const words = trimmed === "" ? 0 : trimmed.split(/\s+/).length

    // Character count (excluding whitespace)
    const characters = trimmed.replace(/\s/g, "").length

    // Estimated reading time (avg adult reads ~200 wpm)
    const reading_time_minutes = Math.max(1, Math.ceil(words / 200))

    // Sentence count (rough: ends in . ! ?)
    const sentences = (trimmed.match(/[.!?]+/g) ?? []).length || 1

    // Paragraph count
    const paragraphs = trimmed.split(/\n{2,}/).filter(Boolean).length || 1

    // Flesch readability score (simplified)
    const avgWordsPerSentence = words / sentences
    const avgSyllables = words * 1.3 // rough average English word
    const flesch = Math.round(206.835 - 1.015 * avgWordsPerSentence - 84.6 * (avgSyllables / words))
    const readabilityScore = Math.min(100, Math.max(0, flesch))

    return Response.json({
      words,
      characters,
      reading_time_minutes,
      sentences,
      paragraphs,
      readability_score: readabilityScore,
    }, { headers: { ...corsHeaders, "Content-Type": "application/json" } })

  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    return Response.json({ error: msg }, { status: 500, headers: corsHeaders })
  }
})
