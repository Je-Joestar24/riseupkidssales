import { ITEM_SHELL_PATH, isResourceItemPath } from './freeResourceAccess.js'

const trimSlash = (path) => (path.length > 1 ? path.replace(/\/+$/, '') : path)

/**
 * Whether the HTML built for `builtPath` is the page for `currentPath`. A host answering an unknown address with
 * another page's HTML (its fallback) must be drawn from scratch: reusing that HTML breaks React.
 */
export function canHydrate(builtPath, currentPath) {
  if (!builtPath) return true
  const built = trimSlash(builtPath)
  const current = trimSlash(currentPath)
  if (built === current) return true
  return built === ITEM_SHELL_PATH && isResourceItemPath(current)
}
