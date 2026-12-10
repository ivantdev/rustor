/// <reference lib="webworker" />
import { handleMessage } from "./handler.js";

declare const self: DedicatedWorkerGlobalScope;

self.addEventListener("message", (event: MessageEvent<unknown>) => {
  const response = handleMessage(event.data);
  if (response !== null) {
    self.postMessage(response);
  }
});
