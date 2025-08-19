import React, { useState, useEffect } from "react";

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

  useEffect(() => {
    if (!running) return;
    const game = setInterval(() => {
      setBirdY((y) => y + velocity);
      setVelocity((v) => v + GRAVITY);

      setPipes((ps) => {
        const newPipes = ps
          .map((p) => ({ ...p, x: p.x - 3 }))
          .filter((p) => p.x + PIPE_WIDTH > 0);

        if (newPipes.length === 0 || newPipes[newPipes.length - 1].x < WIDTH - 200) {
          const top = Math.random() * (HEIGHT - PIPE_GAP - 100) + 50;
          newPipes.push({ x: WIDTH, top });
        }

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

  useEffect(() => {
    const key = (e) => {
      if (e.code === "Space") {
        running ? jump() : start();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    <div style={{ textAlign: "center" }}>
      <h1>Flappy Bird</h1>
      <div
        onClick={() => (running ? jump() : start())}
        style={{
          position: "relative",
          width: WIDTH,
          height: HEIGHT,
          margin: "0 auto",
          border: "2px solid black",
          background: "#70c5ce",
          overflow: "hidden",
          cursor: "pointer",
        }}
      >
        {/* Bird */}
        <div
          style={{
            position: "absolute",
            left: BIRD_X,
            top: birdY,
            width: BIRD_SIZE,
            height: BIRD_SIZE,
            borderRadius: "50%",
            background: "yellow",
          }}
        />

        {/* Pipes */}
        {pipes.map((p, i) => (
          <div key={i}>
            <div
              style={{
                position: "absolute",
                left: p.x,
                top: 0,
                width: PIPE_WIDTH,
                height: p.top,
                background: "green",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: p.x,
                top: p.top + PIPE_GAP,
                width: PIPE_WIDTH,
                height: HEIGHT - (p.top + PIPE_GAP),
                background: "green",
              }}
            />
          </div>
        ))}

        {/* Score */}
        <div
          style={{
            position: "absolute",
            top: 20,
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: 30,
            color: "white",
          }}
        >
          {score}
        </div>
      </div>
    </div>
  );
}

FlappyBird.displayName = "FlappyBird";