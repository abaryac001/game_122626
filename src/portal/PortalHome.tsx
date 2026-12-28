import { GAMES } from './GameRegistry'

export default function PortalHome() {
  return (
    <div className="portal-home">
      <header className="portal-header">
        <h1>Kautuka</h1>
        <p className="tagline">कौतुक — amusement, playful diversion</p>
      </header>
      <section className="game-grid">
        {GAMES.map((game) => (
          <a key={game.id} className="game-card" href={`#${game.route}`}>
            <span className="game-sanskrit">{game.sanskritName}</span>
            <span className="game-name">{game.name}</span>
            <span className="game-meaning">{game.sanskritMeaning}</span>
            <span className="game-desc">{game.description}</span>
            <span className="game-play">Play →</span>
          </a>
        ))}
      </section>
    </div>
  )
}
