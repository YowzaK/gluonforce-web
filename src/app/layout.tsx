import type { Metadata } from "next";
import MotionProvider from "@/components/MotionProvider";
import { delaGothic, hubot } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gluon Force — AI workflows and Sri Lankan talent",
  description:
    "Gluon Force connects global companies with Sri Lanka’s best engineers, analysts and operators — and builds the AI workflows that let them move faster together.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${delaGothic.variable} ${hubot.variable}`}>
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
