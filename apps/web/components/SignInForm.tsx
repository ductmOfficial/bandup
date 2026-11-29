"use client";

import { Button, TextField } from "@ductmofficial/sen-ui";
import { useActionState } from "react";

import { authClient } from "../lib/auth-client";
import { useI18n } from "../lib/i18n/client";

type State =
  | { readonly status: "idle" }
  | { readonly status: "sending" }
  | { readonly status: "sent"; readonly email: string }
  | { readonly status: "error"; readonly message: string; readonly email: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Email form for a sign-in link. The answer is the same whether or not the address may
 * sign in, so the form does not reveal who uses BandUp.
 */
export function SignInForm({ minutes, linkExpired }: { minutes: number; linkExpired: boolean }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(
    async (_: State, form: FormData): Promise<State> => {
      const value = form.get("email");
      const email = typeof value === "string" ? value.trim() : "";
      if (!EMAIL.test(email)) return { status: "error", message: t("signIn.invalidEmail"), email };
      const { error } = await authClient.signIn.magicLink({
        email,
        callbackURL: "/",
        errorCallbackURL: "/sign-in?error=link",
      });
      if (!error) return { status: "sent", email };
      const message = error.status === 429 ? t("signIn.tooMany") : t("signIn.failed");
      return { status: "error", message, email };
    },
    { status: "idle" },
  );

  if (state.status === "sent") {
    return (
      <p role="status" className="text-lg">
        {t("signIn.sent", { email: state.email, minutes })}
      </p>
    );
  }

  const message =
    state.status === "error"
      ? state.message
      : linkExpired && state.status === "idle"
        ? t("signIn.linkExpired")
        : undefined;

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      {message && (
        <p role="alert" className="text-sen-danger">
          {message}
        </p>
      )}
      <TextField
        label={t("signIn.email")}
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.status === "error" ? state.email : undefined}
      />
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? t("signIn.sending") : t("signIn.submit")}
        </Button>
      </div>
    </form>
  );
}
