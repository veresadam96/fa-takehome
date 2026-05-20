"use client";

import Link from "next/link";
import { BarChart, DarkMode, DirectionsCar, FileUpload, LightMode } from "@mui/icons-material";
import { Button, Card, Divider } from "@mui/material";
import { useColorScheme } from "@mui/material/styles";

function VerticalButton({
  children,
  label,
  href,
  onClick,
}: Readonly<{
  children: React.ReactNode;
  label?: string;
  href?: string;
  onClick?: () => void;
}>) {
  const linkProps = href ? { component: Link, href } : { onClick };
  return (
    <Button
      variant="text"
      className="flex flex-col gap-1 p-2"
      color="inherit"
      {...linkProps}
    >
      {children}
      { label && <span className="text-xs normal-case">{label}</span> }
    </Button>
  );
}

export default function NavDefault() {
  const { mode, setMode } = useColorScheme();
  return (
    <Card className="flex flex-col gap-4 items-center p-2">
      <div className="pt-4">
        <VerticalButton
          label="Theme"
          onClick={() => {
            setMode(mode === "dark" ? "light" : "dark")
          }}
        >
          {mode === "dark" ? <DarkMode /> : <LightMode /> }
        </VerticalButton>
      </div>
      <Divider aria-hidden="true" sx={{width:'100%'}}/>
      <VerticalButton label="Cars" href="/cars">
        <DirectionsCar />
      </VerticalButton>
      <VerticalButton label="Import data" href="/import">
        <FileUpload />
      </VerticalButton>
      <VerticalButton label="Statistics" href="/statistics">
        <BarChart />
      </VerticalButton>
    </Card>
  );
}
