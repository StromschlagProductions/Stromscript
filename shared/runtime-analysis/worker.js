import {handleRuntimeRequest} from './worker-handler.js';

self.addEventListener('message', ({data}) => {
  const response = handleRuntimeRequest(data);
  if (response) self.postMessage(response);
});
