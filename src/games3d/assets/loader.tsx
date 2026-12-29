import { Component, type ReactNode } from 'react'
import { useGLTF } from '@react-three/drei'

/**
 * Loads a GLTF model; renders `fallback` if the load fails.
 * All Kautuka assets are currently procedural (see MANIFEST.md) — this
 * loader exists so external CC0 assets can be dropped in later without
 * touching game code.
 */
export function AssetModel({
  url,
  fallback,
  ...props
}: {
  url: string
  fallback: ReactNode
  [key: string]: unknown
}) {
  return (
    <AssetBoundary fallback={fallback}>
      <ModelInner url={url} {...props} />
    </AssetBoundary>
  )
}

class AssetBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err: unknown) {
    console.warn('[assets] model load failed, using fallback:', err)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function ModelInner({ url, ...props }: { url: string; [key: string]: unknown }) {
  const { scene } = useGLTF(url)
  return <primitive object={scene} {...props} />
}

/** Preload a model (call during idle if needed). */
export { useGLTF }
