import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, Reorder, useDragControls } from 'framer-motion';
import { Play, ArrowLeft, Share2, GripVertical, Shuffle, Pencil, Check, X } from 'lucide-react';
import PropTypes from 'prop-types';
import logo from '../assets/logo.jpeg';
import pkg from '../../package.json';
import QRCodeModal from './QRCodeModal';
import { loadSavedPlayers, rememberPlayers, forgetPlayer, normalizeName } from '../lib/savedPlayers';

// Single name row: the grip handle on the right drags it to change the playing order.
function PlayerRow({ player, index, inputRef, onChange, onKeyDown }) {
    const dragControls = useDragControls();

    return (
        <Reorder.Item
            as="div"
            value={player}
            dragListener={false}
            dragControls={dragControls}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0, transition: { delay: index * 0.05 } }}
            whileDrag={{ scale: 1.03 }}
            className="relative flex items-center gap-2"
        >
            <span className="w-6 text-center text-sm font-bold text-emerald-400/80 tabular-nums select-none">
                {index + 1}
            </span>
            <input
                ref={inputRef}
                type="text"
                placeholder={`Giocatore ${index + 1}`}
                value={player.name}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={onKeyDown}
                className="flex-1 min-w-0 bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-medium placeholder:text-neutral-600"
            />
            <button
                type="button"
                tabIndex={-1}
                onPointerDown={(e) => dragControls.start(e)}
                style={{ touchAction: 'none' }}
                className="p-2 -mr-2 text-white/30 hover:text-white/70 cursor-grab active:cursor-grabbing"
                title="Trascina per riordinare"
            >
                <GripVertical className="w-5 h-5" />
            </button>
        </Reorder.Item>
    );
}

PlayerRow.propTypes = {
    player: PropTypes.object.isRequired,
    index: PropTypes.number.isRequired,
    inputRef: PropTypes.func.isRequired,
    onChange: PropTypes.func.isRequired,
    onKeyDown: PropTypes.func.isRequired
};

export default function SetupScreen({ onStartGame }) {
    const [step, setStep] = useState(1);
    const [numPlayers, setNumPlayers] = useState(null);
    const [customNum, setCustomNum] = useState(''); // New state for custom input
    const [players, setPlayers] = useState([]);
    const [showQR, setShowQR] = useState(false);
    const [savedNames, setSavedNames] = useState(loadSavedPlayers);
    const [editingSaved, setEditingSaved] = useState(false);
    const inputRefs = useRef([]);

    // Initialize players array when numPlayers is selected
    useEffect(() => {
        if (numPlayers) {
            setPlayers(Array.from({ length: numPlayers }, (_, i) => ({
                id: i + 1,
                name: '',
                score: 0,
                history: [],
                manualWinner: false
            })));
        }
    }, [numPlayers]);

    // Auto-focus logic: skipped when there are saved names to pick from,
    // so the keyboard doesn't cover them on mobile
    useEffect(() => {
        if (step === 2 && savedNames.length === 0 && inputRefs.current[0]) {
            inputRefs.current[0].focus();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [step]);

    const handlePlayerNameChange = (index, name) => {
        setPlayers(prev => prev.map((p, i) => (i === index ? { ...p, name } : p)));
    };

    const usedNames = new Set(players.map(p => normalizeName(p.name)).filter(Boolean));
    const hasEmptySlot = players.some(p => !p.name.trim());

    // Tap on a saved name: fills the first empty slot, or frees the slot if already used
    const handleToggleSavedName = (name) => {
        const key = normalizeName(name);
        const usedIndex = players.findIndex(p => normalizeName(p.name) === key);
        if (usedIndex !== -1) {
            handlePlayerNameChange(usedIndex, '');
            return;
        }
        const emptyIndex = players.findIndex(p => !p.name.trim());
        if (emptyIndex !== -1) handlePlayerNameChange(emptyIndex, name);
    };

    const handleForgetName = (name) => {
        const next = forgetPlayer(name);
        setSavedNames(next);
        if (next.length === 0) setEditingSaved(false);
    };

    const handleShuffle = () => {
        setPlayers(prev => {
            const shuffled = [...prev];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            return shuffled;
        });
    };

    const handleKeyDown = (e, index) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (index < numPlayers - 1) {
                inputRefs.current[index + 1]?.focus();
            } else {
                handleStartGame();
            }
        }
    };

    const handleStartGame = () => {
        rememberPlayers(players.map(p => p.name));
        // Validation: Ensure all names are filled (or provide defaults)
        const initializedPlayers = players.map((p, i) => ({
            ...p,
            name: p.name.trim() || `Giocatore ${i + 1}`
        }));
        onStartGame(initializedPlayers);
    };

    const handleCustomNumSubmit = (e) => {
        e.preventDefault();
        const val = parseInt(customNum);
        if (val > 0) {
            setNumPlayers(val);
            setStep(2);
        }
    };

    return (
        <div className="min-h-screen bg-neutral-900 text-white flex flex-col items-center justify-center p-6 relative">
            {/* Share Button */}
            <button
                onClick={() => setShowQR(true)}
                className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors z-10"
                title="Condividi"
            >
                <Share2 className="w-5 h-5 text-violet-400" />
            </button>
            {/* Version Footer */}
            <div className="absolute bottom-2 right-2 text-neutral-600 text-[10px] font-mono select-none">
                v{pkg.version}
            </div>

            <AnimatePresence mode="wait">
                {step === 1 ? (
                    <motion.div
                        key="step1"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="w-full max-w-md space-y-8"
                    >
                        <div className="text-center space-y-4">
                            <div className="mx-auto w-40 h-40 rounded-full overflow-hidden shadow-2xl border-4 border-emerald-500/20">
                                <img src={logo} alt="Karambola Logo" className="w-full h-full object-cover" />
                            </div>
                            <h1 className="text-4xl font-bold">Quanti giocatori?</h1>
                            <p className="text-white/60 text-lg">Seleziona il numero di partecipanti</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {[2, 3, 4, 5, 6, 7].map((num) => (
                                <button
                                    key={num}
                                    onClick={() => { setNumPlayers(num); setStep(2); }}
                                    className="p-4 bg-neutral-800 hover:bg-neutral-700 rounded-2xl text-2xl font-bold transition-all hover:scale-105 hover:shadow-emerald-500/20 hover:ring-2 hover:ring-emerald-500/50"
                                >
                                    {num}
                                </button>
                            ))}
                        </div>

                        {/* Custom Number Input */}
                        <form onSubmit={handleCustomNumSubmit} className="mt-4 flex gap-2">
                            <input
                                type="number"
                                placeholder="Altro..."
                                value={customNum}
                                onChange={(e) => setCustomNum(e.target.value)}
                                min="1"
                                className="flex-1 bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-center focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-medium placeholder:text-neutral-600"
                            />
                            <button
                                type="submit"
                                disabled={!customNum}
                                className="aspect-square bg-neutral-700 hover:bg-emerald-600 disabled:opacity-50 disabled:hover:bg-neutral-700 rounded-xl flex items-center justify-center transition-colors w-12"
                            >
                                <Play className="w-5 h-5 fill-current" />
                            </button>
                        </form>
                    </motion.div>
                ) : (
                    <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="w-full max-w-md space-y-6 relative"
                    >
                        <button
                            onClick={() => setStep(1)}
                            className="absolute left-0 top-0 p-2 text-white/50 hover:text-white transition-colors hover:bg-white/10 rounded-full"
                        >
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                        <div className="text-center space-y-4">
                            <div className="mx-auto w-20 h-20 rounded-full overflow-hidden shadow-lg border-2 border-emerald-500/20">
                                <img src={logo} alt="Karambola Logo" className="w-full h-full object-cover" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold mb-1">Inserisci i nomi</h2>
                                <p className="text-white/60 text-sm">Trascina <GripVertical className="inline w-4 h-4 -mt-0.5" /> per stabilire l&apos;ordine di gioco</p>
                            </div>
                        </div>

                        {savedNames.length > 0 && (
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold uppercase tracking-wider text-white/40">
                                        {editingSaved ? 'Tocca per eliminare' : 'Giocatori salvati'}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setEditingSaved(v => !v)}
                                        className="flex items-center gap-1 text-xs font-medium text-white/40 hover:text-white transition-colors p-1"
                                    >
                                        {editingSaved
                                            ? <><Check className="w-3.5 h-3.5" /> Fine</>
                                            : <><Pencil className="w-3.5 h-3.5" /> Modifica</>}
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
                                    {savedNames.map((name) => {
                                        const isUsed = usedNames.has(normalizeName(name));
                                        if (editingSaved) {
                                            return (
                                                <button
                                                    key={name}
                                                    type="button"
                                                    onClick={() => handleForgetName(name)}
                                                    className="flex items-center gap-1 pl-3 pr-2 py-1.5 rounded-full text-sm font-medium border bg-red-500/10 border-red-500/30 text-red-300 active:scale-95 transition-all"
                                                >
                                                    {name}
                                                    <X className="w-3.5 h-3.5" />
                                                </button>
                                            );
                                        }
                                        return (
                                            <button
                                                key={name}
                                                type="button"
                                                disabled={!isUsed && !hasEmptySlot}
                                                onClick={() => handleToggleSavedName(name)}
                                                className={
                                                    'px-3 py-1.5 rounded-full text-sm font-medium border active:scale-95 transition-all disabled:opacity-30 ' +
                                                    (isUsed
                                                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                                                        : 'bg-neutral-800 border-neutral-700 text-white/80 hover:border-emerald-500/50')
                                                }
                                            >
                                                {name}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <Reorder.Group
                            as="div"
                            axis="y"
                            values={players}
                            onReorder={setPlayers}
                            className="space-y-3"
                        >
                            {players.map((player, index) => (
                                <PlayerRow
                                    key={player.id}
                                    player={player}
                                    index={index}
                                    inputRef={el => inputRefs.current[index] = el}
                                    onChange={(name) => handlePlayerNameChange(index, name)}
                                    onKeyDown={(e) => handleKeyDown(e, index)}
                                />
                            ))}
                        </Reorder.Group>

                        {players.length > 1 && (
                            <button
                                type="button"
                                onClick={handleShuffle}
                                className="mx-auto flex items-center gap-2 text-sm font-medium text-white/50 hover:text-white transition-colors px-3 py-1"
                            >
                                <Shuffle className="w-4 h-4" />
                                Ordine casuale
                            </button>
                        )}

                        <button
                            onClick={handleStartGame}
                            className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 rounded-xl font-bold text-lg shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all active:scale-95"
                        >
                            <Play className="w-5 h-5 fill-current" />
                            Inizia Partita
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
            <QRCodeModal isOpen={showQR} onClose={() => setShowQR(false)} />
        </div>
    );
}

SetupScreen.propTypes = {
    onStartGame: PropTypes.func.isRequired
};
