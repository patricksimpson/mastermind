import React, { useState, useEffect } from "react";

import logo from "./logo.png";
import "./App.css";
import { playSelect, playPlace, playScore, playWin, playLose, isMuted, toggleMute } from "./sounds";

const K = ["z", "x", "a", "b"];
const C = [0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144].reverse();
const url = new URL(window.location.href);

const emojiColor = {
  'black': '💩',
  'blue': '🐟',
  'yellow': '😛',
  'red': '🔥',
  'green': '🥦',
  'white': '👻',
  'orange': '🍑',
  'pink': '💖',
  'blank': '',
};

const App = () => {
  const [code, setCode] = useState(null);
  const rows = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  const [currentRow, setCurrentRow] = useState(1);
  const [currentPick, setCurrentPick] = useState(null);
  const [currentPickEle, setCurrentPickEle] = useState(null);
  const [picks, setPicks] = useState([]);
  const [status, setStatus] = useState(null);
  const [share, setShare] = useState(null);
  const [showShare, setShowShare] = useState(false);
  const [sharedGame, setSharedGame] = useState(null);
  const [gameId, setGameId] = useState(null);
  const [doubles, setDoubles] = useState(false);
  const [blanks, setBlanks] = useState(false);
  const [mode, setMode] = useState();
  const [emojiMode, setEmojiMode] = useState(false);
  const [muted, setMuted] = useState(isMuted());

  function handleToggleMute() {
    setMuted(toggleMute());
  }

  useEffect(() => {
    setSharedGame(null);
    let smode = url.searchParams.get("m");
    setMode(parseInt(atob(smode), 10));
    let semoji = url.searchParams.get("e");
      if(semoji == 'y') {
        setEmojiMode(true);
      }

  }, []);

  useEffect(() => {
    if (mode > 1) {
      init();
    } else {
      customGame();
    }
  }, [mode]);

  const customGame = () => {
    let colors = genColors(9);
    setCode(["", "", "", ""]);
    setCurrentRow(1);
    setPicks(["", "", "", ""]);
    setNextPick();
  };

  const genColors = (mode, b = blanks) => {
    let colors = ["blue", "green", "red", "black", "white", "yellow"];

    if (mode > 6) {
      colors.push("pink");
    }

    if (mode > 7) {
      colors.push("orange");
    }

    if (b || mode > 8) {
      colors.push("blank");
    }
    return colors;
  };

  const init = () => {
    let scode = url.searchParams.get("g");
    let sblank = url.searchParams.get("b");
    if (!mode) return;
    let tempCode = [];
    let colors = genColors(mode);
    if (!scode) {
      colors = genColors(mode);
      tempCode = generateCode([...colors]);
      let encoded = encode(encodeCode(tempCode, colors));
      setGameId(encoded);
    } else {
      if(sblank == 'y') {
        colors = genColors(mode, true);
        setBlanks(true);
      }
      tempCode = decodeCode(scode, [...colors]);
      setGameId(scode);
      setSharedGame(scode);
      if(tempCode.indexOf('blank') >= 0) {
        setBlanks(true);
      }
    }
    setCode(tempCode);
    setCurrentRow(1);
    setPicks(["", "", "", ""]);
    setNextPick();
  };

  function generateCode(colors) {
    let tc = [];
    if (!doubles) {
      return shuffleArray(colors).splice(0, 4);
    }
    for (let i = 0; i < 4; i++) {
      let index = Math.floor(Math.random() * colors.length);
      tc.push(colors[index]);
    }
    return tc;
  }

  function encodeCode(code, colors) {
    let buffer = [];
    let part = new Date().getUTCMilliseconds();
    for (let i = 0; i < 4; i++) {
      buffer.push(K[i] + (C[colors.indexOf(code[i])] + part));
    }
    buffer.push(part.toString(18));
    buffer = shuffleArray(buffer).reverse();
    part = new Date().getUTCMilliseconds();
    buffer.unshift(part);
    return btoa(buffer);
  }

  function decodeCode(code, colors) {
    let arr = atob(code).split(",");
    let mod = Math.min(
      ...arr.map((e) => (isNaN(parseInt(e, 18)) ? 9999 : parseInt(e, 18)))
    );
    arr.shift();
    let secret = ["", "", "", ""];
    arr.forEach((e) => {
      if (mod != parseInt(e, 18)) {
        let pos = K.indexOf(e[0]);
        let index = C.indexOf(e.split(e[0])[1] - mod);
        let color = colors[index * 1];
        secret[pos] = color;
      }
    });
    return secret;
  }

  useEffect(() => {
    let $row = document.getElementById(`row-${currentRow}`);
    if (!$row) return;
    if (currentRow > 1) {
      let $lastRow = document.getElementById(`row-${currentRow - 1}`);
      $lastRow.classList.remove("highlight");
    }
    $row.classList.add("highlight");
  }, [currentRow]);

  function shuffleArray(array) {
    for (var i = array.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = array[i];
      array[i] = array[j];
      array[j] = temp;
    }
    return array;
  }

  function setColor(ele, row, space, playSound = false) {
    if (!ele) {
      return;
    }
    if (row !== currentRow) return;
    if (playSound) playSelect();
    if (ele == currentPickEle) {
      ele.classList.remove("highlight");
      setCurrentPick(null);
      setCurrentPickEle(null);
      return;
    }
    ele.classList.add("highlight");
    if (currentPickEle) {
      currentPickEle.classList.remove("highlight");
    }
    setCurrentPick(space);
    setCurrentPickEle(ele);
    showColorPicker(ele);
  }

  function showColorPicker(ele) {
    let pEle = document.getElementById("color-picker");
    pEle.style.display = "flex";
  }

  function pickColor(e) {
    if (currentPickEle) {
      playPlace(currentPick);
      let curPick = picks;
      let color = e.target.dataset.color;
      curPick[currentPick - 1] = color;
      setPicks(curPick);
      currentPickEle.className = "";
      currentPickEle.classList.add("code-space");
      if(emojiMode) {
        currentPickEle.classList.add('emoji');
        currentPickEle.innerHTML = emojiColor[color];
      } else {
        currentPickEle.classList.add(color);
      }
      if (!doubles && picks.indexOf("") < 0) {
        let $score = document.getElementById("score-button");
        if($score) {
          $score.classList.remove("off");
        }
      }
      let pEle = document.getElementById("color-picker");
      setCurrentPickEle(null);
      if (currentPick && currentPick < 4) {
        let $spaces = document.querySelectorAll(
          `#row-${currentRow} .code-space`
        );
        if (picks[currentPick] == "") {
          setColor($spaces[currentPick], currentRow, currentPick + 1);
        }
      } else {
        setCurrentPick(null);
      }
    }
  }

  function gradeRow() {
    if (!blanks && picks.indexOf("") >= 0) {
      return;
    }

    let tempCode = [...code];
    let reds = picks.map((pick, index) => {
      if (pick == code[index] || (blanks && pick == '' && code[index] == 'blank')) {
        tempCode[index] = "y";
        picks[index] = "x";
        return 2;
      }
    });

    if(!blanks) {
      let $score = document.getElementById("score-button");
      $score.classList.add("off");
    }

    let whites = picks.map((pick) => {
      if (tempCode.indexOf(pick) >= 0 || (blanks && pick == '' && tempCode.indexOf('blank') >= 0)) {
        let index = tempCode.indexOf(pick);
        tempCode[index] = "y";
        return 1;
      }
      return 0;
    });
    let res = [...reds, ...whites];
    res = res
      .filter(function (x) {
        return x !== undefined;
      })
      .sort()
      .reverse()
      .splice(0, 4);
    res.forEach((i, index) => {
      let $grade = document.getElementById(`peg-${currentRow}-${index + 1}`);
      if (i == 2) $grade.classList.add("red");
      if (i == 1) $grade.classList.add("white");
    });
    const initialValue = 0;
    const sumWithInitial = res.reduce(
      (previousValue, currentValue) => previousValue + currentValue,
      initialValue
    );
    if (sumWithInitial >= 8) {
      let emoji = "🎉";
      if (sharedGame) {
        emoji = "✨";
      }
      if (doubles) {
        emoji = emoji + "🎉";
      }
      if (currentRow > 8) {
        emoji = emoji + "😅";
      }
      let colors = genColors(mode);
      let encoded = sharedGame;
      let item = null;
      if (encoded !== null) {
        item = window.localStorage.getItem(encoded);
      }
      if (item) {
        emoji = "🤡";
        setStatus(`You aleady won in ${item} ${emoji}`);
      } else {
        window.localStorage.setItem(gameId, currentRow);
        setStatus(`You won in ${currentRow}! ${emoji}`);
      }
      playWin();
      reveal();
    } else {
      if (currentRow >= 10) {
        playLose();
      } else {
        playScore(sumWithInitial > 0);
      }
      setCurrentPick(1);
      setCurrentRow(currentRow + 1);
    }
  }

  useEffect(() => {
    if (currentRow > 10) {
      setStatus("You lose 😭");
      reveal();
    } else {
      setNextPick();
    }
  }, [currentRow]);

  function setNextPick() {
    setTimeout(() => {
      if (currentRow && currentRow >= 1) {
        let $spaces = document.querySelectorAll(
          `#row-${currentRow} .code-space`
        );
        setPicks(["", "", "", ""]);
        setColor($spaces[0], currentRow, 1);
      }
    }, 10);
  }

  function clearRow() {
    if (status || currentRow > 10) return;
    let $spaces = document.querySelectorAll(`#row-${currentRow} .code-space`);
    if (!$spaces.length) return;
    $spaces.forEach((space) => {
      space.className = "code-space";
      space.innerHTML = "";
    });
    setPicks(["", "", "", ""]);
    if (!blanks) {
      let $score = document.getElementById("score-button");
      if ($score) $score.classList.add("off");
    }
    playSelect();
    setColor($spaces[0], currentRow, 1);
  }

  function newGame() {
    setSharedGame(null);
    window.location.href = window.location.origin + window.location.pathname;
  }

  function reveal() {
    let $answerRow = document.getElementById(`answer`);
    $answerRow.classList.add("revealed");
    code.forEach((i, index) => {
      let $answer = document.getElementById(`answer-${index + 1}`);
      if(emojiMode) {
        $answer.classList.add('emoji');
        $answer.innerHTML = emojiColor[i];
      } else {
        $answer.classList.add(i);
      }

    });
  }

  function decode(base64) {
    base64 += Array(5 - (base64.length % 4)).join("=");
    base64 = base64.replace(/\-/g, "+").replace(/\_/g, "/");

    return base64;
  }
  function encode(buffer) {
    return buffer
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }

  if (!mode) {
    return (
      <div className="App">
        <div className="top-nav">
          <a className="hub-link" href="https://games.izerop.com/">&larr; All Games</a>
          <div className="nav-actions">
            <button
              className="nav-btn"
              onClick={handleToggleMute}
              title={muted ? "Unmute sound effects" : "Mute sound effects"}
              aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
            >
              {muted ? "🔇" : "🔊"}
            </button>
          </div>
        </div>
        <header className="mm-header">
          <h1>
            <img src="favicon.png" className="icon" alt="" /> Mastermind
          </h1>
          <p className="subtitle">Crack the secret 4-color code in 10 guesses.</p>
        </header>
        <div className="card">
          <h2 className="section-title">New Game</h2>
          <div className="options-grid">
            <label className="option-pill" title="Allow multiple of the same colors to appear in the code">
              <input
                type="checkbox"
                onChange={(e) => {
                  setDoubles(e.target.checked);
                }}
                value={doubles}
                checked={doubles ? 'checked' : ''}
              />
              <span>Allow doubles</span>
            </label>
            <label className="option-pill" title="Allow blanks to appear in the code">
              <input
                type="checkbox"
                onChange={(e) => {
                  setBlanks(e.target.checked);
                }}
                value={blanks}
                checked={blanks ? 'checked' : ''}
              />
              <span>Allow blanks</span>
            </label>
            <label className="option-pill" title="Emoji Mode">
              <input
                type="checkbox"
                onChange={(e) => {
                  setEmojiMode(e.target.checked);
                }}
                value={emojiMode}
                checked={emojiMode ? 'checked' : ''}
              />
              <span>😀 Emoji mode</span>
            </label>
          </div>
          <div className="mode-buttons">
            <button
              className="button button--easy"
              onClick={() => {
                setMode(6);
              }}
            >
              Easy <small>6 colors</small>
            </button>
            <button
              className="button button--medium"
              onClick={() => {
                setMode(7);
              }}
            >
              Medium <small>7 colors</small>
            </button>
            <button
              className="button button--hard"
              onClick={() => {
                setMode(8);
              }}
            >
              Hard <small>8 colors</small>
            </button>
          </div>
          <div className="share">
            <h2 className="section-title">Custom Game</h2>
            <p className="muted-copy">Pick your own secret code and challenge a friend.</p>
            <button
              className="button button--secondary"
              onClick={() => {
                setMode(1);
              }}
            >
              Create Code
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  async function shareGame() {
    let genCode = gameId || sharedGame;
    let genMode = parseInt(mode, 10);
    if (mode == 1) {
      if (!blanks && picks.indexOf("") >= 0) {
        alert("no blanks");
        return;
      }
      if (picks) {
        genMode = 9;
        genCode = encode(encodeCode(picks.map((pick) => {if(pick == '') { return 'blank'; } return pick; }), genColors(genMode)));
        setGameId(genCode);
        setSharedGame(genCode);
      }
    }
    url.searchParams.set("g", genCode);
    url.searchParams.set("m", encode(btoa(genMode)));
    if(blanks) {
      url.searchParams.set("b", 'y');
    } else {
      url.searchParams.set("b", 'n');
    }

    if(emojiMode) {
      url.searchParams.set("e", 'y');
    } else {
      url.searchParams.set("e", 'n');
    }
    setShare(url.href);
    try {
      await navigator.share({
        title: 'Mastermind',
        text: 'Try to crack this code',
        url: url.href
      });
      } catch(err) {
        console.error(err);
      }
    setShowShare(!showShare);
  }

  let extraClass = "App";
  if (sharedGame) {
    extraClass = extraClass + " shared-game";
  }

  if (mode == 1) {
    let row = 1;
    let index = 1;
    return (
      <div className={extraClass}>
        <div className="top-nav">
          <a className="hub-link" href="https://games.izerop.com/">&larr; All Games</a>
          <div className="nav-actions">
            <button
              className="nav-btn"
              onClick={handleToggleMute}
              title={muted ? "Unmute sound effects" : "Mute sound effects"}
              aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
            >
              {muted ? "🔇" : "🔊"}
            </button>
            <button className="nav-btn" onClick={newGame}>New Game</button>
          </div>
        </div>
        <header className="mm-header">
          <h1>
            <img src="favicon.png" className="icon" alt="" /> Mastermind
          </h1>
          <p className="subtitle">Create a secret code and share it with a friend!</p>
        </header>
        <div className="card">
          <div className="options">
            <label className="option-pill" title="Allow blanks to appear in the code">
              <input
                type="checkbox"
                onChange={(e) => {
                  setBlanks(e.target.checked);
                }}
              />
              <span>Allow blanks in the code</span>
            </label>
          </div>
          <div className="board-stage">
            <div className="code-box">
              <div
                key={`mm-${index}`}
                id={`row-${row}`}
                className={`code-row ${index == 0 ? "highlight" : null}`}
              >
                <div
                  onClick={(e) => {
                    setColor(e.target, row, 1, true);
                  }}
                  className="code-space"
                ></div>
                <div
                  onClick={(e) => {
                    setColor(e.target, row, 2, true);
                  }}
                  className="code-space"
                ></div>
                <div
                  onClick={(e) => {
                    setColor(e.target, row, 3, true);
                  }}
                  className="code-space"
                ></div>
                <div
                  onClick={(e) => {
                    setColor(e.target, row, 4, true);
                  }}
                  className="code-space"
                ></div>
              </div>
              {!showShare && <ColorPicker mode={8} pickColor={pickColor} blanks={blanks} emojiMode={emojiMode}/>}
            </div>
          </div>
          <div className="actions-row">
            <button
              onClick={shareGame}
              className="button"
              title="share code with a friend"
            >
              Share Code
            </button>
            <button
              onClick={clearRow}
              className="button button--secondary"
              title="Clear all pegs in this row"
            >
              Clear Row
            </button>
            <button className="button button--secondary" onClick={newGame}>
              Return
            </button>
          </div>
          {showShare && (
            <div className="share">
              <a className="share-url" href={share}>{share}</a>
            </div>
          )}
        </div>
        <Footer />
      </div>
    );
  }
  return (
    <div className={extraClass}>
      <div className="top-nav">
        <a className="hub-link" href="https://games.izerop.com/">&larr; All Games</a>
        <div className="nav-actions">
          <button
            className="nav-btn"
            onClick={handleToggleMute}
            title={muted ? "Turn sound on" : "Turn sound off"}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
          >
            {muted ? "🔇 Sound Off" : "🔊 Sound On"}
          </button>
          <button className="nav-btn" onClick={newGame}>New Game</button>
        </div>
      </div>
      <header className="mm-header">
        <h1>
          <img src="favicon.png" className="icon" alt="" /> Mastermind
        </h1>
        {sharedGame && <span className="shared-badge">Shared Game</span>}
      </header>
      {status && <div className="status-banner">{status}</div>}
      <div className="card board-card">
        <div className="board-stage">
          <div className="code-box">
            {rows.map((row, index) => (
              <div
                key={`mm-${index}`}
                id={`row-${row}`}
                className={`code-row ${index == 0 ? "highlight" : null}`}
              >
                <div
                  onClick={(e) => {
                    setColor(e.target, row, 1, true);
                  }}
                  className="code-space"
                ></div>
                <div
                  onClick={(e) => {
                    setColor(e.target, row, 2, true);
                  }}
                  className="code-space"
                ></div>
                <div
                  onClick={(e) => {
                    setColor(e.target, row, 3, true);
                  }}
                  className="code-space"
                ></div>
                <div
                  onClick={(e) => {
                    setColor(e.target, row, 4, true);
                  }}
                  className="code-space"
                ></div>
                <div className="grade" id={`grade-${row}`}>
                  <span id={`peg-${row}-1`} className="peg" />
                  <span id={`peg-${row}-2`} className="peg" />
                  <span id={`peg-${row}-3`} className="peg" />
                  <span id={`peg-${row}-4`} className="peg" />
                </div>
              </div>
            ))}
            <div id="answer" className="code-row answer-row">
              <div id={`answer-1`} className="code-space"></div>
              <div id={`answer-2`} className="code-space"></div>
              <div id={`answer-3`} className="code-space"></div>
              <div id={`answer-4`} className="code-space"></div>
              <div className="grade" />
            </div>
            <ColorPicker mode={mode} pickColor={pickColor} blanks={blanks} emojiMode={emojiMode} />
          </div>
        </div>
        <div className="actions-row">
          <button id="score-button" onClick={gradeRow} className={`button ${!blanks ? 'off' : ''}`}>
            Score Row
          </button>
          <button
            onClick={clearRow}
            className="button button--secondary"
            title="Clear all pegs in the current row"
          >
            Clear Row
          </button>
          <button
            onClick={shareGame}
            className="button button--secondary"
            title="share code with a friend"
          >
            Share Code
          </button>
        </div>
        {showShare && (
          <div className="share">
            <a className="share-url" href={share}>{share}</a>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

const ColorPicker = ({ mode, pickColor, blanks, emojiMode = false}) => {
  useEffect(() => {
    if(emojiMode) {
    let $colorEle = document.querySelectorAll('.pick');
    $colorEle.forEach((e) => {
      e.innerHTML = emojiColor[e.dataset.color];
      e.classList.add('emoji');
    });
    }
  }, []);
  return (
    <div id="color-picker" className="color-picker">
      <div
        data-color="blue"
        className="pick blue"
        onClick={(e) => {
          pickColor(e);
        }}
      />
      <div
        data-color="black"
        className="pick black"
        onClick={(e) => {
          pickColor(e);
        }}
      />
      <div
        data-color="yellow"
        className="pick yellow"
        onClick={(e) => {
          pickColor(e);
        }}
      />
      <div
        data-color="white"
        className="pick white"
        onClick={(e) => {
          pickColor(e);
        }}
      />
      <div
        data-color="red"
        className="pick red"
        onClick={(e) => {
          pickColor(e);
        }}
      />
      <div
        data-color="green"
        className="pick green"
        onClick={(e) => {
          pickColor(e);
        }}
      />
      {mode > 6 && (
        <div
          data-color="pink"
          className="pick pink"
          onClick={(e) => {
            pickColor(e);
          }}
        />
      )}

      {mode > 7 && (
        <div
          data-color="orange"
          className="pick orange"
          onClick={(e) => {
            pickColor(e);
          }}
        />
      )}

      {blanks && (
        <div
          data-color="blank"
          className="pick blank"
          onClick={(e) => {
            pickColor(e);
          }}
        />
      )}
    </div>
  );
};

const Footer = () => {
  return (
    <div className="footer">
      <a target="_blank" href="https://github.com/patricksimpson/mastermind">
        Github
      </a>{" "}
      |{" "}
      <a target="_blank" href="https://www.wikihow.com/Play-Mastermind">
        How to play
      </a>{" "}
      |{" "}
      <a target="_blank" href="https://www.buymeacoffee.com/patricksimpson">
        Buy me a ☕
      </a>
    </div>
  );
};

export default App;
