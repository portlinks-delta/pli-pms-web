"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Button } from "./button";
import { MdDarkMode, MdLightMode } from "react-icons/md";

export default function ThemeToggle() {
  const { theme, setTheme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const activeTheme = theme === "system" ? systemTheme : theme;

  return (
    <Button
      variant={"secondary"}
      size={"icon"}
      className="rounded-full"
      aria-label="Toggle dark mode"
      onClick={() => setTheme(activeTheme === "dark" ? "light" : "dark")}
    >
      {activeTheme === "dark" ? (
        <>
          <MdDarkMode />
        </>
      ) : (
        <>
          <MdLightMode />
        </>
      )}
    </Button>
  );
}
