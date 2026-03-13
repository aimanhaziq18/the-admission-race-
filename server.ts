import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = 3000;

  // Game State Storage (In-memory for this prototype)
  const rooms = new Map();

  const BOARD_SIZE = 31;
  const TILE_DATA = [
    { id: 0, zone: 1, type: "start", label: "START" },
    { id: 1, zone: 1, type: "normal", label: "" },
    { id: 2, zone: 1, type: "english_test", label: "English Test", description: "Roll 4+" },
    { id: 3, zone: 1, type: "normal", label: "" },
    { id: 4, zone: 1, type: "doc_verification", label: "Doc Verify", description: "Academic" },
    { id: 5, zone: 1, type: "normal", label: "" },
    { id: 6, zone: 1, type: "proof_funds", label: "Proof of Funds", description: "Financial" },
    { id: 7, zone: 1, type: "normal", label: "" },
    { id: 8, zone: 1, type: "stop", label: "STOP ZONE 2" },
    { id: 9, zone: 2, type: "entry_pathway", label: "Entry Pathway", description: "Draw Card" },
    { id: 10, zone: 2, type: "entry_pathway", label: "Entry Pathway", description: "Draw Card" },
    { id: 11, zone: 2, type: "entry_pathway", label: "Entry Pathway", description: "Draw Card" },
    { id: 12, zone: 2, type: "stop", label: "STOP ZONE 3" },
    { id: 13, zone: 3, type: "field_selection", label: "Field Tile", description: "Draw Card" },
    { id: 14, zone: 3, type: "field_selection", label: "Field Tile", description: "Draw Card" },
    { id: 15, zone: 3, type: "field_selection", label: "Field Tile", description: "Draw Card" },
    { id: 16, zone: 3, type: "stop", label: "STOP ZONE 4" },
    { id: 17, zone: 4, type: "university", label: "UM", description: "10 Pts" },
    { id: 18, zone: 4, type: "university", label: "UKM", description: "8 Pts" },
    { id: 19, zone: 4, type: "university", label: "UTM", description: "7 Pts" },
    { id: 20, zone: 4, type: "university", label: "UPM", description: "7 Pts" },
    { id: 21, zone: 4, type: "stop", label: "PASSED VISA" },
    { id: 22, zone: 5, type: "visa", label: "Visa Check", description: "Safe/Risk" },
    { id: 23, zone: 5, type: "normal", label: "" },
    { id: 24, zone: 5, type: "normal", label: "" },
    { id: 25, zone: 6, type: "lifestyle", label: "Lifestyle", description: "Draw Card" },
    { id: 26, zone: 6, type: "lifestyle", label: "Lifestyle", description: "Draw Card" },
    { id: 27, zone: 6, type: "lifestyle", label: "Lifestyle", description: "Draw Card" },
    { id: 28, zone: 6, type: "lifestyle", label: "Lifestyle", description: "Draw Card" },
    { id: 29, zone: 6, type: "normal", label: "Zone 6 Wait" },
    { id: 30, zone: 7, type: "finish", label: "ORIENTATION" },
  ];

  const DECKS = {
    entry: [
      { title: "Chemistry Practical", msg: "Your titration accuracy impressed the examiner.", reward: { points: 2, badges: 1 } },
      { title: "Predicted-Grade Redemption", msg: "You scored higher than expected.", reward: { points: 3, badges: 1 }, penalty: { tokens: 2 } },
      { title: "English Composition Comeback", msg: "You achieved an A in the final paper.", reward: { points: 2, badges: 1 } },
      { title: "Mathematics Mishap", msg: "You miscopied an equation but still earned an A.", reward: { tokens: 2, badges: 1 } },
      { title: "ICT Upload Fiasco", msg: "You forgot your candidate number but rescued your grade.", reward: { points: 1, badges: 1 }, penalty: { tokens: 2 } },
      { title: "Global Perspectives Masterpiece", msg: "Your project integrated climate policy seamlessly.", reward: { points: 3, badges: 1 } },
      { title: "Sejarah Redemption", msg: "You memorised 20 topics and only 5 came out.", reward: { points: 2, badges: 1 } },
      { title: "English Paper Flourish", msg: "Your essay was used as a sample in assembly.", reward: { points: 3, badges: 1 } },
      { title: "Science Practical Slip", msg: "You measured 5ml instead of 10ml.", penalty: { points: 1, tokens: 1 }, reward: { badges: 1 } },
      { title: "Trial Paper Turmoil", msg: "Trial results dropped but pushed you to study harder.", reward: { points: 2, badges: 1 }, penalty: { tokens: 1 } },
    ],
    field: {
      ICT: [
        { title: "Code That Wouldn't Compile", msg: "Missing semicolon in C++.", penalty: { points: 1, tokens: 2 } },
        { title: "Database Design Glory", msg: "ERD and SQL were flawless.", reward: { points: 3 }, penalty: { tokens: 1 } },
        { title: "Cybersecurity Slip-Up", msg: "Password was admin123.", penalty: { points: 2, tokens: 1 } },
        { title: "UI/UX Masterpiece", msg: "Clean design and accessibility.", reward: { points: 3 } },
        { title: "Group Project Gambit", msg: "Did 80% of work while team argued.", reward: { points: 3 }, penalty: { tokens: 2 } },
        { title: "Network Configuration Conquest", msg: "Connected 5 routers in one attempt.", reward: { points: 3 }, penalty: { tokens: 1 } },
      ],
      LAW: [
        { title: "Moot Court Marathon", msg: "Argued confidently before judges.", reward: { points: 3 }, penalty: { tokens: 1 } },
        { title: "Citation Confusion", msg: "APA instead of OSCOLA.", penalty: { points: 1, tokens: 1 } },
        { title: "Ethics Approval Odyssey", msg: "Delayed awaiting clearance.", reward: { points: 2 }, penalty: { tokens: 2 } },
        { title: "Research Proposal Panic", msg: "Rejected for weak methodology.", penalty: { points: 2, tokens: 1 } },
        { title: "Policy Debate Triumph", msg: "Argued effectively for environmental justice.", reward: { points: 3 }, penalty: { tokens: 1 } },
        { title: "Constitutional Court Visit", msg: "Witnessed live hearing and wrote reflection.", reward: { points: 3 }, penalty: { tokens: 1 } },
      ],
      BUSINESS: [
        { title: "Audit Adjustment", msg: "Discovered misstatement in inventory.", reward: { points: 3 }, penalty: { tokens: 1 } },
        { title: "Entrepreneurship Pitch", msg: "Financial forecast was unrealistic.", reward: { points: 2 }, penalty: { tokens: 1 } },
        { title: "Taxation Trap", msg: "Wrong assessment year.", penalty: { points: 2, tokens: 1 } },
        { title: "Financial Reporting Victory", msg: "Mastered IFRS 15 consolidated statements.", reward: { points: 3 }, penalty: { tokens: 1 } },
        { title: "Cost Accounting Confusion", msg: "Misclassified overheads in budget.", penalty: { points: 1, tokens: 1 } },
        { title: "Ethics Examination", msg: "Refused to manipulate data in simulation.", reward: { points: 2 }, penalty: { tokens: 1 } },
      ]
    },
    lifestyle: [
      { title: "Volunteer Weekend", msg: "Charity clean-up.", reward: { communityPoints: 2 }, task: "Mime sweeping for 5s" },
      { title: "Health Awareness Day", msg: "Campus wellness run.", reward: { communityPoints: 3 }, penalty: { tokens: 1 }, task: "5 jumping jacks" },
      { title: "Roommate Lifesaver", msg: "Helped roommate finish assignment.", reward: { tokens: 1 }, task: "Thumbs up to another player" },
      { title: "TikTok Viral Moment", msg: "Cultural night dance went viral.", reward: { communityPoints: 3, tokens: 1 }, task: "3s dance move" },
      { title: "Lost Wallet", msg: "Misplaced wallet at café.", penalty: { tokens: 2 }, task: "Search your pockets" },
      { title: "Career Talk Session", msg: "Made new professional contacts.", reward: { communityPoints: 2 }, task: "Say 'I'm ready for success!'" },
      { title: "Student Ambassador", msg: "Represented university at fair.", reward: { communityPoints: 2 }, task: "10-second 'hello wave'" },
      { title: "Study Buddy Session", msg: "Studied together before finals.", reward: { tokens: 2 }, task: "High-five another player" },
      { title: "Sports Carnival", msg: "Joined faculty team.", reward: { communityPoints: 1, tokens: 1 }, task: "Pretend to kick a ball" },
      { title: "Group Project Dilemma", msg: "Teammate didn't show up!", task: "Point to player and say 'Can I count on you?'", choice: ["Redo Project (Skip Turn)", "Pay 1 Token to Fix"] },
      { title: "Club Overload", msg: "Joined too many clubs!", task: "Juggle invisible balls", choice: ["Drop Club (-1 CP)", "Pay 1 Token to Maintain"] },
      { title: "Internship Offer", msg: "Part-time offer during finals.", task: "Type fast for 5s", choice: ["Take Internship (Skip Turn, +3 Tokens)", "Decline"] },
      { title: "Peer Mentoring", msg: "Helped a junior.", reward: { communityPoints: 1, points: 1 }, task: "Pat on the shoulder" },
      { title: "Study Burnout", msg: "Mentally exhausted.", task: "Stretch and deep breath", choice: ["Rest (Skip Turn, +1 CP)", "Push Through"] },
      { title: "Missed Lecture", msg: "Overslept after gaming.", task: "Yawn dramatically", choice: ["Roll 5+ to Repend", "Lose 1 Point"] },
      { title: "Homesick", msg: "Miss your family.", task: "Hug yourself for 3s", choice: ["Self-care (+1 CP)", "Skip (-1 Token)"] },
      { title: "Campus Wi-Fi Crash", msg: "Couldn't submit quiz.", penalty: { tokens: 1 }, task: "Fix router", skipTurn: true },
      { title: "Caught in the Rain", msg: "Forgot umbrella.", penalty: { tokens: 1 }, task: "Shield yourself" },
      { title: "Instant Noodle Chef", msg: "Cooked for the dorm.", reward: { communityPoints: 2 }, task: "Stir noodles dramatically" },
    ]
  };

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join-room", ({ roomId, playerName }) => {
      socket.join(roomId);
      
      if (!rooms.has(roomId)) {
        rooms.set(roomId, {
          id: roomId,
          players: [],
          gameState: "lobby",
          turnIndex: 0,
          logs: ["Lobby created."]
        });
      }

      const room = rooms.get(roomId);
      const existingPlayer = room.players.find(p => p.id === socket.id);
      if (!existingPlayer && room.players.length < 6 && room.gameState === "lobby") {
        room.players.push({
          id: socket.id,
          name: playerName,
          position: 0,
          tokens: 5,
          points: 0,
          badges: 0,
          communityPoints: 0,
          visaToken: false,
          field: null,
          universityOffer: "None",
          requirements: {
            academic: false,
            english: false,
            field: false,
            universityOffer: false,
            visa: false
          },
          color: ["#FF6B6B", "#4ECDC4", "#FFE66D", "#1A535C", "#A29BFE", "#FAB1A0"][room.players.length],
          isWaitingForAction: false,
          pendingAction: null,
          skipNextTurn: false
        });
        room.logs.push(`${playerName} joined the race!`);
      }

      io.to(roomId).emit("room-update", room);
    });

    socket.on("start-game", (roomId) => {
      const room = rooms.get(roomId);
      if (room && room.players.length >= 2) {
        room.gameState = "playing";
        room.logs.push("The race has started!");
        io.to(roomId).emit("room-update", room);
      }
    });

    socket.on("roll-dice", (roomId) => {
      const room = rooms.get(roomId);
      if (!room || room.gameState !== "playing") return;

      const currentPlayer = room.players[room.turnIndex];
      if (currentPlayer.id !== socket.id || currentPlayer.isWaitingForAction) return;

      if (currentPlayer.skipNextTurn) {
        currentPlayer.skipNextTurn = false;
        room.logs.push(`${currentPlayer.name} skips this turn.`);
        room.turnIndex = (room.turnIndex + 1) % room.players.length;
        io.to(roomId).emit("room-update", room);
        return;
      }

      const roll = Math.floor(Math.random() * 6) + 1;
      let newPos = currentPlayer.position + roll;

      // Zone Stop Logic
      const nextStop = TILE_DATA.find(t => t.type === "stop" && t.id > currentPlayer.position && t.id <= newPos);
      
      if (nextStop) {
        newPos = nextStop.id;
        room.logs.push(`${currentPlayer.name} rolled a ${roll} and stopped at ${nextStop.label}.`);
      } else {
        room.logs.push(`${currentPlayer.name} rolled a ${roll}.`);
      }

      currentPlayer.position = Math.min(newPos, BOARD_SIZE - 1);
      handleTileAction(room, currentPlayer);
      io.to(roomId).emit("room-update", room);
    });

    function handleTileAction(room, player) {
      const tile = TILE_DATA[player.position];
      
      switch (tile.type) {
        case "english_test":
          if (!player.requirements.english) {
            player.isWaitingForAction = true;
            player.pendingAction = {
              type: "english_test",
              message: "English Test: Roll 4+ to pass. Cost: 1 Token for retake."
            };
          }
          break;
        case "doc_verification":
          player.requirements.academic = true;
          room.logs.push(`${player.name} completed Document Verification.`);
          break;
        case "proof_funds":
          player.requirements.visa = true; // Simplified: part of eligibility
          room.logs.push(`${player.name} completed Proof of Funds.`);
          break;
        case "stop":
          handleStopTile(room, player, tile);
          break;
        case "entry_pathway":
          drawCard(room, player, "entry");
          break;
        case "field_selection":
          if (!player.field) {
            player.isWaitingForAction = true;
            player.pendingAction = {
              type: "choose_field",
              message: "Choose your Field of Study:",
              options: ["ICT", "LAW", "BUSINESS"]
            };
          } else {
            drawCard(room, player, "field");
          }
          break;
        case "university":
          handleUniversityTile(room, player, tile);
          break;
        case "visa":
          if (!player.visaToken) {
            player.isWaitingForAction = true;
            player.pendingAction = {
              type: "visa_check",
              message: "Visa Check: Choose your route.",
              options: ["Safe Route (3 Tokens)", "Risk Route (Roll 4+)"]
            };
          }
          break;
        case "lifestyle":
          drawCard(room, player, "lifestyle");
          break;
        case "finish":
          if (Object.values(player.requirements).every(v => v === true)) {
            room.gameState = "finished";
            room.logs.push(`${player.name} reached Orientation Week!`);
          } else {
            room.logs.push(`${player.name} reached the end but requirements are incomplete!`);
          }
          break;
      }
    }

    function handleStopTile(room, player, tile) {
      if (tile.label === "STOP ZONE 2") {
        if (player.requirements.english && player.requirements.academic) {
          room.logs.push(`${player.name} is eligible to enter Zone 2.`);
        } else {
          room.logs.push(`${player.name} must complete Zone 1 requirements first.`);
          player.position = 8;
        }
      } else if (tile.label === "STOP ZONE 3") {
        if (player.badges >= 2) {
          room.logs.push(`${player.name} earned 2 badges and enters Zone 3.`);
        } else {
          room.logs.push(`${player.name} needs 2 badges to leave Zone 2.`);
          player.position = 12;
        }
      } else if (tile.label === "STOP ZONE 4") {
        if (player.points >= 4) {
          player.requirements.field = true;
          room.logs.push(`${player.name} earned 4 field points and enters Zone 4.`);
        } else {
          room.logs.push(`${player.name} needs 4 field points to leave Zone 3.`);
          player.position = 16;
        }
      }
    }

    function drawCard(room, player, type) {
      let card;
      if (type === "entry") {
        card = DECKS.entry[Math.floor(Math.random() * DECKS.entry.length)];
      } else if (type === "field") {
        const fieldDeck = DECKS.field[player.field] || DECKS.field.ICT;
        card = fieldDeck[Math.floor(Math.random() * fieldDeck.length)];
      } else if (type === "lifestyle") {
        card = DECKS.lifestyle[Math.floor(Math.random() * DECKS.lifestyle.length)];
      }

      if (card) {
        player.isWaitingForAction = true;
        player.pendingAction = {
          type: "card_draw",
          message: `${card.title}: ${card.msg}${card.task ? `\nTask: ${card.task}` : ""}`,
          card: card,
          options: card.choice
        };
      }
    }

    function handleUniversityTile(room, player, tile) {
      const reqs = { "UM": 10, "UKM": 8, "UTM": 7, "UPM": 7 };
      const required = reqs[tile.label];
      if (player.points >= required) {
        player.universityOffer = "Firm";
        player.requirements.universityOffer = true;
        room.logs.push(`${player.name} received a Firm Offer from ${tile.label}!`);
      } else if (player.points === required - 1) {
        player.universityOffer = "Conditional";
        room.logs.push(`${player.name} received a Conditional Offer from ${tile.label}.`);
      } else {
        room.logs.push(`${player.name} was rejected by ${tile.label}.`);
      }
    }

    socket.on("resolve-action", ({ roomId, choice }) => {
      const room = rooms.get(roomId);
      if (!room) return;
      const player = room.players.find(p => p.id === socket.id);
      if (!player || !player.pendingAction) return;

      const action = player.pendingAction;
      player.isWaitingForAction = false;
      player.pendingAction = null;

      if (action.type === "english_test") {
        const roll = Math.floor(Math.random() * 6) + 1;
        if (roll >= 4) {
          player.requirements.english = true;
          room.logs.push(`${player.name} passed the English Test with a ${roll}!`);
        } else {
          player.tokens = Math.max(0, player.tokens - 1);
          room.logs.push(`${player.name} failed the English Test with a ${roll}. Lost 1 token.`);
        }
      } else if (action.type === "choose_field") {
        player.field = choice;
        room.logs.push(`${player.name} chose ${choice} as their field.`);
      } else if (action.type === "visa_check") {
        if (choice === "Safe Route (3 Tokens)") {
          if (player.tokens >= 3) {
            player.tokens -= 3;
            player.visaToken = true;
            player.requirements.visa = true;
            room.logs.push(`${player.name} secured a Visa via Safe Route.`);
          } else {
            room.logs.push(`${player.name} didn't have enough tokens for Safe Route!`);
          }
        } else {
          const roll = Math.floor(Math.random() * 6) + 1;
          if (roll >= 4) {
            player.visaToken = true;
            player.requirements.visa = true;
            room.logs.push(`${player.name} secured a Visa via Risk Route (Roll: ${roll}).`);
          } else {
            player.skipNextTurn = true;
            room.logs.push(`${player.name} failed Visa Risk Route (Roll: ${roll}). Delayed 1 turn.`);
          }
        }
      } else if (action.type === "card_draw") {
        const card = action.card;
        
        // Handle Choices
        if (card.choice) {
          if (card.title === "Group Project Dilemma") {
            if (choice === "Redo Project (Skip Turn)") player.skipNextTurn = true;
            else player.tokens = Math.max(0, player.tokens - 1);
          } else if (card.title === "Club Overload") {
            if (choice === "Drop Club (-1 CP)") player.communityPoints = Math.max(0, player.communityPoints - 1);
            else player.tokens = Math.max(0, player.tokens - 1);
          } else if (card.title === "Internship Offer") {
            if (choice === "Take Internship (Skip Turn, +3 Tokens)") {
              player.skipNextTurn = true;
              player.tokens += 3;
            }
          } else if (card.title === "Study Burnout") {
            if (choice === "Rest (Skip Turn, +1 CP)") {
              player.skipNextTurn = true;
              player.communityPoints += 1;
            }
          } else if (card.title === "Missed Lecture") {
            if (choice === "Roll 5+ to Repend") {
              const roll = Math.floor(Math.random() * 6) + 1;
              if (roll < 5) player.points = Math.max(0, player.points - 1);
              room.logs.push(`${player.name} rolled a ${roll} for Missed Lecture.`);
            } else {
              player.points = Math.max(0, player.points - 1);
            }
          } else if (card.title === "Homesick") {
            if (choice === "Self-care (+1 CP)") player.communityPoints += 1;
            else player.tokens = Math.max(0, player.tokens - 1);
          }
        }

        // Apply standard rewards/penalties
        if (card.reward) {
          if (card.reward.points) player.points += card.reward.points;
          if (card.reward.badges) player.badges += card.reward.badges;
          if (card.reward.tokens) player.tokens += card.reward.tokens;
          if (card.reward.communityPoints) player.communityPoints += card.reward.communityPoints;
        }
        if (card.penalty) {
          if (card.penalty.points) player.points = Math.max(0, player.points - card.penalty.points);
          if (card.penalty.tokens) player.tokens = Math.max(0, player.tokens - card.penalty.tokens);
        }
        if (card.skipTurn) player.skipNextTurn = true;

        room.logs.push(`${player.name} resolved ${card.title}.`);
      }

      room.turnIndex = (room.turnIndex + 1) % room.players.length;
      io.to(roomId).emit("room-update", room);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
      // Optional: Handle player removal or idle state
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
