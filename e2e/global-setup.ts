import path from 'path'
import fs from 'fs'

const TEST_DB = path.resolve('takeownership.test.db')

export default async function globalSetup() {
  // Remove the test DB so the backend seeds from scratch each run
  for (const suffix of ['', '-wal', '-shm']) {
    const f = TEST_DB + suffix
    if (fs.existsSync(f)) {
      try {
        fs.unlinkSync(f)
      } catch {
        // If still locked by a previous process, ignore — backend will reuse the existing file
      }
    }
  }
}
