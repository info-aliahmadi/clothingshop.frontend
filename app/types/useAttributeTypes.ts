'use client';

import {useEffect} from 'react';
import {create} from 'zustand';
import CONFIG from '@root/config';
import Fetch from '@root/utils/Fetch';
import type Result from './Result';

export interface AttributeTypeDefinition {
  id: number;
  key: string;
  displayName: string;
  isEnabled: boolean;
  isVariant: boolean;
  displayType: number;
  filterable: boolean;
  displayOrder: number;
}

function indexTypes(types: AttributeTypeDefinition[]) {
  const byId = new Map(types.map(type => [type.id, type]));
  return {
    types, byId,
    enabled: (id: number) => byId.get(id)?.isEnabled !== false,
    byKey: new Map(types.map(type => [type.key, type])),
    label: (id: number) => byId.get(id)?.displayName ?? '',
    keyFor: (id: number) => byId.get(id)?.key ?? '',
  };
}

type State = ReturnType<typeof indexTypes> & {
  loading: boolean;
  failed: boolean;
  loadedAt: number;
  refresh: (force?: boolean) => Promise<void>;
};

let pendingRefresh = false;
const useDefinitions = create<State>((set, get) => ({
  ...indexTypes([]), loading: false, failed: false, loadedAt: 0,
  refresh: async (force = false) => {
    if (get().loading) {
      if (force) pendingRefresh = true;
      return;
    }
    if (!force && Date.now() - get().loadedAt < 60000) return;
    set({loading: true, failed: false});
    try {
      const result = await Fetch.Get<Result<AttributeTypeDefinition[]>>(
        CONFIG.API_BASEPATH + '/Product/GetAttributeTypes', {cache: 'no-store'},
      );
      if (!result.succeeded || !result.data) throw new Error();
      set({...indexTypes(result.data), loadedAt: Date.now()});
    } catch {
      set({failed: true});
    } finally {
      set({loading: false});
      if (pendingRefresh) {
        pendingRefresh = false;
        await get().refresh(true);
      }
    }
  },
}));

const changes = typeof window !== 'undefined' && window.BroadcastChannel
  ? new BroadcastChannel('product-attribute-types') : null;
if (changes) changes.onmessage = () => { void useDefinitions.getState().refresh(true); };

export function refreshAfterTypeChange() {
  changes?.postMessage('changed');
  return useDefinitions.getState().refresh(true);
}

export function useAttributeTypes() {
  const state = useDefinitions();
  useEffect(() => { void state.refresh(); }, [state.refresh]);
  return state;
}
