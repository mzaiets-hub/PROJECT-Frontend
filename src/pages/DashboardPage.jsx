import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import { useAuth } from "@/lib/auth-context.js"
import { MiniGameThumbnail } from "@/components/MiniGames.jsx"
import { MINI_GAME_NAMES } from "@/lib/minigames.js"

const API_URL = "http://127.0.0.1:8000"

export default function DashboardPage() {
  const { user } = useAuth()
  const [testStatistics, setTestStatistics] = useState([])
  const [isLoadingStatistics, setIsLoadingStatistics] = useState(true)
  const [statisticsError, setStatisticsError] = useState("")
  const [miniGameStatistics, setMiniGameStatistics] = useState([])
  const [isLoadingMiniGameStatistics, setIsLoadingMiniGameStatistics] = useState(true)
  const [miniGameStatisticsError, setMiniGameStatisticsError] = useState("")

  useEffect(() => {
    const username = user?.username
    const controller = new AbortController()

    async function loadStatistics() {
      setTestStatistics([])

      if (!username) {
        setStatisticsError("Your account information is unavailable.")
        setIsLoadingStatistics(false)
        return
      }

      setIsLoadingStatistics(true)
      setStatisticsError("")

      try {
        const response = await fetch(`${API_URL}/api/test-statistics`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username }),
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Statistics request failed (HTTP ${response.status}).`)
        }

        const result = await response.json()
        if (
          !Array.isArray(result) ||
          !result.every(
            (entry) =>
              Array.isArray(entry) &&
              entry.length === 4 &&
              Number.isInteger(entry[0]) &&
              Number.isInteger(entry[1]) &&
              typeof entry[2] === "string" &&
              typeof entry[3] === "string" &&
              !Number.isNaN(Date.parse(entry[3]))
          )
        ) {
          throw new Error("The statistics API returned an invalid response.")
        }

        setTestStatistics(
          result
            .map(([score, questionNumber, topic, testDate]) => ({
              score,
              question_number: questionNumber,
              topic,
              test_date: testDate,
            }))
            .sort(
              (first, second) =>
                Date.parse(second.test_date) - Date.parse(first.test_date)
            )
        )
      } catch (error) {
        if (error.name !== "AbortError") {
          setStatisticsError(
            error instanceof TypeError
              ? "Could not reach the statistics API."
              : error.message
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingStatistics(false)
        }
      }
    }

    loadStatistics()
    return () => controller.abort()
  }, [user?.username])

  useEffect(() => {
    const username = user?.username
    const controller = new AbortController()

    async function loadMiniGameStatistics() {
      setMiniGameStatistics([])

      if (!username) {
        setMiniGameStatisticsError("Your account information is unavailable.")
        setIsLoadingMiniGameStatistics(false)
        return
      }

      setIsLoadingMiniGameStatistics(true)
      setMiniGameStatisticsError("")

      try {
        const response = await fetch(`${API_URL}/api/minigame-statistics`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username }),
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Minigame statistics request failed (HTTP ${response.status}).`)
        }

        const result = await response.json()
        if (
          !Array.isArray(result) ||
          !result.every(
            (entry) =>
              Array.isArray(entry) &&
              entry.length === 5 &&
              Number.isInteger(entry[0]) &&
              entry[1] === username &&
              MINI_GAME_NAMES.includes(entry[2]) &&
              Number.isInteger(entry[3]) &&
              entry[3] >= 0 &&
              Number.isInteger(entry[4]) &&
              entry[4] >= 0
          )
        ) {
          throw new Error("The minigame statistics API returned an invalid response.")
        }

        setMiniGameStatistics(
          MINI_GAME_NAMES.map((game) => {
            const entry = result.find((statistic) => statistic[2] === game)
            return {
              game,
              timesPlayed: entry?.[3] ?? 0,
              highScore: entry?.[4] ?? 0,
            }
          })
        )
      } catch (error) {
        if (error.name !== "AbortError") {
          setMiniGameStatisticsError(
            error instanceof TypeError
              ? "Could not reach the minigame statistics API."
              : error.message
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingMiniGameStatistics(false)
        }
      }
    }

    loadMiniGameStatistics()
    return () => controller.abort()
  }, [user?.username])

  return (
    <section className="flex flex-col items-center gap-6 pt-8 text-center">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Welcome to the GameAT Dashboard!
        <br />
        To begin a practice test, click the button below
      </h1>
      <Button
        asChild
        size="lg"
        className="h-11 border-2 border-purple-500 bg-black px-8 text-base text-white hover:bg-black/90 hover:text-white"
      >
        <Link to="/app/test-configuration">Start Test</Link>
      </Button>
      <hr className="w-full border-border" />
      <h2 className="text-xl font-semibold tracking-tight">Mini-Game Statistics</h2>
      <div className="grid w-full max-w-5xl gap-4 sm:grid-cols-3">
        {MINI_GAME_NAMES.map((game) => {
          const statistic = miniGameStatistics.find((entry) => entry.game === game)

          return (
            <article key={game} className="rounded-xl border border-border bg-card p-4 text-left">
              <MiniGameThumbnail game={game} />
              <h3 className="mt-4 text-lg font-semibold">{game}</h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">High score</dt>
                  <dd className="font-semibold">
                    {isLoadingMiniGameStatistics
                      ? "Loading..."
                      : miniGameStatisticsError
                        ? "Unavailable"
                        : statistic?.highScore ?? 0}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Times played</dt>
                  <dd className="font-semibold">
                    {isLoadingMiniGameStatistics
                      ? "Loading..."
                      : miniGameStatisticsError
                        ? "Unavailable"
                        : statistic?.timesPlayed ?? 0}
                  </dd>
                </div>
              </dl>
            </article>
          )
        })}
      </div>
      {!isLoadingMiniGameStatistics && miniGameStatisticsError && (
        <p className="text-sm text-destructive" role="alert">
          Minigame statistics are unavailable: {miniGameStatisticsError}
        </p>
      )}
      <details className="w-full max-w-2xl rounded-xl border border-border bg-card text-left">
        <summary className="cursor-pointer p-4 text-center text-xl font-semibold tracking-tight">
          Test Statistics ({testStatistics.length})
        </summary>
        <div className="border-t border-border p-4">
          {isLoadingStatistics && (
            <p className="text-sm text-muted-foreground" role="status">
              Loading test statistics...
            </p>
          )}
          {!isLoadingStatistics && statisticsError && (
            <p className="text-sm text-destructive" role="alert">
              {statisticsError}
            </p>
          )}
          {!isLoadingStatistics && !statisticsError && testStatistics.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No completed tests yet.
            </p>
          )}
          {!isLoadingStatistics && !statisticsError && testStatistics.length > 0 && (
            <ul className="divide-y divide-border">
              {testStatistics.map((entry, index) => (
                <li
                  key={`${entry.test_date}-${entry.score}-${entry.question_number}-${entry.topic}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                >
                  <span className="font-medium">
                    Score: {entry.score}/{entry.question_number}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {entry.topic || "All topics"} |{" "}
                    {new Date(entry.test_date).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </details>
    </section>
  )
}
