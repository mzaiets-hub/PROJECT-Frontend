import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { MINI_GAME_NAMES } from "@/lib/minigames.js"

const LANES = [16, 50, 84]
const ROADBLOCK_SPAWN_INTERVAL_MS = 1600
const BALLOON_RISE_PERCENT_PER_MS = 0.0243
const PADDLE_MOVE_PERCENT_PER_MS = 0.1
const API_URL = "http://127.0.0.1:8000"

function RoadblockGraphic() {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-lg" aria-hidden="true">
      <path d="M8 56h48" stroke="#111827" strokeWidth="5" strokeLinecap="round" />
      <path d="M13 18h38v35H13z" fill="#f97316" stroke="#7c2d12" strokeWidth="3" />
      <path d="m17 48 23-27h10v8L29 50H17zm20 2 14-16v13l-3 3H37z" fill="#fff7ed" />
      <path d="M9 16h46M9 54h46" stroke="#fed7aa" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

function CarGraphic() {
  return (
    <svg viewBox="0 0 64 88" className="h-16 w-12 drop-shadow-lg" aria-hidden="true">
      <path d="M10 24a8 8 0 0 1 8-8h28a8 8 0 0 1 8 8l5 39a9 9 0 0 1-9 10H14a9 9 0 0 1-9-10z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="3" />
      <path d="m17 23 4-9h22l4 9-3 13H20z" fill="#bae6fd" stroke="#7f1d1d" strokeWidth="3" />
      <path d="M12 46h40l2 14H10z" fill="#ef4444" />
      <path d="M13 54h7m24 0h7" stroke="#fef3c7" strokeWidth="4" strokeLinecap="round" />
      <path d="M4 35h7m42 0h7M4 59h7m42 0h7" stroke="#111827" strokeWidth="6" strokeLinecap="round" />
      <path d="M24 24h16" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function BananaGraphic({ ultra = false }) {
  const color = ultra ? "#a855f7" : "#facc15"
  const shadow = ultra ? "#6b21a8" : "#a16207"

  return (
    <svg viewBox="0 0 56 56" className="h-11 w-11 drop-shadow-md" aria-hidden="true">
      <path
        d="M12 8c5 20 17 31 38 32-5 9-15 13-25 10C10 45 4 29 7 15c1-4 2-6 5-7Z"
        fill={color}
        stroke={shadow}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M9 11 7 7m38 34 5-3" stroke={shadow} strokeWidth="4" strokeLinecap="round" />
      <path d="M15 15c5 14 14 22 27 24" fill="none" stroke="white" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function BasketGraphic() {
  return (
    <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow-lg" aria-hidden="true">
      <path d="M19 27c1-13 9-20 21-20s20 7 21 20" fill="none" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
      <path d="M8 25h64L63 57H17z" fill="#d97706" stroke="#78350f" strokeWidth="3" strokeLinejoin="round" />
      <path d="m22 28-2 25m15-25v27m15-27 2 25m12-25 2 22" stroke="#fbbf24" strokeWidth="4" />
      <path d="M12 36h56M15 47h50" stroke="#92400e" strokeWidth="3" />
    </svg>
  )
}

function BalloonGraphic({ id }) {
  const colors = ["#ec4899", "#38bdf8", "#a855f7", "#fb7185", "#f59e0b"]
  const color = colors[id % colors.length]

  return (
    <svg viewBox="0 0 56 76" className="h-14 w-11 drop-shadow-md" aria-hidden="true">
      <path d="M28 4C13 4 5 15 7 30c2 14 12 23 21 27 9-4 19-13 21-27C51 15 43 4 28 4Z" fill={color} stroke="#334155" strokeWidth="2" />
      <ellipse cx="19" cy="19" rx="5" ry="10" fill="white" opacity=".35" transform="rotate(-25 19 19)" />
      <path d="m24 57 4 4 4-4M28 61c-2 5 4 7 1 12" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function PaddleGraphic() {
  return (
    <svg viewBox="0 0 140 32" className="h-8 w-full drop-shadow-md" aria-hidden="true">
      <path d="M10 7h120l-8 18H18z" fill="#7c3aed" stroke="#4c1d95" strokeWidth="3" strokeLinejoin="round" />
      <path d="M25 12h90" stroke="#c4b5fd" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function GameFrame({
  title,
  instructions,
  score,
  children,
  onExit,
  gameOver,
  result,
  game,
  username,
}) {
  const [submissionStatus, setSubmissionStatus] = useState("idle")
  const [submissionError, setSubmissionError] = useState("")
  const [submissionAttempt, setSubmissionAttempt] = useState(0)

  useEffect(() => {
    if (!gameOver) return

    async function saveGameStatistics() {
      try {
        setSubmissionStatus("saving")
        setSubmissionError("")
        if (!username) {
          throw new Error("Your account information is unavailable.")
        }

        const response = await fetch(`${API_URL}/api/minigames`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, minigame: game, score }),
        })

        if (!response.ok) {
          throw new Error(`Statistics request failed (HTTP ${response.status}).`)
        }

        setSubmissionStatus("saved")
      } catch (error) {
        setSubmissionStatus("error")
        setSubmissionError(
          error instanceof TypeError
            ? "Could not reach the statistics API."
            : error.message
        )
      }
    }

    saveGameStatistics()
  }, [game, gameOver, score, submissionAttempt, username])

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-5 pt-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          <p className="text-sm text-muted-foreground">{instructions}</p>
        </div>
        <p className="rounded-lg border px-4 py-2 text-sm font-semibold" aria-live="polite">
          Score: {score}
        </p>
      </div>

      {children}

      {gameOver && (
        <div className="flex flex-wrap items-center gap-4">
          <p className="font-medium">{result}</p>
          <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
            {submissionStatus === "saving" && "Saving minigame statistics..."}
            {submissionStatus === "saved" && "Minigame statistics saved."}
            {submissionStatus === "error" &&
              `Minigame statistics were not saved: ${submissionError}`}
          </p>
          {submissionStatus === "error" && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setSubmissionAttempt((attempt) => attempt + 1)}
            >
              Retry saving statistics
            </Button>
          )}
          <Button type="button" onClick={onExit}>Return to test</Button>
        </div>
      )}
    </section>
  )
}

function BumpyRoad({ onExit, username }) {
  const [lane, setLane] = useState(1)
  const [obstacles, setObstacles] = useState([])
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const laneRef = useRef(lane)
  const gameOverRef = useRef(false)

  function move(direction) {
    if (gameOverRef.current) return

    setLane((currentLane) => {
      const nextLane = Math.max(0, Math.min(2, currentLane + direction))
      laneRef.current = nextLane
      return nextLane
    })
  }

  useEffect(() => {
    function handleKeyDown(event) {
      if (gameOverRef.current) return
      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") move(-1)
      if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") move(1)
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  useEffect(() => {
    const startedAt = Date.now()
    let lastTick = startedAt
    let lastSpawn = startedAt
    let nextId = 0
    let currentObstacles = []
    let timer

    timer = window.setInterval(() => {
      const now = Date.now()
      const delta = now - lastTick
      lastTick = now

      if (now - lastSpawn >= ROADBLOCK_SPAWN_INTERVAL_MS) {
        currentObstacles = [
          ...currentObstacles,
          { id: nextId++, lane: Math.floor(Math.random() * 3), top: 0 },
        ]
        lastSpawn = now
      }

      currentObstacles = currentObstacles
        .map((obstacle) => ({ ...obstacle, top: obstacle.top + delta * 0.04 }))
        .filter((obstacle) => obstacle.top < 105)
      setObstacles(currentObstacles)
      setScore(Math.floor((now - startedAt) / 1000))

      if (currentObstacles.some(
        (obstacle) => obstacle.lane === laneRef.current && obstacle.top >= 78 && obstacle.top < 105
      )) {
        window.clearInterval(timer)
        gameOverRef.current = true
        setGameOver(true)
      }
    }, 50)

    return () => window.clearInterval(timer)
  }, [])

  return (
    <GameFrame
      title="Bumpy Road"
      instructions="Dodge the roadblocks. Use the arrow keys, A/D, or the lane buttons."
      game="Bumpy Road"
      username={username}
      score={score}
      gameOver={gameOver}
      result={`Crash! You drove for ${score} seconds.`}
      onExit={onExit}
    >
      <div
        className="relative h-[min(60vh,28rem)] min-h-72 overflow-hidden rounded-2xl border bg-slate-800"
        aria-label="Three-lane road"
      >
        {LANES.map((position, index) => (
          <div
            key={position}
            className={`absolute inset-y-0 w-1/3 border-x border-dashed border-white/25 ${
              index === 0 ? "left-0" : index === 1 ? "left-1/3" : "left-2/3"
            }`}
          />
        ))}
        {obstacles.map((obstacle) => (
          <span
            key={obstacle.id}
            className="absolute z-10 -translate-x-1/2"
            style={{ left: `${LANES[obstacle.lane]}%`, top: `${obstacle.top}%` }}
            aria-label="Road obstacle"
          >
            <RoadblockGraphic />
          </span>
        ))}
        <span
          className="absolute bottom-5 z-20 -translate-x-1/2"
          style={{ left: `${LANES[lane]}%` }}
          aria-label="Your car"
        >
          <CarGraphic />
        </span>
      </div>
      {!gameOver && (
        <div className="flex justify-center gap-3">
          <Button type="button" variant="outline" onClick={() => move(-1)} aria-label="Move left">
            ← Left
          </Button>
          <Button type="button" variant="outline" onClick={() => move(1)} aria-label="Move right">
            Right →
          </Button>
        </div>
      )}
    </GameFrame>
  )
}

function BananaCatch({ onExit, username }) {
  const [basket, setBasket] = useState(50)
  const [bananas, setBananas] = useState([])
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(60)
  const [gameOver, setGameOver] = useState(false)
  const basketRef = useRef(basket)
  const heldDirections = useRef(new Set())

  useEffect(() => {
    function handleKeyDown(event) {
      const key = event.key.toLowerCase()
      if (event.key === "ArrowLeft" || key === "a") {
        event.preventDefault()
        heldDirections.current.add(-1)
      }
      if (event.key === "ArrowRight" || key === "d") {
        event.preventDefault()
        heldDirections.current.add(1)
      }
    }

    function handleKeyUp(event) {
      const key = event.key.toLowerCase()
      if (event.key === "ArrowLeft" || key === "a") heldDirections.current.delete(-1)
      if (event.key === "ArrowRight" || key === "d") heldDirections.current.delete(1)
    }

    function clearDirections() {
      heldDirections.current.clear()
    }

    let previousFrame = performance.now()
    let animationFrame
    function animateBasket(now) {
      const delta = Math.min(now - previousFrame, 50)
      previousFrame = now
      const direction =
        Number(heldDirections.current.has(1)) - Number(heldDirections.current.has(-1))

      if (direction !== 0) {
        setBasket((currentPosition) => {
          const nextPosition = Math.max(8, Math.min(92, currentPosition + direction * delta * 0.045))
          basketRef.current = nextPosition
          return nextPosition
        })
      }
      animationFrame = window.requestAnimationFrame(animateBasket)
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)
    window.addEventListener("blur", clearDirections)
    animationFrame = window.requestAnimationFrame(animateBasket)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
      window.removeEventListener("blur", clearDirections)
      window.cancelAnimationFrame(animationFrame)
    }
  }, [])

  function moveBasketToPointer(event) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const position = ((event.clientX - bounds.left) / bounds.width) * 100
    const nextPosition = Math.max(8, Math.min(92, position))
    basketRef.current = nextPosition
    setBasket(nextPosition)
  }

  function move(direction) {
    setBasket((currentPosition) => {
      const nextPosition = Math.max(8, Math.min(92, currentPosition + direction * 8))
      basketRef.current = nextPosition
      return nextPosition
    })
  }

  useEffect(() => {
    const startedAt = Date.now()
    let lastTick = startedAt
    let lastSpawn = startedAt
    let nextId = 0
    let currentBananas = []
    let timer

    timer = window.setInterval(() => {
      const now = Date.now()
      const delta = now - lastTick
      lastTick = now
      const elapsed = Math.floor((now - startedAt) / 1000)
      setTimeLeft(Math.max(0, 60 - elapsed))

      if (now - lastSpawn >= 650) {
        currentBananas = [
          ...currentBananas,
          {
            id: nextId++,
            left: 8 + Math.random() * 84,
            top: 0,
            ultra: Math.random() < 0.18,
          },
        ]
        lastSpawn = now
      }

      let points = 0
      currentBananas = currentBananas
        .map((banana) => ({ ...banana, top: banana.top + delta * 0.035 }))
        .filter((banana) => {
          if (banana.top >= 80 && banana.top <= 96 && Math.abs(banana.left - basketRef.current) < 11) {
            points += banana.ultra ? 20 : 1
            return false
          }
          return banana.top < 105
        })
      setBananas(currentBananas)
      if (points > 0) setScore((currentScore) => currentScore + points)

      if (elapsed >= 60) {
        window.clearInterval(timer)
        setTimeLeft(0)
        setGameOver(true)
      }
    }, 50)

    return () => window.clearInterval(timer)
  }, [])

  return (
    <GameFrame
      title="Banana Catch"
      instructions="Catch yellow bananas for 1 point and purple ultra-bananas for 20. Drag the basket or use ←/→, A/D, or the buttons."
      game="Banana Catch"
      username={username}
      score={score}
      gameOver={gameOver}
      result={`Time's up! You caught ${score} points worth of bananas.`}
      onExit={onExit}
    >
      <div
        className="relative h-[min(60vh,28rem)] min-h-72 overflow-hidden rounded-2xl border bg-sky-100 dark:bg-sky-950"
        style={{ touchAction: "none" }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          moveBasketToPointer(event)
        }}
        onPointerMove={(event) => {
          if (event.buttons > 0) moveBasketToPointer(event)
        }}
      >
        <p className="absolute right-4 top-4 z-20 rounded-lg bg-background/80 px-3 py-2 text-sm font-semibold">
          Time: {timeLeft}s
        </p>
        {bananas.map((banana) => (
          <span
            key={banana.id}
            className="absolute -translate-x-1/2"
            style={{ left: `${banana.left}%`, top: `${banana.top}%` }}
            aria-label={banana.ultra ? "Ultra-banana worth 20 points" : "Banana worth 1 point"}
          >
            <BananaGraphic ultra={banana.ultra} />
          </span>
        ))}
        <span
          className="absolute bottom-4 -translate-x-1/2"
          style={{ left: `${basket}%` }}
          aria-label="Basket"
        >
          <BasketGraphic />
        </span>
      </div>
      {!gameOver && (
        <div className="flex justify-center gap-3">
          <Button type="button" variant="outline" onClick={() => move(-1)} aria-label="Move basket left">
            ← Left
          </Button>
          <Button type="button" variant="outline" onClick={() => move(1)} aria-label="Move basket right">
            Right →
          </Button>
        </div>
      )}
    </GameFrame>
  )
}

function KeepMeDown({ onExit, username }) {
  const [paddle, setPaddle] = useState(50)
  const [balloons, setBalloons] = useState([{ id: 0, left: 50, top: 90 }])
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const paddleRef = useRef(paddle)
  const heldDirections = useRef(new Set())
  const gameOverRef = useRef(false)

  function move(direction) {
    setPaddle((currentPosition) => {
      const nextPosition = Math.max(10, Math.min(90, currentPosition + direction * 12))
      paddleRef.current = nextPosition
      return nextPosition
    })
  }

  useEffect(() => {
    function handleKeyDown(event) {
      const key = event.key.toLowerCase()
      if (event.key === "ArrowLeft" || key === "a") {
        event.preventDefault()
        heldDirections.current.add(-1)
      }
      if (event.key === "ArrowRight" || key === "d") {
        event.preventDefault()
        heldDirections.current.add(1)
      }
    }

    function handleKeyUp(event) {
      const key = event.key.toLowerCase()
      if (event.key === "ArrowLeft" || key === "a") heldDirections.current.delete(-1)
      if (event.key === "ArrowRight" || key === "d") heldDirections.current.delete(1)
    }

    function clearDirections() {
      heldDirections.current.clear()
    }

    let previousFrame = performance.now()
    let animationFrame
    function animatePaddle(now) {
      const delta = Math.min(now - previousFrame, 50)
      previousFrame = now
      const direction =
        Number(heldDirections.current.has(1)) - Number(heldDirections.current.has(-1))

      if (direction !== 0 && !gameOverRef.current) {
        setPaddle((currentPosition) => {
          const nextPosition = Math.max(
            10,
            Math.min(90, currentPosition + direction * delta * PADDLE_MOVE_PERCENT_PER_MS)
          )
          paddleRef.current = nextPosition
          return nextPosition
        })
      }
      if (!gameOverRef.current) {
        animationFrame = window.requestAnimationFrame(animatePaddle)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)
    window.addEventListener("blur", clearDirections)
    animationFrame = window.requestAnimationFrame(animatePaddle)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
      window.removeEventListener("blur", clearDirections)
      window.cancelAnimationFrame(animationFrame)
    }
  }, [])

  useEffect(() => {
    const startedAt = Date.now()
    let lastTick = startedAt
    let nextBalloonAt = startedAt + 10000
    let nextId = 1
    let currentBalloons = [{ id: 0, left: 50, top: 90 }]
    let timer

    timer = window.setInterval(() => {
      const now = Date.now()
      const delta = now - lastTick
      lastTick = now
      if (now >= nextBalloonAt) {
        currentBalloons = [
          ...currentBalloons,
          { id: nextId++, left: 8 + Math.random() * 84, top: 90 },
        ]
        nextBalloonAt += 10000
      }

      let bounces = 0
      let escaped = false
      currentBalloons = currentBalloons.map((balloon) => {
        const top = balloon.top - delta * BALLOON_RISE_PERCENT_PER_MS
        if (top <= 17) {
          if (Math.abs(balloon.left - paddleRef.current) <= 14) {
            bounces += 1
            return { ...balloon, top: 90, left: 8 + Math.random() * 84 }
          }
          escaped = true
        }
        return { ...balloon, top }
      })
      setBalloons(currentBalloons)
      if (bounces > 0) setScore((currentScore) => currentScore + bounces * 10)

      if (escaped) {
        window.clearInterval(timer)
        gameOverRef.current = true
        heldDirections.current.clear()
        setGameOver(true)
      }
    }, 50)

    return () => window.clearInterval(timer)
  }, [])

  return (
    <GameFrame
      title="Keep-Me-Down"
      instructions="Move the board to bounce each rising balloon back down. Every bounce is 10 points; another balloon appears every 10 seconds."
      game="Keep-Me-Down"
      username={username}
      score={score}
      gameOver={gameOver}
      result={`A balloon escaped! You scored ${score} points.`}
      onExit={onExit}
    >
      <div className="relative h-[min(60vh,28rem)] min-h-72 overflow-hidden rounded-2xl border bg-sky-100 dark:bg-sky-950">
        <div
          className="absolute top-[12%] w-1/4 -translate-x-1/2"
          style={{ left: `${paddle}%` }}
          aria-label="Bounce board"
        >
          <PaddleGraphic />
        </div>
        {balloons.map((balloon) => (
          <span
            key={balloon.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${balloon.left}%`, top: `${balloon.top}%` }}
            aria-label="Rising balloon"
          >
            <BalloonGraphic id={balloon.id} />
          </span>
        ))}
      </div>
      {!gameOver && (
        <div className="flex justify-center gap-3">
          <Button type="button" variant="outline" onClick={() => move(-1)} aria-label="Move board left">
            ← Left
          </Button>
          <Button type="button" variant="outline" onClick={() => move(1)} aria-label="Move board right">
            Right →
          </Button>
        </div>
      )}
    </GameFrame>
  )
}

export function MiniGameThumbnail({ game }) {
  return (
    <div
      className="relative flex h-36 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-sky-200 to-indigo-200 dark:from-slate-800 dark:to-indigo-950"
      role="img"
      aria-label={`${game} illustration`}
    >
      {game === "Bumpy Road" && (
        <>
          <div className="absolute inset-y-0 left-1/3 w-1/3 border-x-2 border-dashed border-white/60 bg-slate-700" />
          <span className="absolute left-[38%] top-2"><RoadblockGraphic /></span>
          <span className="absolute bottom-1 left-[53%]"><CarGraphic /></span>
        </>
      )}
      {game === "Banana Catch" && (
        <>
          <span className="absolute left-[30%] top-3"><BananaGraphic /></span>
          <span className="absolute right-[28%] top-7"><BananaGraphic ultra /></span>
          <span className="absolute bottom-1"><BasketGraphic /></span>
        </>
      )}
      {game === "Keep-Me-Down" && (
        <>
          <span className="absolute left-[32%] top-2"><BalloonGraphic id={0} /></span>
          <span className="absolute right-[30%] top-8"><BalloonGraphic id={1} /></span>
          <span className="absolute bottom-2 w-2/3"><PaddleGraphic /></span>
        </>
      )}
    </div>
  )
}

export default function MiniGames({ game, onExit, username }) {
  if (game === "Bumpy Road") return <BumpyRoad onExit={onExit} username={username} />
  if (game === "Banana Catch") return <BananaCatch onExit={onExit} username={username} />
  if (game === "Keep-Me-Down") return <KeepMeDown onExit={onExit} username={username} />
  return null
}
