// Local demo storage. A production API must enforce ownership on every read and write.
export function fileStore(id, files) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('rentora-demo-files', 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore('documents');
    request.onerror = () =>
      reject(new Error('Document storage is unavailable.'));
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(
        'documents',
        files === undefined ? 'readonly' : 'readwrite',
      );
      const store = tx.objectStore('documents');
      const op =
        files === null
          ? store.delete(id)
          : files
            ? store.put(files, id)
            : store.get(id);
      tx.oncomplete = () => {
        db.close();
        resolve(op.result);
      };
      tx.onabort = () => {
        db.close();
        reject(new Error('Could not access documents. Check browser storage.'));
      };
    };
  });
}
