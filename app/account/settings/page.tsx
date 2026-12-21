import { ContactForm } from "@/app/_components/ContactForm";
import DeleteAccount from "@/app/_components/DeleteAccount";
import { EmailAndConfirmationForm } from "@/app/_components/EmailAndConfirmationForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/_components/ui/Card";
import { Metadata } from "next";
import { ReactNode } from "react";
import { MdEmail } from "react-icons/md";
import { SiDreamstime, SiPlurk } from "react-icons/si";

export const metadata: Metadata = {
  title: "Settings - JRP Tools",
  description: "Your account settings, help and feedback",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-10 w-full max-w-screen-md">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Your account, help and feedback.
        </p>
      </div>

      <SettingsSection id="email" title="Email">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Update email</CardTitle>
            <CardDescription>
              Please note that you will have to visit the links sent to both
              new and old emails for the change to take effect.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <EmailAndConfirmationForm isUpdate btnDescription="Update email" />
          </CardContent>
        </Card>
      </SettingsSection>

      {/* Was the Contact page: /account/contact now redirects here */}
      <SettingsSection id="help" title="Help & feedback">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Send a message</CardTitle>
            <CardDescription>
              For anything from general suggestions to bug reports, feel free
              to drop me a message using the form below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ContactForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Something broken?</CardTitle>
            <CardDescription>
              If you&apos;re running into anything serious that&apos;s
              breaking the app, don&apos;t hesitate to reach out through one of
              the contact options below. I&apos;ll do my best to get back to
              you ASAP.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-x-8 gap-y-3">
            <a
              href="mailto:yunnu.dev@gmail.com"
              className="flex gap-2 items-center underline-offset-4 hover:underline"
            >
              <MdEmail /> Email
            </a>
            <a
              href="https://www.dreamwidth.org/inbox/compose?user=yunnu"
              className="flex gap-2 items-center underline-offset-4 hover:underline"
            >
              <SiDreamstime className="text-red-500" /> Dreamwidth
            </a>
            <a
              href="https://www.plurk.com/jrp_tools"
              className="flex gap-2 items-center underline-offset-4 hover:underline"
            >
              <SiPlurk className="text-orange-600" /> Plurk
            </a>
          </CardContent>
        </Card>
      </SettingsSection>

      <SettingsSection id="danger-zone" title="Danger zone" isDestructive>
        <Card className="border-destructive/60">
          <CardContent className="flex flex-col sm:flex-row sm:items-center gap-4 p-6">
            <div className="flex-1">
              <p className="font-semibold">Delete account</p>
              <p className="text-sm text-muted-foreground">
                Permanently removes your account, characters and threads.
              </p>
            </div>
            <DeleteAccount />
          </CardContent>
        </Card>
      </SettingsSection>
    </div>
  );
}

function SettingsSection({
  id,
  title,
  isDestructive = false,
  children,
}: {
  id: string;
  title: string;
  isDestructive?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-4 scroll-mt-24"
    >
      <h2
        id={`${id}-title`}
        className={`text-lg font-semibold ${isDestructive ? "text-destructive" : ""}`}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
