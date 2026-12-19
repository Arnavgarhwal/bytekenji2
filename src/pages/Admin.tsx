import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, KeyRound, LogOut, MailPlus, ShieldCheck, ShieldEllipsis } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Stage = "loading" | "signed-out" | "checking" | "enroll" | "verify" | "recovery" | "recovery-codes" | "ready" | "denied" | "error";
type StaffInvitationRow = { email: string; created_at: string; accepted_at: string | null };

const bytesToHex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

const hashCode = async (code: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code));
  return bytesToHex(new Uint8Array(digest));
};

const makeRecoveryCodes = () =>
  Array.from({ length: 10 }, () => bytesToHex(crypto.getRandomValues(new Uint8Array(16))).toUpperCase());

const Admin = () => {
  const [stage, setStage] = useState<Stage>("loading");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordMode, setPasswordMode] = useState(false);
  const [passwordLinkSent, setPasswordLinkSent] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [role, setRole] = useState<"admin" | "staff" | "">("");
  const [errorMessage, setErrorMessage] = useState("");
  const [factorId, setFactorId] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [recoveryInput, setRecoveryInput] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [recoveryAccepted, setRecoveryAccepted] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteSaved, setInviteSaved] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    const applySession = (user: { email?: string } | null) => {
      if (!active) return;
      setUserEmail(user?.email ?? "");
      setStage(user ? "checking" : "signed-out");
    };
    supabase.auth.getSession().then(({ data }) => applySession(data.session?.user ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => applySession(session?.user ?? null));
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;
    const checkAccess = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (!active) return;
      if (userError || !user) {
        setStage("signed-out");
        return;
      }

      const readRole = () => (supabase as any)
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();
      let { data: roleRow, error: roleError } = await readRole();
      if (!roleError && !roleRow?.role) {
        // The backend decides who the first administrator is; the address never ships to the browser.
        const { data: granted } = await (supabase as any).rpc("bootstrap_initial_admin");
        if (granted) ({ data: roleRow, error: roleError } = await readRole());
      }
      if (!active) return;
      if (roleError || !roleRow?.role) {
        setStage("denied");
        return;
      }
      setRole(roleRow.role);

      const [{ data: factors, error: factorError }, { data: assurance }] = await Promise.all([
        supabase.auth.mfa.listFactors(),
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      ]);
      if (!active) return;
      if (factorError) {
        setErrorMessage(factorError.message);
        setStage("error");
        return;
      }
      const verifiedTotp = factors.totp.find((factor) => factor.status === "verified");
      if (!verifiedTotp) {
        setFactorId("");
        setStage("enroll");
        return;
      }
      setFactorId(verifiedTotp.id);
      const { data: recoveryGrant } = await (supabase as any).rpc("has_mfa_admin_access");
      if (!active) return;
      if (assurance?.currentLevel !== "aal2" && !recoveryGrant) {
        setStage("verify");
        return;
      }
      const { data: hasCodes, error: codesError } = await (supabase as any).rpc("has_my_mfa_recovery_codes");
      if (!active) return;
      if (codesError) {
        setErrorMessage(codesError.message);
        setStage("error");
        return;
      }
      if (!hasCodes) {
        const codes = makeRecoveryCodes();
        const hashes = await Promise.all(codes.map(hashCode));
        const { error: saveError } = await (supabase as any).rpc("replace_my_mfa_recovery_codes", { p_code_hashes: hashes });
        if (!active) return;
        if (saveError) {
          setErrorMessage(saveError.message);
          setStage("error");
          return;
        }
        setRecoveryCodes(codes);
        setRecoveryAccepted(false);
        setStage("recovery-codes");
        return;
      }
      setStage("ready");
    };

    if (userEmail) {
      setStage("checking");
      void checkAccess();
    } else {
      setRole("");
    }
    return () => { active = false; };
  }, [userEmail, refreshKey]);

  const invitationsQuery = useQuery({
    queryKey: ["admin-staff-invitations", userEmail],
    enabled: stage === "ready" && role === "admin",
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("staff_invitations")
        .select("email, created_at, accepted_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as StaffInvitationRow[];
    },
  });

  const inviteMutation = useMutation({
    mutationFn: async (targetEmail: string) => {
      const { data: accountFound, error } = await (supabase as any).rpc("invite_staff", { p_email: targetEmail });
      if (error) throw error;
      const { error: mailError } = await supabase.auth.signInWithOtp({
        email: targetEmail,
        options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/admin` },
      });
      return { accountFound: Boolean(accountFound), emailLinkSent: !mailError };
    },
    onSuccess: async ({ accountFound, emailLinkSent }) => {
      setInviteSaved(emailLinkSent);
      setInviteEmail("");
      setErrorMessage(emailLinkSent
        ? ""
        : "The staff email is registered, but no sign-in link could be sent. First add or invite this email under Lovable Cloud → Users, then return here to send the link.");
      if (emailLinkSent && !accountFound) {
        setErrorMessage("The access link was sent. The staff role becomes active after the invited account accepts it.");
      }
      await queryClient.invalidateQueries({ queryKey: ["admin-staff-invitations", userEmail] });
    },
    onError: (error: Error) => setErrorMessage(error.message || "Could not register this staff email."),
  });

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setErrorMessage("We couldn't sign you in with those details.");
  };

  const beginTotpSetup = async () => {
    setErrorMessage("");
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "ByteKenji admin", issuer: "ByteKenji" });
    if (error || !data?.totp) {
      setErrorMessage(error?.message ?? "Could not start authenticator setup.");
      return;
    }
    setFactorId(data.id);
    setQrCode(data.totp.qr_code);
    setStage("enroll");
  };

  const verifyTotp = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage("");
    if (!factorId) {
      setErrorMessage("Start authenticator setup first.");
      return;
    }
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: totpCode.replace(/\s/g, "") });
    if (error) {
      setErrorMessage("That code didn't verify. Check the current six-digit code in your authenticator app.");
      return;
    }
    setTotpCode("");
    setQrCode("");
    setRefreshKey((key) => key + 1);
  };

  const useRecoveryCode = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage("");
    const { data: ok, error } = await (supabase as any).rpc("redeem_my_mfa_recovery_code", {
      p_code_hash: await hashCode(recoveryInput.trim().replace(/\s/g, "").toUpperCase()),
    });
    if (error || !ok) {
      setErrorMessage("That recovery code is invalid or has already been used.");
      return;
    }
    setRecoveryInput("");
    setRefreshKey((key) => key + 1);
  };

  const saveNewRecoveryCodes = async () => {
    setErrorMessage("");
    const codes = makeRecoveryCodes();
    const hashes = await Promise.all(codes.map(hashCode));
    const { error } = await (supabase as any).rpc("replace_my_mfa_recovery_codes", { p_code_hashes: hashes });
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    setRecoveryCodes(codes);
    setRecoveryAccepted(false);
    setStage("recovery-codes");
  };

  const createStaffInvitation = async (event: FormEvent) => {
    event.preventDefault();
    setInviteSaved(false);
    const normalizedEmail = inviteEmail.trim().toLowerCase();
    setErrorMessage("");
    inviteMutation.mutate(normalizedEmail);
  };

  const sendPasswordLink = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage("");
    setPasswordLinkSent(false);
    // The backend sends the link only to emails the administrator registered.
    const { error } = await supabase.functions.invoke("request-password-reset", {
      body: { email: email.trim().toLowerCase() },
    });
    if (error) {
      setErrorMessage("We couldn't send the email just now. Please wait a minute and try again.");
      return;
    }
    setPasswordLinkSent(true);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setStage("signed-out");
  };

  return (
    <main className="min-h-screen bg-background text-foreground px-5 py-12 md:py-20">
      <div className="mx-auto max-w-3xl">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Back to ByteKenji</Link>
        <header className="mt-8 mb-10 flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><ShieldCheck /></div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">ByteKenji</p>
            <h1 className="font-display text-3xl font-bold md:text-4xl">Admin workspace</h1>
          </div>
        </header>

        {errorMessage && <p role="alert" className="mb-6 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{errorMessage}</p>}

        {stage === "loading" || stage === "checking" ? (
          <section aria-live="polite" className="rounded-2xl border border-border bg-card p-8 text-muted-foreground">Checking secure access…</section>
        ) : null}

        {stage === "signed-out" && (
          <section className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <h2 className="font-display text-xl font-semibold">Sign in to continue</h2>
            <p className="mt-2 text-sm text-muted-foreground">Only invited ByteKenji staff can sign in. Multi-factor authentication is required before admin tools open.</p>
            {!passwordMode ? (
              <>
                <form onSubmit={handleSignIn} className="mt-6 space-y-4">
                  <label className="block text-sm font-medium" htmlFor="admin-email">Email</label>
                  <Input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
                  <label className="block text-sm font-medium" htmlFor="admin-password">Password</label>
                  <Input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
                  <Button type="submit" className="w-full">Sign in <ArrowRight className="ml-2 h-4 w-4" /></Button>
                </form>
                <p className="mt-4 text-xs text-muted-foreground">After your password, you'll be asked for the code from Google Authenticator.</p>
                <button type="button" className="mt-4 text-sm text-primary underline" onClick={() => { setErrorMessage(""); setPasswordLinkSent(false); setPasswordMode(true); }}>Reset your password</button>
              </>
            ) : (
              <>
                <form onSubmit={sendPasswordLink} className="mt-6 space-y-4">
                  <p className="text-sm text-muted-foreground">Enter the email your administrator registered and we'll send a link to reset your password.</p>
                  <label className="block text-sm font-medium" htmlFor="password-email">Email</label>
                  <Input id="password-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
                  <Button type="submit" className="w-full">Send reset link</Button>
                </form>
                {passwordLinkSent && <p role="status" className="mt-4 text-sm text-primary">If this email is registered by the administrator, a reset link is on its way. Check your inbox and spam folder.</p>}
                <button type="button" className="mt-4 text-sm text-primary underline" onClick={() => { setErrorMessage(""); setPasswordMode(false); }}>Back to sign in</button>
              </>
            )}
          </section>
        )}

        {stage === "denied" && (
          <section className="rounded-2xl border border-border bg-card p-8">
            <h2 className="font-display text-xl font-semibold">This account has no staff access</h2>
            <p className="mt-2 text-sm text-muted-foreground">Ask a ByteKenji administrator to register your email in the admin workspace before sending your invitation.</p>
            <Button className="mt-6" variant="outline" onClick={signOut}>Sign out</Button>
          </section>
        )}

        {(stage === "enroll" || stage === "verify" || stage === "recovery") && (
          <section className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <div className="flex items-center gap-3"><ShieldEllipsis className="h-6 w-6 text-primary" /><h2 className="font-display text-xl font-semibold">Secure your account</h2></div>
            {stage === "enroll" && (
              <div className="mt-5 space-y-4">
                <p className="text-sm text-muted-foreground">Set up a time-based code in Google Authenticator or another TOTP app. You must verify a code before any staff tools are unlocked.</p>
                {qrCode ? <img className="mx-auto h-52 w-52 rounded-xl bg-white p-3" src={qrCode} alt="Scan this QR code with your authenticator app" /> : <Button onClick={beginTotpSetup}>Set up authenticator</Button>}
                {qrCode && <form onSubmit={verifyTotp} className="space-y-3">
                  <label htmlFor="setup-totp" className="block text-sm font-medium">Enter the six-digit code shown in your app</label>
                  <Input id="setup-totp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,8}" maxLength={8} required value={totpCode} onChange={(event) => setTotpCode(event.target.value)} />
                  <Button type="submit" className="w-full">Verify and continue</Button>
                </form>}
              </div>
            )}
            {stage === "verify" && (
              <form onSubmit={verifyTotp} className="mt-5 space-y-4">
                <p className="text-sm text-muted-foreground">Enter the current code from your authenticator app to continue.</p>
                <Input aria-label="Authenticator code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,8}" maxLength={8} required value={totpCode} onChange={(event) => setTotpCode(event.target.value)} />
                <Button type="submit" className="w-full">Verify code</Button>
                <button type="button" className="text-sm text-primary underline" onClick={() => setStage("recovery")}>Use a recovery code instead</button>
              </form>
            )}
            {stage === "recovery" && (
              <form onSubmit={useRecoveryCode} className="mt-5 space-y-4">
                <p className="text-sm text-muted-foreground">Each recovery code works once and grants a short, ten-minute admin session. Store unused codes somewhere private.</p>
                <Input aria-label="Recovery code" autoComplete="off" required value={recoveryInput} onChange={(event) => setRecoveryInput(event.target.value)} />
                <Button type="submit" className="w-full">Use recovery code</Button>
                <button type="button" className="text-sm text-primary underline" onClick={() => setStage("verify")}>Back to authenticator code</button>
              </form>
            )}
          </section>
        )}

        {stage === "recovery-codes" && (
          <section className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <h2 className="font-display text-xl font-semibold">Save your recovery codes</h2>
            <p className="mt-2 text-sm text-muted-foreground">These ten codes are shown once and stored only as one-way hashes. Each is valid for one use. Save them before continuing.</p>
            <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-background p-4 font-mono text-sm">
              {recoveryCodes.map((code) => <code key={code}>{code}</code>)}
            </div>
            <Button variant="outline" className="mt-4" onClick={() => navigator.clipboard.writeText(recoveryCodes.join("\n"))}>Copy recovery codes</Button>
            <label className="mt-5 flex items-start gap-3 text-sm">
              <input type="checkbox" checked={recoveryAccepted} onChange={(event) => setRecoveryAccepted(event.target.checked)} className="mt-1 accent-primary" />
              I have saved these recovery codes somewhere private.
            </label>
            <Button className="mt-5 w-full" disabled={!recoveryAccepted} onClick={() => setStage("ready")}>Continue to admin</Button>
          </section>
        )}

        {stage === "ready" && (
          <div className="space-y-6">
            <section className="rounded-2xl border border-primary/30 bg-card p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div><p className="text-sm text-muted-foreground">Signed in as {userEmail}</p><p className="mt-1 font-semibold capitalize">{role} access · MFA verified</p></div>
                <Button variant="outline" onClick={signOut}><LogOut className="mr-2 h-4 w-4" /> Sign out</Button>
              </div>
            </section>
            {role === "admin" && (
              <section className="rounded-2xl border border-border bg-card p-6 md:p-8">
                <h2 className="font-display text-xl font-semibold">Invite staff</h2>
                <p className="mt-2 text-sm text-muted-foreground">Register a staff email and send it a one-time sign-in link. For security, first add or invite the email in Lovable Cloud → Users; self-registration is disabled. Staff access remains locked until TOTP setup and recovery codes are completed.</p>
                <form onSubmit={createStaffInvitation} className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <Input type="email" aria-label="Staff email address" placeholder="staff@example.com" required value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} />
                  <Button type="submit" className="shrink-0" disabled={inviteMutation.isPending}><MailPlus className="mr-2 h-4 w-4" /> {inviteMutation.isPending ? "Sending…" : "Register and send link"}</Button>
                </form>
                {inviteSaved && <p role="status" className="mt-4 text-sm text-primary">A one-time sign-in link was sent. The staff member must verify it and finish TOTP and recovery-code setup before opening tools.</p>}
                <div className="mt-7 border-t border-border pt-5">
                  <div className="mb-3 flex items-center justify-between gap-3"><h3 className="font-semibold">Staff invitations</h3><Button variant="ghost" size="sm" onClick={() => void invitationsQuery.refetch()}>Refresh</Button></div>
                  {invitationsQuery.isError && <p role="alert" className="mb-3 text-sm text-destructive">Could not load the invitation list. Refresh and try again.</p>}
                  {invitationsQuery.isLoading ? <p aria-live="polite" className="text-sm text-muted-foreground">Loading invitations…</p> : (invitationsQuery.data ?? []).length ? <ul className="space-y-2">{invitationsQuery.data!.map((invite) => <li key={invite.email} className="flex flex-wrap justify-between gap-2 rounded-lg bg-background px-3 py-2 text-sm"><span>{invite.email}</span><span className={invite.accepted_at ? "text-primary" : "text-muted-foreground"}>{invite.accepted_at ? "Account linked · MFA required" : "Invitation pending"}</span></li>)}</ul> : <p className="text-sm text-muted-foreground">No staff invitations yet.</p>}
                </div>
              </section>
            )}
            <section className="rounded-2xl border border-border bg-card p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div><h2 className="font-display text-xl font-semibold">Recovery codes</h2><p className="mt-1 text-sm text-muted-foreground">Regenerate codes if you need to replace a lost set; unused codes are invalidated.</p></div>
                <Button variant="outline" onClick={saveNewRecoveryCodes}><KeyRound className="mr-2 h-4 w-4" /> Regenerate codes</Button>
              </div>
            </section>
            <section className="rounded-2xl border border-border bg-card p-6 md:p-8">
              <h2 className="font-display text-xl font-semibold">Document tools</h2>
              <p className="mt-2 text-sm text-muted-foreground">Offer letters and internship certificates will be available here after setup.</p>
              <div className="mt-4 flex flex-wrap gap-3"><Button disabled variant="outline">Offer letters</Button><Button disabled variant="outline">Internship certificates</Button></div>
            </section>
          </div>
        )}

        {stage === "error" && <section className="rounded-2xl border border-destructive/40 bg-card p-6">Admin security setup needs attention. Please try again or sign out and sign back in.</section>}
        <footer className="mt-10 flex items-center justify-between text-xs text-muted-foreground"><span>Private ByteKenji staff tools</span><Link to="/privacy-policy" className="underline">Privacy policy</Link></footer>
      </div>
    </main>
  );
};

export default Admin;