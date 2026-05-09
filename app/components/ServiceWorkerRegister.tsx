"use client";

import { useEffect, useState } from "react";
import { registerServiceWorker } from "../utils/serviceWorker";

export default function ServiceWorkerRegister() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      registerServiceWorker();
    }
  }, [isClient]);

  return null;
}
