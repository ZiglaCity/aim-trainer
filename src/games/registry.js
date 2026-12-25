import Precision from './Precision';
import Flick from './Flick';
import Tracking from './Tracking';
import ClickSpeed from './ClickSpeed';
import Reaction from './Reaction';
import Skeet from './Skeet';
import Sequence from './Sequence';
import { num } from '../lib/format';

const seconds = (...values) => values.map((v) => ({ value: v, label: `${v}s` }));
const SIZE_LABELS = { large: 'Large', medium: 'Medium', small: 'Small', tiny: 'Tiny' };
const sizes = (...keys) => keys.map((k) => ({ value: k, label: SIZE_LABELS[k] }));

export const CATEGORIES = [
    { id: 'aim', title: 'Aim', blurb: 'Precision, flicks and smooth control.' },
    { id: 'speed', title: 'Speed & reflexes', blurb: 'Raw clicking speed and reaction time.' },
    { id: 'arcade', title: 'Arcade', blurb: 'Score-chasing drills with a twist.' },
];

export const GAMES = [
    {
        id: 'precision',
        title: 'Precision',
        category: 'aim',
        icon: 'precision',
        tagline: 'Hit targets before they shrink away.',
        how: [
            'Targets pop up and shrink over their lifetime. Click them before they vanish.',
            'Smaller target sizes are worth more points. Missed clicks cost 5 points.',
            'Chain hits for a combo multiplier: ×1.5 at 5, ×2 at 10, ×3 at 25. Misses and expired targets reset it.',
            'An accuracy bonus is added at the end, worth up to +50%.',
        ],
        options: [
            { key: 'duration', label: 'Duration', default: 30, choices: seconds(30, 60, 90) },
            { key: 'size', label: 'Target size', default: 'medium', choices: sizes('large', 'medium', 'small', 'tiny') },
            {
                key: 'pace',
                label: 'Pace',
                default: 'normal',
                choices: [
                    { value: 'relaxed', label: 'Relaxed' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'intense', label: 'Intense' },
                ],
            },
        ],
        countdown: true,
        better: 'higher',
        metric: 'Score',
        format: num,
        component: Precision,
    },
    {
        id: 'flick',
        title: 'Flick',
        category: 'aim',
        icon: 'flick',
        tagline: 'Snap between targets as fast as you can.',
        how: [
            'A fixed number of targets stays on screen. Every hit respawns one somewhere else.',
            'Hit as many as you can before the timer runs out.',
            'Misses don’t cost points, but they show up in your accuracy.',
        ],
        options: [
            { key: 'duration', label: 'Duration', default: 30, choices: seconds(30, 60) },
            {
                key: 'targets',
                label: 'Targets on screen',
                default: 3,
                choices: [1, 3, 5].map((v) => ({ value: v, label: String(v), summary: `${v} on screen` })),
            },
            { key: 'size', label: 'Target size', default: 'medium', choices: sizes('large', 'medium', 'small') },
        ],
        countdown: true,
        better: 'higher',
        metric: 'Hits',
        format: num,
        component: Flick,
    },
    {
        id: 'tracking',
        title: 'Tracking',
        category: 'aim',
        icon: 'tracking',
        tagline: 'Keep your cursor locked on a moving target.',
        how: [
            'The target drifts and changes direction without warning.',
            'Keep your cursor inside it. No clicking needed.',
            'Your score is the share of the round you spent on target.',
        ],
        options: [
            { key: 'duration', label: 'Duration', default: 30, choices: seconds(15, 30, 60) },
            {
                key: 'speed',
                label: 'Speed',
                default: 'normal',
                choices: [
                    { value: 'slow', label: 'Slow' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'fast', label: 'Fast' },
                ],
            },
            { key: 'size', label: 'Target size', default: 'medium', choices: sizes('large', 'medium', 'small') },
        ],
        countdown: true,
        better: 'higher',
        metric: 'Time on target',
        format: (v) => `${v.toFixed(1)}%`,
        component: Tracking,
    },
    {
        id: 'clicks',
        title: 'Click Speed',
        category: 'speed',
        icon: 'clicks',
        tagline: 'How many clicks per second can you manage?',
        how: [
            'Click the pad as fast as you can.',
            'The timer starts on your first click, and that click counts.',
            'Your result is clicks per second (CPS), with a rank.',
        ],
        options: [
            {
                key: 'duration',
                label: 'Duration',
                default: 5,
                choices: [
                    { value: 1, label: '1s' },
                    { value: 5, label: '5s' },
                    { value: 10, label: '10s' },
                    { value: 30, label: '30s' },
                    { value: 60, label: '60s' },
                ],
            },
        ],
        countdown: false,
        better: 'higher',
        metric: 'Clicks per second',
        format: (v) => v.toFixed(2),
        component: ClickSpeed,
    },
    {
        id: 'reaction',
        title: 'Reaction Time',
        category: 'speed',
        icon: 'reaction',
        tagline: 'Click the instant the screen turns green.',
        how: [
            'Wait for the screen to turn green, then click as fast as you can.',
            'Clicking early is a false start, and that round is replayed.',
            'Your result is your average across all rounds. Lower is better.',
        ],
        options: [
            {
                key: 'rounds',
                label: 'Rounds',
                default: 5,
                choices: [3, 5, 10].map((v) => ({ value: v, label: String(v), summary: `${v} rounds` })),
            },
        ],
        countdown: false,
        better: 'lower',
        metric: 'Average reaction',
        format: (v) => `${Math.round(v)} ms`,
        component: Reaction,
    },
    {
        id: 'skeet',
        title: 'Skeet',
        category: 'arcade',
        icon: 'skeet',
        tagline: 'Shoot flying discs. Don’t touch the mines.',
        how: [
            'Clay discs are launched in arcs from below. Shoot them before they fall back down.',
            'Gold discs are smaller and worth 3×. Every 5-hit streak raises your multiplier, up to ×4.',
            'Avoid the spiked mines. Hitting one, or letting a disc escape, costs a life.',
            'You have 3 lives, and the launches get faster the longer you survive.',
        ],
        options: [
            {
                key: 'difficulty',
                label: 'Difficulty',
                default: 'standard',
                choices: [
                    { value: 'casual', label: 'Casual' },
                    { value: 'standard', label: 'Standard' },
                    { value: 'expert', label: 'Expert' },
                ],
            },
        ],
        countdown: true,
        better: 'higher',
        metric: 'Score',
        format: num,
        component: Skeet,
    },
    {
        id: 'sequence',
        title: 'Number Rush',
        category: 'arcade',
        icon: 'sequence',
        tagline: 'Click the numbers in order, fast.',
        how: [
            'Numbered targets are scattered across the arena.',
            'Click them in order, starting from 1.',
            'Each wrong number adds a 1-second penalty. Lower time is better.',
        ],
        options: [
            {
                key: 'count',
                label: 'Targets',
                default: 15,
                choices: [10, 15, 25].map((v) => ({ value: v, label: String(v), summary: `${v} targets` })),
            },
            { key: 'size', label: 'Target size', default: 'medium', choices: sizes('large', 'medium', 'small') },
        ],
        countdown: true,
        better: 'lower',
        metric: 'Time',
        format: (v) => `${(v / 1000).toFixed(2)}s`,
        component: Sequence,
    },
];

export const GAMES_BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g]));

export function describeConfig(game, config) {
    return game.options
        .map((o) => {
            const choice = o.choices.find((c) => c.value === config[o.key]);
            return choice && (choice.summary ?? choice.label);
        })
        .filter(Boolean)
        .join(' · ');
}
