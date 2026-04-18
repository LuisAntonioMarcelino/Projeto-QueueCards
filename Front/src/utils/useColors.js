import useThemeStore from "../store/themeStore";
import lightColors from "./colors";
import darkColors from "./darkColors";

export function useColors() {
  const isDark = useThemeStore((state) => state.isDark);
  return isDark ? darkColors : lightColors;
}
