import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { openDrawer } from '@root/store/reducers/menu';
import { DRAWER_OPEN_STORAGE_KEY } from '@root/config';

/**
 * Manages drawer open state with localStorage persistence for desktop,
 * and force-closes on compact layouts (including resize).
 */
const useDrawerState = (isCompactLayout = false) => {
  const dispatch = useDispatch();
  const { drawerOpen } = useSelector((state: any) => state.menu);
  // Layout mode the redux state was last synced to; null until the first sync
  const [syncedCompact, setSyncedCompact] = useState<boolean | null>(null);

  useEffect(() => {
    if (syncedCompact === isCompactLayout) return;
    setSyncedCompact(isCompactLayout);

    if (isCompactLayout) {
      dispatch(openDrawer({ drawerOpen: false }));
      return;
    }

    try {
      const storedValue = localStorage.getItem(DRAWER_OPEN_STORAGE_KEY);
      if (storedValue !== null) {
        dispatch(openDrawer({ drawerOpen: JSON.parse(storedValue) }));
      }
    } catch (error) {
      console.error('Error restoring drawer state from localStorage:', error);
    }
  }, [isCompactLayout]);

  // Persist desktop preference only — mobile force-close must not overwrite it
  useEffect(() => {
    if (syncedCompact !== false || isCompactLayout) return;

    try {
      localStorage.setItem(DRAWER_OPEN_STORAGE_KEY, JSON.stringify(drawerOpen));
    } catch (error) {
      console.error('Error saving drawer state to localStorage:', error);
    }
  }, [drawerOpen, syncedCompact, isCompactLayout]);

  // The temporary (mobile) drawer must never mount open: MUI keeps its invisible
  // full-screen modal root and the body scroll lock until the close transition ends.
  const isOpen = isCompactLayout && syncedCompact !== true ? false : drawerOpen;

  const toggleDrawer = () => {
    dispatch(openDrawer({ drawerOpen: !isOpen }));
  };

  const openDrawerState = () => {
    dispatch(openDrawer({ drawerOpen: true }));
  };

  const closeDrawerState = () => {
    dispatch(openDrawer({ drawerOpen: false }));
  };

  return {
    drawerOpen: isOpen,
    toggleDrawer,
    openDrawerState,
    closeDrawerState
  };
};

export default useDrawerState;
