import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context.js"

const MINI_GAMES = ["Bumpy Road", "Banana Catch", "Keep-Me-Down"]

export default function TestConfigurationPage() {
  const { user } = useAuth()
  const isAdmin = user?.username?.toLowerCase() === "admin"
  const [questionCount, setQuestionCount] = useState("")
  const [topic, setTopic] = useState("")
  const [selectedGames, setSelectedGames] = useState([])

  function toggleGame(game) {
    setSelectedGames((games) =>
      games.includes(game)
        ? games.filter((selectedGame) => selectedGame !== game)
        : [...games, game]
    )
  }

  const hasInvalidQuestionCount =
    questionCount !== "" &&
    (!Number.isInteger(Number(questionCount)) || Number(questionCount) < 5)

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-8 pt-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Test Settings
      </h1>

      <div className="space-y-2">
        <label htmlFor="question-count" className="block text-sm text-muted-foreground">
          Enter the number of questions
        </label>
        <Input
          id="question-count"
          name="question-count"
          type="number"
          min="5"
          step="1"
          required
          value={questionCount}
          onChange={(event) => setQuestionCount(event.target.value)}
          aria-invalid={hasInvalidQuestionCount}
          aria-describedby={hasInvalidQuestionCount ? "question-count-help" : undefined}
          className="max-w-40"
        />
        {hasInvalidQuestionCount && (
          <p id="question-count-help" className="text-sm text-destructive" role="alert">
            Enter a whole number of at least 5.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="test-topic" className="block text-sm text-muted-foreground">
          Choose test topic(leave blank for all)
        </label>
        <select
          id="test-topic"
          name="test-topic"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          className="h-10 w-full max-w-sm rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="">All topics</option>
          {isAdmin && <option value="Beta-test">Beta-test</option>}
        </select>
      </div>

      <fieldset className="space-y-3">
        <legend className="block text-sm text-muted-foreground">
          Choose the mini-games that will be available during the test
        </legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {MINI_GAMES.map((game) => {
            const isSelected = selectedGames.includes(game)

            return (
              <label
                key={game}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors ${
                  isSelected
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-muted/50"
                }`}
              >
                <input
                  type="checkbox"
                  name="mini-games"
                  value={game}
                  checked={isSelected}
                  onChange={() => toggleGame(game)}
                  className="size-4 accent-primary"
                />
                <span className="text-sm font-medium">{game}</span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <Button
        type="button"
        size="lg"
        className="h-11 self-center border-2 border-purple-500 bg-black px-8 text-base text-white hover:bg-black/90 hover:text-white"
      >
        Begin Test
      </Button>
    </section>
  )
}
