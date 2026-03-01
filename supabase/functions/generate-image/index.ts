import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const BFL_BASE = "https://api.bfl.ai";
const POLL_INTERVAL_MS = 3000;
const MAX_POLLS = 60;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const bflKey = Deno.env.get("BFL_API_KEY");
    if (!bflKey) throw new Error("BFL_API_KEY not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const { prompt, lighting, style, width, height } = await req.json();
    if (!prompt?.trim()) {
      return new Response(
        JSON.stringify({ error: "prompt is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const imgWidth = width ?? 1024;
    const imgHeight = height ?? 768;

    // 1. Submit to BFL
    const submitRes = await fetch(`${BFL_BASE}/v1/flux-2-klein-9b`, {
      method: "POST",
      headers: {
        "x-key": bflKey,
        "Content-Type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        prompt,
        width: imgWidth,
        height: imgHeight,
        output_format: "jpeg",
      }),
    });

    if (!submitRes.ok) {
      const errText = await submitRes.text();
      throw new Error(`BFL submit failed (${submitRes.status}): ${errText}`);
    }

    const { id: taskId, polling_url: pollingUrl } = await submitRes.json();

    // 2. Poll until Ready
    let imageUrl: string | null = null;

    for (let i = 0; i < MAX_POLLS; i++) {
      await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));

      const pollRes = await fetch(pollingUrl ?? `${BFL_BASE}/v1/get_result?id=${taskId}`, {
        headers: { "x-key": bflKey, accept: "application/json" },
      });

      const result = await pollRes.json();

      if (result.status === "Ready") {
        imageUrl = result.result?.sample ?? result.output?.sample;
        break;
      }
      if (result.status === "Error" || result.status === "Request Moderated" || result.status === "Content Moderated") {
        throw new Error(`BFL generation failed: ${result.status}`);
      }
    }

    if (!imageUrl) throw new Error("Generation timed out");

    // 3. Download image from BFL temporary URL
    const imgRes = await fetch(imageUrl);
    if (!imgRes.ok) throw new Error("Failed to download image from BFL");
    const imgBlob = await imgRes.blob();
    const imgBuffer = new Uint8Array(await imgBlob.arrayBuffer());

    // 4. Upload to Supabase Storage
    const storagePath = `${crypto.randomUUID()}.jpg`;
    const { error: uploadError } = await supabase.storage
      .from("generations")
      .upload(storagePath, imgBuffer, {
        contentType: "image/jpeg",
        upsert: false,
      });

    if (uploadError) throw new Error(`Storage upload failed: ${uploadError.message}`);

    const { data: publicUrlData } = supabase.storage
      .from("generations")
      .getPublicUrl(storagePath);

    const publicUrl = publicUrlData.publicUrl;

    // 5. Save metadata to database
    const { data: row, error: dbError } = await supabase
      .from("generations")
      .insert({
        prompt,
        lighting: lighting ?? null,
        style: style ?? null,
        image_url: publicUrl,
        storage_path: storagePath,
        width: imgWidth,
        height: imgHeight,
      })
      .select()
      .single();

    if (dbError) throw new Error(`DB insert failed: ${dbError.message}`);

    return new Response(
      JSON.stringify(row),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
