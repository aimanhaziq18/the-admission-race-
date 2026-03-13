import React, { useState, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trophy, 
  Users, 
  Play, 
  Dice5, 
  GraduationCap, 
  BookOpen, 
  Star, 
  AlertCircle,
  ChevronRight,
  LogOut
} from "lucide-react";
import { cn } from "./lib/utils";
import { Player, Room, TILE_DATA, BOARD_SIZE } from "./types";

const socket: Socket = io();

export default function App() {
  const [playerName, setPlayerName] = useState("");
  const [roomId, setRoomId] = useState("");
  const [room, setRoom] = useState<Room | null>(null);
  const [isJoined, setIsJoined] = useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    socket.on("room-update", (updatedRoom: Room) => {
      setRoom(updatedRoom);
    });

    return () => {
      socket.off("room-update");
    };
  }, []);

  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [room?.logs]);

  const handleJoin = () => {
    if (!playerName || !roomId) return;
    socket.emit("join-room", { roomId, playerName });
    setIsJoined(true);
  };

  const handleStart = () => {
    if (room) socket.emit("start-game", room.id);
  };

  const handleRoll = () => {
    if (room) socket.emit("roll-dice", room.id);
  };

  const handleAction = (choice?: string) => {
    if (room) socket.emit("resolve-action", { roomId: room.id, choice });
  };

  if (!isJoined) {
    return (
      <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-black p-2 rounded-lg">
              <GraduationCap className="text-white w-8 h-8" />
            </div>
            <h1 className="text-3xl font-black tracking-tighter uppercase italic leading-none">The Admission Race<br/><span className="text-sm not-italic font-bold text-zinc-500">Malaysia Edition</span></h1>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Your Name</label>
              <input 
                type="text" 
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter name..."
                className="w-full border-2 border-black p-3 focus:outline-none focus:bg-yellow-50 font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Room ID</label>
              <input 
                type="text" 
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                placeholder="Enter room code..."
                className="w-full border-2 border-black p-3 focus:outline-none focus:bg-yellow-50 font-bold"
              />
            </div>
            <button 
              onClick={handleJoin}
              className="w-full bg-black text-white p-4 font-black uppercase tracking-widest hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2"
            >
              Enter Lobby <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          
          <p className="mt-6 text-xs text-zinc-500 font-medium leading-relaxed">
            Journey from Dream to Degree! Navigate 7 zones, prove your eligibility, and secure your university offer.
          </p>
        </motion.div>
      </div>
    );
  }

  if (!room) return <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center font-black italic text-4xl">LOADING...</div>;

  const currentPlayer = room.players[room.turnIndex];
  const isMyTurn = currentPlayer?.id === socket.id;
  const me = room.players.find(p => p.id === socket.id);

  return (
    <div className="min-h-screen bg-[#E4E3E0] grid grid-cols-1 lg:grid-cols-[1fr_350px] font-sans">
      {/* Game Area */}
      <main className="p-4 lg:p-8 overflow-auto flex flex-col items-center">
        <header className="w-full max-w-5xl flex justify-between items-center mb-8">
          <div className="flex items-center gap-2">
            <div className="bg-black p-1.5 rounded">
              <GraduationCap className="text-white w-5 h-5" />
            </div>
            <h2 className="text-xl font-black uppercase italic tracking-tight">The Admission Race</h2>
          </div>
          
          <div className="flex gap-4">
            {room.gameState === "lobby" && room.players.length >= 2 && (
              <button 
                onClick={handleStart}
                className="bg-emerald-400 border-2 border-black px-6 py-2 font-bold uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all flex items-center gap-2"
              >
                <Play className="w-4 h-4" /> Start Game
              </button>
            )}
            <button 
              onClick={() => window.location.reload()}
              className="bg-white border-2 border-black p-2 hover:bg-zinc-100"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Board */}
        <div className="relative w-full max-w-5xl grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 mb-8">
          {TILE_DATA.map((tile) => (
            <div 
              key={tile.id}
              className={cn(
                "aspect-square border-2 border-black p-1 flex flex-col items-center justify-center relative transition-colors",
                tile.type === "start" && "bg-zinc-900 text-white",
                tile.type === "finish" && "bg-yellow-400",
                tile.type === "stop" && "bg-red-100",
                tile.type === "event" && "bg-blue-50",
                tile.type === "university" && "bg-emerald-50",
                tile.type === "lifestyle" && "bg-purple-50",
                tile.type === "normal" && "bg-white"
              )}
            >
              <span className="text-[8px] font-black absolute top-0.5 left-0.5 opacity-30">Z{tile.zone}</span>
              <span className="text-[9px] font-black text-center leading-tight uppercase px-1">{tile.label}</span>
              {tile.description && <span className="text-[7px] font-bold text-zinc-500 mt-0.5 text-center">{tile.description}</span>}
              
              {/* Pawns */}
              <div className="flex flex-wrap gap-1 justify-center mt-auto mb-1">
                {room.players.filter(p => p.position === tile.id).map(p => (
                  <motion.div 
                    layoutId={`player-${p.id}`}
                    key={p.id}
                    className="w-3 h-3 rounded-full border border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                    style={{ backgroundColor: p.color }}
                    title={p.name}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Controls & Modals */}
        <div className="w-full max-w-5xl bg-white border-2 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative">
          <AnimatePresence mode="wait">
            {isMyTurn && currentPlayer.isWaitingForAction ? (
              <motion.div 
                key="action"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center gap-4 text-center"
              >
                <div className="bg-yellow-100 border-2 border-black p-4 w-full">
                  <h3 className="text-lg font-black uppercase italic mb-2">{currentPlayer.pendingAction?.type.replace('_', ' ')}</h3>
                  <p className="font-bold text-sm">{currentPlayer.pendingAction?.message}</p>
                </div>
                
                <div className="flex gap-4 flex-wrap justify-center">
                  {currentPlayer.pendingAction?.options ? (
                    currentPlayer.pendingAction.options.map(opt => (
                      <button 
                        key={opt}
                        onClick={() => handleAction(opt)}
                        className="bg-black text-white px-6 py-3 font-black uppercase text-xs shadow-[4px_4px_0px_0px_rgba(100,100,100,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
                      >
                        {opt}
                      </button>
                    ))
                  ) : (
                    <button 
                      onClick={() => handleAction()}
                      className="bg-black text-white px-8 py-3 font-black uppercase text-sm shadow-[4px_4px_0px_0px_rgba(100,100,100,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
                    >
                      Continue
                    </button>
                  )}
                </div>
              </motion.div>
            ) : room.gameState === "playing" ? (
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-full border-2 border-black"
                    style={{ backgroundColor: currentPlayer.color }}
                  />
                  <div>
                    <p className="text-xs font-bold uppercase text-zinc-500">Current Turn</p>
                    <p className="text-xl font-black uppercase italic">{currentPlayer.name}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button 
                    disabled={!isMyTurn}
                    onClick={handleRoll}
                    className={cn(
                      "bg-yellow-400 border-2 border-black px-10 py-4 font-black uppercase tracking-widest shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center gap-3",
                      isMyTurn ? "hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none" : "opacity-50 cursor-not-allowed grayscale"
                    )}
                  >
                    <Dice5 className="w-6 h-6" /> Roll Dice
                  </button>
                </div>
              </div>
            ) : room.gameState === "lobby" ? (
              <div className="text-center py-4">
                <p className="text-lg font-bold uppercase italic animate-pulse">Waiting for players to join ({room.players.length}/6)...</p>
              </div>
            ) : (
              <div className="text-center py-4">
                <h3 className="text-2xl font-black uppercase italic text-emerald-600">Game Finished!</h3>
                <p className="font-bold">Check the logs to see who got admitted.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Sidebar: Players & Dashboard */}
      <aside className="border-l-2 border-black bg-white flex flex-col h-screen overflow-hidden">
        {/* My Dashboard */}
        <div className="p-4 bg-zinc-100 border-b-2 border-black">
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-2">
            <Trophy className="w-3 h-3" /> My Dashboard
          </h3>
          <div className="grid grid-cols-5 gap-1">
            {Object.entries(me?.requirements || {}).map(([key, val]) => (
              <div 
                key={key} 
                className={cn(
                  "aspect-square border border-black flex items-center justify-center text-[8px] font-black uppercase text-center p-0.5",
                  val ? "bg-emerald-400" : "bg-white opacity-30"
                )}
                title={key}
              >
                {key[0]}
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between text-[10px] font-black uppercase">
            <span>Tokens: {me?.tokens}</span>
            <span>Points: {me?.points}</span>
          </div>
        </div>

        {/* Players List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-2">
            <Users className="w-3 h-3" /> Applicants
          </h3>
          {room.players.map((p) => (
            <div key={p.id} className="bg-zinc-50 border border-black p-2 relative overflow-hidden">
              <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: p.color }} />
              <div className="flex justify-between items-center mb-1">
                <span className="font-black uppercase text-[10px] truncate max-w-[100px]">{p.name} {p.id === socket.id && "★"}</span>
                <span className="text-[8px] font-bold bg-black text-white px-1 rounded">T{p.position}</span>
              </div>
              <div className="flex gap-2 text-[8px] font-bold text-zinc-500 uppercase">
                <span>Pts: {p.points}</span>
                <span>Tk: {p.tokens}</span>
                <span>Bd: {p.badges}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Logs */}
        <div className="h-[200px] flex flex-col overflow-hidden border-t-2 border-black">
          <div className="p-2 bg-zinc-900 text-white flex items-center gap-2">
            <BookOpen className="w-3 h-3" />
            <h3 className="text-[9px] font-black uppercase tracking-widest">Updates</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1 font-mono text-[10px]">
            {room.logs.slice(-20).map((log, i) => (
              <div key={i} className="flex gap-2">
                <span className="text-zinc-400">»</span>
                <span className="font-medium">{log}</span>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        </div>
      </aside>
    </div>
  );
}
