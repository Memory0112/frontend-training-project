// Separate file storage: IndexedDB stores actual Blobs, not just file names.
export const MAX_FILE_BYTES = 20 * 1024 * 1024
export const MAX_COURSE_BYTES = 100 * 1024 * 1024
const DB_NAME = 'studyhub-materials'
const STORE = 'files'

export function validateFiles(files, existingBytes = 0) {
  if (!files.length) return '请选择至少一个文件。'
  if (files.some((file) => !file.name || !Number.isFinite(file.size) || file.size <= 0))
    return '不能添加空文件。'
  if (files.some((file) => file.size > MAX_FILE_BYTES)) return '单个文件不能超过 20 MB。'
  if (existingBytes + files.reduce((sum, file) => sum + file.size, 0) > MAX_COURSE_BYTES) {
    return '每门课程的资料总量不能超过 100 MB。'
  }
  return ''
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) return reject(new Error('当前浏览器不支持本地文件存储。'))
    const request = globalThis.indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore(STORE, { keyPath: 'id' })
      store.createIndex('courseId', 'courseId')
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('资料库被其他页面占用。'))
  })
}

async function transaction(mode, operation) {
  const db = await openDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode)
      const store = tx.objectStore(STORE)
      let result
      tx.oncomplete = () => resolve(result)
      tx.onabort = () => reject(tx.error || new Error('资料操作已取消。'))
      tx.onerror = () => reject(tx.error || new Error('资料操作失败。'))
      try {
        operation(store, (value) => {
          result = value
        })
      } catch (error) {
        tx.abort()
        reject(error)
      }
    })
  } finally {
    db.close()
  }
}

function metadata(record) {
  const { id, courseId, name, type, size, createdAt } = record
  return { id, courseId, name, type, size, createdAt }
}

export function listMaterials() {
  return transaction('readonly', (store, setResult) => {
    const entries = []
    const request = store.openCursor()
    request.onsuccess = () => {
      const cursor = request.result
      if (cursor) {
        entries.push(metadata(cursor.value))
        cursor.continue()
      } else setResult(entries)
    }
  })
}

export function saveMaterials(courseId, files) {
  return transaction('readwrite', (store, setResult) => {
    const records = files.map((file) => ({
      id: globalThis.crypto.randomUUID(),
      courseId,
      name: file.name,
      type: file.type,
      size: file.size,
      createdAt: new Date().toISOString(),
      blob: file,
    }))
    for (const record of records) store.add(record)
    setResult(records.map(metadata))
  })
}

export function getMaterial(id) {
  return transaction('readonly', (store, setResult) => {
    const request = store.get(id)
    request.onsuccess = () => setResult(request.result)
  })
}

export function deleteMaterial(id) {
  return transaction('readwrite', (store) => store.delete(id))
}

export function deleteCourseMaterials(courseId) {
  return transaction('readwrite', (store) => {
    const request = store.index('courseId').openKeyCursor(IDBKeyRange.only(courseId))
    request.onsuccess = () => {
      const cursor = request.result
      if (cursor) {
        store.delete(cursor.primaryKey)
        cursor.continue()
      }
    }
  })
}

export function clearMaterials() {
  return transaction('readwrite', (store) => store.clear())
}
