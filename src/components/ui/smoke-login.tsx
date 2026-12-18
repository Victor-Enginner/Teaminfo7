"use client";
// Adaptação do Smoke Login. Alterna visibilidade da senha e mostra o envio real.
import { GlassLens } from "@/components/ui/liquid-glass-button";
import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { auth } from "@/content/auth";
import { offer as o } from "@/content/offer";
import { site } from "@/content/site";
import { CaptchaField } from "@/components/auth/captcha";
import { ThinkingOrb } from "./thinking-orbs";
function Submit({ title }: { title: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="action glass-control" type="submit">
      <GlassLens />
      {pending ? (
        <>
          <ThinkingOrb state="solving" theme="dark" size={20} />
          {o.wait}
        </>
      ) : (
        <>
          {title}
          <ArrowRight size={18} />
        </>
      )}
    </button>
  );
}
export function SmokeLogin({
  signup,
  trial,
  suffix,
  children,
}: {
  signup: boolean;
  trial: boolean;
  suffix: string;
  children: ReactNode;
}) {
  const [visible, show] = useState(false);
  return (
    <main className="smoke">
      <aside>
        <Link href="/" className="logo">
          <i />
          {site.brand}
        </Link>
        <Image src="/mask.png" alt="" width={1280} height={1280} sizes="48vw" />
        <strong>{o.art}</strong>
      </aside>
      <form
        action={(signup ? "/api/auth/signup" : "/api/auth/login") + suffix}
        method="post"
      >
        <Link href="/" className="auth-back">
          {o.back}
        </Link>
        <h1>{signup ? o.signup : o.signin}</h1>
        <p>{trial ? o.trial : signup ? o.new : o.sub}</p>
        {children}
        {signup ? (
          <>
            <label>
              {auth.username}
              <input
                name="username"
                autoComplete="username"
                type="text"
                minLength={3}
                maxLength={32}
                pattern="[A-Za-z0-9_.\\-]{3,32}"
                required
              />
            </label>
            <label>
              {auth.emailOptional}
              <input name="email" autoComplete="email" type="email" required />
            </label>
          </>
        ) : (
          <label>
            {auth.identifier}
            <input
              name="email"
              autoComplete="email"
              type="email"
              maxLength={254}
              required
            />
          </label>
        )}
        <label htmlFor="pass">{auth.password}</label>
        <div className="password">
          <input
            id="pass"
            name="password"
            autoComplete={signup ? "new-password" : "current-password"}
            type={visible ? "text" : "password"}
            minLength={8}
            maxLength={256}
            required
          />
          <button
            type="button"
            aria-label={visible ? o.hide : o.show}
            onClick={() => show(!visible)}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {!signup && (
          <p>
            <Link href={"/recuperar-senha" + suffix}>{auth.forgot}</Link>
          </p>
        )}
        {signup && <CaptchaField kind="signup" />}
        <Submit title={signup ? auth.signup : auth.enter} />
        <p>
          {signup ? o.hasAccount : o.noAccount}{" "}
          <Link href={(signup ? "/entrar" : "/cadastro") + suffix}>
            {signup ? auth.enter : auth.signup}
          </Link>
        </p>
      </form>
    </main>
  );
}
