import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Vow & Gather — Wedding Inviter", description: "Personal wedding invitations and guest management." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
