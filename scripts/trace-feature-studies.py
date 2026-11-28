"""Trace open SVG pencil strokes from the four approved gesture studies.

Run with Python 3 and opencv-contrib-python-headless installed.
"""

from dataclasses import dataclass
import json
import math
from pathlib import Path

import cv2 as cv
import numpy as np


PROJECT = Path(__file__).resolve().parents[1]
WIDTH, HEIGHT = 1152, 768
NEIGHBOURS = ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1))


@dataclass(frozen=True)
class Study:
    source: str
    module: str
    symbol: str
    duration: int
    # Each origin gives a position, when the pen reaches it, and the span it controls.
    origins: tuple[tuple[float, float, float, float], ...]


@dataclass(frozen=True)
class Mark:
    layer: int
    index: int
    role: str
    duration: int
    points: np.ndarray


STUDIES = (
    Study('first-dribble', 'first-dribble', 'firstDribble', 2650, (
        (.47, .13, .04, .18), (.46, .34, .19, .22), (.22, .25, .27, .19),
        (.72, .38, .24, .19), (.86, .58, .43, .24), (.84, .84, .56, .26),
        (.30, .51, .34, .17), (.42, .68, .49, .17), (.16, .88, .64, .26),
    )),
    Study('hang-time', 'hang-time', 'hangTime', 3050, (
        (.14, .83, .02, .26), (.33, .67, .16, .23), (.55, .58, .31, .22),
        (.62, .44, .33, .21), (.47, .40, .39, .20), (.29, .34, .44, .21),
        (.48, .23, .46, .17), (.64, .25, .56, .20), (.73, .09, .71, .23),
        (.92, .07, .77, .17),
    )),
    Study('the-gather', 'the-huddle', 'theGather', 2600, (
        (.23, .36, .03, .25), (.43, .48, .17, .21), (.24, .19, .19, .22),
        (.65, .15, .30, .25), (.61, .35, .31, .18), (.61, .60, .43, .21),
        (.44, .68, .52, .20), (.18, .89, .65, .25), (.83, .80, .65, .24),
    )),
    Study('full-court', 'full-court', 'fullCourt', 3100, (
        (.68, .56, .00, .13), (.82, .46, .12, .20), (.83, .36, .14, .20),
        (.63, .15, .21, .17), (.56, .29, .28, .24), (.43, .13, .29, .20),
        (.56, .42, .34, .17), (.57, .53, .43, .18), (.37, .54, .47, .21),
        (.30, .69, .53, .22), (.16, .87, .69, .26),
    )),
)


def pencil_values(study):
    filename = PROJECT / 'feature-concept-studies' / f'{study.source}-gesture.png'
    image = cv.imread(str(filename), cv.IMREAD_GRAYSCALE)
    if image is None:
        raise FileNotFoundError(filename)
    if image.shape[1] * HEIGHT != image.shape[0] * WIDTH:
        raise ValueError(f'{filename.name} needs a 3:2 canvas')
    gray = cv.resize(image, (WIDTH, HEIGHT), interpolation=cv.INTER_AREA)
    return cv.GaussianBlur(255 - gray, (3, 3), .45)


def coordinates(points):
    return ' '.join(f'{x:g} {y:g}' for x, y in points)


def stroke_path(stroke):
    # Brush out the pixel staircase while keeping the corners of the gesture intact.
    reduced = stroke.astype(np.float32)
    reduced[1:-1] = (stroke[:-2] + 2 * stroke[1:-1] + stroke[2:]) / 4
    points = cv.approxPolyDP(reduced, .57, False).reshape(-1, 2)
    if len(points) < 2:
        return ''
    return f'M{coordinates(points[:1])}l{coordinates(np.diff(points, axis=0))}'


def connected_strokes(skeleton):
    locations = {(int(x), int(y)) for y, x in zip(*np.nonzero(skeleton))}
    network = {}
    for x, y in sorted(locations):
        network[x, y] = [
            (x + dx, y + dy)
            for dx, dy in NEIGHBOURS
            if (x + dx, y + dy) in locations
            and not (dx and dy and ((x + dx, y) in locations or (x, y + dy) in locations))
        ]

    visited = set()
    starts = sorted(network, key=lambda point: (len(network[point]) != 1, point[1], point[0]))
    for start in starts:
        for following in network[start]:
            if (start, following) in visited:
                continue

            stroke = [start, following]
            visited.update(((start, following), (following, start)))
            while True:
                x, y = stroke[-1]
                choices = [point for point in network[x, y] if ((x, y), point) not in visited]
                if not choices:
                    break
                behind = stroke[max(0, len(stroke) - 7)]
                dx, dy = x - behind[0], y - behind[1]
                forward = max(choices, key=lambda point: (
                    (point[0] - x) * dx + (point[1] - y) * dy
                ) / math.hypot(point[0] - x, point[1] - y))
                if len(choices) > 1 and (forward[0] - x) * dx + (forward[1] - y) * dy < 0:
                    break
                visited.update((((x, y), forward), (forward, (x, y))))
                stroke.append(forward)
                if len(stroke) >= 160:
                    break
            yield np.asarray(stroke, dtype=np.int32)


def pencil_position(study, x, y):
    weights = []
    for origin_x, origin_y, time, span in study.origins:
        distance = ((x / WIDTH - origin_x) ** 2 + (y / HEIGHT - origin_y) ** 2) / span ** 2
        weights.append((math.exp(-distance * 3), time))
    return sum(weight * time for weight, time in weights) / sum(weight for weight, _ in weights)


def close_pencil_gaps(ink, area):
    _, labels, stats, _ = cv.connectedComponentsWithStats(cv.bitwise_not(ink))
    # Fine paper flecks inside a broad pencil mark should not turn into closed pen loops.
    small = stats[:, cv.CC_STAT_AREA] <= area
    small[0] = False
    ink[small[labels]] = 255
    return ink


def brush_marks(study, skeleton, distance, ink, role, coverage=None):
    marks = []
    min_length = 6 if role == 'graphite' else 8
    for stroke in connected_strokes(skeleton):
        if len(stroke) < min_length:
            continue

        end_distance = np.linalg.norm(stroke[-1] - stroke[0])
        if len(stroke) < 25 and end_distance < 3:
            continue

        x, y = stroke.mean(axis=0)
        start = pencil_position(study, x, y)
        jitter = (int(x * 3 + y * 7) % 17) * .0035
        if role == 'construction':
            start = min(.43, start * .62 + jitter)
        elif role == 'accent':
            start = min(.89, start + .15 + jitter)
        else:
            start += jitter

        if pencil_position(study, *stroke[0]) > pencil_position(study, *stroke[-1]):
            stroke = stroke[::-1].copy()

        rows, cols = stroke[:, 1], stroke[:, 0]
        radii = distance[rows, cols]
        darkness = ink[rows, cols] / 255
        varied_pressure = np.percentile(radii, 90) - np.percentile(radii, 10) > 1.1
        section_count = min(4, max(1, len(stroke) // 29)) if varied_pressure else 1
        boundaries = np.linspace(0, len(stroke) - 1, section_count + 1, dtype=int)
        duration = min(690, 125 + len(stroke) * 4)

        for left, right in zip(boundaries[:-1], boundaries[1:]):
            section = slice(left, right + 1)
            path = stroke_path(stroke[section])
            if not path:
                continue
            radius = np.median(radii[section])
            strength = np.percentile(darkness[section], 65)
            if role == 'construction':
                width = np.clip(radius * 1.1, .69, 1.75)
                opacity = np.clip(strength * .87 + .015, .041, .27)
            elif role == 'accent':
                width = np.clip(radius * 1.45, .9, 3.15)
                opacity = np.clip(strength * .48, .16, .48)
            else:
                width = np.clip(radius * 1.60, 1.05, 4.9)
                opacity = np.clip(strength * .88 + .015, .127, .74)

            delay = round(start * study.duration + duration * left / (len(stroke) - 1))
            length = round(duration * (right - left) / (len(stroke) - 1))
            marks.append([delay, length, round(float(width), 2), round(float(opacity), 3), path])
            if coverage is not None:
                cv.polylines(coverage, [stroke[section]], False, 255, max(1, round(width)))

    return sorted(marks, key=lambda mark: mark[0])


def draw_order(study, values):
    kernel = cv.getStructuringElement(cv.MORPH_ELLIPSE, (3, 3))
    distance_and_strokes = {}
    for name, threshold, small_gap in (('construction', 10, 18), ('graphite', 34, 58), ('accent', 111, 30)):
        ink = cv.morphologyEx(np.uint8(values >= threshold) * 255, cv.MORPH_CLOSE, kernel)
        ink = close_pencil_gaps(ink, small_gap)
        distance_and_strokes[name] = cv.distanceTransform(ink, cv.DIST_L2, cv.DIST_MASK_3), cv.ximgproc.thinning(ink)

    pressure = cv.dilate(values, kernel)
    occupied = np.zeros(values.shape, np.uint8)
    main_distance, main_center = distance_and_strokes['graphite']
    main = brush_marks(study, main_center, main_distance, pressure, 'graphite', occupied)

    guide_distance, guide_center = distance_and_strokes['construction']
    guide_center[occupied > 0] = 0
    guides = brush_marks(study, guide_center, guide_distance, pressure, 'construction')

    # A second graphite pass catches the darker parts of a wide mark without filling its shape.
    accent_distance, accent_center = distance_and_strokes['accent']
    accents = brush_marks(study, accent_center, accent_distance, pressure, 'accent')
    return [('construction', guides), ('graphite', main), ('accent', accents)]


def path_points(path):
    start, steps = path[1:].split('l')
    origin = np.fromstring(start, sep=' ')
    deltas = np.fromstring(steps, sep=' ').reshape(-1, 2)
    return np.vstack((origin, origin + deltas.cumsum(axis=0)))


def trace_pen(marks, timing, origin, delay, duration):
    endpoints = np.array([[mark.points[0], mark.points[-1]] for mark in marks])
    unused = np.ones(len(marks), dtype=bool)
    position = np.array(origin) * (WIDTH, HEIGHT)
    travel = []
    distances = []
    distance = 0

    for _ in marks:
        costs = np.linalg.norm(endpoints - position, axis=2)
        costs[~unused] = np.inf
        index, reverse = divmod(int(np.argmin(costs)), 2)
        unused[index] = False
        mark = marks[index]
        points = mark.points[::-1] if reverse else mark.points
        if travel:
            distance += float(np.linalg.norm(points[0] - position))
            travel.append(f'L{coordinates(points[:1])}')
        else:
            travel.append(f'M{coordinates(points[:1])}')

        start = distance
        distance += float(np.linalg.norm(np.diff(points, axis=0), axis=1).sum())
        distances.append((mark, reverse, start, distance))
        travel.append(f'l{coordinates(np.diff(points, axis=0))}')
        position = points[-1]

    for mark, reverse, start, end in distances:
        begin = delay + round(start / distance * duration)
        finish = delay + round(end / distance * duration)
        interval = [begin, max(1, finish - begin)]
        timing[mark.layer][mark.index] = interval + [reverse] if reverse else interval

    return {'path': ''.join(travel), 'delay': delay, 'duration': duration}


def on_court(mark, x, y):
    return mark.role == 'construction' and (
        (x > .34 and y > .66)
        or (x < .28 and y < .57)
        or (x > .76 and y < .25)
        or (.65 < x < .73 and .49 < y < .66)
    )


def one_line(marks, timing):
    legs, upper_body, ball, court = [], [], [], []
    for mark in marks:
        x, y = mark.points.mean(axis=0) / (WIDTH, HEIGHT)
        if on_court(mark, x, y):
            court.append(mark)
        elif x > .64 and .19 < y < .64:
            ball.append(mark)
        elif y > .435:
            legs.append(mark)
        else:
            upper_body.append(mark)

    # Give the foreground shoe a solo opening before the upper body, ball and court join it.
    tracks = (
        (legs, (.065, .835), 0, 4050),
        (upper_body, (.62, .074), 620, 3180),
        (ball, (.82, .4), 800, 2990),
        (court, (.685, .555), 1000, 2990),
    )
    pens = [
        trace_pen(track, timing, origin, delay, duration)
        for track, origin, delay, duration in tracks
        if track
    ]
    return {'timing': timing, 'pens': pens}


def full_court_animations(layers):
    marks = [
        Mark(layer, index, role, duration, path_points(path))
        for layer, (role, strokes) in enumerate(layers)
        for index, (_, duration, _, _, path) in enumerate(strokes)
    ]
    timings = {
        name: [[None] * len(strokes) for _, strokes in layers]
        for name in ('one-line', 'court-first', 'outline-first', 'fast-break')
    }
    for mark in marks:
        x, y = mark.points.mean(axis=0) / (WIDTH, HEIGHT)
        course = .63 * y + .37 * (1 - x)
        if on_court(mark, x, y):
            delay = round(425 * (.65 * x + .35 * (1 - y)))
            duration = min(690, max(350, mark.duration))
        else:
            delay = 1180 + round(1330 * course) + (120 if mark.role == 'accent' else 0)
            duration = mark.duration
        timings['court-first'][mark.layer][mark.index] = [delay, duration]

        phase = {'graphite': 40, 'construction': 1300, 'accent': 1940}[mark.role]
        timings['outline-first'][mark.layer][mark.index] = [phase + round(1050 * course), mark.duration]

        sweep = .61 * x + .39 * (1 - y)
        delay = round(1500 * sweep) + (65 if mark.role == 'accent' else 0)
        timings['fast-break'][mark.layer][mark.index] = [delay, max(105, round(mark.duration * .52))]

    animations = {'one-line': one_line(marks, timings['one-line'])}
    animations.update({name: {'timing': value} for name, value in timings.items() if name != 'one-line'})
    return animations


def write_study(study):
    values = pencil_values(study)
    layers = draw_order(study, values)
    filename = PROJECT / 'src' / 'feature-concepts' / f'{study.module}.ts'
    with filename.open('w', encoding='utf-8', newline='\n') as file:
        file.write("import type { Sketch } from './sketch'\n\n")
        file.write(f'// Generated from {study.source}-gesture.png by scripts/trace-feature-studies.py.\n')
        file.write(f'export const {study.symbol}: Sketch = {{\n')
        file.write(f'  width: {WIDTH},\n  height: {HEIGHT},\n')
        file.write('  layers: [\n')
        for name, marks in layers:
            file.write(f"    {{ role: '{name}', strokes: [\n")
            for mark in marks:
                file.write(f'      {json.dumps(mark)},\n')
            file.write('    ] },\n')
        file.write('  ],\n')
        if study.module == 'full-court':
            file.write('  animations: {\n')
            for name, animation in full_court_animations(layers).items():
                file.write(f"    '{name}': {{\n      timing: [\n")
                for layer in animation['timing']:
                    file.write(f"        {json.dumps(layer, separators=(',', ':'))},\n")
                file.write('      ],\n')
                if 'pens' in animation:
                    file.write("      pens: [\n")
                    for pen in animation['pens']:
                        file.write(f"        {json.dumps(pen)},\n")
                    file.write("      ],\n")
                file.write('    },\n')
            file.write('  },\n')
        file.write('}\n')
    print(f'{filename.name}: {sum(len(marks) for _, marks in layers)} strokes, {filename.stat().st_size:,} bytes')


if __name__ == '__main__':
    for study in STUDIES:
        write_study(study)
