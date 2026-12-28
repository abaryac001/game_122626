import PortalHome from './portal/PortalHome'
import PortalNav from './portal/PortalNav'
import { findGame } from './portal/GameRegistry'
import { useHashRoute } from './portal/useHashRoute'
import './App.css'

function App() {
  const route = useHashRoute()
  const game = route === '/' ? undefined : findGame(route)

  if (!game) {
    return <PortalHome />
  }

  const GameComponent = game.component
  return (
    <div className="game-page">
      <PortalNav />
      <GameComponent />
    </div>
  )
}

export default App
