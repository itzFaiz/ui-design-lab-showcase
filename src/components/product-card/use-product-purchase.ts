"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { productKey, shoeProducts } from "./product-catalog";

interface PurchaseState {
  favorite: boolean;
  quantity: number;
  options: Record<string, string>;
}

const prefix = "ui-lab-product:";
const snapshots = new Map<string, PurchaseState>();
const listeners = new Map<string, Set<() => void>>();
let listening = false;

function read(key: string, fallback: PurchaseState): PurchaseState {
  const cached = snapshots.get(key);
  if (cached) return cached;
  let state = fallback;
  try {
    const stored = JSON.parse(window.localStorage.getItem(prefix + key) || "null");
    if (stored && typeof stored.favorite === "boolean" && Number.isSafeInteger(stored.quantity) && stored.quantity >= 0) {
      const options = stored.options && typeof stored.options === "object" && !Array.isArray(stored.options)
        ? Object.fromEntries(Object.entries(stored.options).filter(([, value]) => typeof value === "string")) as Record<string, string> : {};
      state = { favorite: stored.favorite, quantity: stored.quantity, options };
    }
  } catch { /* Keep the in-memory demo cart when storage is unavailable. */ }
  snapshots.set(key, state);
  return state;
}

function notify(key: string) {
  listeners.get(key)?.forEach((listener) => listener());
}

function ensureStorageListener() {
  if (listening) return;
  window.addEventListener("storage", (event) => {
    if (event.storageArea !== window.localStorage) return;
    if (event.key === null) {
      snapshots.clear(); listeners.forEach((callbacks) => callbacks.forEach((callback) => callback()));
    } else if (event.key.startsWith(prefix)) {
      const changedKey = event.key.slice(prefix.length);
      snapshots.delete(changedKey); notify(changedKey);
    }
  });
  listening = true;
}

export function useProductPurchase(key?: string, initialFavorite = false) {
  const fallback = useMemo<PurchaseState>(() => ({ favorite: initialFavorite, quantity: 0, options: {} }), [initialFavorite]);
  const [local, setLocal] = useState(fallback);
  const subscribe = useCallback((listener: () => void) => {
    if (!key) return () => {};
    ensureStorageListener();
    const callbacks = listeners.get(key) ?? new Set<() => void>();
    callbacks.add(listener); listeners.set(key, callbacks);
    return () => { callbacks.delete(listener); if (!callbacks.size) listeners.delete(key); };
  }, [key]);
  const getSnapshot = useCallback(() => key ? read(key, fallback) : local, [key, fallback, local]);
  const getServerSnapshot = useCallback(() => fallback, [fallback]);
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function update(change: Partial<PurchaseState>) {
    const next = { ...(key ? read(key, fallback) : local), ...change };
    if (!key) { setLocal(next); return; }
    snapshots.set(key, next);
    try { window.localStorage.setItem(prefix + key, JSON.stringify(next)); } catch { /* State remains available for this session. */ }
    notify(key);
  }

  return {
    ...state,
    setFavorite: (favorite: boolean) => update({ favorite }),
    setQuantity: (quantity: number) => { if (Number.isSafeInteger(quantity) && quantity >= 0) update({ quantity }); },
    setOption: (name: string, value: string) => update({ options: { ...state.options, [name]: value } }),
  };
}

const shoeKeys = shoeProducts.map(productKey);
const emptyShoeCart = shoeProducts.map(() => "0").join(",");

function subscribeShoeCart(listener: () => void) {
  ensureStorageListener();
  shoeKeys.forEach((key) => {
    const callbacks = listeners.get(key) ?? new Set<() => void>();
    callbacks.add(listener); listeners.set(key, callbacks);
  });
  return () => shoeKeys.forEach((key) => {
    const callbacks = listeners.get(key);
    callbacks?.delete(listener);
    if (!callbacks?.size) listeners.delete(key);
  });
}

function shoeCartSnapshot() {
  return shoeProducts.map((product, index) => read(shoeKeys[index], {
    favorite: product.initialFavorite, quantity: 0, options: {},
  })).map((state) => `${state.quantity}:${state.options.size || ""}`).join(",");
}

export function useShoeCart() {
  const snapshot = useSyncExternalStore(subscribeShoeCart, shoeCartSnapshot, () => emptyShoeCart);
  const states = snapshot.split(",").map((value) => { const [quantity, size] = value.split(":"); return { quantity: Number(quantity), size: size || "" }; });
  const items = shoeProducts.flatMap((product, index) => states[index].quantity > 0 ? [{ product, ...states[index] }] : []);

  function setQuantity(productId: string, quantity: number) {
    const product = shoeProducts.find((item) => item.id === productId);
    if (!product || !Number.isSafeInteger(quantity) || quantity < 0) return;
    const key = productKey(product);
    const current = read(key, { favorite: product.initialFavorite, quantity: 0, options: {} });
    const next = { ...current, quantity };
    snapshots.set(key, next);
    try { window.localStorage.setItem(prefix + key, JSON.stringify(next)); } catch { /* Keep session state. */ }
    notify(key);
  }

  function setSize(productId: string, size: string) {
    const product = shoeProducts.find((item) => item.id === productId);
    if (!product || (size && !product.sizes?.includes(Number(size)))) return;
    const key = productKey(product);
    const current = read(key, { favorite: product.initialFavorite, quantity: 0, options: {} });
    const next = { ...current, options: { ...current.options, size } };
    snapshots.set(key, next);
    try { window.localStorage.setItem(prefix + key, JSON.stringify(next)); } catch { /* Keep session state. */ }
    notify(key);
  }

  return { items, count: states.reduce((sum, state) => sum + state.quantity, 0), setQuantity, setSize };
}
