"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { FaGoogle } from "react-icons/fa6";
import { useLoginOTP } from "../_hooks/auth/useLoginOTP";
import { useVerifyOTP } from "../_hooks/auth/useVerifyOTP";
import { toast } from "../_hooks/useToast";
import { SignInOTP, signInOTPSchema } from "../_schemas/Auth";
import { RequestError } from "../_utils/return";
import { signInGoogleAction } from "../login/actions";
import StyledLink from "./StyledLink";
import { Button } from "./ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/Card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/Form";
import { Input } from "./ui/Input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "./ui/InputOTP";

const CODE_LENGTH = 6;
// Supabase allows one code per email a minute
const RESEND_SECONDS = 60;

const emailSchema = signInOTPSchema.pick({ email: true });

// Step 1: email, which sends the code. Step 2: the code, which signs in
export default function SignInForm() {
  const [email, setEmail] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);

  return (
    <Card className="w-full max-w-[360px]">
      {isCodeSent ? (
        <CodeStep email={email} />
      ) : (
        <EmailStep
          defaultEmail={email}
          onSent={(sentTo) => {
            setEmail(sentTo);
            setIsCodeSent(true);
          }}
        />
      )}
    </Card>
  );
}

function EmailStep({
  defaultEmail,
  onSent,
}: {
  defaultEmail: string;
  onSent: (email: string) => void;
}) {
  const { login, isLoggingIn } = useLoginOTP();
  const form = useForm<Pick<SignInOTP, "email">>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: defaultEmail },
  });

  const onSubmit = async ({ email }: Pick<SignInOTP, "email">) => {
    try {
      const result = await login({ email });
      if (RequestError(result))
        return form.setError("email", { message: result.error });
      onSent(email);
    } catch {
      // useLoginOTP already shows the error
    }
  };

  return (
    <>
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>
          Enter your email and we&apos;ll send you a 6-digit code.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      autoFocus
                      className="text-sm"
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoggingIn}>
              {isLoggingIn ? "Sending…" : "Email me a code"}
            </Button>
          </form>
        </Form>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => signInGoogleAction()}
          className="w-full"
        >
          <FaGoogle /> Sign in with Google
        </Button>
      </CardContent>
      <CardFooter>
        <p className="text-sm flex-1 text-center">
          Don&apos;t have an account?{" "}
          <StyledLink type="self" href="/signup">
            Sign up
          </StyledLink>
        </p>
      </CardFooter>
    </>
  );
}

function CodeStep({ email }: { email: string }) {
  const { push } = useRouter();
  const { verifyOTP, isLoggingIn } = useVerifyOTP(push);
  const { login, isLoggingIn: isResending } = useLoginOTP();

  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);
  const inputRef = useRef<HTMLInputElement>(null);

  const isBusy = isLoggingIn || isSignedIn;

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  // Back in the first box once a failed code has been cleared
  useEffect(() => {
    if (error && !isBusy) inputRef.current?.focus();
  }, [error, isBusy]);

  // Runs as soon as the last digit is typed or a code is pasted
  const verify = async (value: string) => {
    if (isBusy) return;
    setError(null);
    try {
      const result = await verifyOTP({ email, OTPCode: value });
      if (RequestError(result)) {
        setError(result.error);
        setCode("");
        return;
      }
      setIsSignedIn(true);
    } catch {
      // useVerifyOTP already shows the error
      setCode("");
    }
  };

  const resend = async () => {
    setError(null);
    setCode("");
    try {
      const result = await login({ email });
      if (RequestError(result)) return setError(result.error);
      setResendIn(RESEND_SECONDS);
      toast({ description: "New code sent.", variant: "success" });
    } catch {
      // useLoginOTP already shows the error
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (code.length === CODE_LENGTH) verify(code);
  };

  return (
    <>
      <CardHeader>
        <CardTitle>Check your email</CardTitle>
        <CardDescription>
          A 6-digit code was sent to:
          <span
            className="block truncate font-medium text-foreground"
            title={email}
          >
            {email}
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col items-center gap-4">
          <InputOTP
            ref={inputRef}
            value={code}
            onChange={(value) => {
              setCode(value);
              if (error) setError(null);
            }}
            onComplete={verify}
            maxLength={CODE_LENGTH}
            pattern={REGEXP_ONLY_DIGITS}
            // Codes copied from an email often carry spaces or a dash
            pasteTransformer={(text) => text.replace(/\D/g, "")}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            disabled={isBusy}
            aria-label="6-digit code"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "otp-error" : undefined}
          >
            <InputOTPGroup>
              {Array.from({ length: CODE_LENGTH }, (_, index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  isInvalid={Boolean(error)}
                />
              ))}
            </InputOTPGroup>
          </InputOTP>

          <p
            id="otp-error"
            role="alert"
            className="min-h-5 text-sm font-medium text-destructive text-center"
          >
            {error}
          </p>

          <Button
            type="submit"
            className="w-full"
            disabled={code.length < CODE_LENGTH || isBusy}
          >
            {isBusy ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </CardContent>
      <CardFooter>
        <p className="text-sm flex-1 text-center text-muted-foreground">
          Didn&apos;t get it?{" "}
          {resendIn > 0 ? (
            <span className="tabular-nums">Resend in {resendIn}s</span>
          ) : (
            <button
              type="button"
              onClick={resend}
              disabled={isResending || isBusy}
              className="font-medium text-foreground underline underline-offset-4 disabled:opacity-50"
            >
              {isResending ? "Sending…" : "Resend code"}
            </button>
          )}
        </p>
      </CardFooter>
    </>
  );
}
