import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateFiles, MAX_FILE_BYTES, MAX_COURSE_BYTES } from '../src/utils/materialStorage.js'
test('file selection bounds', () => {
  assert.equal(validateFiles([{ name: 'notes.pdf', size: 1024 }]), '')
  assert.equal(validateFiles([{ name: 'lecture.pptx', size: MAX_FILE_BYTES }]), '')
  assert.match(validateFiles([]), /请选择/)
  assert.match(validateFiles([{ name: 'empty', size: 0 }]), /空文件/)
  assert.match(validateFiles([{ name: 'huge', size: MAX_FILE_BYTES + 1 }]), /20 MB/)
  assert.match(validateFiles([{ name: 'notes', size: 1024 }], MAX_COURSE_BYTES), /100 MB/)
})
