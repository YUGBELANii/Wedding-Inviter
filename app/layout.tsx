import type { Metadata } from "next";
import "./globals.css";
import "./invitation.css";
export const metadata: Metadata = { title: "The Wedding Edit — Personal Wedding Invitations", description: "Thoughtful, personal wedding invitations and guest management for every guest." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
