export interface Player {
  id: string;
  name: string;
  position: number;
  tokens: number;
  points: number;
  badges: number;
  communityPoints: number;
  visaToken: boolean;
  field: string | null;
  universityOffer: "None" | "Conditional" | "Firm";
  requirements: {
    academic: boolean;
    english: boolean;
    field: boolean;
    universityOffer: boolean;
    visa: boolean;
  };
  color: string;
  isWaitingForAction: boolean;
  pendingAction: {
    type: string;
    message: string;
    options?: string[];
    card?: any;
  } | null;
  skipNextTurn: boolean;
}

export interface Room {
  id: string;
  players: Player[];
  gameState: "lobby" | "playing" | "finished";
  turnIndex: number;
  logs: string[];
}

export const BOARD_SIZE = 31;

export type TileType = 
  | "start" 
  | "normal" 
  | "stop" 
  | "event" 
  | "english_test" 
  | "doc_verification" 
  | "proof_funds"
  | "entry_pathway"
  | "field_selection"
  | "university"
  | "visa"
  | "lifestyle"
  | "finish";

export interface Tile {
  id: number;
  type: TileType;
  label: string;
  description?: string;
  zone: number;
}

export const TILE_DATA: Tile[] = [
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
