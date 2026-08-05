"use client";

import { useState } from "react";
import { supabase } from "@/utils/supabase/client";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  
  // Login State
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  
  // Register State
  const [regFirstName, setRegFirstName] = useState("");
  const [regLastName, setRegLastName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });
    if (error) {
      setError(error.message);
    } else if (data.user) {
      // Query the database to check if this user is banned
      const { data: dbUser, error: dbError } = await supabase
        .from("users")
        .select("banned")
        .eq("id", data.user.id)
        .single();

      if (dbUser?.banned === true) {
        await supabase.auth.signOut();
        setError("Your account has been suspended. Please contact support.");
      } else if (!data.user.email_confirmed_at) {
        // Enforce email confirmation check: sign out immediately if not confirmed
        await supabase.auth.signOut();
        setError("Please confirm your email address before signing in. Check your inbox for the confirmation link.");
      } else {
        window.location.href = "/home";
      }
    }
    setLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreeTerms) {
      setError("You must agree to the Terms of Service.");
      return;
    }
    setLoading(true);
    setError(null);
    
    // Attempt sign up
    const { data, error } = await supabase.auth.signUp({
      email: regEmail,
      password: regPassword,
      options: {
        data: {
          full_name: `${regFirstName} ${regLastName}`.trim(),
          phone: regPhone,
        }
      }
    });

    if (error) setError(error.message);
    else {
      // Create user record in our custom users table using RPC or trigger,
      // but usually Supabase Auth creates auth.users, and a trigger copies to public.users.
      // We perform a resilient insert to support a phone column if the user has added it.
      if (data.user) {
        try {
          const { error: insertError } = await supabase.from("users").insert({
            id: data.user.id,
            email: data.user.email,
            full_name: `${regFirstName} ${regLastName}`.trim(),
            phone: regPhone,
          });

          if (insertError) {
            // Check if column doesn't exist (PGRST204 or message mentions phone)
            if (insertError.code === 'PGRST204' || insertError.message?.includes('phone')) {
              console.warn("Public 'users' table does not have a 'phone' column yet. Retrying insert without 'phone'. Add a 'phone' column in your Supabase DB to enable public phone storage.");
              const { error: retryError } = await supabase.from("users").insert({
                id: data.user.id,
                email: data.user.email,
                full_name: `${regFirstName} ${regLastName}`.trim(),
              });
              if (retryError) throw retryError;
            } else {
              throw insertError;
            }
          }
        } catch (dbErr: any) {
          console.error("Database user creation failed:", dbErr);
        }
      }
      
      // If email confirmation is enabled, session will be null because user is not authenticated yet.
      if (!data.session) {
        alert("Registration successful! A confirmation link has been sent to your email. Please confirm your email address before attempting to sign in.");
        setIsLogin(true); // Switch to Login screen
      } else {
        alert("Registration successful! You are now logged in.");
        window.location.href = "/home";
      }
    }
    setLoading(false);
  };

  return (
    <div className="bg-background text-on-surface font-body-md overflow-x-hidden">
      {/* Top AppBar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-container-padding-mobile py-6 md:px-container-padding-desktop bg-transparent">
        <div className="font-display-lg text-display-lg-mobile md:text-display-lg text-primary tracking-tight">BoDu</div>
        <div className="hidden md:flex items-center gap-6">
          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">Curated Living</span>
        </div>
      </header>

      <main className="min-h-screen flex flex-col md:flex-row">
        {/* Visual Side */}
        <section className="hidden md:flex md:w-1/2 h-screen sticky top-0 overflow-hidden bg-surface-container">
          <div className="relative w-full h-full">
            <img 
              className="absolute inset-0 w-full h-full object-cover grayscale-[20%] contrast-[1.05]" 
              alt="A high-end minimalist living room" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBI7fzdaK6TmjUrxuA_yqPgeEDIrTC1ah3O8uM5ROntKdduMs79jmV_v0cVpT-krUApvrNzeaeE_3YcNDPdlX0uiNiRtbS1fNsiIg9MGYVCCS7Fi7F4tuPzNjb6hIQXVgWWB4W3Tjl-6SiuHQUX-qbPjeGrMRkoQfup5KmzSkfMdMy67cvbS0KoQrlKToIg5-dKuA2h7MbZABBsF3h68i3-BqyuqXpWFBPYyHnthkabKbFhWIyGleWLeecigRirn6WZecqscHNhTFA"
            />
            <div className="absolute inset-0 bg-primary/5"></div>
            <div className="absolute bottom-12 left-12 max-w-sm">
              <h1 className="font-headline-md text-headline-md text-primary mb-4 italic">Quiet luxury for the intentional home.</h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant">Join a community of connoisseurs who value craftsmanship over ornamentation.</p>
            </div>
          </div>
        </section>

        {/* Form Side */}
        <section className="flex-1 flex flex-col justify-center items-center px-container-padding-mobile py-24 md:px-12 lg:px-24">
          <div className="w-full max-w-md">
            {/* Toggle Container */}
            <div className="flex justify-center mb-12">
              <div className="bg-surface-container p-1 rounded-full flex relative w-64 h-12">
                <div 
                  className={`absolute top-1 left-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-full shadow-sm transition-transform duration-300 ease-out ${isLogin ? 'translate-x-0' : 'translate-x-[100%]'}`}
                ></div>
                <button 
                  onClick={() => setIsLogin(true)}
                  className={`flex-1 relative z-10 font-label-caps text-label-caps transition-colors duration-300 ${isLogin ? 'text-primary' : 'text-on-surface-variant'}`}
                >
                  SIGN IN
                </button>
                <button 
                  onClick={() => setIsLogin(false)}
                  className={`flex-1 relative z-10 font-label-caps text-label-caps transition-colors duration-300 ${!isLogin ? 'text-primary' : 'text-on-surface-variant'}`}
                >
                  SIGN UP
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-error-container text-on-error-container rounded-lg text-sm text-center">
                {error}
              </div>
            )}

            {/* Sign In Form */}
            {isLogin ? (
              <div className="form-transition opacity-100 transform translate-y-0">
                <header className="mb-10 text-center md:text-left">
                  <h2 className="font-headline-sm text-headline-sm text-primary mb-2">Welcome Back</h2>
                  <p className="font-body-md text-body-md text-on-surface-variant">Please enter your credentials to access your collection.</p>
                </header>
                <form className="space-y-6" onSubmit={handleLogin}>
                  <div className="space-y-2">
                    <label className="block font-label-caps text-label-caps text-on-surface-variant" htmlFor="signin-email">EMAIL ADDRESS</label>
                    <input 
                      className="w-full h-14 px-4 bg-surface-container-low border-none rounded-xl focus:ring-1 focus:ring-primary transition-all text-body-md" 
                      id="signin-email" 
                      type="email" 
                      required
                      placeholder="name@curated.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="block font-label-caps text-label-caps text-on-surface-variant" htmlFor="signin-password">PASSWORD</label>
                      <a className="text-[11px] font-label-caps text-primary underline underline-offset-4 hover:opacity-70 transition-opacity" href="#">FORGOT?</a>
                    </div>
                    <input 
                      className="w-full h-14 px-4 bg-surface-container-low border-none rounded-xl focus:ring-1 focus:ring-primary transition-all text-body-md" 
                      id="signin-password" 
                      type="password" 
                      required
                      placeholder="********"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                    />
                  </div>
                  <div className="pt-4">
                    <button 
                      disabled={loading}
                      className="w-full h-14 bg-primary text-on-primary font-label-caps text-label-caps tracking-widest rounded-xl hover:opacity-90 active:scale-[0.98] transition-all soft-depth-shadow uppercase disabled:opacity-50"
                    >
                      {loading ? "Entering..." : "Enter Workspace"}
                    </button>
                  </div>
                </form>
                <div className="mt-12">
                  <div className="relative flex items-center mb-8">
                    <div className="flex-grow border-t border-surface-variant"></div>
                    <span className="flex-shrink mx-4 font-label-caps text-[10px] text-on-tertiary-container uppercase">Social Gateway</span>
                    <div className="flex-grow border-t border-surface-variant"></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <button className="flex items-center justify-center h-12 border border-surface-variant rounded-xl hover:bg-surface-container-lowest transition-colors">
                      <span className="material-symbols-outlined mr-2 text-[20px]">google</span>
                      <span className="font-label-caps text-[11px]">GOOGLE</span>
                    </button>
                    <button className="flex items-center justify-center h-12 border border-surface-variant rounded-xl hover:bg-surface-container-lowest transition-colors">
                      <span className="material-symbols-outlined mr-2 text-[20px]">ios</span>
                      <span className="font-label-caps text-[11px]">APPLE</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Sign Up Form */
              <div className="form-transition opacity-100 transform translate-y-0">
                <header className="mb-10 text-center md:text-left">
                  <h2 className="font-headline-sm text-headline-sm text-primary mb-2">Create Account</h2>
                  <p className="font-body-md text-body-md text-on-surface-variant">Begin your journey towards a more curated aesthetic lifestyle.</p>
                </header>
                <form className="space-y-6" onSubmit={handleSignUp}>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block font-label-caps text-label-caps text-on-surface-variant" htmlFor="signup-first">FIRST NAME</label>
                      <input 
                        className="w-full h-14 px-4 bg-surface-container-low border-none rounded-xl focus:ring-1 focus:ring-primary transition-all text-body-md" 
                        id="signup-first" 
                        type="text" 
                        required
                        placeholder="Jane"
                        value={regFirstName}
                        onChange={(e) => setRegFirstName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block font-label-caps text-label-caps text-on-surface-variant" htmlFor="signup-last">LAST NAME</label>
                      <input 
                        className="w-full h-14 px-4 bg-surface-container-low border-none rounded-xl focus:ring-1 focus:ring-primary transition-all text-body-md" 
                        id="signup-last" 
                        type="text" 
                        required
                        placeholder="Doe"
                        value={regLastName}
                        onChange={(e) => setRegLastName(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="block font-label-caps text-label-caps text-on-surface-variant" htmlFor="signup-email">EMAIL ADDRESS</label>
                    <input 
                      className="w-full h-14 px-4 bg-surface-container-low border-none rounded-xl focus:ring-1 focus:ring-primary transition-all text-body-md" 
                      id="signup-email" 
                      type="email" 
                      required
                      placeholder="hello@aesthetic.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block font-label-caps text-label-caps text-on-surface-variant" htmlFor="signup-phone">PHONE NUMBER</label>
                    <input 
                      className="w-full h-14 px-4 bg-surface-container-low border-none rounded-xl focus:ring-1 focus:ring-primary transition-all text-body-md" 
                      id="signup-phone" 
                      type="tel" 
                      required
                      placeholder="+1 (555) 012-3456"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block font-label-caps text-label-caps text-on-surface-variant" htmlFor="signup-password">CREATE PASSWORD</label>
                    <input 
                      className="w-full h-14 px-4 bg-surface-container-low border-none rounded-xl focus:ring-1 focus:ring-primary transition-all text-body-md" 
                      id="signup-password" 
                      type="password" 
                      required
                      placeholder="Min. 8 characters"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                    />
                  </div>
                  <div className="flex items-start gap-3 py-2">
                    <input 
                      className="mt-1 rounded bg-surface-container-low border-none text-primary focus:ring-primary" 
                      id="terms" 
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                    />
                    <label className="text-[12px] text-on-surface-variant leading-relaxed" htmlFor="terms">
                      I agree to the <a className="text-primary underline" href="#">Terms of Service</a> and <a className="text-primary underline" href="#">Privacy Policy</a>.
                    </label>
                  </div>
                  <div className="pt-2">
                    <button 
                      disabled={loading}
                      className="w-full h-14 bg-primary text-on-primary font-label-caps text-label-caps tracking-widest rounded-xl hover:opacity-90 active:scale-[0.98] transition-all soft-depth-shadow uppercase disabled:opacity-50"
                    >
                      {loading ? "Creating..." : "Create My Account"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Footer Text */}
            <footer className="mt-16 text-center">
              <p className="font-body-md text-[12px] text-on-tertiary-container italic">Â© 2024 BoDu Atelier. All Rights Reserved.</p>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
