import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

const Body = z.object({ email: z.string().trim().toLowerCase().email().max(254) });

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

// Public endpoint: it never says whether an email is registered, and only
// emails the administrator registered ever get a reset link.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Invalid request body" }, 400);
  }
  const parsed = Body.safeParse(payload);
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
  const { email } = parsed.data;

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: registered, error: checkError } = await admin.rpc("is_registered_staff_email", { p_email: email });
  if (checkError) {
    console.error("registration check failed", checkError.message);
    return json({ error: "Could not process the request" }, 500);
  }
  if (!registered) {
    console.log("reset skipped: email not registered");
    return json({ ok: true });
  }

  // A registered email may not have an account yet (public sign-up is off): create it so the link can be sent.
  const { data: created, error: createError } = await admin.auth.admin.createUser({ email, email_confirm: true });
  if (created?.user) {
    const { error: bindError } = await admin.rpc("bind_invited_account", { p_user_id: created.user.id });
    if (bindError) console.error("role binding failed", bindError.message);
    console.log("account created for a registered email");
  } else if (createError && createError.status !== 422 && !/already|exists|registered/i.test(createError.message)) {
    console.error("account creation failed", createError.message);
    return json({ error: "Could not process the request" }, 500);
  }

  // The auth service only accepts redirect addresses on its allow list.
  const origin = req.headers.get("origin") ?? "";
  const redirectTo = /^https:\/\/|^http:\/\/localhost(:\d+)?$/.test(origin) ? `${origin}/reset-password` : undefined;
  const { error: sendError } = await admin.auth.resetPasswordForEmail(email, { redirectTo });
  if (sendError) {
    console.error("reset email failed", sendError.message);
    return json({ error: "Could not send the email" }, 500);
  }
  console.log("reset link sent to a registered email");
  return json({ ok: true });
});
