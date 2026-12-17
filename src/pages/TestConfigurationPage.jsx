import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context.js"

const MINI_GAMES = ["Bumpy Road", "Banana Catch", "Keep-Me-Down"]
const API_URL = "http://127.0.0.1:8000"

function shuffleQuestions(questions) {
  const shuffled = [...questions]

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const question = shuffled[index]
    shuffled[index] = shuffled[swapIndex]
    shuffled[swapIndex] = question
  }

  return shuffled
}

export default function TestConfigurationPage() {
  const { user } = useAuth()
  const isAdmin = user?.username?.toLowerCase() === "admin"
  const [questionCount, setQuestionCount] = useState("")
  const [topic, setTopic] = useState("")
  const [selectedGames, setSelectedGames] = useState([])
  const [questions, setQuestions] = useState([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [score, setScore] = useState(0)
  const [testStartDate, setTestStartDate] = useState(null)
  const [isStarting, setIsStarting] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [statisticsStatus, setStatisticsStatus] = useState("")
  const [message, setMessage] = useState("")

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

  async function handleStartTest(event) {
    event.preventDefault()
    setIsStarting(true)
    setMessage("")
    setTestStartDate(null)

    try {
      const response = await fetch(`${API_URL}/api/test-configuration`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      })

      if (!response.ok) {
        throw new Error(`Question request failed (HTTP ${response.status}).`)
      }

      const result = await response.json()
      if (
        !Array.isArray(result) ||
        !result.every((question) => Array.isArray(question) && question.length >= 8)
      ) {
        throw new Error("The test API returned an invalid question list.")
      }

      const requestedCount = Number(questionCount)
      if (result.length === 0) {
        setMessage("No questions are available for this topic.")
        return
      }

      const actualCount = Math.min(requestedCount, result.length)
      setTestStartDate(new Date().toISOString())
      setQuestions(shuffleQuestions(result).slice(0, actualCount))
      setQuestionIndex(0)
      setSelectedAnswer(null)
      setScore(0)
      setIsComplete(false)
      setStatisticsStatus("")
    } catch (error) {
      setMessage(
        error instanceof TypeError
          ? "Could not reach the test API. Check that the backend is running and try again."
          : error.message
      )
    } finally {
      setIsStarting(false)
    }
  }

  function handleAnswer(optionIndex) {
    if (selectedAnswer !== null) return

    setSelectedAnswer(optionIndex)
    if (Number(questions[questionIndex][6]) === optionIndex + 1) {
      setScore((currentScore) => currentScore + 1)
    }
  }

  async function handleNextQuestion() {
    if (questionIndex + 1 < questions.length) {
      setQuestionIndex((currentIndex) => currentIndex + 1)
      setSelectedAnswer(null)
      return
    }

    setIsComplete(true)
    setStatisticsStatus("saving")

    try {
      const response = await fetch(`${API_URL}/api/test-summary`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          score,
          number: questions.length,
          topic,
          date: testStartDate,
        }),
      })

      if (!response.ok) {
        throw new Error(`Statistics request failed (HTTP ${response.status}).`)
      }

      setStatisticsStatus("saved")
    } catch (error) {
      setStatisticsStatus(
        error instanceof TypeError
          ? "Could not reach the statistics API."
          : error.message
      )
    }
  }

  if (isComplete) {
    return (
      <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 pt-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Test complete
        </h1>
        <p className="text-lg">
          You answered {score} of {questions.length} questions correctly.
        </p>
        <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
          {statisticsStatus === "saving" && "Saving your test statistics..."}
          {statisticsStatus === "saved" && "Your test statistics have been saved."}
          {statisticsStatus && statisticsStatus !== "saving" && statisticsStatus !== "saved" &&
            `Statistics were not saved: ${statisticsStatus}`}
        </p>
        <Button
          type="button"
          className="self-start"
          onClick={() => {
            setIsComplete(false)
            setQuestions([])
            setMessage("")
          }}
        >
          Configure another test
        </Button>
      </section>
    )
  }

  if (questions.length > 0) {
    const question = questions[questionIndex]
    const correctAnswer = Number(question[6]) - 1
    const options = question.slice(2, 6)

    return (
      <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 pt-8">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Question {questionIndex + 1} of {questions.length}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {question[1]}
          </h1>
        </div>

        <fieldset className="grid gap-3" disabled={selectedAnswer !== null}>
          <legend className="sr-only">Choose one answer</legend>
          {options.map((option, optionIndex) => (
            <Button
              key={`${question[0]}-${optionIndex}`}
              type="button"
              variant="outline"
              className={`h-auto min-h-11 justify-start whitespace-normal p-3 text-left ${
                selectedAnswer !== null && optionIndex === correctAnswer
                  ? "border-green-600 bg-green-500/10"
                  : selectedAnswer === optionIndex
                    ? "border-destructive bg-destructive/10"
                    : ""
              }`}
              onClick={() => handleAnswer(optionIndex)}
            >
              {option}
            </Button>
          ))}
        </fieldset>

        {selectedAnswer !== null && (
          <div className="flex flex-col gap-4">
            <p className="text-sm" role="status" aria-live="polite">
              {selectedAnswer === correctAnswer
                ? "Correct!"
                : `Incorrect. The correct answer is: ${options[correctAnswer]}`}
            </p>
            <Button type="button" className="self-start" onClick={handleNextQuestion}>
              {questionIndex + 1 === questions.length ? "Finish Test" : "Next Question"}
            </Button>
          </div>
        )}
      </section>
    )
  }

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-8 pt-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Test Settings
      </h1>

      <form className="flex flex-col gap-8" onSubmit={handleStartTest}>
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
            Choose test topic (leave blank for all)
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

        {message && (
          <p className="text-sm text-destructive" role="alert">
            {message}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          disabled={isStarting || hasInvalidQuestionCount}
          className="h-11 self-center border-2 border-purple-500 bg-black px-8 text-base text-white hover:bg-black/90 hover:text-white"
        >
          {isStarting ? "Loading Questions..." : "Begin Test"}
        </Button>
      </form>
    </section>
  )
}
