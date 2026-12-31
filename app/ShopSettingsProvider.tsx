'use client';

import {createContext, useContext, useEffect, useState, type ReactNode} from 'react';
import CurrencyTypes from './types/enums/CurrencyTypes';
import CONFIG from '@root/config';

type PublicShop = {name:string; defaultCurrency:string; currencyType:CurrencyTypes};
const ShopContext = createContext<PublicShop>({name:'',defaultCurrency:'',currencyType:CurrencyTypes.None});
const changed = 'hydra.shop.updated';

export function useShopSettings() {
  return useContext(ShopContext);
}

// A saved price must stay in its original unit until the merchant reprices it.
export function useProductCurrency(unit?: CurrencyTypes | null) {
  const {currencyType: shopCurrency, defaultCurrency} = useShopSettings();
  return {shopCurrency, defaultCurrency, wrongUnit: !!shopCurrency && !!unit && unit !== shopCurrency};
}

// Notify this page and other tabs without storing any configuration in local storage.
export function refreshShopSettings() {
  window.dispatchEvent(new Event(changed));
  try {window.localStorage.setItem(changed,String(Date.now()));} catch { /* Focus also refreshes. */ }
}

export default function ShopSettingsProvider({children}:{children:ReactNode}) {
  const [shop,setShop] = useState<PublicShop>({name:'',defaultCurrency:'',currencyType:CurrencyTypes.None});
  useEffect(()=>{
    let request:AbortController | undefined;
    async function load() {
      request?.abort();
      const controller = request = new AbortController();
      try {
        const response = await fetch(CONFIG.API_BASEPATH + '/Setting/Shop',
          {cache:'no-store',signal:controller.signal});
        if (!response.ok) return;
        const {data,succeeded} = await response.json();
        if (!controller.signal.aborted && succeeded && data?.currencyType > 0) setShop(data);
      } catch {
        // Keep the last known unit during an outage. Never guess a currency for unpriced data.
      }
    }
    const storage = (event:StorageEvent)=>{if(event.key===changed) void load();};
    void load();
    window.addEventListener(changed,load);
    window.addEventListener('focus',load);
    window.addEventListener('storage',storage);
    return ()=>{
      request?.abort();
      window.removeEventListener(changed,load);
      window.removeEventListener('focus',load);
      window.removeEventListener('storage',storage);
    };
  },[]);
  return <ShopContext.Provider value={shop}>{children}</ShopContext.Provider>;
}
