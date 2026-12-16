export const validRevision = value =>
  (typeof value === 'string' && value.length > 0) ||
  (Number.isSafeInteger(value) && value >= 0);

export function validIdentity(message) {
  return message && Number.isSafeInteger(message.requestId) && message.requestId > 0 &&
    typeof message.documentId === 'string' && message.documentId.length > 0 &&
    validRevision(message.contentRevision);
}
