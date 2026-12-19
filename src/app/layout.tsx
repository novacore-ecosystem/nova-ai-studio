import type { Metadata } from "next";
import "@novacore-ecosystem/frontend-next-shadcn/styles.css";
import "@/app/globals.css";
import { Providers } from "@/app/providers";
import { THEME_INIT_SCRIPT } from "@/shared/theme";

export const metadata: Metadata = {
    title: "Nova AI Studio",
    description:
        "AI workspace for models, knowledge, contexts and the context marketplace.",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <script
                    dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
                />
            </head>
            <body>
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
