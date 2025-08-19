import React, { useState, useEffect } from "react";
import "./flappy.css";

const WIDTH = 400;
const HEIGHT = 500;
const GRAVITY = 1;
const JUMP = -10;
const PIPE_WIDTH = 60;
const PIPE_GAP = 150;
const BIRD_SIZE = 30;
const BIRD_X = 50;

export default function FlappyBird() {
  const [birdY, setBirdY] = useState(HEIGHT / 2);
  const [velocity, setVelocity] = useState(0);
  const [pipes, setPipes] = useState([]);
  const [score, setScore] = useState(0);
  const [running, setRunning] = useState(false);

  const start = () => {
    setBirdY(HEIGHT / 2);
    setVelocity(0);
    setPipes([]);
    setScore(0);
    setRunning(true);
  };

  const jump = () => {
    if (running) setVelocity(JUMP);
  };

  // main loop
  useEffect(() => {
    if (!running) return;
    const game = setInterval(() => {
      setBirdY((y) => y + velocity);
      setVelocity((v) => v + GRAVITY);

      setPipes((ps) => {
        const newPipes = ps.map((p) => ({ ...p, x: p.x - 3 }))
          .filter((p) => p.x + PIPE_WIDTH > 0);

        // extra divs
        if (newPipes.length === 0 || newPipes[newPipes.length - 1].x < WIDTH - 200) {
          const top = Math.random() * (HEIGHT - PIPE_GAP - 100) + 50;
          newPipes.push({ x: WIDTH, top, passed: false });
        }

        // top number------
        newPipes.forEach((p) => {
          if (!p.passed && p.x + PIPE_WIDTH < BIRD_X) {
            p.passed = true;
            setScore((s) => s + 1);
          }
        });

        return newPipes;
      });
    }, 30);

    return () => clearInterval(game);
  }, [running, velocity]);

  // if touched
  useEffect(() => {
    const hitGround = birdY > HEIGHT - BIRD_SIZE;
    const hitTop = birdY < 0;
    const hitPipe = pipes.some(
      (p) =>
        BIRD_X + BIRD_SIZE > p.x &&
        BIRD_X < p.x + PIPE_WIDTH &&
        (birdY < p.top || birdY + BIRD_SIZE > p.top + PIPE_GAP)
    );
    if (hitGround || hitTop || hitPipe) setRunning(false);
  }, [birdY, pipes]);

  // controls
  useEffect(() => {
    const key = (e) => {
      if (e.code === "Space") (running ? jump() : start());
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    <div className="game">
      <h1>Flappy Bird</h1>
      <div className="screen" onClick={() => (running ? jump() : start())}>
        <div className="bird" style={{ top: birdY }} />
        {pipes.map((p, i) => (
          <div key={i}>
            <div className="pipe top" style={{ left: p.x, height: p.top }} />
            <div
              className="pipe bottom"
              style={{ left: p.x, top: p.top + PIPE_GAP, height: HEIGHT - (p.top + PIPE_GAP) }}
            />
          </div>
        ))}
        <div className="score">{score}</div>
      </div>
    </div>
  );
}
