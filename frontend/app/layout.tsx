import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { AppThemeProvider } from "@/components/theme/theme-provider";
import { SnackbarProvider } from "@/components/snackbar/snack-bar";
import { ImportPollingProvider } from "@/components/import/import-polling-provider";

const inter = Inter({
  weight: '400',
  subsets: ['latin']
})

export const metadata: Metadata = {
  title: "Cars",
  description: "Monitor car model prices, statistics and import your own dataset",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.className} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-hidden">
        <InitColorSchemeScript attribute="data-mui-color-scheme" />
        <AppRouterCacheProvider>
          <AppThemeProvider>
            <SnackbarProvider>
              <ImportPollingProvider>
                {children}
              </ImportPollingProvider>
            </SnackbarProvider>
          </AppThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
