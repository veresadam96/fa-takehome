"use client";

import Link from "next/link";
import { BarChart, DarkMode, DirectionsCar, FileUpload, LightMode } from "@mui/icons-material";
import { BottomNavigation, BottomNavigationAction, Paper } from "@mui/material";
import { useColorScheme } from "@mui/material/styles";

export default function NavMobile() {
  const { mode, setMode } = useColorScheme();
  return (
    <Paper elevation={3}>
      <BottomNavigation showLabels>
        <BottomNavigationAction component={Link} label="Cars" href="/cars" icon={ <DirectionsCar /> } />
        <BottomNavigationAction component={Link} label="Import data" href="/import" icon={ <FileUpload /> } />
        <BottomNavigationAction component={Link} label="Statistics" href="/statistics" icon={ <BarChart /> } />
        <BottomNavigationAction
          label="Theme"
          icon={ mode === "dark" ? <DarkMode /> : <LightMode /> }
          onClick={() => {
            setMode(mode === "dark" ? "light" : "dark")
          }}
        />
      </BottomNavigation>
    </Paper>
  );
}
