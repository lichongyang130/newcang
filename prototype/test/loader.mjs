import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

export async function resolve(specifier, context, next) {
  if (specifier === 'three') {
    const stub = join(dirname(fileURLToPath(import.meta.url)), 'three-stub.mjs')
    return { url: 'file://' + stub, shortCircuit: true }
  }
  return next(specifier, context)
}
