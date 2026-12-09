import { useFocusEffect } from "expo-router";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

type TabBarContextValue = {
  setIsTabBarHidden: (hidden: boolean) => void;
};

const TabBarContext = createContext<TabBarContextValue>({
  setIsTabBarHidden: () => {},
});

/** Wraps the iOS NativeTabs navigator so screens can hide the bar while focused. */
export function TabBarVisibilityProvider({
  children,
}: {
  children: (hidden: boolean) => ReactNode;
}) {
  const [hidden, setHidden] = useState(false);
  const value = { setIsTabBarHidden: setHidden };

  return <TabBarContext value={value}>{children(hidden)}</TabBarContext>;
}

export function useTabBarVisibility() {
  return useContext(TabBarContext);
}

/** Call from a nested tab screen to hide the tab bar for that screen only. */
export function useHideTabBar() {
  const { setIsTabBarHidden } = useTabBarVisibility();

  useFocusEffect(
    useCallback(() => {
      setIsTabBarHidden(true);
      return () => setIsTabBarHidden(false);
    }, [setIsTabBarHidden]),
  );
}
