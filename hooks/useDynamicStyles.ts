import { getDynamicStyles } from "@/constants/styles/Search.styles";
import { useMemo } from "react";
import { useResponsiveTheme } from "./useResponsiveTheme";

export const useDynamicStyles = () => {
  const { theme } = useResponsiveTheme();
  const styles = useMemo(() => getDynamicStyles(theme), [theme]);
  return { theme, styles };
};
