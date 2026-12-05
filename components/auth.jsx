"use client";
import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { api } from "@/lib/transport";
import { ActionForm, field, select, files } from "./forms";
const email = field("email", "Email address", "email", {
    autoComplete: "email",
  }),
  password = field("password", "Password", "password", {
    autoComplete: "current-password",
  }),
  newPassword = { ...password, minLength: 8, autoComplete: "new-password" };
export const docTypes = ["NATIONAL_ID", "CERTIFICATE", "OTHER"];
function Google({ done }) {
  const ref = useRef(null),
    [ready, set] = useState(false),
    [error, fail] = useState("");
  const id = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  useEffect(() => {
    if (!ready || !id || !window.google || !ref.current) return;
    const g = window.google.accounts.id;
    g.initialize({
      client_id: id,
      callback: async (result) => {
        try {
          await api("auth/google", "POST", { idToken: result.credential });
          done();
        } catch (e) {
          fail(e.message);
        }
      },
    });
    g.renderButton(ref.current, {
      theme: "outline",
      size: "large",
      shape: "pill",
    });
  }, [ready, id, done]);
  return id ? (
    <div className="google">
      <Script
        src="https://accounts.google.com/gsi/client"
        onReady={() => set(true)}
        onError={() => fail("Google sign-in could not load.")}
      />
      <div ref={ref} />
      {error && <p role="alert">{error}</p>}
    </div>
  ) : (
    <p className="hint">
      Google sign-in requires this site's Google client ID. Email sign-in is
      available.
    </p>
  );
}
export default function Auth({ screen }) {
  const router = useRouter(),
    [info, setInfo] = useState("");
  const technician = screen === "register/technician";
  const configs = {
    login: ["Welcome back", "Sign in", "auth/login", [email, password]],
    register: [
      "Create your account",
      "Create customer account",
      "auth/register",
      [field("name", "Full name"), email, newPassword],
    ],
    "register/technician": [
      "Become a technician",
      "Submit application",
      "auth/register",
      [
        field("name", "Full name"),
        email,
        newPassword,
        field("serviceCity", "Service city"),
        field("experienceYears", "Years of experience", "number", {
          min: 0,
          max: 80,
        }),
        select("documentType", "Document type", docTypes),
        files("documents", "Verification document"),
      ],
    ],
    verify: [
      "Verify your email",
      "Verify email",
      "auth/email-verifications",
      [field("token", "Token from your verification email")],
    ],
    forgot: [
      "Forgot your password?",
      "Send reset email",
      "auth/password-reset-requests",
      [email],
    ],
    reset: [
      "Choose a new password",
      "Reset password",
      "auth/password-resets",
      [field("token", "Token from your reset email"), newPassword],
    ],
  };
  const [title, button, path, fields] = configs[screen];
  const signedIn = () => {
    const next = sessionStorage.getItem("fx_return");
    sessionStorage.removeItem("fx_return");
    router.replace(
      next && /^\/workspace(?:[/?]|$)/.test(next) ? next : "/workspace",
    );
    router.refresh();
  };
  function done() {
    if (screen === "login") signedIn();
    else if (screen.startsWith("register")) router.push("/verify");
    else if (screen === "forgot") {
      setInfo("Check your inbox for the reset token.");
      router.push("/reset");
    } else router.push("/login");
  }
  return (
    <section className="wrap auth-grid">
      <div className="auth-picture">
        <img src="/living-room.jpg" alt="A comfortable living room" />
        <strong>
          Home care,
          <br />
          <em>considered.</em>
        </strong>
      </div>
      <div className="auth-box">
        <div className="kicker">FIXORA ACCOUNT</div>
        <h1>{title}</h1>
        {screen === "verify" && (
          <p>Paste the single-use token sent to your inbox.</p>
        )}
        {screen === "reset" && (
          <p>Use the token from your password reset email.</p>
        )}
        <ActionForm
          path={path}
          fields={fields}
          button={button}
          transform={(v) =>
            screen.startsWith("register")
              ? { ...v, role: technician ? "TECHNICIAN" : "CUSTOMER" }
              : v
          }
          onDone={done}
        />
        {info && <p>{info}</p>}
        {screen === "login" && (
          <>
            <Google done={signedIn} />
            <Link href="/forgot">Forgot password?</Link>
          </>
        )}
        <div className="auth-links">
          {screen !== "login" && <Link href="/login">Sign in</Link>}
          {screen !== "register" && (
            <Link href="/register">Create a customer account</Link>
          )}
          {!technician && (
            <Link href="/register/technician">Technician application</Link>
          )}
          {screen === "login" && <Link href="/verify">Verify an email</Link>}
        </div>
      </div>
    </section>
  );
}
