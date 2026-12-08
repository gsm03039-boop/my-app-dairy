// 육아 사진을 이 브라우저 안의 IndexedDB에 저장하는 곳입니다.
// IndexedDB: 브라우저 안의 큰 저장 공간입니다. localStorage보다 훨씬 많이(사진 여러 장) 담을 수 있고,
// 새로고침하거나 브라우저를 껐다 켜도 남아 있습니다. (다른 기기와는 공유되지 않습니다.)

import { useEffect, useState } from "react";

const DB_NAME = "my-little-day";
const STORE = "photos";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error);
      };
    });
  }
  return dbPromise;
}

function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const req = work(db.transaction(STORE, mode).objectStore(STORE));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }),
  );
}

export const putPhoto = (id: string, blob: Blob) => run("readwrite", (s) => s.put(blob, id));
export const getPhoto = (id: string) => run<Blob | undefined>("readonly", (s) => s.get(id));
export const deletePhoto = (id: string) => run("readwrite", (s) => s.delete(id));

// 브라우저에게 "이 사이트 저장 공간은 함부로 비우지 말아 주세요"라고 부탁합니다. (지원하는 브라우저만)
export function askToKeepStorage() {
  navigator.storage?.persist?.().catch(() => {});
}

// 사진이 너무 크면 긴 쪽을 1600px로 줄여서 저장합니다. 실패하면 원본을 그대로 씁니다.
export async function shrinkPhoto(file: File, maxSide = 1600): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ?? file;
  } catch {
    return file;
  }
}

// 사진 id로 화면에 띄울 주소(blob: URL)를 만듭니다. 화면에서 사라지면 주소를 정리합니다.
export function usePhotoUrl(id: string): string | null {
  const [state, setState] = useState<{ id: string; url: string } | null>(null);
  useEffect(() => {
    let alive = true;
    let made: string | null = null;
    getPhoto(id)
      .then((blob) => {
        if (!alive || !blob) return;
        made = URL.createObjectURL(blob);
        setState({ id, url: made });
      })
      .catch(() => {});
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [id]);
  return state?.id === id ? state.url : null;
}
