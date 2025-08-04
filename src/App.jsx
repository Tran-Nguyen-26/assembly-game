import { useState } from "react"
import {clsx} from "clsx"
import { languages } from "./languages"
import { getFarewellText, getRandomWord } from "./untils";
import Confetti from "react-confetti"

export default function App() {

  //State values
  const [currrentWord, setCurrentWord] = useState(() => getRandomWord());
  const [guessedLetters, setGuessedLetters] = useState([]);


  //Derived values
  const numberGuessesLeft = languages.length - 1;
  const wrongGuessesCount = guessedLetters.filter(letter => !currrentWord.includes(letter)).length;
  
  const isGameWon = currrentWord.split("").every(letter => guessedLetters.includes(letter));
  const isGameLost = wrongGuessesCount >= numberGuessesLeft;
  const isGameOver = isGameWon || isGameLost;

  const lastGuessedLetter = guessedLetters[guessedLetters.length - 1];
  const isLastGuessIncorrect = lastGuessedLetter && !currrentWord.includes(lastGuessedLetter);

  //static values
  const alphabet = "abcdefghijklmnoqrstuyvwxyz";

  function addGuessedLetter(letter) {
    setGuessedLetters(prevLetter => {
      const letterSet = new Set(prevLetter);
      letterSet.add(letter);
      return Array.from(letterSet);
    })
  }

  function startNewGame() {
    setCurrentWord(getRandomWord());
    setGuessedLetters([]);
  }

  const languageElements = languages.map((lang, index) => {
    const isLanguageLost = index < wrongGuessesCount;
    const styles = {
      backgroundColor: lang.backgroundColor,
      color: lang.color
    }
    const className = clsx("chip", isLanguageLost && "lost")

    return (
      <span  
        className={className} 
        style={styles}
        key={lang.name}
      >
          {lang.name}
      </span>
    )
  })

  const letterElements = currrentWord.split("").map((letter, index) => {
    const shouldRevealLetter = isGameLost || guessedLetters.includes(letter);
    const letterClassName = clsx(
      isGameLost && !guessedLetters.includes(letter) && "missed-letter"
    )
    return (
      <span key={index} className={letterClassName}>
        {shouldRevealLetter ? letter.toUpperCase(): ""}
      </span>
    )
  })

  const keyboardElements = alphabet.split("").map(letter => {

    const isGuessed = guessedLetters.includes(letter);
    const isCorrect = isGuessed && currrentWord.includes(letter);
    const isWrong = isGuessed && !currrentWord.includes(letter);
    const className = clsx({
      correct: isCorrect,
      wrong: isWrong
    })

    return (
      <button
        className={className}
        key={letter}
        disabled={isGameOver}
        aria-disabled={guessedLetters.includes(letter)}
        aria-label={`Letter ${letter}`}
        onClick={() => addGuessedLetter(letter)}  
      >
        {letter.toUpperCase()}
      </button>
    )
  })

  const gameStatusClass = clsx("game-status", {
    won: isGameWon,
    lost: isGameLost,
    farewell: !isGameOver && isLastGuessIncorrect
  })

  function renderGameStatus() {
    if (!isGameOver && isLastGuessIncorrect) {
      return (
        <p className="farewell-message">
          {getFarewellText(languages[wrongGuessesCount - 1].name)}
        </p>
      )
    }
    if (isGameWon) {
      return (
        <>
          <h2>You win</h2>
          <p>Well done! &#127881;</p> 
        </>
      )
    } 
    if (isGameOver) {
      return (
        <>
          <h2>Game Over!</h2>
          <p>You lose! Better start learning Assembly</p>
        </>
      )
    }
    return null;
  }

  return (
    <main>
      {
        isGameWon && <Confetti recycle={false} numberOfPieces={100}/>
      }
      <header>
        <h1>Assembly: Endgames</h1>
        <p>Guess the word within 8 attempts to keep the programming 
          world safe from Assembly!
        </p>
      </header>
      <section aria-live="polite" className={gameStatusClass}>
      {renderGameStatus()}
      </section>
      <section className="language-chips">
        {languageElements}
      </section>
      <section className="word">
        {letterElements}
      </section>


      {/* Combined visually-hidden area-live region for status updates */}
      <section className="sr-only" aria-live="polite" role="status">
        <p>
          {currrentWord.includes(lastGuessedLetter) ?
            `Correct! The letter ${lastGuessedLetter} is in the word.` :
            `Sorry! The letter ${lastGuessedLetter} is not in the word.`
          }
          You have {numberGuessesLeft} attempts left.
        </p>
        <p>Current word: {currrentWord.split("").map(letter => 
          guessedLetters.includes(letter) ? letter : "blank").join(" ")}
        </p>
      </section>



      <section className="keyboard">
        {keyboardElements}
      </section>
      <section className="new-game">
        {isGameOver && <button className="new-game-button" onClick={startNewGame}>New Game</button>}
      </section>
    </main>
  )
}